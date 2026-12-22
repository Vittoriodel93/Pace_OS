# Architettura dell'installatore PaceOS

## Obiettivo e stato

PaceOS deve essere distribuito come ISO avviabile Live e installabile. L'installazione finale deve avere una procedura guidata coerente e curata, familiare a chi usa Windows, ma deve installare una vera distribuzione Linux sul disco.

**Stato attuale: progettazione.** Nel repository non esiste ancora un installer completo, un backend di partizionamento o una ISO installabile verificata. La schermata `FirstRunWizard.qml` è la configurazione successiva all'installazione e non deve essere confusa con l'installer.

La demo web React/Kimi resta separata e non viene modificata da questo progetto.

## Principi non negoziabili

- Non cancellare, formattare o ridimensionare dischi senza scelta esplicita, riepilogo e conferma dell'utente.
- Rilevare dischi e partizioni in sola lettura prima di proporre qualsiasi operazione.
- Non assumere che il disco principale sia sempre `/dev/sda` o `/dev/nvme0n1`.
- Mostrare modello, capacità, connessione, partizioni esistenti e conseguenze dell'azione.
- Rilevare installazioni Windows/Linux esistenti e proporre opzioni solo quando tecnicamente sicure.
- Non promettere dual boot automatico universale: firmware, BitLocker, RAID, Secure Boot e layout OEM possono richiedere intervento manuale.
- Password e chiavi di cifratura non devono comparire in log, argomenti di processo, file temporanei non protetti o telemetria.
- Ogni fase deve essere tracciabile; gli errori devono interrompere l'operazione in sicurezza e mostrare istruzioni di recupero.
- L'installer non deve dipendere dalla rete per installare il sistema base contenuto nella ISO.
- Il primo avvio OOBE avviene solo dopo il completamento dell'installazione.

## Esperienza guidata prevista

1. **Benvenuto** — logo PaceOS, versione, modalità Live o Installa.
2. **Lingua** — lingua interfaccia e locale.
3. **Tastiera** — layout con campo di prova.
4. **Rete** — stato connessione; possibilità di continuare offline.
5. **Aggiornamenti e componenti** — scelta facoltativa, con indicazione dei pacchetti scaricati.
6. **Tipo di installazione** — prova Live, installazione guidata, installazione avanzata.
7. **Disco e partizioni** — selezione esplicita del dispositivo, schema proposto e anteprima delle modifiche.
8. **Cifratura** — opzione LUKS quando supportata; spiegare che la perdita della passphrase rende i dati irrecuperabili.
9. **Fuso orario** — mappa e selezione area.
10. **Account** — nome completo, username, nome dispositivo e password inserita in un campo sicuro.
11. **Riepilogo** — disco, partizioni, bootloader, formattazioni e dati che saranno cancellati; conferma esplicita.
12. **Installazione** — avanzamento per fasi, log diagnostico redatto e possibilità di aprire dettagli.
13. **Completamento** — riavvio, rimozione supporto USB e primo avvio.

La UI dovrà essere responsiva, accessibile da tastiera, tradotta almeno in italiano e inglese e coerente con l'identità grafica PaceOS. Il percorso semplice deve nascondere la complessità senza togliere all'utente il controllo del disco.

## Architettura tecnica

### Frontend

Un frontend Qt 6/QML dedicato all'installer, separato da `native/paceos-shell` e dalla demo Kimi. Non riutilizzare la schermata OOBE come se fosse un programma di partizionamento.

### Backend di installazione

Usare un framework collaudato per le operazioni critiche, evitando di riscrivere da zero partizionamento, filesystem e installazione bootloader. **Calamares è il candidato iniziale** per l'integrazione e la personalizzazione PaceOS, ma la scelta definitiva dipende dalla distribuzione Linux selezionata, dalle versioni Qt disponibili e dalla compatibilità dei moduli richiesti.

Il backend dovrà orchestrare componenti specifici della distribuzione e strumenti consolidati (ad esempio UDisks/parted per inventario e partizioni, cryptsetup per LUKS, strumenti filesystem e bootloader supportati). Nessuna UI deve lanciare comandi shell arbitrari: le richieste passano a moduli tipizzati con validazione, privilegi minimi e log.

