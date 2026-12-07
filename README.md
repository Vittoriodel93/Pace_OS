# PaceOS

**Semplice. Veloce. Tuo.**

PaceOS è un unico progetto organizzato in due aree distinte: il sistema operativo e il sito ufficiale con demo web. Il repository principale è [Vittoriodel93/Pace_OS](https://github.com/Vittoriodel93/Pace_OS).

## Aree del progetto

| Percorso | Responsabilità |
|---|---|
| `website/` | Sito ufficiale e demo browser, pubblicati da Netlify |
| `desktop/`, `shell/`, `kernel/`, `services/` | Componenti e prototipi del sistema operativo |
| `applications/`, `packages/` | App e pacchetti previsti |
| `docs/` | Architettura, compatibilità, specifiche e roadmap |
| `packaging/` | Futuri pacchetti, Live e installer |
| `branding/` | Identità visiva PaceOS |
| `tests/`, `scripts/` | Verifiche e strumenti |

## Regole di lavoro

- **Sito:** modificare solo `website/` e la configurazione Netlify quando necessario.
- **Sistema operativo:** modificare le cartelle OS e la documentazione tecnica; non toccare il sito se non richiesto.
- La demo pubblicata è in `website/demo/`; la copia sorgente OS resta in `demo/`. Quando si modifica la demo, mantenere entrambe sincronizzate.
- Le verifiche OS e sito sono separate tramite workflow GitHub Actions con filtri sui percorsi.
- Netlify pubblica `website/` e ignora i commit che cambiano soltanto file esterni a quella cartella.

## Stato reale

La base scelta per la fase iniziale resta **AnduinOS 1.4**. Il prototipo Qt/QML e la demo browser non equivalgono a un sistema operativo completo. La demo è simulata e non modifica il computer, i dischi o i servizi reali. La ISO installabile sarà preparata soltanto dopo implementazione e test.

## Sito e demo

- Sito: [paceossite.netlify.app](https://paceossite.netlify.app/)
- Demo: [website/demo](website/demo/)
- Repository: [Pace_OS](https://github.com/Vittoriodel93/Pace_OS)

Consulta `docs/roadmap/ROADMAP.md` per lo stato e le prossime fasi.
