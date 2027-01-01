# Servizi PaceOS

I servizi sono processi separati dalla UI e usano API documentate con privilegi minimi. La shell nativa resta Qt 6/QML; il linguaggio viene scelto per responsabilità e vantaggi misurabili.

## Files1
- Contratto D-Bus: contracts/org.paceos.Files1.xml
- Specifiche e limiti: ../docs/desktop/FILES_SERVICE_CONTRACT.md
- Daemon pace-filesd: pace-filesd/README.md

Il sorgente Files1 contiene lettura, creazione, rinomina, trasferimenti asincroni per elemento, cestino, ripristino condizionato, monitoraggio delle directory visitate e inventario dei mount attivi. Il client Qt/QML espone le operazioni principali e una prima UI. Nessuno di questi cambiamenti è stato compilato o testato.

USB e condivisioni SMB/NFS/WebDAV sono accessibili attraverso mount già attivi e backend GIO/GVfs disponibili. Mount/unmount interattivo, gestione credenziali e PolicyKit/udisks2 non sono ancora implementati nel daemon.

## Pace Hardware1
- Contratto D-Bus: contracts/org.paceos.Hardware1.xml
- Daemon: pace-hardwared/README.md
- Specifica e limiti: ../docs/hardware/DRIVER_MANAGEMENT.md

È stato aggiunto il primo daemon read-only: ListDevices e GetDeviceDetails leggono procfs/sysfs per CPU, memoria e classi di dispositivi esposte dal kernel. Non installa driver, non modifica sysfs e non usa privilegi root. Le altre operazioni Hardware1 sono dichiarate ma rispondono NotImplemented. Il sorgente non è stato compilato né testato; hotplug, VRAM e dati hardware avanzati richiedono incrementi successivi.

## Altri servizi previsti
- paced: configurazioni di sistema, dispositivi, operazioni autorizzate e audit.
- pace-nas-api: API HTTPS del pannello NAS, autenticazione e autorizzazioni.
- pace-storage: inventario e operazioni storage protette.
- pace-share: gestione SMB/NFS/WebDAV.
- pace-backup: backup, verifica e ripristino.
- pace-apps: catalogo e orchestrazione OCI.
- paceos-ai-gateway e paceos-ai-tools: assistente nativo separato con strumenti tipizzati e conferme.

Nessun servizio deve accettare comandi shell arbitrari dal browser o dal modello AI. Le operazioni privilegiate passano da PolicyKit, allowlist, conferma e audit. PaceAI non riceve privilegi root.
