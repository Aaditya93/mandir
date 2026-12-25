# Carving patterns for the improved model: vases, lotuses and petals. Writes the improved jangha and nara, and the
# vase, lotus and petal reliefs, into ../assets/relief.
# Run it AFTER tools/relief-base.py. This file's jangha and nara win only if it runs last; the base run overwrites them.
#   python3 tools/relief.py
from pathlib import Path
import numpy as np
here=Path(__file__).resolve().parent
# The base file's definitions (everything above its elephant section), with its output folder pointed at ../assets/relief.
source=(here/'relief-base.py').read_text().split('# Elephants')[0]
old="Path(__file__).resolve().parent.parent/'assets'/'relief'"
assert old in source,'relief-base.py output line changed: update old= here'
exec(compile(source.replace(old,"Path(%r)"%str(here.parent/'assets'/'relief')),'relief','exec'))
pi=np.pi
def leaf(r,x,y,a,L,w,d=.05,base=0):
 # A pointed leaf with a raised midrib, growing from (x,y) in direction a.
 for q in (-1,1):r.limb([(x,y,w*.35),(x+L*.4*np.cos(a)+q*w*.38*-np.sin(a),y+L*.4*np.sin(a)+q*w*.38*np.cos(a),w*.55),(x+L*np.cos(a),y+L*np.sin(a),w*.06)],w,d,base)
 r.limb([(x,y,w*.12),(x+L*.96*np.cos(a),y+L*.96*np.sin(a),w*.04)],w*.12,.02,base+d*.85)
def lotus(r,x,y,R,base=0,n=8):
 for i in range(n):
  a=(i+.5)*2*pi/n;r.blob(x+.70*R*np.cos(a),y+.70*R*np.sin(a),.30*R,.21*R,a,.045,base)
 for i in range(n):
  a=i*2*pi/n;r.blob(x+.52*R*np.cos(a),y+.52*R*np.sin(a),.31*R,.17*R,a,.06,base+.02)
 for i in range(16):a=i*pi/8;r.blob(x+.235*R*np.cos(a),y+.235*R*np.sin(a),.045*R,.045*R,0,.025,base+.05)
 r.blob(x,y,.19*R,.19*R,0,.06,base+.05)
def side(r,x,y,a,L,w,t=1,**k):
 for q in (-1,1):leaf(r,x+q*0,y,pi/2-q*a,L,w,**k)
def bloom(r,x,y,s):
 # Lotus seen from the side.
 for a,L in ((1.15,.9),(.78,1),(.40,1.08)):
  for q in (-1,1):leaf(r,x,y,pi/2-q*a,.17*s*L,.055*s,.05)
 leaf(r,x,y,pi/2,.19*s,.07*s,.065);r.blob(x,y-.004,.05*s,.03*s,0,.07)
def vase(r,x):
 r.slab(x-.17,x+.17,.12,.17,.10);r.blob(x,.195,.12,.035,0,.09);r.limb([(x,.2,.05),(x,.27,.04)],.05,.08)
 r.blob(x,.42,.205,.165,0,.17)
 for i in range(-7,8):t=i/7.6;r.blob(x+.2*t,.44-.03*(1-t*t),.0125,.0125,0,.03,.168*np.sqrt(1-t*t)*.97)
 for i in range(-3,4):t=i/3.7;leaf(r,x+.09*t,.275+.012*abs(i),pi/2-t*.75,.12,.032,.025,.15*np.sqrt(1-t*t*.8)*.8)
 r.limb([(x,.55,.075),(x,.61,.06)],.075,.10);r.blob(x,.635,.135,.026,0,.12)
 for q in (-1,1):
  # Foliage spills over the rim, then stems climb in S-curves.
  r.limb([(x+q*.06,.65,.02),(x+q*.15,.69,.018),(x+q*.215,.63,.014),(x+q*.225,.55,.01)],.02,.06);leaf(r,x+q*.21,.62,-pi/2+q*.12,.17,.05);leaf(r,x+q*.15,.68,-pi/2+q*.35,.13,.04)
  P=[(x+q*(.03+.13*np.sin(t*pi*1.02)),.66+.62*t,.013) for t in np.linspace(0,1,18)];r.limb(P,.013,.05)
  for t,b in ((.2,.5),(.45,-.1),(.7,-.6)):leaf(r,x+q*(.03+.13*np.sin(t*pi)),.66+.62*t,pi/2-q*(1.0-b*.6),.105,.036)
  bloom(r,x+q*.17,1.13,.62);r.limb([(x+q*.12,1.03,.01),(x+q*.17,1.12,.01)],.01,.05)
 r.limb([(x,.66,.016),(x,1.32,.014)],.016,.06)
 for y in (.76,.98):
  for q in (-1,1):leaf(r,x,y,pi/2-q*.75,.10,.034)
 lotus(r,x,.96+.0,.085,.03);bloom(r,x,1.34,1.35)
 for i in range(5):r.blob(x+(i-2)*.03,1.655-.010*abs(i-2),.013,.013,0,.04)
