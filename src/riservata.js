// Area riservata. La password non lascia mai il dispositivo: apre una chiave privata cifrata (riservata/chiave.json),
// che a sua volta decifra i report (riservata/AAAA-MM-GG.json). I report li cifra servizi/cifra-report.mjs con la sola chiave pubblica.
{
const $=i=>document.getElementById(i),C=crypto.subtle,te=new TextEncoder,GIRI=3000000;
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const daPassword=async(p,sale,giri)=>C.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:sale,iterations:giri},await C.importKey('raw',te.encode(p.normalize('NFKC')),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const codice=async pub=>{const h=new Uint8Array(await C.digest('SHA-256',un(pub)));return String((h[0]*65536+h[1]*256+h[2])%1000000).padStart(6,'0')};
const vista=n=>{for(const i of['ar-crea','ar-attesa','ar-entra','ar-report'])$(i).hidden=i!==n},err=(i,t)=>{$(i).textContent=t};
const leggi=async u=>{const r=await fetch(u,{cache:'no-store'});if(r.status===404)return null;if(!r.ok)throw 0;return r.json()};
let priv=null,chiave=null;
async function decifra(x){const e=await C.importKey('spki',un(x.eph),{name:'ECDH',namedCurve:'P-256'},false,[]),s=await C.deriveBits({name:'ECDH',public:e},priv,256),
 k=await C.deriveKey({name:'HKDF',hash:'SHA-256',salt:un(x.sale),info:te.encode('rctrack-report')},await C.importKey('raw',s,'HKDF',false,['deriveKey']),{name:'AES-GCM',length:256},false,['decrypt']);
 return JSON.parse(new TextDecoder().decode(await C.decrypt({name:'AES-GCM',iv:un(x.iv)},k,un(x.dati))))}

$('ar-crea').onsubmit=async e=>{e.preventDefault();const p=$('ar-p1').value,B=e.target.querySelector('button');err('ar-e1','');
 if(p.length<6)return err('ar-e1','Servono almeno 6 caratteri.');
 if(new Set(p.toLowerCase()).size<4||/^(123456|654321|qwert|passwo|rctrack|rc-?track|cristian)/i.test(p))return err('ar-e1','È troppo facile da indovinare: mescola lettere e numeri.');
 if(p!==$('ar-p2').value)return err('ar-e1','Le due password non sono uguali.');
 B.disabled=true;B.textContent='Un momento...';
 try{const K=await C.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']),pub=b64(await C.exportKey('spki',K.publicKey)),sale=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),
   chiusa=b64(await C.encrypt({name:'AES-GCM',iv},await daPassword(p,sale,GIRI),await C.exportKey('pkcs8',K.privateKey))),ch=JSON.stringify({v:1,pub,sale:b64(sale),iv:b64(iv),giri:GIRI,chiusa}),cod=await codice(pub);
  const r=await fetch($('ar').dataset.u,{method:'POST',body:JSON.stringify({oggetto:'Aggiornamento pista: attivazione area riservata',testo:'ATTIVAZIONE AREA RISERVATA\nCodice: '+cod+'\n\nCHIAVE\n'+ch,web:''})});
  if(!(await r.json()).ok)throw 0;$('ar-p1').value=$('ar-p2').value='';$('ar-cod').textContent=cod;vista('ar-attesa')}
 catch{err('ar-e1','Non sono riuscito a completare la creazione. Controlla la connessione e riprova.')}
 B.disabled=false;B.textContent='Crea la password'};

$('ar-entra').onsubmit=async e=>{e.preventDefault();const B=e.target.querySelector('button');err('ar-e2','');B.disabled=true;B.textContent='Apro...';
 try{let d;try{d=await C.decrypt({name:'AES-GCM',iv:un(chiave.iv)},await daPassword($('ar-p').value,un(chiave.sale),chiave.giri),un(chiave.chiusa))}catch{throw'no'}
  priv=await C.importKey('pkcs8',d,{name:'ECDH',namedCurve:'P-256'},false,['deriveBits']);$('ar-p').value='';await apri()}
 catch(x){priv=null;err('ar-e2',x==='no'?'Password sbagliata.':'Non riesco a leggere il report. Riprova tra poco.')}
 B.disabled=false;B.textContent='Entra'};
const pan=n=>{$('ar-rep').hidden=n!==1;$('ar-con').hidden=n!==2;for(const i of[1,2])$('ar-v'+i).setAttribute('aria-pressed',i===n)};$('ar-v1').onclick=()=>pan(1);$('ar-v2').onclick=()=>pan(2);
$('ar-esci').onclick=()=>{priv=null;ATT=[];pan(1);$('ar-con').replaceChildren();$('ar-num').replaceChildren();$('ar-corpo').replaceChildren();$('ar-sett').replaceChildren();vista('ar-entra')};
document.querySelectorAll('.ar-vedi').forEach(c=>c.onchange=()=>c.closest('form').querySelectorAll('.pw').forEach(i=>i.type=c.checked?'text':'password'));

const E=(t,a={},...c)=>{const e=document.createElement(t);for(const k in a)e.setAttribute(k,a[k]);e.append(...c.filter(x=>x!=null&&x!==''));return e};
const D=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)},f=(s,o)=>D(s).toLocaleDateString('it-IT',o),lu={day:'numeric',month:'long'},n=x=>typeof x==='number'?x.toLocaleString('it-IT'):x;
const link=u=>/^https:\/\//.test(u||'')?E('a',{href:u,target:'_blank',rel:'noopener'},'Apri'):null;
const num=(v,t,s)=>E('div',{},E('b',v==null?{class:'no'}:{},v==null?'In attesa':n(v)),E('span',{},t),s?E('small',{},s):null);
const lista=a=>E('ul',{class:'al'},...a.map(x=>E('li',{},E('b',{},x.t),x.d?E('span',{},x.d,x.u?' ':''):null,link(x.u))));
const tend=(t,...c)=>E('details',{class:'td'},E('summary',{},t),...c);const sez=(t,...c)=>E('section',{},E('h2',{},t),...c),vuoto=t=>E('p',{class:'an'},t);
function visite(v){if(!v)return sez('Visite al sito',vuoto('Il contatore è attivo sul sito, ma il report non è ancora collegato ai suoi numeri. Compariranno qui appena il collegamento è fatto.'));
 const M=Math.max(1,...v.giorni.map(g=>g.v)),s=sez('Visite al sito',E('div',{class:'agg'},...v.giorni.map(g=>{const i=E('i');i.style.height=Math.round(g.v/M*120)+'px';return E('div',{},E('b',{},n(g.v)),i,f(g.d,{weekday:'short'}))})));
 s.append(E('div',{class:'a2'},v.top?.length?E('div',{},E('h3',{},'Pagine più viste'),lista(v.top)):'',v.da?.length?E('div',{},E('h3',{},'Da dove arrivano'),lista(v.da)):''));
 s.append(vuoto('Il contatore è anonimo e senza cookie: conta le visite, non le singole persone. Chi torna più volte viene contato ogni volta.'+(v.nota?' '+v.nota:'')));return s}
