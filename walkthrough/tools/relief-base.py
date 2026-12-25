# Sculpts the tileable stone reliefs (elephants, horses, jangha, vela, jala and more) from ellipsoids into ../assets/relief.
# Each output packs normal X, normal Y and cavity into one JPEG. Needs numpy and ffmpeg. Run it FIRST:
#   python3 tools/relief-base.py
# then tools/relief.py, which overwrites jangha and nara with the improved versions. The reverse order loses them.
# It overwrites the files in assets/relief, so only run it to rebuild them. It exec's the part above the elephant
# section of this file, so keep the marker below and the output line in the form relief.py replaces.
import numpy as np,subprocess,sys
from pathlib import Path
out=Path(__file__).resolve().parent.parent/'assets'/'relief'
class Relief:
 def __init__(s,w,h,W,H):
  s.w,s.h,s.W,s.H=w,h,W,H;s.x,s.y=np.meshgrid((np.arange(w)+.5)/w*W,(1-(np.arange(h)+.5)/h)*H);s.z=np.zeros((h,w))
 def win(s,x0,x1,y0,y1):
  a,b=max(0,int(x0/s.W*s.w)),min(s.w,int(x1/s.W*s.w)+2);c,d=max(0,int((1-y1/s.H)*s.h)),min(s.h,int((1-y0/s.H)*s.h)+2)
  return (slice(c,d),slice(a,b)) if b>a and d>c else None
 def blob(s,x,y,rx,ry,a=0,d=.1,base=0,wrap=True):
  for k in ((-1,0,1) if wrap else (0,)):
   R=max(rx,ry);w=s.win(x+k*s.W-R,x+k*s.W+R,y-R,y+R)
   if w is None:continue
   u=s.x[w]-x-k*s.W;v=s.y[w]-y
   c,n=np.cos(a),np.sin(a);q=1-((u*c+v*n)/rx)**2-((-u*n+v*c)/ry)**2
   s.z[w]=np.maximum(s.z[w],np.where(q>0,base+d*np.sqrt(np.maximum(q,0)),0))
 def limb(s,pts,r,d=.08,base=0):
  pts=[(p+(r,) if len(p)==2 else p) for p in pts]
  for (a,b,ra),(c,e,rc) in zip(pts,pts[1:]):
   for k in (-1,0,1):
    R=max(ra,rc);w=s.win(min(a,c)+k*s.W-R,max(a,c)+k*s.W+R,min(b,e)-R,max(b,e)+R)
    if w is None:continue
    u=s.x[w]-a-k*s.W;v=s.y[w]-b;dx,dy=c-a,e-b;L=dx*dx+dy*dy+1e-9;t=np.clip((u*dx+v*dy)/L,0,1);R=ra+(rc-ra)*t
    q=1-((u-t*dx)**2+(v-t*dy)**2)/R**2;s.z[w]=np.maximum(s.z[w],np.where(q>0,base+d*(R/max(ra,rc))*np.sqrt(np.maximum(q,0)),0))
 def slab(s,x0,x1,y0,y1,d):
  for k in (-1,0,1):
   e=np.minimum(np.minimum(s.x-k*s.W-x0,x1-s.x+k*s.W),np.minimum(s.y-y0,y1-s.y));s.z=np.maximum(s.z,d*np.clip(e/.012,0,1))
 def save(s,name,strength=1):
  z=s.z;fx=np.fft.fftfreq(s.w)[None,:]*s.w/s.W;fy=np.fft.fftfreq(s.h)[:,None]*s.h/s.H
  F=np.fft.fft2(z);blur=lambda r:np.fft.ifft2(F*np.exp(-2*(np.pi*r)**2*(fx**2+fy**2))).real
  z=blur(.003);gx=(np.roll(z,-1,1)-np.roll(z,1,1))*s.w/s.W/2;gy=-(np.roll(z,-1,0)-np.roll(z,1,0))*s.h/s.H/2
  n=1/np.sqrt(gx*gx+gy*gy+1);ao=np.clip(1-7*np.maximum(blur(.022)-z,0)-4*np.maximum(blur(.06)-z,0),.12,1)
  rgb=np.stack([-gx*n*.5+.5,-gy*n*.5+.5,ao],-1);b=(np.clip(rgb,0,1)*255+.5).astype('u1')
  subprocess.run(['/opt/homebrew/bin/ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{s.w}x{s.h}','-i','-','-pix_fmt','yuvj444p','-q:v','4',str(out/(name+'.jpg'))],input=b.tobytes(),check=True)
