# One-off: makes the texture sets of src/base/surface.js in ../assets/finishes. Each set is NAME.jpg (colour), NAME_n.jpg (normal, OpenGL)
# and NAME_orm.jpg (red occlusion, green roughness, blue metalness), and tiles without a seam.
# Photographed sets come from Poly Haven (CC0). Marble, dressed stone, leaf gold, brass and steel are drawn here from periodic noise.
# The cloths, the rug and the bedding of the stone start from generated pictures (Sol) that lie in CACHE_DIR/sol; their relief and roughness are worked out here.
# It overwrites those files and prints the rows for SETS in surface.js.
# Run: uv run --no-project --with pillow --with numpy --with scipy python tools/surfaces.py CACHE_DIR [name ...]   (needs curl and internet)
import json,subprocess as sp,sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
OUT=Path(__file__).resolve().parent.parent/'assets'/'finishes'
CACHE=Path(sys.argv[1]);CACHE.mkdir(parents=True,exist_ok=True)
lin=lambda a:np.where(a<.04045,a/12.92,((a+.055)/1.055)**2.4)
srgb=lambda a:np.where(a<.0031308,a*12.92,1.055*np.clip(a,1e-9,1)**(1/2.4)-.055)
lum=lambda a:a@np.array([.2126,.7152,.0722])
def fetch(asset,kind,res):
 f=CACHE/f'{asset}-{kind}-{res}.jpg'
 if not f.exists():
  d=json.loads(sp.check_output(['curl','--retry','2','-fsSL','https://api.polyhaven.com/files/'+asset]))
  sp.check_call(['curl','--retry','2','-fsSL',d[kind][res]['jpg']['url'],'-o',str(f)])
 im=Image.open(f).convert('RGB');return np.asarray(im if im.size==(1024,1024) else im.resize((1024,1024),3),'f')/255
def blur(a,s):return nd.gaussian_filter(a,(s,s)+(0,)*(a.ndim-2),mode='wrap')
def shrink(a,n):
 k=a.shape[0]//n;return a if k<=1 else a.reshape(n,k,n,k,-1).mean((1,3)).squeeze()
def even(c,keep):
 # Broad differences in brightness and colour are mostly the light in the photograph, and they show the repeat.
 low=blur(c,c.shape[0]/14);return c*(c.mean((0,1))/np.maximum(low,1e-4))**(1-keep)
def slopes(h,mm):
 # A normal map from a height in millimetres; mm is the size of one pixel. Rows run down, so green is up for a rising row.
 x=(np.roll(h,1,1)-np.roll(h,-1,1))/(2*mm);y=(np.roll(h,-1,0)-np.roll(h,1,0))/(2*mm);l=np.sqrt(x*x+y*y+1);return np.stack([x/l,y/l,1/l],-1)*.5+.5
def save(name,metres,c,n,o,size=1024,small=512,q=(84,88,84)):
 # Without n the set has no normal map: polish shows in the roughness alone, and one read is saved.
 for a,e,s,k in ((srgb(np.clip(c,0,1)),'',size,q[0]),(n,'_n',size,q[1]),(o,'_orm',small,q[2])):
  if a is None:continue
  Image.fromarray((np.clip(shrink(a,s),0,1)*255+.5).astype('u1')).save(OUT/f'{name}{e}.jpg',quality=k,optimize=True,subsampling=0 if e=='_n' else 2)
 m,r=c.mean((0,1)),o[...,1].mean();ends=['','_orm']+['_n']*(n is not None);kb=sum((OUT/f'{name}{e}.jpg').stat().st_size for e in ends)//1024
 print(f"['{name}',"+(f"'{name}_n'" if n is not None else 'null')+f",'{name}_orm',[{','.join('%.4f'%v for v in m)}],{r:.3f},{metres}]  {kb} KB",flush=True)
N=1024
rng=np.random.default_rng
def noise(seed,lo,hi,slope=1.,ax=1.,ay=1.):
 # Periodic noise with waves between lo and hi per tile; ax and ay stretch it along the picture's axes. Mean 0, spread 1.
 f=np.fft.rfft2(rng(seed).standard_normal((N,N)));y=np.fft.fftfreq(N)[:,None]*N*ay;x=np.fft.rfftfreq(N)[None]*N*ax;r=np.hypot(x,y);g=np.where(r>0,np.maximum(r,1e-3)**-slope,0)*np.exp(-(r/hi)**4)*(1-np.exp(-(r/lo)**4))
 a=np.fft.irfft2(f*g,s=(N,N));return (a-a.mean())/a.std()
