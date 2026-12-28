# Shared by guru.py, bhairav.py, nakoda.py and padmavati.py: round shapes for the depth of a figure, and the writer of one carved layer
# (a picture, an outline, its sides and a depth map). Depth is in picture pixels, measured from the panel towards the visitor and stored halved.
# The picture is made larger with Real-ESRGAN and the small forms of the depth come from Depth Anything V2 small, both run on this computer. Before a run set
# ESRGAN to the folder of realesrgan-ncnn-vulkan (release v0.2.5.0 of xinntao/Real-ESRGAN) and DEPTH to the model file of onnx-community/depth-anything-v2-small, and add --with onnxruntime.
import cv2, numpy as np, json, os, subprocess, tempfile
GX=4; LONG=2304 # picture pixels between two points of the depth grid; the longest side of the finished picture
k=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
soft=lambda a,s:(cv2.GaussianBlur(a.astype(np.float32),(0,0),s)>.5).astype(np.uint8)
class Shapes:
    def __init__(self,xx,yy): self.xx,self.yy=xx,yy
    def ball(self,cx,cy,z,a,b,c): q=1-((self.xx-cx)/a)**2-((self.yy-cy)/b)**2; return np.where(q>0,z+c*np.sqrt(np.maximum(q,0)),-1e3)
    def limb(self,p,q,r,R):
        (x,y,z),(u,v,w)=p,q; dx,dy=u-x,v-y; t=np.clip(((self.xx-x)*dx+(self.yy-y)*dy)/(dx*dx+dy*dy),0,1); rad=r+(R-r)*t
        d=rad**2-(self.xx-x-t*dx)**2-(self.yy-y-t*dy)**2; return np.where(d>0,z+(w-z)*t+np.sqrt(np.maximum(d,0)),-1e3)
def join(ps,s=9.): a=np.stack(ps)/s; m=a.max(0); return s*(m+np.log(np.exp(np.maximum(a-m,-60)).sum(0)))
def solid(z,fig,s=4):
    # Fills the parts of a figure no shape covers from the parts beside them, and rounds the outline off.
    miss=((fig>0)&(z<=0)).astype(np.uint8); top=max(z.max(),1); z=np.where(miss>0,cv2.inpaint(np.clip(z*255/top,0,255).astype(np.uint8),miss,5,cv2.INPAINT_TELEA).astype(np.float32)*top/255,np.maximum(z,0))
    on=fig.astype(np.float32); return np.where(fig>0,cv2.GaussianBlur((z*on).astype(np.float32),(0,0),s)/np.maximum(cv2.GaussianBlur(on,(0,0),s),1e-3),0)
def rounded(z,fig,r,most,part):
    t=np.clip(cv2.distanceTransform(fig,cv2.DIST_L2,5)/r,0,1); return z-np.minimum(most,z*part)*(1-np.sqrt(1-(1-t)**2))
def spread(img,mask,n):
    out=img.astype(np.float32).copy(); m=mask.astype(np.uint8).copy()
    for _ in range(n):
        s=cv2.blur(out*(m[...,None] if out.ndim==3 else m),(3,3)); c=cv2.blur(m.astype(np.float32),(3,3)); new=(c>1e-4)&(m==0)
        out[new]=(s/np.maximum(c,1e-4)[...,None] if out.ndim==3 else s/np.maximum(c,1e-4))[new]; m[new]=1
    return out
def fill(img,m):
    H,W=m.shape
    out=np.zeros_like(img); left=np.ones((H,W),np.float32)
    for s in (3,7,15,30,60,120):
        c=cv2.GaussianBlur(m.astype(np.float32),(0,0),s); v=cv2.GaussianBlur(img*m[...,None],(0,0),s)/np.maximum(c,1e-5)[...,None]; w=left*np.clip((c-.04)/.12,0,1); out+=v*w[...,None]; left-=w
    return np.where(m[...,None]>0,img,out+left[...,None]*np.float32([120,135,140]))
def larger(img,native):
    # native: how much smaller the client's picture really is than img. The result keeps a little of the plain enlargement, so skin does not turn to wax.
    H,W=img.shape[:2]; size=(round(W*LONG/max(H,W)),round(H*LONG/max(H,W))); e=os.environ['ESRGAN']
    with tempfile.TemporaryDirectory() as t:
        cv2.imwrite(t+'/a.png',cv2.resize(img,None,fx=native,fy=native,interpolation=cv2.INTER_AREA) if native<1 else img)
        subprocess.run([e+'/realesrgan-ncnn-vulkan','-i',t+'/a.png','-o',t+'/b.png','-n','realesrgan-x4plus','-s','4','-m',e+'/models'],check=True,capture_output=True); big=cv2.imread(t+'/b.png')
    big=cv2.resize(big,size,interpolation=cv2.INTER_AREA).astype(np.float32); return big*.85+cv2.resize(img,size,interpolation=cv2.INTER_CUBIC).astype(np.float32)*.15