def border(r):
 r.slab(-1,r.W+1,0,.035,.05);r.slab(-1,r.W+1,r.H-.035,r.H,.05)
 n=int(r.W/.05)
 for i in range(n):r.blob((i+.5)*r.W/n,.05,.017,.014,d=.03);r.blob((i+.5)*r.W/n,r.H-.05,.017,.014,d=.03)
# Elephants, each with a different trunk and stride.
r=Relief(2048,512,2.8,.7);border(r)
for i in range(4):
 x=.35+i*.7;k=[.0,.05,-.03,.03][i]
 r.limb([(x+.17,.33),(x+.19+k,.075)],.052,.075);r.limb([(x-.13,.33),(x-.15-k,.075)],.055,.075)
 r.limb([(x+.09,.32),(x+.07-k,.075)],.055,.1);r.limb([(x-.2,.33),(x-.21+k,.075)],.055,.1)
 r.blob(x-.03,.385,.225,.15,0,.14);r.blob(x-.14,.4,.12,.14,0,.13)
 r.blob(x+.2,.46,.095,.105,0,.15);r.blob(x+.18,.53,.05,.045,0,.13)
 T=[[(.27,.43,.045),(.315,.32,.036),(.31,.2,.028),(.345,.13,.02)],[(.27,.43,.045),(.32,.35,.036),(.36,.43,.026),(.33,.52,.018)],[(.27,.43,.045),(.31,.3,.035),(.27,.2,.026),(.23,.18,.02)],[(.27,.43,.045),(.33,.36,.036),(.34,.25,.028),(.39,.21,.02)]][i]
 r.limb([(x+a,b,c) for a,b,c in T],.04,.1);r.limb([(x+.255,.39,.018),(x+.33,.375,.008)],.018,.15)
 r.blob(x+.125,.44,.07,.1,.25,.045,.13);r.blob(x+.225,.485,.011,.009,0,.02,.14)
 r.limb([(x-.255,.42),(x-.285,.3),(x-.275,.2)],.013,.05)
 r.blob(x-.04,.44,.115,.075,0,.03,.135)
 for j in range(6):r.blob(x-.13+j*.036,.38,.012,.012,0,.02,.145)
 r.limb([(x-.03,.53),(x-.02,.6)],.036,.09);r.blob(x-.015,.635,.026,.028,0,.09);r.limb([(x-.01,.59),(x+.06,.56),(x+.1,.6)],.013,.08)
r.save('gaja')
# Horses and riders.
r=Relief(2048,512,2.4,.6);border(r)
for i in range(4):
 x=.28+i*.6;k=[.05,.0,.06,.02][i]
 for a,b,c,d in [(.12,.27,.17+k,.1),(.09,.27,.07+k,.075),(-.13,.27,-.19,.1),(-.11,.26,-.07-k,.07)]:
  r.limb([(x+a,b,.036),(x+(a+c)/2+.02,.18,.02),(x+c,d,.014)],.03,.07);r.blob(x+c+.01,d-.012,.02,.013,0,.05)
 r.blob(x-.01,.3,.165,.078,0,.11);r.blob(x-.12,.31,.075,.08,0,.11);r.blob(x+.11,.31,.07,.08,0,.11)
 r.limb([(x+.13,.35,.055),(x+.185,.45,.036)],.05,.1);r.limb([(x+.18,.46,.036),(x+.25,.4,.019)],.03,.1);r.limb([(x+.18,.485,.012),(x+.175,.52,.005)],.01,.08)
 for j in range(6):r.blob(x+.105+j*.013,.37+j*.02,.018,.011,.8,.03,.085)
 r.limb([(x-.18,.34),(x-.235,.31),(x-.24,.2)],.018,.06)
 r.blob(x-.01,.36,.07,.035,0,.03,.1);r.limb([(x+.0,.36),(x+.03,.27),(x+.0,.22)],.019,.11)
 r.limb([(x-.01,.38,.032),(x-.005,.46,.036)],.035,.1);r.blob(x,.515,.024,.027,0,.1);r.blob(x-.005,.54,.027,.014,0,.1);r.limb([(x,.455),(x+.06,.43),(x+.11,.44)],.013,.1);r.limb([(x-.01,.455),(x-.07,.44),(x-.09,.5)],.012,.09)
