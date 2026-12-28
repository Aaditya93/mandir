# One-off: turns the client's picture of the main murti of the lower mandir (../assets/guru/source.png) into two carved layers in that folder:
# back-* (the painted arch and the marble throne) and front-* (the seated figure on its lotus), each a picture, an outline, its sides and a depth map.
# It overwrites them, so only run it to rebuild them. Run: uv run --with opencv-python-headless --with numpy --with onnxruntime tools/guru.py
# With WHITE=1 it does the same for the second picture (../assets/guru-white/source.png), the same statue without the painted arch, which is laid over the first one so both share these shapes.
# The same method as adinath.py. Depth is in picture pixels, measured from the panel towards the visitor and stored halved.
import cv2, numpy as np, os
from layers import k, soft, Shapes, join, spread, fill, write
D=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','guru')); WHITE=bool(os.environ.get('WHITE'))
PAD=24; src=cv2.copyMakeBorder(cv2.imread(D.replace('-white','')+'/source.png')[:,:,:3],PAD,PAD,PAD,PAD,cv2.BORDER_CONSTANT,value=(238,235,253))

if WHITE: D+='-white'; src=cv2.warpAffine(cv2.imread(D+'/source.png')[:,:,:3],np.float32([[1/.8715,0,28.3/.8715+PAD],[0,1/.866,-35.7/.866+PAD]]),src.shape[1::-1],flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
H,W=src.shape[:2]; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); xx-=PAD; yy-=PAD; MID=550; FOOT=1410
def poly(p): m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.int32(p)+PAD],1); return m
def largest(m): n,lab,st,_=cv2.connectedComponentsWithStats(m); return (lab==1+np.argmax(st[1:,4])).astype(np.uint8)
# ---- Outlines
fig=soft(poly([(553,468),(590,475),(615,498),(628,530),(632,563),(641,582),(640,610),(630,632),(620,650),(606,668),(606,690),(640,693),(680,703),(705,720),(722,745),(728,790),(734,840),(740,880),(741,910),(736,935),(733,965),(725,1002),(760,1015),(800,1032),(845,1055),(868,1090),(874,1120),(866,1150),(882,1160),(870,1190),(845,1212),(820,1235),(815,1250),(840,1290),(848,1328),(893,1332),(893,FOOT),
 (208,FOOT),(208,1332),(255,1328),(270,1295),(290,1262),(262,1246),(250,1262),(215,1268),(170,1268),(180,1240),(192,1200),(196,1165),(215,1148),(232,1143),(230,1110),(233,1080),(250,1055),(300,1035),(350,1018),(400,1005),(430,1000),(420,985),(432,950),(415,945),(385,975),(370,979),(352,965),(348,940),(353,900),(365,850),(375,800),(383,760),(395,730),(420,712),(460,697),(490,690),(500,672),(487,655),(478,630),(466,605),(463,580),(470,565),(473,535),(482,505),(505,480)]),2.5)
