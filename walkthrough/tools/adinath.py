# One-off: turns the client's picture of the main murti of the lower mandir (../assets/adinath/source.png) into carved layers in that folder:
# front.jpg, outline.png, sides.json and depth.bin. It overwrites them, so only run it to rebuild them.
# Run: uv run --with opencv-python-headless --with numpy tools/adinath.py
# The same method as murti.py. Depth is in picture pixels (700 px to the metre), measured from the panel towards the visitor and stored halved.
import cv2, numpy as np, os, json
D=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','adinath'))
src=cv2.imread(D+'/source.png')[:,:,:3]; H,W=src.shape[:2]; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); MID=587
def poly(p,holes=()):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.int32(p)],255)
    for h in holes: cv2.fillPoly(m,[np.int32(h)],0)
    return m>0
body=poly([(587,36),(612,62),(608,95),(640,155),(655,175),(692,140),(712,185),(755,180),(757,230),(745,300),(735,395),(775,410),(778,440),(762,480),(760,560),(765,600),(745,625),(820,655),(870,700),(892,760),(903,900),(900,1060),(885,1110),(840,1150),(960,1175),(1060,1210),(1112,1250),(1118,1310),(1100,1365),(1060,1390),
 (1120,1410),(1136,1450),(1128,1500),(1095,1522),(70,1522),(38,1490),(38,1430),(65,1400),(110,1385),(60,1340),(52,1290),(65,1240),(120,1210),(230,1175),(340,1150),(290,1105),(268,1060),(270,900),(275,760),(300,700),(350,655),(425,625),(412,600),(425,560),(415,480),(396,440),(402,405),(445,400),(432,300),(415,235),(415,190),(460,190),(470,140),(520,180),(560,100),(550,75)],
 [[(396,900),(412,960),(430,1000),(424,1052),(392,1018),(386,960)],[(778,900),(762,960),(742,1000),(750,1052),(782,1018),(790,960)]])
k=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
b=body.astype(np.uint8); gc=np.full((H,W),cv2.GC_BGD,np.uint8)
gc[cv2.dilate(b,k(23))>0]=cv2.GC_PR_BGD; gc[b>0]=cv2.GC_PR_FGD; gc[cv2.erode(b,k(25))>0]=cv2.GC_FGD
low=yy>1395; gc[low&(b>0)]=cv2.GC_FGD; gc[low&(b==0)]=cv2.GC_BGD
cv2.grabCut(src,gc,None,np.zeros((1,65)),np.zeros((1,65)),5,cv2.GC_INIT_WITH_MASK)
fig=((gc==1)|(gc==3)).astype(np.uint8); fig=cv2.morphologyEx(cv2.morphologyEx(fig,cv2.MORPH_OPEN,k(7)),cv2.MORPH_CLOSE,k(9))
n,lab,st,_=cv2.connectedComponentsWithStats(fig); fig=(lab==1+np.argmax(st[1:,4])).astype(np.uint8)
# Smooth edges, finer on the crown; the cushion is a roll with round ends.
soft=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)>.5
roll=np.zeros((H,W),np.uint8); cv2.rectangle(roll,(94,1398),(1080,1522),1,-1); cv2.ellipse(roll,(94,1460),(60,62),0,0,360,1,-1); cv2.ellipse(roll,(1080,1460),(60,62),0,0,360,1,-1)
fig=np.where(yy>1392,roll,np.where(yy<400,soft(fig,2.5),soft(fig,6))).astype(np.uint8)
# ---- Depth
def ball(cx,cy,z,a,b,c): q=1-((xx-cx)/a)**2-((yy-cy)/b)**2; return np.where(q>0,z+c*np.sqrt(np.maximum(q,0)),-1e3)
def limb(p,q,r,R):
    (x,y,z),(u,v,w)=p,q; dx,dy=u-x,v-y; t=np.clip(((xx-x)*dx+(yy-y)*dy)/(dx*dx+dy*dy),0,1); rad=r+(R-r)*t
    d=rad**2-(xx-x-t*dx)**2-(yy-y-t*dy)**2; return np.where(d>0,z+(w-z)*t+np.sqrt(np.maximum(d,0)),-1e3)
