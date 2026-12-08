# PaceOS — Desktop Kimi

Questa cartella contiene l'importazione progressiva del progetto React/Vite fornito dall'utente nel file `Kimi_Agent_OS con PaceAI e Gaming.zip`.

## Stato importazione
- [x] Configurazione iniziale React + Vite + TypeScript
- [x] Tipi, bootstrap React, shell App e icone desktop
- [x] Store/stato desktop e file system dimostrativo
- [x] Componenti principali: desktop, blocco schermo, Start, taskbar, finestre, notifiche, Game Mode
- [x] App integrate: Esplora File, Impostazioni, Terminale, PaceAI, Blocco note, Foto
- [x] Scaffold Qt/QML importato in `native/paceos-shell/`
- [ ] Fogli di stile originali e configurazione grafica completa
- [ ] Asset originali (wallpaper e risorse binarie)
- [ ] PWA (manifest, service worker e icone)
- [ ] Componenti UI di supporto non ancora trasferiti
- [ ] Collegamento alla demo web tramite Netlify
- [ ] Verifica di build e funzionamento (da eseguire solo su autorizzazione)

Il codice Kimi resta la base del desktop: non viene rimpiazzato da una nuova interfaccia. Le integrazioni PaceOS verranno aggiunte sopra questa base, mantenendo distinti il prototipo web e la shell nativa Qt/QML.

## Sviluppo locale
```bash
npm install
npm run dev
```

La demo non è ancora pronta per la pubblicazione: l'importazione dei file e degli asset è in corso.