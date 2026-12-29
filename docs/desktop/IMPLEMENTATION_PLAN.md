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

Il client Qt/QML espone i metodi e una prima UI con selezione, azioni, avanzamento per elemento e mount già attivi. Non è compilato né testato. Il progresso non è ancora in byte; il mount/unmount interattivo, la gestione credenziali e l'integrazione PolicyKit/udisks2 restano da completare.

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
- [ ] Revisione thread-safety e progresso in byte.
- [ ] Mount/unmount interattivo con autorizzazione.
