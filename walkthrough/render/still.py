# Realistic still pictures of the model in Cycles, with finer finishes and natural light than the walkthrough.
# First: FURNISHED=1 node build.mjs --bake && node render/tour-export.mjs
# Then:  FINE=<folder of 4k Poly Haven files> OUT=<folder> one-blender -b -P render/still.py -- entrance dining
# WIDTH and SPP set size and quality. It builds the scene with the first part of tour.py, then changes only finishes, light and loose furniture.
import bpy,numpy as np,json,math,os,sys,time
from pathlib import Path
from mathutils import Vector
here=Path(__file__).resolve().parent;SRC=Path('/tmp/carved-tour');FINE=Path(os.environ['FINE']);OUT=Path(os.environ['OUT'])
WIDTH=int(os.getenv('WIDTH','1920'));SPP=int(os.getenv('SPP','160'))
# box: the part of the site to keep (x, height, z in model metres). eye and aim in the same order.
VIEWS={
 'entrance':dict(box=((-34,-1,-46),(66,40,48)),eye=(25.6,1.75,34.2),aim=(20.0,7.6,10),lens=24,f=8,focus=17,sun=5.0,sky=.55,lamp=26,ev=.0),
 'dining':dict(box=((40,-1,-34),(84,14,14)),eye=(54.75,1.95,-3.55),aim=(52.75,1.45,-13),lens=24,f=4,focus=3.6,sun=5.2,sky=2.2,lamp=1.5,ev=3.1)}
name=sys.argv[sys.argv.index('--')+1];V=VIEWS[name]
for k in ('sun','sky','lamp','ev'):V[k]=float(os.getenv(k.upper(),V[k]))
rng=np.random.default_rng(7);lo,hi=map(np.array,V['box'])
def fine(n,part='diff'):
 return FINE/f'{n}_{part}_4k.jpg'
# ---- Geometry: keep what is near, give each piece its own random number and a grain that runs along its longest side.
meta=json.loads((SRC/'meta.json').read_text());MATS=meta['materials'];kept={}
def boxes(p):
 """Grain coordinates of box pieces, p is (pieces, 24, 3)."""
 X=p[:,17]-p[:,16];Y=p[:,18]-p[:,16];Z=p[:,1]-p[:,0];L=np.stack([np.linalg.norm(e,axis=1) for e in (X,Y,Z)],1)+1e-9
 A=np.stack([X,Y,Z],1)/L[...,None];c=np.einsum('nvk,nak->nva',p-p.mean(1,keepdims=True),A);long=L.argmax(1);uv=np.zeros((len(p),24,2),'f')
 for face in range(6):
  axis=(0,1,2)[face//2];rest=[a for a in range(3) if a!=axis];v=slice(face*4,face*4+4)
  for i in range(len(p)):
   g,w=(rest if rest[0]==long[i] or (rest[1]!=long[i] and L[i,rest[0]]>=L[i,rest[1]]) else rest[::-1])
   uv[i,v,0]=c[i,v,w];uv[i,v,1]=c[i,v,g]
 return uv+rng.random((len(p),1,2)).astype('f')*5
seats=None
if name=='dining':
 for g in meta['groups']:
  if g['n']!=24:continue
  p=np.fromfile(SRC/f"{g['id']}.pos",'f').reshape(-1,24,3);size=np.ptp(p,axis=1);c=p.mean(1)
  k=(abs(size-[.44,.05,.42])<.004).all(1)&(c>lo).all(1)&(c<hi).all(1)
  if k.sum()>20:seats=c[k];break
 print('chairs',len(seats),flush=True)
 turn=rng.normal(0,.10,len(seats));push=rng.normal(0,.03,(len(seats),2));out=rng.random(len(seats))<.22
 # A few chairs are left pulled out from the table. Tables stand 2.656 m apart, so the nearest one tells which way is out.
 rows=-20.98+2.656*np.arange(8);way=np.sign(seats[:,2]-rows[abs(seats[:,2:3]-rows).argmin(1)]);push[out,1]+=way[out]*rng.uniform(.10,.24,out.sum());turn[out]+=rng.normal(0,.28,out.sum())
def loosen(p,nor):
 c=p.mean(1);size=np.ptp(p,axis=1)
 for i in np.where((size.max(1)<.6)&(c[:,1]<1.45)&(c[:,1]>.4))[0]:
  d=abs(seats[:,[0,2]]-c[i,[0,2]]);j=np.where((d[:,0]<.235)&(d[:,1]<.255))[0]
  if not len(j):continue
  j=j[0];a=turn[j];R=np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]]);o=seats[j]*[1,0,1]
  p[i]=(p[i]-o)@R.T+o+[push[j,0],0,push[j,1]];nor[i]=nor[i]@R.T
