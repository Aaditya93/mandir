import bpy as b,numpy as np,json,math,os,sys,time
from mathutils import Vector
from pathlib import Path
root=Path(__file__).parent
tmp=Path('/tmp/pvtrace')
data=json.loads((tmp/'data.json').read_text())
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
p=b.context.preferences.addons['cycles'].preferences
p.compute_device_type='METAL';p.refresh_devices()
for d in p.devices:d.use=d.type=='METAL'
s.cycles.device=os.getenv('DEVICE','CPU')
s.cycles.use_auto_tile=True;s.cycles.tile_size=1536;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.1
s.cycles.samples=int(os.getenv('SPP','6'));s.cycles.use_denoising=True;s.cycles.denoising_use_gpu=os.getenv('DEVICE')=='GPU'
s.cycles.max_bounces=5;s.cycles.diffuse_bounces=3;s.cycles.glossy_bounces=2;s.cycles.transparent_max_bounces=7
s.cycles.sample_clamp_indirect=4
s.render.use_persistent_data=True
s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=95
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
s.view_settings.exposure=.06
def image(name):
 return b.data.images.load(str((tmp if name.endswith('png') else root/'finishes')/name),check_existing=True)
def obj(name,geo):
 o=b.data.objects.new(name,geo);s.collection.objects.link(o);return o
s.world=b.data.worlds.new('Daylight');s.world.use_nodes=True
nt=s.world.node_tree
sky=nt.nodes.new('ShaderNodeTexEnvironment');sky.image=image('sky.hdr')
nt.links.new(sky.outputs[0],nt.nodes['Background'].inputs[0]);nt.nodes['Background'].inputs[1].default_value=.41
sun=obj('Afternoon',b.data.lights.new('Sun','SUN'));sun.data.energy=5.2;sun.data.angle=.022;sun.data.color=(1,.82,.59)
sun.rotation_euler=Vector((-44,36,-41)).to_track_quat('-Z','Y').to_euler()
for x,y,z in data['lights']:
 l=obj('Brass lamps',b.data.lights.new('Warm light','POINT'));l.location=(x,-z,y);l.data.energy=39;l.data.color=(1,.49,.17);l.data.shadow_soft_size=.45
mats={}
def material(g):
 id=g['id']
 if id in mats:return mats[id]
 m=mats[id]=b.data.materials.new('finish'+str(id));m.use_nodes=True
 nt=m.node_tree;new=nt.nodes.new;link=nt.links.new
 bs=nt.nodes.get('Principled BSDF');col=g['color']+[1]
 bs.inputs['Roughness'].default_value=g.get('rough',.45)
 bs.inputs['Metallic'].default_value=g.get('metal',0)
 tx=g['tex']
 if tx=='map6.png':tx=None
 if id in [11,12,14,18,39,42]:
  bs.inputs['Roughness'].default_value=.29 if id in [18,39,42] else .39
 if id in [11,12,14]:col=[v*.79 for v in col[:3]]+[1]
 if id in [18,39,42]:col=[1.18,1.24,1.35,1]
 if id==30:bs.inputs['Roughness'].default_value=.08
 if id in [16,33]:bs.inputs['Metallic'].default_value=.86
 if id==31:tx='oak_wood_planks.jpg';col=[.84,.44,.23,1]
 bs.inputs['Base Color'].default_value=col
 if g.get('emit'):
  bs.inputs['Emission Color'].default_value=(1,.52,.1,1);bs.inputs['Emission Strength'].default_value=22
 if tx:
  tex=new('ShaderNodeTexImage');tex.image=image(tx)
  mul=new('ShaderNodeMixRGB');mul.blend_type='MULTIPLY';mul.inputs[0].default_value=1;mul.inputs[1].default_value=col
  link(tex.outputs[0],mul.inputs[2]);link(mul.outputs[0],bs.inputs[0])
  if g.get('cut'):
   alpha=tex.outputs[1]
   if g.get('alpha'):
    mask=new('ShaderNodeTexImage');mask.image=image(g['alpha']);alpha=mask.outputs[0]
   link(alpha,bs.inputs['Alpha'])
  if tx in ['oak_wood_planks.jpg','grass_ground.jpg','marble_01.jpg']:
   normal=new('ShaderNodeTexImage');normal.image=image(tx[:-4]+'_n.jpg');normal.image.colorspace_settings.name='Non-Color'
   norm=new('ShaderNodeNormalMap');norm.inputs[0].default_value=.32
   link(normal.outputs[0],norm.inputs[1]);link(norm.outputs[0],bs.inputs['Normal'])
 if id in [11,12,13,14,25,26,27,28]:
  noise=new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=72;noise.inputs['Detail'].default_value=4
  link(new('ShaderNodeNewGeometry').outputs['Position'],noise.inputs[0])
  bump=new('ShaderNodeBump');bump.inputs['Strength'].default_value=.27;bump.inputs['Distance'].default_value=.0025
  link(noise.outputs[0],bump.inputs['Height']);link(bump.outputs[0],bs.inputs['Normal'])
 return m
