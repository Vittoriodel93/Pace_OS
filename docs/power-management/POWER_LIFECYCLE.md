# Ciclo di alimentazione PaceOS

## Stato attuale della demo React

La shell React nel percorso `App/` ora modella quattro stati:
- `running`: desktop disponibile.
- `sleeping`: schermata di sospensione; la ripresa conserva le finestre della sessione.
- `restarting`: schermata di riavvio; dopo la transizione la demo torna alla schermata di blocco e azzera le finestre aperte.
- `off`: schermata di spegnimento; l'utente può riaccendere la demo e rientra dalla schermata di blocco.

Le azioni sono raggiungibili dal menu Start. Riavvio e spegnimento richiedono conferma. Le preferenze e il filesystem dimostrativo continuano a essere salvati nel localStorage già previsto dal prototipo.

## Limite fondamentale del browser

Una pagina Web non può sospendere, riavviare o spegnere il computer host. Le azioni sopra cambiano soltanto lo stato dell'interfaccia e della sessione dimostrativa. Non devono essere presentate come operazioni hardware reali.

## Implementazione nativa prevista

Nella sessione PaceOS installata, il frontend dovrà inviare richieste al daemon locale autenticato. Il daemon dovrà:
1. validare l'azione richiesta e il contesto della sessione;
2. controllare sessioni utente, operazioni bloccanti e richieste di conferma;
3. applicare le policy tramite systemd-logind e PolicyKit, senza esporre comandi privilegiati al frontend;
4. restituire stati e motivazioni verificabili;
5. registrare gli esiti e gestire errori o permessi negati.

Il browser remoto/NAS non deve poter spegnere il dispositivo senza autenticazione forte, autorizzazione esplicita e protezione contro richieste CSRF.

## Verifiche ancora necessarie

- [ ] Verifica manuale delle transizioni della demo in browser desktop e mobile.
- [ ] Test di ripresa dopo sospensione simulata.
- [ ] Test di riavvio e spegnimento simulati con finestre aperte.
- [ ] Implementazione del daemon nativo e policy di autorizzazione.
- [ ] Test in VM per sospensione, riavvio e arresto reali.
- [ ] Test di sessioni multiple, permessi negati e operazioni non interrompibili.

Nessun test runtime o test hardware è dichiarato superato da questa documentazione.
