"""Immagini 1080x1350 per i post Facebook, salvate in statici/social/.
python3 social/immagine.py pista "Nome pista" file ["Nome gara|10 gennaio"]  (la gara compare se mancano i servizi)
python3 social/immagine.py gare AAAA-MM-GG AAAA-MM-GG "Titolo" file
python3 social/immagine.py locandina AAAA-MM-GG "Nome pista" file   (MASTER di tutte le gare: nome, data e luogo arrivano da dati/gare.json)
python3 social/immagine.py risultati "Nome gara" "Pista, Regione · 10 gennaio" "Primo|Secondo|Terzo" file
python3 social/immagine.py domanda "Testo della domanda" "Riga piccola" file"""
import sys,json,html,datetime,pathlib,io
from PIL import Image
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent;S=(R/'statici').as_uri()+'/';e=html.escape
P=json.load(open(R/'dati/piste.json'));G=json.load(open(R/'dati/gare.json'))['gare']
M='gen feb mar apr mag giu lug ago set ott nov dic'.split()
CSS=f"""@font-face{{font-family:B;src:url({S}font/barlow-condensed-latin-700-normal.woff2)}}@font-face{{font-family:D;src:url({S}font/dm-sans-latin-700-normal.woff2)}}
*{{margin:0;box-sizing:border-box}}body{{width:1080px;height:1350px;background:#17120f;color:#fff;font:700 38px/1.3 D;overflow:hidden;position:relative}}h1{{font:700 130px/.92 B;text-wrap:balance}}.o{{color:#ff6a2b}}
.p{{position:absolute;left:0;right:0;bottom:0;height:118px;padding:0 70px;display:flex;align-items:center;justify-content:space-between;background:#ff6a2b;color:#17120f;font-size:44px}}.p b{{font:700 62px B}}"""
piede='<div class=p><b>RCTRACK</b><span>rc-track.com</span></div>'
t=sys.argv[1];a=sys.argv[2:]
if t=='pista':
 p=next(x for x in P if x['nome']==a[0]);f=p.get('foto')
 top=f'<img src="{S}foto/{f}.jpg" style="width:1080px;height:640px;object-fit:cover;display:block">' if f else f'<img src="{S}foto/home.jpg" style="width:1080px;height:640px;object-fit:cover;object-position:80% 30%;display:block">'
 logo=f'<img src="{S}loghi/{f}.png" style="max-width:220px;max-height:130px;background:#fff;border-radius:14px;padding:12px">' if f and p.get('logo') is not False else ''
 serv=' · '.join((p.get('servizi')or'').split('|')[:5])
 b=top+f'<div style="padding:44px 70px"><div style="display:flex;justify-content:space-between;align-items:center;gap:30px"><div><p class=o>La pista della settimana</p><h1 style="font-size:112px;margin-top:10px">{e(p["nome"])}</h1></div>{logo}</div><p style="margin-top:28px">{e(p["dove"])}</p><p style="margin-top:14px;font-size:32px;color:#d8cdc3">{e(serv)}</p></div>'
 if not serv and len(a)>2:
  n,_,d=a[2].partition('|');b+=f'<div style="position:absolute;left:70px;right:70px;bottom:165px;border-top:2px solid #4a3c33;padding-top:30px"><p class=o>Prossima gara · {e(d)}</p><p style="font-size:62px;line-height:1.1;margin-top:10px">{e(n)}</p></div>'
 out=a[1]
elif t=='gare':
 L=sorted((g for g in G if a[0]<=g['d']<=a[1]),key=lambda g:g['d'])[:7];r=''
 for g in L:
  n=g['n'] or 'Gara in calendario';gg=str(int(g['d'][8:]))
  if n.endswith(')') and '(' in n and n.split('(')[-1][:1].isdigit(): gg=n.split('(')[-1].split(' ')[0];n=n[:n.rindex('(')].strip()
  if (g['d'],g['p'])==('2027-01-24','Nitroplaza'): gg='23-24'
  dove=g['p'] if g['r']=='Da definire' else g['p'].split(',')[0]+', '+g['r']
  r+=f'<div style="display:grid;grid-template-columns:170px 1fr;gap:30px;align-items:center;border-top:2px solid #4a3c33;padding:{13 if len(L)>6 else 17}px 0"><div class=o style="font:700 {58 if "-" in gg else 66 if len(L)>6 else 80}px/.85 B;text-align:center">{gg}<div style="font:700 28px D;color:#fff;margin-top:8px">{M[int(g["d"][5:7])-1]}</div></div><div><p style="font-size:38px;line-height:1.15">{e(n)}</p><p style="font-size:29px;color:#d8cdc3;margin-top:5px">{e(dove)}</p></div></div>'
 b=f'<div style="padding:60px 70px"><p class=o>Buggy 1:8 off-road</p><h1 style="margin:10px 0 34px">{e(a[2])}</h1>{r}</div>';out=a[3]
