# One-off: turns the client's picture of the main murti (../assets/murti/source.png) into the carved layers in that folder:
# front.jpg, back.jpg, outline.png, sides.json and depth.bin. It overwrites them, so only run it to rebuild them.
# Run: uv run --with opencv-python-headless --with numpy tools/murti.py
# Depth is in picture pixels (1 px = 1/242 m), measured from the green panel towards the visitor.
import cv2, numpy as np, os
from layers import larger
D=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','murti'))
src=cv2.imread(D+'/source.png')[:,:,:3]
X0,X1,Y0,Y1=6,656,10,680   # the carved part of the picture
H,W=src.shape[:2]; yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def poly(p,holes=()):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.int32(np.array(p)*16)],255,shift=4)
    for h in holes: cv2.fillPoly(m,[np.int32(np.array(h)*16)],0,shift=4)
    return m>0
body=poly([(336,145),(360,154),(377,171),(385,192),(391,202),(390,240),(385,280),(400,282),(422,295),(442,310),(450,327),(451,385),(453,400),(454,450),(448,472),(433,491),(470,495),(505,502),(527,515),(535,532),(530,552),(510,563),(450,568),(395,565),(350,556),(332,552),(312,557),(275,563),(200,566),(157,563),(140,547),(136,530),(142,512),(165,500),(205,491),(240,487),(230,480),(217,465),(215,425),(216,385),(217,332),(225,312),(250,295),(275,282),(289,278),(287,260),(285,202),(289,195),(291,180),(300,165),(317,152)],
 [[(261,347),(273,384),(279,425),(275,447),(260,442),(260,400)],[(406,347),(397,388),(389,425),(394,447),(407,442),(407,400)]])