// Piste senza gare: nell'ultima settimana l'elenco è quello di oggi, nelle precedenti quello salvato nel report.
let PI=[],SENZA=null;
const dati=async()=>{try{const[p,g]=await Promise.all([leggi('piste.json'),leggi('gare.json')]),o=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'});PI=p||[];
 SENZA=g&&PI.length?PI.filter(x=>!g.gare.some(y=>y.p===x.gare&&y.d>=o)).map(x=>x.nome).sort((a,b)=>a.localeCompare(b,'it')):null}catch{}};
const apre=(u,t)=>/^https?:\/\//.test(u||'')?E('a',{href:u,target:'_blank',rel:'noopener'},t):null;
const senza=a=>E('ul',{class:'al fb'},...a.map(x=>{const p=PI.find(y=>y.nome===x)||{};return E('li',{},E('b',{},x),E('span',{},apre(p.fb,'Facebook'),apre(p.sito,'Sito web')))}));
// Contatti dei gestori: quelli sul sito si leggono da piste.json, sempre aggiornati; quelli in attesa stanno cifrati in riservata/contatti.json.
let ATT=[];const semp=t=>t.toLowerCase().replace(/[^a-z0-9à-ù]/g,''),mailto=m=>E('a',{href:'mailto:'+m},m);
const chiE=t=>(t||'').split('|').filter(Boolean).map(x=>{const m=x.match(/^(.*?)\s*(\d[\d ]{7,})$/);return m?E('span',{},m[1]?m[1]+' ':'',E('a',{href:'tel:+39'+m[2].replace(/ /g,'')},m[2])):E('span',{},x)});
function contatti(){const ord=a=>[...a].sort((x,y)=>x.nome.localeCompare(y.nome,'it')),A=ord(ATT.filter(a=>!PI.some(p=>semp(p.nome)===semp(a.nome)))),S=ord(PI);
 const riga=(p,d)=>{const e=E('li',{},E('b',{},p.nome),E('span',{},d),...chiE(p.chi),p.email?E('span',{},mailto(p.email)):E('span',{class:'an'},'Email mancante'),E('span',{class:'lk'},apre(p.mappa,'Mappa'),apre(p.fb,'Facebook'),apre(p.sito,'Sito web')));e.dataset.q=e.textContent.toLowerCase();return e};
 const gr=(t,a,d)=>a.length?E('div',{class:'cg'},E('h3',{},`${t} (${a.length})`),E('ul',{class:'al co'},...a.map(p=>riga(p,d(p))))):'',mail=[...new Set([...S,...A].map(p=>p.email).filter(Boolean))];
 const q=E('input',{type:'search',placeholder:'Pista, città o nome','aria-label':'Cerca un contatto'}),cop=E('button',{type:'button',class:'b s'},`Copia le ${mail.length} email`),
  x=E('section',{class:'cn'},E('h2',{},`Indirizzi delle piste (${S.length+A.length})`),q,cop,gr('Sul sito',S,p=>`${p.dove}, ${p.regione}`),gr('In attesa di risposta',A,p=>[p.dove,p.stato].filter(Boolean).join('. ')));
 q.oninput=()=>{const v=q.value.trim().toLowerCase();x.querySelectorAll('.co li').forEach(l=>l.hidden=!l.dataset.q.includes(v));x.querySelectorAll('.cg').forEach(g=>g.hidden=!g.querySelector('li:not([hidden])'))};
 cop.onclick=async()=>{try{await navigator.clipboard.writeText(mail.join(', '));cop.textContent='Copiate'}catch{cop.textContent='Copia non riuscita'}setTimeout(()=>cop.textContent=`Copia le ${mail.length} email`,2500)};
 return x}
