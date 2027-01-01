# Piano di implementazione PaceOS Desktop

## Direzione
PaceOS deve offrire un'esperienza familiare a Windows 10 usando servizi Linux nativi. La UI React di App/ è il prototipo e riferimento visivo: la base Kimi resta intatta e non viene sostituita. La shell nativa Qt 6/QML è un livello separato.

## File Manager nativo
Il servizio Files1 è stato esteso nel sorgente con:
- navigazione e metadati GIO;
- creazione di file e cartelle e rinomina senza sovrascrittura;
- copia, spostamento e cestino tramite job, stato e annullamento best-effort;
- ripristino dal cestino quando il backend fornisce il percorso originale;
- monitoraggio GIO delle directory visitate;
- elenco dei mount attivi tramite GVolumeMonitor;
- navigazione di mount locali e URI SMB/NFS/WebDAV quando GIO/GVfs e i relativi backend sono presenti.

Il client Qt/QML espone i metodi e una prima UI con selezione, azioni, avanzamento per elemento e in byte per il file corrente, e mount già attivi. Non è compilato né testato. Il progresso aggregato in byte per le cartelle non è ancora disponibile; il mount/unmount interattivo, la gestione credenziali e l'integrazione PolicyKit/udisks2 restano da completare.

## Sicurezza
- Servizio utente senza root.
- Nessuna shell arbitraria.
- Nessuna sovrascrittura automatica.
- Il mount e le credenziali sono responsabilità di GVfs/udisks2 e dell'interfaccia autorizzata.
- Le operazioni remote NAS useranno un backend HTTPS autenticato separato, non D-Bus esposto in rete.

## Verifiche necessarie
- [ ] Build daemon e client Qt/QML.
- [ ] Test filesystem temporanei, conflitti, permessi, symlink e annullamento.
- [ ] Test cestino/ripristino su backend supportati.
- [ ] Test monitoraggio e rimozione mount.
- [ ] Test USB, SMB, NFS e WebDAV su sistemi con backend installati.
- [x] Protezione mutex dello stato dei job nel sorgente.
- [x] Segnale di avanzamento in byte per il file corrente nel sorgente.
- [ ] Test di stress thread-safety e progresso aggregato in byte per le cartelle.
- [ ] Mount/unmount interattivo con autorizzazione.


## Nuovo blocco — Pace Hardware e driver

Riferimento funzionale: Zorin OS Additional Drivers e opzione installer per driver/firmware di terze parti. È stata aggiunta la specifica [Pace Hardware](../hardware/DRIVER_MANAGEMENT.md).

- [x] Primo daemon D-Bus read-only con inventario procfs/sysfs e dettagli dispositivo aggiunto nel sorgente (non compilato/testato).\n- [ ] Rilevamento hotplug, identificativi PCI/USB completi, VRAM e integrazione UI Pace Settings.
- [ ] Catalogo driver/firmware firmato e legato alla release Linux scelta.
- [ ] Resolver per kernel, architettura, Secure Boot, GPU, Vulkan, DKMS e dipendenze.
- [ ] Servizio privilegiato con PolicyKit, piano visibile, consenso e audit.
- [ ] Ripristino driver/kernel precedente dove supportato.
- [ ] Test su AMD, Intel, NVIDIA, Wi-Fi, Bluetooth, audio, periferiche e Secure Boot.

Non installare driver automaticamente prima della scelta della base Linux e della disponibilità di repository firmati.