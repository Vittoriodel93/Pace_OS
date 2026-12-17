# Impostazioni PaceOS — demo browser

## Funzioni disponibili

Le pagine seguenti sono interattive nel prototipo React e salvano le preferenze nel localStorage del browser con la chiave `paceos-settings-demo-v1`:

- Notifiche: mostra notifiche e modalità Non disturbare (preferenze demo).
- Account: nome visualizzato di un profilo locale dimostrativo.
- Privacy e sicurezza: preferenze illustrative per posizione, diagnostica e suggerimenti personalizzati.
- Accessibilità: contrasto elevato, riduzione animazioni e testo più grande; gli stili vengono applicati al pannello Impostazioni.
- App: elenco delle applicazioni già incluse nella demo.
- Aggiornamenti: controllo simulato che dichiara esplicitamente di non contattare un server.

Le pagine già presenti per schermo, audio, lingua, data/ora, archiviazione, rete, Bluetooth e alimentazione mantengono le indicazioni sui limiti del browser.

## Limiti

Queste preferenze non creano utenti Linux, non cambiano permessi del sistema, non modificano radio Wi-Fi/Bluetooth, volume hardware, luminosità fisica, servizi o pacchetti installati. Il controllo aggiornamenti non scarica nulla. I servizi nativi Pace System e Pace Core non sono ancora collegati alla UI.

## Verifiche richieste

- [ ] Aprire ciascuna pagina su browser desktop e mobile.
- [ ] Cambiare le preferenze e ricaricare la demo per verificare la persistenza.
- [ ] Verificare contrasto, testo ingrandito e riduzione animazioni.
- [ ] Verificare il ripristino della demo e la rimozione della chiave locale.
- [ ] Eseguire build TypeScript/Vite e controlli lint quando autorizzati.

Nessun test runtime o build è dichiarato superato da questo aggiornamento.
