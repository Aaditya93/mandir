# One-off: reads the client's floor plan PDF (<repo>/reference/client/*.pdf) and writes the wall runs of each floor to ../src/base/walls.json.
# Run: python3 tools/extract-walls.py (needs pymupdf). It overwrites walls.json, so only run it to rebuild that file.
"""Recover likely wall runs by pairing parallel strokes in the western block."""
import pymupdf as f,glob,json
from pathlib import Path
HERE=Path(__file__).resolve().parent
PDFS=sorted((HERE.parent.parent/'reference'/'client').glob('*.pdf'))
if not PDFS:raise SystemExit('no PDF in reference/client')
doc=f.open(PDFS[0])
floors=[]
for i,p in enumerate(doc):
 paths=p.get_drawings()
 r=next(a['rect'] for a in paths if abs(a['rect'].width-457.74)<.05 and abs(a['rect'].height-183.18)<.05)
 sx,sz=45.72/r.width,18.288/r.height
 lines=[[],[]]
 for a in paths:
  if round(a['width'] or 0,2) not in (.57,.72):continue
  for item in a['items']:
   if item[0]!='l':continue
   (x,y),(u,v)=[((q.x-r.x0)*sx,(q.y-r.y0)*sz) for q in item[1:]]
   if not all(-24.4<t<60.6 for t in (x,u)) or not all(-26.4<t<20.5 for t in (y,v)):continue
   if abs(y-v)<.005:lines[0].append((y,min(x,u),max(x,u)))
   if abs(x-u)<.005:lines[1].append((x,min(y,v),max(y,v)))
 walls=set()
 for axis,group in enumerate(lines):
  for k,l,h in group:
   for j,b,e in group:
    if not (.143<j-k<.158 or .21<j-k<.24):continue
    low,high=max(l,b),min(h,e)
    if high-low<.07:continue
    vals=[low,k,high,j] if not axis else [k,low,j,high]
    walls.add(tuple(round(t,3) for t in vals))
 floors.append(sorted(walls))
 print(i,len(walls))
json.dump(floors,open(HERE.parent/'src'/'base'/'walls.json','w'))
