# Servizi PaceOS

I servizi saranno processi separati dalla UI e useranno API documentate con privilegi minimi. La shell nativa resta Qt 6/QML; il linguaggio dei servizi viene scelto per responsabilità e vantaggi misurabili, non per uniformità.

Aree previste:
- paced: configurazioni di sistema, dispositivi, operazioni autorizzate e audit.
- pace-nas-api: API HTTPS del pannello NAS, autenticazione e autorizzazioni.
- pace-storage: inventario e operazioni storage protette.
- pace-share: gestione SMB/NFS/WebDAV.
- pace-backup: pianificazione, verifica e ripristino backup.
- pace-apps: catalogo e orchestrazione container OCI.
- paceos-ai-gateway: conversazioni, selezione provider, streaming e sessioni dell'assistente nativo PaceAI.
- paceos-ai-tools: broker separato per strumenti tipizzati, autorizzazioni, conferme e audit delle azioni dell'assistente.

## Contratti
- [Interfaccia D-Bus locale org.paceos.System1](contracts/org.paceos.System1.xml): contratto v1 per capacità di alimentazione, sessione, inventario dispositivi in sola lettura e richieste di alimentazione autorizzate.
- [OpenAPI PaceAI Gateway v1](../docs/ai/paceai-gateway.openapi.yaml): contratto HTTP per conversazioni, messaggi, provider e approvazione delle azioni.
- [D-Bus Files v1](contracts/org.paceos.Files1.xml) e [specifica servizio file](../docs/desktop/FILES_SERVICE_CONTRACT.md): contratto per navigazione, metadati e operazioni file utente tramite GIO.
- [pace-files-core](pace-files-core/README.md): libreria Rust interna per validazione di URI, nomi e paginazione; non esegue operazioni filesystem.
- [pace-filesd](pace-filesd/README.md): primo daemon D-Bus read-only basato su GIO, con ListDirectory e GetItemInfo; client Qt DBus e vista FileManager QML sono collegati. Operazioni di scrittura, job e monitor restano da implementare.

Il contratto D-Bus è locale alla macchina. Il pannello Web/NAS non deve collegarsi direttamente al bus: un futuro backend autenticato esporrà solo operazioni consentite, con identità, ruoli e audit. Le operazioni remote di spegnimento/riavvio restano disabilitate per impostazione predefinita.

## Confini di sicurezza
Nessun servizio deve accettare comandi shell arbitrari dal browser o dal modello AI. Le operazioni privilegiate richiedono validazione, policy, log e conferma esplicita. PaceAI non riceve privilegi root: inoltra richieste tipizzate ai servizi competenti e comunica l'esito restituito.

Il daemon di sistema deve:
- usare PolicyKit e systemd-logind per le operazioni di sessione/alimentazione;
- verificare nuovamente capacità e autorizzazioni al momento dell'azione;
- applicare allowlist di azioni e parametri;
- esporre inventario dispositivi in sola lettura nella prima versione;
- non installare o sostituire driver automaticamente;
- registrare esito e identità richiedente senza memorizzare segreti;
- rifiutare richieste non autorizzate con errori tipizzati.

Il Gateway deve applicare l'identità dell'utente PaceOS, non creare un percorso alternativo ai permessi del sistema. Le chiavi remote restano lato servizio e non devono entrare nei bundle frontend. Il provider locale è opzionale finché non viene implementato e verificato.

## Stato effettivo
Questa cartella contiene documentazione, contratti, una libreria Rust di validazione e il primo daemon Files1 read-only. Il client Qt/QML è presente ma non ancora compilato o testato. I daemon di sistema, le operazioni file in scrittura e i servizi NAS non sono ancora implementati. La shell Qt/QML contiene un pannello PaceAI statico, ma non un Gateway o un modello collegato. Il contratto OpenAPI descrive il comportamento atteso e non corrisponde a endpoint attivi. Il prodotto separato Pace AI non è integrato in PaceOS e continua il proprio sviluppo autonomo.

## Piani di implementazione
- [Desktop nativo](../docs/desktop/IMPLEMENTATION_PLAN.md)
- [NAS e API Web](../docs/nas/IMPLEMENTATION_PLAN.md)
- [Assistente nativo PaceOS](../docs/ai/AI_INTEGRATION.md)
- [Interoperabilità FygoOS](../docs/compatibility/FYGO_COMPATIBILITY.md)
- [Compatibilità applicazioni Windows](../docs/compatibility/WINDOWS_APPS.md)