GATE=19.68
def flat_brown(m):return not m['kind'] and not m['map'] and not m['room'] and not m['glow'] and not m['plant'] and m['color'][0]>1.5*m['color'][2] and m['metal']==0
def furniture(m):return (m['kind'] and m['kind']['type']=='oak_wood_planks' and not m['kind'].get('relief')) or (m['room'] and m['room']['grain']=='wood') or (name=='dining' and flat_brown(m))
t0=time.time()
for g in meta['groups']:
 n=g['n'];f=lambda e,t,w:np.fromfile(SRC/f"{g['id']}.{e}",t).reshape(-1,w)
 p=f('pos','f',3)
 if (p.max(0)<lo).any() or (p.min(0)>hi).any():continue
 tri=f('tri','u4',3);nor=f('nor','f',3);uv=f('uv','f',2);col=f('col','f',3)[:,:3] if g.get('paint') else np.ones((len(p),3),'f');rel=f('rel','f',2) if g['rel'] else None;m=MATS[g['mat']];count=len(p)//n
 rnd=np.repeat(rng.random(count).astype('f'),n)
 if seats is not None and n==24 and furniture(m):
  q=p.reshape(-1,24,3).copy();r=nor.reshape(-1,24,3).copy();loosen(q,r);p=q.reshape(-1,3);nor=r.reshape(-1,3)
 q=p[tri];keep=((q.max(1)>lo)&(q.min(1)<hi)).all(1)
 if not keep.any():continue
 own=boxes(p.reshape(-1,24,3)).reshape(-1,2) if n==24 and furniture(m) and count<30000 else uv
 tri=tri[keep];used,ind=np.unique(tri,return_inverse=True);tri=ind.reshape(-1,3).astype('u4')
 kept[g['id']]=dict(pos=p[used].astype('f'),nor=nor[used].astype('f'),uv=uv[used],rel=rel[used] if rel is not None else None,tri=tri,own=own[used],rnd=rnd[used],col=col[used])
meta['groups']=[g for g in meta['groups'] if g['id'] in kept]
PAINTED={g['mat'] for g in meta['groups'] if g.get('paint')}
def fetch(g,e):return kept[g['id']][e]
def extra(me,gs,I):
 me.uv_layers.new(name='own').data.foreach_set('uv',np.concatenate([kept[g['id']]['own'] for g in gs])[I.ravel()].astype('f').ravel())
 c=np.concatenate([kept[g['id']]['col'] for g in gs]);me.attributes.new('paint','FLOAT_COLOR','POINT').data.foreach_set('color',np.concatenate([c,np.ones((len(c),1),'f')],1).astype('f').ravel())
 me.attributes.new('rnd','FLOAT','POINT').data.foreach_set('value',np.concatenate([kept[g['id']]['rnd'] for g in gs]))
print('kept',len(kept),'groups',sum(len(k['tri']) for k in kept.values()),'triangles',round(time.time()-t0),'s',flush=True)
text=(here/'tour.py').read_text();text=text[:text.index("print('Scene ready'")]
def swap(a,c):
 global text
 assert text.count(a)>=1,a;text=text.replace(a,c)
swap("meta=json.loads((src/'meta.json').read_text())","meta=still_meta")
swap("root/'assets/finishes/sky.hdr'","still_sky")
swap("load(root/'assets/finishes'/(k['type']+'.jpg'))","load(still_fine(k['type']))")
swap("load(root/'assets/finishes/grass_ground.jpg')","load(still_fine('grass_ground'))")
swap("np.fromfile(src/f\"{g['id']}.{e}\",t).reshape(-1,n)","still_fetch(g,e)")
swap(" me.polygons.foreach_set('use_smooth'"," still_extra(me,gs,I);me.polygons.foreach_set('use_smooth'")
meta['lamps']=[l for l in meta['lamps'] if all(a<v<c for a,v,c in zip(lo,l[:3],hi)) and (name!='dining' or l[1]<5.2)]
ns={'__file__':str(here/'tour.py'),'__name__':'tour','still_meta':meta,'still_sky':FINE/'kloppenheim_06_puresky_8k.hdr','still_fine':fine,'still_fetch':fetch,'still_extra':extra}
exec(compile(text,'tour.py','exec'),ns);kept.clear()
s=bpy.context.scene;mats=ns['mats'];load=ns['load']
# ---- Finishes.
def image(nt,n,part='diff',vec=None,box=True):
 t=nt.nodes.new('ShaderNodeTexImage');t.image=load(fine(n,part),part!='diff')
 if box:t.projection='BOX';t.projection_blend=.25
 if vec is not None:nt.links.new(vec,t.inputs[0])
 return t.outputs[0]
class G:
 def __init__(s,nt):s.nt=nt
 def n(s,t,**k):
  o=s.nt.nodes.new(t)
  for a,v in k.items():setattr(o,a,v)
  return o
 def put(s,sock,v):
  if isinstance(v,bpy.types.NodeSocket):s.nt.links.new(v,sock)
  else:sock.default_value=v
 def m(s,op,a,b=0):
  o=s.n('ShaderNodeMath',operation=op);s.put(o.inputs[0],a);s.put(o.inputs[1],b);return o.outputs[0]
 def v(s,op,a,b):
  o=s.n('ShaderNodeVectorMath',operation=op);s.put(o.inputs[0],a)
  if op=='SCALE':s.put(o.inputs[3],b)
  else:s.put(o.inputs[1],b)
  return o.outputs[0]
 def mix(s,kind,f,a,b):
  o=s.n('ShaderNodeMixRGB',blend_type=kind)
  for i,v in enumerate((f,a,b)):s.put(o.inputs[i],v)
  return o.outputs[0]
 def ramp(s,v,a,b,c,d):
  o=s.n('ShaderNodeMapRange')
  for i,x in enumerate((v,a,b,c,d)):s.put(o.inputs[i],x)
  return o.outputs[0]
 def noise(s,vec,scale,detail=3,rough=.5):
  o=s.n('ShaderNodeTexNoise');s.put(o.inputs['Vector'],vec);o.inputs['Scale'].default_value=scale;o.inputs['Detail'].default_value=detail;o.inputs['Roughness'].default_value=rough;return o.outputs[0]
 def pos(s):return s.n('ShaderNodeNewGeometry').outputs['Position']
 def grey(s,v):
  o=s.n('ShaderNodeCombineColor')
  for i in range(3):s.put(o.inputs[i],v)
  return o.outputs[0]
 def rnd(s):return s.n('ShaderNodeAttribute',attribute_name='rnd').outputs['Fac']
 def uv(s,name):return s.n('ShaderNodeUVMap',uv_map=name).outputs[0]
