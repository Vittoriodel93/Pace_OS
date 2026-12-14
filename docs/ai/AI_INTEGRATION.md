# PaceAI — assistente nativo di PaceOS

## Separazione dei progetti

**PaceOS e Pace AI sono due progetti distinti.** Il repository/prodotto Pace AI, che è ancora in sviluppo, mantiene il proprio percorso, la propria interfaccia e le proprie funzionalità. PaceOS non deve incorporare, sostituire o dipendere dall'app Pace AI esistente.

PaceOS avrà un **proprio assistente integrato**, chiamato PaceAI. È una componente nativa del sistema operativo e va progettata appositamente per PaceOS. Il nome comune non significa che i due prodotti siano lo stesso progetto.

L'immagine concept di PaceOS è il riferimento visivo per l'assistente integrato:
- pannello laterale dedicato, apribile dal desktop;
- intestazione PaceAI con indicatore di disponibilità;
- area conversazione e messaggio di benvenuto;
- suggerimenti rapidi per cercare file/app, gestire NAS, controllare aggiornamenti e risolvere problemi;
- campo di testo con invio e accesso contestuale a Desktop, NAS, App e Sistema;
- integrazione progressiva con le funzioni reali di PaceOS.

L'immagine è un riferimento progettuale, non la prova che queste funzioni siano già operative.

## Obiettivo di prodotto

PaceAI deve essere un assistente di sistema utilizzabile dalla shell desktop e, con permessi appropriati, dal pannello Web/NAS. Deve comprendere il contesto PaceOS, aiutare a trovare e aprire applicazioni e file, spiegare lo stato del sistema e guidare l'utente nelle operazioni.

L'assistente non deve essere un semplice chatbot decorativo: le azioni devono essere collegate ai servizi reali di PaceOS e mostrare esiti verificabili.

## Architettura proposta

1. **Interfaccia nativa** — componente dedicato della Pace Shell Qt/QML, con pannello laterale e suggerimenti contestuali ispirati al concept.
2. **PaceAI Gateway di PaceOS** — servizio non privilegiato che gestisce conversazioni, sessioni, selezione provider, limiti e streaming.
3. **Provider** — provider locale/offline come prima opzione da sviluppare; provider remoto opzionale, configurabile dall'utente.
4. **Tool broker** — strumenti tipizzati per ricerca file autorizzata, apertura app, stato servizi, aggiornamenti, backup e gestione NAS. Non accetta shell o codice arbitrario generato dal modello.
5. **Servizi PaceOS** — operazioni privilegiate eseguite dai servizi competenti tramite PolicyKit/D-Bus/API protette. PaceAI non riceve privilegi root.
6. **Identità e permessi** — l'assistente agisce con i permessi dell'utente corrente; il pannello remoto rispetta RBAC e ACL.
7. **Memoria e dati** — cronologia e memoria con controlli separati, visibilità, cancellazione e possibilità di disattivazione. I segreti non entrano nei prompt o nei log.

## Contratto API iniziale

Il contratto è una proposta da implementare, non un endpoint già disponibile.

- `POST /api/v1/ai/conversations` — crea una conversazione autenticata.
- `POST /api/v1/ai/conversations/{id}/messages` — invia un messaggio; supporta risposta in streaming.
- `GET /api/v1/ai/conversations/{id}` — legge la conversazione solo se l'utente ne è proprietario o autorizzato.
- `GET /api/v1/ai/providers` — elenca provider configurati e stato di disponibilità senza esporre chiavi.
- `POST /api/v1/ai/actions/{actionId}/approve` — approva una specifica azione che richiede conferma.

Ogni risposta distingue testo informativo, proposta di azione, richiesta di conferma, esito effettivo del servizio ed errore. Non dichiarare un'operazione riuscita prima della conferma del servizio responsabile.

## Sicurezza

- Nessun account AI separato che aggiri i permessi di PaceOS.
- Il broker controlla autorizzazioni su ogni singolo strumento e risorsa.
- Operazioni distruttive o sensibili richiedono conferma esplicita e riepilogo delle conseguenze.
- Nessun endpoint per shell, SQL libero, script, comandi Docker arbitrari o percorsi non validati.
- Rate limit, audit delle azioni, protezione delle sessioni Web e gestione sicura dei segreti.
- Le azioni non disponibili offline devono essere dichiarate; la chat locale non deve fingere di avere accesso a Internet.

## Fasi di implementazione

- [x] Definire PaceAI di PaceOS come componente distinto dal prodotto Pace AI.
- [x] Definire il concept dell'interfaccia assistente laterale.
- [ ] Realizzare pannello PaceAI nella Pace Shell Qt/QML.
- [ ] Definire e versionare gli schemi request/response del Gateway PaceOS.
- [ ] Implementare Gateway e autenticazione/permessi.
- [ ] Implementare provider locale con stato offline e gestione risorse.
- [ ] Aggiungere provider remoto opzionale con chiavi custodite solo lato servizio.
- [ ] Implementare Tool broker con allowlist, permessi, conferme e audit.
- [ ] Collegare in sola lettura stato sistema, file autorizzati e stato NAS.
- [ ] Abilitare azioni controllate solo dopo test di sicurezza e conferma.
- [ ] Testare isolamento tra utenti, revoca permessi, modalità offline e ripristino.

## Criterio di completamento

PaceAI di PaceOS sarà integrata solo quando il pannello nativo userà provider realmente collegati, gli strumenti rispetteranno i permessi e ogni azione riporterà l'esito reale del servizio. La sola presenza della finestra chat non soddisfa questo criterio.
