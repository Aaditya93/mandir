# Bake indirect sunlight, skylight and lamps into the shared atlas. Direct sun is rendered live by the viewer.
# Sky, sun and lamps are saved apart, each for a plain white light of the strength below. bake-encode.py gives them colour and strength and adds them up,
# so the balance of the light can change without a new bake. See daylight.py.
import bpy as b,numpy as np,json,base64,os,sys,time
from mathutils import Vector
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from daylight import hang
root=Path(__file__).resolve().parent.parent;src=Path(os.getenv('BAKE_DIR','/tmp/carved-bake'))
meta=json.loads((src/'meta.json').read_text());N=meta['size'];H=min(N,(int(meta.get('used',N))+15)//8*8)
# The used rows are baked in strips, so Cycles never holds the whole atlas in memory.
STRIPS=int(os.getenv('STRIPS','6'));R=-(-H//STRIPS)
SPP=int(os.getenv('SPP','64'));WHITE=float(os.getenv('WHITE','.88'))
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;s.render.engine='CYCLES'
p=b.context.preferences.addons['cycles'].preferences
p.compute_device_type='METAL';p.refresh_devices()
for d in p.devices:d.use=d.type=='METAL'
c=s.cycles;c.device='GPU';c.samples=SPP;c.use_adaptive_sampling=False
c.max_bounces=int(os.getenv('BOUNCES','6'));c.diffuse_bounces=c.max_bounces-1;c.glossy_bounces=0;c.transparent_max_bounces=5;c.sample_clamp_indirect=float(os.getenv('CLAMP','5'));c.sample_clamp_direct=0
s.render.use_persistent_data=False
def link(o):s.collection.objects.link(o);return o
s.world=b.data.worlds.new('Sky');s.world.use_nodes=True;nt=s.world.node_tree
sky=nt.nodes.new('ShaderNodeTexEnvironment');sky.image=b.data.images.load(str(root/'assets/finishes/sky.hdr'))
bg=next(n for n in nt.nodes if n.type=='BACKGROUND');nt.links.new(sky.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.41
sun=link(b.data.objects.new('Sun',b.data.lights.new('Sun','SUN')));sun.data.energy=5.2;sun.data.angle=.022;sun.data.color=(1,1,1)
sun.rotation_euler=Vector((-44,36,-41)).to_track_quat('-Z','Y').to_euler()
atlas=b.data.images.new('atlas',N,R,float_buffer=True,alpha=True);atlas.colorspace_settings.name='Non-Color'
mats=[]
for m in meta['materials']:
 mat=b.data.materials.new('m%d'%m['id']);mat.use_nodes=True;t=mat.node_tree;t.nodes.clear()
 out=t.nodes.new('ShaderNodeOutputMaterial');dif=t.nodes.new('ShaderNodeBsdfDiffuse')
 # Physically plausible reflectance. White marble and lime wash give back 60 to 75% of the light, not the 80% of their picture colour. With more, light runs round a white hall until nothing has a shape.
 dif.inputs[0].default_value=[min(v*WHITE,.72) for v in m['color']]+[1]
 shader=dif.outputs[0]
 if m['plant'] and m.get('alpha'):
  f=src/('alpha%d.png'%m['id']);f.write_bytes(base64.b64decode(m['alpha']))
  im=t.nodes.new('ShaderNodeTexImage');im.image=b.data.images.load(str(f));im.image.colorspace_settings.name='Non-Color'
  tr=t.nodes.new('ShaderNodeBsdfTransparent');mix=t.nodes.new('ShaderNodeMixShader');gt=t.nodes.new('ShaderNodeMath');gt.operation='GREATER_THAN';gt.inputs[1].default_value=m['cut']
  uv=t.nodes.new('ShaderNodeUVMap');uv.uv_map='tex';t.links.new(uv.outputs[0],im.inputs[0])
  t.links.new(im.outputs[0],gt.inputs[0]);t.links.new(gt.outputs[0],mix.inputs[0]);t.links.new(tr.outputs[0],mix.inputs[1]);t.links.new(dif.outputs[0],mix.inputs[2]);shader=mix.outputs[0]
 if m.get('jali'):
  # Pierced screens pass about half of the light.
  tr=t.nodes.new('ShaderNodeBsdfTransparent');mix=t.nodes.new('ShaderNodeMixShader');mix.inputs[0].default_value=.5
  t.links.new(tr.outputs[0],mix.inputs[1]);t.links.new(shader,mix.inputs[2]);shader=mix.outputs[0]
 t.links.new(shader,out.inputs[0])
 if not m['plant']:
  tex=t.nodes.new('ShaderNodeTexImage');tex.image=atlas;t.nodes.active=tex;tex.select=True
 mats.append(mat)
def build(name,groups,baked):
 V,U,I,M,S,base=[],[],[],[],[],0
 for g in groups:
  v=np.fromfile(src/f"{g['id']}.pos",'f').reshape(-1,3);u=np.fromfile(src/f"{g['id']}.uv",'f').reshape(-1,2);t=np.fromfile(src/f"{g['id']}.tri",'u4').reshape(-1,3).astype('i')
  V.append(np.stack([v[:,0],-v[:,2],v[:,1]],1));U.append(u[t.ravel()]);I.append(t+base);base+=len(v)
  M.append(np.full(len(t),g['mat'],'i'));S.append(np.full(len(t),g['smooth']))
 V=np.concatenate(V);U=np.concatenate(U);I=np.concatenate(I)
 me=b.data.meshes.new(name);me.vertices.add(len(V));me.vertices.foreach_set('co',V.ravel());me.loops.add(I.size);me.loops.foreach_set('vertex_index',I.ravel())
 me.polygons.add(len(I));me.polygons.foreach_set('loop_start',np.arange(0,I.size,3,dtype='i'));me.update()
 for m in mats:me.materials.append(m)
 me.polygons.foreach_set('material_index',np.concatenate(M));me.polygons.foreach_set('use_smooth',np.concatenate(S))
 if baked:
  l=me.uv_layers.new(name='lm');l.data.foreach_set('uv',(U/np.array([N,R],'f')).ravel().astype('f'));l.active=True;l.active_render=True
 else:
  l=me.uv_layers.new(name='tex')
  l.data.foreach_set('uv',U.ravel())
 print(name,len(V),len(I),flush=True)
 return link(b.data.objects.new(name,me))
G=meta['groups']
solid=build('building',[g for g in G if g['baked']],True)
# Baked cutouts (medallions, railing lattice) act as thin diffuse panels.
plants=[]
for i,m in enumerate(meta['materials']):
 sub=[g for g in G if not g['baked'] and g['mat']==i]
 if sub:
  o=build('plant%d'%i,sub,False)
  if m.get('alpha') and not m['flip']:
   l=o.data.uv_layers[0];a=np.empty(len(l.data)*2,'f');l.data.foreach_get('uv',a);a[1::2]=1-a[1::2];l.data.foreach_set('uv',a)
lamps=hang(b,s,link,meta)
b.context.view_layer.objects.active=solid;solid.select_set(True)
bk=s.render.bake;bk.use_clear=True;bk.margin=0;bk.use_pass_color=False
def bake(name,direct,sunlit,sky_on,lamps_on,spp):
 sun.hide_render=not sunlit
 for l in lamps:l.hide_render=not lamps_on
 bg.inputs[1].default_value=.41 if sky_on else 0
 c.samples=spp;c.seed+=1;bk.use_pass_direct=direct;bk.use_pass_indirect=True
 t=time.time();full=np.zeros((H,N,3),'f2');mask=np.zeros((H,N),bool);uv=solid.data.uv_layers['lm'];base=np.empty(len(uv.data)*2,'f');uv.data.foreach_get('uv',base);a=np.empty(N*R*4,'f')
 for k in range(STRIPS):
  move=base.copy();move[1::2]-=k;uv.data.foreach_set('uv',move);solid.data.update()
  b.ops.object.bake(type='DIFFUSE',pass_filter={q for q,v in {'DIRECT':direct,'INDIRECT':True}.items() if v},margin=0,use_clear=True)
  atlas.pixels.foreach_get(a);y=k*R;n=min(R,H-y);v=a.reshape(R,N,4)[:n];full[y:y+n]=v[...,:3];mask[y:y+n]=v[...,3]>0
 uv.data.foreach_set('uv',base);print('baked',name,round(time.time()-t),'s mean',full.astype('f').mean((0,1)),flush=True)
 np.save(out/(name+'.npy'),full);return mask
out=Path(os.getenv('BAKE_OUT',src))
# A full bake is made in two halves with different noise. Their difference tells the cleaner how much of the variation in a place is noise. A draft saves that time.
halves='ab' if SPP>=32 else 'a'
for name,k in (('sky',(True,False,True,False)),('sun',(False,True,False,False)),('lamps',(True,False,False,True))):
 (out/(name+'-b.npy')).unlink(missing_ok=True)
 for part in halves:mask=bake(name+'-'+part,*k,max(1,SPP//len(halves)))
np.save(out/'mask.npy',mask)
# How much of each texel a neighbouring block covers: rays from there meet the back of a face, or a face pressed flat against it. Only those glow in this pass, so 1 is buried and 0 is clear. The fronts are white: a black face would take in no light and read 0 everywhere.
for mat,m in zip(mats,meta['materials']):
 t=mat.node_tree;end=next(n for n in t.nodes if n.type=='OUTPUT_MATERIAL');mix=t.nodes.new('ShaderNodeMixShader');front=t.nodes.new('ShaderNodeBsdfDiffuse');glow=t.nodes.new('ShaderNodeEmission');side=t.nodes.new('ShaderNodeNewGeometry')
 front.inputs[0].default_value=(1,1,1,1);glow.inputs[1].default_value=0 if m['plant'] else 1;mat.cycles.emission_sampling='NONE'
 path=t.nodes.new('ShaderNodeLightPath');touch=t.nodes.new('ShaderNodeMath');touch.operation='LESS_THAN';touch.inputs[1].default_value=.02;either=t.nodes.new('ShaderNodeMath');either.operation='MAXIMUM'
 t.links.new(path.outputs['Ray Length'],touch.inputs[0]);t.links.new(side.outputs['Backfacing'],either.inputs[0]);t.links.new(touch.outputs[0],either.inputs[1]);t.links.new(either.outputs[0],mix.inputs[0]);t.links.new(front.outputs[0],mix.inputs[1]);t.links.new(glow.outputs[0],mix.inputs[2]);t.links.new(mix.outputs[0],end.inputs[0])
c.max_bounces=1;c.diffuse_bounces=1
bake('buried',True,False,False,False,32)
if not np.load(out/'buried.npy').any():raise SystemExit('No hidden texels found. The pass that marks them has failed.')
