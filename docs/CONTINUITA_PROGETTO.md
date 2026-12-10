# PaceOS — stato del progetto e continuità tra sessioni

Ultimo aggiornamento: 2026-12-09

Questo documento è il riferimento operativo per riprendere PaceOS anche in una nuova conversazione. Aggiornare questo file quando cambiano decisioni, repository, stato dell'importazione o vincoli.

## 1. Direzione del progetto

- PaceOS è basato su **Linux**. Non si deve ripartire da zero con un kernel proprietario né considerare AnduinOS un vincolo.
- La priorità attuale è importare nel repository il progetto desktop realizzato dall'utente con Kimi, mantenendone fedelmente aspetto, struttura e comportamento. Prima si importa il progetto originale; le modifiche e il miglioramento si fanno dopo, insieme all'utente.
- Il desktop Kimi è la base visiva/funzionale di riferimento: non sostituirlo con un'interfaccia inventata o con il vecchio prototipo.
- Il risultato deve essere provabile dal pulsante **“Prova Live”** sul sito PaceOS.
- Obiettivo a lungo termine: sistema Linux leggero e rapido, desktop curato, app Windows ove tecnicamente possibile, gaming, PaceAI, sincronizzazione cloud, collegamento Android, strumenti sviluppatore e lingue multiple.

## 2. Esperienza desktop richiesta

- Interazioni familiari a Windows: click destro e menu contestuale coerenti con Windows, non un menu Linux generico.
- Menu contestuale con azioni come **Nuova cartella**, **Nuovo file**, **Aggiorna (F5)** e azioni appropriate al contesto.
- Mantenere le funzionalità già presenti nel progetto Kimi: finestre, barra attività, menu Start, esplora file, impostazioni, terminale, editor, visualizzatore immagini, PaceAI e Game Mode, senza eliminarle durante l'importazione.
- Non semplificare o rimuovere parti del progetto originale senza discuterne prima con l'utente.

## 3. Repository e strategia Git

- Repository: `Vittoriodel93/Pace_OS`
- Branch di lavoro: `kimi-desktop-import`
- URL branch: https://github.com/Vittoriodel93/Pace_OS/tree/kimi-desktop-import
- La branch `main` e il sito pubblico non vanno sostituiti finché importazione e verifica non sono complete e l'utente non autorizza il passaggio.
- Lavorare per commit piccoli e descrittivi sulla branch di lavoro.
- **Non avviare build, compilazioni o GitHub Actions** per PaceOS, salvo autorizzazione esplicita dell'utente.
- Non dichiarare che una modifica è stata caricata, distribuita o testata se non esiste conferma dallo strumento corrispondente.
- Il sito Netlify pubblica la cartella `website` (configurazione in `netlify.toml`). Un aggiornamento della branch di lavoro non equivale automaticamente a un aggiornamento del sito live.

## 4. Importazione del progetto Kimi: stato noto

L'utente ha detto che invierà un archivio ZIP completo con file e cartelle. L'archivio completo è necessario per evitare importazioni parziali e dipendenze mancanti.

File già riportati come importati nella branch `kimi-desktop-import`:
- configurazione React/Vite/TypeScript e Tailwind;
- `app/index.html`, `app/src/App.tsx`, `main.tsx`, `types.ts`, `Desktop.tsx`;
- store `app/src/store/os.tsx`;
- componenti desktop: LockScreen, GameModeOverlay, StartMenu, Taskbar, NotificationCenter, WindowFrame;
- app: FileExplorer, ImageViewer, Notepad, PaceAI, Settings, Terminal;
- App.css, Home.tsx, i18n.ts, utility e hook mobile;
- manifest PWA, service worker e `components.json`;
- alcuni componenti UI Radix: input, dialog, dropdown-menu e tooltip;
- documento di ricerca tecnica `docs/ricerca-progetti-esterni-linux.md`.

