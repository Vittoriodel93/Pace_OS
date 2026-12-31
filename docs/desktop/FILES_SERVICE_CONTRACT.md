# Contratto del servizio file PaceOS — Files1 v1

## Stato dell'implementazione
Il daemon GIO/D-Bus ora contiene implementazioni per creazione di file/cartelle, rinomina, job di copia/spostamento/cestino, annullamento, ripristino del cestino, monitoraggio delle directory visitate e inventario dei mount già attivi. Il codice e il client Qt/QML non sono stati compilati né testati: queste funzioni sono implementate nel sorgente, ma non sono ancora validate come funzionanti in una release.

## Architettura e limiti
- Daemon nella sessione dell'utente, con UID e permessi correnti; nessun root.
- GIO/GVfs gestisce URI locali e, se i backend sono installati/configurati, SMB/NFS/WebDAV.
- I dispositivi USB e le condivisioni sono accessibili quando il sistema li ha montati; ListMounts mostra i mount attivi.
- Il servizio non monta né smonta volumi in autonomia: mount/unmount resta responsabilità dell'integrazione desktop con udisks2/GVfs e le autorizzazioni appropriate.
- Nessun comando shell arbitrario, nessuna sovrascrittura automatica e nessuna eliminazione permanente esposta.

## API
| Metodo | Funzione |
|---|---|
| ListDirectory, GetItemInfo | Navigazione e metadati |
| CreateDirectory, CreateEmptyFile | Creazione |
| RenameItem | Rinomina senza sovrascrittura |
| StartCopy, StartMove, StartTrash | Job asincroni |
| GetJobStatus, CancelJob | Stato e annullamento best-effort |
| RestoreTrashItem | Ripristino usando trash::orig-path, se disponibile |
| ListMounts | Elenco dei mount attivi |

I segnali DirectoryChanged, JobProgress, JobBytesProgress e JobFinished aggiornano la UI. JobBytesProgress riporta i byte trasferiti e la dimensione del file corrente; per le cartelle non è ancora una percentuale aggregata dell’intera struttura. I campi mutabili dei job (stato, messaggio, completati e totale) sono protetti da mutex per job; le risposte GetJobStatus e i segnali di avanzamento usano snapshot copiati sotto lock. GCancellable resta il meccanismo di annullamento concorrente. I trasferimenti sono per elemento: un errore può lasciare completati gli elementi precedenti e viene restituito come failed/partial. L'annullamento è best-effort e non annulla le operazioni già concluse. I conflitti di destinazione non vengono sovrascritti. Prima di avviare copia/spostamento, la destinazione deve essere una directory esistente; viene inoltre rifiutata una destinazione uguale alla directory sorgente o contenuta al suo interno, per evitare copie ricorsive dentro la stessa struttura.

## Validazione e sicurezza
- Sono ammessi URI file, smb, nfs, dav, davs e trash; credenziali incorporate rifiutate.
- Nomi singoli, non vuoti, senza separatori o componenti speciali.
- Link simbolici non seguiti durante la copia; le altre semantiche dipendono da GIO.
- Le autorizzazioni POSIX/ACL, mount read-only e credenziali GVfs restano gestite dal sistema.
- Il ripristino rifiuta destinazioni già esistenti.
- Nessun log del contenuto dei file; gli URI possono contenere dati sensibili e vanno redatti nei log di produzione.

## Da completare prima di dichiarare la funzione stabile
- Montaggio/smontaggio interattivo di volumi USB e condivisioni tramite udisks2/GVfs con conferma/PolicyKit.
- Monitoraggio robusto delle directory aperte e rilascio dei monitor quando non più necessari.
- Avanzamento aggregato in byte per l’intera struttura delle cartelle (il segnale attuale riporta il file corrente).
- Gestione transazionale/rollback delle directory parzialmente copiate in caso di errore o annullamento.
- Test automatici su filesystem temporanei, volumi rimovibili, mount read-only, GVfs e conflitti.
- Test di stress concorrente su creazione, polling, avanzamento, completamento e annullamento dei job; lo stato interno dei job è ora protetto da mutex per job, ma i segnali e il ciclo completo non sono ancora validati.
- Test di recupero cestino su backend che espongono trash::orig-path.

## Criteri di accettazione
- [ ] Compilazione daemon e client Qt/QML.
- [ ] Creazione/rinomina senza sovrascrittura.
- [ ] Copia/spostamento con progresso per elemento e in byte, errori parziali e annullamento.
- [ ] Verificare su filesystem temporanei che destinazioni non-directory e destinazioni annidate nella sorgente siano rifiutate.
- [ ] Cestino e recupero verificati su backend supportati.
- [ ] Modifiche esterne aggiornano la directory aperta.
- [ ] USB, SMB, NFS, WebDAV verificati su mount reali.
- [ ] Nessun privilegio root o accesso non autorizzato.
