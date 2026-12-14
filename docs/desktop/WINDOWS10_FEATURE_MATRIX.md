# Matrice funzionale Desktop — esperienza Windows 10

Questa matrice trasforma i requisiti richiesti per PaceOS in componenti, servizi Linux e criteri di accettazione. È una specifica di lavoro: le voci non sono implementate solo perché sono elencate qui.

## Stato attuale verificato

- La UI React Kimi è un prototipo browser; il suo filesystem è virtuale e non controlla i dischi Linux.
- `native/paceos-shell` è uno scaffold Qt/QML avviabile come finestra dentro una sessione grafica esistente; non è ancora una sessione desktop autonoma.
- La shell nativa crea finestre QML dimostrative e placeholder; non gestisce ancora finestre di applicazioni Linux esterne.
- La schermata PaceAI esiste nel prototipo. Le risposte e azioni attuali sono basate su regole locali; non risulta collegata a un modello AI o a servizi di sistema. Vedi [specifica PaceAI](../ai/AI_INTEGRATION.md).
- Nessun servizio nativo elencato sotto è dichiarato operativo da questa matrice.

## Matrice delle funzioni

| Esperienza richiesta | Componente/servizio Linux da integrare | Criterio di accettazione reale | Stato |
|---|---|---|---|
| Login e schermata di accesso | display manager (SDDM da valutare), PAM, sessione utente | login/logout, password errata, blocco/sblocco e sessione separata testati | Da implementare |
| Utenti e password | account Linux, PAM, PolicyKit, gruppi | crea/modifica/disabilita account con autorizzazioni; password mai leggibili o registrate | Da implementare |
| Sospensione e ripresa | systemd-logind, kernel/driver, screen locker | suspend e resume ripetibili; sessione e dispositivi recuperati; job NAS protetti | Da implementare |
| Riavvio e spegnimento | systemd-logind e PolicyKit | conferma, chiusura ordinata, sync storage e arresto effettivo | Da implementare |
| Impostazioni complete | pannelli Qt/QML collegati a servizi reali | ogni controllo mostra stato reale, errori e supporto hardware | Da implementare |
| Schermo e multi-monitor | KScreen/compositor, DRM/KMS, backlight | risoluzioni, scaling, rotazione e luminosità applicati e verificati | Da implementare |
| Wi-Fi e rete | NetworkManager via D-Bus | scansione, connessione, disconnessione, profili protetti e stato aggiornato | Da implementare |
| Bluetooth | BlueZ via D-Bus | rilevamento, pairing, connessione, disconnessione e rimozione dispositivo | Da implementare |
| Audio e microfono | PipeWire, WirePlumber, ALSA | dispositivi, volume, mute, input/output e test audio reali | Da implementare |
| Stampanti e scanner | CUPS, driver/IPP, SANE dove supportato | rilevamento, aggiunta, stampa pagina di prova e scansione | Da implementare |
| USB e periferiche | udev, UDisks2, kernel e driver | hotplug, identificazione, mount/unmount sicuro e gestione errori | Da implementare |
| Gestione driver | kernel modules, firmware distro, udev, package manager | inventario, stato, provenienza, installazione firmata e rollback compatibile | Da implementare |
| File Manager e dischi | GIO/KIO, UDisks2, GVfs | navigazione filesystem reale, mount, proprietà, permessi e gestione errori | Da implementare |
| Copia/taglia/incolla | GIO/KIO e clipboard desktop | copia/spostamento robusti, progressi, conflitti, annullamento ove possibile | Da implementare |
| Selezione e ricerca | file indexer opzionale, GIO/KIO | Ctrl/Shift/Ctrl+A, ricerca per nome/contenuto con permessi rispettati | Da implementare |
| Cestino | FreeDesktop Trash spec / GIO | elimina nel cestino, ripristina percorso originale, svuota con conferma | Da implementare |
| Finestre | compositor Wayland/KWin da validare | finestre native, focus, minimizza/massimizza, snap, Alt+Tab | Da implementare |
| Desktop virtuali | KWin/Wayland workspace | crea, rinomina, sposta finestre e persistenza sessione | Da implementare |
| Collegamenti | .desktop entries, XDG user dirs | crea/apri/rinomina collegamenti e verifica destinazione | Da implementare |
| Aggiornamenti | package manager della base, repository firmati | verifica firme, download, installazione, log e rollback/recovery | Da implementare |
| Sicurezza | firewall, PAM, PolicyKit, SELinux/AppArmor secondo base | profili firewall, permessi minimi, audit e aggiornamenti sicurezza | Da implementare |
| Ripristino | snapshot Btrfs dove disponibile, backup configurazione e recovery | ripristino testato senza cancellare dati utente; procedura documentata | Da implementare |
| Compatibilità Windows | Wine/Bottles/Proton; VM come fallback | matrice per singola app/versione, limiti e regressioni documentati | Da implementare |
| AI di sistema | PaceAI Gateway + tool broker con permessi | chat condivisa Desktop/Web, strumenti autorizzati, conferme e risultati reali | Specificata, non implementata |

