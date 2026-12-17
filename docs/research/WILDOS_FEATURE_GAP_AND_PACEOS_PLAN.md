# Analisi Wild OS e integrazioni proposte per PaceOS

Data analisi: 17 dicembre 2026

Riferimenti analizzati:
- https://wildos.io/it/
- https://github.com/wildorigins/wildos

Questa analisi usa Wild OS come riferimento tecnico e funzionale, non come base da copiare. PaceOS mantiene identità, interfaccia Kimi, PaceAI, doppia edizione Desktop/NAS e distribuzione ISO Live/installabile.

## Cosa fa emergere il confronto

Wild OS documenta un desktop KDE personalizzato, applicazioni quotidiane integrate, modalità Windows basata su una VM Windows 11 Pro con licenza, aggiornamenti reversibili, protezione del disco, controllo dei dispositivi USB, firewall, backup cifrati, cronologia file, gaming Proton/Steam, widget, accessibilità e collegamento sperimentale al telefono.

PaceOS ha già requisiti o specifiche per molte aree (NAS, backup, snapshot, Flatpak, Wine/Proton, KVM, privacy, accessibilità e monitoraggio), ma non ha ancora i servizi nativi che le rendono operative. Le funzioni della demo React restano simulazioni dichiarate.

## Matrice delle integrazioni

| Area | Stato PaceOS attuale | Integrazione da aggiungere |
|---|---|---|
| Sicurezza disco | Non implementata; base Linux ancora da selezionare | Cifratura completa disco in installazione, recupero chiavi, verifica TPM quando disponibile e procedura di recovery |
| Firewall | Requisito generico di rete/NAS | Centro sicurezza con stato firewall, profili rete e regole tipizzate tramite servizio privilegiato |
| USB e periferiche | Inventario previsto, nessun controllo nativo | Nuovo dispositivo in attesa di autorizzazione, regole per classe/dispositivo e registro eventi |
| Privacy app | Preferenze browser demo | Permessi per app, accesso camera/microfono, indicatore d'uso e revoca; integrazione PipeWire/portal |
| Aggiornamenti reversibili | Feed e rollback documentati come requisiti futuri | Snapshot/restore point prima dell'aggiornamento, verifica firme, boot della versione precedente e recovery |
| Versioni file | Cestino demo; snapshot NAS previsti | Cronologia versioni per file/cartelle con ripristino selettivo (Btrfs o backend versionato), voce Rewind nel menu contestuale |
| Backup | Specifica NAS esistente | App Backup desktop: destinazione USB/NAS/remota, cifratura, pianificazione, retention, verifica e prova di ripristino |
| Windows | Wine/Bottles/Proton e KVM già documentati | PaceWin guidato: profili per app, test compatibilità, cartelle condivise controllate; VM Windows opzionale e licenziata come fallback |
| Gaming | Game Mode demo e Proton pianificato | Hub Gaming: Steam/Proton, scelta driver GPU, rilevazione requisiti, compatibilità anti-cheat per titolo, overlay e modalità Non disturbare |
| Widget | Non previsti in modo dettagliato | Widget ancorabili ai bordi: orologio, calendario, meteo opzionale, notifiche e metriche CPU/RAM/GPU/temperature |
| Finestre | Kimi demo e shell nativa scaffold | Anteprime taskbar, Snap Assist, gruppi/tab di finestre e Quick Look con barra spaziatrice |
| App quotidiane | App Center dimostrativo | Piano app native: documenti/fogli/presentazioni, PDF, note, acquisizione schermo, audio/video, archivio, mail/calendario e remoto |
| Telefono | SMB/NFS/WebDAV e Android menzionati | Pace Link: pairing esplicito, notifiche, batteria, file e appunti; connessione locale cifrata e permessi granulari |
| Accessibilità | Preferenze demo contrasto, testo, animazioni | Screen reader, tastiera a schermo, contrasto, scaling, focus visibile, sottotitoli e test tastiera completa |
| Sospensione intelligente | Alimentazione nativa non implementata | Keep-awake, profili batteria/alimentazione, comportamento coperchio/pulsante e blocco sleep durante backup/job NAS |

## Priorità di implementazione

### P0 — Sicurezza e recupero prima della ISO
1. Definire la base Linux e la strategia di cifratura supportata.
2. Progettare paced e un servizio di sicurezza con API tipizzate e PolicyKit: firewall, dispositivi USB, permessi app, indicatori camera/microfono.
3. Definire aggiornamenti firmati, snapshot pre-update e recovery avviabile.
4. Implementare backup cifrato e verifiche reali di ripristino.
5. Aggiungere versioni file e ripristino selettivo nel file manager nativo.

### P1 — Esperienza desktop distintiva
1. Quick Look, Snap Assist, anteprime taskbar e gruppi di finestre.
2. Widget desktop ancorabili e centro notifiche con Non disturbare programmabile.
3. Centro Gaming con Proton/Steam e controlli anti-cheat basati su dati verificati.
4. Pace Link per dispositivi mobili, con pairing e autorizzazioni.

### P2 — Ecosistema applicazioni
1. App documenti, fogli, presentazioni e PDF con compatibilità formati Office dichiarata.
2. Note, Capture, Voice, Music, Videos, Archive, Backup, Mail e Calendar.
3. PaceWin con ambienti Wine/Bottles isolati e VM Windows facoltativa, senza promettere compatibilità universale.

## Requisiti di sicurezza non negoziabili

- Nessun controllo grafico deve fingere di attivare firewall, cifratura, USB, microfono, camera o aggiornamenti.
- Le operazioni privilegiate passano da servizi dedicati, allowlist, PolicyKit e audit log; mai da shell arbitraria esposta alla UI o a PaceAI.
- La cifratura deve essere progettata nell'installer e accompagnata da recovery key/documentazione. Non attivarla retroattivamente in demo.
- Snapshot e backup sono distinti: uno snapshot sullo stesso disco non sostituisce un backup esterno.
- Il rollback di sistema non deve cancellare o sovrascrivere i dati personali.
- Il collegamento telefono-PC richiede pairing esplicito, TLS/chiavi per dispositivo, revoca e permessi per categoria.
- Anti-cheat, driver, GPU passthrough e compatibilità Windows sono verificati per singolo hardware/software; non garantiti in assoluto.

## Confini del lavoro

- App/ resta la demo React Kimi e non viene sostituita.
- shell/ e native/paceos-shell/ restano scaffold da consolidare.
- services/ e services/contracts/ ospiteranno servizi e contratti nativi.
- PaceAI resta integrata, con permessi ereditati dall'utente e conferma per azioni sensibili.
- PaceOS NAS condivide i servizi di sicurezza, backup, storage e monitoraggio ma mantiene API web autenticate.
- La base Linux non viene cambiata automaticamente: la decisione deve seguire una valutazione documentata, rispettando la precedente ipotesi Alpine da confermare.
- Nessuna ISO, build o deploy viene avviato durante questa fase di progettazione.