b,g,r=[src[...,i].astype(int) for i in range(3)]; tip=poly([(551,24),(590,58),(600,70),(490,75),(500,58),(520,48)])
pale=((r>232)&(g>208)&(b>205)&(r-g<45)).astype(np.uint8); pale[(yy<62)&(tip==0)&((xx<405)|(xx>650)|(yy<56))]=1; pale[(yy<76)&(xx<416)]=1; pale[tip>0]=0
n,lab=cv2.connectedComponents(pale); arch=(lab!=lab[0,0]).astype(np.uint8);
if WHITE: hsv=cv2.cvtColor(src,cv2.COLOR_BGR2HSV); arch=1-((hsv[...,0]>84)&(hsv[...,0]<112)&(hsv[...,1]>125)).astype(np.uint8); arch[(yy>FOOT)|(xx>960)|(xx<120)]=0; arch|=fig; pale[:]=0
arch=largest(cv2.morphologyEx(cv2.morphologyEx(arch,cv2.MORPH_CLOSE,k(5)),cv2.MORPH_OPEN,k(7)))
full=np.zeros_like(arch); cs,_=cv2.findContours(arch,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cv2.drawContours(full,cs,-1,1,-1); arch=soft(full,2); arch[yy>FOOT]=0
# ---- Depth of the figure
O=Shapes(xx,yy); ball,limb=O.ball,O.limb
z=join([ball(550,860,120,160,240,95),ball(540,990,140,140,110,100),limb((435,748,125),(668,748,125),54,54),limb((552,700,135),(552,640,140),58,58),ball(552,577,150,92,114,100),ball(467,592,150,14,32,14),ball(637,592,150,14,32,14),
 limb((425,765,130),(390,930,175),50,46),limb((392,935,180),(480,868,235),42,34),ball(492,810,235,50,78,34),limb((690,765,130),(705,905,170),46,40),limb((708,920,175),(590,1022,285),38,33),ball(550,1035,290,55,42,26),
 limb((440,1070,210),(292,1095,240),68,66),limb((660,1070,210),(810,1095,240),68,66),limb((330,1112,250),(600,1118,280),46,44),limb((770,1112,250),(560,1090,275),44,38),ball(226,1210,190,48,78,45)])
G=lambda cx,cy,a,c,h:h*np.exp(-((xx-cx)/a)**2/2-((yy-cy)/c)**2/2)
z+=G(552,608,9,17,20)+G(552,641,22,9,8)+G(552,672,20,10,8)-G(512,588,20,11,7)-G(592,588,20,11,7)+G(638,800,34,90,7)
known=(z>0)&(fig>0); miss=((fig>0)&~known).astype(np.uint8); z=np.where(miss>0,cv2.inpaint(np.clip(z/2,0,255).astype(np.uint8),miss,5,cv2.INPAINT_TELEA).astype(np.float32)*2,z).astype(np.float32); on=fig.astype(np.float32); z=np.where(fig>0,cv2.GaussianBlur(np.maximum(z,0)*on,(0,0),4)/np.maximum(cv2.GaussianBlur(on,(0,0),4),1e-3),0)
edge=cv2.distanceTransform(fig,cv2.DIST_L2,5); t=np.clip(edge/26,0,1); z-=np.minimum(60,z*.3)*(1-np.sqrt(1-(1-t)**2))
# The lotus seat is a round dais with two rows of petals; the slab under it is square.
seat=np.interp(yy[:,0],[1150,1165,1185,1240,1250,1262,1320,1334],[215,300,335,322,305,325,362,350])[:,None]; bow=np.sqrt(np.maximum(0,1-((xx-MID)/365)**2)); lotus=seat*(.52+.48*bow)
z=np.where((yy>1150)&(xx>262),np.maximum(lotus,np.where(yy<1175,z,0)),z); z=np.where(yy>1334,374,z); z=np.where(fig>0,z,0).astype(np.float32)
# ---- Depth of the throne and the arch: flat carving, with the light and dark of the picture as its relief.
lum=cv2.cvtColor(src,cv2.COLOR_BGR2GRAY).astype(np.float32); cut=np.clip((cv2.GaussianBlur(lum,(0,0),2.5)-cv2.GaussianBlur(lum,(0,0),16))*.3,-13,13)
rr=np.hypot(xx-553,(yy-552)); y=np.full((H,W),44,np.float32)
y=np.where((((xx-553)/362)**2+((yy-500)/400)**2<1)&(yy<800)|(abs(xx-548)<330)&(yy>780),84,y)
y=np.where(rr<212,np.where(rr>165,92+26*np.sqrt(np.maximum(0,1-((rr-188)/24)**2)),76),y)
y=np.maximum(y,np.where((abs(xx-552)<98)&(yy>275)&(yy<352),128,0)); y=np.maximum(y,ball(552,120,84,102,95,75))
for cx in (285,830): q=np.hypot(xx-cx,yy-985); y=np.where(q<103,np.where(q>62,132,116),y)
y=np.where((yy>1115)&(yy<1300)&(xx>155)&(xx<940),130,y); y=np.where((yy>1160)&((xx<205)|(xx>895))&~((xx>155)&(xx<940)&(yy<1300)),72,y)
y=cv2.GaussianBlur(y.astype(np.float32),(0,0),2.5)+cut; y=np.where(arch>0,np.maximum(y,14),0).astype(np.float32)
if WHITE: y=np.where(arch>0,np.maximum(y,80),0).astype(np.float32)
# Behind the figure the throne goes on in the colours beside it, and pale gaps in the arch take the gold round them.
gap=cv2.dilate(((pale>0)&(arch>0)&((abs(xx-250)<40)|(abs(xx-845)<40))&(yy>740)&(yy<850)).astype(np.uint8),k(9)); behind=((cv2.dilate(fig,k(11))==0)&(gap==0)&(arch>0)).astype(np.uint8)
y=np.where(cv2.dilate(fig,k(11))>0,cv2.GaussianBlur(y-cut,(0,0),6),y).astype(np.float32); y[arch==0]=0
# ---- Write. The picture keeps its own light, a little brighter; its colour runs on past the outline so no background shows at the edge.
lit=255*(src.astype(np.float32)/255)**.9
views=[write(D,'back',lit,MID+PAD,FOOT+PAD,arch,y,behind,True,most=8),write(D,'front',lit,MID+PAD,FOOT+PAD,fig,z,np.ones_like(fig),False)]
if os.environ.get('CHECK'): cv2.imwrite(os.environ['CHECK'],cv2.resize(np.hstack(views),None,fx=.45,fy=.45,interpolation=cv2.INTER_AREA))
