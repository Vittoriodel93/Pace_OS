# Compatibilità applicazioni Windows su PaceOS

## Obiettivo e limite tecnico

PaceOS è Linux. Un file `.exe` è un eseguibile Windows, non un formato universale: la sua esecuzione dipende dalle API Win32/Win64, dai runtime, dai driver, dai servizi, dal DRM e dall'hardware richiesti.

**Obiettivo realistico:** offrire un livello di compatibilità Windows integrato e semplice, con profili preconfigurati e un catalogo di applicazioni testate. Non promettere che tutti gli EXE di Windows 10/11 funzionino.

## Livelli di compatibilità

| Percorso | Uso | Limiti |
|---|---|---|
| Wine + runtime necessari | Applicazioni Win32/Win64 compatibili | Non implementa tutte le API Windows; compatibilità variabile per versione |
| Bottles | Gestione grafica di ambienti Wine separati | Dipende da Wine, librerie e configurazione |
| Proton + DXVK / VKD3D-Proton | Giochi e applicazioni 3D supportate | Dipende da Vulkan, GPU, driver e anti-cheat |
| Lutris / Steam | Installazione e gestione di giochi supportati | Non garantisce giochi con launcher, DRM o anti-cheat incompatibili |
| VM KVM/QEMU con Windows | Software che richiede un Windows reale | Richiede licenza Windows, virtualizzazione hardware e risorse; passthrough GPU non sempre disponibile |

## Casi non garantibili

- Driver Windows `.sys`, antivirus e software che installa driver kernel: non sono caricabili nel kernel Linux.
- Applicazioni Microsoft Store/UWP, Xbox e componenti legati ai servizi Windows: supporto non generale.
- Anti-cheat a livello kernel, DRM e launcher proprietari: verificare ogni titolo.
- Applicazioni che richiedono versioni specifiche di .NET, Visual C++, DirectX o componenti COM: dipende dall'app.
- Firmware updater, utility hardware e software che modifica BIOS/driver: preferire il produttore o una VM Windows quando appropriato.

## Esperienza PaceWin prevista

1. L'utente apre un file EXE dal File Manager.
2. PaceOS identifica architettura e tipo di installer e mostra la compatibilità conosciuta.
3. Per la prima esecuzione propone un ambiente isolato dedicato (Bottles/Wine) o una VM quando necessario.
4. L'utente vede editore, origine, firma/hash quando disponibile e permessi richiesti.
5. Le dipendenze vengono installate nell'ambiente dedicato, non globalmente nel sistema.
6. Il catalogo registra versione dell'app, metodo, risultato dei test e problemi noti.
7. Le app non verificate non vengono dichiarate compatibili e non ricevono privilegi amministrativi automatici.

## Matrice di test obbligatoria

Ogni applicazione pubblicata come compatibile deve avere:
- nome, editore, versione e URL ufficiale;
- architettura x86/x64/ARM64;
- versione Wine/Proton/Bottles e dipendenze;
- GPU, driver e versione Vulkan quando rilevanti;
- installazione, avvio, funzioni principali, audio/video, salvataggio e disinstallazione;
- stato: non testata, parziale, funzionante, regressione o non compatibile;
- data e ambiente di test.

Non trasformare un singolo avvio riuscito in una garanzia generale.

## App Center PaceOS

- Flatpak: applicazioni desktop con permessi dichiarati e sandbox dove possibile.
- Pacchetti nativi firmati: shell, driver e servizi di sistema.
- OCI/Docker: servizi NAS, con volumi, porte, utenti e risorse espliciti.
- Wine/Bottles/Proton: ambienti compatibilità, separati per applicazione.
- App web: installazione come collegamento/PWA isolata.
- Pacchetti Fygo `.fpk`: formato distinto, descritto nella specifica Fygo; non equivale a Flatpak o OCI.

## Riferimenti tecnici

- Wine: https://www.winehq.org/
- Proton: https://github.com/ValveSoftware/Proton
- Bottles: https://usebottles.com/
- DXVK: https://github.com/doitsujin/dxvk
- VKD3D-Proton: https://github.com/HansKristian-Work/vkd3d-proton
- KVM: https://www.linux-kvm.org/

Le versioni e i requisiti andranno verificati quando sarà scelta e congelata la base Linux della release.
