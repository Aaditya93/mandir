# One-off: downloads the Poly Haven textures, sky and plant model used by the walkthrough into ../assets/finishes.
# It overwrites those files, so only run it to rebuild them from scratch. Run: python3 tools/finishes.py (needs curl and internet).
import subprocess as sp, json,concurrent.futures as cf
from pathlib import Path
OUT=Path(__file__).resolve().parent.parent/'assets'/'finishes'
def fetch(url,*args):
 return sp.check_output(['curl','--retry','2','-fsSL',url,*args])
def asset(n):
 d=json.loads(fetch('https://api.polyhaven.com/files/'+n))
 def save(a,f):fetch(a['url'],'-o',str(OUT/f))
 if 'sky' in n:
  save(d['hdri']['2k']['hdr'],'sky.hdr')
 elif 'shrub' in n:
  g=d['gltf']['1k']['gltf']
  save(g,'plant.gltf');save(g['include'][n+'.bin'],'plant.bin')
  save(d['Alpha']['1k']['jpg'],'alpha.jpg')
  save(d['Diffuse']['1k']['jpg'],'plant.jpg')
 else:
  save(d['Diffuse']['1k']['jpg'],n+'.jpg')
  if n in ['grass_ground','marble_01','oak_wood_planks']:save(d['nor_gl']['1k']['jpg'],n+'_n.jpg')
with cf.ThreadPoolExecutor(6) as pool:list(pool.map(asset,['marble_01','white_plaster_02','shrub_03','kloppenheim_06_puresky','grass_ground','oak_wood_planks','clean_asphalt']))
