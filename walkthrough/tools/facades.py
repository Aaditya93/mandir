# One-off: turns the exterior artwork (generated with GPT Astra, kept in the git-ignored reference/exterior/textures) into the textures of src/carved/facade.js.
# Writes assets/finishes/facade_*.jpg. In a _n file red and green hold the slope of the surface and blue holds how open it lies: 1 on the face, 0 at the bottom of a hollow.
# Run: uv run --no-project --with pillow --with numpy --with scipy python tools/facades.py [folder with the artwork]
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
HERE=Path(__file__).resolve().parent.parent
SRC=Path(sys.argv[1]) if len(sys.argv)>1 else HERE.parent/'reference/exterior/textures'
OUT=HERE/'assets/finishes'
def load(n,size,mode='RGB'):return np.asarray(Image.open(SRC/f'{n}.png').convert(mode).resize(size,Image.LANCZOS),'f')/255
def save(n,a,q=86):
 Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(OUT/f'{n}.jpg',quality=q,optimize=True,subsampling=0 if n.endswith('_n') else 2);print(n,a.shape[1::-1],(OUT/f'{n}.jpg').stat().st_size//1024,'KB')
def blur(a,s,wrap=True):return nd.gaussian_filter(a,(s,s)+(0,)*(a.ndim-2),mode='wrap' if wrap else 'nearest')
def close(a,m,axes=(0,1)):
 # Fades each edge into its opposite one over m pixels, so that the picture repeats without a seam.
 for ax in axes:
  a=np.moveaxis(a,ax,0).copy();n=len(a);t=np.linspace(.5,1,m).reshape((m,)+(1,)*(a.ndim-1));lo,hi=a[:m].copy(),a[n-m:][::-1].copy()
  a[:m]=lo*t+hi*(1-t);a[n-m:]=(hi*t+lo*(1-t))[::-1];a=np.moveaxis(a,0,ax)
 return a
def tilt(h,k,open_,wrap=True):
 # h: height, 1 is the face. k: how steep one unit of height over one pixel is.
 r=np.roll if wrap else lambda a,s,ax:np.take(a,np.clip(np.arange(a.shape[ax])-s,0,a.shape[ax]-1),ax)
 x=(r(h,1,1)-r(h,-1,1))*k;y=(r(h,-1,0)-r(h,1,0))*k;l=np.sqrt(x*x+y*y+1);return np.stack([x/l*.5+.5,y/l*.5+.5,open_],-1)
def ashlar():
 c=close(load('ashlar',(1024,1024)),6);g=c@np.array([.3,.6,.1],'f');low=blur(c,150);c=np.clip(c*(c.mean((0,1))/low)**.6,0,1)
 joint=np.clip((blur(g,9)-blur(g,.8)-.07)/.16,0,1);h=blur(g-blur(g,14),.7)*1.0-joint*.35;save('facade_ashlar',c);save('facade_ashlar_n',tilt(h,2.2,1-joint*.9),88)
def frieze():
 # The flowers fill the band: some of the empty blue above and below them is left out.
 a=close(load('frieze',(1536,512)),10,(1,));save('facade_frieze',np.concatenate([a[24:62],a[138:362],a[450:488]]),88)
def vine():
 h=close(load('spandrel-height',(1024,512),'L'),8,(1,));h=blur(h,1.);save('facade_vine_n',tilt(h,8,np.clip(.2+.8*h,0,1)),88)
def path():
 c=close(load('footpath',(1024,1024)),5);low=blur(c,170);save('facade_path',np.clip(c*(c.mean((0,1))/low)**.7,0,1))
def jali():
 m=close(load('jali-mask',(1024,1024),'L'),4);m=np.clip((blur(m,7)-.30)/.10,0,1);h=blur(m,3.2)*.6+blur(m,1.2)*.4;save('facade_jali_n',tilt(h,7,m),88)
def tree():
 h=blur(load('tree-broad-height',(768,960),'L'),1.2,False);h=np.clip((h-.03)/(np.percentile(h,99.5)-.03),0,1);save('facade_tree_n',tilt(h,9,np.clip(.30+.70*h**.6,0,1),False),88)
for f in (ashlar,frieze,path,jali,vine,tree):
 try:f()
 except FileNotFoundError as e:print('not there yet:',Path(e.filename).name)
