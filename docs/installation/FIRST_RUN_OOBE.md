# PaceOS First Run Experience (OOBE)

## Obiettivo
La prima configurazione deve apparire soltanto durante il primo avvio della sessione installata, dopo che l'installer ha predisposto il sistema. Non deve essere inclusa né attivata nella demo web React/Kimi.

## Flusso utente
1. Benvenuto PaceOS.
2. Lingua, paese, layout tastiera e fuso orario.
3. Profilo utente e nome dispositivo.
4. Connessione di rete (configurabile anche successivamente).
5. Preferenze privacy e diagnostica, opt-in disattivato per default.
6. Riepilogo e completamento.

## Stato dell'implementazione
- È stata aggiunta una schermata QML nativa riutilizzabile in `native/paceos-shell/qml/onboarding/FirstRunWizard.qml`.
- La schermata emette un oggetto di preferenze tramite il segnale `finished(preferences)`.
- La UI non è importata dall'app React e non modifica la demo browser.
- La schermata non deve essere considerata un installer completo: il provisioning reale non è ancora collegato.

## Integrazioni obbligatorie prima della distribuzione
L'installer / servizio privilegiato deve:
- avviare la shell con `--first-run` solo al primo avvio post-installazione;
- validare e applicare locale, keymap e timezone (locale-gen/localectl/timedatectl o adapter della base Linux);
- creare l'account Linux tramite API sicura (useradd o servizio dedicato), impostare password tramite input sicuro e mai salvarla in QSettings, file JSON o log;
- applicare hostname tramite hostnamectl;
- configurare NetworkManager senza raccogliere o registrare password Wi-Fi nella UI/log;
- salvare le preferenze privacy e rispettare il consenso diagnostico;
- scrivere un marker di completamento atomico in /var/lib/paceos/first-run-complete solo dopo esito positivo di tutti i passaggi richiesti;
- supportare ripresa dopo errore e rollback delle modifiche parziali.

## Contratto consigliato
La shell invia il profilo al servizio locale con un IPC autenticato (D-Bus su system bus o socket Unix con permessi root). Il servizio risponde con stato per singolo passaggio; la shell mostra errori e consente retry. Non eseguire comandi privilegiati direttamente dalla UI QML.

## Sicurezza
- Password mai persistita, inclusa QSettings.
- Nessun invio diagnostico senza consenso esplicito.
- Username validato e hostname normalizzato dal servizio.
- Il marker di primo avvio è di sistema, non una semplice preferenza per utente.
- La demo web resta indipendente e non mostra questa procedura.
