# Architettura PaceOS

## Principi
- Linux come base; la distribuzione finale verrà selezionata dopo verifica di supporto, sicurezza, driver e manutenzione.
- Desktop e NAS sono due modalità della stessa piattaforma installata, non due sistemi separati.
- Desktop nativo e pannello Web condividono identità, servizi, autorizzazioni e dati.
- Servizi separati dalla UI: la UI non deve eseguire operazioni privilegiate direttamente.
- API locali documentate, autenticazione, autorizzazioni e log delle operazioni.
- Componenti modulari, licenze tracciate, build riproducibili.
- Nessuna modifica distruttiva a dischi o partizioni senza conferma esplicita e controlli.

## Separazione dei prodotti
PaceOS è un progetto autonomo e distinto dal prodotto Pace AI, che rimane in sviluppo separatamente. PaceOS avrà un proprio assistente di sistema integrato, chiamato PaceAI, progettato specificamente per il sistema operativo. Non deve dipendere dall'app Pace AI né incorporarne automaticamente il codice o la UI.

## Livelli

1. **Base OS:** kernel Linux, systemd, udev, logind, NetworkManager, PipeWire, Mesa e stack grafico supportato dalla base.
2. **Sessione desktop:** Wayland compositor (KWin è la prima opzione da valutare), Pace Shell Qt 6/QML, gestione finestre, input, notifiche e power management.
3. **Servizi Pace:** demone privilegiato con API DBus/Unix socket; gestione configurazioni, aggiornamenti, dispositivi, alimentazione e audit.\n4. **Pace Hardware:** inventario read-only via udev/sysfs, catalogo driver/firmware firmato, resolver di compatibilità e servizio privilegiato PolicyKit per piani espliciti e rollback. Specifica: [DRIVER_MANAGEMENT.md](../hardware/DRIVER_MANAGEMENT.md).
5. **NAS Core:** API HTTPS, utenti/gruppi, storage, condivisioni, backup, snapshot, monitoraggio e catalogo app.
6. **PaceAI di PaceOS:** assistente nativo con pannello laterale, Gateway conversazionale, provider locali/remoti opzionali e broker di strumenti tipizzati con permessi.
7. **Applicazioni:** app desktop Flatpak/native, servizi container OCI, web app e strumenti amministrativi.
8. **Interfacce:** Pace Shell locale e pannello web NAS responsive; entrambi usano gli stessi servizi secondo le autorizzazioni dell'utente.

## Separazione sicurezza
- UI desktop e browser NAS operano come utenti non privilegiati.
- Le operazioni privilegiate passano da servizi dedicati con allowlist e validazione degli input.
- Il pannello NAS non espone shell root o comandi arbitrari.
- Sessioni web protette da TLS, cookie sicuri, CSRF protection, rate limit e MFA dove disponibile.
- Ogni azione su dischi/volumi deve mostrare dispositivo, capacità, filesystem e conseguenze prima della conferma.
- Log delle modifiche amministrative e procedura di rollback quando possibile.
- PaceAI eredita l'identità e i permessi dell'utente; non possiede privilegi autonomi e non può eseguire comandi arbitrari.
- I provider AI remoti sono opzionali; il provider locale deve poter operare offline quando installato.

## Modalità Desktop
Pace Shell deve diventare una sessione completa, non una semplice finestra Qt: compositor, login/session manager, servizi DBus, gestione finestre, power actions e integrazione con notifiche/audio/rete. Il prototipo 0.1.0 non fornisce ancora tutto questo.

## Modalità NAS
PaceOS NAS avvia i servizi server e il pannello web. Può funzionare senza monitor e deve essere amministrabile dalla LAN. La modalità desktop può aprire lo stesso pannello in una finestra locale.

## Assistente integrato
PaceAI di PaceOS avrà un pannello laterale ispirato al concept grafico: stato, chat, suggerimenti rapidi e accessi contestuali a Desktop, NAS, App e Sistema. La UI sarà sviluppata nella Pace Shell; il Gateway e i servizi saranno implementati appositamente per PaceOS. Specifica: [AI_INTEGRATION.md](../ai/AI_INTEGRATION.md).

