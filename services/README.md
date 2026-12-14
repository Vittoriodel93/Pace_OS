# Servizi PaceOS

I servizi saranno processi separati dalla UI e useranno API documentate con privilegi minimi.

Aree previste:
- `paced`: configurazioni di sistema, dispositivi, operazioni autorizzate e audit.
- `pace-nas-api`: API HTTPS del pannello NAS, autenticazione e autorizzazioni.
- `pace-storage`: inventario e operazioni storage protette.
- `pace-share`: gestione SMB/NFS/WebDAV.
- `pace-backup`: pianificazione, verifica e ripristino backup.
- `pace-apps`: catalogo e orchestrazione container OCI.
- `paceos-ai-gateway`: conversazioni, selezione provider, streaming e sessioni dell'assistente nativo PaceAI.
- `paceos-ai-tools`: broker separato per strumenti tipizzati, autorizzazioni, conferme e audit delle azioni dell'assistente.

## Contratti

- [Interfaccia D-Bus locale `org.paceos.System1`](contracts/org.paceos.System1.xml): contratto v1 per capacità di alimentazione, sessione, inventario dispositivi in sola lettura e richieste di alimentazione autorizzate.

Il contratto D-Bus è locale alla macchina. Il pannello Web/NAS non deve collegarsi direttamente al bus: un futuro backend autenticato dovrà esporre solo operazioni consentite, con identità, ruoli e audit. Le operazioni remote di spegnimento/riavvio restano disabilitate per impostazione predefinita.

## Confini di sicurezza

Nessun servizio deve accettare comandi shell arbitrari dal browser o dal modello AI. Le operazioni privilegiate richiedono validazione, policy, log e conferma esplicita. L'assistente PaceAI integrato in PaceOS non riceve privilegi root: inoltra richieste tipizzate ai servizi competenti e comunica l'esito restituito da essi.

Il daemon di sistema deve:
- usare PolicyKit e systemd-logind per le operazioni di sessione/alimentazione;
- verificare nuovamente capacità e autorizzazioni al momento dell'azione;
- applicare allowlist di azioni e parametri;
- esporre inventario dispositivi in sola lettura nella prima versione;
- non installare o sostituire driver automaticamente;
- registrare esito e identità richiedente senza memorizzare segreti;
- rifiutare richieste non autorizzate con errori tipizzati.

Il Gateway dell'assistente deve applicare l'identità dell'utente PaceOS, non creare un percorso alternativo ai permessi del sistema. Le chiavi dei provider remoti restano lato servizio e non devono essere incluse nei bundle frontend. Il provider locale è opzionale finché non viene implementato e verificato.

## Stato effettivo

Questa cartella contiene documentazione, contratti e progettazione; i servizi elencati non sono ancora implementati. Il file D-Bus definisce un'interfaccia prevista, ma non esiste ancora un daemon che la esponga. L'assistente PaceAI nativo di PaceOS è ancora da progettare e implementare nel sistema. Il prodotto separato Pace AI non è un componente già integrato in PaceOS e continua il proprio sviluppo autonomo.

## Piani di implementazione
- [Desktop nativo](../docs/desktop/IMPLEMENTATION_PLAN.md)
- [NAS e API Web](../docs/nas/IMPLEMENTATION_PLAN.md)
- [Assistente nativo PaceOS](../docs/ai/AI_INTEGRATION.md)
- [Interoperabilità FygoOS](../docs/compatibility/FYGO_COMPATIBILITY.md)
- [Compatibilità applicazioni Windows](../docs/compatibility/WINDOWS_APPS.md)
