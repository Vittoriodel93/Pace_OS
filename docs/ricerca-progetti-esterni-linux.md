# Ricerca progetti esterni per PaceOS

Data: 9 dicembre 2026

## Direzione aggiornata

PaceOS è un sistema basato su Linux. Non assumiamo più AnduinOS 1.4 come base obbligatoria. La distribuzione/base Linux e il desktop PaceOS sono livelli distinti: il desktop Kimi resta il riferimento iniziale per l'interfaccia e va integrato nel progetto senza sostituirlo con una UI esterna.

## Repository analizzati

### kaansenol5/VibeOS
- URL: https://github.com/kaansenol5/VibeOS
- Licenza dichiarata: MIT; le dipendenze hanno licenze separate.
- OS hobby scritto da zero per ARM64/aarch64, avviabile su QEMU e Raspberry Pi Zero 2W.
- Idee da studiare: desktop a finestre, dock/menu bar, file manager, terminale, monitor di sistema, browser, editor, multitasking, configurazione di avvio e log di sviluppo.
- Non importare kernel/driver: architettura ARM64 bare-metal non è la nostra base Linux desktop x86_64.
- Attenzione: il README dichiara che alcune funzioni non sono testate; networking/audio su Pi sono incompleti.

### caffeinum/vibeOS
- URL: https://github.com/caffeinum/vibeOS
- Licenza dichiarata: MIT; progetto sperimentale.
- Desktop Linux in browser tramite VM i686/WebAssembly, con menu, dock, finestre e agente che può operare sulla VM e creare app.
- Idee da studiare: integrazione di agenti AI con strumenti espliciti, creazione assistita di applicazioni, desktop di test nel browser.
- Non usare come shell nativa PaceOS: il suo ambiente è una VM browser e il progetto segnala limiti di isolamento/accesso alla rete. Valutare attentamente i confini di sicurezza prima di riutilizzare qualsiasi componente.

### Anmo07/VibeOS
- URL: https://github.com/Anmo07/VibeOS
- Linux-based custom OS build system con script Python/shell, kickstart e repack ISO.
- Idee da studiare: automazione riproducibile della distribuzione, configurazioni e packaging.
- Non importare lo script di build senza verificare distribuzione target, dipendenze, licenza e impatto sul nostro processo.

### SoundsguyZA/vibeOS
- URL: https://github.com/SoundsguyZA/vibeOS
- Simulatore desktop HTML/CSS/JavaScript nel browser, con finestre ridimensionabili, Start menu, menu contestuali, selezione desktop e app generate da AI.
- Idee da studiare: interazioni desktop familiari, menu contestuale Windows-like, gestione finestre e prototipazione.
- Non è un sistema operativo Linux né un desktop nativo. Il codice generato da AI deve essere isolato e non eseguito con privilegi del sistema.

### asomervell/grokos
- URL: https://github.com/asomervell/grokos
- Licenza dichiarata: Apache-2.0; dichiara di essere basato su DimitriFourny/vibeOS (MIT) e include ulteriori dipendenze con licenze proprie.
- OS Rust sperimentale con kernel/desktop e runtime QEMU, distribuito attualmente come app macOS.
- Idee da studiare: separazione kernel/servizi/desktop, memoria e filesystem essenziali, documentazione delle dipendenze.
- Non è una base da importare in PaceOS: il runtime e l'hardware virtuale sono orientati al progetto macOS/ARM64.

### kaansenol5/tlse
- URL: https://github.com/kaansenol5/tlse
- È una libreria C per protocolli TLS/DTLS, NON un sistema operativo e NON il repository VibeOS.
- Non integrarla automaticamente: Linux dispone già di librerie TLS consolidate. Qualsiasi scelta di rete deve passare da revisione di sicurezza, manutenzione, compatibilità e necessità concreta.

## Cosa portare nel progetto PaceOS

