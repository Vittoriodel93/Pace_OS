# Pace Shell — scaffold Qt/QML (Fase 1)

Shell desktop nativa di PaceOS: finestra radice, taskbar, menu Start e finestre desktop. Include la schermata QML della prima configurazione (OOBE), separata dalla demo web React/Kimi.

## Requisiti
- CMake >= 3.20, Ninja, compilatore C++17
- Qt 6 (qt6-base, qt6-declarative, qt6-wayland)

## Build
```bash
cmake -B build -GNinja -DCMAKE_BUILD_TYPE=RelWithDebInfo
cmake --build build
```

## Avvio
All'interno di una sessione Wayland già attiva (es. Plasma):
```bash
./build/paceshell
# oppure ./build/paceshell -platform wayland
```
Su X11 funziona come finestra normale.

Per aprire la procedura di prima configurazione:
```bash
./build/paceshell --first-run
```
L'installer dovrà passare questo argomento soltanto al primo avvio dopo l'installazione.

## Prima configurazione
- `qml/onboarding/FirstRunWizard.qml`: benvenuto, lingua/area, profilo, rete, privacy e schermata finale.
- `docs/installation/FIRST_RUN_OOBE.md`: flusso, sicurezza e contratto con il servizio privilegiato.

**Stato:** interfaccia QML e punto di ingresso sono predisposti. Il provisioning reale (creazione account Linux, password, hostname, locale, rete, privacy e marker di completamento) non è ancora collegato. Non distribuire come OOBE completo finché il servizio nativo non conferma ogni passaggio. La password non deve mai essere salvata in QSettings, JSON o log.

## Struttura
- `src/main.cpp`: entry point
- `qml/Main.qml`: desktop root e ingresso OOBE
- `qml/onboarding`: procedura di prima configurazione
- `qml/panels`: taskbar e menu Start
- `qml/windows`: finestre desktop
- `qml/apps`: placeholder app
