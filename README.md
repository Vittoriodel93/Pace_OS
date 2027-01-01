## Repository unico PaceOS

Questo repository contiene sia il sistema operativo sia il sito ufficiale:
- `website/`: sito e demo browser, pubblicati da Netlify.
- Le cartelle tecniche alla radice: sviluppo del sistema operativo Desktop e NAS.
- `docs/`: documentazione, specifiche e roadmap condivise.

Regole operative:
- Per il **sito**, intervenire solo su `website/` e sulla configurazione Netlify.
- Per il **sistema operativo**, intervenire sulle cartelle tecniche e sulla documentazione, senza modificare il sito se non richiesto.
- Le automazioni GitHub Actions del sito e dell'OS sono separate in base ai percorsi.
- Netlify deve essere collegato a questo repository e pubblicare la cartella `website/`; la configurazione è in `netlify.toml`.
- La demo pubblicata è una simulazione web. Non è il sistema operativo installabile e non modifica il computer host.

Sito: https://paceossite.netlify.app/

---

# PaceOS

**Semplice. Veloce. Tuo.**  

**Formato di distribuzione:** PaceOS è un sistema operativo Linux e la release sarà una ISO avviabile (Live e installabile), non un installer Windows `.exe`. La ISO non è ancora pronta: verrà preparata dopo il completamento e la verifica della shell, dei servizi e dell'installer Linux.

Sistema operativo Linux con desktop familiare in stile Windows 10 e una seconda modalità NAS.

