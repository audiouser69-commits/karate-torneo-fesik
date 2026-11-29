**Karate Torneo FESIK** — gestione tornei di karate con regolamento FESIK.

### Download
- **Mac Apple Silicon (M1–M4):** file `KarateTorneoFESIK_Mac_AppleSilicon_…zip`
- **Mac Intel:** file `KarateTorneoFESIK_Mac_Intel_…zip`
- **Windows 10/11:** file `KarateTorneoFESIK_Windows_…zip`
- Guide PDF per Windows e Mac

### Mac: primo avvio
L'app ha una firma ad-hoc ma non è autenticata da Apple. Dopo averla trascinata in Applicazioni, se macOS la blocca esegui una volta nel Terminale:
```
xattr -cr "/Applications/Karate Torneo FESIK.app" && codesign --force --deep -s - "/Applications/Karate Torneo FESIK.app"
```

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
