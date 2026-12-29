# The light of the walkthrough, in one place for the bake, the cleaner and the 360 views. Sun, sky and exposure are read from src/base/baked.js, so baked and rendered light always belong to the live sun.
import re,os
from pathlib import Path
_js=(Path(__file__).resolve().parent.parent/'src/base/baked.js').read_text()
def _find(p):
 m=re.search(p,_js)
 if not m:raise SystemExit('No longer found in baked.js: '+p)
 return m
_s=_find(r'sun\.intensity=([\d.]+);sun\.color\.setRGB\(([\d.,]+)\)')
SUN=float(os.getenv('SUN_POWER',_s[1]));SUN_COLOR=[float(v) for v in os.getenv('SUN',_s[2]).split(',')]
SKY=float(os.getenv('SKY',_find(r'scene\.environmentIntensity=scene\.backgroundIntensity=([\d.]+)')[1]))
EXPOSURE=float(_find(r'renderer\.toneMappingExposure=([\d.]+)')[1])
LAMPS=float(os.getenv('LAMPS','1.95')) # Their strength. The bake keeps it apart, bake-encode.py and tour.py apply it.
WARMTH=[float(v) for v in os.getenv('WARMTH','1,.87,.68').split(',')] # On top of the colour each lamp has in the bake, applied in the same two places.
# The furnished rooms: building, floor and outline.
_ROOMS=[(b,int(f),[float(v) for v in q.split(',')]) for p in sorted((Path(__file__).resolve().parent.parent/'src/carved/rooms').glob('*.js')) for b,f,q in re.findall(r"b:'([we])',f:(\d),rect:\[([^\]]*)\]",p.read_text())]
if len(_ROOMS)<20:raise SystemExit('The outlines of the rooms are no longer found in src/carved/rooms')
def furnished(x,y,z):return any(q[0]<x<q[2] and q[1]<z<q[3] and .45+3.6*f<y<(5 if f==0 else 5.05+3.6*f) for b,f,q in _ROOMS)
# Lamps. A lamp's colour goes part of the way to white: a camera indoors is balanced for its lamps.
# One that hangs close under a ceiling would burn a hot patch into it, so it shines downwards from a disk and the ceiling gets what the room throws back.
def hang(b,scene,link,meta):
 from math import cos,sin,pi
 from mathutils import Vector
 b.context.view_layer.update();dep=b.context.evaluated_depsgraph_get();lamps=[];near=0;kinds={}
 tinted=float(os.getenv('TINT','.55'));rooms=float(os.getenv('ROOMS','1.7'));passages=float(os.getenv('GALLERIES','.6'))
 for x,y,z,*e in meta['lamps']:
  at=Vector((x,-z,y));power=e[0] if e else 39;c=e[1:4] if len(e)>3 else (1,.86,.68);tint=[1+(v/max(c)-1)*tinted for v in c]
  under=scene.ray_cast(dep,at+Vector((.5,.3,0)),Vector((0,0,1)),distance=1.1)[0];near+=under
  # Rooms get stronger lamps, as in photographs. One lamp serves up to 40 m2 of a large room but is no stronger than one for 20 m2, so it gets more.
  # In a gallery the lamps would outshine the daylight and leave the sun patches pale, so they are weak there. A gallery is known by its parapet: a low ray stops at it, one at eye level goes over it.
  if under:
   if furnished(x,y,z):kind='large room' if power>=50 else 'room'
   elif len(e)>3 and e[2]==.84:
    hit,g,*_=scene.ray_cast(dep,at+Vector((.25,.15,-.2)),Vector((0,0,-1)),distance=8);g=g.z if hit else at.z-3
    def far(h,k):o=Vector((at.x,at.y,g+h));hit,p,*_=scene.ray_cast(dep,o,Vector((cos(k*pi/12),sin(k*pi/12),0)),distance=98);return (p-o).length if hit else 99
    kind='gallery' if sum(far(1.6,k)>far(.5,k)+1 for k in range(24))>=6 else 'room'
   else:kind='room' if sum(scene.ray_cast(dep,at-Vector((0,0,.5)),Vector((cos(k*pi/6),sin(k*pi/6),0)),distance=30)[0] for k in range(12))>=11 else 'open'
   power*={'large room':rooms*1.6,'room':rooms,'gallery':passages,'open':1}[kind];kinds[kind]=kinds.get(kind,0)+1
  d=b.data.lights.new('Lamp','AREA' if under else 'POINT');l=link(b.data.objects.new('Lamp',d));l.location=(at.x,at.y,at.z-(.12 if under else 0));d.energy=power*(.75 if under else 1);d.color=tint;lamps.append(l)
  if under:d.shape='DISK';d.size=1.1
  else:d.shadow_soft_size=.45
 print('lamps',len(meta['lamps']),'under a ceiling',near,kinds,flush=True);return lamps