elif t=='risultati':
 r=''.join(f'<div style="display:grid;grid-template-columns:150px 1fr;gap:30px;align-items:center;border-top:2px solid #4a3c33;padding:{34 if i else 44}px 0"><div class=o style="font:700 {170 if i==0 else 120}px/.8 B;text-align:center">{i+1}</div><p style="font-size:{66 if i==0 else 50}px;line-height:1.1">{e(x)}</p></div>' for i,x in enumerate(a[2].split('|')[:3]))
 b=f'<div style="padding:70px"><p class=o>Risultati · Buggy 1:8</p><h1 style="font-size:116px;margin:14px 0 22px">{e(a[0])}</h1><p style="color:#d8cdc3;margin-bottom:54px">{e(a[1])}</p>{r}</div>';out=a[3]
elif t=='locandina':
 g=next(g for g in G if g['d']==a[0] and a[1].lower() in g['p'].lower())
 MM='gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre'.split();W='lunedì martedì mercoledì giovedì venerdì sabato domenica'.split()
 dt=datetime.date.fromisoformat(g['d']);n=g['n'] or 'Gara buggy 1:8';gg=str(dt.day)
 if n.endswith(')') and n.split('(')[-1][:1].isdigit(): gg=n.split('(')[-1].split(' ')[0];n=n[:n.rindex('(')].strip()
 if (g['d'],g['p'])==('2027-01-24','Nitroplaza'): gg='23-24'
 sett=W[dt.weekday()]
 if '-' in gg: sett=W[dt.replace(day=int(gg.split('-')[0])).weekday()]+' - '+sett
 pi=next((p for p in P if p.get('gare') and p['gare']==g['p']),None) or next((p for p in P if p['nome'].lower() in g['p'].lower() or g['p'].lower() in p['nome'].lower()),None)
 posto=pi['nome'] if pi else g['p'];citta=''
 if pi:
  c=pi['dove'].split(',')[-1].strip();c=c.split(' ',1)[1] if c[:5].isdigit() else c;citta=c.split('(')[0].strip()
 sotto=', '.join(x for x in (citta,g['r'] if g['r']!='Da definire' else '') if x)
 b=f'''<img src="{S}foto/home-tel.jpg" style="position:absolute;top:-130px;left:0;width:1080px"><div style="position:absolute;inset:0;background:linear-gradient(#17120fe6 0,#17120f99 26%,#17120f00 42%,#17120f00 54%,#17120ff2 74%,#17120f 100%)"></div>
 <div style="position:absolute;left:70px;right:70px;top:62px"><p style="display:inline-block;background:#ff6a2b;color:#17120f;padding:8px 22px;font-size:34px">Buggy 1:8 off-road</p><div id=q style="height:300px;margin-top:26px"><h1 id=h style="font-size:190px;line-height:.9">{e(n)}</h1></div></div>
 <div style="position:absolute;left:70px;right:70px;bottom:154px;display:grid;grid-template-columns:auto 1fr;gap:44px;align-items:end"><div><div class=o style="font:700 {200 if '-' not in gg else 160}px/.84 B">{gg}</div><div style="font:700 74px/1 B;margin-top:14px">{MM[dt.month-1]} {dt.year}</div><p style="font-size:32px;margin-top:12px">{sett}</p></div><div style="border-left:4px solid #ff6a2b;padding-left:36px"><p style="font-size:34px;color:#e6dcd2">Dove</p><p style="font:700 74px/1 B;margin-top:10px">{e(posto)}</p><p style="font-size:32px;margin-top:12px;white-space:nowrap">{e(sotto)}</p></div></div>
 <script>document.fonts.ready.then(()=>{{let z=190;while((h.offsetHeight>300||h.scrollWidth>940)&&z>60)h.style.fontSize=(z-=4)+'px'}})</script>''';out=a[2]
else:
 b=f'<img src="{S}foto/home-tel.jpg" style="position:absolute;top:-430px;width:1080px"><div style="position:absolute;inset:0;background:linear-gradient(#17120f00 34%,#17120f 56%)"></div><div style="position:absolute;left:70px;right:70px;bottom:175px"><h1 style="font-size:150px">{e(a[0])}</h1><p style="margin-top:26px;font-size:44px">{e(a[1])}</p></div>';out=a[2]
tmp=R/'social/_tmp.html';tmp.write_text(f'<!DOCTYPE html><meta charset=utf-8><style>{CSS}</style>{b}{piede}')
with sync_playwright() as q:
 w=q.chromium.launch();g=w.new_page(viewport={'width':1080,'height':1350});g.goto(tmp.as_uri());g.wait_for_timeout(400);d=g.screenshot();w.close()
tmp.unlink();(R/'statici/social').mkdir(exist_ok=True);Image.open(io.BytesIO(d)).convert('RGB').save(R/f'statici/social/{out}.jpg',quality=90);print(out)
