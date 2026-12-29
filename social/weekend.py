"""Locandina MASTER del giovedì: le gare di un weekend (da 1 a 4), scelta da Cristian il 29 dicembre 2026.
python3 social/weekend.py AAAA-MM-GG [file] [--foto 1-4]
AAAA-MM-GG = un giorno qualsiasi della settimana della gara (lunedì-domenica).
Nome, data e luogo arrivano da dati/gare.json e dati/piste.json. Salva statici/social/FILE.jpg, 1080x1350.
Foto a rotazione fissa 1-2-3-4 sui weekend di gara, a partire dal 10 gennaio 2027 (foto 1).
Le foto (social/foto/master-N.jpg) sono create con l'intelligenza artificiale: non ritraggono piste vere."""
import sys,json,html,re,io,datetime as D,pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent;S=(R/'statici').as_uri()+'/';e=html.escape
P=json.load(open(R/'dati/piste.json'));G=json.load(open(R/'dati/gare.json'))['gare'];DAL=D.date(2027,1,10)
MM='gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre'.split();GG='lun mar mer gio ven sab dom'.split()
BLU,BIANCO='#10203a','#fff'
# per ogni foto: larghezza e distanza dall'alto con 1,2,3,4 gare; centro del buggy; colori; sfumatura in alto
FOTO={1:dict(w=(1215,1215,1100,1080),top=(85,62,20,22),cx=.51,bg='#17100a',titolo=BIANCO,mese=BIANCO,alto='#17100a 0,#17100a 7%,#17100ac8 22%,#17100a40 36%,#17100a00 44%'),
 2:dict(w=(1350,1290,1200,1150),top=(0,0,0,-20),cx=.5,bg='#8fb4d8',titolo=BLU,mese=BLU,alto=''),
 3:dict(w=(1350,1240,1150,1085),top=(0,0,-8,-14),cx=.535,bg='#3f86c8',titolo=BIANCO,mese=BLU,alto=''),
 4:dict(w=(1350,1290,1200,1150),top=(0,0,0,0),cx=.495,bg='#b9cfe4',titolo=BLU,mese=BLU,alto='')}
def domenica(d): return d+D.timedelta(6-d.weekday())
def info(g):
 d=D.date.fromisoformat(g['d']);n=g['n'];ini=d
 m=re.search(r'\s*\((\d+)-(\d+) \w+\)$',n)
 if m: ini=d.replace(day=int(m[1]));n=n[:m.start()]
 conf='da confermare' in n;n=re.sub(r'\s*\([^)]*da confermare\)','',n) or 'Gara buggy 1:8'
 p=next((p for p in P if p.get('gare')==g['p']),None);c=''
 if p: c=re.sub(r'^\d{5}\s*','',p['dove'].split(',')[-1].strip()).split('(')[0].strip()
 return dict(conf=conf,ini=ini,d=d,n=n,p=p['nome'] if p else g['p'],c=', '.join(x for x in(c,g['r'] if g['r']!='Da definire' else '') if x))
def gare(dom): return [info(g) for g in G if domenica(D.date.fromisoformat(g['d']))==dom]
def foto(dom):
 w=sorted({domenica(D.date.fromisoformat(g['d'])) for g in G}|{dom});return (sum(DAL<=x<=dom for x in w)-1)%4+1
