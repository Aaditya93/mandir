# One-off: turns the client's picture of the standing murti with the dog (../assets/bhairav/source.png) into one carved layer in that folder.
# It overwrites it, so only run it to rebuild it. Run: uv run --with opencv-python-headless --with numpy --with onnxruntime tools/bhairav.py
# The same method as guru.py. The picture has a black ground, so its outline is read from its light; the dark hair is drawn in by hand.
import cv2, numpy as np, os
from layers import k, soft, Shapes, join, write
D=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','bhairav'))
src=cv2.imread(D+'/source.png')[:,:,:3]; H,W=src.shape[:2]; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); MID=532; FOOT=1476
def poly(*ps):
    m=np.zeros((H,W),np.uint8)
    for p in ps: cv2.fillPoly(m,[np.int32(p)],1)
    return m
fig=(cv2.GaussianBlur(src.max(2),(0,0),1.5)>92).astype(np.uint8)|poly([(506,398),(500,300),(512,220),(545,140),(590,105),(622,50),(650,40),(680,52),(700,105),(750,140),(782,220),(790,300),(780,392),(715,396),(640,330),(592,398)],[(118,1207),(948,1245),(1026,1412),(1026,1474),(40,1474),(38,1412)],[(500,330),(500,215),(550,118),(610,100),(570,330)],[(330,1207),(620,1207),(640,1300),(300,1300)])
fig[yy>FOOT]=0; fig=cv2.morphologyEx(cv2.morphologyEx(fig,cv2.MORPH_CLOSE,k(5)),cv2.MORPH_OPEN,k(7)); n,lab,st,_=cv2.connectedComponentsWithStats(fig); fig=soft(lab==1+np.argmax(st[1:,4]),2.2)
O=Shapes(xx,yy); ball,limb=O.ball,O.limb
# The dog, the figure with its four arms, then the sword, the trident, the drum and the bowl.
dog=[ball(265,705,215,130,95,85),limb((120,755,225),(260,725,225),42,62),limb((330,780,195),(370,980,195),85,95),ball(400,1040,190,100,110,75),limb((400,1070,205),(300,1180,260),62,48),limb((300,1180,260),(180,1290,290),46,38),limb((250,1200,190),(180,1220,190),34,30),limb((460,1060,165),(790,1090,185),85,95),ball(810,1130,195,115,150,85),limb((730,1262,260),(850,1262,260),34,30),ball(945,1195,195,45,55,36)]
man=[limb((560,800,250),(530,1050,270),95,72),limb((530,1050,270),(565,1230,300),68,45),limb((565,1260,312),(480,1342,370),42,38),limb((735,800,250),(715,1050,270),95,66),limb((715,1050,270),(690,1240,300),63,42),limb((690,1270,320),(718,1355,380),42,42),
 ball(645,570,230,140,210,88),ball(650,740,235,125,95,82),limb((530,470,218),(775,470,218),60,60),limb((648,440,228),(648,370,238),56,56),ball(652,262,240,108,140,100),ball(650,215,212,140,195,95),ball(650,85,215,52,55,45),
 limb((470,480,205),(330,440,212),50,46),limb((310,425,212),(300,250,236),44,32),ball(298,135,245,58,60,44),limb((440,550,215),(440,660,238),44,38),limb((430,690,252),(330,735,318),40,32),
 limb((830,510,212),(985,600,228),54,50),limb((980,600,232),(810,560,312),52,42),limb((985,545,200),(1020,460,212),40,32),ball(995,385,232,58,62,38),
 limb((482,470,238),(485,760,232),34,46),limb((470,780,232),(370,960,250),60,58),limb((850,640,205),(920,850,205),34,86),limb((880,900,205),(850,1010,215),60,28)]
things=[limb((185,145,242),(420,105,242),20,44),limb((420,100,226),(640,78,206),44,40),limb((690,78,206),(925,132,206),36,10),limb((830,430,335),(735,700,335),24,20),limb((862,340,318),(912,195,318),46,8),ball(880,340,300,88,72,30),ball(300,745,322,52,42,38)]
z=join(dog+man+things); z=np.where((z<=0)&(np.hypot(xx-650,yy-255)<235),150,z)
known=(z>0)&(fig>0); miss=((fig>0)&~known&(yy<1210)).astype(np.uint8); z=np.where(miss>0,cv2.inpaint(np.clip(z/2,0,255).astype(np.uint8),miss,5,cv2.INPAINT_TELEA).astype(np.float32)*2,np.maximum(z,0))
# The green ground rises towards the back, as the picture sees it from above; the slab stands square under it.
z=np.where((yy>1195)&(yy<=1412),np.maximum(z,np.interp(yy,[1195,1412],[130,440])),z); z=np.where(yy>1412,446,z).astype(np.float32)
on=fig.astype(np.float32); z=np.where(fig>0,cv2.GaussianBlur(z*on,(0,0),4)/np.maximum(cv2.GaussianBlur(on,(0,0),4),1e-3),0)
G=lambda cx,cy,a,c,h:h*np.exp(-((xx-cx)/a)**2/2-((yy-cy)/c)**2/2); z+=G(655,268,10,22,20)+G(655,305,24,10,8)+G(655,345,22,12,8)-G(612,236,22,11,7)-G(700,236,22,11,7)
edge=cv2.distanceTransform(fig,cv2.DIST_L2,5); t=np.clip(edge/22,0,1); z-=np.where(yy<1400,np.minimum(45,z*.22)*(1-np.sqrt(1-(1-t)**2)),0); z=np.where(fig>0,z,0).astype(np.float32)
v=write(D,'figure',255*(src.astype(np.float32)/255)**.95,MID,FOOT,fig,z,cv2.erode(fig,k(9)),False)
if os.environ.get('CHECK'): cv2.imwrite(os.environ['CHECK'],cv2.resize(v,None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA))
