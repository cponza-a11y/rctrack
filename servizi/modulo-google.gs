// RCTRACK: riceve il modulo "Inserisci la tua pista" e lo manda per email con logo e foto allegati.
// Manda anche il link del modulo a chi lo chiede dal sito lasciando la propria email.
// Va incollato in script.google.com con l'account rctrack.italia@gmail.com. Non pubblica niente sul sito.
var DEST = 'rctrack.italia@gmail.com', MAX_GIORNO = 60, MAX_FILE = 8 * 1024 * 1024;
var MODULI = {
  pista: { ogg: 'Il modulo per aggiungere la tua pista', url: 'https://rc-track.com/inserisci-pista' },
  gara: { ogg: 'Il modulo per aggiungere le tue gare', url: 'https://rc-track.com/inserisci-gara' }
};

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.web) return esito(true); // campo trappola: lo compilano solo i robot
    if (d.richiesta) return esito(mandaModulo(d.richiesta, d.email));
    var ogg = String(d.oggetto || '').replace(/[\r\n]+/g, ' ').slice(0, 150), testo = String(d.testo || '').slice(0, 8000);
    if (!/^(Nuova pista|Aggiornamento pista): ./.test(ogg) || !testo) return esito(false);
    var lock = LockService.getScriptLock(); lock.waitLock(20000);
    var c = CacheService.getScriptCache(), k = 'n' + new Date().toISOString().slice(0, 10), n = Number(c.get(k) || 0);
    if (n >= MAX_GIORNO) return esito(false);
    c.put(k, String(n + 1), 21600); lock.releaseLock();
    var file = [];
    ['logo', 'foto'].forEach(function (t) {
      var f = d[t]; if (!f) return;
      if (!/^image\/(png|jpeg)$/.test(f.tipo) || String(f.dati).length > MAX_FILE * 1.4) throw new Error('file');
      file.push(Utilities.newBlob(Utilities.base64Decode(f.dati), f.tipo, t + (f.tipo === 'image/png' ? '.png' : '.jpg')));
    });
    MailApp.sendEmail({ to: DEST, subject: ogg, body: testo, attachments: file, name: 'Modulo RCTRACK' });
    return esito(true);
  } catch (x) { return esito(false); }
}
// Testo fisso, massimo 2 mail ogni 6 ore allo stesso indirizzo; 30 mail al giorno restano sempre libere per i moduli compilati.
function mandaModulo(tipo, email) {
  var m = MODULI.hasOwnProperty(tipo) ? MODULI[tipo] : null, a = String(email || '').trim().toLowerCase();
  if (!m || a.length > 120 || !/^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(a)) return false;
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var c = CacheService.getScriptCache(), k = 'r' + a, n = Number(c.get(k) || 0);
    if (n >= 2 || MailApp.getRemainingDailyQuota() <= 30) return false;
    c.put(k, String(n + 1), 21600);
  } finally { lock.releaseLock(); }
  MailApp.sendEmail({ to: a, subject: 'RCTRACK: ' + m.ogg.charAt(0).toLowerCase() + m.ogg.slice(1), name: 'RCTRACK',
    body: 'Ciao,\n\ngrazie per averci contattato. Ecco il modulo che hai chiesto su rc-track.com:\n' + m.url +
      '\n\nInserimento gratuito: controlliamo i dati e li pubblichiamo sul sito.\nSe ti va, condividi RCTRACK con altri appassionati: ci aiuti a far crescere il movimento.' +
      '\n\nSe non hai chiesto tu questo modulo, ignora pure questa mail.\n\nRCTRACK\nhttps://rc-track.com' });
  return true;
}
function esito(ok) { return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON); }
