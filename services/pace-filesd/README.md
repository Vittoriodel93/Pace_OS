# Pace Files daemon (prima implementazione)

Questo componente avvia un servizio D-Bus di sessione, senza privilegi root, con nome `org.paceos.Files1` e percorso `/org/paceos/Files1`.

## Implementato nel primo incremento

- proprietà `ApiVersion` e `ServiceReady`;
- `ListDirectory` con paginazione a token numerico e limite massimo di 500 elementi;
- `GetItemInfo` per metadati;
- accesso tramite GIO/GFile e permessi dell'utente che avvia il processo;
- enumerazione e query metadati eseguite su thread di lavoro per non bloccare il loop D-Bus;
- rifiuto degli schemi URI non previsti e delle credenziali incorporate;
- query senza seguire link simbolici.

## Non ancora implementato

Creazione, rinomina, copia, spostamento, cestino, job, cancellazione e segnali di monitoraggio directory. I metodi non ancora disponibili restituiscono un errore tipizzato. L'implementazione non è ancora collegata alla shell Qt/QML e non è stata compilata o testata.

## Dipendenze e build manuale (non eseguita)

Richiede compilatore C++17, CMake 3.20 o superiore, pkg-config e GIO 2.x:

```sh
cmake -S services/pace-filesd -B build/pace-filesd -DCMAKE_BUILD_TYPE=Release
cmake --build build/pace-filesd
```

Per l'esecuzione manuale in una sessione grafica:

```sh
./build/pace-filesd/pace-filesd
```

Il file di attivazione D-Bus installato dichiara `/usr/bin/pace-filesd`; i pacchetti della distribuzione dovranno rispettare questo percorso oppure generare la configurazione di attivazione coerente. Non installare né abilitare il servizio come root durante lo sviluppo.
