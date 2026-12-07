# PaceOS Web Demo 0.1

Demo browser statica per esplorare il linguaggio visivo e i flussi Desktop/NAS di PaceOS.

## Avvio
Aprire `index.html` in un browser moderno oppure pubblicare la cartella `demo/` su un hosting statico. Non richiede Node, database o servizi esterni.

## Funzioni interattive
- Passaggio tra modalità Desktop e NAS.
- Menu Start, ricerca applicazioni, finestre trascinabili, minimizza/massimizza/chiudi.
- Esplora file dimostrativo: crea cartelle/file virtuali, selezione multipla, menu contestuale, F5 e Ctrl+A.
- Impostazioni con categorie e controlli dimostrativi.
- Dashboard NAS con metriche e accessi rapidi dimostrativi.
- App Center dimostrativo.

## Limiti espliciti
Questa è una simulazione front-end. Non modifica file reali, non installa pacchetti, non gestisce dischi/RAID, utenti, Docker o condivisioni e non esegue sospensione/riavvio/spegnimento del dispositivo. I dati NAS sono statici e dimostrativi. Non inserire credenziali o dati reali.

La futura versione desktop nativa dovrà collegare le azioni ai servizi Linux autorizzati. Il pannello NAS dovrà avere backend HTTPS, autenticazione, autorizzazioni e audit prima di gestire hardware o dati.