Y,X=np.mgrid[0:N,0:N].astype('f')
def warp(a,dx,dy):return nd.map_coordinates(a,[Y+dy,X+dx],order=1,mode='grid-wrap')
step=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
stack=lambda *k:np.stack([np.broadcast_to(v,(N,N)) for v in k],-1)
def photo(name,asset,metres,keep=.35,turn=0,soft=1.,res='1k'):
 def go():
  c,n,o=lin(fetch(asset,'Diffuse',res)),fetch(asset,'nor_gl',res),fetch(asset,'arm',res)
  if turn:c,n,o=(np.rot90(a) for a in (c,n,o));n=np.stack([1-n[...,1],n[...,0],n[...,2]],-1)
  save(name,metres,even(c,keep),n,o)
 return go
def marble():
 # White Makrana marble: a milky ground, faint grey drifts and a few soft veins that run one way, thin out and end. 1.8 m a tile.
 # The noise is stretched along the picture's x, so its lines run on instead of closing into loops.
 w1,w2=noise(1,1,6,1.6)*30,noise(2,1,6,1.6)*30;f=noise(4,8,40,1.4)*1.6
 drift=warp(noise(5,1.5,18,1.3,.45,1.7),w1,w2);v=np.zeros((N,N))
 for s,wide,deep,lo in ((11,.055,.55,2),(12,.040,.40,4),(13,.030,.28,7)):
  a=warp(noise(s,1,lo+1,1.,2.6,.55),w1,w2+f);g=np.hypot(np.gradient(a,axis=0),np.gradient(a,axis=1))*60+.35;d=np.abs(a)/g
  there=step(.35,1.7,warp(noise(s+20,1,5,1.3),w2,w1));v=np.maximum(v,deep*there*(.7*np.exp(-(d/wide)**2)+.45*np.exp(-(d/(wide*5))**2)))
 v=blur(v,1.2);grey=.016*np.tanh(drift*.8)+.30*v+.007*noise(7,60,400,.6)
 c=.80*(1-grey)[...,None]*np.array([1,.992,.972])+(v*.010)[...,None]*np.array([-1,0,1.2])
 o=stack(1,.30+.030*noise(9,2,40,1.1)+.04*v+.012*noise(10,80,500,.4),0)
 # Encode shallow relief at 4x strength so JPEG retains the polish. The shader undoes this gain.
 h=.024*noise(7,60,400,.6)+.06*noise(9,2,40,1.1)-.15*v
 save('white_marble',1.8,c,slopes(4*h,1800/N),o,q=(84,94,84))
def stone():
 # Pink sandstone dressed by hand: fine grain, faint bedding, and short strokes of a flat chisel in changing directions. 0.9 m a tile.
 r=rng(5);h=np.zeros((N,N),'f');turn=.95+.28*noise(31,1,5,1.5);px=900/N
 for _ in range(5200):
  x0,y0=r.uniform(0,N,2);a=turn[int(y0)%N,int(x0)%N]+r.normal(0,.09);L,w,d=r.uniform(10,26)/px,r.uniform(1.5,3.0)/px,r.uniform(.05,.20)
  R=int(L/2+w+2);u,v=np.meshgrid(np.arange(-R,R+1),np.arange(-R,R+1));p,q=u*np.cos(a)+v*np.sin(a),-u*np.sin(a)+v*np.cos(a)
  s=-d*np.exp(-(q/w)**2*1.4)*step(L/2+1.5,L/2-4,np.abs(p))*(1+.5*p/L);iy,ix=(np.arange(-R,R+1)+int(y0))%N,(np.arange(-R,R+1)+int(x0))%N
  k=np.ix_(iy,ix);h[k]=np.minimum(h[k],s)+.18*np.maximum(h[k],s)
 grain,pit=noise(32,120,512,.15),step(2.0,3.1,noise(33,60,260,.4));worn=step(-.9,1.1,noise(36,1,7,1.4))
 h=h*(.35+.65*worn)+.035*grain-.30*pit+.05*noise(34,4,40,1.2)
 bed=noise(35,3,40,1.3,.7,1.5);tone=1+.022*bed+.045*noise(37,2,14,1.3)+.060*grain-.22*pit+.28*np.clip(h-blur(h,5),-.3,.3)
 b=drawn('pink-stone-smooth');b=b/b.mean((0,1));b=(b/blur(b,200))**.8
 rust=noise(38,2,24,1.3);c=.45*tone[...,None]*b*np.stack([1+.012*rust,1-.004*rust,1-.022*rust],-1)*np.array([1.10,.98,.90])
 o=stack(np.clip(1-1.5*np.clip(blur(h,7)-h,0,1),.4,1),np.clip(.74+.05*grain+.02*bed-.05*(1-worn),0,1),0);save('dressed_stone',.9,c,slopes(h*2.2,px),o)
