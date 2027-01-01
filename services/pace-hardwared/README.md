# Pace Hardware1 — inventario hardware read-only

Questo incremento introduce il daemon D-Bus per l'inventario hardware. Non installa, rimuove o aggiorna driver e non richiede privilegi root.

## Funzioni presenti nel sorgente
- `ListDevices`: inventario di CPU e memoria da `/proc`, più classi sysfs per GPU/DRM, rete, audio, Bluetooth, storage, USB, stampanti, video, input e retroilluminazione.
- `GetDeviceDetails`: dettagli del dispositivo, driver associato, subsystem e attributi sysfs disponibili.
- Identificativi generati dal servizio, non interpretabili come comandi o percorsi scelti dalla UI.
- Nessuna scrittura su sysfs, nessuna invocazione di shell e nessuna operazione privilegiata.
- Le chiamate di gestione driver restano esplicitamente non implementate e restituiscono `NotImplemented`.

## Limiti
L'inventario dipende da ciò che il kernel espone in sysfs e procfs. VRAM, nomi commerciali completi e alcuni dettagli firmware non sono disponibili in modo uniforme: saranno aggiunti con adapter specifici e fonti verificate, senza deduzioni. Le classi sysfs possono contenere nodi virtuali o incompleti; i dati mancanti vanno mostrati come non disponibili. Il servizio non monitora ancora automaticamente le variazioni hardware.

## Build e verifica
Dipendenze: C++17, CMake, pkg-config e GIO 2.x. Il sorgente è stato aggiunto ma non compilato né testato. Prima dell'uso reale servono test su distribuzioni/base supportate, verifica D-Bus, dispositivi reali, hotplug e permessi.