def forms(img,m,z,most):
    # The small forms the round shapes miss: brow, fingers, folds, petals and jewels, as height above their surroundings.
    import onnxruntime as ort
    H,W=m.shape; h,w=[max(14,round(v*1036/max(H,W)/14))*14 for v in (H,W)]; a=np.where(m[...,None]>0,img,np.float32([128,128,128])).astype(np.float32)
    a=(cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA)[...,::-1]/255-[.485,.456,.406])/[.229,.224,.225]; n=ort.InferenceSession(os.environ['DEPTH']); d=n.run(None,{n.get_inputs()[0].name:a.transpose(2,0,1)[None].astype(np.float32)})[0][0]
    d=cv2.resize(d.astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC); on=m.astype(np.float32); in_=m>0; d=(d-d[in_].mean())/max(np.percentile(d[in_],97)-np.percentile(d[in_],3),1e-3)*np.percentile(z[in_],97)
    s=max(H,W)/28; blur=lambda v:cv2.GaussianBlur(v*on,(0,0),s)/np.maximum(cv2.GaussianBlur(on,(0,0),s),1e-3); return np.clip((d-blur(d))*.8,-most,most)*np.clip(cv2.distanceTransform(m,cv2.DIST_L2,5)/14,0,1)
def write(folder,name,lit,mid,foot,m,z,keep,far,native=1,most=26):
    H,W=m.shape; z=np.where(m>0,np.maximum(z+forms(lit,m,z,most),4),z).astype(np.float32); z=spread(cv2.GaussianBlur(spread(z,m,12),(0,0),1.6),m,26); core=cv2.erode(m,k(7))&keep; skin=np.where(core[...,None]>0,lit,fill(lit.astype(np.float32),core) if far else spread(lit,core,24)).clip(0,255)
    big=larger(skin.astype(np.uint8),native); cv2.imwrite(f'{folder}/{name}.jpg',np.clip(big+.35*(big-cv2.GaussianBlur(big,(0,0),1.6)),0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,86]); skin=skin.astype(np.uint8)
    o=cv2.GaussianBlur((m*255).astype(np.float32),(0,0),2.5); cv2.imwrite(f'{folder}/{name}-outline.png',np.clip((o-134)*2+128,0,255).astype(np.uint8))
    fd=np.where(cv2.dilate(m,k(41))>0,np.clip(z/2,1,255),0)[::GX,::GX]; open(f'{folder}/{name}-depth.bin','wb').write(np.round(fd).astype(np.uint8).tobytes())
    tint=cv2.GaussianBlur(skin.astype(np.float32)*core[...,None],(0,0),9)/np.maximum(cv2.GaussianBlur(core.astype(np.float32),(0,0),9),1e-3)[...,None]; tint=tint.astype(np.float32)
    cs,_=cv2.findContours(cv2.resize(m,None,fx=2,fy=2,interpolation=cv2.INTER_LINEAR),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); rings=[]
    for c in cs:
        if len(c)<240: continue
        c=c[:,0,:].astype(np.float32)/2
        ks=np.exp(-np.linspace(-2.2,2.2,13)**2/2); ks/=ks.sum(); c=np.stack([np.convolve(np.r_[c[-6:,i],c[:,i],c[:6,i]],ks,'valid') for i in (0,1)],1)[::12]
        t=np.roll(c,-1,0)-np.roll(c,1,0); n=np.stack([-t[:,1],t[:,0]],1)/np.maximum(np.hypot(*t.T),1e-3)[:,None]; p=(c+n*6).round().astype(int)
        if (m[np.clip(p[:,1],0,H-1),np.clip(p[:,0],0,W-1)]>0).mean()<.5: n=-n
        c=c.astype(np.float32); n=n.astype(np.float32); q=c+n*8; at=lambda im,q:cv2.remap(im,q[None,:,0],q[None,:,1],cv2.INTER_LINEAR)[0]
        col=at(tint,q)[:,::-1]; ks=np.exp(-np.linspace(-2.2,2.2,17)**2/2); ks/=ks.sum(); col=np.stack([np.convolve(np.r_[col[-8:,i],col[:,i],col[:8,i]],ks,'valid') for i in range(3)],1) # even colour, so the sides show no stripes
        ring=np.c_[c+n*2,np.maximum(at(z.astype(np.float32),c+n)-3,1),col]; rings.append([[round(float(v),1) for v in r[:3]]+[int(v) for v in r[3:]] for r in ring])
    json.dump({'w':W,'h':H,'mid':mid,'foot':foot,'step':GX,'nx':fd.shape[1],'ny':fd.shape[0],'rings':rings},open(f'{folder}/{name}-sides.json','w'),separators=(',',':')); print(name,fd.shape,[len(r) for r in rings],z.max())
    v=skin.copy(); v[m==0]=(160,0,160); zz=np.where(m>0,z,0).astype(np.float32); sh=np.clip(150-50*(cv2.Sobel(zz,cv2.CV_32F,1,0,scale=.125)+cv2.Sobel(zz,cv2.CV_32F,0,1,scale=.125)),0,255).astype(np.uint8); return np.hstack([v,cv2.cvtColor(sh,cv2.COLOR_GRAY2BGR)])