def court():
 """The floor pattern of court-floor.glsl over its 6 x 6 tile repeat, 5.4 m."""
 N=4096;t=(np.arange(N)+.5)/N*6;qx,qy=np.meshgrid(t,t);ix,iy=np.floor(qx),np.floor(qy);cx,cy=qx-ix-.5,qy-iy-.5;nx,ny=.5-abs(cx),.5-abs(cy);px=5.4/N
 mixv=lambda a,b_,f:a+(np.asarray(b_)-a)*f[...,None]
 st=lambda a,b_,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b_-a),0,1))
 rose=np.array([.60,.27,.19]);line=np.array([.20,.15,.13]);pale=np.ones(3);col=np.ones((N,N,3));col=mixv(col,[.86,.77,.66],(ix+iy)%2)
 r=np.hypot(cx,cy)*.9;a=np.arctan2(cy,cx);w=abs(np.cos(a*4));R=.10+.20*np.sqrt(w);v=.05+.09*np.sqrt(abs(np.sin(a*4)))
 f=mixv(col,line,1-st(.007,.007+px,abs(r-.345)));f=mixv(f,line,1-st(0,px,r-R));f=mixv(f,rose,1-st(-px,0,r-R+.012));f=mixv(f,pale,1-st(-px,0,r-v));f=mixv(f,rose,1-st(.035-px,.035,r))
 lotus=((ix%3<.5)&(iy%3<.5)).astype(float);col=mixv(col,mixv(f,rose,0*lotus),lotus)
 col=mixv(col,line*1.6,(1-st(.0016,.0016+px,np.minimum(nx,ny)*.9))*.8);d=(nx+ny)*.6364
 col=mixv(col,line,1-st(.118,.118+px,d));col=mixv(col,rose,1-st(.104-px,.104,d))*.78
 im=bpy.data.images.new('court',N,N,float_buffer=True,alpha=False);im.colorspace_settings.name='Non-Color';im.pixels.foreach_set(np.concatenate([col,np.ones((N,N,1))],2).astype('f').ravel());im.pack();return im
COURT=None
# ---- Painted patterns the client chose. In the walkthrough they are shader text (userData.paint in src/carved/festival.js). Here they are drawn once as pictures.
IND,VER,SAF,MAR,GLD,LIM,OXB=map(np.array,((.018,.035,.16),(.42,.035,.018),(.80,.30,.02),(.195,.017,.014),(.78,.44,.10),(.82,.74,.58),(.16,.014,.012)))
def step(a,b,x):
 u=np.clip((x-a)/(b-a),0,1);return u*u*(3-2*u)
def petals(x,y,n,r0,r1,w,px):
 r=np.hypot(x,y);t=np.clip((r-r0)/(r1-r0),0,1);a=np.arctan2(y,x)*n/6.28318;u=abs(a-np.floor(a)-.5)*2;e=px*n/(3.14*np.maximum(r,.01));return (1-step(-e,e,u-w*np.sin(3.14159*t**.75)**.8))*(r>=r0)*(r<=r1)
def dot(x,y,r,px):return 1-step(-px,px,np.hypot(x,y)-r)
def over(v,c,f):return v+(np.asarray(c)-v)*f[...,None]
def picture(n,v):
 h,w,_=v.shape;im=bpy.data.images.new(n,w,h,float_buffer=True,alpha=False);im.colorspace_settings.name='Non-Color';im.pixels.foreach_set(np.concatenate([v,np.ones((h,w,1))],2).astype('f').ravel());im.pack();return im
def rangoli():
 N=4096;t=((np.arange(N)+.5)/N-.5)*5.5;x,y=np.meshgrid(t,t);r=np.hypot(x,y);px=5.5/N;v=np.ones((N,N,3))*LIM;P=lambda c,*a:over(v,c,petals(x,y,*a,px))
 v=over(v,IND*1.3,step(-px,px,r-2.62));v=P(VER,32,2.12,2.6,.85);v=P(SAF,32,2.2,2.5,.45);v=over(v,IND*1.3,(1-step(-px,px,r-2.12))*step(-px,px,r-1.98));v=over(v,SAF,1-step(-px,px,r-1.98))
 v=P(LIM,16,1.02,1.95,.9);v=P(VER*1.25,16,1.12,1.84,.62);v=P(SAF*1.1,16,1.25,1.7,.3);v=over(v,MAR*1.4,1-step(-px,px,r-1.04));v=P(LIM,8,.2,.99,.8);v=P(VER*1.25,8,.28,.9,.52);v=P(SAF*1.1,8,.36,.76,.25)
 for c,q in ((LIM,.24),(VER,.17),(SAF,.08)):v=over(v,c,dot(x,y,q,px))
 return picture('rangoli',v*.92)
W0,W1=6.09,ns.get('DECK',7.65)-.75
def wale():
 H=1024;W=int(H*1.7/1.14);x,Y=np.meshgrid(((np.arange(W)+.5)/W-.5)*1.7,((np.arange(H)+.5)/H-.5)*1.14);px=1.14/H;v=np.ones((H,W,3))*IND;k=x%1.7-.85
 v=over(v,GLD,petals(x,Y,8,.10,.43,.62,px));v=over(v,VER,petals(x,Y,8,.15,.36,.34,px));v=over(v,LIM,dot(x,Y,.10,px));v=over(v,VER,dot(x,Y,.055,px));v=over(v,GLD,1-step(-px,px,abs(abs(np.hypot(x,Y)-.465))-.012))
 d=abs(k)*.75+abs(Y)
 for c,q in ((GLD,.27),(VER,.21),(LIM,.07)):v=over(v,c,1-step(-px,px,d-q))
 return picture('wale',over(v,LIM,(abs(Y)>.57-.045/((W1-W0)/1.14)).astype(float)))