def medallions(r,x):
 for y,R in ((.40,.20),(.92,.215),(1.44,.20)):
  lotus(r,x,y,R)
  for i in range(36):a=i*pi/18;r.blob(x+1.10*R*np.cos(a),y+1.10*R*np.sin(a),.0125,.0125,0,.035)
 for y in (.66,1.18):
  for q in (-1,1):leaf(r,x+q*.03,y,pi/2-q*pi/2,.20,.055)
  for a in (0,pi):leaf(r,x,y,pi/2+a,.05,.03)
  r.blob(x,y,.032,.032,0,.07)
 for y in (.17,1.67):
  for q in (-1,1):leaf(r,x+q*.12,y,pi/2-q*pi/2,.13,.035)
r=Relief(2048,1536,3.2,2.4)
for i in range(4):
 x=.4+i*.8
 for q in (-1,1):
  r.slab(x+q*.31-.035,x+q*.31+.035,.12,1.72,.07);r.slab(x+q*.31-.055,x+q*.31+.055,1.6,1.68,.1);r.slab(x+q*.31-.055,x+q*.31+.055,.12,.22,.1)
  for j in range(9):r.blob(x+q*.31,.32+j*.14,.026,.05,0,.04,.06)
 r.slab(x-.36,x+.36,1.72,1.8,.12);r.slab(x-.38,x+.38,.02,.12,.12)
 for j in range(9):r.blob(x-.32+j*.08,.07,.032,.036,0,.03,.12)
 for j in range(5):
  w=.33-j*.065;r.slab(x-w,x+w,1.82+j*.1,1.9+j*.1,.10-.008*j)
  for q in np.linspace(-w+.04,w-.04,max(1,5-j)):r.blob(x+q,1.865+j*.1,.034,.034,0,.045,.08);r.blob(x+q,1.865+j*.1,.013,.013,0,.03,.118)
 r.blob(x,2.35,.05,.05,0,.08)
 (vase if i%2==0 else medallions)(r,x)
r.save('jangha')
# Lotus-petal course for cornices and dome rings.
r=Relief(2048,512,3.2,.8);border(r)
def petal(r,x,y,w,L,d,base):
 # Cushioned lotus petal: full at the foot, drawn to a point, with a rolled edge.
 for k in (-1,0,1):
  u=r.x-x-k*r.W;v=(r.y-y)/L;b=np.where((v>0)&(v<1),w*np.power(np.clip(v,1e-6,1),.22)*np.power(np.clip(1-v**3.2,0,1),.75),1e-6);q=np.abs(u)/b
  z=d*np.sqrt(np.clip(1-q**2.6,0,1))*(.72+.28*np.cos((v-.35)*2.2))+.010*np.exp(-((q-.86)/.07)**2)
  r.z=np.maximum(r.z,np.where((v>0)&(v<1)&(q<1),base+z,0))
for i in range(16):petal(r,i*.2,.10,.062,.56,.045,0)
for i in range(16):
 x=.1+i*.2;petal(r,x,.09,.088,.55,.06,.03);petal(r,x,.09,.046,.36,.03,.085);r.blob(x+.1,.695,.02,.02,0,.045)
r.save('nara')
# One lotus in a square tile with corner leaves, centred where the viewer samples a box face.
r=Relief(1024,1024,1,1);x,y=.125,.5
r.slab(-1,2,0,.045,.07);r.slab(-1,2,.955,1,.07);r.slab(x+.455,x+.545,-1,2,.07)
for n,R,L,w,b in ((16,.20,.21,.052,0),(12,.12,.20,.056,.03),(8,.045,.17,.056,.06)):
 for i in range(n):
  a=(i+.5*(n==12))*2*pi/n;c,q=np.cos(a),np.sin(a)
  for k in (-1,0,1):
   u=(r.x-x-k)*c+(r.y-y)*q;v=-(r.x-x-k)*q+(r.y-y)*c;t=(u-R)/L;ok=(t>0)&(t<1)
   h=np.where(ok,w*np.power(np.clip(t,1e-6,1),.45)*np.power(np.clip(1-np.clip(t,0,1)**3,0,1),.7)*1.25,1e-6);e=np.abs(v)/h
   r.z=np.maximum(r.z,np.where(ok&(e<1),b+.055*np.sqrt(np.clip(1-e**2.4,0,1))+.008*np.exp(-(e/.10)**2),0))
r.blob(x,y,.062,.062,0,.07,.09)
for i in range(14):a=i*pi/7;r.blob(x+.078*np.cos(a),y+.078*np.sin(a),.013,.013,0,.03,.10)
for i in range(44):a=i*pi/22;r.blob(x+.435*np.cos(a),y+.435*np.sin(a),.017,.017,0,.04)
for a in (pi/4,3*pi/4,5*pi/4,7*pi/4):
 for d in (-.38,.38):leaf(r,x+.60*np.cos(a),y+.60*np.sin(a),a+pi+d,.13,.036)
r.save('padma')
