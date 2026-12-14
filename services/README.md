# Servizi PaceOS

I servizi saranno processi separati dalla UI e useranno API documentate con privilegi minimi.

Aree previste:
- `paced`: configurazioni di sistema, dispositivi, operazioni autorizzate e audit.
- `pace-nas-api`: API HTTPS del pannello NAS, autenticazione e autorizzazioni.
- `pace-storage`: inventario e operazioni storage protette.
- `pace-share`: gestione SMB/NFS/WebDAV.
- `pace-backup`: pianificazione, verifica e ripristino backup.
- `pace-apps`: catalogo e orchestrazione container OCI.
- `pace-ai-gateway`: conversazioni, selezione provider, streaming e sessioni AI condivise da Desktop e Web.
- `pace-ai-tools`: broker separato per strumenti tipizzati, autorizzazioni, conferme e audit delle azioni AI.

## Contratti

- [Interfaccia D-Bus locale `org.paceos.System1`](contracts/org.paceos.System1.xml): contratto v1 per capacità di alimentazione, sessione, inventario dispositivi in sola lettura e richieste di alimentazione autorizzate.

Il contratto D-Bus è locale alla macchina. Il pannello Web/NAS non deve collegarsi direttamente al bus: un futuro backend autenticato dovrà esporre solo operazioni consentite, con identità, ruoli e audit. Le operazioni remote di spegnimento/riavvio restano disabilitate per impostazione predefinita.

## Confini di sicurezza

Nessun servizio deve accettare comandi shell arbitrari dal browser o dal modello AI. Le operazioni privilegiate richiedono validazione, policy, log e conferma esplicita. PaceAI non riceve privilegi root: inoltra richieste tipizzate ai servizi competenti e comunica l'esito restituito da essi.

Il daemon di sistema deve:
- usare PolicyKit e systemd-logind per le operazioni di sessione/alimentazione;
- verificare nuovamente capacità e autorizzazioni al momento dell'azione;
- applicare allowlist di azioni e parametri;
- esporre inventario dispositivi in sola lettura nella prima versione;
- non installare o sostituire driver automaticamente;
- registrare esito e identità richiedente senza memorizzare segreti;
- rifiutare richieste non autorizzate con errori tipizzati.

Il Gateway AI deve applicare l'identità dell'utente PaceOS, non creare un percorso alternativo ai permessi del sistema. Le chiavi dei provider remoti restano lato servizio e non devono essere incluse nei bundle frontend. Il provider locale è opzionale finché non viene implementato e verificato.

## Stato effettivo

Questa cartella contiene documentazione, contratti e progettazione; i servizi elencati non sono ancora implementati. Il file D-Bus definisce un'interfaccia prevista, ma non esiste ancora un daemon che la esponga. PaceAI esiste già nel prototipo React Kimi come chat con risposte e azioni basate su regole locali, ma non è ancora collegata a un modello, al Gateway o ai servizi nativi. Non dichiarare attive le integrazioni finché non sono implementate e testate.

## Piani di implementazione
- [Desktop nativo](../docs/desktop/IMPLEMENTATION_PLAN.md)
- [NAS e API Web](../docs/nas/IMPLEMENTATION_PLAN.md)
- [PaceAI](../docs/ai/AI_INTEGRATION.md)
- [Interoperabilità FygoOS](../docs/compatibility/FYGO_COMPATIBILITY.md)
- [Compatibilità applicazioni Windows](../docs/compatibility/WINDOWS_APPS.md)