def teeth():
 W,H=512,512;x,h=np.meshgrid((np.arange(W)+.5)/W,(np.arange(H)+.5)/H);return picture('teeth',over(np.ones((H,W,3))*VER,LIM,step(-.006,.006,h-abs(x-.5)*2)))
def coffer():
 N=1024;t=((np.arange(N)+.5)/N-.5)*1.08;x,y=np.meshgrid(t,t);px=1.08/N;v=np.ones((N,N,3))*IND
 v=over(v,GLD,petals(x,y,8,.08,.40,.62,px));v=over(v,LIM,petals(x,y,8,.12,.34,.36,px));v=over(v,VER,dot(x,y,.09,px));b=np.maximum(abs(x),abs(y));v=over(v,(.24,.020,.022),step(-px,px,b-.445));return picture('coffer',over(v,GLD,step(-px,px,b-.51)))
def ceiling(g,bs):
 """Lotus coffers on the flat ceilings of the temple's front and side porches."""
 c=bs.inputs['Base Color'].links[0].from_socket;p=g.pos();sp=g.n('ShaderNodeSeparateXYZ');g.put(sp.inputs[0],p);nn=g.n('ShaderNodeSeparateXYZ');g.put(nn.inputs[0],g.n('ShaderNodeNewGeometry').outputs['True Normal']);x,y,h=sp.outputs;D=ns.get('DECK',7.65);y=g.m('ABSOLUTE',y)
 both=lambda *a:a[0] if len(a)==1 else g.m('MULTIPLY',a[0],both(*a[1:]));gt=lambda a,b:g.m('GREATER_THAN',a,b);lt=lambda a,b:g.m('LESS_THAN',a,b)
 front=both(gt(x,23.78),lt(x,30.28),lt(y,4.45),gt(h,D+4.4),lt(h,D+6.4));side=both(gt(x,16.38),lt(x,20.58),gt(y,4.45),lt(y,8.3),gt(h,D+4.47),lt(h,D+4.72))
 for where,ox,cell in ((front,27.174,1.1),(side,18.48,1.06)):
  t=g.n('ShaderNodeTexImage');t.image=art(coffer);g.put(t.inputs[0],g.v('ADD',g.v('DIVIDE',g.v('SUBTRACT',p,(ox,0,0)),(cell,cell,1)),(.5,.5,0)));c=g.mix('MIX',both(where,lt(nn.outputs[2],-.4)),c,t.outputs[0])
 g.put(bs.inputs['Base Color'],c)
ART={}
def art(f):
 if f not in ART:ART[f]=f()
 return ART[f]
def hull(g,bs):
 c=bs.inputs['Base Color'].links[0].from_socket;sp=g.n('ShaderNodeSeparateXYZ');g.put(sp.inputs[0],g.pos());y=sp.outputs[2];su=g.n('ShaderNodeSeparateXYZ');g.put(su.inputs[0],g.uv('uv'));s_=su.outputs[0]
 bw=g.n('ShaderNodeRGBToBW');g.put(bw.inputs[0],c);tone=g.grey(g.ramp(bw.outputs[0],.06,.22,.72,1.3))
 def sample(f,u,v):
  t=g.n('ShaderNodeTexImage');t.image=art(f);co=g.n('ShaderNodeCombineXYZ');g.put(co.inputs[0],u);g.put(co.inputs[1],v);g.put(t.inputs[0],co.outputs[0]);return g.mix('MULTIPLY',1,t.outputs[0],tone)
 between=lambda a,b:g.m('MULTIPLY',g.m('GREATER_THAN',y,a),g.m('LESS_THAN',y,b))
 c=g.mix('MIX',g.m('LESS_THAN',y,.72),c,g.mix('MULTIPLY',1,[*OXB,1],tone));c=g.mix('MIX',between(3.58,3.98),c,sample(teeth,g.m('DIVIDE',s_,.42),g.m('DIVIDE',g.m('SUBTRACT',y,3.58),.4)));c=g.mix('MIX',between(3.5,3.58),c,g.mix('MULTIPLY',1,[*GLD,1],tone))
 # The live pattern has its lotus where the fraction is one half, as here.
 z=(W1-W0)/1.14;c=g.mix('MIX',between(W0,W1),c,sample(wale,g.m('DIVIDE',s_,1.7*z),g.m('DIVIDE',g.m('SUBTRACT',y,W0),W1-W0)));g.put(bs.inputs['Base Color'],c)
def slabs(g,size,off,seed=0):
 """One random colour for each slab, in a grid laid on the ground."""
 p=g.pos();q=g.v('DIVIDE',g.v('ADD',p,(*off,0)),(*size,1));fl=g.v('MULTIPLY',g.v('FLOOR',q,(0,0,0)),(1,1,0));w=g.n('ShaderNodeTexWhiteNoise',noise_dimensions='3D');g.put(w.inputs['Vector'],g.v('ADD',fl,(seed,.5,.5)));return p,w
