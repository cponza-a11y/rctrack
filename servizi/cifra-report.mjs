// Cifra un report settimanale per l'area riservata, con la sola chiave pubblica: node servizi/cifra-report.mjs /percorso/report.json
// Il report in chiaro NON va mai messo nel repository, che è pubblico. Scrive statici/riservata/AAAA-MM-GG.json (la data è "al") e aggiorna l'indice.
// Contatti delle piste in attesa (non ancora sul sito): node servizi/cifra-report.mjs /percorso/contatti-attesa.json contatti. Scrive statici/riservata/contatti.json.
import fs from 'node:fs';const C=crypto.subtle,te=new TextEncoder,b=x=>Buffer.from(x).toString('base64'),R='statici/riservata/';
const w=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),k=JSON.parse(fs.readFileSync(R+'chiave.json','utf8'));
const CON=process.argv[3]==='contatti';
if(CON){if(!Array.isArray(w.attesa)||w.attesa.some(x=>!x.nome))throw Error('contatti non validi')}else{for(const c of['dal','al','totPiste','totGare','piste','gare','decidere','scritto','prossime','senza'])if(w[c]===undefined)throw Error('manca il campo '+c);
// "k" è la chiave stabile di ogni voce da decidere: se Cristian l'ha già spuntata, la stessa chiave la tiene nascosta anche nei report dopo.
if(w.decidere.some(x=>!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(x.k||'')))throw Error('ogni voce di "decidere" deve avere anche "k", chiave stabile "pista/argomento" in minuscolo con trattini, uguale ogni settimana per la stessa richiesta, es. "ufo-arena/dati-mancanti"');
if(!/^\d{4}-\d\d-\d\d$/.test(w.al))throw Error('data "al" non valida')}
const E=await C.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']),P=await C.importKey('spki',Buffer.from(k.pub,'base64'),{name:'ECDH',namedCurve:'P-256'},false,[]);
const sale=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),s=await C.deriveBits({name:'ECDH',public:P},E.privateKey,256);
const K=await C.deriveKey({name:'HKDF',hash:'SHA-256',salt:sale,info:te.encode('rctrack-report')},await C.importKey('raw',s,'HKDF',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt']);
fs.writeFileSync(R+(CON?'contatti':w.al)+'.json',JSON.stringify({eph:b(await C.exportKey('spki',E.publicKey)),sale:b(sale),iv:b(iv),dati:b(await C.encrypt({name:'AES-GCM',iv},K,te.encode(JSON.stringify(w))))}));
if(!CON){const I=fs.existsSync(R+'indice.json')?JSON.parse(fs.readFileSync(R+'indice.json','utf8')):[];fs.writeFileSync(R+'indice.json',JSON.stringify([...new Set([...I,w.al])].sort()))}
console.log('Cifrato',CON?'contatti':w.al);
