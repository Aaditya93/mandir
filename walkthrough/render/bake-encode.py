# Clean the baked atlas, give sky, sun and lamps their strength and colour, and write lightmap.jpg. Runs in Blender's Python for NumPy.
# The sun and the sky are read from src/base/baked.js, so the baked bounce always belongs to the live sun. A change there needs only this step (render/bake.sh --mix), not a new bake.
import numpy as np,subprocess,os,json,time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
root=Path(__file__).resolve().parent.parent;src=Path(os.getenv('BAKE_DIR','/tmp/carved-bake'));out=Path(os.getenv('LIGHTMAP',root/'assets/lightmap.jpg'))
E=os.environ.get;nums=lambda s:[float(v) for v in s.split(',')]
import sys;sys.path.insert(0,str(Path(__file__).resolve().parent))
from daylight import SUN,SUN_COLOR,SKY,LAMPS,WARMTH
sun=np.array(SUN_COLOR,'f')*SUN/5.2;sky=np.array(nums(E('SKY_TINT','1,1,1')),'f')*SKY/.41
lamps=np.array(WARMTH,'f')*LAMPS
print('sun',sun.round(3),'sky',sky.round(3),'lamps',lamps.round(3))
t0=time.time()
meta=json.loads((src/'meta.json').read_text());FULL=meta['size']
mask=np.load(src/'mask.npy');rows=min(len(mask),meta['used']+4);mask=mask[:rows]
parts=[]
for name,k in (('sky',sky),('sun',sun),('lamps',lamps)):
 got=lambda h:np.nan_to_num(np.load(src/f'{name}-{h}.npy')[:rows].astype('f'))
 a=got('a')
 if (src/f'{name}-b.npy').exists():b=got('b');parts.append((name,k,(a+b)/2,(a-b)/2))
 else:parts.append((name,k,a,None))
# Measured in the bake: how much of each texel a neighbouring block covers. The covered part is black, so what is left is scaled up to the light on the open part.
measured=(src/'buried.npy').exists()
if measured:
 raw={f'{name}-clean.npy':a for name,_,a,_ in parts}
 cover=np.load(src/'buried.npy')[:rows,:,0].astype('f');open_=(1/(1-np.where(cover<=.5,cover,0)))[...,None]
 parts=[(name,k,a*open_,None if noise is None else noise*open_) for name,k,a,noise in parts]
total=sum((p[2] for p in parts)).max(-1)
print('covered',mask.mean().round(3),'percentiles',np.percentile(total[mask],[1,5,25,50,75,95,99.5]).round(4))
# Texels buried inside a neighbouring block are filled from the clear ones, so walls get neither dark outlines nor light from the far side.
ids=np.full(mask.shape,-1,'i4')
for n,(x,y,w,h) in enumerate(np.fromfile(src/'cells.bin','f').reshape(-1,4).round().astype(int)):ids[y:y+h,x:x+w]=n
AX=[(1,0),(-1,0),(0,1),(0,-1)]
def roll(q,s,d):
 # Row dy and column dx away, without wrapping round.
 dy,dx=d[0]*s,d[1]*s;r=np.zeros_like(q);H,W=q.shape[:2]
 r[max(0,-dy):H-max(0,dy),max(0,-dx):W-max(0,dx)]=q[max(0,dy):H-max(0,-dy),max(0,dx):W-max(0,-dx)];return r
if measured:
 # A texel in a sealed gap may see only fronts, but it gets no light at all. One black texel alone is noise, so its neighbours decide with it.
 around=np.minimum(total,.1)*mask
 for _ in range(3):
  acc=around.copy();n=mask.astype('f')
  for d in AX:k=(roll(ids,1,d)==ids)&roll(mask,1,d);acc+=roll(around,1,d)*k;n+=k
  around=acc/np.maximum(n,1)*mask
 buried=mask&((cover>.5)|(around<.002));clear=mask&~buried;kept=clear.copy()
 print('hidden',round(float(buried[mask].mean()),3),'by cover',round(float((cover[mask]>.5).mean()),3))