def stone(g,bs,base,p,w,rough,scale=.42):
 """Polished marble. Every slab is cut from another part of the block."""
 vec=g.v('ADD',g.v('SCALE',p,scale),g.v('SCALE',w.outputs[1],9)) if w else g.v('SCALE',p,scale)
 t=image(g.nt,'marble_01','diff',vec);bw=g.n('ShaderNodeRGBToBW');g.put(bw.inputs[0],t);tone=g.m('POWER',g.m('DIVIDE',bw.outputs[0],MEAN['marble_01']),1.5)
 veins=g.noise(g.v('ADD',vec,g.v('SCALE',g.n('ShaderNodeTexNoise').outputs[1],0)),2.4,8,.62);v=g.ramp(g.m('ABSOLUTE',g.m('SUBTRACT',veins,.5)),0,.028,.84,1)
 c=g.mix('MULTIPLY',.75,base,g.grey(tone));c=g.mix('MULTIPLY',.8,c,g.grey(v))
 if w:c=g.mix('MULTIPLY',1,c,g.grey(g.ramp(w.outputs[0],0,1,.90,1.06)))
 g.put(bs.inputs['Base Color'],c)
 # Foot traffic and mopping leave the polish uneven.
 g.put(bs.inputs['Roughness'],g.m('MULTIPLY',rough,g.ramp(g.noise(p,1.1,5,.65),.3,.7,.72,1.45)));return c
MEAN={}
for n in ('marble_01','white_plaster_02','oak_wood_planks','wood_table_001'):
 a=np.empty(4096*4096*4,'f');im=load(fine(n));im.pixels.foreach_get(a);a=a.reshape(-1,4)[::97,:3];a=np.where(a<.04045,a/12.92,((a+.055)/1.055)**2.4);MEAN[n]=float(a@np.array([.2126,.7152,.0722])@np.ones(1)) if False else float((a@np.array([.2126,.7152,.0722])).mean());MEAN[n+'_rgb']=a.mean(0)
print('means',{k:np.round(v,3) for k,v in MEAN.items()},flush=True)
def wood(g,bs,color,gloss):
 vec=g.uv('own');mp=g.n('ShaderNodeMapping');g.put(mp.inputs[0],vec);mp.inputs['Rotation'].default_value=(0,0,0);mp.inputs['Scale'].default_value=(1.7,1.7,1)
 t=image(g.nt,'wood_table_001','diff',mp.outputs[0],False);bw=g.n('ShaderNodeRGBToBW');g.put(bw.inputs[0],t);c=g.mix('MULTIPLY',1,color if isinstance(color,bpy.types.NodeSocket) else [*color,1],g.grey(g.ramp(g.m('POWER',g.m('DIVIDE',bw.outputs[0],MEAN['wood_table_001']),.45),.4,1.6,.55,1.45)))
 c=g.mix('MULTIPLY',1,c,g.grey(g.ramp(g.rnd(),0,1,.72,1.25)));g.put(bs.inputs['Base Color'],c)
 r=image(g.nt,'wood_table_001','rough',mp.outputs[0],False);g.put(bs.inputs['Roughness'],g.m('ADD',g.m('MULTIPLY',r,.35),gloss));bs.inputs['Coat Weight'].default_value=.25;bs.inputs['Coat Roughness'].default_value=.22
 n=g.n('ShaderNodeNormalMap',uv_map='own');n.inputs[0].default_value=.6;g.put(n.inputs['Color'],image(g.nt,'wood_table_001','nor_gl',mp.outputs[0],False));g.put(bs.inputs['Normal'],n.outputs[0])
