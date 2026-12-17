**Software Karate Forum** — gestione tornei di karate con regolamento FESIK.

### Download
- **Mac Apple Silicon (M1–M4):** `SoftwareKarateForum_Mac_AppleSilicon.zip`
- **Mac Intel:** `SoftwareKarateForum_Mac_Intel.zip`
- **Windows 10/11:** `SoftwareKarateForum_Windows.zip`
- Guide PDF per Windows e Mac

### Mac: primo avvio
L'app ha una firma ad-hoc ma non è autenticata da Apple. Dopo averla trascinata in Applicazioni, se macOS la blocca esegui una volta nel Terminale:
```
xattr -cr "/Applications/Software Karate Forum.app" && codesign --force --deep -s - "/Applications/Software Karate Forum.app"
```

### Novità v1.6.1
- Kumite: televisore, sito live e tabellone mostrano subito il **punteggio numerico esatto** (ippon = 2, waza-ari = 1; es. 1 ippon + 1 waza-ari = 3) al posto di "+ WAZA-ARI" e del ½.

### Novità v1.6
- Nuovo nome: **Software Karate Forum** (il torneo salvato e gli account della versione precedente vengono recuperati da soli).
- Kata: voto fuori scala in rosso e avviso interno al programma (niente più blocchi); con **3 giudici** si sommano tutti i voti senza scarti; tolta la scritta "Penalità tipiche".
- Kata in due turni: Eliminatorie 6,0–8,0 e Finale 7,0–9,0.
- Parità nelle eliminatorie kata: scegli **Regola FESIK**, **Passano entrambi** o **Ripetere la prova**.
- Shobu Sanbon in parità: **Hantei**, e se anche l'Hantei è pari **Encho-sen**.
- Categorie create a mano con **filtri** sull'elenco atleti.
- Sorteggio: atleti della stessa società divisi a metà tra le due parti del tabellone.

### Novità v1.5
- **Sincronizzazione via internet** tra master e slave (Firebase), per i wifi che non fanno vedere i PC tra loro: sul master "Copia codice", sullo slave "Via internet".
- In rete locale **il master pubblica sul sito i risultati e gli incontri in corso di tutti i tatami**: basta che il master abbia internet.
- Nuove regole Firebase consigliate: `{"rules":{"tornei":{".read":true},".write":false}}` (i dati riservati non sono leggibili dal pubblico). Se le avevi già impostate, aggiornale.
- I file da scaricare hanno ora un nome fisso, quindi i link portano sempre all'ultima versione.

### Novità v1.4
- **PC master e PC slave in rete locale** (scheda Rete master/slave): ordine di gara, categorie, tatami e sorteggi si gestiscono sul master e si sincronizzano subito sugli slave; i risultati degli slave tornano al master. Ricerca automatica del master e PIN.
- **Ordine di gara**: categorie spostabili con ▲ ▼ e assegnazione del tatami dall'elenco; ogni PC propone solo gli incontri del proprio tatami.
- Dopo l'installazione premi **Aggiorna pagina live** nella scheda Account e online.

### Novità v1.3.1
- Pagina live: un solo punteggio per atleta come sul tabellone TV, con "+ WAZA-ARI"; penalità JOGAI / ATENAI / MUBOBI in colonna
- Tabelloni delle categorie: punteggio in Ippon (½ = Waza-ari)
- Dopo l'installazione premi **Aggiorna pagina live** nella scheda Account e online

### Novità v1.3
- Tabellone kumite ridisegnato: tatami, categoria con numero automatico, atleti, tempo al centro, penalità JOGAI / ATENAI / MUBOBI, punteggio
- Versione per macOS (Apple Silicon e Intel), menu Modifica, Cmd+Z
- Guide PDF per Windows e Mac nella cartella `docs`
