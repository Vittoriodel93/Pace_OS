# Piano di implementazione PaceOS NAS

## Obiettivo

PaceOS deve poter funzionare come:
- desktop Linux completo, amministrabile localmente;
- NAS headless, amministrabile da browser su LAN e, se configurato, da remoto;
- sistema ibrido Desktop + NAS sullo stesso host.

La UI React attuale è un prototipo. Non deve essere collegata direttamente a comandi root né dichiarare operazioni NAS riuscite finché un servizio backend non le ha completate.

## Architettura runtime

### Interfaccia Web
- React/Vite responsive, riutilizzabile da desktop, tablet e telefono.
- Modalità dashboard, file, storage, condivisioni, utenti, app, backup, rete e monitoraggio.
- Aggiornamenti live via WebSocket/SSE, con fallback a polling.
- Nessun token amministrativo o segreto nei bundle frontend.
- I dati campione devono essere etichettati come demo; in modalità reale ogni stato arriva dall'API.

### API NAS
Un servizio dedicato espone HTTPS e JSON versionato. Deve implementare:
- autenticazione con sessioni/cookie sicuri, CSRF, rate limit e MFA configurabile;
- RBAC: amministratore, operatore e utente;
- audit log con autore, azione, risorsa, risultato e timestamp;
- validazione rigorosa di path, device, porte, nomi e parametri;
- richieste idempotenti per operazioni ripetibili;
- job asincroni con stato, progressi, errori e annullamento quando sicuro.

Il frontend non deve mai inviare comandi shell arbitrari. Le API espongono operazioni tipizzate e allowlist.

### Servizi separati

| Servizio | Responsabilità |
|---|---|
| `paced` | Stato di sistema, configurazioni, D-Bus, policy e audit |
| `pace-nas-api` | API HTTPS, autenticazione, RBAC e WebSocket |
| `pace-storage` | Inventario dischi, SMART, volumi, filesystem e quote |
| `pace-share` | Samba/SMB, NFS, WebDAV e ACL |
| `pace-backup` | Pianificazioni, retention, verifica e ripristino |
| `pace-apps` | Catalogo PaceOS e orchestrazione OCI/Docker |
| `pace-monitor` | Metriche CPU, RAM, rete, dischi e temperature |

I servizi con privilegi elevati devono avere account dedicati e accesso limitato. Le operazioni privilegiate passano da D-Bus o socket Unix protetti, non da una shell remota generica.

## Moduli NAS

### 1. Inizializzazione e dashboard
- wizard iniziale per hostname, rete, account amministratore e aggiornamenti;
- stato CPU/RAM/rete/temperatura e uptime;
- inventario dischi e volumi con stato SMART;
- notifiche per guasti, spazio insufficiente, backup falliti e aggiornamenti;
- stato dei servizi e registro attività.

### 2. Storage e RAID
- rilevamento read-only prima di qualsiasi modifica;
- ext4, Btrfs e ZFS solo se supportati dalla distribuzione e dai relativi pacchetti;
- volumi, mount, quote, SMART, filesystem check e spazio;
- RAID software con mdadm dove appropriato;
- anteprima completa del dispositivo e delle conseguenze prima di creare, cancellare o formattare;
- nessuna formattazione automatica;
- avviso permanente: RAID non è un backup.

### 3. File, utenti e condivisioni
- file manager web con upload/download, ricerca, anteprime, cestino e versioni;
- utenti e gruppi Linux, quote e permessi;
- condivisioni SMB/CIFS, NFS e WebDAV;
- ACL mappate in modo coerente e testate;
- link esterni temporanei solo con scadenza, password opzionale e revoca.

### 4. Backup e snapshot
- backup locale e remoto con cifratura;
- pianificazione, retention, verifica integrità e report;
- snapshot Btrfs/ZFS quando disponibili;
- ripristino di singoli file e interi set;
- test automatici su destinazioni temporanee, mai su dati reali dell'utente;
- backup della configurazione del NAS separato dai dati.

### 5. App Center PaceOS
- Flatpak per applicazioni desktop;
- OCI/Docker per servizi NAS;
- pacchetti nativi firmati per componenti di sistema;
- app web/PWA per strumenti browser;
- ogni scheda mostra fonte, editore, versione, architettura, licenza, permessi, porte, volumi, consumo stimato e stato manutenzione;
- installazione/aggiornamento/rimozione transazionali, log e rollback;
- immagini container verificate, digest fissati e profili non-root per impostazione predefinita.

### 6. Macchine virtuali
- KVM/QEMU solo quando CPU e firmware espongono la virtualizzazione;
- verifica di RAM, spazio e passthrough prima di abilitare;
- immagini e reti isolate;
- snapshot e backup delle VM;
- nessuna promessa di GPU passthrough universale.

### 7. Accesso remoto
- non esporre direttamente l'API NAS su Internet per impostazione predefinita;
- TLS, MFA, rate limit e log;
- WireGuard/Tailscale o soluzione equivalente valutata e configurata dall'utente;
- DDNS solo con credenziali protette e rinnovo verificato;
- nessun tunnel proprietario Fygo Connect copiato o imitato.

## Interoperabilità FygoOS

- Accesso ai file Fygo tramite SMB, NFS o WebDAV quando abilitati.
- Importazione di progetti Docker/OCI solo dopo revisione di compose, volumi, porte, privilegi e immagini.
- Supporto al formato `.fpk` come formato specifico Fygo: analisi dei metadati senza esecuzione automatica degli script.
- Possibilità di creare app PaceOS con export ufficiale `fygopack` per pubblicazione su Fygo App Center, dopo test e approvazione.
- L'Open API Fygo si usa soltanto da app eseguite nel runtime Fygo autorizzato; non è una API remota generica per controllare Fygo da PaceOS.
- Non è garantita l'esecuzione di app proprietarie Fygo su PaceOS.

Dettagli e fonti: [FYGO_COMPATIBILITY.md](../compatibility/FYGO_COMPATIBILITY.md).

## Fasi e criteri di accettazione

### Fase A — API read-only
- [ ] API protetta con autenticazione e RBAC.
- [ ] Dashboard con metriche reali e timestamp.
- [ ] Inventario dischi read-only, SMART e filesystem.
- [ ] Test accesso da PC, tablet e telefono.

### Fase B — File e condivisioni
- [ ] File manager web con upload/download e permessi.
- [ ] SMB, NFS e WebDAV configurabili.
- [ ] Test utenti/gruppi/ACL e isolamento tra utenti.
- [ ] Audit log per ogni modifica.

### Fase C — Backup e storage
- [ ] Backup cifrato e pianificato.
- [ ] Verifica integrità e ripristino testato.
- [ ] Snapshot con retention e rollback.
- [ ] Wizard RAID con protezioni e test su dischi virtuali.

### Fase D — App e VM
- [ ] Catalogo OCI/Flatpak con provenienza e permessi.
- [ ] Lifecycle container e rollback.
- [ ] VM/KVM solo se supportato.
- [ ] Adapter di import Fygo Docker/OCI.

### Fase E — Release NAS
- [ ] Test sicurezza, carico e recovery.
- [ ] Test aggiornamento senza perdita dati.
- [ ] Test headless, reboot e ripristino rete.
- [ ] Documentazione amministratore e utente.
- [ ] Nessun difetto critico aperto.

## Divieti prima della release

- Non formattare o cancellare dischi reali nei test.
- Non esporre API root o endpoint che eseguono shell arbitrarie.
- Non mostrare dati campione come se fossero metriche reali.
- Non installare pacchetti importati senza revisione di origine, permessi e licenze.
- Non dichiarare completato un backup prima di aver verificato il ripristino.
