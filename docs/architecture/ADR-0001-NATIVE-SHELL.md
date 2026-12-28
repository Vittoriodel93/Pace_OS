# ADR-0001 — Scaffold di riferimento per la shell nativa

- Stato: **decisione architetturale documentata**
- Data: 2026-12-28
- Ambito: consolidamento della shell Qt 6/QML
- Non riguarda la demo React/Kimi in `App/`, che resta intatta e distinta.

## Contesto verificato su `main`

Sono presenti due progetti CMake Qt con lo stesso nome di progetto e lo stesso target eseguibile (`paceshell`):

- `shell/`
- `native/paceos-shell/`

I rispettivi `CMakeLists.txt` usano Qt 6 Quick e Quick Controls 2. Entrambi caricano il modulo QML `Pace.Main`.

Il confronto dei file attualmente presenti mostra che:

- `shell/qml/Main.qml` contiene la base desktop, Start e taskbar.
- `native/paceos-shell/qml/Main.qml` contiene la stessa base generale e aggiunge il richiamo del pannello PaceAI e la modalità `--first-run`.
- `native/paceos-shell/CMakeLists.txt` registra inoltre `PaceAIPanel.qml` e `FirstRunWizard.qml`.
- `docs/ai/AI_INTEGRATION.md` descrive PaceAIPanel come sola interfaccia statica: non esiste ancora un Gateway AI operativo.
- `App/` è il prototipo React/Kimi e non è sostituito né incorporato in questa decisione.

## Decisione

Usare **`native/paceos-shell/` come scaffold Qt/QML di riferimento per il prossimo sviluppo nativo**.

Motivazioni:
1. È il ramo di scaffold che contiene già i punti d'integrazione grafici PaceAI e First Run.
2. Evita di sviluppare due eseguibili concorrenti con stesso nome e responsabilità sovrapposte.
3. Permette di mantenere la UI React/Kimi in `App/` come esperienza demo e riferimento visuale, mentre la shell Qt resta il percorso per l'integrazione con la sessione Linux.
4. Non introduce Tauri o un terzo framework desktop.

## Conseguenze e limiti

- `shell/` viene mantenuto per ora come riferimento storico/di confronto; non viene cancellato, spostato o modificato da questa decisione.
- Non dichiarare la shell nativa completa: resta uno scaffold Qt avviabile come applicazione in una sessione grafica, non una sessione desktop Wayland completa.
- Il pannello PaceAI resta UI statica finché Gateway, provider e tool broker non saranno implementati e collegati.
- `--first-run` raccoglie preferenze nella UI; il provisioning nativo non è implementato. La schermata non è un installer e non partiziona dischi.
- Prima di rimuovere o archiviare `shell/`, cercare tutti i riferimenti in workflow, script, documentazione e istruzioni di build e verificare che nessun consumatore dipenda dal percorso.
- Prima di aggiungere servizi nativi, verificare i contratti esistenti in `services/contracts/` e riutilizzare il confine previsto, senza creare daemon/API duplicati.

## Prossimo intervento implementativo

1. Inventariare tutti i file C++/QML, risorse e riferimenti di build dei due scaffold.
2. Confrontare i componenti condivisi e le differenze oltre a `Main.qml` e `CMakeLists.txt`.
3. Stabilire una migrazione controllata dei componenti eventualmente mancanti verso `native/paceos-shell/`, senza sovrascrivere codice.
4. Solo dopo tale confronto, introdurre il primo servizio nativo read-only nel percorso `services/` e collegarlo tramite un contratto versionato.
5. Eseguire build e test soltanto quando autorizzati; in questa fase non sono stati eseguiti.

## Verifiche svolte in questa revisione

- Letti i due `CMakeLists.txt`.
- Letti i due `src/main.cpp`.
- Confrontati i due `qml/Main.qml`.
- Letti `PaceAIPanel.qml`, `FirstRunWizard.qml`, `AI_INTEGRATION.md` e il contratto file D-Bus esistente.
- Verificata la roadmap corrente.
- Nessun codice applicativo modificato; nessuna compilazione, build, workflow, deploy o generazione ISO eseguita.
