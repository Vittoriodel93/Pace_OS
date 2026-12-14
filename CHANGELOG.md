# Changelog

## [0.1.0] — 2026-12-07
- Requisiti prodotto estesi a PaceOS Desktop e PaceOS NAS.
- Specifica dettagliata dell'esperienza desktop stile Windows 10: finestre, Start, taskbar, menu destro, selezione e alimentazione.
- Specifica NAS: storage, condivisioni, utenti, backup, snapshot, container, VM e monitoraggio.
- Documentata interoperabilità Fygo tramite protocolli standard e limiti di compatibilità App Center.
- Definita la roadmap demo Desktop, demo NAS e ISO Live/installabile successiva.

## [0.1.0] — 2026-11-14
- Prima struttura repository, piano tecnico e scaffold Qt 6/QML.
- Workflow di validazione iniziale.
- La shell non era ancora compilata o verificata.


## [0.1.1] — Sviluppo desktop Kimi
- Aggiunta persistenza locale delle preferenze e del filesystem dimostrativo.
- Aggiunte le azioni contestuali di Esplora File: nuova cartella, nuovo file, rinomina, elimina e aggiorna.
- Aggiunte le scorciatoie F5, Ctrl+Maiusc+N e Canc in Esplora File.
- Aggiunto il menu contestuale sul desktop con creazione di cartelle/file e gestione degli elementi creati.
- Sostituiti i dati fittizi di rete con lo stato di connettività del browser e indicazioni esplicite per le funzioni hardware non ancora collegate.
- Queste funzioni operano nel prototipo web e non modificano il filesystem o le periferiche Linux del computer.