rounded=[];steel=[]
for m,mat in zip(MATS,mats):
 if mat.users==0:continue
 nt=mat.node_tree;g=G(nt);k=m['kind'];col=m['color'];room=m['room']
 if m['glow']:
  if m['map'] or max(col)<=1:
   for nd in list(nt.nodes):nt.nodes.remove(nd)
   bs=g.n('ShaderNodeBsdfPrincipled');o=g.n('ShaderNodeOutputMaterial');g.put(o.inputs[0],bs.outputs[0]);bs.inputs['Roughness'].default_value=.38;bs.inputs['Base Color'].default_value=[*(c*.6 for c in col),1]
   if m['map']:
    t=g.n('ShaderNodeTexImage');t.image=load(SRC/m['map']['file']);g.put(t.inputs[0],g.uv('uv'));g.put(bs.inputs['Base Color'],t.outputs[0])
    if m['cut']:
     if m['alpha']:
      a=g.n('ShaderNodeTexImage');a.image=load(SRC/m['alpha']['file'],True);g.put(a.inputs[0],g.uv('uv'));g.put(bs.inputs['Alpha'],g.m('GREATER_THAN',a.outputs[0],m['cut']))
     else:g.put(bs.inputs['Alpha'],g.m('GREATER_THAN',t.outputs[1],m['cut']))
  else:
   e=next(n for n in nt.nodes if n.type=='EMISSION')
   if col[2]>.6:e.inputs[0].default_value=(.93,.97,1,1);e.inputs[1].default_value=float(os.getenv('TUBE','9'))
   else:e.inputs[1].default_value=14
  continue
 bs=next((n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'),None)
 if not bs or m.get('water'):continue
 if m['map'] and not k and abs(m['color'][0]-m['color'][2]-.27)<.09 and .4<m['color'][1]<.65 and m['rough']<.6 and not m['plant'] and not room:hull(g,bs);continue
 if m['map'] and not k and not room and not m['plant'] and abs(m['rough']-.86)<.005 and max(col)-min(col)<.02:
  p=g.pos();t=image(nt,'clean_asphalt','diff',g.v('SCALE',p,.45));bw=g.n('ShaderNodeRGBToBW');g.put(bw.inputs[0],t);tone=g.m('ADD',.05,g.m('MULTIPLY',bw.outputs[0],1.0));worn=g.ramp(g.noise(p,.35,6,.62),.35,.7,0,.55)
  g.put(bs.inputs['Base Color'],g.mix('MIX',worn,g.grey(tone),(.21,.175,.135,1)));g.put(bs.inputs['Roughness'],.88);n=g.n('ShaderNodeBump');n.inputs['Distance'].default_value=.006;g.put(n.inputs['Height'],bw.outputs[0]);g.put(bs.inputs['Normal'],n.outputs[0]);continue
 if furniture(m):
  f=1.05 if room or not k else 1.3;l=sum(col)/3;tint=[(l+(c-l)*.78)*f for c in col]
  if k:
   sp=g.n('ShaderNodeSeparateXYZ');g.put(sp.inputs[0],g.pos());x,y,h=sp.outputs;inside=g.m('MULTIPLY',g.m('MULTIPLY',g.m('GREATER_THAN',x,46),g.m('LESS_THAN',x,58)),g.m('MULTIPLY',g.m('MULTIPLY',g.m('GREATER_THAN',y,0),g.m('LESS_THAN',y,26)),g.m('LESS_THAN',h,1.6)));tint=g.mix('MIX',inside,(.23,.022,.018,1),[*tint,1])
  wood(g,bs,tint,.12);rounded.append(mat);continue
 if k and k['type']=='marble_01':
  if k.get('joint')=='court':
   COURT=COURT or court();p,w=slabs(g,(.9,.9),(.45,-.45));c=stone(g,bs,[*col,1],p,w,.24)
   mp=g.v('DIVIDE',g.v('ADD',g.v('MULTIPLY',p,(1,-1,0)),(.45,.45,0)),(5.4,5.4,1));t=g.n('ShaderNodeTexImage');t.image=COURT;g.put(t.inputs[0],mp);c=g.mix('MULTIPLY',1,c,t.outputs[0])
   if name=='entrance':
    q=g.v('SUBTRACT',p,(GATE,-14.55,0));sp=g.n('ShaderNodeSeparateXYZ');g.put(sp.inputs[0],q);r=g.m('SQRT',g.m('ADD',g.m('POWER',sp.outputs[0],2),g.m('POWER',sp.outputs[1],2)));t=g.n('ShaderNodeTexImage');t.image=art(rangoli);g.put(t.inputs[0],g.v('ADD',g.v('DIVIDE',g.v('MULTIPLY',q,(1,1,0)),(5.5,5.5,1)),(.5,.5,0)))
    # Colour laid by hand on stone: the powder is a little thin in places.
    thin=g.ramp(g.noise(p,26,5,.7),.36,.5,.72,1);g.put(bs.inputs['Roughness'],g.m('MAXIMUM',bs.inputs['Roughness'].links[0].from_socket,g.m('MULTIPLY',g.m('LESS_THAN',r,2.75),.55)));c=g.mix('MIX',g.m('MULTIPLY',g.m('MULTIPLY',g.m('LESS_THAN',r,2.75),g.m('LESS_THAN',sp.outputs[2],.3)),thin),c,t.outputs[0])
   g.put(bs.inputs['Base Color'],c)
  elif k.get('joint')=='floor':
   # Running bond slabs, 1.2 x .8 m.
   p=g.pos();sp=g.n('ShaderNodeSeparateXYZ');g.put(sp.inputs[0],p);y=g.m('DIVIDE',sp.outputs[1],.8);row=g.m('FLOOR',y);x=g.m('ADD',g.m('DIVIDE',sp.outputs[0],1.2),g.m('MULTIPLY',g.m('MODULO',g.m('ABSOLUTE',row),2),.5));co=g.n('ShaderNodeCombineXYZ');g.put(co.inputs[0],g.m('FLOOR',x));g.put(co.inputs[1],row)
   w=g.n('ShaderNodeTexWhiteNoise',noise_dimensions='3D');g.put(w.inputs['Vector'],g.v('ADD',co.outputs[0],(.5,.5,.5)));c=stone(g,bs,[*(v*.82 for v in col),1],p,w,.17)
   ex=g.m('MULTIPLY',g.m('SUBTRACT',.5,g.m('ABSOLUTE',g.m('SUBTRACT',g.m('FRACT',x),.5))),1.2);ey=g.m('MULTIPLY',g.m('SUBTRACT',.5,g.m('ABSOLUTE',g.m('SUBTRACT',g.m('FRACT',y),.5))),.8)
   j=g.m('LESS_THAN',g.m('MINIMUM',ex,ey),.0016);c=g.mix('MIX',g.m('MULTIPLY',j,.65),c,(.17,.14,.11,1));sp=g.n('ShaderNodeSeparateXYZ');g.put(sp.inputs[0],g.n('ShaderNodeNewGeometry').outputs['True Normal']);under=g.m('LESS_THAN',sp.outputs[2],-.5);tone=g.grey(g.ramp(g.noise(p,.7,5,.6),.3,.7,.76,.84));g.put(bs.inputs['Base Color'],g.mix('MIX',under,c,tone));ro=bs.inputs['Roughness'].links[0].from_socket;g.put(bs.inputs['Roughness'],g.m('MAXIMUM',ro,g.m('MULTIPLY',under,.9)))
  else:stone(g,bs,[*col,1],g.pos(),None,max(.2,m['rough']*.8))
  for l in list(bs.inputs['Normal'].links):
   if not k.get('relief'):nt.links.remove(l)
  continue
 if k:
  # Lime plaster and carved stone: broad, faint changes of tone, and damp shade low on the walls.
  c=bs.inputs['Base Color'].links[0].from_socket;p=g.pos();c=g.mix('MULTIPLY',1,c,g.grey(g.ramp(g.noise(p,.55,6,.6),.3,.7,.90,1.06)));c=g.mix('MULTIPLY',.5,c,g.grey(g.ramp(g.noise(p,7,5,.65),.3,.7,.90,1.06)))
  ground={'vela':(.16,.022,.016,1),'jangha':(.30,.085,.05,1)}.get(k.get('relief')) if .52<col[0]<.70 and col[2]<.25 and col[1]>.27 else None
  if ground:
   cav=next(n for n in nt.nodes if n.type=='SEPARATE_COLOR').outputs[2];sm=g.n('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP');g.put(sm.inputs[0],cav);sm.inputs[1].default_value=.45;sm.inputs[2].default_value=.92;c=g.mix('MIX',sm.outputs[0],ground,c)
  if name=='dining' and not k.get('relief') and min(col)>.55:c=g.mix('MIX',.45,c,(.80,.785,.74,1))
  g.put(bs.inputs['Base Color'],c)
  if name=='entrance' and not k.get('relief') and abs(col[0]-.81)<.01 and abs(col[1]-.78)<.01:ceiling(g,bs)
  r=.5 if k.get('relief') or min(col)>.7 and name=='entrance' else .62;g.put(bs.inputs['Roughness'],g.ramp(g.noise(p,3,4),.3,.7,r*.85,min(1,r*1.2)))
  for nd in nt.nodes:
   if nd.type=='BUMP':nd.inputs['Strength'].default_value=.35;nd.inputs['Distance'].default_value=.0025
   if nd.type=='BEVEL':nd.samples=4;nd.inputs[0].default_value=.012
  continue
 if room and not m['map']:
  if room['metal']>.6:
   steel.append(mat)
   p=g.pos();warm=col[0]>1.6*col[2];bs.inputs['Base Color'].default_value=[*(col if warm else (.70,.69,.67)),1]
   g.put(bs.inputs['Roughness'],g.ramp(g.noise(p,38,3,.7),.3,.7,.17,.215));continue
  if room['grain']=='weave' or room['rough']>.9:
   p=g.pos();bs.inputs['Roughness'].default_value=.95;w=g.n('ShaderNodeTexWave');g.put(w.inputs[0],p);w.inputs['Scale'].default_value=160;b=g.n('ShaderNodeBump');b.inputs['Strength'].default_value=.25;b.inputs['Distance'].default_value=.0006;g.put(b.inputs['Height'],w.outputs[1]);g.put(bs.inputs['Normal'],b.outputs[0])
   o=next(n for n in nt.nodes if n.type=='OUTPUT_MATERIAL');tr=g.n('ShaderNodeBsdfTranslucent');tr.inputs[0].default_value=[*col,1];mx=g.n('ShaderNodeMixShader');mx.inputs[0].default_value=.38;g.put(mx.inputs[1],bs.outputs[0]);g.put(mx.inputs[2],tr.outputs[0]);g.put(o.inputs[0],mx.outputs[0]);continue
  if col[1]>1.8*max(col[0],col[2]):bs.inputs['Roughness'].default_value=.4;bs.inputs['Base Color'].default_value=[*(c*1.25 for c in col),1];continue
  bv=g.n('ShaderNodeBevel');bv.samples=4;bv.inputs[0].default_value=.006;g.put(bs.inputs['Normal'],bv.outputs[0])
for m,mat in zip(MATS,mats):
 if mat.users==0 or m['id'] not in PAINTED:continue
 bs=next((n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
 if not bs:continue
 g=G(mat.node_tree);i=bs.inputs['Base Color'];c=i.links[0].from_socket if i.links else list(i.default_value);g.put(i,g.mix('MULTIPLY',1,c,g.n('ShaderNodeAttribute',attribute_name='paint').outputs['Color']))
# Real rounded edges on the wooden furniture, so its outline is no longer razor sharp.
if name=='dining':
 for o in list(s.objects):
  if o.type=='MESH' and o.data.materials and o.data.materials[0] in rounded and len(o.data.polygons)<120000:
   if 'custom_normal' in o.data.attributes:o.data.attributes.remove(o.data.attributes['custom_normal'])
   w=o.modifiers.new('weld','WELD');w.merge_threshold=.0002;v=o.modifiers.new('round','BEVEL');v.width=.006;v.segments=3;v.limit_method='ANGLE';v.angle_limit=.9;v.harden_normals=True
   o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),bool))
 # Round vessels: the live model has few sides. Smooth them, keep their rims sharp.
 import bmesh
 for o in [o for o in s.objects if o.type=='MESH' and o.data.materials and o.data.materials[0] in steel]:
  bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0003);bmesh.ops.join_triangles(bm,faces=bm.faces,angle_face_threshold=.02,angle_shape_threshold=3.2,cmp_seam=False,cmp_sharp=False,cmp_uvs=False,cmp_vcols=False,cmp_materials=False)
  cr=bm.edges.layers.float.get('crease_edge') or bm.edges.layers.float.new('crease_edge')
  for e in bm.edges:e[cr]=1 if len(e.link_faces)!=2 or e.calc_face_angle(3)>.85 else 0
  me=bpy.data.meshes.new('vessels');bm.to_mesh(me);bm.free();me.materials.append(o.data.materials[0]);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o.data=me
  v=o.modifiers.new('smooth','SUBSURF');v.levels=v.render_levels=2;w=o.modifiers.new('split','EDGE_SPLIT');w.split_angle=.7
 # Food on most of the places nearest the camera: rotli, dal, a green vegetable and rice.
 def simple(n,c,r=.6,sss=0,bump=0,scale=90):
  mt=bpy.data.materials.new(n);mt.use_nodes=True;g=G(mt.node_tree);bs=next(x for x in mt.node_tree.nodes if x.type=='BSDF_PRINCIPLED');p=g.pos();f=g.noise(p,scale,4,.6)
  g.put(bs.inputs['Base Color'],g.mix('MIX',g.ramp(f,.35,.68,0,1),[*c[0],1],[*c[1],1]));bs.inputs['Roughness'].default_value=r
  if bump:b=g.n('ShaderNodeBump');b.inputs['Distance'].default_value=bump;g.put(b.inputs['Height'],f);g.put(bs.inputs['Normal'],b.outputs[0])
  return mt
 roti=simple('rotli',((.62,.40,.17),(.30,.13,.04)),.85,bump=.002,scale=55);dal=simple('dal',((.62,.30,.03),(.48,.20,.02)),.18,bump=.0008,scale=70);green=simple('sabzi',((.10,.20,.03),(.20,.24,.05)),.45,bump=.006,scale=110);rice=simple('rice',((.82,.78,.68),(.70,.64,.52)),.6,bump=.004,scale=240)
 def disc(mt,x,y,z,d,t,dome=0):
  import bmesh
  bm=bmesh.new();R=[(d/2*q,t*(1-(q**2)*(1 if dome else .12))) for q in (1,.93,.75,.5,.25)];N=32;a0=rng.random()*6;wob=1+.035*np.sin(np.arange(N)*2*math.pi/N*3+a0)
  rings=[[bm.verts.new((x+r*wob[i]*math.cos(i*2*math.pi/N),-(z+r*wob[i]*math.sin(i*2*math.pi/N)),y+h)) for i in range(N)] for r,h in [(d/2*.97,0)]+R];top=bm.verts.new((x,-z,y+t))
  for a,c in zip(rings,rings[1:]):
   for i in range(N):bm.faces.new((a[i],a[(i+1)%N],c[(i+1)%N],c[i]))
  for i in range(N):bm.faces.new((rings[-1][i],rings[-1][(i+1)%N],top))
  bm.normal_update();me=bpy.data.meshes.new('food');bm.to_mesh(me);bm.free();me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.materials.append(mt);s.collection.objects.link(bpy.data.objects.new('food',me))
 for j in range(2,8):
  for x in (50.56,53.42,56.5):
   z=-20.98+2.656*j
   for u in (-.36,.33):
    for q in (-1,1):
     if rng.random()<.25:continue
     X,Z,Y=x+u,z+q*.3,.449+.766
     disc(dal,X-.065,Y+.048,Z-.055,.072,.004);disc(green,X+.035,Y+.044,Z-.078,.068,.014,1)
     for i in range(rng.integers(1,4)):disc(roti,X+.045+rng.normal(0,.006),Y+.026+i*.0035,Z+.055+rng.normal(0,.006),.125,.003)
     if rng.random()<.7:disc(rice,X-.06,Y+.024,Z+.05,.085,.026,1)