1. **Desktop e usabilità:** mantenere il desktop Kimi come base; verificare e implementare menu contestuale desktop/file manager in stile Windows (Nuova cartella, Nuovo file, Aggiorna/F5), finestre trascinabili, ridimensionabili, minimizzabili e massimizzabili.
2. **PaceAI:** studiare il modello agentico di vibeOS per offrire azioni AI esplicite e controllate (aprire app, cercare file, generare piccoli strumenti), con permessi, conferma per azioni distruttive e log delle operazioni.
3. **App di sistema:** prendere come lista di riferimento file manager, terminale, editor, visualizzatore immagini, monitor di sistema, impostazioni e browser. Riutilizzare prima le app già presenti nel progetto Kimi.
4. **Prestazioni:** misurare avvio, RAM a riposo, tempi di apertura finestre e consumo CPU prima di introdurre servizi aggiuntivi. Evitare demoni e dipendenze non indispensabili.
5. **Distribuzione Linux:** dopo aver ricevuto il progetto completo, identificare la distribuzione effettiva, il sistema di pacchetti e il metodo di installazione; solo allora scegliere strumenti per ISO, aggiornamenti e recovery.
6. **Sicurezza e licenze:** prima di copiare codice, controllare LICENSE, NOTICE, dipendenze, provenienza e compatibilità. Conservare attribuzioni e licenze richieste. Non copiare asset o codice senza licenza chiara.
7. **Demo web:** mantenere la demo browser distinta dal desktop Linux reale; riutilizzare la UI Kimi per la Prova Live, senza fingere che una simulazione web sia un sistema operativo avviabile.

## Decisioni operative

- Nessun repository esterno viene copiato integralmente.
- Nessun codice kernel/driver ARM64 viene importato nella base Linux desktop.
- Nessuna libreria TLS viene aggiunta senza una necessità verificata.
- Il progetto Kimi completo (ZIP) è necessario prima di decidere quali componenti duplicati sostituire o integrare.
- L'importazione resta su un ramo separato; non modificare il ramo principale o la demo pubblica finché il confronto e la verifica non sono conclusi.
- Non avviare build, compilazioni o GitHub Actions senza autorizzazione esplicita.


### openKylin — Gitee organization
- URL: https://gitee.com/organizations/openkylin/projects
- L'organizzazione pubblica mostra un ecosistema ampio di repository, con componenti Qt/QML, UKUI, pannelli desktop, strumenti di sistema, kernel e progetti di compatibilità.
- Idee da studiare: struttura modulare dell'ambiente desktop, pannello UKUI, integrazione delle impostazioni, framework Qt e gestione dei pacchetti.
- Non importare intere distribuzioni o componenti senza revisione di licenza, dipendenze, manutenzione e compatibilità con la base Linux scelta.

### LiberNT
- URL: https://github.com/LiberNT/LiberNT
- Progetto pubblico che si descrive come sistema operativo compatibile con Windows; il repository contiene aree distinte per bootloader, kernel NT, HAL, driver, DLL, sottosistemi e SDK. La pagina del repository indica GPL-3.0 e ulteriori licenze.
- Idee da studiare: separazione kernel/HAL/driver/sottosistemi e approccio alla compatibilità delle API Windows.
- Non è una distribuzione Linux né un livello che si possa aggiungere direttamente a PaceOS. Non sostituisce Wine/Proton e non va fuso con il kernel Linux. Qualsiasi codice riutilizzato richiede analisi puntuale di licenza, dipendenze e architettura.

## Direzione di utilizzo dei riferimenti aggiunti
- Kimi resta la base dell'interfaccia demo React.
- openKylin/UKUI è un riferimento per organizzazione e componenti desktop Linux.
- LiberNT è un riferimento di studio per l'architettura NT e la compatibilità Windows, non una base tecnica da incorporare.
- FygoOS è il riferimento per funzioni NAS e per lo sviluppo di app tramite il suo processo ufficiale; l'interoperabilità deve rispettare API, formato e licenze documentati.
- Nessun repository esterno viene copiato integralmente o importato senza audit.
