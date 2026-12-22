# Installazione PaceOS

## Stato attuale

PaceOS **non dispone ancora di una ISO installabile né di un installer completo**. Nel repository è presente una schermata nativa di prima configurazione (`FirstRunWizard.qml`), ma è un OOBE post-installazione: non partiziona dischi, non installa il sistema e non configura il bootloader.

La demo web React/Kimi è indipendente e non viene modificata dalla pipeline di installazione.

## Esperienza prevista

La distribuzione finale sarà una ISO avviabile con modalità Live e installazione guidata. Il percorso semplice dovrà accompagnare l'utente, con schermate in stile Windows, attraverso lingua, tastiera, rete, tipo di installazione, scelta del disco, partizioni, eventuale cifratura, fuso orario, account, riepilogo, avanzamento e riavvio.

Prima di qualsiasi scrittura l'installer dovrà mostrare il disco esatto e tutte le modifiche previste. Formattazione, ridimensionamento e cancellazione richiedono una conferma esplicita. Le prove saranno eseguite su dischi virtuali e macchine virtuali.

## Architettura e decisioni

La specifica completa è in [INSTALLER_ARCHITECTURE.md](INSTALLER_ARCHITECTURE.md). Calamares è il candidato iniziale per il backend di installazione, da confermare dopo la scelta della distribuzione Linux. Il frontend PaceOS potrà essere personalizzato in Qt/QML; non verrà riscritto da zero il motore di partizionamento.

La scelta della base Linux e del sistema di build ISO resta aperta. Si valuteranno gli strumenti nativi della distribuzione (ad esempio live-build, archiso o mkosi), senza mescolare pipeline incompatibili.

## Checklist di rilascio

- [ ] Base Linux e modello aggiornamenti scelti e documentati.
- [ ] ISO Live avviabile in VM.
- [ ] Installer guidato e backend privilegiato implementati.
- [ ] Rilevamento dischi read-only e piano operazioni verificabile.
- [ ] Installazione su disco virtuale vuoto testata.
- [ ] Installazione con partizioni esistenti e dual boot testata per configurazioni supportate.
- [ ] Cifratura, bootloader e recovery testati.
- [ ] Account e primo avvio OOBE collegati al provisioning reale.
- [ ] Aggiornamento, rollback/recovery e checksum verificati.
- [ ] Prova su hardware reale dopo i test in VM e con backup disponibile.

## Verifica di una futura release

Per ogni ISO pubblicata:
1. verificare firma e checksum;
2. avviare la modalità Live in VM;
3. testare rete, grafica, audio e input;
4. completare l'installazione su disco virtuale;
5. verificare boot, account, aggiornamenti e recovery;
6. ripetere su hardware rappresentativo prima di dichiarare la release pronta.
