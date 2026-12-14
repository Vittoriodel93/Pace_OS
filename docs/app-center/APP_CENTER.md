# PaceOS App Center

## Stato

Questa è una specifica architetturale, non un negozio già operativo. La demo React/Web contiene soltanto una schermata di catalogo dimostrativa; non installa software sul computer. Anche il catalogo NAS nella demo salva soltanto preferenze locali del browser.

## Obiettivo

Un unico App Center per Desktop, Web e NAS, con interfaccia coerente e operazioni eseguite esclusivamente da servizi autorizzati sul dispositivo o sul server.

## Componenti

1. **Catalogo** — metadati firmati dei pacchetti: ID stabile, nome, descrizione, versione, editore, categoria, icone, architetture, canali, licenza, dipendenze, dimensione e URL degli artefatti.
2. **Repository** — sorgenti configurabili e verificabili. Ogni sorgente dichiara formato, chiave di firma, policy di fiducia e supporto architetture.
3. **Resolver** — controlla dipendenze, conflitti, spazio disponibile, compatibilità della distribuzione e versione prima di proporre l'installazione.
4. **Package service** — adapter nativi per i formati supportati dalla distribuzione. L'interfaccia non esegue shell command e non riceve privilegi root.
5. **Permission broker** — mostra le modifiche richieste e richiede conferma esplicita per installazione, rimozione, accesso a file, rete, dispositivi o servizi.
6. **Updater** — controlla aggiornamenti, verifica firme e integrità, supporta canali stabile/beta e registra l'esito.
7. **Audit e rollback** — registra operazioni, versioni e risultati; il rollback è esposto solo quando il package manager e il pacchetto lo supportano davvero.
8. **API comune** — il client Desktop, il pannello Web e l'interfaccia NAS usano gli stessi contratti autenticati; il browser non accede direttamente a D-Bus, package manager o socket privilegiati.

## Modello minimo del pacchetto

- `id`: identificatore univoco e stabile.
- `name`, `summary`, `description`: metadati localizzabili.
- `publisher`: editore verificato.
- `version`: versione semantica o versione nativa dichiarata.
- `license`: identificatore SPDX quando disponibile.
- `architectures`: architetture supportate.
- `source`: repository e formato del pacchetto.
- `artifact`: riferimento all'artefatto, digest e firma.
- `permissions`: capacità richieste, non testo libero non verificato.
- `dependencies`, `conflicts`: vincoli risolti prima dell'installazione.
- `channel`: stable, beta o testing.

## Flusso di installazione previsto

1. L'utente cerca un'app nel catalogo.
2. Il client mostra editore, licenza, versione, sorgente e permessi.
3. Il servizio verifica firma, digest, architettura, dipendenze e compatibilità.
4. Il permission broker presenta il riepilogo delle modifiche.
5. Dopo conferma, il package service esegue l'operazione con privilegi minimi e policy di sistema.
6. Il servizio restituisce uno stato verificabile: queued, downloading, verifying, installing, installed oppure failed.
7. Il client mostra log sintetici e mantiene l'identificativo dell'operazione per controllarne l'esito.

## Sicurezza

- Nessun pacchetto eseguito se firma o digest non corrispondono.
- Nessuna installazione silenziosa o elevazione privilegi implicita.
- Nessun comando arbitrario inviato dal frontend.
- Repository e publisher sono identificati e configurabili dall'amministratore.
- Le operazioni Web/NAS richiedono autenticazione, autorizzazione e protezione CSRF dove applicabile.
- I pacchetti non supportati dalla base Linux selezionata vengono dichiarati incompatibili, non mostrati come installabili.
- Compatibilità Windows tramite Wine/Proton resta un percorso separato: non equivale a installazione nativa e richiede una matrice di test per applicazione.

## Integrazione Desktop / Web / NAS

Il catalogo e i contratti sono condivisi. Le azioni privilegiate passano sempre dal servizio nativo autenticato. L'interfaccia Web può consultare il catalogo e richiedere operazioni autorizzate, ma non può amministrare direttamente il package manager.

## Criteri di completamento

- [ ] Schema catalogo versionato e validato.
- [ ] Repository di prova con metadati firmati.
- [ ] API autenticata per ricerca, dettagli e stato operazioni.
- [ ] Adapter package manager della distribuzione scelta.
- [ ] Permission broker e audit.
- [ ] Installazione, aggiornamento e rimozione testati in VM usa-e-getta.
- [ ] Test di firma errata, pacchetto incompatibile, dipendenza mancante e interruzione.
- [ ] UI integrata nella shell Kimi senza sostituire o riscrivere il lavoro esistente.
- [ ] Client Web/NAS collegato agli stessi servizi.
- [ ] Documentazione utente e policy repository.

## Stato della demo

La schermata App Center presente nella demo è solo illustrativa. I pulsanti o le etichette di catalogo non devono essere interpretati come installazione reale. Nessun criterio sopra è segnato come completato fino a quando codice, servizio e test non sono disponibili.