![Versione](https://img.shields.io/badge/versione-0.1.x-blue) ![Base](https://img.shields.io/badge/base-Linux-informational) ![Stato](https://img.shields.io/badge/stato-demo%20in%20sviluppo-yellow)

> La 0.1.0 è la fondazione tecnica e il primo scaffold. Non è ancora una demo completa, una ISO installabile o un prodotto pronto per dati importanti.

## Due edizioni, una piattaforma

- **PaceOS Desktop** — ambiente quotidiano con desktop, menu Start, barra applicazioni, finestre, file manager, impostazioni complete, notifiche, selezione multipla, menu contestuale e controlli alimentazione.
- **PaceOS NAS** — pannello web e servizi per dischi, volumi, utenti, permessi, condivisioni, backup, snapshot, Docker, macchine virtuali, monitoraggio e applicazioni.

Le due edizioni condividono base Linux, servizi, gestione pacchetti, aggiornamenti, sicurezza e identità PaceOS. Le funzioni NAS devono poter essere amministrate dal browser anche da un altro dispositivo.

## Esperienza desktop

Obiettivo: familiarità e semplicità di Windows 10, con implementazione Linux originale:
- menu Start, ricerca, app fissate e lista applicazioni;
- taskbar, area notifiche, calendario e impostazioni rapide;
- finestre trascinabili, ridimensionabili su 8 lati, snap, minimizza, massimizza e chiudi;
- menu destro contestuale coerente con il contesto: Nuova cartella, Nuovo file, Aggiorna/F5, Ordina, Visualizza, Proprietà;
- modalità selezione con checkbox, selezione multipla, Ctrl/Shift, copia, sposta, rinomina e cestino;
- Impostazioni organizzate per Sistema, Schermo, Audio, Rete, Personalizzazione, App, Account, Privacy e sicurezza, Aggiornamenti, Archiviazione, Accessibilità, Data/ora e Alimentazione;
- sospensione/riposo, blocco, disconnessione, riavvio e spegnimento, con conferma e gestione delle operazioni in corso.

## Funzioni NAS

- inizializzazione guidata, dischi e SMART, volumi e filesystem;
- ext4 come opzione semplice; Btrfs per snapshot e controlli d'integrità; ZFS solo quando pacchetti e licenze della distribuzione lo consentono;
- RAID software e avvisi chiari: RAID non sostituisce un backup;
- utenti, gruppi, quote e permessi; condivisioni SMB/CIFS, NFS e WebDAV;
- backup, snapshot, ripristino, sincronizzazione e cestino;
- Docker/OCI, catalogo applicazioni, macchine virtuali dove supportate le estensioni hardware;
- monitoraggio CPU, RAM, dischi, temperature e rete;
- accesso remoto solo tramite configurazione esplicita, TLS e autenticazione forte.

## App Center e compatibilità

PaceWin dovrà rendere semplice l'apertura guidata di EXE/MSI tramite Wine/Bottles e Proton/UMU, con ambienti isolati, controllo della provenienza e matrice di compatibilità. Pace Hardware dovrà rilevare automaticamente dispositivi e driver e proporre installazioni verificate con conferma, PolicyKit e possibilità di ripristino. Sono specifiche in progettazione, non funzioni già operative: [gestione hardware e driver](docs/hardware/DRIVER_MANAGEMENT.md) · [compatibilità Windows](docs/compatibility/WINDOWS_APPS.md).

Il catalogo PaceOS dovrà privilegiare Flatpak per le app desktop, pacchetti nativi firmati per i componenti di sistema e container OCI per i servizi NAS. Le app web potranno essere installate come collegamenti/app isolate. Per le applicazioni Windows è previsto PaceWin con Wine/Bottles/Proton e una matrice di compatibilità verificata per singolo programma.

L'interoperabilità FygoOS userà SMB/NFS/WebDAV e le API pubbliche documentate. Il formato `.fpk` e gli strumenti `fygopack`/`appcenter-cli` sono specifici del runtime Fygo: PaceOS potrà preparare e pubblicare app originali compatibili su Fygo App Center tramite il processo ufficiale, e importare con cautela progetti Docker/OCI standard. Non può essere dichiarato compatibile con ogni app `.fpk` né installare direttamente il catalogo proprietario Fygo. Non si copieranno binari, store o servizi proprietari.

Per software Windows: Wine, Proton e Bottles sono opzioni da testare per singola applicazione. Driver Windows, anti-cheat e software che dipende da componenti proprietari non sono garantiti.

## Base e architettura

La base Linux della distribuzione finale verrà scelta e validata in base a supporto di sicurezza, hardware, driver, aggiornamenti e manutenzione. Non vincoliamo PaceOS a una distribuzione specifica in questa fase. Pace Shell e i servizi PaceOS restano componenti originali e separati dalla base.

Pace Shell usa Qt 6/QML. La sessione desktop completa richiederà un compositor Wayland e servizi di sistema integrati; il prototipo attuale è una normale applicazione Qt e non sostituisce ancora il desktop di sistema.

## Repository

| Percorso | Contenuto |
|---|---|
| `App/` | Prototipo desktop React/Vite derivato dal lavoro Kimi |
| `website/` | Sito e demo browser legacy attualmente pubblicata |
| `shell/` | Scaffold Pace Shell Qt/QML |
| `native/paceos-shell/` | Scaffold Qt/QML parallelo da consolidare |
| `services/` | Specifica dei futuri servizi di sistema e NAS |
| `iso/` | Script preparatorio per ISO Live, non ancora release |
| `docs/` | Architettura, compatibilità, specifiche e roadmap |
| `scripts/` | Utility di sviluppo e pubblicazione |

## Stato prototipo 0.1.2

- [x] Repository e struttura iniziale.
- [x] Piano tecnico e scaffold Qt/QML.
- [x] Requisiti Desktop + NAS documentati.
- [x] Strategia di compatibilità e integrazione Fygo documentata.
- [ ] Demo desktop completa e testata.
- [ ] Pannello web NAS e servizi reali.
- [ ] App Center con installazione, aggiornamento e rimozione verificati.
- [ ] Test su hardware reale e VM.
- [ ] ISO Live e installer dopo il superamento dei test demo.

## Build del prototipo shell

Requisiti: CMake >= 3.20, Ninja, compilatore C++17 e Qt 6 Quick/Quick Controls 2.

```bash
cd shell
cmake -B build -GNinja -DCMAKE_BUILD_TYPE=RelWithDebInfo
cmake --build build
./build/paceshell
```

Eseguire prima in una sessione grafica esistente o VM. Non impostare il prototipo come shell predefinita.

## Sicurezza

Non usare la demo NAS con dati importanti. Prima di abilitare gestione dischi o RAID servono controlli di dispositivo, conferme distruttive, backup e test di ripristino. Non committare password, token o chiavi private. Verificare le licenze di ogni componente e pacchetto.

Consulta [specifica Desktop e NAS](docs/product/DESKTOP_NAS_SPEC.md), [piano Desktop nativo](docs/desktop/IMPLEMENTATION_PLAN.md), [piano NAS](docs/nas/IMPLEMENTATION_PLAN.md), [compatibilità Windows](docs/compatibility/WINDOWS_APPS.md), [interoperabilità Fygo](docs/compatibility/FYGO_COMPATIBILITY.md), [architettura](docs/architecture/ARCHITECTURE.md) e [roadmap](docs/roadmap/ROADMAP.md).


## Materiale Kimi integrato e stato

Il materiale ricevuto da Kimi comprende una proposta HTML per il desktop, uno script di build ISO, uno script di pubblicazione e una documentazione iniziale. La proposta HTML fa riferimento a `css/style.css`, `js/core.js` e `js/apps.js`: questi tre file non sono ancora stati consegnati, quindi non viene presentata come demo completa.

Per non interrompere la Prova Live, la demo browser attualmente pubblicata resta `website/demo/`. Il prototipo React resta in `App/`; le due implementazioni non vengono sovrascritte.

## ISO Live e installatore guidato

L'obiettivo di distribuzione PaceOS è una **ISO Linux avviabile in modalità Live e installabile**, con procedura guidata in stile Windows. Non è un installer Windows `.exe`.

**Stato reale: progettazione dell'installer; ISO non pronta.** Lo script `iso/build.sh` è sperimentale/legacy: prepara una Live Debian con XFCE e la vecchia demo browser. Non è la pipeline della release PaceOS e non deve essere sbloccato o usato per dichiarare il sistema installabile.

È stata aggiunta la specifica [architettura dell'installer](docs/installation/INSTALLER_ARCHITECTURE.md) e aggiornata la [guida installazione](docs/installation/INSTALLATION.md). Il flusso previsto comprende lingua, tastiera, rete, tipo installazione, rilevamento dischi, anteprima partizioni, cifratura opzionale, fuso orario, account, riepilogo, avanzamento e riavvio. Calamares è il candidato iniziale per il backend, ma la scelta resta da confermare dopo la selezione della base Linux.

La schermata QML `FirstRunWizard.qml` è soltanto l'OOBE successiva all'installazione: non partiziona dischi e non sostituisce l'installer. La demo React/Kimi resta indipendente e non viene modificata dalla pipeline ISO.

La ISO e l'installer verranno implementati e verificati su macchine virtuali e dischi virtuali prima di qualsiasi prova su hardware reale. Nessuna formattazione senza riepilogo e conferma esplicita. La pipeline di build ISO non viene avviata durante questo blocco di sviluppo.

## Pubblicazione Git

Lo script `scripts/publish.sh` non reinizializza il repository, non cambia il remote e non contiene token. Verifica di essere nella copia locale di Pace_OS, crea un commit delle modifiche già preparate e invia il ramo main al remote origin.


## Aggiornamento sviluppo desktop — 0.1.2

Il progetto Kimi presente in `App/` è il prototipo desktop React attualmente in sviluppo e resta il riferimento per l'interfaccia. Sono state aggiunte operazioni contestuali, selezione multipla, Taglia/Copia/Incolla, un Cestino recuperabile, salvataggio dei file di testo e pagine Impostazioni estese. Tutte queste funzioni restano nel filesystem virtuale e nelle preferenze del browser. La barra di sistema distingue la connettività del browser dai controlli hardware ancora da integrare.

**Limite attuale:** il file manager usa ancora un filesystem virtuale salvato nel browser; non legge o modifica i file reali di Linux. Le azioni di sospensione, riavvio e spegnimento nella demo sono informative: solo la shell nativa potrà invocare i servizi Linux autorizzati. Rete, Bluetooth, batteria, audio di sistema, aggiornamenti, driver e alimentazione reale richiedono servizi nativi PaceOS. Le build automatiche Netlify sono sospese durante lo sviluppo; la pubblicazione verrà eseguita manualmente dopo l'approvazione della demo.


## Avanzamento sviluppo — servizio file nativo (contratto v1)

È stato aggiunto il contratto D-Bus `org.paceos.Files1` e il daemon GIO/D-Bus con client Qt/QML. Nel sorgente sono presenti navigazione paginata, metadati, creazione, rinomina, job di copia/spostamento/cestino, annullamento, ripristino condizionato, monitoraggio delle directory visitate e rilevamento dei mount attivi. Il progresso viene segnalato per elemento e in byte per il file corrente; per le cartelle non è ancora aggregato. Il servizio opera con i privilegi dell’utente, senza shell arbitraria e senza root. **Codice non compilato né testato: le funzioni non sono ancora validate a runtime.**

## Riferimenti tecnici da studiare — FygoOS, Zorin OS, Winux e Wild OS

Questi progetti sono riferimenti comparativi per progettare PaceOS. Non sono basi da copiare e non implicano che le relative funzioni siano già implementate in PaceOS. Prima di adottare una soluzione, verificarne licenza, manutenzione, sicurezza, requisiti hardware e compatibilità con l'architettura PaceOS.

### FygoOS / Fygo NAS — riferimento funzionale per il NAS

- Sito ufficiale: https://fygonas.com/
- Centro assistenza: https://help.fygonas.com/
- Storage e volumi: https://help.fygonas.com/articles/v1/volume/create
- Permessi Windows ACL: https://help.fygonas.com/articles/v1/file/acl
- Ruoli e utenti: https://help.fygonas.com/articles/v1/contact/user-role
- Condivisione file: https://help.fygonas.com/articles/v1/file/share
- Cartelle di team: https://help.fygonas.com/articles/v1/file/team
- Accesso remoto: https://help.fygonas.com/articles/v1/access/how-access
- Versioni dei file: https://help.fygonas.com/articles/v1/file-versoning/how-to-use
- Foto AI: https://help.fygonas.com/articles/v1/photo/photo-ai
- Ricerca AI multimediale: https://help.fygonas.com/articles/v1/seek/seek-ai
- Librerie multimediali Fygo TV: https://help.fygonas.com/articles/v1/media/media_install

Obiettivo PaceOS: offrire funzioni equivalenti e integrate, senza dipendere dal software proprietario Fygo:
- NAS e cloud personale su hardware x86-64 e, dove supportato, ARM; desktop locale e pannello web remoto devono usare gli stessi account, servizi, file e autorizzazioni.
- Gestione dischi, SMART, volumi, filesystem ext4/Btrfs e ZFS quando disponibile e compatibile con licenze e manutenzione della distribuzione; RAID software con avvisi, controlli e procedure di recupero.
- Utenti, gruppi, quote, cartelle personali e cartelle condivise/team; ACL granulari con ereditarietà, regole Allow/Deny e anteprima dei permessi effettivi. Progettare interoperabilità con Windows ACL/SMB senza presumere che i permessi POSIX siano equivalenti.
- Servizi di condivisione SMB, NFS e WebDAV; FTP solo se necessario e con configurazione sicura. Supporto a storage USB/esterno e mount remoti secondo permessi.
- Accesso remoto con TLS, autenticazione forte, gestione sessioni, protezione da tentativi abusivi e configurazione esplicita; valutare relay/P2P/DDNS senza esporre servizi non protetti.
- Docker/OCI, catalogo di applicazioni NAS, macchine virtuali tramite KVM/libvirt quando hardware e architettura lo consentono; isolamento e permessi per ogni app.
- Backup pianificati verso destinazioni multiple, ripristino verificabile, snapshot, versionamento file, sincronizzazione e cestino; RAID non sostituisce il backup.
- Monitoraggio CPU, RAM, GPU quando disponibile, temperature, dischi, SMART, rete, servizi e attività; avvisi e registri amministrativi.
- Gestione download e trasferimenti con code, ripresa, limiti e stato.
- Servizi multimediali: libreria foto/video, indicizzazione, metadati, sottotitoli e transcodifica adattiva, con autorizzazioni esplicite alle cartelle.
- AI locale opzionale per ricerca semantica di foto/video, categorie e riconoscimento; modelli selezionabili in base a RAM/CPU/GPU, elaborazione locale, indicizzazione controllabile ed esclusione di cartelle private.
- App mobile/web e sincronizzazione multi-dispositivo da progettare come client dei servizi PaceOS, non come sistemi separati.

Compatibilità Fygo: SMB/NFS/WebDAV e container OCI/Docker standard sono i primi percorsi di interoperabilità. Il formato proprietario .fpk, fygopack, appcenter-cli, servizi, API private e applicazioni dello store Fygo non sono automaticamente compatibili: usare solo documentazione/API pubbliche e licenze autorizzate; non copiare binari o componenti proprietari. Un'app originale potrà essere distribuita su Fygo App Center solo seguendo il processo ufficiale e i relativi requisiti.

### WinRust — riferimento per shell leggera, strumenti nativi e modularità

- Repository: https://github.com/HuhDept/WinRust
- Licenze dichiarate dal progetto: MIT oppure Apache-2.0; verificare comunque la licenza dei singoli componenti e delle dipendenze prima di riutilizzare codice.
- Architettura: applicazioni e strumenti modulari in Rust, con taskbar, file manager, ricerca, Task Manager, Impostazioni, scorciatoie e sistema di plugin.
- Idee da valutare per PaceOS: componenti piccoli e separati, gestione guidata delle dipendenze, operazioni file asincrone con progresso, ricerca veloce con esclusioni configurabili, scorciatoie globali, interfaccia coerente tra strumenti, aggiornamenti verificati e ripristino delle modifiche.
- Studiare soprattutto l'approccio event-driven e l'attenzione a CPU/RAM idle; i benchmark pubblicati sono misure dichiarate dagli autori su una specifica macchina Windows e non vanno assunti come prestazioni garantite su PaceOS.
- WinRust è una shell e un insieme di strumenti per Windows: codice e funzionalità legati a Win32, NTFS, Registro, servizi e task scheduler non sono direttamente trasferibili a Linux. Per PaceOS valutare equivalenti nativi Linux (D-Bus, GIO, systemd, Wayland/Qt, filesystem e servizi standard), mantenendo API e permessi coerenti.
- Non sostituire la base Kimi in `App/` né la futura shell nativa PaceOS con WinRust. È un riferimento tecnico e funzionale, non una nuova base del progetto.

### Zorin OS — riferimento per esperienza desktop e applicazioni Windows

Riferimenti ufficiali aggiuntivi: [driver NVIDIA e Additional Drivers](https://help.zorin.com/docs/hardware/activate-nvidia-drivers/) e [supporto app Windows EXE/MSI](https://help.zorin.com/docs/apps-games/windows-app-support/). PaceOS adotterà il flusso funzionale, non il codice proprietario o pacchetti non verificati.

- Sito: https://zorin.com/os/
- Dettagli tecnici: https://zorin.com/os/details/
- Supporto applicazioni Windows: https://help.zorin.com/docs/apps-games/windows-app-support/

Studiare layout desktop, accessibilità, onboarding da Windows, store multi-formato e rilevamento degli installer Windows con suggerimenti di alternative native. Wine non garantisce compatibilità universale: PaceOS dovrà mantenere una matrice di compatibilità per applicazione e spiegare i limiti.

### Winux — riferimento per familiarità Windows

- Sito: https://winuxos.com/

Studiare l'impostazione grafica familiare agli utenti Windows e le modalità di integrazione delle applicazioni Windows. Verificare sempre stato del progetto, documentazione, sorgenti e dipendenze prima di adottare componenti; non considerarlo una base tecnica già approvata.

### Wild OS — riferimento per sicurezza, desktop KDE e Windows virtualizzato

- Repository: https://github.com/wildorigins/wildos
- README e architettura: https://github.com/wildorigins/wildos/blob/main/README.md

Studiare Debian/KDE Plasma, hardening, AppArmor, cifratura, aggiornamenti firmati, recovery, gestione dispositivi USB e Windows Mode basata su VM Windows 11 Pro con QEMU/KVM e integrazione delle finestre. Valutare con attenzione licenze Windows, requisiti RAM/CPU/GPU/IOMMU e isolamento. Non promettere supporto a giochi con anti-cheat kernel o a driver Windows come se fossero nativi.

### Regole per usare questi riferimenti

1. Conservare PaceOS come progetto autonomo con shell, servizi, identità, App Center e PaceAI originali.
2. Confrontare i progetti per singola funzione e documentare vantaggi, svantaggi, dipendenze, licenze e test necessari.
3. Preferire standard aperti e interoperabili (D-Bus, SMB, NFS, WebDAV, OCI, API documentate) quando appropriato.
4. Non dichiarare una funzione completata finché codice, integrazione e test non lo dimostrano.
5. Le funzionalità elencate in questa sezione sono obiettivi e riferimenti di progettazione, non una dichiarazione che il NAS, il desktop o i servizi siano già operativi.

## Decisione architetturale vincolante — preservare la base Kimi

La base desktop Kimi già presente in `App/` è il punto di partenza ufficiale della demo PaceOS e **non deve essere sostituita, riscritta da zero o rimpiazzata con Zorin OS, Winux, FygoOS, Wild OS o altri desktop**.

- Conservare struttura, componenti, comportamento, identità visiva e reattività della base Kimi.
- La fluidità e la velocità percepite della demo attuale sono requisiti di qualità da preservare durante ogni modifica.
- Le idee dei sistemi di riferimento si studiano e si integrano selettivamente dentro l'architettura PaceOS esistente; non si importa un desktop completo al posto di `App/`.
- Prima di modificare `App/`, ispezionare i componenti interessati e fare interventi piccoli, compatibili e verificabili; evitare refactor estesi non richiesti.
- Le nuove funzioni NAS/Fygo, i servizi nativi, il pannello web, la compatibilità Windows e PaceOS PaceAI devono essere progettati come servizi e moduli integrabili, senza compromettere la UI Kimi.
- La demo React in `App/` e la futura shell Linux nativa sono livelli distinti: la demo resta la base visuale/interattiva già scelta; l'integrazione con i servizi reali avverrà progressivamente tramite contratti/API, senza fingere che la demo sia già collegata al sistema host.
- Nessun riferimento esterno autorizza a cambiare framework, layout o base del progetto. Ogni eventuale migrazione richiederebbe una decisione esplicita dell'utente.

Questa regola prevale sulle proposte architetturali dei riferimenti comparativi.


## Avanzamento sviluppo — architettura modulare e core Rust

La shell nativa continua a usare Qt 6/QML. I servizi vengono separati per responsabilità e potranno usare Rust quando offre vantaggi concreti in sicurezza della memoria, isolamento e robustezza, senza imporre una riscrittura generale.

È stato aggiunto `services/pace-files-core`, una prima libreria Rust per il futuro servizio Files1. Contiene tipi ed errori espliciti e validazione preliminare di URI supportati, credenziali incorporate, nomi di singoli componenti e limiti di paginazione. Non accede al filesystem, non espone D-Bus e non esegue operazioni: il daemon e l'adapter GIO restano da implementare. Sono presenti test unitari nel sorgente, non ancora eseguiti.

La base Kimi in `App/` non è stata modificata. Non sono stati avviati build, test, deploy o generazione ISO.


## Avanzamento sviluppo — Files1 nativo

Il servizio file nativo GIO/D-Bus e il client Qt/QML sono stati estesi nel sorgente con navigazione, metadati, creazione di file/cartelle, rinomina, copia/spostamento/cestino tramite job, annullamento best-effort, ripristino condizionato del cestino, monitoraggio delle directory visitate e rilevamento dei mount attivi. La UI nativa espone una prima serie di queste azioni.

**Limiti ancora aperti:** il progresso in byte riguarda il file corrente e non è ancora aggregato per l’intera cartella; il montaggio/smontaggio interattivo USB/NAS, la gestione delle credenziali e l’integrazione autorizzata con udisks2/PolicyKit non sono implementati nel daemon. SMB/NFS/WebDAV richiedono backend GIO/GVfs installati e configurati. Il ripristino dipende dagli attributi esposti dal backend cestino.

Il codice non è stato compilato né testato. Non dichiarare queste funzioni validate o pronte per dati importanti. La base Kimi in App/ resta invariata; il File Manager nativo è un livello separato.

Dettagli: [contratto Files1](docs/desktop/FILES_SERVICE_CONTRACT.md) · [daemon](services/pace-filesd/README.md) · [piano desktop](docs/desktop/IMPLEMENTATION_PLAN.md).


## Avanzamento sviluppo — Pace Hardware1

Aggiunto il primo daemon D-Bus read-only `services/pace-hardwared`: inventario iniziale di CPU, memoria e classi hardware esposte da sysfs, con dettagli del driver associato quando disponibili. Non installa driver e non modifica il sistema. Le funzioni di catalogo, pianificazione e applicazione driver restano non implementate. Il sorgente non è stato compilato o testato e non è ancora collegato alla UI nativa. Kimi in `App/` resta intatto.

Dettagli: [daemon Pace Hardware](services/pace-hardwared/README.md) · [specifica driver](docs/hardware/DRIVER_MANAGEMENT.md) · [piano desktop](docs/desktop/IMPLEMENTATION_PLAN.md).