def geometry(g):
 v=np.asarray(g['pos'],dtype='f').reshape(-1,3)
 uv=np.asarray(g['uv'],dtype='f').reshape(-1,2)
 if g['alpha']:uv[:,1]=1-uv[:,1]
 uv*=g.get('repeat',[1,1])
 mat=np.array(g['items'],dtype='f').reshape(-1,4,4)
 xyz=(v@mat[:,:3,:3]+mat[:,None,3,:3]).reshape(-1,3)[:,[0,2,1]].copy();xyz[:,1]*=-1
 idx=np.asarray(g['idx'] or range(len(v)),dtype='i').reshape(-1,3)
 tris=idx[None,:,:]+(np.arange(len(mat),dtype='i')*len(v))[:,None,None]
 flip=np.linalg.det(mat[:,:3,:3])<0
 tris[flip]=tris[flip,:,::-1]
 tris=tris.reshape(-1,3)
 me=b.data.meshes.new(g['kind']);me.vertices.add(len(xyz));me.vertices.foreach_set('co',xyz.ravel())
 me.loops.add(tris.size);me.loops.foreach_set('vertex_index',tris.ravel())
 me.polygons.add(len(tris));me.polygons.foreach_set('loop_start',np.arange(0,tris.size,3,dtype='i'))
 me.update()
 me.uv_layers.new().data.foreach_set('uv',uv[tris.ravel()%len(v)].ravel())
 if g['kind'] in ['LatheGeometry','SphereGeometry','TorusGeometry','TubeGeometry','CylinderGeometry']:
  me.polygons.foreach_set('use_smooth',np.ones(len(tris),dtype=bool))
 o=obj(g['kind'],me);me.materials.append(material(g))
 if g['kind']=='BoxGeometry' and g['id'] in [25,26,27,28,29,31,39,11,12,14] and len(mat)<1100:
  mod=o.modifiers.new('Edge easing','BEVEL');mod.width=.009;mod.segments=2;mod.harden_normals=True
for g in data['groups']:
 if g['id']==10:g['items']=g['items'][::4]
 geometry(g)
del data
print('Scene imported',flush=True)
exec((root/'ornament.py').read_text())
cam=s.camera=obj('Camera',b.data.cameras.new('Walkthrough'));cam.data.clip_start=.012;cam.data.clip_end=600
views={'gallery':((39,-13.32,5.68),(24,0,6.5)),'hall':((25.74,0,5.707),(12,0,6.25)),'boat':((40,4.2,5.05),(19,0,7.35)),'garden':((102,-2,1.65),(97,-14,3.6)),'court':((45,37,26),(22,0,6.9)),'gate':((30,26,1.65),(30,16,4.1))}
for name in sys.argv[sys.argv.index('--')+1:]:
 loc,aim=views[name];cam.location=(loc[0],-loc[1],loc[2])
 direction=Vector((aim[0],-aim[1],aim[2]))-cam.location
 pano=os.getenv('PANO')=='1'
 if pano:
  cam.data.type='PANO';cam.data.panorama_type='EQUIRECTANGULAR';direction.z=0
 else:
  cam.data.type='PERSP';cam.data.lens=16.8
  direction.z=math.hypot(direction.x,direction.y)*math.tan(dict(gallery=.06,boat=.13,hall=.035,garden=.16,court=-.41)[name])
 cam.rotation_euler=direction.to_track_quat('-Z','Y').to_euler()
 w=int(os.getenv('WIDTH','960'));s.render.resolution_percentage=100;s.render.resolution_x=w;s.render.resolution_y=int(w*(.5 if pano else .625))
 s.render.filepath=str(tmp/(name+('-360' if pano else '')+'.jpg'))
 print('Starting',name,flush=True);b.ops.render.render(write_still=True)
