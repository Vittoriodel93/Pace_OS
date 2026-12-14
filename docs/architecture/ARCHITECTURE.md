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
3. **Servizi Pace:** demone privilegiato con API DBus/Unix socket; gestione configurazioni, aggiornamenti, dispositivi, alimentazione e audit.
4. **NAS Core:** API HTTPS, utenti/gruppi, storage, condivisioni, backup, snapshot, monitoraggio e catalogo app.
5. **PaceAI di PaceOS:** assistente nativo con pannello laterale, Gateway conversazionale, provider locali/remoti opzionali e broker di strumenti tipizzati con permessi.
6. **Applicazioni:** app desktop Flatpak/native, servizi container OCI, web app e strumenti amministrativi.
7. **Interfacce:** Pace Shell locale e pannello web NAS responsive; entrambi usano gli stessi servizi secondo le autorizzazioni dell'utente.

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
- Windows: Wine/Proton/Bottles per applicazioni testate singolarmente; nessuna garanzia universale.
- Android: collegamento e trasferimento file tramite protocolli e app open source compatibili.

## Distribuzione
Prima demo in VM e hardware non critico. Solo dopo test di avvio, rete, sospensione, aggiornamento, storage, backup/ripristino e sicurezza si prepara la ISO Live e installabile.
