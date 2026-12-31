// Filtri, mappa e aggiornamento dai file di dati
{const $=i=>document.getElementById(i),n=new Date(),oggi=[n.getFullYear(),String(n.getMonth()+1).padStart(2,'0'),String(n.getDate()).padStart(2,'0')].join('-');
const c={r:document.documentElement.dataset.root||'',x:document.documentElement.dataset.ext||''},LIM=innerWidth>760?9:6;
const uniq=a=>[...new Set(a.filter(Boolean))].sort((x,y)=>x.localeCompare(y,'it'));
const opts=(id,v)=>{const s=$(id),o=s.value;s.length=1;for(const[a,b]of v)s.add(new Option(b,a));s.value=o;if(s.selectedIndex<0)s.value=''};
let P=[],G=[],pall=false,all=false,base='';
const V=i=>$(i)?.value.trim()||'';
function piste(){if(!$('cards')||!$('preg'))return;const r=V('preg'),s=V('pser'),q=V('pq').toLowerCase();
 const L=P.filter(p=>(!r||p.regione===r)&&(!s||(p.servizi||'').split('|').includes(s))&&(!q||(p.nome+' '+p.dove+' '+p.regione).toLowerCase().includes(q)));
 $('pc').textContent=L.length===1?'1 pista':L.length+' piste';$('pmor').hidden=pall||L.length<=LIM;$('pmor').textContent='Mostra anche le altre '+(L.length-LIM)+' piste';$('altre').innerHTML=$('pmor').hidden?'':'Nell’elenco ci sono anche: '+L.slice(LIM).sort((a,b)=>a.nome.localeCompare(b.nome,'it')).map(p=>`<a href="${T.url(p,c)}" data-p>${T.esc(p.nome)}</a>`).join(', ')+'.';
 $('cards').innerHTML=(pall?L:L.slice(0,LIM)).map(p=>T.card(p,G,oggi,c)).join('')||'<p>Nessuna pista con questi filtri. Prova ad azzerarli.</p>'}
function gare(){if(!$('l'))return;const B=G.filter(g=>$('pas').checked||g.d>=oggi);
 opts('reg',uniq(B.map(g=>g.r)).map(x=>[x,x]));const r=V('reg');opts('pis',uniq(B.filter(g=>!r||g.r===r).map(g=>g.p)).map(x=>[x,x]));opts('mes',uniq(B.map(g=>g.d.slice(0,7))).map(m=>[m,T.mese(m)]));
 const p=V('pis'),m=V('mes'),q=V('q').toLowerCase(),L=B.filter(g=>(!r||g.r===r)&&(!p||g.p===p)&&(!m||g.d.startsWith(m))&&(!q||(g.n+' '+g.p).toLowerCase().includes(q)));
 const cut=$('l').dataset.lim&&!all;$('c').textContent=L.length===1?'1 gara':L.length+' gare';$('mor').hidden=!cut||L.length<=12;$('l').innerHTML=T.gare(cut?L.slice(0,12):L,P,oggi,c)}
function regione(r){document.querySelectorAll('#mappa button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===r));const L=P.filter(p=>p.regione===r);
 $('pan').innerHTML=`<h2>${T.esc(r)}</h2><p>${L.length===1?'Una pista':L.length+' piste'}. Tocca il nome per aprire la scheda.</p><ul class="mn">${L.map(p=>T.mini(p,c)).join('')}</ul><a class="b" href="${T.reg(r,c)}" data-p>Piste e gare ${T.inR(r)}</a>`;
 if(innerWidth<=760)$('pan').scrollIntoView({block:'start'})}
function avvia(){
 const on=(i,e,f)=>$(i)?.addEventListener(e,f);
 for(const f of document.forms)f.addEventListener('submit',e=>e.preventDefault());
 for(const i of['preg','pser'])on(i,'change',piste);on('pq','input',piste);for(const i of['reg','pis','mes','pas'])on(i,'change',gare);on('q','input',gare);
 on('pmor','click',()=>{pall=true;piste()});on('mor','click',()=>{all=true;gare()});
 on('pz','click',()=>{for(const i of['preg','pser','pq'])$(i).value='';piste()});on('z','click',()=>{for(const i of['reg','pis','mes','q'])$(i).value='';$('pas').checked=false;gare()});
 on('mappa','click',e=>{const b=e.target.closest('button');if(b)regione(b.dataset.r)});
 if($('preg')){opts('preg',uniq(P.map(x=>x.regione)).map(x=>[x,x]));opts('pser',uniq(P.flatMap(x=>(x.servizi||'').split('|'))).map(x=>[x,x]))}
 if($('mappa'))$('punti').innerHTML=T.punti(P);if($('nu-p')){$('nu-p').textContent=P.length;$('nu-r').textContent=uniq(P.map(p=>p.regione)).length;$('nu-g').textContent=G.filter(g=>g.d>=oggi).length}
 document.querySelectorAll('.lg2').forEach(e=>e.innerHTML=T.gare(G.filter(g=>g.d>=oggi&&(e.dataset.r?g.r===e.dataset.r:g.p===e.dataset.g)),P,oggi,c,T.V0));
 document.querySelectorAll('.cards[data-c]').forEach(e=>e.innerHTML=P.filter(p=>p.regione===e.dataset.c).map(p=>T.card(p,G,oggi,c)).join(''));
 piste();gare()}
const j=f=>fetch(c.r+f).then(x=>{if(!x.ok)throw 0;return x.json()});
if($('l')||$('preg')||document.querySelector('.lg2')||document.documentElement.dataset.ante)Promise.all([j('piste.json'),j('gare.json')]).then(([p,g])=>{({P,G}=T.prep(p,g.gare,g.senzaData));const a=$('agg');if(a)a.textContent='Aggiornato al '+T.fm(g.aggiornato,{day:'numeric',month:'long',year:'numeric'})+'.';avvia()}).catch(()=>{});
// Richiesta del modulo: il gestore lascia l'email e il programma Google gli manda il link
document.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='rich')return;e.preventDefault();const A='rctrack.italia@gmail.com',m=f.email.value.trim(),t=e.submitter?.value==='gara'?'gara':'pista',B=f.querySelectorAll('button'),s=$('esito');
 B.forEach(b=>b.disabled=true);s.textContent='Invio in corso...';
 try{const x=await fetch(f.dataset.u,{method:'POST',body:JSON.stringify({richiesta:t,email:m,web:f.web.value})}),y=await x.json();if(!y.ok)throw 0;
  s.textContent=`Fatto. Tra poco ricevi a ${m} una mail da ${A} con il modulo. Se non la vedi, controlla anche nello spam.`;f.email.value=''}
 catch{s.innerHTML=`Non siamo riusciti a mandare la mail. Riprova più tardi o scrivi a <a href="mailto:${A}">${A}</a>.`}
 B.forEach(b=>b.disabled=false);s.focus({preventScroll:true})});
// Anteprima: apre le pagine interne senza lasciare la pagina
if(document.documentElement.dataset.ante){const vai=(u,h)=>fetch(u).then(x=>x.ok?x.text():'').catch(()=>'').then(t=>{const d=new DOMParser().parseFromString(t,'text/html').getElementById('pag'),p=P.find(p=>u.includes('piste/'+p.s+'.'));if(d)$('pag').innerHTML=d.innerHTML;else if(p){$('inizio')?.remove();document.querySelector('main').outerHTML=T.scheda(p,P,G,oggi,c)}else return;pall=all=false;avvia();document.documentElement.style.scrollBehavior='auto';const e=h&&$(h);e?e.scrollIntoView():scrollTo(0,0);document.documentElement.style.scrollBehavior=''});
 document.addEventListener('click',e=>{const a=e.target.closest('a[data-p]');if(!a||e.ctrlKey||e.metaKey)return;const[u,h]=a.getAttribute('href').split('#');if(h&&$(h))return;e.preventDefault();vai(u||'index.html',h)})}
}
