# Specifica prodotto — PaceOS Desktop e PaceOS NAS

## Obiettivo
Creare un sistema Linux originale, semplice e veloce, con esperienza desktop familiare a Windows 10 e una modalità NAS amministrabile da browser.

## Desktop: comportamento richiesto
### Desktop e barra
- Desktop con icone, cartelle, collegamenti, trascinamento e menu contestuale.
- Menu Start con ricerca, app fissate, elenco alfabetico, profilo utente e pulsante alimentazione.
- Barra applicazioni con app aperte, anteprime, area di notifica, rete, audio, batteria quando presente, orologio e calendario.
- Centro notifiche e pannello impostazioni rapide.

### Finestre
- Spostamento con mouse e tastiera.
- Ridimensionamento su tutti gli otto bordi/angoli.
- Minimize, maximize/restore, close, snap a metà/quadranti e gestione multi-monitor.
- Alt+Tab e indicatori delle finestre aperte.
- La minimizzazione deve restare accessibile dalla taskbar.

### Menu destro e selezione
- Menu contestuale diverso per desktop, file, cartelle, selezione multipla e area vuota.
- Azioni base: Apri, Apri con, Taglia, Copia, Incolla, Rinomina, Elimina, Proprietà, Aggiorna (F5), Nuova cartella e Nuovo file.
- Selezione singola, checkbox opzionali, Ctrl+click, Shift+click, seleziona tutto, inverti selezione e deseleziona.
- Operazioni multiple con barra di avanzamento, annulla quando possibile e cestino.

### Impostazioni
Categorie previste: Sistema, Schermo, Audio, Notifiche, Rete e Internet, Personalizzazione, App, Account, Data e ora, Lingua, Accessibilità, Privacy e sicurezza, Aggiornamenti, Archiviazione, Dispositivi, Alimentazione e Ripristino.
Le pagine devono mostrare stato reale e salvare le preferenze; niente interruttori finti.

### Alimentazione
- Blocca sessione, esci, sospendi/riposo, riavvia e spegni.
- Verificare prima la disponibilità hardware/firmware della sospensione.
- Richiedere conferma per spegnimento/riavvio con sessioni o trasferimenti attivi.
- Il NAS deve evitare lo sleep automatico mentre esegue attività storage, backup o container critici.

## Sicurezza, protezione e continuità operativa

- Cifratura completa del disco durante l'installazione, con recovery key e procedura documentata; TPM solo se supportato e verificato.
- Centro sicurezza: firewall, profili rete, dispositivi USB in attesa di autorizzazione, registro eventi e stato protezione.
- Permessi per applicazione: accesso a file/cartelle, rete, camera e microfono; indicatore visibile durante l'uso e revoca.
- Aggiornamenti firmati con snapshot/restore point pre-aggiornamento, recovery avviabile e rollback che preserva i dati personali.
- Cronologia versioni dei file con ripristino selettivo e voce Rewind nel menu contestuale; snapshot e backup restano funzioni distinte.
- App Backup desktop per copie cifrate su USB, NAS o destinazione remota, pianificazione, retention, verifica integrità e test di ripristino.
- Nessun controllo demo deve dichiarare attiva una protezione hardware o di sistema non collegata ai servizi nativi.

## Esperienza desktop avanzata

- Quick Look: anteprima di file con barra spaziatrice senza avviare l'app associata.
- Snap Assist, anteprime taskbar, gruppi/tab di finestre e widget ancorabili ai bordi.
- Non disturbare programmabile e Keep Awake durante download, presentazioni e backup.
- Centro Gaming con Steam/Proton, scelta driver supportati, verifica requisiti e stato anti-cheat per singolo gioco.
- Pace Link per telefono e PC: pairing esplicito, notifiche, batteria, file e appunti con cifratura, revoca e permessi granulari.
- App quotidiane: documenti, fogli, presentazioni, PDF, note, acquisizione schermo, voce, audio/video, archivio, mail e calendario.

## NAS: funzioni previste
- Dashboard: stato generale, CPU, RAM, rete, dischi, temperature e avvisi.
- Storage: rilevamento dischi, SMART, volumi, ext4/Btrfs e ZFS solo se supportato, quote e spazio.
- RAID: configurazione e stato; avviso che RAID non è backup.
- File: condivisioni SMB, NFS e WebDAV; utenti, gruppi, ACL e permessi.
- Backup e snapshot: destinazioni locali/remoto, pianificazione, retention, verifica e ripristino guidato.
- App: container OCI/Docker con immagini, porte, volumi, variabili, log, update e rollback.
- VM: solo se KVM e virtualizzazione hardware sono disponibili.
- Rete: DHCP/statico, DNS, hostname, firewall e accesso remoto sicuro.
- Account: ruoli, password, MFA e registro attività.

## App Center
Ogni elemento mostra fonte, editore, versione, architettura, licenza, permessi richiesti, spazio e modalità di aggiornamento. Installazione e rimozione devono essere transazionali e registrate. Nessuna app di fonte non verificata o con privilegi non dichiarati.

## Demo web e desktop
La demo web è il pannello NAS responsive e deve usare API reali per le funzioni dichiarate; dati dimostrativi devono essere etichettati come tali. La demo desktop è la shell eseguita in sessione grafica, senza sostituire il desktop principale finché non è stabile.

## Criteri di accettazione
- Nessun pulsante che dichiara successo senza aver eseguito l'azione.
- Errori comprensibili e log consultabili.
- Persistenza delle impostazioni dopo riavvio.
- Test con utente standard e amministratore.
- Test di backup e ripristino su dati campione.
- Nessuna operazione distruttiva storage nella demo senza protezioni.