# ---- Light and camera.
bg=next(n for n in s.world.node_tree.nodes if n.type=='BACKGROUND');bg.inputs[1].default_value=V['sky']
if name=='entrance':
 # The walkthrough turns the sky half a turn.
 nt=s.world.node_tree;g=G(nt);e=next(n for n in nt.nodes if n.type=='TEX_ENVIRONMENT');mp=g.n('ShaderNodeMapping');g.put(mp.inputs[0],g.n('ShaderNodeTexCoord').outputs['Generated']);mp.inputs['Rotation'].default_value=(0,0,float(os.getenv('TURN','3.14159')));g.put(e.inputs[0],mp.outputs[0])
for l in bpy.data.lights:
 if l.type=='SUN':l.energy=V['sun'];l.angle=.0093;l.color=(1,.88,.72)
 else:l.energy=V['lamp'];l.color=(1,.62,.32)
c=s.cycles;c.samples=SPP;c.adaptive_threshold=.02;c.max_bounces=10;c.diffuse_bounces=6;c.glossy_bounces=4;c.transmission_bounces=4;c.sample_clamp_indirect=6;c.denoiser='OPENIMAGEDENOISE';c.denoising_input_passes='RGB_ALBEDO_NORMAL';c.texture_limit_render='4096';c.use_light_tree=True
at=lambda p:Vector((p[0],-p[2],p[1]))
eye=[float(v) for v in os.getenv('EYE','').split(',')] if os.getenv('EYE') else V['eye'];aim=[float(v) for v in os.getenv('AIM','').split(',')] if os.getenv('AIM') else V['aim']
cd=bpy.data.cameras.new('Still');cam=bpy.data.objects.new('Still',cd);s.collection.objects.link(cam);s.camera=cam;cam.location=at(eye);cam.rotation_euler=(at(aim)-at(eye)).to_track_quat('-Z','Y').to_euler();cd.lens=float(os.getenv('LENS',V['lens']));cd.clip_start=.05;cd.clip_end=9000;cd.dof.use_dof=True;cd.dof.aperture_fstop=V['f'];cd.dof.focus_distance=V['focus']
# Keep upright lines upright, as an architectural photographer does: level camera, shifted lens.
d=at(aim)-at(eye);level=Vector((d.x,d.y,0));cam.rotation_euler=level.to_track_quat('-Z','Y').to_euler();cd.shift_y=d.z/level.length*cd.lens/cd.sensor_width
s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=V['ev'];s.render.resolution_x=WIDTH;s.render.resolution_y=int(WIDTH*.625);s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.image_settings.color_depth='16';OUT.mkdir(parents=True,exist_ok=True);s.render.filepath=str(OUT/f"{name}{os.getenv('TAG','')}.png")
print('ready',round(time.time()-t0),'s',flush=True);t=time.time();bpy.ops.render.render(write_still=True);print('DONE',name,round(time.time()-t),'s',flush=True)
