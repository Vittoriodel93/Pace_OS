# Packaging e distribuzione

La ISO verrà preparata dopo il completamento e la validazione della demo Desktop e NAS.

Output pianificati:
- immagine Live avviabile da USB;
- installer per installazione su disco;
- profilo Desktop;
- profilo NAS headless;
- checksum e firma delle release.

La scelta dello strumento (mkosi, archiso o strumenti coerenti con AnduinOS 1.4) dipende dalla base finale approvata. Non generare o distribuire immagini prima dei test di boot, storage, rete, aggiornamento e recovery. I test di installazione devono usare VM o dischi di prova.
