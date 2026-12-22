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

## ISO Live e installer

La ISO PaceOS finale **non è ancora pronta** e non deve essere generata in questa fase. `iso/build.sh` è uno script sperimentale legacy: prepara una Live Debian con XFCE e la vecchia demo browser, ma non include ancora Pace Shell completa, servizi NAS reali, App Center o installer validato.

Lo script è protetto da un blocco esplicito e non viene eseguito da GitHub Actions. Non sbloccarlo per uso quotidiano. La nuova procedura ISO verrà completata solo dopo i test end-to-end di Desktop, NAS, compatibilità, installazione, aggiornamento e ripristino.

## Pubblicazione Git

Lo script `scripts/publish.sh` non reinizializza il repository, non cambia il remote e non contiene token. Verifica di essere nella copia locale di Pace_OS, crea un commit delle modifiche già preparate e invia il ramo main al remote origin.

Prima di distribuire una ISO, provarla in una macchina virtuale e verificare rete, account, servizi e procedura di installazione.


## Aggiornamento sviluppo desktop — 0.1.2

Il progetto Kimi presente in `App/` è il prototipo desktop React attualmente in sviluppo e resta il riferimento per l'interfaccia. Sono state aggiunte operazioni contestuali, selezione multipla, Taglia/Copia/Incolla, un Cestino recuperabile, salvataggio dei file di testo e pagine Impostazioni estese. Tutte queste funzioni restano nel filesystem virtuale e nelle preferenze del browser. La barra di sistema distingue la connettività del browser dai controlli hardware ancora da integrare.

**Limite attuale:** il file manager usa ancora un filesystem virtuale salvato nel browser; non legge o modifica i file reali di Linux. Le azioni di sospensione, riavvio e spegnimento nella demo sono informative: solo la shell nativa potrà invocare i servizi Linux autorizzati. Rete, Bluetooth, batteria, audio di sistema, aggiornamenti, driver e alimentazione reale richiedono servizi nativi PaceOS. Le build automatiche Netlify sono sospese durante lo sviluppo; la pubblicazione verrà eseguita manualmente dopo l'approvazione della demo.


## Avanzamento sviluppo — servizio file nativo (contratto v1)

È stato aggiunto il contratto D-Bus `org.paceos.Files1` e la relativa specifica in `docs/desktop/FILES_SERVICE_CONTRACT.md`. Definisce navigazione paginata, metadati, creazione, rinomina, copia/spostamento asincroni, cestino e stato dei job. Il servizio è progettato per operare con i privilegi dell'utente, tramite GIO, senza esecuzione di comandi shell e senza accesso root. **È un contratto documentale: il daemon, il collegamento QML e i test non sono ancora implementati.**
