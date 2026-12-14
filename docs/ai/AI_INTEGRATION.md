# PaceAI — assistente nativo di PaceOS

## Separazione dei progetti
**PaceOS e Pace AI sono due progetti distinti.** Il prodotto Pace AI mantiene repository, interfaccia e sviluppo autonomi. PaceOS avrà un proprio assistente nativo, PaceAI, progettato specificamente per il sistema operativo e non dipendente dall'app Pace AI.

Il concept grafico prevede un pannello laterale con stato, conversazione, suggerimenti contestuali e accessi a Desktop, NAS, App e Sistema. È un riferimento progettuale, non prova di funzioni operative.

## Stato implementato
- La shell Qt/QML contiene il componente grafico PaceAIPanel, registrato nel modulo e richiamabile dalla taskbar.
- Il pannello nativo è attualmente statico: chat, suggerimenti e stato non sono collegati a Gateway o modello.
- La demo React in App contiene una distinta anteprima PaceAI con avvertenza esplicita: conversazione e azioni sono simulate nel browser.
- Non esiste ancora un backend AI operativo collegato a queste interfacce.

## Obiettivo
PaceAI deve essere utilizzabile dalla shell desktop e, con permessi appropriati, dal pannello Web/NAS. Dovrà comprendere il contesto PaceOS, aiutare con file e applicazioni, spiegare lo stato del sistema e guidare operazioni reali.

## Architettura
1. Interfaccia nativa Qt/QML.
2. Gateway non privilegiato per conversazioni, sessioni, selezione provider, limiti e streaming.
3. Provider locale/offline come prima opzione; provider remoto opzionale.
4. Tool broker con strumenti tipizzati e allowlist; mai shell o codice arbitrario generato dal modello.
5. Servizi PaceOS per operazioni privilegiate tramite PolicyKit/D-Bus/API protette.
6. Identità e permessi dell'utente corrente, con RBAC/ACL anche sul pannello remoto.
7. Cronologia e memoria con controlli, visibilità, cancellazione e possibilità di disattivazione; i segreti non entrano in prompt o log.

## Contratto API v1
La specifica OpenAPI 3.1 è in [paceai-gateway.openapi.yaml](paceai-gateway.openapi.yaml). Definisce creazione/lettura conversazioni, invio messaggi, elenco provider senza segreti, approvazione esplicita delle azioni ed errori tipizzati.

**È un contratto progettuale, non un endpoint disponibile.** L'URL server è un placeholder .invalid; non esiste un server implementato. La prima versione descrive risposte JSON sincrone; lo streaming resta da definire mantenendo gli stessi eventi e controlli.

Ogni implementazione deve rivalidare identità, autorizzazioni e parametri al momento dell'azione. L'approvazione non equivale al successo: l'esito deve provenire dal servizio responsabile.

## Sicurezza
- Nessun account AI separato che aggiri i permessi di PaceOS.
- Autorizzazioni verificate per ogni strumento e risorsa.
- Conferma esplicita e riepilogo per operazioni sensibili o distruttive.
- Nessun endpoint per shell, SQL libero, script, comandi Docker arbitrari o percorsi non validati.
- Rate limit, audit, protezione delle sessioni Web e gestione sicura dei segreti.
- Le capacità non disponibili offline devono essere dichiarate.

## Fasi
- [x] Separare PaceAI nativa dal prodotto Pace AI.
- [x] Definire il concept del pannello laterale.
- [x] Realizzare il pannello grafico nella Pace Shell Qt/QML (solo UI statica).
- [x] Definire e versionare la specifica OpenAPI v1 (solo contratto).
- [ ] Implementare Gateway e autenticazione/permessi.
- [ ] Implementare provider locale e provider remoto opzionale.
- [ ] Implementare Tool broker con allowlist, permessi, conferme e audit.
- [ ] Collegare stato sistema, file autorizzati e NAS in sola lettura.
- [ ] Abilitare azioni controllate dopo test di sicurezza.
- [ ] Testare isolamento utenti, revoca permessi, modalità offline e ripristino.

## Criterio di completamento
PaceAI sarà integrata solo quando il pannello userà provider realmente collegati, gli strumenti rispetteranno i permessi e ogni azione riporterà l'esito reale del servizio. La finestra chat o la specifica API da sole non soddisfano il criterio.
