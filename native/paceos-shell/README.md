# Pace Shell — scaffold Qt/QML (Fase 1)

Shell desktop minimale di PaceOS: finestra radice, taskbar con orologio, menu Start e finestre trascinabili con controlli. È il punto di partenza della Fase 1 del Piano Tecnico.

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

## Struttura
- `src/main.cpp`: entry point
- `qml/Main.qml`: desktop root
- `qml/panels`: taskbar e menu Start
- `qml/windows`: finestra desktop
- `qml/apps`: placeholder app

## Prossimi passi
1. Resize a 8 direzioni e snap
2. Minimizza nella taskbar
3. Sfondo e icone
4. Tema chiaro/scuro e accent color