else:
 buried=mask&(total<.004);clear=mask&~buried;beside=np.zeros_like(clear)
 for d in AX:beside|=roll(buried,1,d)&(roll(ids,1,d)==ids)
 kept=clear&~beside
# A thin strip that would lose everything keeps what it has.
alive=np.bincount(ids[kept&(ids>=0)],minlength=ids.max()+1)>0;kept|=clear&~alive[ids]
def fill(q,ok):
 f=q*ok[...,None];w=ok.astype('f')
 for i in range(14):
  n=np.zeros_like(w);s=np.zeros_like(f)
  for d in AX:k=(roll(ids,1,d)==ids)*roll(w,1,d);n+=k;s+=roll(f,1,d)*k[...,None]
  new=(w==0)&(n>0)
  if not new.any():break
  f[new]=s[new]/n[new][:,None];w[new]=1
 return f,w>0
# Every surface on its own: averages with growing steps, as far as the difference is no more than the noise there. The noise is known from the two halves of the bake (bake.py).
L=np.array([.2126,.7152,.0722],'f');AROUND=AX+[(1,1),(1,-1),(-1,1),(-1,-1)];STEPS=(1,2,4,8,16)
def clean(lights,own,ok):
 # sight[d]: nothing but clear texels of the same surface on the way. A floor or ceiling runs on under the walls, and the light of one room must not be averaged with the next.
 near=[(roll(own,1,d)==own)&ok&roll(ok,1,d) for d in AROUND];count=np.maximum(ok+sum(k.astype('f') for k in near),1);sight=near;reach=1
 def soft(v,times):
  for _ in range(times):
   acc=v*ok
   for d,k in zip(AROUND,near):acc+=roll(v,1,d)*k
   v=acc/count
  return v
 state=[[q,soft((noise@L)**2*2,3)] for q,noise in lights];keep=float(E('KEEP','3.2'))
 for s,calm in zip(STEPS,(12,5,2,1,1)):
  while reach<s:sight=[k&roll(k,reach,d) for d,k in zip(AROUND,sight)];reach*=2
  for part in state:
   q,var=part
   # Softened values decide what belongs together. Single texels would leave out the bright samples and darken small walls.
   guide=soft(q@L,2);width=1/(keep*np.sqrt(var/calm)+.012*guide+1e-4)
   acc=q.copy();v=var.copy();tot=np.ones_like(guide)
   for d,w in zip(AROUND,sight):
    k=w*np.exp(-np.abs(roll(guide,s,d)-guide)*width)
    if 0 not in d:k*=.7
    acc+=roll(q,s,d)*k[...,None];v+=roll(var,s,d)*k*k;tot+=k
   part[:]=acc/tot[...,None],v/tot**2
 return [q for q,_ in state]
def sweep(lights,own,ok):
 done=[np.zeros_like(q) for q,_ in lights];size=len(own);pad=100
 def work(y):
  a=max(0,y-pad);b=min(size,y+BAND+pad)
  if ok[y:y+BAND].any():
   for out,r in zip(done,clean([(q[a:b],n[a:b]) for q,n in lights],own[a:b],ok[a:b])):r=r[y-a:y-a+BAND];out[y:y+len(r)]=r
 with ThreadPoolExecutor(int(E('THREADS','5'))) as pool:list(pool.map(work,range(0,size,BAND)))
 return done