r.save('ashva')
def figure(r,x,y,s,p,base=0):
 # Tribhanga stance: hips and shoulders lean against each other.
 L=lambda pts,q,d=.06:r.limb([(x+a*s,y+b*s,c*s) for a,b,c in pts],q*s,d*s+base*0,base)
 B=lambda a,b,c,d,e,f=0,g=0:r.blob(x+a*s,y+b*s,c*s,d*s,f,e*s,base+g*s)
 h=[.035,-.035,.02,-.02,.04,-.03][p%6]
 # Pleated drape from waist to ankle, with a swinging hem.
 k=[-.05,.02,-.06,.03,-.04,.02][p%6]
 L([(h,.46,.085),(h*.6+k*.5,.25,.115),(k,.07,.135)],.09,.075)
 for j in range(-3,4):r.limb([(x+a*s,y+b*s,c*s) for a,b,c in [(h+j*.018,.43,.009),(h*.6+k*.5+j*.027,.25,.012),(k+j*.034,.03,.015)]],.015*s,.03*s,base+(.068-.0022*j*j)*s)
 L([(h+.06,.46,.03),(k+.15,.2,.02),(k+.17,.08,.03)],.03,.07)
 B(k+.06,.03,.05,.02,.06);B(k-.07,.03,.05,.02,.06)
 B(h,.47,.095,.06,.08);L([(h,.48,.055),(-h*.3,.58,.045),(-h*.6,.68,.068)],.06,.075);B(-h*.6,.665,.078,.05,.05,0,.045)
 B(-h*.6,.71,.1,.034,.07);L([(-h*.6,.73,.024),(-h*.4,.78,.024)],.02,.06);B(-h*.3,.835,.044,.054,.095);B(-h*.3,.905,.04,.05,.08);B(-h*.3,.955,.018,.03,.07)
 u=-h*.6
 A=[[(.1,.71),(.2,.66),(.17,.8)],[(.1,.71),(.18,.6),(.08,.55)],[(.1,.71),(.2,.77),(.13,.92)],[(.1,.71),(.17,.6),(.2,.48)],[(.1,.71),(.21,.72),(.25,.84)],[(.1,.71),(.16,.61),(.05,.62)]][p%6]
 C=[[(-.1,.71),(-.18,.6),(-.08,.52)],[(-.1,.71),(-.21,.74),(-.14,.9)],[(-.1,.71),(-.19,.62),(-.24,.52)],[(-.1,.71),(-.2,.65),(-.2,.8)],[(-.1,.71),(-.17,.6),(-.07,.6)],[(-.1,.71),(-.2,.75),(-.24,.87)]][p%6]
 for q in (A,C):L([(a+u,b,.026-.004*i) for i,(a,b) in enumerate(q)],.024,.06)
 for j in range(5):B(h-.07+j*.035,.445-.012*(2-abs(j-2)),.013,.013,.03,0,.075)
 if p%6==1:B(h-.02,.56,.09,.045,.05,.2,.08)
 if p%6==5:L([(.0,.62,.012),(.2,.72,.03)],.02,.12)
 for j in range(9):
  t=(j-4)/4;B(-h*.6+t*.055,.69-.13*(1-t*t),.012,.012,.035,0,.07)
