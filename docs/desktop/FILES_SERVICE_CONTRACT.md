# Contratto del servizio file PaceOS — v1

## Stato
Specifica versionata del confine tra file manager e servizio utente org.paceos.Files1. Non esiste ancora un daemon che implementa queste API: il file manager React continua a usare il filesystem virtuale del browser.

## Architettura
- Il servizio gira nella sessione dell'utente autenticato, con il suo UID. Non gira come root e non concede privilegi amministrativi.
- Prima integrazione prevista: Qt/C++ con GIO (GFile, enumerazione asincrona, monitor directory e operazioni file).
- Il frontend invoca solo metodi D-Bus tipizzati; nessun endpoint accetta comandi shell, eseguibili o script.
- Il servizio rispetta permessi POSIX/ACL e non li aggira né eleva i privilegi.
- Dischi rimovibili e condivisioni sono visibili solo dopo il mount. SMB/NFS/WebDAV dipendono dai backend GIO/GVfs installati e configurati.

## API v1
Il contratto D-Bus è in services/contracts/org.paceos.Files1.xml.

| Metodo | Scopo |
|---|---|
| ListDirectory(uri, page_token, page_size) | Elenco paginato |
| GetItemInfo(uri) | Proprietà e capacità effettive |
| CreateDirectory(parent_uri, display_name) | Crea una cartella |
| CreateEmptyFile(parent_uri, display_name) | Crea un file vuoto |
| RenameItem(uri, new_display_name) | Rinomina |
| StartCopy(source_uris, destination_uri) | Copia asincrona |
| StartMove(source_uris, destination_uri) | Spostamento asincrono |
| StartTrash(uris) | Cestino tramite backend GIO |
| GetJobStatus(job_id), CancelJob(job_id) | Stato e cancellazione best-effort |

I lavori emettono segnali di avanzamento e risultato. L'annullamento non garantisce il ripristino di elementi già copiati o spostati: il risultato deve indicare successi parziali ed errori. Nessun metodo di eliminazione permanente è esposto in v1.

## Validazione e sicurezza
1. Accettare solo URI GIO validi e schemi supportati da una allowlist; rifiutare schemi sconosciuti e URI malformati.
2. Non concatenare stringhe URI per costruire percorsi: usare le API GIO.
3. Il nome deve essere un singolo componente: rifiutare separatori, nomi speciali, byte NUL e nomi non validi per il filesystem.
4. Non seguire silenziosamente link simbolici. Esporre is_symlink e documentare la semantica per ogni operazione.
5. Non sovrascrivere elementi esistenti senza scelta esplicita della UI. I conflitti restituiscono errore e non perdono dati.
6. Rispettare permessi, ACL, mount read-only, spazio e capability effettive.
7. Le operazioni multiple hanno job identificabile, stato finale ed errori. Un'interruzione non deve essere presentata come successo.
8. Le modifiche esterne sono rilevate con monitor directory GIO.
9. Non registrare contenuti dei file nei log. Registrare operazione, UID, timestamp, esito e codice errore; redigere gli URI sensibili.
10. L'interfaccia NAS remota non si collega al bus D-Bus: richiederà un backend autenticato separato.

## Errori tipizzati minimi
- org.paceos.Files1.Error.InvalidUri
- org.paceos.Files1.Error.UnsupportedScheme
- org.paceos.Files1.Error.NotFound
- org.paceos.Files1.Error.PermissionDenied
- org.paceos.Files1.Error.ReadOnly
- org.paceos.Files1.Error.NameConflict
- org.paceos.Files1.Error.InvalidName
- org.paceos.Files1.Error.UnsupportedOperation
- org.paceos.Files1.Error.Busy
- org.paceos.Files1.Error.Io

## Sequenza d'implementazione
1. Servizio di sola lettura: introspezione D-Bus, ListDirectory, GetItemInfo, monitor e gestione errori.
2. Test con directory temporanee, file grandi, permessi negati, symlink, nomi Unicode, mount rimossi e condivisioni irraggiungibili.
3. Collegare il file manager Qt/QML a un modello asincrono con caricamento, stati vuoti ed errori.
4. Aggiungere creazione e rinomina, poi copia/spostamento/cestino con job e cancellazione.
5. Solo dopo test di sicurezza e regressione, valutare un adapter locale per il prototipo React. La demo browser non diventa un client privilegiato.

## Criteri di accettazione
- [ ] Servizio come utente normale, senza capability root.
- [ ] Navigazione reale e gestione di directory vuote/non leggibili.
- [ ] Permessi e mount read-only rispettati.
- [ ] Nessuna traversata di percorso o sovrascrittura involontaria.
- [ ] Copia/spostamento/cestino mostrano progresso ed errori parziali.
- [ ] Modifiche esterne aggiornano la vista.
- [ ] Test automatici su filesystem temporanei, mai dati personali.
- [ ] Il client conferma l'operazione solo dopo l'esito del servizio.
