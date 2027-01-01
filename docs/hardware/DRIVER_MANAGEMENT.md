# Gestione hardware e driver automatici PaceOS

## Obiettivo

PaceOS deve riconoscere automaticamente l'hardware del PC e proporre driver e firmware appropriati, con una procedura semplice in stile Zorin OS. Il riconoscimento non deve installare driver proprietari o moduli kernel senza verifica, autorizzazione e possibilità di ripristino.

Questa è una specifica architetturale: non dichiara che il gestore driver sia già implementato. La distribuzione Linux definitiva e il package manager non sono ancora stati scelti.

## Cosa adottiamo come riferimento Zorin

- Rilevamento dei dispositivi e proposta del driver raccomandato.
- Percorso semplice per driver grafici proprietari supportati e driver Wi-Fi.
- Possibilità di includere driver/firmware necessari durante l'installazione quando la licenza lo consente.
- Controllo dello stato attivo e richiesta di riavvio quando necessario.
- Aggiornamenti hardware coordinati con aggiornamenti di sistema.

Zorin documenta l'uso di driver NVIDIA raccomandati tramite Additional Drivers e l'opzione di includere software di terze parti per grafica/Wi-Fi nell'installer. Questo modello va adattato alla base PaceOS, non copiato come pacchetti o repository senza audit.

## Architettura Pace Hardware

1. **Hardware Inventory (sola lettura):** enumerazione tramite udev/sysfs, PCI, USB, DMI, CPU, GPU, rete, audio, Bluetooth, storage, webcam, stampanti e periferiche. Raccoglie vendor/device ID, driver associato, firmware richiesto e stato.
2. **Driver Catalog:** catalogo firmato e specifico per la release/base Linux scelta. Associa device ID a pacchetti, moduli kernel, firmware, versioni supportate, licenze e note.
3. **Compatibility Resolver:** valuta kernel, architettura, Secure Boot, GPU, Vulkan/Mesa, moduli DKMS, dipendenze e conflitti. Distingue driver libero, proprietario, firmware e modulo esterno.
4. **Package Adapter:** adapter verso il package manager della distribuzione selezionata. Nessun comando arbitrario fornito dalla UI.
5. **Privileged Driver Service:** servizio separato con API D-Bus tipizzate, PolicyKit e allowlist. La UI non ottiene root.
6. **Recovery:** conserva versione precedente, pacchetto, configurazione e kernel avviabile quando possibile; integra snapshot/rollback della base se disponibile.
7. **Pace Settings:** mostra hardware, driver in uso, driver raccomandato, origine, versione, stato, motivazione, riavvio richiesto e log leggibili.

## Regole di installazione

- Inventario iniziale sempre in sola lettura.
- Non installare automaticamente driver proprietari senza consenso esplicito.
- Preferire driver kernel open source e firmware distribuiti legalmente; usare driver proprietari solo da repository verificati e firmati.
- Verificare Secure Boot e firma dei moduli; non chiedere di disabilitare Secure Boot come soluzione automatica.
- DKMS/moduli esterni richiedono compatibilità con kernel e firma valida.
- Mai scaricare driver da siti casuali o eseguire installer Windows .exe per pilotare hardware Linux.
- Creare un punto di ripristino o mantenere il kernel precedente prima di aggiornamenti critici, quando la base lo consente.
- Non rimuovere un driver funzionante se il nuovo candidato non supera i controlli.
- Se manca un driver, spiegare il limite e mostrare dispositivo, ID e log diagnostico esportabile.

## Classi hardware e priorità

| Classe | Strategia |
|---|---|
| GPU AMD | Preferire stack kernel amdgpu + Mesa/Vulkan e firmware Linux compatibile |
| GPU Intel | Driver kernel i915/xe secondo generazione + Mesa/Vulkan |
| GPU NVIDIA | Valutare nouveau o driver proprietario firmato compatibile con GPU/kernel/Secure Boot |
| Wi-Fi/Bluetooth | Driver kernel e firmware Linux; catalogo per PCI/USB ID |
| Audio | ALSA, PipeWire e firmware richiesto |
| Ethernet | Driver kernel e firmware |
| Storage/NVMe/SATA/USB | Driver kernel; nessun driver proprietario salvo necessità documentata |
| Stampanti/scanner | CUPS, SANE e driver/vendor package firmati quando necessari |
| Webcam/periferiche | UVC e driver kernel, firmware se richiesto |
| Touchpad/tastiere | HID, libinput e driver kernel |

La compatibilità non può essere garantita per ogni modello: ogni combinazione device/kernel/driver deve essere verificata.

## Contratto futuro Hardware1

Il servizio esporrà operazioni limitate:
- ListDevices: inventario read-only e stato del driver.
- GetDeviceDetails: identificativi, capacità, driver, firmware e diagnostica.
- ListDriverCandidates: alternative disponibili, provenienza, firma, licenza e compatibilità.
- GetDriverPlan: piano di installazione/rimozione con dipendenze e conseguenze.
- ApplyDriverPlan: esecuzione solo dopo conferma esplicita e autorizzazione PolicyKit.
- GetOperationStatus / CancelOperation: stato e annullamento quando tecnicamente possibile.
- GetRecoveryOptions: kernel e driver precedenti disponibili.

Ogni modifica registra utente, dispositivo, pacchetto, versione, origine, esito e necessità di riavvio. Non registrare credenziali.

## Stato implementazione inventario

È stato aggiunto `services/pace-hardwared`, daemon D-Bus con `ListDevices` e `GetDeviceDetails` read-only. Il sorgente legge CPU e memoria da procfs e classi hardware esposte in sysfs (GPU/DRM, rete, audio, Bluetooth, storage, USB, stampanti, video, input e retroilluminazione). Le operazioni di catalogo/installazione driver restano non implementate e rispondono `NotImplemented`. Il daemon non installa driver e non modifica il sistema. Il sorgente non è stato compilato né testato; non è ancora collegato alla UI Pace Settings e non monitora hotplug.

## Fasi

1. [x] Aggiunto il primo inventario hardware read-only nel sorgente; restano da compilare, testare e collegare alla UI.
2. Definire il catalogo driver/firmware per la release e le fonti firmate.
3. Integrare adapter package manager e resolver compatibilità.
4. Implementare servizio privilegiato e UI Pace Settings.
5. Testare in VM e su hardware AMD, Intel e NVIDIA; includere Wi-Fi, Bluetooth, audio, sospensione, Secure Boot e rollback.
6. Solo dopo test e approvazione, integrare i pacchetti necessari nella ISO installer.

## Riferimenti

- Zorin OS: https://zorin.com/os/
- Driver NVIDIA in Zorin: https://help.zorin.com/docs/hardware/activate-nvidia-drivers/
- Installazione Zorin e driver di terze parti: https://help.zorin.com/docs/getting-started/install-zorin-os/
- Kernel Linux udev: https://www.freedesktop.org/software/systemd/man/latest/udev.html
- fwupd: https://fwupd.org/
- Linux firmware: https://git.kernel.org/pub/scm/linux/kernel/git/firmware/linux-firmware.git

## Stato

Progettazione documentata. Nessun driver è stato installato, nessun servizio privilegiato è stato implementato e nessuna base Linux è stata scelta. Non eseguire build o modifiche al sistema host in questa fase.