def leaf():
 # Gold leaf laid by hand: overlapping sheets of 8 cm, fine wrinkles, and a little of the red ground where it is rubbed. 0.64 m a tile.
 r=rng(8);px=640/N;k=N//8;tone=np.zeros((N,N));edge=np.zeros((N,N))
 for j in range(8):
  for i in range(8):
   cx,cy=(i+.5+r.normal(0,.05))*k,(j+.5+r.normal(0,.05))*k;a=r.normal(0,.05);u=(X-cx+N/2)%N-N/2;v=(Y-cy+N/2)%N-N/2;p,q=u*np.cos(a)+v*np.sin(a),-u*np.sin(a)+v*np.cos(a)
   d=k*.545-np.maximum(np.abs(p),np.abs(q))+1.3*noise(100+(i+j*8)%7,20,120,1.)*1.;on=step(0,1.2,d);tone=tone*(1-on)+r.normal(0,1)*on;edge=np.maximum(edge*(1-on),np.exp(-(d/1.6)**2))
 wr=np.abs(noise(41,5,60,1.1));crease=np.exp(-(wr/.05)**2);worn=.6*step(2.2,3.4,noise(42,10,200,.9)+1.0*edge)
 h=.05*edge+.10*crease+.16*noise(43,8,60,1.6);g=np.array([1.0,.72,.31])*.90*(1+.035*tone+.02*noise(44,2,30,1.2))[...,None]
 c=g*(1-worn*.5)[...,None]+np.array([.30,.07,.03])*(worn*.5)[...,None]
 save('gold_leaf',.64,c,slopes(h,px),stack(1-.25*crease,np.clip(.33+.05*tone+.07*edge+.05*noise(45,3,60,1.1)+.25*worn,0,1),1-.55*worn),512,512)
def brass():
 # Lamp brass, polished by hand: fine rubbing marks in all directions and a soft bloom. 0.5 m a tile.
 h=sum(noise(50+i,30,500,.6,*k) for i,k in enumerate(((.12,1.6),(1.6,.12),(.5,1.1))));bloom=noise(54,1,12,1.5)
 c=np.array([.88,.62,.27])*(1+.035*bloom+.012*h)[...,None];save('brass',.5,c,slopes(.065*h,500/N),stack(1,np.clip(.27+.055*bloom+.018*h,0,1),1),512,512)
def steel():
 # Brushed steel, brushed along the picture's x. 0.5 m a tile.
 h=noise(60,20,512,.25,.012,1.)+.4*noise(61,8,200,.6,.02,1.);c=np.array([.60,.605,.61])*(1+.02*h+.015*noise(62,1,8,1.4))[...,None]
 save('brushed_steel',.5,c,None,stack(1,np.clip(.34+.025*h+.02*noise(63,1,10,1.4),0,1),1),512,512)
def drawn(name):
 # A generated picture at 1024 px. It wraps round while it is resized, so no seam comes in.
 im=Image.open(CACHE/'sol'/(name+'.png')).convert('RGB');w=im.size[0];a=np.asarray(im,'f')/255;p=32;a=np.pad(a,((p,p),(p,p),(0,0)),'wrap');k=(w+2*p)/w
 b=Image.fromarray((a*255).astype('u1')).resize((round(N*k),)*2,3);o=(b.size[0]-N)//2;return lin(np.asarray(b,'f')[o:o+N,o:o+N]/255)
def cloth(name,source,metres,rough,depth,grey=True):
 def go():
  c=even(drawn(source),.15);l=lum(c);l=l/l.mean();h=blur(l,.8)-blur(l,14);px=metres*1000/N
  if grey:c=(l*.42)[...,None]*(1+.3*(c/np.maximum(lum(c),1e-4)[...,None]/(c/np.maximum(lum(c),1e-4)[...,None]).mean((0,1))-1))
  save(name,metres,c,slopes(h*depth,px),stack(np.clip(1+1.1*(blur(l,1)-blur(l,8)),.45,1),np.clip(rough-.12*h,0,1),0))
 return go
JOBS={'lime_plaster':photo('lime_plaster','beige_wall_001',3,.3),'teak_veneer':photo('teak_veneer','teak_veneer',1,.6,1),
 'asphalt':photo('asphalt','asphalt_04',4.04,.45),'soil':photo('soil','dirt_floor',2.07,.4),'bark':photo('bark','bark_brown_02',1,.5),
 'linen':photo('linen','rough_linen',.27,.2),'woven_asana':cloth('woven_asana','asana-weave',.20,.86,1.2),'dhurrie':cloth('dhurrie','dhurrie-weave',.40,.88,1.0),'rug_pile':cloth('rug_pile','rug-pile-maroon',.50,.93,1.1),'banner_silk':cloth('banner_silk','banner-silk',.40,.45,.35),'white_marble':marble,'dressed_stone':stone,'gold_leaf':leaf,'brass':brass,'brushed_steel':steel}
if __name__=='__main__':
 for n in sys.argv[2:] or JOBS:JOBS[n]()
