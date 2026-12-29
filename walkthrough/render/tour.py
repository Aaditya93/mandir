# Path trace the 360 tour of the model. Views: one-blender -b -P render/tour.py -- gallery hall ...
import bpy as b,numpy as np,json,math,os,sys,time
from mathutils import Vector
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from daylight import SUN,SUN_COLOR,SKY,EXPOSURE,LAMPS,WARMTH,hang
root=Path(__file__).resolve().parent.parent;src=Path('/tmp/carved-tour');out=Path(os.getenv('OUT',src));out.mkdir(exist_ok=True,parents=True)
meta=json.loads((src/'meta.json').read_text())
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;s.render.engine='CYCLES'
p=b.context.preferences.addons['cycles'].preferences;p.compute_device_type='METAL';p.refresh_devices()
for d in p.devices:d.use=d.type=='METAL'
c=s.cycles;c.device='GPU';c.use_adaptive_sampling=True;c.adaptive_threshold=.05;c.use_denoising=True;c.denoising_use_gpu=os.getenv('GPUCLEAN','0')=='1'
c.max_bounces=6;c.diffuse_bounces=4;c.glossy_bounces=3;c.transparent_max_bounces=8;c.sample_clamp_indirect=4;c.use_auto_tile=False
s.render.use_persistent_data=os.getenv('KEEP','0')=='1';c.texture_limit_render='2048';s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=90
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=math.log2(EXPOSURE)
def obj(name,d):
 o=b.data.objects.new(name,d);s.collection.objects.link(o);return o
