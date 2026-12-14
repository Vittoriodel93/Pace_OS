# Desktop virtuali — demo PaceOS

## Funzionalità implementate nel codice
- La sessione demo parte con un desktop virtuale.
- È possibile creare fino a quattro desktop dalla barra delle applicazioni; i nomi vengono generati senza duplicati.
- Ogni finestra viene associata al desktop attivo al momento dell'apertura.
- Il passaggio tra desktop nasconde le finestre degli altri desktop senza chiuderle.
- Tornando a un desktop, le sue finestre mantengono posizione, dimensioni, stato minimizzato/massimizzato e contenuto React finché la sessione resta attiva.
- Gli indicatori delle applicazioni nella taskbar considerano solo le finestre del desktop selezionato.
- Rinomina desktop con doppio clic o menu contestuale del tasto destro.
- Elimina desktop dal menu contestuale; le finestre vengono trasferite al desktop adiacente. Non è possibile eliminare l'ultimo desktop.
- Sposta una finestra su un altro desktop dal menu contestuale del titolo.
- Il pulsante Visualizza finestre nella taskbar apre un selettore cliccabile; `Alt+Tab` e `Alt+Maiusc+Tab` ciclano tra le finestre se il browser riceve il tasto (alcuni sistemi host riservano la combinazione). `Alt+F4` è gestito quando il browser consegna l'evento; il pulsante Chiudi resta sempre disponibile.
- `Ctrl+Alt+Freccia sinistra/destra` passa al desktop precedente/successivo; `Ctrl+Alt+N` crea un desktop.
- Layout, desktop, finestre aperte e stato minimizzato/massimizzato vengono salvati in `localStorage` v2; la lettura migra le impostazioni e il filesystem salvati nella precedente chiave v1.

## Limiti attuali
- I desktop sono ambienti virtuali all'interno della stessa pagina web, non sessioni Linux separate.
- File e icone del desktop restano condivisi tra i desktop perché usano lo stesso file system simulato della demo.
- Lo stato interno delle singole app (ad esempio il testo non salvato nell'editor) non viene serializzato automaticamente: vengono salvati layout e stato delle finestre, non i dati interni di ogni applicazione.
- Le finestre inattive/minimizzate restano montate ma nascoste, così lo stato locale delle app non viene perso durante i cambi desktop.
- Il limite corrente è quattro desktop.

## Verifiche da eseguire nel browser
1. Aprire Esplora File sul Desktop 1.
2. Creare Desktop 2 e aprire PaceAI.
3. Tornare a Desktop 1 e verificare che Esplora File sia ancora presente.
4. Passare più volte tra i desktop e verificare che le finestre non si mescolino.
5. Minimizzare e ripristinare una finestra in ciascun desktop.
6. Verificare che il pulsante per creare un quinto desktop sia disabilitato.
7. Rinominare un desktop con doppio clic e dal menu contestuale.
8. Chiudere un desktop e verificare che le finestre passino al desktop adiacente.
9. Spostare una finestra da un desktop all'altro dal menu del titolo.
10. Aprire il selettore con il pulsante taskbar; provare anche Alt+Tab, Alt+Maiusc+Tab, Alt+F4 e le scorciatoie Ctrl+Alt, tenendo conto delle combinazioni riservate dal sistema host.
11. Ricaricare la pagina e verificare il ripristino di desktop, finestre e layout; verificare separatamente che lo stato interno non salvato delle app non sia dato per persistente.

Questa modifica è implementata nel codice; i test runtime non sono stati eseguiti.