# Walls are made of many blocks: the piece over a door is not the one beside it. Faces that lie in one plane are laid side by side as in the building and cleaned as one, so no piece gets a brightness of its own.
def planes():
 found={}
 for g in meta['groups']:
  if g['kind']!='BoxGeometry' or not g['baked']:continue
  P=np.fromfile(src/f"{g['id']}.pos",'f').reshape(-1,4,3);U=np.fromfile(src/f"{g['id']}.uv",'f').reshape(-1,4,2)
  # The order of the corners says which side a face looks to, also in a mirrored block.
  T=np.fromfile(src/f"{g['id']}.tri",'u4').reshape(-1,6)[:,:3]%4;r=np.arange(len(P));n=np.cross(P[r,T[:,1]]-P[r,T[:,0]],P[r,T[:,2]]-P[r,T[:,0]]);size=np.linalg.norm(n,axis=1)
  ax=np.abs(n).argmax(1);use=(size>.02)&(np.abs(n[r,ax])>.9999*size)&(np.ptp(P,axis=1).min(1)<1e-3)
  for f in np.flatnonzero(use):
   k=ax[f];found.setdefault((int(k),round(float(P[f,0,k])*200),bool(n[f,k]>0)),[]).append((P[f][:,[i for i in range(3) if i!=k]],U[f]))
 # Only faces that touch belong together.
 for faces in found.values():
  if len(faces)<2:continue
  lo=np.array([p.min(0) for p,_ in faces]);hi=np.array([p.max(0) for p,_ in faces]);who=np.arange(len(faces));left=np.ones(len(faces),bool)
  for first in who:
   if not left[first]:continue
   left[first]=False;group=[first];todo=[first]
   while todo:
    j=todo.pop();near=np.flatnonzero(left&((lo<=hi[j]+.02)&(hi>=lo[j]-.02)).all(1));left[near]=False;group+=near.tolist();todo+=near.tolist()
   if len(group)>1:yield [faces[j] for j in group]
def canvas():
 # at[row,col]: the atlas texel shown there. own: which plane.
 step=.1;sheets=[]
 for faces in planes():
  lo=np.min([p.min(0) for p,_ in faces],0);n=np.ceil((np.max([p.max(0) for p,_ in faces],0)-lo)/step).astype(int)+1;sheet=np.full((n[1],n[0]),-1,'i4')
  for p,u in sorted(faces,key=lambda f:-np.prod(np.ptp(f[0],axis=0))):
   a=np.floor((p.min(0)-lo)/step+.5).astype(int);b=np.maximum(np.floor((p.max(0)-lo)/step+.5).astype(int),a+1);X,Y=np.meshgrid(np.arange(a[0],b[0]),np.arange(a[1],b[1]))
   w=np.stack([X,Y],-1)*step+step/2+lo-p[0];e1=p[1]-p[0];e2=p[2]-p[0];s=np.clip(w@e1/(e1@e1),0,.9999);t=np.clip(w@e2/(e2@e2),0,.9999)
   c=u[0]+s[...,None]*(u[1]-u[0])+t[...,None]*(u[2]-u[0]);low=u.min(0);c=np.minimum(np.floor(c),u.max(0)-1).clip(low).astype(int)
   i=c[...,1]*ids.shape[1]+c[...,0];k=kept.ravel()[i.clip(0,kept.size-1)]&(c[...,1]<rows)
   part=sheet[a[1]:b[1],a[0]:b[0]];i=i[:part.shape[0],:part.shape[1]];k=k[:part.shape[0],:part.shape[1]];part[k]=i[k]
  if (sheet>=0).any():sheets.append(sheet if sheet.shape[0]<=sheet.shape[1] else sheet.T)
 W=max(2400,max(s.shape[1] for s in sheets)+1);sheets.sort(key=lambda s:-s.shape[0]);x=y=high=0;spot=[]
 for s in sheets:
  if x+s.shape[1]+1>W:x=0;y+=high;high=0
  spot.append((y,x));x+=s.shape[1]+1;high=max(high,s.shape[0]+1)
 at=np.full((y+high,W),-1,'i4');own=np.full(at.shape,-1,'i4')
 for n,(s,(y,x)) in enumerate(zip(sheets,spot)):at[y:y+s.shape[0],x:x+s.shape[1]]=s;own[y:y+s.shape[0],x:x+s.shape[1]]=n
 print('planes',len(sheets),'canvas',at.shape,'filled',round(float((at>=0).mean()),2),round(time.time()-t0),'s',flush=True);return at,own
def slivers(done,raw):
 # A rim between beads or the edge of a slab may be covered by nine tenths and still show. What light its open parts got, divided by how much is open, gathered from as few neighbours as give a steady value.
 share=np.where(kept|((cover>.5)&(cover<.97)&mask),1-cover,0).astype('f');share[kept]=1;num=np.where(kept[...,None],done,raw*(share>0)[...,None]);res=done.copy();got=kept.copy()
 for step in (1,1,2,4):
  n=share.copy();q=num.copy()
  for d in AX:k=roll(ids,step,d)==ids;n+=roll(share,step,d)*k;q+=roll(num,step,d)*k[...,None]
  share,num=n,q;new=~got&(cover<.97)&(cover>.5)&mask&(share>1.5);res[new]=num[new]/share[new][:,None];got|=new
 return res,got
