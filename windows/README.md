# PaceOS for Windows — EXE packaging

Questa cartella prepara il pacchetto desktop Windows basato sull'interfaccia React/Kimi già presente in `App/`.

## Cosa sarà l'EXE

Il risultato è un'applicazione desktop PaceOS eseguibile **all'interno di Windows 10/11**. Non è un sistema operativo avviabile e non sostituisce Windows. Il progetto Linux/Alpine e la shell Qt/QML restano un percorso distinto.

## Sicurezza

- Electron usa `contextIsolation`, `sandbox`, `webSecurity` e `nodeIntegration: false`.
- Il renderer non riceve accesso Node.js diretto.
- Il preload espone solo informazioni runtime non privilegiate.
- I link HTTP/HTTPS vengono aperti nel browser esterno.
- Nessun comando di sistema, accesso arbitrario ai file o elevazione privilegi è esposto al renderer.

## Preparazione locale

Da questa cartella, su Windows con Node.js LTS e npm:

```powershell
npm install
npm run dist:win
```

Il comando costruisce prima la demo React in `App/dist` e poi crea l'installer NSIS in `windows/dist`.

## Build GitHub manuale

Il workflow `.github/workflows/windows-exe.yml` è avviabile solo con `workflow_dispatch`. Non parte a ogni push e non pubblica release automaticamente.

## Limiti della prima versione EXE

Il wrapper rende la demo una finestra desktop installabile. Non trasforma automaticamente le funzioni simulate in servizi Windows: processi, hardware, dischi, rete, audio, account e alimentazione reali richiederanno API native dedicate, consenso e controlli di sicurezza. La firma Authenticode dell'installer dovrà essere configurata prima della distribuzione pubblica.
