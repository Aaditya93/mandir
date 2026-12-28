# One-off: turns the client's picture of the gilded archer (../assets/archer/source.png) into one carved layer in that folder.
# It overwrites it, so only run it to rebuild it. Run: uv run --with opencv-python-headless --with numpy --with onnxruntime tools/archer.py
# The same method as guru.py. A seller's label covers the waist in the picture; the gold round it is carried across there. The picture stops at the crown, whose top is modelled in lower.js.
import cv2, numpy as np, os
from layers import soft, Shapes, join, solid, rounded, write
D=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','archer')); PAD=30
raw=cv2.imread(D+'/source.png')[:,:,:3]; hide=np.zeros(raw.shape[:2],np.uint8); hide[552:608,441:802]=255; raw=cv2.inpaint(raw,hide,9,cv2.INPAINT_TELEA)
src=cv2.copyMakeBorder(raw,PAD,PAD,PAD,PAD,cv2.BORDER_REPLICATE); H,W=src.shape[:2]; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); xx-=PAD; yy-=PAD; FOOT=1205
fig=np.zeros((H,W),np.uint8); cv2.fillPoly(fig,[np.int32([(152,21),(250,16),(500,8),(512,0),(752,0),(832,1),(838,30),(850,70),(880,100),(905,113),(943,119),(942,300),(938,405),(943,440),(934,462),(934,700),(924,1000),(938,1050),(960,1140),(959,FOOT),(101,FOOT),(99,1135),(136,1030),(141,1022),(121,800),(97,500),(93,483),(52,475),(35,456),(52,441),(82,426),(79,400),(62,230),(52,149),(95,141),(125,121),(146,85),(151,50)])+PAD],1); fig=soft(fig,2)
O=Shapes(xx,yy); ball,limb=O.ball,O.limb
z=join([ball(632,205,185,90,118,95),ball(632,70,175,128,125,90),ball(530,215,150,32,75,40),ball(722,215,150,32,75,40),limb((640,335,160),(640,290,180),52,50),ball(625,450,140,112,195,95),ball(620,630,155,118,85,85),
 limb((540,385,155),(230,455,215),48,30),limb((740,380,160),(900,425,185),50,40),limb((895,440,195),(620,455,260),40,32),ball(610,455,262,56,45,30),ball(210,470,230,40,46,30),limb((45,458,225),(560,445,255),15,20),
 limb((325,85,150),(352,180,170),28,20),limb((352,180,170),(215,400,200),20,18),limb((235,500,200),(400,725,170),18,18),limb((345,110,185),(570,420,255),14,15),limb((560,500,245),(392,775,165),15,16),
 limb((560,690,165),(480,860,200),68,58),limb((480,880,195),(420,1060,225),42,38),limb((430,1075,240),(320,1105,290),34,28),limb((710,680,165),(745,850,200),70,50),limb((745,870,195),(810,1040,225),42,36),limb((815,1060,240),(850,1105,290),36,34),limb((620,680,200),(620,920,200),42,52)])
r=np.hypot(xx-285,yy-915); z=np.maximum(z,np.where(r<142,np.where(r>92,128,104),88)); z=np.where(yy>1010,np.maximum(z,np.interp(yy,[1010,1136],[92,330])),z); z=np.where(yy>1136,336,z)
G=lambda cx,cy,a,c,h:h*np.exp(-((xx-cx)/a)**2/2-((yy-cy)/c)**2/2); z+=G(630,220,9,20,18)+G(628,262,40,8,8)-G(583,188,20,11,6)-G(672,188,20,11,6)
z=solid(z,fig,3.5); z=np.where(yy<1100,rounded(z,fig,14,16,.15),z); z=np.where(fig>0,z,0).astype(np.float32)
v=write(D,'figure',255*(src.astype(np.float32)/255)**.9,498+PAD,FOOT+PAD,fig,z,np.ones_like(fig),False)
if os.environ.get('CHECK'): cv2.imwrite(os.environ['CHECK'],cv2.resize(v,None,fx=.7,fy=.7,interpolation=cv2.INTER_AREA))