r=Relief(2048,512,3.2,.8);border(r)
for i in range(8):figure(r,.2+i*.4,.085,.68,[0,1,2,3,4,5,2,1][i])
r.save('nara')
# Wall panels: figures below tiered canopies, alternating with narrow recessed bays.
r=Relief(2048,1536,3.2,2.4)
for i in range(4):
 x=.4+i*.8;narrow=i%2
 for q in (-1,1):
  r.slab(x+q*.31-.035,x+q*.31+.035,.12,1.72,.07);r.slab(x+q*.31-.055,x+q*.31+.055,1.6,1.68,.1);r.slab(x+q*.31-.055,x+q*.31+.055,.12,.22,.1)
  for j in range(9):r.blob(x+q*.31,.32+j*.14,.026,.05,0,.04,.06)
 r.slab(x-.36,x+.36,1.72,1.8,.12);r.slab(x-.38,x+.38,.02,.12,.12)
 for j in range(9):r.blob(x-.32+j*.08,.07,.032,.036,0,.03,.12)
 for j in range(5):
  w=.33-j*.065;r.slab(x-w,x+w,1.82+j*.1,1.9+j*.1,.10-.008*j)
  for q in np.linspace(-w+.04,w-.04,max(1,5-j)):
   for a,R in ((.035,.0),(.018,.03)):r.blob(x+q,1.865+j*.1,a,a,0,.03+R*.5,.08)
 r.blob(x,2.35,.05,.05,0,.08)
 figure(r,x,.2,1.36 if not narrow else 1.28,[0,3,2,5][i])
r.save('jangha')
# Scrolling vine.
r=Relief(1024,256,1.2,.3);border(r)
for i in range(60):
 a=i/60;b=(i+1)/60;f=lambda t:(t*1.2,.15+.055*np.sin(4*np.pi*t));r.limb([f(a),f(b)],.011,.04)
for i in range(4):
 cx=.15+i*.3;q=1 if i%2 else -1;cy=.15+q*.012
 P=[(cx+(.075-.055*t)*np.cos(t*8*q+q*1.5),cy+(.075-.055*t)*np.sin(t*8*q+q*1.5)) for t in np.linspace(0,1,24)];r.limb(P,.01,.04)
 for t in range(7):a=t*2*np.pi/7;r.blob(cx+.021*np.cos(a),cy+.021*np.sin(a),.015,.009,a,.035,.02)
 for t in range(6):a=t*1.05+.3;r.blob(cx+.1*np.cos(a),cy+.088*np.sin(a),.03,.014,a+.8*q,.035)
r.save('vela')
# Interlaced horseshoe windows used across the spire.
r=Relief(1024,1024,1.6,1.6)
for row in range(4):
 for c in range(4):
  x=(c+.5*(row%2)+.25)*.4;y=row*.4+.2
  for k in (-1,0,1):
   v=s_y=r.y-y-k*1.6
   for j in (-1,0,1):
    u=r.x-x-j*1.6;d=np.hypot(u,v)
    for R,t,h in ((.17,.03,.075),(.105,.02,.05)):
     q=1-((d-R)/t)**2;q=np.where((v<-.09)&(np.abs(u)<.1),0,q);r.z=np.maximum(r.z,h*np.sqrt(np.maximum(q,0)))
    q=1-(d/.05)**2;r.z=np.maximum(r.z,.06*np.sqrt(np.maximum(q,0)))
    q=1-((np.abs(u)-.15)/.028)**2-((v+.14)/.035)**2;r.z=np.maximum(r.z,.07*np.sqrt(np.maximum(q,0)))
    q=1-(u/.022)**2-((v-.2)/.045)**2;r.z=np.maximum(r.z,.08*np.sqrt(np.maximum(q,0)))
r.save('jala')
