# Interazioni del desktop PaceOS — demo web

Questa specifica descrive le interazioni aggiunte al desktop React della demo. La demo conserva il frontend Kimi e il suo stile; queste modifiche completano alcuni comportamenti in direzione di un desktop PaceOS simile a Windows.

## Interazioni disponibili nel codice

| Azione | Comportamento |
|---|---|
| Clic su un'icona | Seleziona l'elemento |
| Doppio clic / Invio | Apre cartelle, file di testo o immagini nelle app demo |
| Tasto destro | Apre il menu contestuale |
| F5 | Aggiorna la vista del desktop e deseleziona le icone |
| Ctrl+Shift+N | Crea una nuova cartella sul desktop |
| F2 | Rinomina l'elemento desktop selezionato |
| Canc | Sposta l'elemento selezionato nel Cestino demo |
| Ctrl+C / Ctrl+X / Ctrl+V | Copia, taglia e incolla elementi nel filesystem demo |
| Drag & drop | Sposta elementi desktop in cartelle o nel Cestino demo |

Le scorciatoie da tastiera vengono ignorate quando il focus è in un campo di testo, input o controllo editabile, per non interferire con la digitazione.

## Persistenza e limiti

Il filesystem dimostrativo è gestito dallo store React e salvato in `localStorage`. Non rappresenta il filesystem Linux dell'host e non può accedere direttamente a dischi, USB o condivisioni di rete. Il trascinamento supporta gli elementi presenti sul desktop della demo; non equivale al drag & drop nativo tra applicazioni o tra dispositivi.

## Verifica

Le modifiche sono state salvate nel repository. Non è stata eseguita una build, una compilazione o una prova runtime in browser. Prima di dichiarare la feature verificata, eseguire manualmente i casi della tabella, verificare la persistenza dopo il refresh e provare i drop su cartelle, Cestino e desktop.

## Evoluzione nella versione installata

La sessione PaceOS installata dovrà sostituire le azioni simulate con operazioni tramite servizi nativi autorizzati, mantenendo le stesse scorciatoie e lo stesso comportamento visivo. Le operazioni privilegiate e l'accesso a filesystem esterni dovranno passare da un servizio locale con controlli dei permessi.
