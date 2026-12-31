# RCTRACK

Sito rc-track.com: piste RC off-road in Italia e calendario delle gare 1:8.

- `dati/piste.json` e `dati/gare.json`: i dati del sito
- Gare senza una data: in `gare.json` vanno nell'elenco `senzaData` (senza il campo `d`). Escono in fondo al calendario come "Data da definire"
- `statici/`: foto, loghi, caratteri e stile
- `build.mjs` e `src/`: generano le pagine con `node build.mjs dist`

Standard per ogni pista: foto `statici/foto/NOME.jpg` 860x474, logo `statici/loghi/NOME.png` 480x270 con il logo centrato e un margine attorno, stesso NOME nel campo `foto` di `piste.json`. Se il logo manca, `"logo": false`. Se manca la foto ma c'è il logo, `"logo": "NOME"`.

Indirizzo (campo `dove`): `Via, CAP Città (PR)`. Nella scheda esce su due righe: la via, poi CAP, città e provincia.

Scheda uguale per tutte le piste, senza eccezioni: orari, referente, email, servizi, affiliazione. Se un dato manca il campo resta vuoto: niente frasi al suo posto e niente sezioni in più. Unica eccezione, decisa da Cristian: Off Park Pistoia ha il campo `note` (riservato agli elettrici).

A ogni modifica dei dati il sito si rigenera e va online da solo.

Contatti: rctrack.italia@gmail.com
