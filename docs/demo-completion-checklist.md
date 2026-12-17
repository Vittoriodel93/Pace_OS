# PaceOS — completamento demo e passaggio Windows EXE

Questo documento distingue la demo web dalle funzioni che richiedono un'applicazione nativa. Non chiamare una funzione "reale" se opera soltanto sullo stato locale del browser.

## Demo React/Kimi

- [x] Desktop Kimi, menu Start, taskbar, finestre e desktop virtuali.
- [x] Blocco schermo dimostrativo e schermate di sospensione/riavvio/arresto simulati.
- [x] Esplora File virtuale: cartelle, file di testo, selezione multipla, copia/taglia/incolla, cestino e ripristino.
- [x] Proprietà degli elementi del filesystem virtuale.
- [x] Anteprima immagini SVG incorporate e riproduzione audio tramite controlli HTML quando il browser supporta il formato.
- [x] Impostazioni demo, tema, accento, accessibilità e preferenze locali.
- [x] PaceAI integrata e mantenuta.
- [x] Pace App Center con catalogo informativo e stato installazioni locali demo.
- [x] Gestione attività delle finestre PaceOS, con chiusura/minimizzazione e lettura opzionale dell'heap JavaScript.
- [x] Avvio Gestione attività dal menu Start, terminale e scorciatoia Ctrl+Shift+Esc.
- [x] Percorso di packaging Windows separato con workflow manuale.

## Limiti intenzionali della demo browser

- [ ] Non può creare utenti Windows/Linux né gestire password di sistema.
- [ ] Non può terminare processi host o fornire metriche CPU/RAM fisica affidabili.
- [ ] Non può controllare direttamente Wi-Fi, Bluetooth, audio, luminosità, sospensione o spegnimento host.
- [ ] Il filesystem rimane virtuale e salvato nel browser; non equivale a dischi, USB o volumi reali.
- [ ] Il catalogo App Center non installa pacchetti host e non interroga repository.
- [ ] Google Play richiede un ambiente Android compatibile e GAPPS; non è disponibile nella demo web.
- [ ] Wine/Proton non è integrato nella demo.

## Servizi nativi PaceOS (per la distribuzione Linux)

- [ ] Servizio di provisioning OOBE privilegiato con IPC autenticato, creazione account, password sicura, locale, hostname, rete e marker atomico.
- [ ] API hardware/processi e Gestione attività nativa.
- [ ] Backend filesystem con permessi, mount, volumi, USB, rete e archivi.
- [ ] NetworkManager, Bluetooth, PipeWire, UPower e servizi di alimentazione.
- [ ] Gestione pacchetti Alpine/Flatpak e installazione Windows tramite Wine/Proton.
- [ ] Aggiornamenti firmati, verifica integrità, rollback e recovery.
- [ ] Installer Alpine, sessione grafica, login manager e immagine ISO live/installabile.

## Windows EXE

- [x] Wrapper Electron isolato e packaging NSIS configurato.
- [x] Workflow GitHub Actions manuale, non automatico sui push.
- [ ] Eseguire build e test Windows autorizzati.
- [ ] Verificare installazione/disinstallazione, collegamenti, percorsi e persistenza.
- [ ] Integrare solo API Windows necessarie tramite IPC ristretto e testato.
- [ ] Firma Authenticode e release pubblica dopo test e approvazione.

## Regola di rilascio

Nessuna build, test runtime, ISO, pubblicazione release o deploy è considerata completata finché non viene eseguita e verificata esplicitamente.
