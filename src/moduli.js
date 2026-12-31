// Moduli "Inserisci la tua pista" e "Inserisci una gara": preparano un'email per RCTRACK, senza salvare dati sul sito
(()=>{const $=i=>document.getElementById(i),f=$('mod');if(!f)return;
const A='rctrack.italia@gmail.com',v=n=>(f.elements[n]?.value||'').trim(),it=d=>d.split('-').reverse().join('/');
const mostra=(e,si)=>{e.hidden=!si;e.querySelectorAll('input,select,textarea').forEach(x=>x.disabled=!si)};
let testo='',ogg='';
function pronto(o,righe){ogg=o;testo=righe.join('\n');
 const q=encodeURIComponent,b=q(testo.replace(/\n/g,'\r\n'));
 $('m-app').href=`mailto:${A}?subject=${q(o)}&body=${b}`;$('m-gm').href=`https://mail.google.com/mail/?view=cm&fs=1&to=${A}&su=${q(o)}&body=${b}`;
 $('m-txt').textContent=testo;$('fatto').hidden=false;$('m-cop').textContent='Copia il testo';$('fatto').scrollIntoView();$('fatto').focus({preventScroll:true})}
$('m-cop').onclick=async()=>{try{await navigator.clipboard.writeText(`${ogg}\n\n${testo}`);$('m-cop').textContent='Testo copiato'}catch{getSelection().selectAllChildren($('m-txt'));$('m-cop').textContent='Testo selezionato: copialo'}};
$('cl').onclick=async()=>{try{await navigator.clipboard.writeText($('lk').textContent);$('cl').textContent='Link copiato'}catch{getSelection().selectAllChildren($('lk'));$('cl').textContent='Link selezionato: copialo'}};
f.addEventListener('input',()=>{$('fatto').hidden=true;if($('ok'))$('ok').hidden=true});
const note=()=>v('note')?['','NOTE',v('note')]:[];

// Logo e foto: ridotti nel browser prima dell'invio (logo PNG, foto JPEG)
const file={};
const riduci=(x,n)=>new Promise((ok,no)=>{const u=URL.createObjectURL(x),i=new Image();i.onerror=()=>{URL.revokeObjectURL(u);no()};i.onload=()=>{const M=n==='logo'?1200:2000,k=Math.min(1,M/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*k)||M;c.height=Math.round(i.naturalHeight*k)||M;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(n==='logo'?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.88))};i.src=u});
const lavori=new Set;
f.querySelectorAll('.zona').forEach(z=>{const n=z.dataset.z,i=z.querySelector('input'),m=z.querySelector('img'),t=z.querySelector('.zt'),b=z.querySelector('.via'),er=z.querySelector('.ze');
 const vuoi=d=>{if(d)file[n]=d;else delete file[n];m.hidden=!d;if(d)m.src=d;else m.removeAttribute('src');t.hidden=!!d;b.hidden=!d};
 i.onchange=()=>{const x=i.files[0];if(!x)return;er.textContent='';const w=riduci(x,n).then(vuoi).catch(()=>{vuoi();er.textContent='Non riesco a leggere questo file. Prova con un’immagine JPG o PNG.'}).finally(()=>{i.value='';lavori.delete(w)});lavori.add(w)};
 b.onclick=()=>{vuoi();er.textContent='';f.dispatchEvent(new Event('input'))}});
const manda=async(o,R)=>{const B=f.querySelector('.inv');B.disabled=true;B.textContent='Invio in corso...';
 try{await Promise.all(lavori);if(!f.dataset.u)throw 0;const p={oggetto:o,testo:R.join('\n'),web:v('web')};for(const n in file){const[h,d]=file[n].split(',');p[n]={tipo:h.slice(5,h.indexOf(';')),dati:d}}
  const x=await fetch(f.dataset.u,{method:'POST',body:JSON.stringify(p)}),y=await x.json();if(!y.ok)throw 0;
  $('fatto').hidden=true;$('ok').hidden=false;$('ok').scrollIntoView();$('ok').focus({preventScroll:true})}
 catch{pronto(o,[...R,...(Object.keys(file).length?['','(allegare le immagini a questa email)']:[])])}
 B.disabled=false;B.textContent='Invia'};

if(f.dataset.m==='pista'){
 const C=[['nome','Nome pista'],['via','Via e numero'],['cap','CAP'],['citta','Città'],['prov','Provincia'],['regione','Regione'],['mappa','Link Google Maps'],['chi','Referente e telefono'],['email','Email'],['orari','Giorni e orari'],['affiliazione','Affiliazione'],['fb','Facebook'],['sito','Sito web']];
 // Più referenti: righe aggiunte al bisogno, unite con "|" come nel campo chi di piste.json
 $('altroref').onclick=()=>{const r=document.createElement('div');r.className='ref';r.innerHTML='<button type="button" class="via">Togli</button><label>Altro referente e telefono<input name="chi" type="text"></label>';r.querySelector('.via').onclick=()=>{r.remove();f.dispatchEvent(new Event('input'));$('altroref').focus()};$('altroref').before(r);r.querySelector('input').focus()};
 const refs=()=>[...f.querySelectorAll('[name=chi]')].map(x=>x.value.trim()).filter(Boolean).join(' | ');
 const ser=()=>[...f.querySelectorAll('[name=ser]:checked')].map(x=>x.value).join(', '),leggi=()=>({...Object.fromEntries(C.map(([k])=>[k,v(k)])),chi:refs(),ser:ser()});
 f.onsubmit=e=>{e.preventDefault();const d=leggi(),n=d.nome;
  manda(`Nuova pista: ${n}`,[`NUOVA PISTA: ${n}`,'',...[...C,['ser','Servizi']].map(([k,t])=>`${t}: ${d[k]||'-'}`),...note()])}
}else{
 const S=$('m-pista'),N=$('nuova'),L=$('righe'),T=$('riga');
 const conta=()=>[...L.children].forEach((r,i,a)=>{r.querySelector('legend').textContent=a.length>1?'Gara '+(i+1):'Gara';r.querySelector('.via').hidden=a.length<2});
 // Solo gare da oggi in poi (e mai prima del 2027); l'ultimo giorno non può venire prima del primo
 const date=r=>{const[a,b]=r.querySelectorAll('[type=date]'),oggi=new Date().toLocaleDateString('sv-SE'),m=[f.dataset.min,oggi].sort().pop();
  a.min=m;b.min=a.value>m?a.value:m;
  a.setCustomValidity(a.value&&a.value<m?(m===oggi?'La data è già passata: si inseriscono solo gare da oggi in poi.':'Si inseriscono solo gare dal 2027 in poi.'):'');
  b.setCustomValidity(b.value&&b.value<b.min?'L’ultimo giorno non può venire prima del primo.':'')};
 f.querySelector('.inv').addEventListener('click',()=>[...L.children].forEach(date));
 const agg=()=>{const r=T.content.firstElementChild.cloneNode(true),[a,b]=r.querySelectorAll('[type=date]');a.oninput=b.oninput=a.onchange=b.onchange=()=>date(r);date(r);r.querySelector('.via').onclick=()=>{r.remove();conta()};L.append(r);conta();return r};
 agg();$('altra').onclick=()=>agg().querySelector('input').focus();
 const cambia=()=>mostra(N,S.value==='+');S.onchange=cambia;cambia();
 f.onsubmit=e=>{e.preventDefault();const alt=S.value==='+',n=alt?v('pnome'):S.value;
  const G=[...L.children].map(r=>{const q=k=>r.querySelector(`[name=${k}]`).value.trim();return{d:q('d'),a:q('a'),n:q('n')}}).sort((x,y)=>x.d.localeCompare(y.d));
  // l'oggetto inizia con "Aggiornamento pista:" perché il programma Google accetta solo quello o "Nuova pista:"
  manda(`Aggiornamento pista: ${n}, ${G.length>1?G.length+' gare':'1 gara'} da inserire`,['GARE 1:8 OFF-ROAD DA INSERIRE','',`Pista: ${n}`,...(alt?[`Città: ${v('pcitta')}`,`Regione: ${v('pregione')}`,'(pista non ancora su RCTRACK)']:[]),`Pagina Facebook: ${v('u')||'-'}`,...G.flatMap((g,i)=>['',`${i+1}. ${g.a&&g.a!==g.d?`Dal ${it(g.d)} al ${it(g.a)}`:it(g.d)}`,`Nome: ${g.n}`]),'',`Contatto (da non pubblicare): ${v('chi')}`,...note()])}
}})();
