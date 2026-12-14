# PaceAI — integrazione nel sistema PaceOS

## Stato verificato del prototipo

PaceAI è già presente nell'app React Kimi in `App/src/apps/PaceAI.tsx` ed è collegata al desktop dimostrativo tramite `App/src/App.tsx`. La versione corrente:
- mostra una chat e suggerimenti rapidi;
- riconosce alcune richieste tramite regole testuali e apre app del prototipo;
- modifica alcune preferenze dimostrative;
- restituisce risposte predefinite per rete, data, ora e aiuto.

Questa implementazione è un assistente dimostrativo basato su regole: nel file attuale non è presente una chiamata a un modello AI, un provider remoto, un runtime LLM locale o un backend PaceAI. Non va descritta come AI autonoma già collegata al sistema operativo. Il lavoro esistente va conservato come interfaccia e comportamento iniziale, senza sostituirlo.

## Obiettivo di prodotto

PaceAI deve essere un servizio condiviso della piattaforma, utilizzabile:
- dalla shell desktop e dalle applicazioni;
- dal pannello Web/NAS con le autorizzazioni dell'account autenticato;
- in modalità locale quando è installato e disponibile un modello compatibile;
- tramite provider remoto solo se l'utente lo configura e lo autorizza.

Desktop e Web non devono mantenere agenti separati: devono usare lo stesso servizio, la stessa identità, le stesse policy e lo stesso registro delle azioni.

## Architettura proposta

1. **Interfacce** — la chat React esistente e i futuri componenti Qt/QML inviano conversazioni a un adapter client comune.
2. **PaceAI Gateway** — servizio non privilegiato che gestisce sessioni, conversazioni, selezione provider, limiti, streaming e telemetria minima.
3. **Provider** — interfaccia intercambiabile per modello locale e provider remoto. Il provider locale deve poter funzionare senza rete; il remoto è opzionale e disattivabile.
4. **Tool broker** — espone solo strumenti tipizzati e registrati (ad esempio ricerca file autorizzata, apertura app, stato servizi, stato backup). Non accetta comandi shell o codice arbitrario generato dal modello.
5. **Servizi di sistema** — le operazioni privilegiate vengono eseguite dai servizi PaceOS esistenti, con PolicyKit/DBus o API NAS protette; PaceAI non riceve privilegi root.
6. **Memoria e dati** — cronologia e memoria devono avere controlli separati, visibilità, cancellazione e possibilità di disattivazione. I segreti non devono entrare nei prompt o nei log.

## Contratto API iniziale

Il contratto è una proposta da implementare, non un endpoint già disponibile.

- `POST /api/v1/ai/conversations` — crea una conversazione autenticata.
- `POST /api/v1/ai/conversations/{id}/messages` — invia un messaggio; supporta risposta in streaming.
- `GET /api/v1/ai/conversations/{id}` — legge la conversazione solo se l'utente ne è proprietario o autorizzato.
- `GET /api/v1/ai/providers` — elenca provider configurati e stato di disponibilità senza esporre chiavi.
- `POST /api/v1/ai/actions/{actionId}/approve` — approva una specifica azione che richiede conferma.

Ogni risposta deve distinguere testo informativo, proposta di azione, richiesta di conferma, esito effettivo del servizio ed errore. Non dichiarare un'operazione riuscita prima della conferma del servizio responsabile.

## Sicurezza e autorizzazioni

- L'identità è quella dell'utente PaceOS autenticato; nessun account AI separato che aggiri i permessi.
- Il broker controlla autorizzazioni su ogni singolo strumento e risorsa.
- Operazioni distruttive o sensibili (formattazione, cancellazione massiva, modifica utenti, apertura accesso remoto, installazione software, riavvio) richiedono conferma esplicita e riepilogo delle conseguenze.
- Per il NAS, l'assistente rispetta RBAC e ACL: non può leggere file o metriche che l'utente non può consultare.
- Nessun endpoint per eseguire shell, SQL libero, script, comandi Docker arbitrari o percorsi non validati.
- Rate limit, audit delle azioni, protezione CSRF/sessione Web e gestione sicura dei segreti.
- Le azioni non disponibili offline devono essere dichiarate; la chat locale non deve fingere di avere accesso a Internet.

## Fasi di implementazione

- [x] Conservare l'interfaccia PaceAI esistente nel prototipo Kimi.
- [x] Documentare con precisione il comportamento attuale basato su regole.
- [ ] Definire e versionare gli schemi request/response del Gateway.
- [ ] Implementare Gateway e autenticazione condivisa Desktop/Web.
- [ ] Implementare provider locale con controllo esplicito di modello, risorse e stato offline.
- [ ] Aggiungere provider remoto opzionale con chiavi custodite solo lato servizio.
- [ ] Implementare Tool broker con allowlist, permessi, conferme e audit.
- [ ] Collegare in sola lettura stato sistema, file autorizzati e stato NAS.
- [ ] Abilitare azioni controllate solo dopo test di sicurezza e conferma.
- [ ] Testare isolamento tra utenti, revoca permessi, modalità offline e ripristino.

## Criterio di completamento

PaceAI sarà integrata nel sistema solo quando la stessa conversazione e identità funzioneranno nel desktop nativo e nel pannello Web, i provider saranno realmente collegati, gli strumenti rispetteranno i permessi e ogni azione riporterà l'esito reale del servizio. La sola presenza della finestra chat non soddisfa questo criterio.