def join(ps,s=11.): a=np.stack(ps)/s; m=a.max(0); return s*(m+np.log(np.exp(np.maximum(a-m,-60)).sum(0)))
P=[ball(MID,830,100,195,270,105),ball(MID,1040,100,175,140,115),limb((345,725,95),(829,725,95),74,74),limb((MID,660,115),(MID,560,125),88,88),
 ball(MID,460,135,130,170,125),limb((MID,330,120),(MID,170,115),172,130),limb((MID,190,190),(MID,50,175),58,24),ball(500,850,150,85,80,45),ball(674,850,150,85,80,45),
 ball(MID,1160,235,170,64,95),limb((170,1300,250),(720,1245,265),92,48),limb((1004,1300,250),(610,1325,265),92,60),limb((290,1215,275),(540,1225,300),30,36),limb((884,1215,275),(640,1235,300),30,36)]
for f in (lambda x:x,lambda x:2*MID-x):
    P+=[limb((f(428),420,140),(f(455),590,155),40,44),limb((f(332),735,95),(f(332),1000,125),72,64),limb((f(332),1035,135),(f(480),1150,275),64,46),limb((f(430),1235,200),(f(170),1300,235),88,96),ball(f(165),1300,240,118,98,85)]
z=join(P); known=(z>0)&(fig>0); miss=((fig>0)&~known).astype(np.uint8)
z=np.where(miss>0,cv2.inpaint(np.clip(z/2,0,255).astype(np.uint8),miss,5,cv2.INPAINT_TELEA).astype(np.float32)*2,z).astype(np.float32); z=cv2.GaussianBlur(z,(0,0),5)
# Features of the face.
G=lambda cx,cy,a,b,h:h*np.exp(-((xx-cx)/a)**2/2-((yy-cy)/b)**2/2)
t=np.clip((yy-425)/80,0,1); z+=(6+26*t**1.4)*np.exp(-((xx-MID)/(9+6*t))**2/2)*np.clip((yy-415)/14,0,1)*np.clip((518-yy)/12,0,1)
z+=G(MID,532,26,11,14)+G(MID,572,24,14,13)
for s in (-1,1): z+=G(MID+s*13,502,7,7,8)-G(MID+s*60,440,28,16,11)+G(MID+s*60,441,20,10,9)+G(MID+s*58,405,34,7,6)+G(MID+s*62,500,26,26,8)
edge=cv2.distanceTransform(fig,cv2.DIST_L2,5); t=np.clip(edge/34,0,1); z-=np.minimum(80,z*.35)*(1-np.sqrt(1-(1-t)**2))
# The cushion: a long roll, rounded at its ends.
prof=np.interp(yy[:,0],[1385,1400,1425,1460,1495,1522],[270,335,362,370,358,330])[:,None]; side=np.minimum(xx-34,1140-xx); cu=np.repeat(prof,W,1)-np.clip(1-side/60,0,1)**2*110
z=np.where((yy>1385)&(fig>0),np.maximum(cu,np.where(yy<1400,z,0)),z); z=np.where(fig>0,z,0)
def spread(img,mask,n):
    out=img.astype(np.float32).copy(); m=mask.astype(np.uint8).copy()
    for _ in range(n):
        s=cv2.blur(out*(m[...,None] if out.ndim==3 else m),(3,3)); c=cv2.blur(m.astype(np.float32),(3,3)); new=(c>1e-4)&(m==0)
        out[new]=(s/np.maximum(c,1e-4)[...,None] if out.ndim==3 else s/np.maximum(c,1e-4))[new]; m[new]=1
    return out
