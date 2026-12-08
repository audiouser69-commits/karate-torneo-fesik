// Rete locale master/slave: server HTTP + SSE sul master, annuncio UDP per la ricerca automatica
const http = require('http');
const dgram = require('dgram');
const os = require('os');

const HTTP_PORT = 47800, UDP_PORT = 47801, MAGIC = 'software-karate-forum';

function localIPv4() {
  const out = [];
  for (const [name, list] of Object.entries(os.networkInterfaces())) {
    for (const a of list || []) if (a.family === 'IPv4' && !a.internal) out.push({ name, address: a.address, netmask: a.netmask });
  }
  return out;
}
function broadcastAddrs() {
  const set = new Set(['255.255.255.255']);
  for (const i of localIPv4()) {
    const ip = i.address.split('.').map(Number), m = i.netmask.split('.').map(Number);
    set.add(ip.map((b, k) => (b & m[k]) | (~m[k] & 255)).join('.'));
  }
  return [...set];
}

class Master {
  constructor(onCat, onLive) {
    this.onCat = onCat; this.onLive = onLive || (() => { }); this.state = '{}'; this.version = 0; this.clients = new Map(); this.nextId = 1;
    this.server = null; this.udp = null; this.beacon = null; this.pin = ''; this.name = os.hostname(); this.tournament = '';
  }
  start({ pin, name, tournament }) {
    return new Promise((resolve, reject) => {
      this.pin = String(pin || ''); if (name) this.name = name; this.tournament = tournament || '';
      this.server = http.createServer((req, res) => this.handle(req, res));
      this.server.on('error', err => reject(err));
      this.server.listen(HTTP_PORT, '0.0.0.0', () => {
        this.udp = dgram.createSocket({ type: 'udp4', reuseAddr: true });
        this.udp.on('error', () => { });
        this.udp.bind(() => {
          try { this.udp.setBroadcast(true); } catch (e) { }
          const send = () => {
            const msg = Buffer.from(JSON.stringify({ app: MAGIC, name: this.name, tournament: this.tournament, port: HTTP_PORT, slaves: this.clients.size }));
            for (const b of broadcastAddrs()) this.udp.send(msg, UDP_PORT, b, () => { });
          };
          send(); this.beacon = setInterval(send, 2000);
        });
        this.ping = setInterval(() => { for (const c of this.clients.values()) c.res.write(': ping\n\n'); }, 15000);
        resolve({ port: HTTP_PORT, ips: localIPv4().map(i => i.address) });
      });
    });
  }
  stop() {
    clearInterval(this.beacon); clearInterval(this.ping);
    for (const c of this.clients.values()) { try { c.res.end(); } catch (e) { } }
    this.clients.clear();
    if (this.udp) { try { this.udp.close(); } catch (e) { } this.udp = null; }
    if (this.server) { this.server.close(); this.server = null; }
  }
  setState(json, tournament) {
    this.state = json; this.version++; if (tournament != null) this.tournament = tournament;
    const data = 'event: state\ndata: ' + JSON.stringify({ v: this.version, s: JSON.parse(json) }) + '\n\n';
    for (const c of this.clients.values()) { try { c.res.write(data); } catch (e) { } }
  }
  status() {
    return { running: !!this.server, pin: this.pin, name: this.name, port: HTTP_PORT, ips: localIPv4().map(i => i.address), version: this.version,
      slaves: [...this.clients.values()].map(c => ({ name: c.name, tatami: c.tatami, ip: c.ip, since: c.since, last: c.last })) };
  }
  handle(req, res) {
    const u = new URL(req.url, 'http://x');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-KT-Pin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
    const pin = req.headers['x-kt-pin'] || u.searchParams.get('pin') || '';
    if (u.pathname === '/info') { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify({ app: MAGIC, name: this.name, tournament: this.tournament, needPin: !!this.pin })); }
    if (this.pin && pin !== this.pin) { res.writeHead(403, { 'Content-Type': 'application/json' }); return res.end('{"error":"PIN errato"}'); }
    const ip = (req.socket.remoteAddress || '').replace('::ffff:', '');
    if (u.pathname === '/events') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
      const id = this.nextId++;
      const c = { res, name: u.searchParams.get('name') || ip, tatami: u.searchParams.get('tatami') || '', ip, since: Date.now(), last: Date.now() };
      this.clients.set(id, c);
      res.write('event: state\ndata: ' + JSON.stringify({ v: this.version, s: JSON.parse(this.state) }) + '\n\n');
      req.on('close', () => this.clients.delete(id));
      return;
    }
    if (u.pathname === '/live' && req.method === 'POST') {
      let body = '';
      req.on('data', d => { body += d; if (body.length > 2e6) req.destroy(); });
      req.on('end', () => {
        try { const msg = JSON.parse(body); for (const c of this.clients.values()) if (c.ip === ip) c.last = Date.now(); this.onLive(msg); res.writeHead(200); res.end('{}'); }
        catch (e) { res.writeHead(400); res.end(); }
      });
      return;
    }
    if (u.pathname === '/cat' && req.method === 'POST') {
      let body = '';
      req.on('data', d => { body += d; if (body.length > 20e6) req.destroy(); });
      req.on('end', async () => {
        try {
          const msg = JSON.parse(body);
          for (const c of this.clients.values()) if (c.ip === ip) c.last = Date.now();
          const r = await this.onCat(msg);
          res.writeHead(r && r.ok ? 200 : 409, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(r || {}));
        } catch (e) { res.writeHead(400); res.end('{"error":"bad request"}'); }
      });
      return;
    }
    res.writeHead(404); res.end();
  }
}

// ricerca dei master in rete (lato slave)
class Finder {
  constructor() { this.found = new Map(); this.sock = null; }
  start() {
    if (this.sock) return;
    this.sock = dgram.createSocket({ type: 'udp4', reuseAddr: true });
    this.sock.on('error', () => { });
    this.sock.on('message', (buf, rinfo) => {
      try { const m = JSON.parse(buf.toString()); if (m.app === MAGIC) this.found.set(rinfo.address, Object.assign(m, { ip: rinfo.address, seen: Date.now() })); } catch (e) { }
    });
    this.sock.bind(UDP_PORT);
  }
  list() { const now = Date.now(); return [...this.found.values()].filter(m => now - m.seen < 7000); }
  stop() { if (this.sock) { try { this.sock.close(); } catch (e) { } this.sock = null; } }
}

module.exports = { Master, Finder, localIPv4, HTTP_PORT };
