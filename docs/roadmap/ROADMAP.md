# Roadmap PaceOS

## 0.1.0 — Fondazione
- [x] Repository, struttura, piano tecnico e scaffold Qt/QML.
- [x] Requisiti Desktop + NAS documentati.
- [x] Strategia d'interoperabilità Fygo e catalogo app documentata.
- [ ] Compilazione e test della shell.

## 0.2 — Demo Desktop utilizzabile
- [x] Sito di presentazione con anteprime illustrative del desktop PaceOS, menu Start e PaceAI (non screenshot di una build installabile).
- [ ] Correggere e compilare lo scaffold Qt.
- [ ] Desktop, Start, taskbar e gestione finestre completa.
- [x] Menu contestuale di Esplora File: nuova cartella, nuovo file, rinomina, elimina e aggiorna (filesystem dimostrativo persistente).
- [x] Menu contestuale del desktop con Nuova cartella, Nuovo file, Apri, Rinomina, Elimina e Aggiorna sul filesystem dimostrativo.
- [x] Desktop demo: selezione delle icone, scorciatoie F5/F2/Del/Ctrl+C/Ctrl+X/Ctrl+V/Ctrl+Shift+N, trascinamento e rilascio verso cartelle e Cestino (test runtime ancora da eseguire).
- [x] Desktop virtuali demo: creazione fino a 4 ambienti, rinomina/eliminazione, trasferimento finestre, scorciatoie Alt+Tab/Alt+F4 e navigazione desktop (test browser ancora da eseguire).
- [x] Persistenza demo v2 di desktop, finestre e layout in localStorage con migrazione delle impostazioni/filesystem v1 (test ricaricamento da eseguire).
- [ ] Persistenza dei dati interni delle singole applicazioni e sincronizzazione tra dispositivi.
- [x] Selezione multipla Ctrl/Shift, Seleziona tutto, Taglia/Copia/Incolla e Cestino recuperabile nel filesystem dimostrativo.
- [ ] Operazioni sul filesystem Linux reale, permessi, proprietà, anteprime e cestino nativo.
- [x] Files1: preflight nel sorgente per richiedere una directory di destinazione esistente e rifiutare copia/spostamento di una directory dentro sé stessa (verifica runtime ancora da eseguire).
- [x] Files1: sincronizzazione con mutex dello stato mutabile dei job e snapshot coerenti per polling/avanzamento nel sorgente (test di stress e runtime ancora da eseguire).
- [x] Pagine demo per schermo, audio, lingua, data/ora, archiviazione e ripristino browser (con limiti dichiarati).
- [x] Pagine demo per notifiche, profilo locale, privacy, accessibilità, app incluse e controllo aggiornamenti simulato; preferenze salvate nel browser (test runtime ancora da eseguire).
- [x] Ciclo alimentazione simulato nella shell React: sospensione/ripresa, riavvio con schermata di transizione e spegnimento/riaccensione della demo; non controlla l'hardware host.
- [ ] Collegare sospensione, riavvio e spegnimento ai servizi nativi autorizzati (systemd-logind/PolicyKit) nella sessione desktop installata.
- [ ] Impostazioni reali, notifiche, rete/audio e alimentazione tramite servizi Linux.
- [x] File manager del prototipo con creazione, modifica testo persistente, copia/sposta, rinomina, cestino e scorciatoie.
- [ ] File manager nativo integrato con KIO/GIO e filesystem reale.
- [x] Pannello grafico QML PaceAI integrato nella shell e richiamabile dalla taskbar (solo interfaccia).
- [x] Specifica OpenAPI 3.1 v1 del Gateway PaceAI documentata (solo contratto).
- [ ] Collegare il pannello PaceAI a un Gateway e a un provider AI reale.
- [ ] Test su VM e hardware sulla base Linux scelta per la release.

## Integrazioni emerse dall'analisi Wild OS

- [ ] Centro sicurezza nativo: cifratura disco in installer, firewall, autorizzazione USB, permessi app e indicatori camera/microfono.
- [ ] Aggiornamenti firmati con snapshot pre-update, recovery avviabile e rollback senza perdita dei dati personali.
- [ ] Cronologia versioni file (Rewind) con ripristino selettivo nel file manager nativo.
- [ ] App Backup desktop con cifratura, destinazioni USB/NAS/remoto, pianificazione, retention e test di ripristino.
- [ ] PaceWin guidato con profili Wine/Bottles e VM Windows facoltativa/licenziata come fallback.
- [ ] Centro Gaming con Steam/Proton, controllo driver e matrice anti-cheat verificata per titolo.
- [ ] Quick Look, Snap Assist, anteprime taskbar, gruppi finestre e widget ancorabili.
- [ ] Non disturbare programmabile e Keep Awake durante attività selezionate.
- [ ] Pace Link per pairing sicuro telefono-PC, notifiche, batteria, file e appunti.
- [ ] Suite app quotidiane: documenti/fogli/presentazioni, PDF, note, Capture, Voice, Music, Videos, Archive, Mail e Calendar.

