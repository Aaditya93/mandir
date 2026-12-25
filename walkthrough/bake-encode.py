# Clean the baked atlas and write lightmap.jpg. Runs in Blender's Python for NumPy.
import numpy as np,subprocess,sys,os
from pathlib import Path
root=Path(__file__).parent;src=Path(os.getenv('BAKE_DIR','/tmp/pvtrace/bake'));RANGE=2.5;out=Path(os.getenv('LIGHTMAP',root/'lightmap.jpg'))
a=np.load(src/'light.npy').astype('f');ok=np.load(src/'mask.npy')
FULL=a.shape[0]
if os.getenv('ENC')=='log':
 # Work only on the rows in use.
 import json;rows=min(FULL,json.loads((src/'meta.json').read_text())['used']+4);a=a[:rows].copy();ok=ok[:rows].copy()
lum=a.max(-1)
print('covered',ok.mean().round(3),'percentiles',np.percentile(lum[ok],[1,5,25,50,75,95,99.5]).round(4))
# Texels buried inside a neighbouring block are black. Fill them from visible neighbours so they do not draw dark outlines.
ok&=lum>.004
np.nan_to_num(a,copy=False)
if (src/'cells.bin').exists() and os.getenv('ENC')=='log':
 # Clean each surface on its own: fill hidden texels, then average along the surface while keeping real shadow edges.
 ids=np.full(a.shape[:2],-1,'i4')
 for n,(x,y,w,h) in enumerate(np.fromfile(src/'cells.bin','f').reshape(-1,4).round().astype(int)):ids[y:y+h,x:x+w]=n
 def pairs(step):
  for ax in (0,1):
   for d in (-step,step):yield lambda q,d=d,ax=ax:np.roll(q,d,ax)
 fill=a*ok[...,None];w=ok.astype('f')
 for i in range(12):
  n=np.zeros_like(w);f=np.zeros_like(fill)
  for r in pairs(1):k=(r(ids)==ids)*r(w);n+=k;f+=r(fill)*k[...,None]
  new=(w==0)&(n>0)
  if not new.any():break
  fill[new]=f[new]/n[new][:,None];w[new]=1
 fill[w==0]=(.10,.09,.078);fill[ids<0]=(.10,.09,.078)
 # The first passes are plain averages, which settles speckle without a bias toward dark or light.
 for step,sig in ((1,9),(1,9),(2,.7),(3,.45),(5,.3),(2,.25),(1,.25)):
  g=np.log(fill.sum(-1)+.004);acc=fill.copy();tot=np.ones_like(g)
  for r in pairs(step):
   k=(r(ids)==ids)*np.exp(-((r(g)-g)/sig)**2);acc+=r(fill)*k[...,None];tot+=k
  fill=acc/tot[...,None]
 os.environ['SMOOTH']=''
else:
 def blur(x):
  y=x.copy();y[1:]+=x[:-1];y[:-1]+=x[1:];y[:,1:]+=x[:,:-1];y[:,:-1]+=x[:,1:];return y
 fill=a*ok[...,None];w=ok.astype('f')
 for i in range(10):
  n=blur(w);f=blur(fill);new=(w==0)&(n>0)
  fill[new]=f[new]/n[new][:,None];w[new]=1
 # Slivers of otherwise buried faces, such as narrow ledges, get a neutral shade rather than black.
 fill[w==0]=(.17,.15,.125)
# Light noise removal. Only similar neighbours are averaged, so tiles, contact shadows and lamp pools stay separate.
for step in [int(v) for v in os.getenv('SMOOTH','1,2,1').split(',') if v]:
 g=np.log(fill.sum(-1)+.01);hue=fill/(fill.sum(-1,keepdims=True)+1e-4);acc=fill.copy();tot=np.ones_like(g)
 for ax in (0,1):
  for d in (-step,step):
   q=np.roll(fill,d,ax);h=np.roll(hue,d,ax);k=np.exp(-((np.roll(g,d,ax)-g)/.16)**2-(((h-hue)**2).sum(-1))/float(os.getenv('HUE','.0016')))
   acc+=q*k[...,None];tot+=k
 fill=acc/tot[...,None]
if os.getenv('ENC')=='log':
 # Shade keeps the same relative precision as sunlight. Deep shade is lifted a little, as the eye does.
 l=fill.sum(-1,keepdims=True)/3;fill=fill*(1+float(os.getenv('LIFT','0'))*np.exp(-l/.09))
 e=np.clip(np.log(np.maximum(fill,1e-6)/.004)/np.log(3/.004),0,1)
else:e=np.sqrt(np.clip(fill/RANGE,0,1))
rgb=(e*255+.5).astype('u1')
if len(rgb)<FULL:rgb=np.concatenate([rgb,np.full((FULL-len(rgb),FULL,3),rgb[-1,-1],'u1')])
(src/'l.ppm').write_bytes(b'P6\n%d %d\n255\n'%(rgb.shape[1],rgb.shape[0])+rgb.tobytes())
# Full colour resolution. Halved chroma would mix the tint of neighbouring tiles.
subprocess.run(['/opt/homebrew/bin/ffmpeg','-v','error','-y','-i',str(src/'l.ppm'),'-pix_fmt','yuvj444p','-q:v',os.getenv('Q','3'),str(out)],check=True)
print('size',out.stat().st_size)