## Compatibilità
- App desktop: Flatpak e pacchetti nativi della base.
- Servizi NAS: container OCI/Docker con profili, volumi e porte dichiarati.
- File: SMB/CIFS, NFS, WebDAV e protocolli standard.
- FygoOS: accesso ai file via protocolli standard; API e app proprietarie solo se documentate e autorizzate.
- Windows: PaceWin con doppio clic EXE/MSI, riconoscimento installer, alternative native, Wine/Bottles e Proton/UMU; ogni app ha una matrice di test. Nessuna garanzia universale.
- Android: collegamento e trasferimento file tramite protocolli e app open source compatibili.

## Distribuzione
Prima demo in VM e hardware non critico. Solo dopo test di avvio, rete, sospensione, aggiornamento, storage, backup/ripristino e sicurezza si prepara la ISO Live e installabile.


## Mappa del repository e responsabilità

La struttura viene evoluta a partire dai percorsi già presenti. Non creare directory parallele solo per imitare una struttura ideale: ogni nuovo modulo deve avere una responsabilità implementabile, un proprietario tecnico e un contratto verificabile.

| Percorso esistente | Responsabilità | Regola |
|---|---|---|
| `App/` | Desktop Kimi React: Start, taskbar, finestre, impostazioni e app della demo | Conservare struttura, stile e funzionalità Kimi. Non sostituire con il prototipo Qt. |
| `shell/` | Scaffold Qt 6/QML della shell nativa | Prototipo nativo da valutare e consolidare; non dichiararlo sessione desktop completa. |
| `native/paceos-shell/` | Secondo scaffold Qt 6/QML | Confrontare con `shell/` prima di scegliere una sola base nativa; non svilupparli in parallelo senza motivo. |
| `services/` | Servizi nativi PaceOS e contratti | Punto di ingresso per `paced`, storage, monitoraggio, gateway AI e API NAS. Privilegi separati dalla UI. |
| `services/contracts/` | Contratti D-Bus/API tra shell, servizi e backend | Versionare i contratti; il contratto non equivale a un servizio implementato. |
| `docs/ai/` | Architettura PaceAI, Gateway e strumenti | PaceAI di PaceOS resta distinta dal prodotto Pace AI autonomo. |
| `docs/app-center/` | Specifica App Center | La UI dimostrativa non installa software; implementare il package service solo dopo scelta della base Linux. |
| `docs/desktop/`, `docs/demo/` | Piani e stato del Desktop Kimi | Distinguere sempre demo browser, shell Qt e sessione Linux installata. |
| `docs/architecture/` | Architettura, decisioni e mappa repository | Aggiornare questo documento quando cambiano confini o responsabilità. |
| `iso/` | Materiale ISO sperimentale legacy | Non eseguire né sbloccare lo script attuale per costruire la release. La nuova pipeline sarà progettata dopo la scelta della base. |
| `website/` | Sito di presentazione e risorse visive | Separato dal Desktop Kimi in `App/`; nessun deploy automatico durante lo sviluppo. |

### Destinazione logica dei moduli

I nomi seguenti descrivono responsabilità future, non directory che devono essere create tutte subito:

- **Pace Core**: servizi essenziali di sistema, sessioni, utenti, dispositivi e configurazione. Inizialmente vive nell'area `services/` e nella configurazione della distribuzione; non creare un secondo core parallelo.
- **Pace System**: API locale e broker che espongono alla shell capacità autorizzate. Il daemon `paced` e i contratti in `services/contracts/` sono il punto di partenza documentato.
- **Pace Monitor**: raccolta locale di CPU, RAM, processi, dischi, rete e GPU. La UI appartiene al Desktop Kimi; il collector nativo sarà un servizio separato, inizialmente sotto `services/`.
- **Pace Filesystem**: il file manager Kimi resta nel frontend; inventario e operazioni reali dovranno passare da servizi storage dedicati, con permessi e operazioni tipizzate. Non confondere il filesystem virtuale della demo con quello Linux.
- **PaceAI**: UI già presente nel progetto Kimi e specifiche in `docs/ai/`; Gateway e tool broker sono previsti in `services/`. Nessun accesso root o shell arbitraria per il modello.
- **Pace Packages / App Center**: specifica in `docs/app-center/`; il servizio futuro sarà un adapter sicuro verso il package manager della distribuzione scelta. Non adottare direttamente `gpkg` senza audit.
- **System / Installer**: kernel, initramfs, driver, sessione e installer saranno organizzati solo dopo la selezione motivata della base Linux. `iso/` resta materiale sperimentale e non rappresenta una ISO pronta.

