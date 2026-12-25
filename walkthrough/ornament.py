# Additional shallow relief details on the stone frieze and mandapa ceiling
def newmat(name,c,rough=.4):
 m=b.data.materials.new(name);m.diffuse_color=(*c,1);m.roughness=rough;return m
bone=newmat('Ivory relief',(.75,.69,.56));accent=newmat('Champagne bronze',(.43,.255,.085),.28);accent.metallic=.77
b.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8)
proto=b.context.object
for poly in proto.data.polygons:poly.use_smooth=True
variants={}
def petal(loc,scale,angles,mat):
 if mat not in variants:
  geo=proto.data.copy();geo.materials.append(mat);variants[mat]=geo
 o=obj('Relief',variants[mat]);o.location=loc;o.scale=scale;o.rotation_euler=angles
tau=math.tau
for x,r in [(21,6),(9,3.54),(29,2.04)]:
 for radius,count,depth in [(.69,48,.058),(.51,32,.10),(.32,24,.15),(.14,16,.21)]:
  for i in range(count):
   a=tau*i/count
   petal((34-.59*x+.59*r*radius*math.cos(a),.59*r*radius*math.sin(a),7.39-depth*.52),(.59*r*.124,.59*r*radius*2.48/count,depth),(0,-.11,a),bone)
 for radius in [.21,.41,.605,.79]:
  b.ops.mesh.primitive_torus_add(major_segments=96,minor_segments=8,major_radius=.59*r*radius,minor_radius=.021,location=(34-.59*x,0,7.27))
  b.context.object.data.materials.append(accent)
 petal((34-.59*x,0,7.13),(.22,.22,.23),(0,0,0),accent)
for x in [5,9,13,17,25,29,33,37,41,44]:
 for z in [-6,-2,2,6]:
  if x>=33 and x<=41 and abs(z)==2:continue
  for y in [2.31,3.99]:
   b.ops.mesh.primitive_torus_add(major_segments=24,minor_segments=6,major_radius=.198,minor_radius=.013,location=(34-.59*x,.59*z,3.4+.73*y))
   b.context.object.data.materials.append(accent)
b.data.objects.remove(proto,do_unlink=True)
# A broken tree line replaces the straight edge of the model ground.
import random
random.seed(71)
crowns=[o for o in s.objects if o.type=='MESH' and o.data.materials and o.data.materials[0] in [mats[45],mats[46],mats[47]]]
for o in crowns:
 for i in range(3):
  tree=obj('Distant planting',o.data)
  tree.location=(random.uniform(-26,24),(-1 if i%2 else 1)*(115+18*i),-.5)
  tree.scale=(1.25,1.2,1.6+i*.2)
