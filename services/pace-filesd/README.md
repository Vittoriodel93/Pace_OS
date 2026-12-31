# Pace Files1 — daemon GIO/D-Bus

Il servizio gira nel bus D-Bus della sessione utente, con i permessi dell'utente corrente. Non richiede privilegi root e non esegue comandi shell.

## Operazioni presenti nel sorgente
- ListDirectory con paginazione e GetItemInfo.
- CreateDirectory, CreateEmptyFile, RenameItem, con rifiuto dei conflitti.
- StartCopy, StartMove, StartTrash: job con identificativo, segnali per elemento, stato e annullamento best-effort.
- Preflight di copia/spostamento: la destinazione deve essere una directory esistente; rifiuta destinazioni uguali alla directory sorgente o annidate al suo interno, per evitare ricorsione.
- RestoreTrashItem: ripristino tramite trash::orig-path quando il backend espone l'attributo; rifiuta sovrascritture.
- ListMounts: rileva i mount già attivi tramite GVolumeMonitor.
- DirectoryChanged: monitor GIO per le directory visitate dal file manager.

## Dispositivi e condivisioni
Il file manager può navigare mount locali e URI SMB/NFS/WebDAV gestiti da GIO/GVfs quando i relativi backend sono installati e configurati. I dispositivi USB sono rilevati quando risultano montati dal sistema. Il daemon non monta/smonta direttamente volumi né raccoglie password: la gestione interattiva dei mount e delle credenziali deve essere integrata con GVfs/udisks2 e l'autorizzazione desktop in un incremento successivo.

## Limiti e verifica
Il progresso è comunicato sia per elemento sia in byte per il file attualmente trasferito; per le cartelle il segnale byte segue i singoli file contenuti, non fornisce ancora una percentuale aggregata affidabile dell’intera struttura. L'annullamento è best-effort; i file completati prima dell'annullamento restano completati. Errori parziali sono comunicati nel segnale JobFinished. Il ripristino dipende dal backend cestino. Lo stato condiviso dei job (stato, messaggio, conteggio completati e totale) viene letto/scritto tramite mutex per job; gli snapshot usati per risposte e segnali sono copiati sotto lock. La cancellazione usa GCancellable, che supporta l'accesso concorrente. Questa modifica non sostituisce i test di stress e di annullamento.

La protezione contro destinazioni annidate è stata aggiunta al sorgente. La sincronizzazione dello stato job e la protezione contro destinazioni annidate sono presenti nel sorgente. Il sorgente e il client Qt/QML non sono stati compilati o testati; le modifiche non sono quindi validate a runtime. Non considerare ancora questa implementazione pronta per dati importanti o per una ISO di produzione.

Dipendenze: C++17, CMake, pkg-config, GIO 2.x; per condivisioni GVfs e i backend di protocollo pertinenti.
