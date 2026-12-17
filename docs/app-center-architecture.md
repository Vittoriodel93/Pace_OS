# PaceOS App Center — contratto architetturale

## Obiettivo
Un catalogo unico con app Linux, Windows (.exe/.msi), Android (.apk/Play Store) e componenti di sistema. La UI React della demo registra le scelte localmente; non dichiara di aver installato pacchetti sul sistema host.

## Applicazioni iniziali
- Preinstallate nella demo: Google Chrome e VLC.
- Linux: balenaEtcher, Firefox, VS Code, GIMP, LibreOffice, OBS Studio, Steam, Docker Engine, Podman.
- Windows: Notepad++, 7-Zip; l'esecuzione richiede un runtime Wine/Proton o un Windows Engine compatibile.
- Android: Waydroid e Google Play (GAPPS), più APK installabili.
- Sistema: Flatpak/Flathub e Wine/Proton.

## Contratto per il backend nativo
La UI non deve eseguire shell commands o sudo direttamente. Esporre un servizio locale autenticato con API versionate:
- `GET /api/v1/app-center/catalog`
- `GET /api/v1/app-center/installed`
- `POST /api/v1/app-center/install` con { appId, source, version }
- `POST /api/v1/app-center/uninstall` con { appId }
- `POST /api/v1/app-center/update` con { appId }
- `GET /api/v1/app-center/tasks/{taskId}`

Ogni installazione reale deve mostrare publisher, origine, firma/hash quando disponibile, dimensione, dipendenze, privilegi richiesti e spazio libero; richiedere conferma esplicita; scaricare solo da repository ufficiali o sorgenti verificate; verificare integrità; registrare log e consentire rollback quando il package manager lo supporta. Non eseguire script arbitrari da pagine web.

## Adattatori previsti
- Alpine Linux: apk (attenzione: il comando apk è anche quello di Android Package Kit, usare il contesto host corretto).
- Flatpak: install/update/remove da Flathub con consenso.
- Windows: Wine/Proton e associazione .exe/.msi; isolare prefix e processi.
- Android: Waydroid o altro runtime compatibile; immagine GAPPS opzionale. Play Store non è un semplice pacchetto Linux e richiede Android con GAPPS, compatibilità kernel/binder e sessione grafica supportata.
- Container: Docker/Podman con servizio e permessi amministrativi; balenaEtcher è uno strumento separato per scrivere immagini su USB, non un motore container.

## Regola UI
La demo può simulare installazione/rimozione e mantenere una libreria persistente nel browser. Finché il servizio nativo non risponde, etichettare ogni azione come demo e non presentare l'app come realmente installata o avviabile localmente.
