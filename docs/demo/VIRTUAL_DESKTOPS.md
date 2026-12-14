# Desktop virtuali — demo PaceOS

## Funzionalità implementate nel codice
- La sessione demo parte con un desktop virtuale.
- È possibile creare fino a quattro desktop dalla barra delle applicazioni.
- Ogni finestra viene associata al desktop attivo al momento dell'apertura.
- Il passaggio tra desktop nasconde le finestre degli altri desktop senza chiuderle.
- Tornando a un desktop, le sue finestre mantengono posizione, dimensioni, stato minimizzato/massimizzato e contenuto React finché la sessione resta attiva.
- Gli indicatori delle applicazioni nella taskbar considerano solo le finestre del desktop selezionato.

## Limiti attuali
- I desktop sono ambienti virtuali all'interno della stessa pagina web, non sessioni Linux separate.
- File e icone del desktop restano condivisi tra i desktop perché usano lo stesso file system simulato della demo.
- La lista dei desktop e le finestre non viene ancora salvata in localStorage: un ricaricamento della pagina riparte da un solo desktop.
- Le finestre inattive/minimizzate restano montate ma nascoste, così lo stato locale delle app non viene perso durante i cambi desktop.
- Non è ancora disponibile la rinomina o l'eliminazione dei desktop.
- Il limite corrente è quattro desktop.

## Verifiche da eseguire nel browser
1. Aprire Esplora File sul Desktop 1.
2. Creare Desktop 2 e aprire PaceAI.
3. Tornare a Desktop 1 e verificare che Esplora File sia ancora presente.
4. Passare più volte tra i desktop e verificare che le finestre non si mescolino.
5. Minimizzare e ripristinare una finestra in ciascun desktop.
6. Verificare che il pulsante per creare un quinto desktop sia disabilitato.

Questa modifica è implementata nel codice; i test runtime non sono stati eseguiti.