## Ordine di sviluppo

### Fase 1 — fondamenta di sessione e alimentazione
1. Scegliere e validare la base Linux e il display manager.
2. Avviare la shell PaceOS come sessione utente, senza sostituire il compositor mantenuto.
3. Collegare login/PAM, blocco sessione e account.
4. Implementare le azioni logind per sospendi, riprendi, riavvia e spegni con PolicyKit e conferme.
5. Testare in VM e poi su hardware non critico.

### Fase 2 — periferiche e impostazioni
1. NetworkManager, BlueZ, PipeWire/WirePlumber e UPower.
2. Display e multi-monitor tramite stack supportato.
3. CUPS/IPP e scanner dove supportati.
4. Inventario dispositivi/driver, firmware e log diagnostici.
5. Pannelli impostazioni collegati alle API, con stato non supportato quando necessario.

### Fase 3 — file e shell Windows-like
1. File Manager GIO/KIO su filesystem temporaneo di test.
2. Cestino, ricerca, copia/spostamento, selezione, anteprime e permessi.
3. Desktop, collegamenti, finestre native, snap, Alt+Tab e workspace.
4. Verifica su dischi/USB di test prima di autorizzare l'uso su dati reali.

### Fase 4 — aggiornamenti, sicurezza e recovery
1. Aggiornamenti firmati e policy di riavvio.
2. Firewall, audit, hardening e gestione vulnerabilità.
3. Snapshot/backup e ripristino testato.
4. Test di interruzione alimentazione e recovery, ove possibile.

### Fase 5 — AI integrata e compatibilità Windows
1. Gateway AI comune a shell e Web con identità PaceOS.
2. Tool broker per ricerca file, apertura app, stato servizi e diagnostica; ogni azione controllata dai permessi.
3. Provider locale offline e provider remoto opzionale.
4. Wine/Bottles/Proton e test applicazioni; VM come compatibilità alternativa.

## Regole di sicurezza

- La shell non gira come root.
- Nessun endpoint che esegue shell arbitraria o script forniti da UI/AI.
- Operazioni su dischi e partizioni iniziano in sola lettura e richiedono conferma esplicita con nome dispositivo e conseguenze.
- Password e token non vengono mai mostrati, salvati nei log o inviati al modello AI.
- Le funzioni non supportate dal firmware/driver vengono indicate chiaramente.
- Nessun test automatico deve formattare dischi reali o riavviare la macchina dell'utente.
- Le azioni di alimentazione sono disponibili solo nella sessione locale autorizzata; il pannello NAS remoto non deve spegnere host accidentalmente.

## Test di accettazione minimi

- Login/logout, password errata, blocco/sblocco e cambio utente.
- Sospensione/ripresa ripetuta con rete, audio e dispositivi verificati.
- Riavvio/spegnimento ordinati e gestione di backup/trasferimenti attivi.
- Wi-Fi, Bluetooth, audio, stampante, USB e multi-monitor su hardware disponibile.
- Copia/spostamento/cestino/ripristino su filesystem temporaneo con permessi differenti.
- Ricerca e file manager che non rivelano file non autorizzati.
- Aggiornamento firmato, errore simulato, rollback/recovery.
- Finestre native e desktop virtuali con più applicazioni.
- PaceAI senza rete (provider locale) e con strumenti autorizzati; test di isolamento tra utenti.

**Regola:** una casella della roadmap passa a completata solo dopo implementazione e test registrati. Nessuna compilazione, build automatica, pubblicazione o ISO viene avviata senza autorizzazione esplicita.