### Pace Monitor — specifica architetturale
- [x] Definire il modello condiviso Desktop/Web/NAS per raccolta locale read-only, campi CPU/RAM/processi/storage/rete/GPU/sensori, sicurezza e sequenza d'implementazione (`docs/monitoring/PACE_MONITOR_ARCHITECTURE.md`). È documentazione progettuale: collector, daemon, endpoint, UI e test non sono implementati.
- [ ] Verificare i contratti effettivi in `services/contracts/` e consolidare il punto d'integrazione nel servizio nativo esistente.
- [ ] Implementare snapshot CPU/RAM/uptime e processi read-only.
- [ ] Estendere a storage/rete e poi GPU/sensori con capability detection.
- [ ] Collegare UI Kimi e PaceAI agli endpoint autenticati condivisi; nessuna lettura diretta dal browser o accesso arbitrario alla shell.

### Consolidamento shell nativa

- [x] Confrontare i due scaffold Qt/QML e documentare `native/paceos-shell/` come riferimento per il prossimo sviluppo nativo (`docs/architecture/ADR-0001-NATIVE-SHELL.md`). È una decisione architetturale, non una shell completata o testata.
- [ ] Inventariare tutti i file e i riferimenti di build di `shell/` e `native/paceos-shell/` prima di qualsiasi migrazione o archiviazione; non cancellare ancora nessuno dei due percorsi.
- [ ] Consolidare i componenti mancanti senza perdere funzionalità e verificare le dipendenze di workflow/script.
- [ ] Implementare e collegare i servizi nativi solo dopo aver verificato i contratti esistenti in `services/contracts/`.

## 0.3 — NAS, App Center e assistente PaceOS
- [ ] API backend autenticata e pannello web responsive.
- [ ] Interoperabilità Fygo: SMB/NFS/WebDAV e import controllato dei progetti Docker/OCI.
- [ ] Adapter di lettura metadati .fpk e export app PaceOS con fygopack per test/pubblicazione Fygo App Center.
- [ ] Prototipo PaceWin con Wine/Bottles/Proton e matrice applicazioni testate.
- [ ] Dashboard monitoraggio e inventario dischi in sola lettura.
- [ ] Utenti/gruppi e condivisioni SMB/NFS/WebDAV.
- [ ] Docker/OCI: installa, avvia, ferma, log e aggiornamenti.
- [ ] Backup e ripristino verificati su dati campione.
- [x] Specifica architetturale App Center unificato Desktop/Web/NAS documentata (catalogo, repository, verifica firme, permessi, broker e criteri di test; non implementata).
- [ ] Implementare catalogo versionato e repository firmati.
- [ ] Implementare API App Center autenticata per ricerca, dettagli e stato operazioni.
- [ ] Implementare adapter package manager nativo e permission broker.
- [ ] Implementare installazione, aggiornamento, rimozione, audit e rollback dove supportato.
- [ ] Integrare l'interfaccia App Center nella shell Kimi senza sostituire il lavoro esistente.
- [x] Architettura dell'assistente nativo PaceAI documentata e separata dal prodotto Pace AI.
- [x] Contratto API v1 del Gateway definito come specifica OpenAPI (non implementato).
- [ ] Provider AI locale e remoto opzionale realmente collegati.
- [ ] Tool broker con allowlist, permessi, conferme e audit.
- [ ] Stessa identità, cronologia e autorizzazioni tra shell desktop e pannello Web/NAS.

## 0.4 — Integrazione e stabilizzazione
- [ ] Sessione Wayland dedicata e login manager.
- [x] Contratto D-Bus locale v1 per alimentazione, sessione e inventario dispositivi (solo specifica).
- [x] Contratto API locale v1 per Pace Security Center e Pace Recovery (OpenAPI; solo specifica, daemon non implementati).
- [ ] Implementare daemon paced e integrazione reale con PolicyKit/systemd-logind/udev.
- [ ] Collegare il pannello Web al backend autenticato; nessun accesso diretto al bus D-Bus dal browser.
- [ ] D-Bus e servizi di sistema; power management.
- [ ] Btrfs snapshot e storage avanzato dopo test.
- [ ] VM/KVM dove supportato.
- [ ] Interoperabilità Fygo su protocolli standard.
- [ ] Sicurezza, aggiornamenti e test regressione.

## 0.5 — Demo candidata
- [ ] Test desktop e NAS end-to-end.
- [ ] Test installazione/aggiornamento/ripristino.
- [ ] Test hardware, rete, audio, grafica e sleep.
- [ ] Documentazione utente e recovery.
- [ ] Nessun blocco critico aperto.

## 1.0 — ISO Live e installabile
Solo dopo il superamento dei criteri della demo:
- [ ] ISO Live avviabile da USB senza installazione.
- [ ] Installer con scelta disco, partizioni e conferma distruttiva.
- [ ] Modalità Desktop e NAS selezionabile.
- [ ] UEFI, Secure Boot da valutare, driver e recovery.
- [ ] Verifica checksum, firma e aggiornamenti.
- [ ] Test in VM e su hardware di prova.

## Regole
- Non generare una ISO presentata come stabile prima dei test.
- Non formattare dischi reali nei test automatici.
- Scegliere la base Linux della release con una valutazione documentata di supporto, sicurezza, driver e manutenzione.
- Non avviare build ISO o compilazioni automatiche durante lo sviluppo; la release verrà costruita manualmente dopo approvazione dei test.
- Ogni feature deve essere reale, documentata e testata; evitare controlli grafici finti.
