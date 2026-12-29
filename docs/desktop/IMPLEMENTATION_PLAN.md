# Piano di implementazione PaceOS Desktop

## Direzione tecnica

PaceOS Desktop deve offrire un'esperienza familiare a Windows 10, ma usare i servizi Linux invece di simulare le periferiche. La UI React di `App/` è il prototipo e riferimento visivo; non è la shell nativa.

Per evitare di riscrivere un compositor da zero, la prima architettura nativa da validare è:
- compositor/window manager Wayland mantenuto (KWin come prima opzione da testare);
- Pace Shell Qt 6/QML per desktop, Start, taskbar, notifiche e pannelli;
- app native Linux per file, terminale, impostazioni e strumenti;
- servizi D-Bus/PolicyKit per le operazioni privilegiate;
- GIO/KIO per filesystem, dispositivi e protocolli di rete.

La shell QML attuale è uno scaffold in finestra e non gestisce ancora le finestre native di altre applicazioni. Non deve essere dichiarata sessione desktop completa.

## Requisiti Windows 10

La matrice completa di funzioni, servizi Linux, stato e test di accettazione è in [WINDOWS10_FEATURE_MATRIX.md](WINDOWS10_FEATURE_MATRIX.md). La matrice è una specifica: non implica che le funzioni siano già operative.

## Componenti desktop

### Desktop e taskbar
- icone, collegamenti, trascinamento, allineamento e menu destro;
- Start con ricerca, elenco app, app fissate e profilo;
- taskbar con finestre aperte, anteprime, area di notifica, calendario e impostazioni rapide;
- supporto multi-monitor e scaling;
- scorciatoie da tastiera e accessibilità.

### Finestre
- sposta, ridimensiona su 8 bordi, minimizza, massimizza e chiudi;
- snap sinistra/destra e quadranti;
- Alt+Tab e gestione focus;
- persistenza delle preferenze di posizione quando appropriato;
- finestre native gestite dal compositor, non da una lista fittizia in QML.

### File Manager
- contratto D-Bus utente org.paceos.Files1 in [FILES_SERVICE_CONTRACT.md](FILES_SERVICE_CONTRACT.md); primo daemon GIO read-only e client Qt/QML presenti ma non ancora compilati/testati;
- filesystem reale tramite GIO/KIO; prima vista QML collegata alle API read-only ListDirectory e GetItemInfo;
- mount di dischi, partizioni, USB, SMB, NFS e WebDAV;
- selezione singola/multipla, Ctrl/Shift, seleziona tutto;
- taglia/copia/incolla, drag & drop, rinomina, proprietà e cestino;
- anteprime e associazioni file;
- permessi Unix/ACL mostrati in modo comprensibile;
- nessuna azione distruttiva senza conferma.

### Impostazioni e servizi Linux

| Area Windows-like | Integrazione Linux prevista |
|---|---|
| Rete e Wi-Fi | NetworkManager via D-Bus |
| Bluetooth | BlueZ |
| Audio | PipeWire/WirePlumber |
| Alimentazione, sospendi, riavvia, spegni | systemd-logind via D-Bus/PolicyKit |
| Batteria e UPS | UPower e servizi hardware compatibili |
| Schermo e luminosità | KScreen/compositor e interfacce backlight supportate |
| Data/ora | timedatectl/systemd-timedated con autorizzazione |
| Account | account Linux e policy locali |
| Aggiornamenti | package manager della distribuzione e repository firmati |
| Archiviazione | udisks2, udev, SMART e servizi storage PaceOS |
| Notifiche | D-Bus notifications e centro notifiche PaceOS |
| Privacy | controlli permessi, firewall e servizi di sistema |

Se il dispositivo o il firmware non espone una funzione, PaceOS deve mostrare "non supportato" invece di inventare uno stato.

### Alimentazione

La demo web mostra soltanto messaggi informativi. La shell nativa deve:
- Blocca: blocco sessione tramite screen locker.
- Sospendi: richiesta a logind, solo se supportata e senza job NAS critici.
- Riavvia/Spegni: conferma, controllo operazioni storage e richiesta a logind.
- Esci: chiusura sessione utente.
- gestire wake, resume e ripristino delle app in modo controllato.

### App Center e file EXE
- Flatpak per app desktop, pacchetti nativi firmati per componenti di sistema.
- Wine/Bottles per applicazioni Windows Win32/Win64 testate.
- Proton/DXVK/VKD3D-Proton per giochi supportati.
- KVM/QEMU con Windows licenziato come fallback per programmi non compatibili.
- nessuna promessa di eseguire ogni EXE, driver Windows, UWP o anti-cheat kernel.

Vedi [WINDOWS_APPS.md](../compatibility/WINDOWS_APPS.md).

## Servizi e sicurezza

- La UI opera come utente normale.
- Le azioni amministrative passano da D-Bus/PolicyKit con allowlist e conferme.
- Nessun comando shell arbitrario esposto al frontend.
- Audit log per installazioni, aggiornamenti, rete, storage e alimentazione.
- Gli aggiornamenti devono essere firmati, verificabili e reversibili dove possibile.

## Test prima della sessione desktop

- [ ] Shell Qt/QML compila su base Linux supportata.
- [ ] Avvio come applicazione dentro una sessione esistente.
- [ ] Finestre native gestite dal compositor.
- [ ] Sessione PaceOS separata con login manager.
- [ ] Rete, audio, Bluetooth, display e power testati su hardware reale.
- [ ] File manager con filesystem temporaneo e test permessi.
- [ ] Suspend/resume e reboot testati in VM e hardware.
- [ ] Test accessibilità, multi-monitor e input.
- [ ] Test regressione dopo aggiornamenti.

## Regola release

La ISO non si prepara finché desktop, NAS, servizi, installazione, aggiornamento e recovery non hanno superato i test previsti. Nessuna compilazione ISO automatica durante lo sviluppo.
