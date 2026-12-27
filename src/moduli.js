// Moduli "Inserisci la tua pista" e "Inserisci una gara": preparano un'email per RCTRACK, senza salvare dati sul sito
(()=>{const $=i=>document.getElementById(i),f=$('mod');if(!f)return;
const A='rctrack.italia@gmail.com',DC='Da confermare con il gestore',v=n=>(f.elements[n]?.value||'').trim(),it=d=>d.split('-').reverse().join('/');
const mostra=(e,si)=>{e.hidden=!si;e.querySelectorAll('input,select,textarea').forEach(x=>x.disabled=!si)};
let testo='',ogg='';
function pronto(o,righe){ogg=o;testo=righe.join('\n');
 const q=encodeURIComponent,b=q(testo.replace(/\n/g,'\r\n'));
 $('m-app').href=`mailto:${A}?subject=${q(o)}&body=${b}`;$('m-gm').href=`https://mail.google.com/mail/?view=cm&fs=1&to=${A}&su=${q(o)}&body=${b}`;
 $('m-txt').textContent=testo;$('fatto').hidden=false;$('m-cop').textContent='Copia il testo';$('fatto').scrollIntoView();$('fatto').focus({preventScroll:true})}
$('m-cop').onclick=async()=>{try{await navigator.clipboard.writeText(`${ogg}\n\n${testo}`);$('m-cop').textContent='Testo copiato'}catch{getSelection().selectAllChildren($('m-txt'));$('m-cop').textContent='Testo selezionato: copialo'}};
f.addEventListener('input',()=>{$('fatto').hidden=true});
const chi=()=>['','CHI INVIA (da non pubblicare)',`Nome: ${v('mitt')}`,`Recapito: ${v('mrec')}`,...(v('note')?['','NOTE',v('note')]:[])];

if(f.dataset.m==='pista'){
 const C=[['nome','Nome pista'],['via','Via e numero'],['cap','CAP'],['citta','Città'],['prov','Provincia'],['regione','Regione'],['mappa','Link Google Maps'],['chi','Referente e telefono'],['email','Email'],['orari','Giorni e orari'],['affiliazione','Affiliazione'],['fb','Facebook'],['sito','Sito web']];
 const ser=()=>[...f.querySelectorAll('[name=ser]:checked')].map(x=>x.value).join(', '),leggi=()=>({...Object.fromEntries(C.map(([k])=>[k,v(k)])),ser:ser()});
 const OBB=['nome','via','cap','citta','prov','regione','chi','orari'];let P=[],prima=null;
 const carica=n=>{const p=P.find(x=>x.nome===n);f.querySelectorAll('[name=ser]').forEach(x=>x.checked=!!p&&(p.servizi||'').split('|').includes(x.value));
  const m=p?.dove.match(/^(.*?),?\s*(\d{5})\s+(.*?)\s*\((\w\w)\)$/),d=p?{...p,via:m?m[1]:p.dove,cap:m?.[2],citta:m?.[3],prov:m?.[4],chi:p.chi.replace(/\|/g,' / ')}:{};
  for(const[k]of C)f.elements[k].value=d[k]&&d[k]!==DC?d[k]:'';for(const k of OBB)f.elements[k].required=!p;prima=p?leggi():null};
 const S=$('m-pista');S.onchange=()=>carica(S.value);
 fetch('piste.json').then(r=>r.json()).then(p=>{P=p;S.disabled=false;const s=new URLSearchParams(location.search).get('pista');if(s){const o=[...S.options].find(o=>o.dataset.s===s);if(o){S.value=o.value;carica(o.value)}}}).catch(()=>{});
 f.onsubmit=e=>{e.preventDefault();const d=leggi(),K=[...C,['ser','Servizi']];
  const R=prima?K.filter(([k])=>d[k]!==prima[k]).map(([k,t])=>`${t}: ${d[k]||'(da togliere)'}`):K.map(([k,t])=>`${t}: ${d[k]||'-'}`);
  const n=prima?prima.nome:d.nome;
  pronto(prima?`Aggiornamento pista: ${n}`:`Nuova pista: ${n}`,[prima?`AGGIORNAMENTO PISTA: ${n}`:`NUOVA PISTA: ${n}`,'',...(R.length?R:['Dati confermati, nessuna modifica']),'',`Foto e logo pubblicabili su sito e pagina Facebook RCTRACK: ${v('foto')}`,...(v('foto')==='Non ne invio'?[]:['(allegare foto e logo a questa email)']),...chi()])}
}else{
 const S=$('m-pista'),N=$('nuova'),L=$('righe'),T=$('riga');
 const conta=()=>[...L.children].forEach((r,i,a)=>{r.querySelector('legend').textContent=a.length>1?'Gara '+(i+1):'Gara';r.querySelector('.via').hidden=a.length<2});
 const agg=()=>{const r=T.content.firstElementChild.cloneNode(true),[a,b]=r.querySelectorAll('[type=date]');a.min=b.min=[f.dataset.min,new Date().toLocaleDateString('sv-SE')].sort().pop();
  a.onchange=()=>{b.min=a.value||a.min};r.querySelector('.via').onclick=()=>{r.remove();conta()};L.append(r);conta();return r};
 agg();$('altra').onclick=()=>agg().querySelector('input').focus();
 const cambia=()=>mostra(N,S.value==='+');S.onchange=cambia;cambia();
 f.onsubmit=e=>{e.preventDefault();const alt=S.value==='+',n=alt?v('pnome'):S.value;
  const G=[...L.children].map(r=>{const q=k=>r.querySelector(`[name=${k}]`).value.trim();return{d:q('d'),a:q('a'),n:q('n'),u:q('u')}}).sort((x,y)=>x.d.localeCompare(y.d));
  pronto(`${G.length>1?G.length+' gare':'Gara'} da inserire: ${n}`,['GARE 1:8 OFF-ROAD DA INSERIRE','',`Pista: ${n}`,...(alt?[`Città: ${v('pcitta')}`,`Regione: ${v('pregione')}`,'(pista non ancora su RCTRACK)']:[]),...G.flatMap((g,i)=>['',`${i+1}. ${g.a&&g.a!==g.d?`Dal ${it(g.d)} al ${it(g.a)}`:it(g.d)}`,`Nome: ${g.n}`,`Pagina Facebook: ${g.u||'-'}`]),...chi()])}
}})();