// Da decidere: le voci spuntate spariscono. Il segno resta sul dispositivo e vale anche nei report successivi con la stessa voce (campo "k", oppure il titolo).
const FK='rctrack-fatte',imp=t=>{let h=2166136261;for(const c of semp(t))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h.toString(36)};
let FA=new Set;try{FA=new Set(JSON.parse(localStorage.getItem(FK)||'[]'))}catch{}
function decidere(a){const k=x=>imp(x.k||x.t),ap=a.filter(x=>!FA.has(k(x))),fa=a.filter(x=>FA.has(k(x))),s=E('section',{class:'dec'});
 const riga=(x,on)=>{const c=E('input',{type:'checkbox'});c.checked=on;c.onchange=()=>{c.checked?FA.add(k(x)):FA.delete(k(x));try{localStorage.setItem(FK,JSON.stringify([...FA]))}catch{}setTimeout(()=>{const n=decidere(a),d=s.querySelector('details');if(d&&d.open&&n.querySelector('details'))n.querySelector('details').open=true;s.replaceWith(n)},250)};
  return E('li',{},E('label',{class:'fl'},c,E('span',{},E('b',{},x.t),x.d?E('span',{},x.d):null)),link(x.u))};
 s.append(E('h2',{},ap.length?`Da decidere (${ap.length})`:'Niente da decidere'),ap.length?E('p',{},'Spunta quello che hai fatto e sparisce da qui.'):E('p',{},'Non ci sono richieste in sospeso.'));
 if(ap.length)s.append(E('ul',{class:'al'},...ap.map(x=>riga(x,false))));if(fa.length)s.append(E('details',{},E('summary',{},`Già fatte (${fa.length})`),E('ul',{class:'al'},...fa.map(x=>riga(x,true)))));return s}