### Regole di consolidamento

1. Prima di aggiungere un nuovo modulo, controllare se esiste già un servizio, contratto o scaffold con la stessa responsabilità.
2. Non spostare o rinominare `App/`, `shell/`, `native/`, `services/`, `iso/` o `website/` durante la fase di consolidamento senza una migrazione verificata.
3. Confrontare `shell/` e `native/paceos-shell/` e decidere quale scaffold Qt mantenere come base nativa; fino ad allora entrambi sono prototipi, non due shell da completare separatamente.
4. La demo React Kimi e la shell Qt nativa hanno ruoli distinti: la prima conserva il lavoro UI e permette la prova browser; la seconda è il percorso per l'integrazione con la sessione Linux installata. Non dichiarare che una controlla l'hardware dell'altra.
5. Le operazioni privilegiate passano da servizi nativi con allowlist, validazione, PolicyKit o meccanismo equivalente, conferme e audit. Il frontend e PaceAI non eseguono comandi privilegiati direttamente.
6. Ogni codice esterno riutilizzato richiede controllo preventivo di licenza, dipendenze, manutenzione, sicurezza e attribuzioni.

## Piano di costruzione

1. **Consolidare il Desktop Kimi**: completare e verificare finestre, desktop multipli, impostazioni, file manager e interazioni senza perdere funzionalità.
2. **Implementare Pace System e Pace Hardware**: realizzare il servizio locale autenticato, inventario hardware read-only, catalogo driver firmato, resolver e flusso autorizzato di installazione/ripristino.
3. **Implementare Pace Monitor**: processi e risorse reali con collector nativo e UI integrata.
4. **Collegare PaceAI**: Gateway, tool broker, plugin, autorizzazioni, conferme e audit.
5. **Implementare App Center**: catalogo, firme, dipendenze, package adapter, installazione, aggiornamento e rollback supportato.
6. **Integrare PaceWin**: apertura EXE/MSI, isolamento per applicazione, rilevamento installer e matrice compatibilità.\n7. **Preparare la base Linux**: scegliere distribuzione e stack in base a driver, sicurezza, manutenzione, supporto hardware e compatibilità Wine/Proton; definire kernel, initramfs, sessione e servizi.
8. **Preparare ISO e installer**: soltanto dopo test in VM e hardware non critico, verifica di aggiornamento, backup, ripristino, rete, grafica, audio, sospensione e sicurezza.

### Riferimenti esterni studiati

I progetti FlowOS sono fonti di studio separate, non componenti da assemblare direttamente:

- FlowOS Project Aquarius: idee per agenti, strumenti e plugin; nessun riuso di codice finché la licenza non è chiarita.
- FlowOS neofetch-tech: idee per monitoraggio locale e separazione frontend/backend Rust; verificare maturità e dipendenze prima di adottare codice.
- FlowOS Development Team: studio di bootloader, initramfs, kernel e packaging; non sostituire automaticamente componenti Linux consolidati. Valutare singolarmente licenze e manutenzione.

La base Linux definitiva non è ancora selezionata. Alpine, Debian, Fedora o altre opzioni devono essere confrontate prima di fissare package manager, libc, driver, stack grafico e pipeline ISO.

## Vincoli di sviluppo

- Non avviare build, compilazioni, workflow, deploy o generazione ISO senza autorizzazione esplicita.
- Non cambiare configurazioni che mantengono sospesi i deploy.
- Non segnare una funzione come completata finché codice e test previsti non sono disponibili.
- Ogni avanzamento deve riportare file modificati, commit, verifiche effettivamente svolte e limiti rimasti.