s.world=b.data.worlds.new('Sky');s.world.use_nodes=True;nt=s.world.node_tree
sky=nt.nodes.new('ShaderNodeTexEnvironment');sky.image=b.data.images.load(str(root/'assets/finishes/sky.hdr'))
bg=next(n for n in nt.nodes if n.type=='BACKGROUND');nt.links.new(sky.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=SKY
sun=obj('Sun',b.data.lights.new('Sun','SUN'));sun.data.energy=SUN;sun.data.angle=.022;sun.data.color=SUN_COLOR;sun.rotation_euler=Vector((-44,36,-41)).to_track_quat('-Z','Y').to_euler()
def load(path,raw=False):
 im=b.data.images.load(str(path),check_existing=True)
 if raw:im.colorspace_settings.name='Non-Color'
 return im
# The viewer packs slope and cavity into one image. Unpack them into a normal map and a cavity map.
def carving(name):
 file=root/'assets/relief'/(name+'.jpg')
 f=src/(name+'-n.png')
 if name+'-n' not in b.data.images:
  im=load(file,True);w,h=im.size;a=np.empty(w*h*4,'f');im.pixels.foreach_get(a);a=a.reshape(-1,4)
  v=(a[:,:2]*2-1)*1.25;z=np.sqrt(np.maximum(.06,1-np.minimum((v**2).sum(1),.94)));n=np.column_stack([v,z]);n/=np.linalg.norm(n,axis=1)[:,None]
  o=b.data.images.new(name+'-n',w,h,float_buffer=False);o.colorspace_settings.name='Non-Color';q=np.column_stack([n*.5+.5,np.ones(len(n))]).astype('f');o.pixels.foreach_set(q.ravel());o.pack()
 return b.data.images[name+'-n'],load(file,True)
mats=[]
for m in meta['materials']:
 mat=b.data.materials.new('m%d'%m['id']);mat.use_nodes=True;nt=mat.node_tree;new=nt.nodes.new;link=nt.links.new
 bs=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED');output=next(n for n in nt.nodes if n.type=='OUTPUT_MATERIAL')
 bs.inputs['Roughness'].default_value=m['rough'];bs.inputs['Metallic'].default_value=m['metal'];bs.inputs['Base Color'].default_value=m['color']+[1]
 def math_(op,a,b_,clamp=False):
  n=new('ShaderNodeMath');n.operation=op
  for i,v in enumerate((a,b_)):
   if isinstance(v,(int,float)):n.inputs[i].default_value=v
   else:link(v,n.inputs[i])
  return n.outputs[0]
 def mix(kind,fac,a,b_):
  n=new('ShaderNodeMixRGB');n.blend_type=kind;n.inputs[0].default_value=fac
  for i,v in ((1,a),(2,b_)):
   if isinstance(v,(list,tuple)):n.inputs[i].default_value=v
   else:link(v,n.inputs[i])
  return n.outputs[0]
 def picture(t,raw=False):
  n=new('ShaderNodeTexImage');n.image=load(src/t['file'],raw);uv=new('ShaderNodeUVMap');uv.uv_map='uv';mp=new('ShaderNodeMapping')
  r=t['repeat'];mp.inputs['Scale'].default_value=(r[0],r[1] if t['flip'] else -r[1],1)
  if not t['flip']:mp.inputs['Location'].default_value=(0,1,0)
  link(uv.outputs[0],mp.inputs[0]);link(mp.outputs[0],n.inputs[0]);return n
 # Lawns are in open shade for most of the afternoon view; keep them a readable green.
 if m['map'] and not m['plant'] and 1>m['color'][1]>1.5*m['color'][0]:m['color']=[v*2.2 for v in m['color']]
 if m['glow']:
  e=new('ShaderNodeEmission');e.inputs[0].default_value=(1,.52,.1,1);e.inputs[1].default_value=22;link(e.outputs[0],output.inputs[0]);mats.append(mat);continue
 if m.get('water'):
  # Dark, almost still water: two scales of ripple under a clear surface.
  bs.inputs['Base Color'].default_value=(.012,.045,.043,1);bs.inputs['Roughness'].default_value=.03;bs.inputs['IOR'].default_value=1.33
  pos=new('ShaderNodeNewGeometry').outputs['Position'];last=None
  for scale,dist in ((1.3,.010),(5.5,.0022)):
   no=new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=scale;no.inputs['Detail'].default_value=2;link(pos,no.inputs['Vector']);bu=new('ShaderNodeBump');bu.inputs['Distance'].default_value=dist;bu.inputs['Strength'].default_value=1;link(no.outputs[0],bu.inputs['Height'])
   if last:link(last.outputs[0],bu.inputs['Normal'])
   last=bu
  link(last.outputs[0],bs.inputs['Normal']);mats.append(mat);continue
 k=m['kind'];col=None
 if k:
  pos=new('ShaderNodeNewGeometry').outputs['Position'];sc=new('ShaderNodeVectorMath');sc.operation='SCALE';sc.inputs[3].default_value=k['repeat'];link(pos,sc.inputs[0])
  t=new('ShaderNodeTexImage');t.image=load(root/'assets/finishes'/(k['type']+'.jpg'));t.projection='BOX';t.projection_blend=.3;link(sc.outputs[0],t.inputs[0])
  mean=[float(v) for v in k['map'][5:-1].split(',')]
  pat=mix('MULTIPLY',1,t.outputs[0],[1/v for v in mean]+[1]);bw=new('ShaderNodeRGBToBW');link(pat,bw.inputs[0]);tone=new('ShaderNodeCombineColor')
  for i in range(3):link(bw.outputs[0],tone.inputs[i])
  col=mix('MULTIPLY',k['strength'],m['color']+[1],mix('MIX',k['hue'],tone.outputs[0],pat))
  if k.get('joint')=='tile':
   br=new('ShaderNodeTexBrick');br.offset=0;br.squash=1;link(pos,br.inputs['Vector'])
   for key,v in (('Scale',1),('Mortar Size',.011),('Mortar Smooth',.1),('Brick Width',.6),('Row Height',.6),('Bias',0)):br.inputs[key].default_value=v
   br.inputs['Color1'].default_value=(.8,.8,.8,1);br.inputs['Color2'].default_value=(1.2,1.2,1.2,1);br.inputs['Mortar'].default_value=(1,1,1,1)
   mm=new('ShaderNodeMixRGB');link(br.outputs[1],mm.inputs[0]);link(mix('MULTIPLY',1,col,br.outputs[0]),mm.inputs[1]);mm.inputs[2].default_value=(.62,.54,.45,1);col=mm.outputs[0]
  if k.get('joint')=='floor':
   br=new('ShaderNodeTexBrick');br.offset=.5;br.squash=1;link(pos,br.inputs['Vector'])
   for key,v in (('Scale',1),('Mortar Size',.0035),('Mortar Smooth',.2),('Brick Width',1.2),('Row Height',.8),('Bias',0)):br.inputs[key].default_value=v
   br.inputs['Color1'].default_value=(.9,.9,.9,1);br.inputs['Color2'].default_value=(1.1,1.1,1.1,1);br.inputs['Mortar'].default_value=(.58,.58,.58,1);col=mix('MULTIPLY',1,col,br.outputs[0])
  bump=new('ShaderNodeBump');bump.inputs['Strength'].default_value=.25;bump.inputs['Distance'].default_value=.004;link(bw.outputs[0],bump.inputs['Height'])
  if k.get('relief'):
   ni,ca=carving(k['relief']);uv=new('ShaderNodeUVMap');uv.uv_map='rel'
   a=new('ShaderNodeTexImage');a.image=ni;link(uv.outputs[0],a.inputs[0]);n=new('ShaderNodeNormalMap');n.uv_map='rel';link(a.outputs[0],n.inputs['Color']);link(n.outputs[0],bump.inputs['Normal'])
   # Carving belongs on upright faces only, as in the viewer.
   gn=new('ShaderNodeSeparateXYZ');link(new('ShaderNodeNewGeometry').outputs['True Normal'],gn.inputs[0]);ab=new('ShaderNodeMath');ab.operation='ABSOLUTE';link(gn.outputs[2],ab.inputs[0]);lying=math_('GREATER_THAN',ab.outputs[0],.8);link(math_('SUBTRACT',1,lying),n.inputs['Strength'])
   d=new('ShaderNodeTexImage');d.image=ca;link(uv.outputs[0],d.inputs[0]);sp=new('ShaderNodeSeparateColor');link(d.outputs[0],sp.inputs[0])
   f=math_('ADD',math_('MULTIPLY',sp.outputs[2],.5),.5);f=math_('MAXIMUM',f,lying);g=new('ShaderNodeCombineColor')
   for i in range(3):link(f,g.inputs[i])
   col=mix('MULTIPLY',1,col,g.outputs[0])
  else:
   ease=new('ShaderNodeBevel');ease.samples=2;ease.inputs[0].default_value=.009;link(ease.outputs[0],bump.inputs['Normal'])
  link(bump.outputs[0],bs.inputs['Normal'])
 elif m['map']:
  t=picture(m['map']);col=mix('MULTIPLY',1,t.outputs[0],m['color']+[1])
  if m['cut']:
   al=picture(m['alpha'],True).outputs[0] if m['alpha'] else t.outputs[1];link(math_('GREATER_THAN',al,m['cut']),bs.inputs['Alpha'])
 if m['normal']:
  n=new('ShaderNodeNormalMap');n.uv_map='uv';n.inputs[0].default_value=m['normalScale'] or .4;link(picture(m['normal'],True).outputs[0],n.inputs['Color']);link(n.outputs[0],bs.inputs['Normal'])
 if col is not None:link(col,bs.inputs['Base Color'])
 if m['plant'] and col is not None and bs.inputs['Alpha'].links:
  # Light passes through leaves.
  tr=new('ShaderNodeBsdfTranslucent');link(mix('MULTIPLY',1,col,(1,1.08,.45,1)),tr.inputs[0]);tp=new('ShaderNodeBsdfTransparent');cutm=new('ShaderNodeMixShader');link(bs.inputs['Alpha'].links[0].from_socket,cutm.inputs[0]);link(tp.outputs[0],cutm.inputs[1]);link(tr.outputs[0],cutm.inputs[2])
  add=new('ShaderNodeMixShader');add.inputs[0].default_value=.25;link(bs.outputs[0],add.inputs[1]);link(cutm.outputs[0],add.inputs[2]);link(add.outputs[0],output.inputs[0])
 mats.append(mat)
by={}
for g in meta['groups']:by.setdefault(g['mat'],[]).append(g)
for mi,gs in by.items():
 V,N,U,R,I,base=[],[],[],[],[],0
 for g in gs:
  f=lambda e,t,n:np.fromfile(src/f"{g['id']}.{e}",t).reshape(-1,n)
  v=f('pos','f',3);V.append(v[:,[0,2,1]]*[1,-1,1]);N.append(f('nor','f',3)[:,[0,2,1]]*[1,-1,1]);U.append(f('uv','f',2))
  if g['rel']:R.append(f('rel','f',2))
  I.append(f('tri','u4',3).astype('i')+base);base+=len(v)
 V,N,U,I=map(np.concatenate,(V,N,U,I))
 me=b.data.meshes.new('g%d'%mi);me.vertices.add(len(V));me.vertices.foreach_set('co',V.astype('f').ravel());me.loops.add(I.size);me.loops.foreach_set('vertex_index',I.ravel())
 me.polygons.add(len(I));me.polygons.foreach_set('loop_start',np.arange(0,I.size,3,dtype='i'));me.update()
 me.uv_layers.new(name='uv').data.foreach_set('uv',U[I.ravel()].ravel())
 if R:me.uv_layers.new(name='rel').data.foreach_set('uv',np.concatenate(R)[I.ravel()].ravel())
 me.polygons.foreach_set('use_smooth',np.ones(len(I),bool));me.normals_split_custom_set_from_vertices(N.astype('f'))
 obj('g%d'%mi,me).data.materials.append(mats[mi])
del V,N,U,R,I
# Open ground out to a hazy horizon, instead of the model's square edge.
me=b.data.meshes.new('Land');me.from_pydata([(-4000,-4000,-.05),(4000,-4000,-.05),(4000,4000,-.05),(-4000,4000,-.05)],[],[(0,1,2,3)])
mat=b.data.materials.new('Land');mat.use_nodes=True;nt=mat.node_tree;new=nt.nodes.new;link=nt.links.new
bs=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED');output=next(n for n in nt.nodes if n.type=='OUTPUT_MATERIAL');bs.inputs['Roughness'].default_value=1
sc=new('ShaderNodeVectorMath');sc.operation='SCALE';sc.inputs[3].default_value=.157;link(new('ShaderNodeNewGeometry').outputs['Position'],sc.inputs[0])
t=new('ShaderNodeTexImage');t.image=load(root/'assets/finishes/grass_ground.jpg');link(sc.outputs[0],t.inputs[0])
mu=new('ShaderNodeMixRGB');mu.blend_type='MULTIPLY';mu.inputs[0].default_value=1;mu.inputs[2].default_value=(.50,.58,.29,1);link(t.outputs[0],mu.inputs[1]);link(mu.outputs[0],bs.inputs['Base Color'])
fade=new('ShaderNodeMapRange');fade.interpolation_type='SMOOTHSTEP';fade.inputs['From Min'].default_value=70;fade.inputs['From Max'].default_value=620;link(new('ShaderNodeCameraData').outputs['View Distance'],fade.inputs[0])
haze=new('ShaderNodeEmission');haze.inputs[0].default_value=(.27,.252,.252,1);mx=new('ShaderNodeMixShader');link(fade.outputs[0],mx.inputs[0]);link(bs.outputs[0],mx.inputs[1]);link(haze.outputs[0],mx.inputs[2]);link(mx.outputs[0],output.inputs[0])
obj('Land',me).data.materials.append(mat)
for l in hang(b,s,lambda o:(s.collection.objects.link(o),o)[1],meta):l.data.energy*=LAMPS;l.data.color=[a*b for a,b in zip(l.data.color,WARMTH)]
print('Scene ready',flush=True)
# Draw a large picture in small overlapping pieces, so memory stays low, then blend the overlaps.
def pieces(w,h,path,grid,lap=32):
 r=s.render;r.use_border=r.use_crop_to_border=True;r.image_settings.file_format='PNG';total=np.zeros((h,w,3),'f');weight=np.zeros((h,w,1),'f')
 cols=[round(w*i/grid[0]) for i in range(grid[0]+1)];rows=[round(h*i/grid[1]) for i in range(grid[1]+1)]
 for j in range(grid[1]):
  for i in range(grid[0]):
   x0,x1,y0,y1=max(0,cols[i]-lap),min(w,cols[i+1]+lap),max(0,rows[j]-lap),min(h,rows[j+1]+lap)
   r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=x0/w,x1/w,y0/h,y1/h
   r.filepath=str(src/'piece.png');b.ops.render.render(write_still=True)
   im=b.data.images.load(r.filepath);im.colorspace_settings.name='Non-Color';W,H=im.size;a=np.empty(W*H*4,'f');im.pixels.foreach_get(a);b.data.images.remove(im)
   assert abs(W-(x1-x0))<2 and abs(H-(y1-y0))<2,(W,H,x1-x0,y1-y0)
   a=a.reshape(H,W,4);W=min(W,w-x0);H=min(H,h-y0);a=a[:H,:W,:3]
   ramp=lambda n,lo,hi:np.minimum(np.where(lo,(np.arange(n)+1)/(2*lap),1),np.where(hi,(n-np.arange(n))/(2*lap),1)).clip(0,1)
   m=(ramp(H,y0>0,y1<h)[:,None]*ramp(W,x0>0,x1<w)[None,:]).astype('f')[...,None]
   total[y0:y0+H,x0:x0+W]+=a*m;weight[y0:y0+H,x0:x0+W]+=m
 total/=np.maximum(weight,1e-6);im=b.data.images.new('whole',w,h);im.colorspace_settings.name='Non-Color';im.pixels.foreach_set(np.concatenate([total,np.ones((h,w,1),'f')],2).ravel())
 im.filepath_raw=str(path);im.file_format='JPEG';im.save(quality=90);b.data.images.remove(im);r.use_border=r.use_crop_to_border=False
cam=s.camera=obj('Camera',b.data.cameras.new('Tour'));cam.data.clip_start=.012;cam.data.clip_end=9000
base_exposure=s.view_settings.exposure
DECK=10.698 # DECKTOP in carve.mjs: the deck of the ship on its rock
views={'ship':((46.75,12.1,1.65),(37.2,0),.13),'gallery':((39,-11.5,5.7),(24,0),.06),'hall':((22.68,0,DECK+2.307),(10.78,0),.035),'boat':((38.78,4.2,DECK+1.65),(17.78,0),.13),'garden':((103.98,.2,1.65),(97,-14),.16),'court':((45,37,26),(22,0),-.41)}
for name in sys.argv[sys.argv.index('--')+1:]:
 (x,z,y),(ax,az),tilt=views[name];cam.location=(x,-z,y);s.view_settings.exposure=base_exposure+(.75 if name=='garden' else 0)
 for pano in map(int,os.getenv('KINDS','1,0').split(',')):
  d=Vector((ax-x,-(az-z),0))
  if pano:cam.data.type='PANO';cam.data.panorama_type='EQUIRECTANGULAR';w,h=int(os.getenv('WIDTH','6144')),0;h=w//2;c.samples=int(os.getenv('SPP','32'))
  else:cam.data.type='PERSP';cam.data.lens=16.8;d.z=d.length*math.tan(tilt);w=int(os.getenv('DETAIL','2560'));h=int(w*.625);c.samples=int(os.getenv('SPP','56'))
  cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler();s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100
  t=time.time();pieces(w,h,out/(name+('.jpg' if pano else '.detail.jpg')),(8,4) if pano else (4,2));print('DONE',name,'360' if pano else 'detail',round(time.time()-t),'s',flush=True)