### Modello a fasi

Ogni azione di scrittura deve avere:
- preflight read-only;
- piano esplicito e riepilogo;
- conferma dell'utente;
- esecuzione serializzata;
- progresso e stato;
- verifica post-operazione;
- gestione errore e recupero quando possibile.

L'installer deve impedire l'avvio di due operazioni distruttive contemporanee. Non promettere rollback di una formattazione già completata.

## Schema disco

Lo schema predefinito sarà generato in base a firmware e distribuzione:
- UEFI: partizione EFI esistente riutilizzabile solo dopo verifica, partizione di sistema Linux e swapfile o swap secondo la configurazione.
- BIOS legacy: schema e bootloader coerenti con il firmware.
- LUKS opzionale; filesystem predefinito da decidere dopo la scelta della base Linux.
- Btrfs e snapshot solo se il sistema di aggiornamento e recovery li supporta davvero.
- Installazione manuale avanzata per utenti esperti.

Non formattare mai la EFI di Windows durante una normale installazione dual boot. Non ridimensionare partizioni BitLocker senza procedura di sospensione/verifica e backup. Non modificare RAID firmware o volumi dinamici automaticamente.

## ISO e avvio Live

La pipeline ISO dovrà essere scelta dopo la decisione della base Linux. Valutare gli strumenti nativi della distribuzione (ad esempio live-build, archiso o mkosi) invece di introdurre più sistemi di build concorrenti.

La ISO finale dovrà includere:
- kernel e initramfs;
- firmware e driver open source consentiti dalla licenza della base;
- sessione Live avviabile;
- Pace Shell e applicazioni essenziali;
- installer e dipendenze;
- supporto rete e storage;
- strumenti di diagnostica e log;
- boot UEFI e, se supportato, BIOS legacy;
- verifica d'integrità e checksum.

Secure Boot sarà dichiarato supportato solo dopo una catena di boot firmata e verificata. Non disabilitare Secure Boot in modo silenzioso.

## Separazione installer / OOBE

- **Installer:** prepara disco, sistema base, bootloader, pacchetti, utente e configurazione di sistema iniziale.
- **OOBE:** al primo avvio completa preferenze, rete, privacy e configurazioni non essenziali.
- Il marker di completamento OOBE deve essere scritto solo dal servizio di sistema dopo conferma delle operazioni.
- Il flag `--first-run` non deve essere usato dall'ISO Live per avviare accidentalmente il wizard post-installazione.

## Test e criteri di accettazione

Tutti i test di scrittura devono usare dischi virtuali/immagini temporanee e macchine virtuali, mai dischi reali dell'utente.

- [ ] Avvio ISO in VM UEFI e BIOS legacy, se entrambi dichiarati supportati.
- [ ] Sessione Live utilizzabile senza installazione.
- [ ] Rilevamento dischi read-only e identificazione stabile dei dispositivi.
- [ ] Installazione su disco virtuale vuoto.
- [ ] Installazione con partizioni preesistenti e dati di prova.
- [ ] Dual boot testato su configurazioni esplicitamente supportate.
- [ ] Cifratura LUKS, recupero e comportamento in caso di passphrase errata.
- [ ] Interruzione alimentazione/errore durante le fasi e comportamento documentato.
- [ ] Bootloader e primo avvio verificati.
- [ ] OOBE eseguita una sola volta e riprendibile dopo errore.
- [ ] Aggiornamento del sistema e recovery testati.
- [ ] Checksum, firma e provenienza della ISO pubblicati.

## Dipendenze decisionali

Prima di implementare la pipeline occorre fissare la base Linux e la relativa strategia di aggiornamento. Il piano tecnico elenca Arch come possibile target, ma la decisione non è ancora stata validata. La scelta deve considerare supporto hardware, manutenzione, installer, pacchetti, sicurezza, firmware, driver e aggiornamenti nel lungo periodo.