# Settle the outline on the edges of the picture itself.
k=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
gc=np.full((H,W),cv2.GC_BGD,np.uint8); b=body.astype(np.uint8)
gc[cv2.dilate(b,k(9))>0]=cv2.GC_PR_BGD; gc[b>0]=cv2.GC_PR_FGD; gc[cv2.erode(b,k(9))>0]=cv2.GC_FGD
gc[(yy>488)&(b>0)]=cv2.GC_FGD; gc[(yy>488)&(b==0)]=cv2.GC_BGD
cv2.grabCut(src,gc,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
fig=((gc==1)|(gc==3)).astype(np.uint8)
fig=cv2.morphologyEx(cv2.morphologyEx(fig,cv2.MORPH_OPEN,k(3)),cv2.MORPH_CLOSE,k(5))
base=poly([(133,565),(160,558),(335,549),(520,558),(537,565),(541,576),(553,583),(554,603),(545,612),(546,622),(552,624),(552,662),(554,663),(554,681),(112,681),(112,663),(116,662),(116,624),(128,622),(127,612),(118,603),(118,584),(131,580)]).astype(np.uint8)
front=((fig|base)>0).astype(np.uint8)
# ---- Depth
def ball(cx,cy,z,a,b,c): q=1-((xx-cx)/a)**2-((yy-cy)/b)**2; return np.where(q>0,z+c*np.sqrt(np.maximum(q,0)),-1e3)
def limb(p,q,r,R):
    (x,y,z),(u,v,w)=p,q; dx,dy=u-x,v-y; t=np.clip(((xx-x)*dx+(yy-y)*dy)/(dx*dx+dy*dy),0,1); rad=r+(R-r)*t
    d=rad**2-(xx-x-t*dx)**2-(yy-y-t*dy)**2; return np.where(d>0,z+(w-z)*t+np.sqrt(np.maximum(d,0)),-1e3)
def join(ps,s=5.): a=np.stack(ps)/s; m=a.max(0); return s*(m+np.log(np.exp(np.maximum(a-m,-60)).sum(0)))
M=lambda x:674-x
P=[ball(337,350,62,86,80,50),ball(337,430,62,64,75,48),limb((252,324,60),(422,324,60),32,32),ball(337,480,66,112,44,60),limb((337,295,72),(337,240,74),36,38),
 ball(337,208,72,50,66,58),ball(337,240,80,42,42,46),
 ball(294,358,94,30,24,22),ball(380,358,94,30,24,22),ball(337,487,158,50,20,22)]
for f in (lambda x:x,M):
    P+=[ball(f(288),236,66,7,42,14),limb((f(243),325,62),(f(238),440,78),27,23),limb((f(238),450,84),(f(300),490,158),23,17),
        limb((f(240),512,90),(f(170),527,122),30,32),ball(f(170),532,124,36,34,44)]
P+=[limb((172,534,132),(345,536,166),33,22),limb((500,538,128),(372,553,158),32,16),limb((362,520,186),(446,520,182),18,12),limb((225,499,152),(312,507,172),9,12)]
z=join(P); known=(z>0)&(fig>0)
miss=((fig>0)&~known).astype(np.uint8)
z8=np.clip(z,0,255).astype(np.uint8); z=np.where(miss>0,cv2.inpaint(z8,miss,5,cv2.INPAINT_TELEA),z).astype(np.float32)
z=cv2.GaussianBlur(z,(0,0),2.2)
# Features of the face, in picture pixels.
G=lambda cx,cy,a,b,h:h*np.exp(-((xx-cx)/a)**2/2-((yy-cy)/b)**2/2)
t=np.clip((yy-212)/33,0,1); ridge=(3+11*t**1.4)*np.exp(-((xx-337)/(3.4+2.6*t))**2/2)*np.clip((yy-208)/6,0,1)*np.clip((252-yy)/5,0,1)
z+=ridge+G(337,253.5,9,2.2,4)+G(337,258.5,7,2.4,4.5)-G(337,263,9,2,1.5)+G(337,269,10,6,6)-G(337,249.5,3,1.6,2)
for s in (-1,1): z+=G(337+s*5.5,246,3,3,4)-G(337+s*18,220,11,7,4.5)+G(337+s*18,220.5,8,4.5,4)+G(337+s*17,210,14,3,2.5)+G(337+s*23,242,10,10,4)-G(337+s*12,252,4,6,1.5)
edge=cv2.distanceTransform(fig,cv2.DIST_L2,5); w=15.; t=np.clip(edge/w,0,1)
zfig=z-np.minimum(34,z*.35)*(1-np.sqrt(1-(1-t)**2))
# Human proportions: the picture's head is a third too large, its neck as wide as the face. The head shrinks towards the neck, the jaw narrows to an oval.
HEAD=.82; ysrc=np.where(yy<286,286+(yy-286)/HEAD,yy)
kx=np.interp(ysrc[:,0],[0,205,232,255,272,284,292,304,318],[HEAD,HEAD,HEAD*.98,HEAD*.93,HEAD*.88,HEAD*.86,.80,.93,1])[:,None]
off=xx-337; reach=np.clip((np.abs(off)-52)/60,0,1); reach=1-reach*reach*(3-2*reach); reach=np.where(yy<276,1,reach)
xsrc=(337+off*(1+(1/kx-1)*reach)).astype(np.float32); ysrc=ysrc.astype(np.float32)
# The eyes come down a little in size as well.
for cx,cy in ((319.5,220),(355.5,220.5)):
    dx,dy=xsrc-cx,ysrc-cy; r=np.clip(1-np.hypot(dx/24,dy/15),0,1); g=1+.16*np.minimum(1,r*2.2)**1.5; xsrc,ysrc=(cx+dx*g).astype(np.float32),(cy+dy*g).astype(np.float32)
W_=lambda a,mode=cv2.INTER_LINEAR:cv2.remap(a,xsrc,ysrc,mode,borderMode=cv2.BORDER_REPLICATE)
wasfront=((fig|base)>0).astype(np.uint8)
zfig=W_(zfig.astype(np.float32)); fig=(W_(cv2.GaussianBlur(fig.astype(np.float32),(0,0),1))>.5).astype(np.uint8); zfig=np.where(fig>0,zfig,0)
skinsrc=np.where(((yy<330)&(np.abs(off)<130))[...,None],W_(src,cv2.INTER_LANCZOS4),src); front=((fig|base)>0).astype(np.uint8)
# Seat: blue cushion top, lotus roll, painted plinth, the small shrine and the row of lamps.
prof=np.interp(yy[:,0],[560,566,575,580,592,606,612,618,623,626,660,664,666,681],[168,188,206,214,226,220,208,204,206,216,216,222,232,236])
zb=np.repeat(prof[:,None],W,1).astype(np.float32)
e=cv2.distanceTransform(np.pad(base,((0,1),(0,0))),cv2.DIST_L2,5)[:-1]; side=np.minimum(xx-114,552-xx); zb-=np.clip(1-side/10,0,1)**2*26
zb=np.maximum(zb,ball(334,586,214,20,20,18)); shrine=poly([(281,612),(293,606),(308,618),(316,600),(334,598),(352,600),(360,616),(374,606),(385,612),(386,672),(281,672)])
zb=np.where(shrine,np.maximum(zb,226+8*np.sin(np.clip((xx-281)/105,0,1)*np.pi)),zb)
zf=np.where(base>0,np.maximum(zb,np.where(fig>0,zfig,0)),zfig); zf=np.where(front>0,zf,0)
# Continue the depth a little past the outline so the cut edge never shows a gap.
def spread(img,mask,n):
    out=img.astype(np.float32).copy(); m=mask.astype(np.uint8).copy()
    for _ in range(n):
        s=cv2.blur(out*(m[...,None] if out.ndim==3 else m),(3,3)); c=cv2.blur(m.astype(np.float32),(3,3)); new=(c>1e-4)&(m==0)
        out[new]=(s/np.maximum(c,1e-4)[...,None] if out.ndim==3 else s/np.maximum(c,1e-4))[new]; m[new]=1
    return out
zf=spread(cv2.GaussianBlur(np.where(front>0,zf,spread(zf,front,8)),(0,0),.8),front,16)
# ---- Surround
back=src.copy(); hide=cv2.dilate(front|wasfront,k(9))
green=((xx>216)&(xx<458)&(yy<566)); px=src[100:560,216:458].reshape(-1,3).astype(int); col=np.median(px[(px[:,1]>px[:,2]+22)&(px[:,1]>px[:,0]+12)&(px[:,1]>70)],0)
small=cv2.inpaint(cv2.resize(src,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),(cv2.resize(hide,(W//2,H//2),interpolation=cv2.INTER_NEAREST)>0).astype(np.uint8),4,cv2.INPAINT_TELEA)
fill=cv2.resize(small,(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)
g=np.clip(cv2.distanceTransform(hide,cv2.DIST_L2,5)/30,0,1)[...,None]*green[...,None]; fill=fill*(1-g)+col*g
back=np.where(hide[...,None]>0,fill,back).astype(np.uint8)
Z=np.zeros((H,W),np.float32)
def rect(x0,y0,x1,y1): return (xx>=x0)&(xx<x1)&(yy>=y0)&(yy<y1)
Z[rect(210,100,462,566)]=-12
for x0,x1 in ((104,207),(464,568)): Z[rect(x0,290,x1,600)]=-24; Z[rect(x0,100,x1,275)]=8
for a,b in ((126,178),(494,546)): Z[rect(a,178,b,258)]=-14
Z[rect(204,280,211,600)|rect(460,280,467,600)]=16
for a,b in ((0,95),(580,662)): c=(a+b)/2; m=rect(a,95,b,H); Z[m]=(20+18*np.sqrt(np.clip(1-((xx-c)/((b-a)/2))**2,0,1)))[m]
Z[rect(90,100,104,H)|rect(568,100,582,H)]=18
Z[rect(0,0,W,96)]=24; Z[rect(80,28,600,52)]=36; Z[rect(80,52,600,80)]=28; Z[rect(80,80,600,96)]=32
Z[rect(0,560,W,H)&~rect(100,0,572,H)]=60
arch=np.zeros((H,W),np.uint8); L=[(208,277),(238,277),(252,268),(260,250),(261,215),(263,185),(275,155),(300,136),(337,130),(374,136),(398,155),(410,185),(411,215),(413,250),(421,268),(436,277),(464,277)]
cv2.polylines(arch,[np.int32(L)],False,1,9,cv2.LINE_AA); Z=np.where(arch>0,22,Z)
def bulge(m,z0,h,w):
    global Z
    d=cv2.distanceTransform(m.astype(np.uint8),cv2.DIST_L2,5); t=np.clip(d/w,0,1); Z=np.where(m,np.maximum(Z,z0+h*np.sqrt(1-(1-t)**2)),Z)
for s in (0,1):
    f=(lambda x:x) if not s else (lambda x:667-x)
    lady=poly([(f(x),y) for x,y in [(150,336),(163,340),(168,356),(170,374),(180,384),(184,412),(186,440),(188,470),(187,494),(176,498),(174,520),(168,560),(132,560),(126,520),(124,490),(112,498),(108,470),(114,436),(118,410),(120,384),(132,374),(137,350)]])
    bulge(lady,-14,34,15)
    bulge(poly([(f(x),y) for x,y in [(151,189),(159,196),(160,206),(168,214),(170,238),(177,246),(176,257),(123,257),(124,246),(132,238),(134,214),(143,206),(144,196)]]),-8,20,9)
    bulge(poly([(f(x),y) for x,y in [(226,164),(236,170),(238,186),(247,200),(244,222),(246,246),(248,260),(204,262),(206,244),(212,222),(204,200),(216,186),(218,170)]]),2,17,8)
    for cx,cy,a,b in ((145,163,45,22),(145,288,46,20)): Z=np.maximum(Z,ball(f(cx),cy,8,a,b,32))
    bulge(rect(*sorted((f(228),f(258))),105,150) if False else ((np.abs(xx-f(243))<17)&(yy>108)&(yy<150)),4,16,8)
# Kept shallow: seen from close by, deeper relief stretches the picture.
Z=cv2.GaussianBlur(Z,(0,0),2)*.35
# ---- Write: colour at three times the picture's size, outline as a mask, depth as bytes every 3 px
def big(img): 
    # Real-ESRGAN makes it larger, as in layers.py, which says how to set ESRGAN.
    u=cv2.resize(larger(img[Y0:Y1,X0:X1].astype(np.uint8),1),((X1-X0)*3,(Y1-Y0)*3),interpolation=cv2.INTER_AREA); return np.clip(u+.35*(u-cv2.GaussianBlur(u,(0,0),1.6)),0,255).astype(np.uint8)
core=cv2.erode(front,k(3))
# A soft shade from the new shape models the face and limbs; the picture keeps its own light underneath.
zs=cv2.GaussianBlur(zf,(0,0),1.3); nx_,ny_=-cv2.Sobel(zs,cv2.CV_32F,1,0,scale=1/8),-cv2.Sobel(zs,cv2.CV_32F,0,1,scale=1/8); ln=np.sqrt(nx_**2+ny_**2+1); lit=(.10*nx_-.42*ny_+.9)/ln
shade=np.clip(1+.3*(lit-.9),.82,1.05); shade=np.where(yy<560,shade,1); shade=cv2.GaussianBlur(np.where(core>0,shade,1).astype(np.float32),(0,0),.7)
# The face is cooler and darker in the picture than the body; it is brought to the same warm marble.
f_=skinsrc.astype(np.float32); hi,lo=f_.max(2),f_.min(2); pale=np.clip(1.6-(hi-lo)/np.maximum(hi,1)*6,0,1)*np.clip((hi-90)/50,0,1)*np.clip((292-yy)/12,0,1)*np.clip((60-np.abs(off))/8,0,1)
pale=cv2.GaussianBlur(pale.astype(np.float32),(0,0),1)[...,None]; lifted=255*(f_/255)**.72*np.array([.93,1.0,1.045]); skinsrc=np.clip(f_*(1-pale)+lifted*pale,0,255)
toned=np.clip(skinsrc*(1-(1-shade)[...,None]*np.array([1.12,1.0,.88])),0,255).astype(np.float32)
skin=np.where(core[...,None]>0,toned,spread(toned,core,14)).clip(0,255).astype(np.uint8)
cv2.imwrite(D+'/front.jpg',big(skin),[cv2.IMWRITE_JPEG_QUALITY,86]); cv2.imwrite(D+'/back.jpg',big(back),[cv2.IMWRITE_JPEG_QUALITY,84])
m=cv2.GaussianBlur(cv2.resize((front*255)[Y0:Y1,X0:X1],None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC).astype(np.float32),(0,0),5.5); m=np.clip((m-134)*2+128,0,255).astype(np.uint8); cv2.imwrite(D+'/outline.png',cv2.resize(m,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
gx=np.arange(X0,X1+1,3.25); gy=np.arange(Y0,Y1+1,3.35)
mx,my=np.meshgrid(gx,gy); mx,my=mx.astype(np.float32),my.astype(np.float32); fx,fy=[v.astype(np.float32) for v in np.meshgrid(np.arange(X0,X1+1,2),np.arange(Y0,Y1+1,2))]
near=cv2.remap(cv2.dilate(front,k(19)).astype(np.float32),fx,fy,cv2.INTER_NEAREST,borderMode=cv2.BORDER_REPLICATE)>0
fd=np.clip(cv2.remap(zf,fx,fy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE),1,255); fd=np.where(near,fd,0)
bd=np.clip(cv2.remap(Z,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)+60,0,255)
# Sides of the figure: the outline carried back to the panel, coloured from just inside the edge.
import json
cs,_=cv2.findContours(cv2.resize(front,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); sides=[]
for c in cs:
    c=c[:,0,:].astype(np.float32)/4
    if len(c)<240: continue
    ks=np.exp(-np.linspace(-2.2,2.2,25)**2/2); ks/=ks.sum(); c=np.stack([np.convolve(np.r_[c[-12:,i],c[:,i],c[:12,i]],ks,'valid') for i in (0,1)],1)[::10]
    t=np.roll(c,-1,0)-np.roll(c,1,0); n=np.stack([-t[:,1],t[:,0]],1)/np.maximum(np.hypot(*t.T),1e-3)[:,None]
    p=c+n*3; ok=front[np.clip(p[:,1].round().astype(int),0,H-1),np.clip(p[:,0].round().astype(int),0,W-1)]>0
    if ok.mean()<.5: n=-n
    c=c.astype(np.float32); n=n.astype(np.float32); q=c+n*4; d=cv2.remap(zf,(c+n)[None,:,0],(c+n)[None,:,1],cv2.INTER_LINEAR)[0]
    sides.append([[round(float(v),1) for v in r] for r in np.c_[c+n*1.3,q,d-1.5]])
json.dump(sides,open(D+'/sides.json','w'),separators=(',',':')); print([len(s) for s in sides])
open(D+'/depth.bin','wb').write(np.round(fd).astype(np.uint8).tobytes()+np.round(bd).astype(np.uint8).tobytes()); print(fx.shape,mx.shape)
if os.environ.get('CHECK'):
    v=skin.copy(); v[front==0]=(v[front==0]*.25+np.array([160,0,160])*.75).astype(np.uint8); d=lambda a,s=1,o=0:cv2.cvtColor(np.clip(a*s+o,0,255).astype(np.uint8),cv2.COLOR_GRAY2BGR)
    cv2.imwrite(os.environ['CHECK'],np.hstack([v,back,d(np.where(front>0,zf,0)),d(Z,1.6,60)]))