z=spread(cv2.GaussianBlur(spread(z,fig,12),(0,0),2),fig,26)
# ---- Write. The picture keeps its own light, a little brighter; its colour runs on past the outline so no background shows at the edge.
lit=255*(src.astype(np.float32)/255)**.84; core=cv2.erode(fig,k(9)); skin=np.where(core[...,None]>0,lit,spread(lit,core,24)).clip(0,255)
skin=np.clip(skin+.35*(skin-cv2.GaussianBlur(skin,(0,0),2)),0,255).astype(np.uint8); cv2.imwrite(D+'/front.jpg',skin,[cv2.IMWRITE_JPEG_QUALITY,88])
m=cv2.GaussianBlur((fig*255).astype(np.float32),(0,0),3); cv2.imwrite(D+'/outline.png',np.clip((m-134)*2+128,0,255).astype(np.uint8))
near=cv2.dilate(fig,k(41)); GX=5; fd=np.where(near>0,np.clip(z/2,1,255),0)[::GX,::GX]
open(D+'/depth.bin','wb').write(np.round(fd).astype(np.uint8).tobytes())
# The sides take a soft average of the colours near the edge, so no ornament is drawn out into a streak.
wf=core.astype(np.float32); tint=cv2.GaussianBlur(lit*wf[...,None],(0,0),13)/np.maximum(cv2.GaussianBlur(wf,(0,0),13),1e-3)[...,None]; tint=tint.astype(np.float32)
cs,_=cv2.findContours(cv2.resize(fig,None,fx=2,fy=2,interpolation=cv2.INTER_LINEAR),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); sides=[]
for c in cs:
    c=c[:,0,:].astype(np.float32)/2
    if len(c)<240: continue
    ks=np.exp(-np.linspace(-2.2,2.2,21)**2/2); ks/=ks.sum(); c=np.stack([np.convolve(np.r_[c[-10:,i],c[:,i],c[:10,i]],ks,'valid') for i in (0,1)],1)[::16]
    t=np.roll(c,-1,0)-np.roll(c,1,0); n=np.stack([-t[:,1],t[:,0]],1)/np.maximum(np.hypot(*t.T),1e-3)[:,None]; p=c+n*6
    if (fig[np.clip(p[:,1].round().astype(int),0,H-1),np.clip(p[:,0].round().astype(int),0,W-1)]>0).mean()<.5: n=-n
    c=c.astype(np.float32); n=n.astype(np.float32); q=c+n*9; d=cv2.remap(z.astype(np.float32),(c+n)[None,:,0],(c+n)[None,:,1],cv2.INTER_LINEAR)[0]
    rgb=cv2.remap(tint,q[None,:,0],q[None,:,1],cv2.INTER_LINEAR)[0][:,::-1]; e=np.ones(7)/7; rgb=np.stack([np.convolve(np.r_[rgb[-3:,i],rgb[:,i],rgb[:3,i]],e,'valid') for i in range(3)],1)
    sides.append([[round(float(v),1) for v in r[:3]]+[int(v) for v in r[3:]] for r in np.c_[c+n*2.5,d-3,rgb]])
json.dump({'w':W,'h':H,'step':GX,'nx':fd.shape[1],'ny':fd.shape[0],'rings':sides},open(D+'/sides.json','w'),separators=(',',':')); print(W,H,fd.shape,[len(s) for s in sides],z.max())
if os.environ.get('CHECK'):
    v=skin.copy(); v[fig==0]=(160,0,160); zz=cv2.GaussianBlur(np.where(fig>0,z,0).astype(np.float32),(0,0),1); sh=np.clip(150-60*(cv2.Sobel(zz,cv2.CV_32F,1,0,scale=.125)+cv2.Sobel(zz,cv2.CV_32F,0,1,scale=.125)),0,255).astype(np.uint8)
    cv2.imwrite(os.environ['CHECK'],np.hstack([v,cv2.cvtColor(np.clip(np.where(fig>0,z,0)*.6,0,255).astype(np.uint8),cv2.COLOR_GRAY2BGR),cv2.cvtColor(sh,cv2.COLOR_GRAY2BGR)]))
