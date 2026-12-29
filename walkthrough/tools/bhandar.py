# Makes the bhandar, the donation chest before the sanctum, from the client's picture of one: assets/bhandar/bhandar.jpg and bhandar.bin.
# Usage: python tools/bhandar.py picture.png mask.png      Needs numpy, scipy and opencv. The mask is white on the chest. Both are 1441 px wide and show the chest from the front, its feet on row 629.
# The front is a relief of the picture. The swans at the corners and the feet are round, the lid slopes back on all four sides, and the back is the front once more, turned round.
# File: two uint32 (corners, triangles), then uint16 places (metres * 30000 + 32768), uint16 picture places, uint8 shades padded to 4 bytes, uint16 triangles.
import sys,cv2,numpy as np
from pathlib import Path
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as blur
out=Path(__file__).resolve().parent.parent/'assets/bhandar';out.mkdir(exist_ok=True)
im=cv2.imread(sys.argv[1]);mask=cv2.imread(sys.argv[2],0)>127;H,W=mask.shape
MID,FOOT,WIDE=725,629,1.45;S=WIDE/1284;DEEP=.30  # DEEP: half of the depth of the body
step=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,'f8')-a)/(b-a),0,1))
TOP,EAVE,BODY=140,230,246
edge=lambda y:np.interp(y,[TOP,EAVE,BODY,515],[487,564,534,530])          # half width of lid and body on a row
back=lambda y:np.interp(y,[TOP,EAVE,BODY],[DEEP-.115,DEEP+.03,DEEP])       # half depth of lid and body on a row
Y,X=np.mgrid[:H,:W].astype('f8');M=abs(X-MID)
lid=(Y>=TOP)&(Y<BODY)
solid=blur(mask.astype('f8'),1.6)>.5;solid=np.where(lid,M<=edge(Y),solid&(Y>=BODY))
solid[:TOP]=False
n,l,s,_=cv2.connectedComponentsWithStats(solid.astype('u1'));solid=l==1+s[1:,4].argmax()
d,near=edt(~solid,return_indices=True);inner=edt(solid)
# The picture runs on past its outline, so no marble shows at the edges.
_,src=edt(~cv2.erode(mask.astype('u1'),np.ones((7,7))).astype(bool),return_indices=True);tex=im[src[0],src[1]]
gray=blur(cv2.cvtColor(tex,cv2.COLOR_BGR2GRAY).astype('f8'),1.6);detail=np.clip((gray-blur(gray,22))/70,-1,1)
swan=step(488,540,M)*step(236,262,Y)*(1-step(500,522,Y));foot=step(512,534,Y);wing=step(300,470,M)*step(330,400,Y)*(1-step(480,512,Y))
curl=lambda R:np.sqrt(np.clip(1-(1-np.clip(inner/R,0,1))**2,0,1))
flat=np.where(lid,back(Y),DEEP)+.011*detail+.03*wing
around=DEEP-.085+.10*curl(48)+.009*detail
claw=DEEP-.055+.06*curl(26)+.006*detail
front=flat*(1-swan)+around*swan;front=front*(1-foot)+claw*foot
behind=np.where(Y<517,DEEP-.085-.085*curl(48),DEEP-.055-.05*curl(26))
P,U,C,F=[],[],[],[]
def add(p,u,c,f):b=sum(map(len,P));P.append(np.array(p,'f8'));U.append(np.array(u,'f8'));C.append(np.array(c,'f8'));F.append(np.array(f)+b)
def sheet(where,z,shade,G=5):
 ys,xs=np.arange(0,H,G),np.arange(0,W,G);gx,gy=np.meshgrid(xs,ys);ins=solid[gy,gx]
 # Corners outside the outline move onto it, so the outline is smooth.
 px=np.where(ins,gx,near[1][gy,gx]);py=np.where(ins,gy,near[0][gy,gx]);ok=ins|(d[gy,gx]<G*1.5)
 a=np.arange(gx.size).reshape(gx.shape);q=np.stack([a[:-1,:-1],a[:-1,1:],a[1:,:-1],a[1:,1:]],-1).reshape(-1,4)
 I,K,A=ins.ravel(),ok.ravel(),where[gy,gx].ravel();tri=np.concatenate([q[:,[0,2,1]],q[:,[1,2,3]]])
 tri=tri[K[tri].all(1)&I[tri].any(1)&A[tri].any(1)];used,inv=np.unique(tri,return_inverse=True)
 x,y=px.ravel()[used],py.ravel()[used];add(np.stack([(x-MID)*S,(FOOT-y)*S,z[y,x]],1),np.stack([x,y],1),np.full(len(used),shade),inv.reshape(-1,3))
yes=np.ones_like(solid)
sheet(yes,front,1.);sheet((M>515)&(Y>BODY)&(Y<525)|(Y>520)&(M>420),behind,.72)
# An end: the lid and the body run round the corner and show the middle of the picture.
rows=[TOP,170,200,EAVE,BODY,330,420,515];ts=np.linspace(-1,1,9)
p,u=[],[]
for y in rows:
 for t in ts:p.append([-edge(y)*S,(FOOT-y)*S,t*back(y)]);u.append([MID+t*265,max(y,TOP+2)])
k=len(ts);add(p,u,np.full(len(p),.80),[f for j in range(len(rows)-1) for i in range(k-1) for f in ([j*k+i,j*k+k+i,j*k+i+1],[j*k+i+1,j*k+k+i,j*k+k+i+1])])
p,u,c,f=map(np.concatenate,(P,U,C,F));n=len(p)
f=np.concatenate([f,f+n]);p=np.concatenate([p,p*[-1,1,-1]]);u=np.concatenate([u,u]);c=np.concatenate([c,c])
# The top: a plain sheet of the picture's own dark silver, with a low rim.
b=len(p);e,q,h=edge(TOP)*S,back(TOP),(FOOT-TOP)*S
p=np.concatenate([p,[[-e,h,q],[e,h,q],[-e,h,-q],[e,h,-q]]]);u=np.concatenate([u,[[345,133],[1100,133],[345,114],[1100,114]]]);c=np.concatenate([c,[1.12]*4]);f=np.concatenate([f,[[b,b+1,b+2],[b+1,b+3,b+2]]])
assert len(p)<65536
X0,Y0,X1,Y1=70,100,1380,640;u=(u-[X0,Y0])/[X1-X0,Y1-Y0]
cut=tex[Y0:Y1,X0:X1].astype('f4');cut=np.clip(cut+.45*(cut-cv2.GaussianBlur(cut,(0,0),1.4)),0,255).astype('u1')
cv2.imwrite(str(out/'bhandar.jpg'),cv2.resize(cut,None,fx=1.25,fy=1.25,interpolation=cv2.INTER_CUBIC),[cv2.IMWRITE_JPEG_QUALITY,90])
shade=np.clip(c*200,0,255).astype('u1').tobytes();shade+=b'\0'*(-len(shade)%4)
pos=np.round(p*30000+32768).astype('<u2');data=np.array([len(p),len(f)],'<u4').tobytes()+pos.tobytes()+np.round(np.clip(u,0,1)*65535).astype('<u2').tobytes()+shade+f.astype('<u2').tobytes()
(out/'bhandar.bin').write_bytes(data);print(len(p),'corners',len(f),'triangles',len(data)//1024,'KB; size',np.ptp(p,0).round(3))
