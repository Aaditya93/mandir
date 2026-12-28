# One-off: turns the client's picture of Nakoda Bhairav (../assets/nakoda/source.png) into one carved layer in that folder.
# It overwrites it, so only run it to rebuild it. Run: uv run --with opencv-python-headless --with numpy --with onnxruntime tools/nakoda.py
# The same method as guru.py. The picture is a phone screenshot, cut at 235 px from its top and drawn at twice its size; the shapes below are in the screenshot's own pixels.
import cv2, numpy as np, os
from layers import soft, Shapes, join, solid, rounded, write
D=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','nakoda'))
PAD=40; src=cv2.copyMakeBorder(cv2.imread(D+'/source.png')[:,:,:3],PAD,0,PAD,PAD,cv2.BORDER_REPLICATE); src=cv2.copyMakeBorder(src,0,PAD,0,0,cv2.BORDER_REPLICATE)
H,W=src.shape[:2]; Y,X=np.mgrid[0:H,0:W].astype(np.float32); xx=(X-PAD)/2; yy=(Y-PAD)/2+235; at=lambda p:np.int32([[2*x+PAD,2*(y-235)+PAD] for x,y in p])
fig=np.zeros((H,W),np.uint8); cv2.fillPoly(fig,[at([(334,255),(345,262),(350,290),(359,299),(361,312),(380,325),(392,347),(410,350),(430,362),(433,371),(450,374),(475,391),(478,397),(495,402),(507,420),(509,427),(522,431),(533,455),(532,463),(541,480),(541,500),(539,520),(525,548),(523,560),(516,572),(684,573),(684,705),(676,780),(655,962),(672,970),(684,980),(684,1098),(665,1104),(684,1152),(684,1171),
 (1,1171),(1,1140),(24,1096),(12,1091),(1,1080),(1,1012),(15,1000),(33,989),(21,920),(9,850),(1,800),(1,572),(152,570),(157,562),(150,545),(138,520),(131,502),(130,490),(128,465),(138,452),(137,435),(145,418),(161,410),(172,395),(193,385),(210,372),(233,366),(250,352),(273,346),(290,325),(301,315),(305,295),(312,289),(313,280),(322,262)])],1); fig=soft(fig,2.5)
O=Shapes(xx,yy); ball,limb=O.ball,O.limb; arms=[]
for s in (0,1):
    f=(lambda x:x) if s==0 else (lambda x:680-x)
    arms+=[limb((f(175),870,90),(f(168),965,100),46,44),limb((f(168),965,100),(f(70),1050,140),42,38),limb((f(88),920,60),(f(70),800,90),44,42),limb((f(170),605,110),(f(182),742,115),28,30)]
z=join(arms+[ball(335,690,115,132,152,95),ball(335,500,95,205,165,85),ball(334,310,120,45,60,30),ball(340,960,75,130,180,100),ball(340,1070,85,150,95,92),limb((190,865,85),(490,865,85),55,55),limb((75,740,100),(73,600,95),32,12),limb((607,925,130),(610,770,125),15,16),limb((612,770,122),(620,590,115),14,8),ball(619,690,92,52,58,22),ball(36,1045,150,54,54,45),ball(652,1035,150,54,72,45)],6.)
G=lambda cx,cy,a,c,h:h*np.exp(-((xx-cx)/a)**2/2-((yy-cy)/c)**2/2); z+=G(340,700,13,26,18)+G(335,770,60,20,8)-G(276,676,26,16,6)-G(388,680,26,16,6)
z=np.where(yy>1095,np.maximum(z,np.interp(yy,[1095,1171],[70,205])),np.maximum(z,40)); z=solid(2*z,fig,5); z=np.where(yy<1150,rounded(z,fig,30,60,.25),z); z=np.where(fig>0,z,0).astype(np.float32)
v=write(D,'figure',255*(src.astype(np.float32)/255)**.85,340*2+PAD,2*(1171-235)+PAD,fig,z,np.ones_like(fig),False,.5)
if os.environ.get('CHECK'): cv2.imwrite(os.environ['CHECK'],cv2.resize(v,None,fx=.45,fy=.45,interpolation=cv2.INTER_AREA))
