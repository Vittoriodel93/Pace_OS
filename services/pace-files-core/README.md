# pace-files-core

Libreria Rust interna per il futuro servizio nativo PaceOS Files1.

## Responsabilità v0.1

- validazione iniziale degli URI GIO supportati (file, smb, nfs, dav, davs);
- rifiuto di credenziali incorporate negli URI;
- validazione di nomi come singoli componenti, non percorsi;
- limiti espliciti alla dimensione delle pagine;
- tipi ed errori riutilizzabili dall'adapter di piattaforma.

## Confini

Questa libreria non apre file, non monta volumi, non accede al bus D-Bus e non esegue operazioni privilegiate. La validazione non sostituisce i controlli GIO, i permessi POSIX/ACL o la verifica della risorsa al momento dell'operazione. Le credenziali delle condivisioni devono essere gestite dal sistema di autenticazione/mount, mai nell'URI.

Il futuro daemon dovrà girare come utente della sessione. L'integrazione D-Bus e filesystem sarà aggiunta in un adapter separato, dopo aver definito e verificato le dipendenze di distribuzione.

## Verifica

Sono inclusi test unitari per URI, credenziali, nomi Unicode e limiti di paginazione. Non sono stati eseguiti in questo commit.