def contact(q):
 # Where two blocks nearly touch, the light dies away within a texel or two and leaves a black smear, far larger than the gap itself. Next to a covered texel the shade stops at two fifths of what the surface has around it.
 hidden=mask&~kept;near=hidden.copy()
 for _ in range(3):
  n=near.copy()
  for d in AX:n|=roll(near,1,d)&(roll(ids,1,d)==ids)
  near=n
 w=kept.astype('f');v=q*w[...,None]
 for step in (1,2,4,2,1):
  n=w.copy();m=v.copy()
  for d in AX:k=(roll(ids,step,d)==ids).astype('f');n+=roll(w,step,d)*k;m+=roll(v,step,d)*k[...,None]
  w,v=n,m
 near&=kept;r=q.copy();r[near]=np.maximum(q,.4*v/np.maximum(w,1e-6)[...,None])[near];return r
def nearby(q,known):
 # Surfaces with no light of their own, such as the bottom of a joint: half of what the surfaces round them have.
 n=ids.max()+1;at=np.zeros((n,3));count=np.zeros(n)
 for g in meta['groups']:
  if not g['baked']:continue
  P=np.fromfile(src/f"{g['id']}.pos",'f').reshape(-1,3);U=np.fromfile(src/f"{g['id']}.uv",'f').reshape(-1,2);T=np.fromfile(src/f"{g['id']}.tri",'u4').reshape(-1,3)
  c=U[T].mean(1).astype(int);y=c[:,1].clip(0,rows-1);i=ids[y,c[:,0].clip(0,ids.shape[1]-1)];ok=i>=0;p=P[T].mean(1)
  count+=np.bincount(i[ok],minlength=n)
  for a in range(3):at[:,a]+=np.bincount(i[ok],p[ok,a],minlength=n)
 at/=np.maximum(count,1)[:,None];use=known&(ids>=0);sure=np.bincount(ids[use],minlength=n);mean=np.stack([np.bincount(ids[use],q[...,a][use],minlength=n) for a in range(3)],1)/np.maximum(sure,1)[:,None]
 has=(sure>0)&(count>0);need=(sure==0)&(count>0);around=None;closed=mask&~kept;print('surfaces lit by their neighbours',int(need.sum()),flush=True)
 for size in (.5,1,2,5):
  key=lambda p:np.floor(p/size).astype('i8')@np.array([1,1<<20,1<<40]);base=np.sort(np.unique(key(at[has])));slot=np.searchsorted(base,key(at[has]));w=np.bincount(slot,minlength=len(base));v=np.stack([np.bincount(slot,mean[has][:,a],minlength=len(base)) for a in range(3)],1)
  if size==1:
   sw=np.zeros(n);sv=np.zeros((n,3))
   for o in np.ndindex(3,3,3):k=key(at+(np.array(o)-1)*size);j=np.searchsorted(base,k).clip(0,len(base)-1);hit=base[j]==k;sw+=w[j]*hit;sv+=v[j]*hit[:,None]
   around=sv/np.maximum(sw,1)[:,None]
  who=np.flatnonzero(need);sw=np.zeros(len(who));sv=np.zeros((len(who),3))
  for o in np.ndindex(3,3,3):
   k=key(at[who]+(np.array(o)-1)*size);j=np.searchsorted(base,k).clip(0,len(base)-1);hit=base[j]==k;sw+=w[j]*hit;sv+=v[j]*hit[:,None]
  ok=sw>=3;mean[who[ok]]=sv[ok]/sw[ok][:,None]*.5;need[who[ok]]=False
 lost=(sure==0)&(count>0)&~need;sel=(ids>=0)&~known&lost[ids];q[sel]=mean[ids[sel]];known=known|sel
 # The sides of a slot between two blocks: mostly covered, and what is open gets next to nothing. They stay dark, but never blacker than an eighth of what is round them.
 if around is not None:tight=has&(np.bincount(ids[closed],minlength=n)>.3*np.bincount(ids[ids>=0],minlength=n));sel=(ids>=0)&tight[ids]&known;q[sel]=np.maximum(q[sel],around[ids[sel]]*.125)
 return q,known
