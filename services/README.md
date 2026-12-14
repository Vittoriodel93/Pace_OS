# Servizi PaceOS

I servizi saranno processi separati dalla UI e useranno API documentate con privilegi minimi.

Aree previste:
- `paced`: configurazioni di sistema, dispositivi, operazioni autorizzate e audit.
- `pace-nas-api`: API HTTPS del pannello NAS, autenticazione e autorizzazioni.
- `pace-storage`: inventario e operazioni storage protette.
- `pace-share`: gestione SMB/NFS/WebDAV.
- `pace-backup`: pianificazione, verifica e ripristino backup.
- `pace-apps`: catalogo e orchestrazione container OCI.

Nessun servizio deve accettare comandi shell arbitrari dal browser. Le operazioni privilegiate richiedono validazione, policy, log e conferma esplicita. Stato attuale: documentazione e progettazione; servizi non ancora implementati.


## Piani di implementazione
- [Desktop nativo](../docs/desktop/IMPLEMENTATION_PLAN.md)
- [NAS e API Web](../docs/nas/IMPLEMENTATION_PLAN.md)
- [Interoperabilità FygoOS](../docs/compatibility/FYGO_COMPATIBILITY.md)
- [Compatibilità applicazioni Windows](../docs/compatibility/WINDOWS_APPS.md)
