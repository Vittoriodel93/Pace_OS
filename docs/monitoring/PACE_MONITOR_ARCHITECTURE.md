# Pace Monitor — architettura e contratto di raccolta

Stato: **specifica progettuale**, non implementazione. Data revisione: 2026-12-21.

## Obiettivo

Definire un unico modello di monitoraggio per PaceOS Desktop e PaceOS NAS. La UI React/Kimi in `App/` resta il riferimento per l'esperienza desktop; il monitoraggio reale deve provenire da un servizio nativo, non da simulazioni del browser.

La stessa API di lettura deve poter essere consumata da:
- shell Desktop locale;
- pannello Web/NAS autenticato;
- PaceAI, tramite strumenti tipizzati in sola lettura.

Il browser non deve leggere direttamente `/proc`, `/sys`, D-Bus o socket privilegiati.

## Confini e componenti

1. **Collector nativo non privilegiato**: raccoglie metriche e inventario con le API del sistema operativo.
2. **Pace System service**: espone snapshot e serie temporali attraverso il contratto locale autenticato già previsto dall'architettura PaceOS.
3. **API Web/NAS**: inoltra le stesse operazioni di lettura dopo autenticazione e controllo RBAC; non espone D-Bus al browser.
4. **UI Kimi**: visualizza dati ricevuti, segnala valori non disponibili e non simula metriche come se fossero reali.
5. **PaceAI**: può interrogare gli endpoint read-only; le eventuali azioni sui processi restano separate e richiedono un'autorizzazione esplicita.

Non creare un secondo daemon o una seconda API se il futuro `paced` può ospitare questi adapter. Prima di introdurre un nuovo servizio, confrontare il contratto D-Bus/API già presente in `services/contracts/`.

## Dati minimi

| Area | Dati | Regola |
|---|---|---|
| CPU | utilizzo totale, per core, frequenza se esposta | distinguere dato assente da zero |
| Memoria | RAM totale/disponibile/usata, swap | documentare la formula usata |
| Processi | PID, nome, utente, stato, CPU e RSS | applicare permessi e minimizzare dati personali |
| Dischi | capacità, spazio libero, I/O quando disponibile | inventario inizialmente read-only |
| Rete | interfacce, stato, byte e velocità RX/TX | non raccogliere contenuto del traffico |
| GPU | produttore, modello, driver, memoria e utilizzo se esposti | capacità dipendente dal driver; mai inventare valori |
| Sensori | temperature e batteria quando disponibili | riportare fonte e disponibilità |

Ogni valore deve includere almeno timestamp, unità, origine e indicatore di disponibilità/errore. I campioni devono essere monotoni per il calcolo delle velocità; il frontend non deve dedurre velocità da contatori raccolti in istanti non confrontabili.

## Contratto logico v1 (proposta)

Gli endpoint seguenti descrivono operazioni logiche; **non sono endpoint già implementati** e non sostituiscono le specifiche OpenAPI/D-Bus esistenti.

- `GET /v1/system/summary`: snapshot CPU, memoria, uptime e stato generale.
- `GET /v1/system/processes`: elenco paginabile e ordinabile dei processi visibili all'utente.
- `GET /v1/system/storage`: inventario read-only dei filesystem montati.
- `GET /v1/system/network`: contatori e stato delle interfacce.
- `GET /v1/system/gpu`: inventario GPU e metriche supportate dai driver.
- `GET /v1/system/sensors`: sensori disponibili con fonte e unità.

Risposte: schema versionato, timestamp RFC 3339, unità esplicite, campi opzionali per funzionalità non supportate e codici errore tipizzati. Per liste di processi usare paginazione e limiti server-side.

## Sicurezza e azioni

La prima consegna implementativa deve essere **sola lettura**. Non aggiungere endpoint per shell, segnali arbitrari o comandi liberi.

Un'eventuale azione "termina processo" sarà una fase separata:
- richiede identificazione del processo e controllo che appartenga all'ambito autorizzato;
- mostra PID, nome e conseguenze prima della conferma;
- rivalida PID e identità del processo al momento dell'azione per evitare riuso del PID;
- registra utente, richiesta, conferma ed esito;
- non consente di terminare processi protetti o di sistema tramite il normale pannello.

Le operazioni amministrative e NAS devono usare autenticazione, RBAC, audit e il broker nativo previsto dall'architettura. Nessuna credenziale deve essere inviata al modello AI.

## Scelte tecnologiche da validare

- Mantenere Qt 6/QML per la shell nativa già presente.
- Mantenere React/TypeScript per il Desktop Kimi e il pannello Web.
- Valutare un collector Rust solo dopo aver definito il workspace nativo e verificato la compatibilità con il contratto servizi esistente.
- Su Linux usare fonti appropriate come `/proc`, `/sys` e API dei driver; una libreria di alto livello può semplificare CPU/memoria/processi, ma non garantisce da sola metriche GPU uniformi.
- Non introdurre Tauri nel percorso principale: il repository ha già un frontend React e due scaffold Qt da consolidare. Evitare una terza shell.
- La compatibilità Windows riguarda le applicazioni Windows tramite Wine/Proton/Bottles, non implica che il collector Linux possa interrogare l'host Windows.

## Riferimenti esterni e riuso

- [neofetch-tech/FlowOS](https://github.com/neofetch-tech/FlowOS): riferimento di studio per separazione UI/backend locale Rust/Tauri. Il progetto non è assunto come monitor pronto né come dipendenza.
- [FlowOS Project Aquarius](https://github.com/Mattjhagen/FlowOS-Project-Aquarius): riferimento concettuale per strumenti dell'assistente; nessun codice va copiato finché la licenza non è chiarita.
- [FlowOS Development Team](https://github.com/FlowOS-Development-Team): riferimenti per boot/initramfs/packaging; nessun componente viene adottato senza audit di codice, licenza e manutenzione.

Per ogni riuso futuro registrare repository, commit/tag preciso, licenza, dipendenze, modifiche locali e avvisi richiesti.

## Sequenza di implementazione

1. Verificare e consolidare i contratti già presenti in `services/contracts/`.
2. Implementare snapshot CPU/memoria/uptime e processi read-only nel servizio nativo esistente.
3. Aggiungere storage e rete read-only.
4. Aggiungere GPU/sensori con capability detection e valori "non supportato" espliciti.
5. Collegare la UI Kimi tramite API autenticata condivisa Desktop/Web/NAS.
6. Esporre a PaceAI soltanto strumenti read-only tipizzati.
7. Valutare azioni sui processi dopo test di autorizzazione, audit e race condition.

## Verifiche e limiti

Questa revisione documenta il contratto e le decisioni, ma non aggiunge collector, daemon, endpoint, UI o test. Non è stata eseguita alcuna compilazione o build. Prima dell'implementazione va esaminato il contenuto effettivo di `services/contracts/` e va scelta una sola base nativa tra `shell/` e `native/paceos-shell/`.