def pagina(L,k):
 c=FOTO[k];n=min(len(L),4);i=n-1;a=min(x['ini'] for x in L);b=max(x['d'] for x in L)
 gg=str(a.day) if a==b else f'{a.day}-{b.day}';mm=MM[b.month-1] if a.month==b.month else MM[a.month-1][:3]+'-'+MM[b.month-1][:3]
 r=''
 for x in L:
  q='' if (x['ini'],x['d'])==(a,b) else (f" · solo {GG[x['d'].weekday()]} {x['d'].day}" if x['ini']==x['d'] else f" · {x['ini'].day}-{x['d'].day}")
  if x['conf']: q+=' · data da confermare'
  r+=f'<div style="padding:{(0,20,15,13)[i]}px 0;{"border-top:2px solid #ffffff38" if n>1 else ""}"><p class=b style="font-size:calc({(92,62,52,46)[i]}px*var(--z));text-wrap:balance">{e(x["n"])}</p><p style="font-size:{(38,32,29,28)[i]}px;margin-top:{(10,10,5,5)[i]}px;color:#f3d9c4">{e(x["p"])}{" · " if x["c"] else ""}{e(x["c"])}{q}</p></div>'
 w=c['w'][i];lx=max(0,min(w-1080,w*c['cx']-540));s0,s1,s2=((60,76,86),(58,69,80),(54,63,76),(50,59,73))[i]
 if k==1: s0,s1,s2=((52,68,78),(52,68,78),(48,60,72),(48,59,70))[i]
 alto=f'<div class=a style="inset:0;background:linear-gradient({c["alto"]})"></div>' if c['alto'] else ''
 return f'''<!DOCTYPE html><meta charset=utf-8><style>@font-face{{font-family:B;font-weight:700;src:url({S}font/barlow-condensed-latin-700-normal.woff2)}}@font-face{{font-family:D;font-weight:700;src:url({S}font/dm-sans-latin-700-normal.woff2)}}
*{{margin:0;box-sizing:border-box}}body{{--z:1;width:1080px;height:1350px;overflow:hidden;position:relative;font:700 34px/1.2 D;color:#fff;background:{c["bg"]}}}.b{{font-family:B;line-height:.95}}.o{{color:#ff6a2b}}.a{{position:absolute}}</style>
<img class=a src="{(R/f"social/foto/master-{k}.jpg").as_uri()}" style="width:{w}px;left:{-lx:.0f}px;top:{c["top"][i]}px">{alto}<div class=a style="inset:0;background:linear-gradient(#17100a00 {s0}%,#17100ad8 {s1}%,#17100a {s2}%)"></div>
<div class=a style="left:0;right:0;top:44px;text-align:center"><p style="color:{c["titolo"]};font-size:36px">{"La gara" if n==1 else "Le gare"} del weekend</p><div><p class=b style="display:inline-block;font-size:{290 if n<3 else 225}px;line-height:.9;margin-top:14px;padding:0 6px;background:linear-gradient(#ee5218,#ff9d4d);-webkit-background-clip:text;color:transparent">{gg}</p></div><p class=b style="color:{c["mese"]};font-size:{70 if n<3 else 60}px;letter-spacing:.2em;margin:4px 0 0 .2em">{mm.upper()}</p></div>
<div class=a id=l style="left:70px;right:70px;bottom:124px">{r}</div>
<div class=a style="left:70px;right:70px;bottom:44px;display:flex;justify-content:space-between;align-items:baseline"><span class=b style="font-size:50px"><span class=o>RC</span>TRACK</span><span style="font-size:32px">rc-track.com</span></div>
<script>document.fonts.ready.then(()=>{{let z=1;while(l.offsetHeight>{(250,340,385,450)[i]}&&z>.6)document.body.style.setProperty('--z',z-=.02);document.title=l.offsetHeight+' '+l.scrollWidth+' '+z.toFixed(2)}})</script>'''
def crea(lavori):
 """lavori: elenco di (domenica, foto o None, percorso)"""
 with sync_playwright() as q:
  b=q.chromium.launch();g=b.new_page(viewport={'width':1080,'height':1350});tmp=R/'social/_tmp.html'
  for dom,k,out in lavori:
   L=gare(dom)
   if not L: sys.exit(f'Nessuna gara nella settimana di domenica {dom}')
   if len(L)>4: print(f'ATTENZIONE: {len(L)} gare, la locandina ne mostra 4: mettere le altre nel testo del post')
   k=k or foto(dom);tmp.write_text(pagina(L[:4],k),encoding='utf-8');g.goto(tmp.as_uri());g.wait_for_timeout(450)
   Image.open(io.BytesIO(g.screenshot())).convert('RGB').save(out,quality=91);print(out,'foto',k,'gare',len(L),'|',g.title())
  tmp.unlink();b.close()
if __name__=='__main__':
 a=sys.argv[1:];k=None
 if '--foto' in a: i=a.index('--foto');k=int(a[i+1]);del a[i:i+2]
 if not a: sys.exit(__doc__)
 dom=domenica(D.date.fromisoformat(a[0]));o=R/'statici/social';o.mkdir(parents=True,exist_ok=True)
 crea([(dom,k,o/f'{a[1] if len(a)>1 else str(dom)+"-weekend"}.jpg')])
