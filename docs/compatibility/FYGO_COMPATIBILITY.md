# Compatibilità e interoperabilità con FygoOS

## Obiettivo
PaceOS NAS deve poter lavorare nella stessa rete di un Fygo NAS e accedere ai dati e ai servizi esposti con protocolli standard. Non si deve presentare come clone o build compatibile ufficiale di FygoOS.

## Funzioni documentate pubblicamente
Il sito FygoOS descrive supporto x86/ARM, ext4/Btrfs/ZFS, RAID, ACL, condivisioni, Docker, macchine virtuali, backup, snapshot, sincronizzazione, monitoraggio e App Center. La documentazione pubblica descrive accesso via app, IP/dominio/Fygo ID e porte HTTP/HTTPS predefinite 5666/5667. Queste informazioni non costituiscono una specifica API per installare app Fygo su altri sistemi.

## Compatibilità implementabile in PaceOS
- Montare cartelle Fygo condivise via SMB/CIFS, NFS o WebDAV quando il servizio è abilitato e l'utente dispone dei permessi.
- Copiare/sincronizzare file usando protocolli standard.
- Integrare collegamenti web alle interfacce Fygo autorizzate dall'utente.
- Gestire container OCI/Docker con formati standard, indipendentemente dal catalogo proprietario Fygo.
- Documentare test di interoperabilità su rete locale.

## App Center Fygo
Non è stata individuata una specifica pubblica completa del formato catalogo, API di installazione o compatibilità binaria delle app Fygo. La roadmap pubblica menziona una piattaforma sviluppatori e API selezionate come attività pianificate. Perciò:
- non replicare endpoint privati o reverse engineering di autenticazione;
- non copiare APK, binari, immagini o asset proprietari;
- non promettere installazione diretta delle app Fygo;
- valutare un connettore ufficiale solo dopo disponibilità di API/documentazione e condizioni d'uso;
- preferire alternative open source o container OCI con licenze compatibili.

## Matrice di verifica
| Area | Strategia | Stato |
|---|---|---|
| File SMB | client CIFS e test permessi | Da implementare |
| NFS | client NFS e test UID/GID | Da implementare |
| WebDAV | client standard e TLS | Da implementare |
| Fygo App Center | attendere API ufficiali | Non verificato |
| App Fygo proprietarie | verifica individuale e autorizzazione | Non garantito |
| Docker/OCI | compatibilità standard | Da implementare |
| Accesso remoto Fygo Connect | usare solo flussi ufficiali supportati | Non verificato |

## Riferimenti
- https://fygonas.com/
- https://fygonas.com/open-source
- https://help.fygonas.com/
- https://help.fygonas.com/articles/v1/start/install-app
- https://help.fygonas.com/roadmap/map