function mostra(w,ora){const Z=ora&&SENZA||w.senza;
 $('ar-dal').textContent=`Dal ${f(w.dal,lu)} al ${f(w.al,{...lu,year:'numeric'})}`+(w.nota?'. '+w.nota:'')+'.';
 $('ar-num').replaceChildren(num(w.visite?w.visite.visite:null,'visite al sito',w.visite?`${n(w.visite.pagine)} pagine viste${w.visite.prima!=null?`, prima ${n(w.visite.prima)} visite`:''}`:''),num(w.piste.length,'nuove piste',`${w.totPiste} in tutto`),num(w.gare.length,'nuove gare',`${w.totGare} in calendario`),num(w.follower,'follower Facebook',w.followerPrima!=null?`erano ${n(w.followerPrima)}`:''));
 const g=x=>({t:`${f(x.d,{...lu,year:'numeric'})}, ${x.n||'gara in calendario'}`,d:x.p});
 $('ar-corpo').replaceChildren(decidere(w.decidere),
  visite(w.visite),E('div',{class:'a2'},sez('Nuove piste sul sito',w.piste.length?lista(w.piste):vuoto('Nessuna pista nuova.')),tend(`Chi ha scritto (${w.scritto.length})`,w.scritto.length?lista(w.scritto):vuoto('Nessun messaggio dai gestori.'))),
  tend(`Nuove gare sul sito (${w.gare.length})`,w.gare.length?lista(w.gare.map(g)):vuoto('Nessuna gara nuova.')),
  E('div',{class:'a2'},sez('Prossime gare',w.prossime.length?lista(w.prossime.map(g)):vuoto('Nessuna gara nelle prossime settimane.')),tend(`Piste senza gare (${Z.length})`,senza(Z))))}
async function apri(){const S=(await leggi('riservata/indice.json')||[]).sort().reverse();if(!S.length)throw 0;const carica=async d=>mostra(await decifra(await leggi(`riservata/${d}.json`)),d===S[0]);await dati();try{const c=await leggi('riservata/contatti.json');ATT=c?(await decifra(c)).attesa:[]}catch{ATT=[]}
 if(PI.length){const x=contatti();$('ar-con').replaceChildren(x);$('ar-v2').textContent=`Indirizzi piste (${x.querySelectorAll('.co li').length})`}else $('ar-con').replaceChildren(vuoto('Non riesco a leggere l’elenco delle piste. Ricarica la pagina.'));
 await carica(S[0]);$('ar-sett').replaceChildren(...S.map(d=>E('option',{value:d},'Fino al '+f(d,{...lu,year:'numeric'}))));$('ar-sett').onchange=e=>carica(e.target.value).catch(()=>err('ar-dal','Non riesco a leggere questa settimana.'));vista('ar-report');scrollTo(0,0)}

leggi('riservata/chiave.json').then(k=>{chiave=k;vista(k?'ar-entra':'ar-crea')}).catch(()=>err('ar-stato','Non riesco ad aprire l’area riservata. Ricarica la pagina.')).then(()=>{if(chiave!==null||!$('ar-crea').hidden)$('ar-stato').hidden=true});
}
