# RCTRACK: istruzioni per Claude

Sito gratuito https://rc-track.com: piste RC off-road in Italia e calendario delle gare 1:8, con la Pagina Facebook RC Track. Lo gestisce Cristian. Scrivi sempre in italiano, in modo semplice.

Questo repository è pubblico: non scrivere mai password, codici, chiavi o dati privati, nemmeno nei messaggi dei commit.

## Dove sta tutto

- `dati/piste.json`: le piste
- `dati/gare.json`: le gare
- `statici/`: foto, loghi, caratteri, stile e immagini dei post (`statici/social/`)
- `src/` e `build.mjs`: generano le pagine
- `social/testi.md`: calendario e testi dei post, da leggere prima di lavorare sulla Pagina
- `social/immagine.py`: crea le immagini dei post, istruzioni all'inizio del file

## Come lavorare

1. Prima di ogni modifica: `git pull`. Altre attività possono aver cambiato i file.
2. Modifica i dati, poi prova con `node build.mjs dist`. Deve finire senza errori e mostrare il numero giusto di piste e gare.
3. Commit in italiano, breve e chiaro. Il push su `main` pubblica il sito da solo.
4. Controlla che l'azione "Pubblica il sito" su GitHub sia finita bene prima di dire che è online.

Non modificare `dist/`: si rigenera ogni volta.

## Gare

- Solo gare off-road in scala 1:8, dal 1° gennaio 2027 in poi.
- Campi: `d` data (AAAA-MM-GG), `n` nome, `p` pista, `r` regione, `u` link.
- `p` deve essere identico al campo `gare` della pista in `piste.json`, altrimenti la gara non si collega alla scheda. Se la pista non è ancora nota: `Pista da definire`.
- Gara di più giorni: `d` è l'ultimo giorno e il nome finisce con le date, per esempio `Nome gara (23-24 gennaio)`.
- Se il nome non è noto, lascialo vuoto: il sito scrive "Gara in calendario".
- `u` è la pagina Facebook della gara o della pista.
- Quando cambi le gare, aggiorna anche la data in `aggiornato`.
- Non inventare date, nomi od orari: se un dato non è confermato, chiedi a Cristian.

## Piste

- Tutte seguono lo stesso standard, con le stesse voci nella scheda.
- Foto: `statici/foto/NOME.jpg`, 860x474.
- Logo: `statici/loghi/NOME.png`, 480x270, centrato e con un margine attorno.
- `NOME` va nel campo `foto`. Se il logo manca: `"logo": false`. Se c'è il logo ma non la foto: `"logo": "NOME"`.
- Le foto e i loghi caricati da Cristian si pubblicano subito, senza chiedere altre autorizzazioni.
- Da non inserire: Elymania, Team Off Road Verona, Cavinato e SRB Offroad.

## Contenuti e link

- Mai citare o linkare altri siti di piste e calendari gare.
- Niente moduli per inserire piste o gare. Il contatto è sempre rctrack.italia@gmail.com.
- Il contatore delle visite non deve essere visibile al pubblico.
- Ogni pagina deve leggersi bene su telefono e PC ed essere curata per i motori di ricerca.

## Facebook ed email

- Nessun post e nessuna email senza l'ok di Cristian. Ogni post si presenta il giorno prima.
- Niente post la domenica, salvo i risultati delle gare di quel giorno.
- Le immagini dei post si creano con `social/immagine.py`: mai la locandina dell'organizzatore.
- Non aprire Facebook con un browser automatico: chiedi a Cristian gli screenshot.