**Attenzione: importazione non completa.** Nell'ultimo controllo disponibile risultavano ancora da verificare o importare almeno:
- `app/src/index.css` (foglio CSS principale, fornito in precedenza dall'utente ma non confermato nel repository);
- `app/package-lock.json`;
- risorse pubbliche come `app/public/wallpaper.jpg` e `app/public/icon-192.png`;
- `app/src/components/ui/button.tsx`;
- `app/eslint.config.js`;
- `native/paceos-shell/wallpaper.jpg`;
- eventuali altri componenti UI, font, immagini e file referenziati dagli import.

Non assumere che l'elenco sia esaustivo: confrontare l'archivio ZIP completo con il repository, verificare tutti gli import e gli asset prima di dichiarare conclusa l'importazione. Evitare di chiedere all'utente di incollare decine di file singolarmente: preferire l'archivio ZIP.

Il progetto fornito comprendeva anche una parte Qt/QML separata (`paceos-shell` e/o `native/paceos-shell`). Non confondere il prototipo desktop React/Vite con la shell Qt nativa: ispezionare entrambe e documentare il ruolo di ciascuna prima di decidere quale usare per la Prova Live e quale per il sistema Linux installabile.

## 5. Sito e Prova Live

- Il repository contiene un sito in `website/` e un prototipo precedente in `website/demo/`.
- La Prova Live deve aprire il desktop Kimi importato, non lasciare l'utente sul vecchio prototipo.
- Prima di cambiare il collegamento, verificare il pulsante e i file esistenti.
- La build statica per Netlify potrà essere integrata nella cartella pubblicata `website` solo dopo aver verificato il progetto completo e con autorizzazione dell'utente. Non eseguire build o compilazioni in autonomia.
- Non affermare che il sito live è aggiornato finché non è stato effettivamente distribuito e verificato.

## 6. Ricerca esterna: risultati e limiti

Documento di approfondimento: [ricerca-progetti-esterni-linux.md](ricerca-progetti-esterni-linux.md).

Sintesi:
- **kaansenol5/VibeOS**: progetto hobby bare-metal ARM64/aarch64. Interessante per idee di interfaccia e catalogo applicazioni, ma non è una base adatta per PaceOS Linux desktop x86_64. Non importare il kernel.
- **tlse**: libreria TLS/DTLS C, non un sistema operativo. Non aggiungerla senza una necessità concreta e una revisione di sicurezza/licenza; Linux dispone già di librerie TLS consolidate.
- **caffeinum/vibeOS**: esperimento Linux/browser con VM WebAssembly e agente AI. Può ispirare una Prova Live isolata e l'interazione di PaceAI, ma non va considerato una shell nativa pronta.
- **Anmo07/VibeOS**: progetto orientato alla creazione/assemblaggio di una distribuzione Linux. Da studiare per packaging e riproducibilità, verificando prima compatibilità e licenze.
- **SoundsguyZA/vibeOS**: simulatore desktop web HTML/CSS/JS; utile come riferimento per finestre e menu contestuali, non è un sistema operativo Linux.
- **grokos**: esperimento OS/kernel Rust; utile solo come studio architetturale, non come componente da copiare nella base Linux.
- Non copiare interi repository esterni. Prima di riutilizzare codice: controllare licenza, dipendenze, compatibilità, manutenzione e sicurezza; registrare attribuzioni e licenze quando necessario.
- La ricerca finora è principalmente una valutazione di repository/README: non equivale a un audit completo del codice sorgente.

## 7. Prossimi passi

1. Ricevere e ispezionare lo ZIP completo Kimi; inventariare file, cartelle, dimensioni e licenze.
2. Confrontare lo ZIP con la branch `kimi-desktop-import`; importare tutti i file originali mancanti senza riscrivere il design.
3. Verificare che ogni import, componente UI, font, immagine e risorsa referenziata esista; individuare file duplicati o versioni discordanti.
4. Separare chiaramente desktop web per Prova Live e componenti destinati alla shell Linux nativa.
5. Solo dopo l'importazione completa, concordare le modifiche e collegare Prova Live al desktop corretto.
6. Lasciare intatta `main` finché l'utente non approva la pubblicazione.

## 8. Regole di collaborazione

- Rispondere in italiano e procedere passo per passo.
- Non chiedere di reinviare informazioni già presenti in questo documento.
- Non inventare completamenti, test, commit o deploy.
- Conservare le decisioni e aggiornare questo documento quando cambia lo stato.
