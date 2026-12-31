// Modelli HTML: usati sia dal generatore (node) sia dal browser
(function(r){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const D=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const fm=(s,o)=>D(s).toLocaleDateString('it-IT',o),cap=s=>s[0].toUpperCase()+s.slice(1);
// Gare senza data (elenco senzaData di gare.json): data fittizia ND, così finiscono in fondo al calendario
const ND='9999-12-31',DD='Data da definire';
const mese=k=>ND.startsWith(k)?DD:cap(fm(k+'-01',{month:'long',year:'numeric'}));
const INI={'2027-01-24|Nitroplaza':23};
const MAPPA={Lombardia:[268,199],Piemonte:[115,275],Liguria:[214,345],Toscana:[386,453],Campania:[670,733],Sicilia:[646,1082],'Trentino-Alto Adige':[386,109],Veneto:[418,218],'Emilia-Romagna':[386,336],Marche:[563,487],Abruzzo:[610,592],Puglia:[765,668],Lazio:[502,577],'Friuli-Venezia Giulia':[537,161],Basilicata:[782,768]};
const inR=x=>(x==='Marche'?'nelle ':'in ')+x;
const prep=(P,G,S=[])=>{
 G=[...G,...S.map(x=>({...x,d:ND}))].filter(x=>x.d>='2027-01-01').map(x=>{const m=(x.n||'').match(/\s*\((\d+)-\d+ [a-zà-ù]+\)$/);return{...x,n:m?x.n.slice(0,m.index):x.n,da:m?+m[1]:INI[x.d+'|'+x.p]}}).sort((a,b)=>a.d.localeCompare(b.d)||a.p.localeCompare(b.p,'it'));
 P=P.map(p=>({...p,s:slug(p.nome),citta:(p.dove.split(',').pop().trim().replace(/^\d{5}\s*/,''))})).sort((a,b)=>!a.foto-!b.foto||a.regione.localeCompare(b.regione,'it')||a.nome.localeCompare(b.nome,'it'));
 return{P,G}};
const giorno=g=>g.d===ND?DD:(g.da?g.da+'-':'')+fm(g.d,{day:'numeric',month:'long'});
const tel=t=>t.split('|').map(x=>{const m=x.match(/^(.*?)\s*(\d[\d ]{6,})$/);return m?`<span>${esc(m[1])} <a href="tel:+39${m[2].replace(/ /g,'')}">${esc(m[2])}</a></span>`:`<span>${esc(x)}</span>`}).join('');
const foto=(p,c)=>p.foto?`<img class="ft" src="${c.r}foto/${p.foto}.jpg" alt="Pista RC off-road ${esc(p.nome)}, ${esc(p.citta)}" width="860" height="474" loading="lazy">`:`<div class="ft nf"><img src="${c.r}foto/logo.png" alt="" width="358" height="144"><span>Foto della pista in arrivo</span></div>`;
const nl=p=>p.logo===false?'':p.logo||p.foto||'';
const lg=(p,c)=>nl(p)?`<img class="lg" src="${c.r}loghi/${nl(p)}.png" alt="Logo ${esc(p.nome)}" width="480" height="270" loading="lazy">`:'';
const url=(p,c)=>`${c.r}piste/${p.s}${c.x}`,reg=(x,c)=>`${c.r}${slug(x)}${c.x}`;
const ext=(u,t,k='')=>u?`<a class="b ${k}" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`:'';
// Indirizzo su due righe: via, poi CAP città (provincia)
const ind2=p=>{const m=p.dove.match(/^(.*?),?\s*(\d{5}\s.*)$/);return m?esc(m[1])+'<br>'+esc(m[2]):esc(p.dove)};
const card=(p,G,oggi,c)=>{const g=G.find(x=>x.p===p.gare&&x.d>=oggi);return`<article class="pc"><a class="fl" href="${url(p,c)}" data-p tabindex="-1" aria-hidden="true">${foto(p,c)}</a><div class="in"><div class="hd"><div><p class="rg">${esc(p.regione)}</p><h3><a href="${url(p,c)}" data-p>${esc(p.nome)}</a></h3></div>${lg(p,c)}</div><p>${ind2(p)}</p>${p.orari?`<p class="or">${esc(p.orari)}</p>`:''}${g?`<p class="nx"><b>${giorno(g)}</b> ${esc(g.n||'Gara in calendario')}</p>`:''}<div class="az"><a class="b" href="${url(p,c)}" data-p>Scheda pista</a>${ext(p.mappa||p.fb,p.mappa?'Mappa':'Facebook','s')}</div></div></article>`};
const riga=(g,P,oggi,c)=>{const p=P.find(x=>x.gare===g.p),gg=D(g.d).getDate();return`<li${g.d<oggi?' class="past"':''}>${g.d===ND?'<time><b>?</b>da definire</time>':`<time datetime="${g.d}"><b>${g.da?g.da+'-'+gg:gg}</b>${g.da?'':fm(g.d,{weekday:'short'})+' '}${fm(g.d,{month:'short'})}</time>`}<div><p class="n">${esc(g.n||'Gara in calendario')}</p><p class="p">${p?`<a href="${url(p,c)}" data-p>${esc(g.p)}</a>`:esc(g.p)}${g.r&&g.r!=='Da definire'?', '+esc(g.r):''}</p></div>${/^https:\/\/www\.facebook\.com\//.test(g.u||'')?ext(g.u,'Facebook'):''}</li>`};
const gare=(L,P,oggi,c,vuoto='Nessuna gara in calendario con questi filtri.')=>{let k='',h='';for(const g of L){if(g.d.slice(0,7)!==k){h+=k?'</ul></section>':'';k=g.d.slice(0,7);h+=`<section><h3>${mese(k)}</h3><ul class="rl">`}h+=riga(g,P,oggi,c)}return h?h+'</ul></section>':`<p>${vuoto}</p>`};
const punti=P=>Object.entries(MAPPA).map(([x,[a,b]])=>{const k=P.filter(p=>p.regione===x).length;return k?`<button type="button" data-r="${x}" aria-pressed="false" aria-label="${x}, ${k} ${k===1?'pista':'piste'}" style="left:${a/10}%;top:${(b/11.88).toFixed(2)}%">${k}</button>`:''}).join('');
const mini=(p,c)=>`<li><a href="${url(p,c)}" data-p>${p.foto?`<img src="${c.r}foto/${p.foto}.jpg" alt="" loading="lazy">`:`<span class="nf"><img src="${c.r}foto/logo.png" alt=""></span>`}<span><b>${esc(p.nome)}</b>${esc(p.citta)}</span></a></li>`;
const V0='Nessuna gara in calendario per ora.';
const scheda=(p,P,G,oggi,c)=>{const Q=G.filter(g=>g.p===p.gare&&g.d>=oggi),A=P.filter(o=>o.regione===p.regione&&o!==p);return`<main><header class="tt dk"><div class="w"><div><p class="rg"><a href="${reg(p.regione,c)}" data-p>${esc(p.regione)}</a></p><h1>${esc(p.nome)}</h1><p class="sub">${ind2(p)}</p></div>${lg(p,c)}</div></header><section class="s"><div class="w sch"><div>${foto(p,c).replace(' loading="lazy"','')}<div class="bt">${ext(p.mappa,'Mappa')}${ext(p.fb,'Facebook','s')}${ext(p.sito,'Sito web','s')}</div></div><dl>${p.note?`<div><dt>La pista</dt><dd>${esc(p.note)}</dd></div>`:''}<div><dt>Orari di apertura</dt><dd>${esc(p.orari)}</dd></div><div><dt>Referente</dt><dd>${p.chi?tel(p.chi):''}</dd></div><div><dt>Email</dt><dd>${p.email?`<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>`:''}</dd></div><div><dt>Servizi</dt><dd>${p.servizi?`<ul class="ser">${p.servizi.split('|').map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`:''}</dd></div><div><dt>Affiliazione</dt><dd>${esc(p.affiliazione)}</dd></div></dl></div></section><section class="s dk"><div class="w"><h2>Prossime gare in questa pista</h2><div class="lg2" data-g="${esc(p.gare)}">${gare(Q,P,oggi,c,V0)}</div><p class="note">Date e orari possono cambiare: contatta sempre il gestore.</p></div></section>${A.length?`<section class="s"><div class="w"><h2>Altre piste ${inR(p.regione)}</h2><div class="cards">${A.map(o=>card(o,G,oggi,c)).join('')}</div></div></section>`:''}</main>`};
r.T={ND,V0,scheda,esc,slug,D,fm,cap,mese,prep,giorno,tel,foto,lg,nl,url,reg,ext,card,riga,gare,punti,mini,inR,MAPPA};
})(typeof globalThis!=='undefined'?globalThis:window);
