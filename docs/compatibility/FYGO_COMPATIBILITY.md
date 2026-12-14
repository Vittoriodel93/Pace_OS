# Compatibilità e interoperabilità con FygoOS

## Obiettivo

PaceOS deve poter lavorare nella stessa rete di un Fygo NAS, accedere ai file condivisi e offrire un percorso di sviluppo per applicazioni distribuibili su entrambe le piattaforme. Non deve essere presentato come clone, build ufficiale o sistema capace di eseguire indiscriminatamente ogni app Fygo.

## Cosa è documentato pubblicamente

La documentazione ufficiale Fygo descrive:
- supporto hardware x86 e ARM;
- filesystem ext4, Btrfs e ZFS, RAID e permessi ACL;
- servizi di condivisione file, backup, snapshot e sincronizzazione;
- Docker e applicazioni NAS;
- App Center e una piattaforma per sviluppatori;
- pacchetti applicativi Fygo con estensione `.fpk`, creati con `fygopack`;
- `appcenter-cli` per installare pacchetti locali e gestire le app su dispositivi FygoOS;
- Open API per autorizzazione file/cartelle, ACL, conversione percorsi, configurazione piattaforma e interazioni con pagine host.

Fonti ufficiali consultate:
- https://fygonas.com/
- https://fygonas.com/open-source
- https://developer.fygonas.com/docs/guide/
- https://developer.fygonas.com/api/overview/
- https://developer.fygonas.com/api/calling/
- https://developer.fygonas.com/docs/cli/fygopack/
- https://developer.fygonas.com/docs/cli/appcentercli/
- https://developer.fygonas.com/docs/quick-started/create-application/
- https://developer.fygonas.com/docs/quick-started/publish-application/
- https://help.fygonas.com/articles/v1/start/install-app

## Interoperabilità file e rete

PaceOS NAS dovrà supportare protocolli standard:
- SMB/CIFS (client e server Samba);
- NFS;
- WebDAV su HTTPS;
- opzionalmente SFTP e iSCSI, con configurazione esplicita e test dedicati.

Questo consente di accedere ai dati di un Fygo NAS dalla rete locale o remota quando il servizio è abilitato e l'utente dispone dei permessi. L'accesso remoto deve usare TLS, autenticazione e configurazione sicura; non copiare o imitare il servizio proprietario Fygo Connect.

## Compatibilità con il catalogo e le app Fygo

### Pacchetti .fpk

`.fpk` è il formato di pacchetto applicativo documentato da Fygo. La struttura può includere manifest, configurazione privilegi/risorse, script lifecycle, UI e progetti Docker. Non è un formato universale Linux e il comando `appcenter-cli` è documentato per i dispositivi FygoOS.

Strategia PaceOS:
1. supportare direttamente i servizi OCI/Docker quando il progetto Fygo espone un `docker-compose.yaml` standard, dopo revisione di immagini, porte, volumi, utenti, variabili e licenze;
2. creare un adapter di importazione che legga solo i metadati e le risorse dichiarate del pacchetto, senza eseguire script `.fpk` automaticamente;
3. offrire un percorso di ricreazione OCI per le app compatibili, mantenendo le differenze di configurazione visibili all'utente;
4. sviluppare un exporter `fygopack` per pubblicare applicazioni originali PaceOS anche su FygoOS, solo dopo test su un dispositivo FygoOS;
5. non dichiarare che PaceOS può installare direttamente ogni `.fpk` o ospitare il catalogo proprietario Fygo.

La documentazione Fygo indica che l'invio delle app all'App Center è soggetto a revisione e avviene tramite il processo di pubblicazione ufficiale. La pubblicazione richiede test, informazioni di rilascio e dichiarazioni di autorizzazione/redistribuzione quando necessarie.

### Open API Fygo

L'Open API pubblica attualmente documenta:
- SDK JavaScript per interazioni UI e selezione/autorizzazione file;
- scope espliciti come accesso condiviso, accesso utente, verifica ACL, conversione percorsi e configurazione piattaforma;
- backend API tramite socket Unix `/var/run/trim_open_gateway_apiscope.socket`, endpoint `POST /api/v1/trimapp`;
- token runtime `TRIM_API_TOKEN`, da non inserire nel frontend né salvare.

Questa API è pensata per app eseguite nel runtime Fygo. Non è un'API generale per controllare un dispositivo Fygo da PaceOS. PaceOS potrà implementare un adapter solo quando l'app è effettivamente ospitata su FygoOS; nel proprio ambiente dovrà usare servizi e API PaceOS equivalenti, senza esporre token Fygo o simulare autorizzazioni.

### App proprietarie Fygo

Fygo TV, Fygo Photos, Fygo Sync, Fygo Seek e altre app proprietarie non sono automaticamente compatibili con PaceOS. Possiamo:
- accedere ai file e ai servizi esposti con protocolli documentati;
- usare alternative open source con funzioni equivalenti;
- sviluppare app PaceOS con export/pubblicazione per Fygo quando il formato e le condizioni ufficiali lo consentono.

Non copiare APK, binari, immagini, codice, credenziali o servizi proprietari. Non fare reverse engineering di endpoint privati o flussi di autenticazione.

## Matrice di verifica

| Area | Strategia | Stato |
|---|---|---|
| File SMB | client CIFS, credenziali e test ACL | Da implementare |
| NFS | client NFS e test UID/GID | Da implementare |
| WebDAV | client standard e TLS | Da implementare |
| Container Fygo Docker | import controllato compose/OCI | Da implementare |
| Pacchetto .fpk | analisi metadati senza esecuzione automatica | Da implementare |
| Export app PaceOS per Fygo | fygopack e test FygoOS | Da implementare |
| Fygo Open API | adapter solo nel runtime Fygo autorizzato | Da implementare |
| App proprietarie Fygo | compatibilità da valutare per singola app | Non garantita |
| Fygo Connect | nessuna integrazione non documentata | Non verificato |

## Regole di sicurezza

- Non eseguire script lifecycle di pacchetti importati senza revisione e consenso.
- Non installare container con privilegi elevati o mount host ampi per impostazione predefinita.
- Mostrare immagini, porte, volumi, capabilities, utente runtime e provenienza prima dell'installazione.
- Non esporre token o credenziali nel browser.
- Verificare licenze e autorizzazioni di redistribuzione.
- Conservare log, rollback e possibilità di disinstallazione.
