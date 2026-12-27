// RCTRACK: riceve il modulo "Inserisci la tua pista" e lo manda per email con logo e foto allegati.
// Va incollato in script.google.com con l'account rctrack.italia@gmail.com. Non pubblica niente sul sito.
var DEST = 'rctrack.italia@gmail.com', MAX_GIORNO = 60, MAX_FILE = 8 * 1024 * 1024;

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.web) return esito(true); // campo trappola: lo compilano solo i robot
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
function esito(ok) { return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON); }