BAND=512;light=np.zeros((rows,ids.shape[1],3),'f')
# The cleaned light is kept, so a new balance takes seconds.
stores=[src/f'{name}-clean.npy' for name,*_ in parts];newest=max([Path(__file__).stat().st_mtime]+[(src/f'{name}-a.npy').stat().st_mtime for name,*_ in parts])
if not all(p.exists() and p.stat().st_mtime>newest for p in stores):
 lights=[]
 for name,k,q,noise in parts:
  if noise is None:
   # A draft has no second half: what differs from the clear texels around it counts as noise.
   n=np.zeros(kept.shape,'f');m=np.zeros_like(q)
   for d in AX:k4=((roll(ids,1,d)==ids)&roll(kept,1,d)).astype('f');n+=k4;m+=roll(q,1,d)*k4[...,None]
   noise=np.where((n>0)[...,None],(q-m/np.maximum(n,1)[...,None])*.9,0)
  lights.append((q,(noise*kept[...,None]).astype('f')));print(name,'noise',round(float(np.abs(lights[-1][1]@L)[kept].mean()),4),'of',round(float((q@L)[kept].mean()),4),flush=True)
 done=sweep(lights,ids,kept);print('surfaces clean',round(time.time()-t0),'s',flush=True)
 at,own=canvas();ok=at>=0;i=at.clip(0);seen=at[ok];n=np.bincount(seen,minlength=kept.size);shown=n>0
 flat=sweep([tuple(v.reshape(-1,3)[i]*ok[...,None] for v in pair) for pair in lights],own,ok);print('planes clean',round(time.time()-t0),'s',flush=True)
 for d,f,p in zip(done,flat,stores):
  # Back to the atlas. A texel shown more than once gets the mean, one that is not shown keeps its own result.
  d=d.reshape(-1,3)
  for c in range(3):v=np.bincount(seen,f[...,c][ok],minlength=kept.size);d[shown,c]=v[shown]/n[shown]
  # The hidden texels are filled last.
  d=d.reshape(rows,-1,3);good=kept
  if measured:
   rim,near=fill(contact(d),kept);d,good=slivers(d,raw[p.name]);d[near]=np.maximum(d,np.where(kept,1,.55)[...,None]*rim)[near];good=(good|near)&(d.max(-1)>0)
  d,good=fill(d,good)
  if measured:d,good=nearby(d,good)
  np.save(p,d.astype('f2'))
for (name,k,*_),p in zip(parts,stores):light+=np.load(p).astype('f')*k
known=light.max(-1)>0
light[~known|(ids<0)]=(.10,.09,.078)
np.save(src/'light.npy',light.astype('f2'))
# Deep shade may be lifted a little. Real photographs keep it dark, so the default is small.
l=light.sum(-1,keepdims=True)/3;light=light*(1+float(E('LIFT','.15'))*np.exp(-l/.05))
e=np.clip(np.log(np.maximum(light,1e-6)/.004)/np.log(3/.004),0,1)
rgb=(e*255+.5).astype('u1')
if len(rgb)<FULL:rgb=np.concatenate([rgb,np.full((FULL-len(rgb),FULL,3),rgb[-1,-1],'u1')])
(src/'l.ppm').write_bytes(b'P6\n%d %d\n255\n'%(rgb.shape[1],rgb.shape[0])+rgb.tobytes())
# Full colour resolution. Halved chroma would mix the tint of neighbouring tiles.
subprocess.run(['/opt/homebrew/bin/ffmpeg','-v','error','-y','-i',str(src/'l.ppm'),'-pix_fmt','yuvj444p','-qmin','1','-q:v',E('Q','2'),str(out)],check=True)
print('size',out.stat().st_size,round(time.time()-t0),'s')
