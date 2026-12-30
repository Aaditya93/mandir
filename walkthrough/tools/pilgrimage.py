# Compiles the two generated pictures of the mountain under the ship into one repeating set in ../assets/finishes: pilgrimage.jpg (colour), pilgrimage_n.jpg (normals) and pilgrimage.bin (height, 512 x 96, 255 stands out most).
# The pictures are kept beside them in ../assets/mountain. Run: DEPTH=depth-anything.onnx uv run --with opencv-python-headless --with numpy --with onnxruntime tools/pilgrimage.py
# DEPTH is the small Depth Anything V2 model as ONNX, the one layers.py uses. The forms come from it, the cracks and grain from the tones of the picture.
import cv2, numpy as np, onnxruntime as ort, os
A=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets'))
W,H,P,FADE=4096,724,2172,72
art,rock=[cv2.imread(f'{A}/mountain/{n}.png')[:,:,:3] for n in ('procession','hills')]
# The generator leaves a fine pattern of scales on the stone. It is smoothed away on the rock only, and cracks stay because they are stronger; an uneven natural grain takes its place. Leaves, white stone and clothes keep every detail.
def stone(im):
    lab=cv2.cvtColor(im.astype(np.float32)/255,cv2.COLOR_BGR2LAB); L,A_,B=[cv2.GaussianBlur(lab[:,:,c],(0,0),3) for c in range(3)]
    rocky=((L<62)&(A_>-4)&(B<34)).astype(np.uint8); rocky=cv2.morphologyEx(rocky,cv2.MORPH_OPEN,np.ones((9,9),np.uint8)); m=cv2.GaussianBlur(cv2.erode(rocky,np.ones((5,5),np.uint8)).astype(np.float32),(0,0),2.5)[:,:,None]
    flat=im.copy()
    for _ in range(3): flat=cv2.bilateralFilter(flat,11,34,5)
    r=np.random.default_rng(7); H_,W_=im.shape[:2]; g=sum(cv2.resize(r.normal(size=(H_//k+2,W_//k+2)).astype(np.float32),(W_,H_),interpolation=cv2.INTER_CUBIC)*w for k,w in ((1,2.2),(2,2.6),(5,2.4),(14,2.6)))
    return np.clip(im*(1-m)+(flat.astype(np.float32)+g[:,:,None])*m,0,255).astype(np.uint8)
art,rock=stone(art),stone(rock)
art=cv2.resize(art,(P,H),interpolation=cv2.INTER_AREA).astype(np.float32); rock=cv2.resize(rock,(W-P+2*FADE,H),interpolation=cv2.INTER_AREA).astype(np.float32)
# The same mean and spread of tones in both, so that the joints do not show.
la,lr=[cv2.cvtColor(i/255,cv2.COLOR_BGR2LAB) for i in (art,rock)]
edge=np.concatenate([la[:,:260],la[:,-260:]],1)
for c in range(3): lr[:,:,c]=(lr[:,:,c]-lr[:,:,c].mean())*np.clip(edge[:,:,c].std()/lr[:,:,c].std(),.85,1.15)+lr[:,:,c].mean()*.35+edge[:,:,c].mean()*.65
rock=np.clip(cv2.cvtColor(lr,cv2.COLOR_LAB2BGR),0,1)*255
a=np.clip(np.minimum(np.arange(P)/FADE,(P-1-np.arange(P))/FADE),0,1); a=(a*a*(3-2*a))[None,:,None]
img=np.zeros((H,W,3),np.float32); img[:,P-FADE:]=rock[:,:W-P+FADE]; img[:,:FADE]=rock[:,W-P+FADE:]; img[:,:P]=img[:,:P]*(1-a)+art*a
cv2.imwrite(A+'/finishes/pilgrimage.jpg',img,[cv2.IMWRITE_JPEG_QUALITY,90,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_420])
# Depth in overlapping square windows, each fitted to what is there already, all the way round the joint.
net=ort.InferenceSession(os.environ['DEPTH'],providers=['CPUExecutionProvider']); name=net.get_inputs()[0].name
S=724; step=W//11; big=np.zeros((H,W),np.float32); weight=np.zeros((H,W),np.float32)+1e-6
def depth(x0):
    w=img[:,np.arange(x0,x0+S)%W][:,:,::-1]/255; w=cv2.resize(w,(518,518),interpolation=cv2.INTER_AREA); w=(w-[.485,.456,.406])/[.229,.224,.225]
    d=net.run(None,{name:w.transpose(2,0,1)[None].astype(np.float32)})[0].squeeze(); d=cv2.resize(d,(S,H),interpolation=cv2.INTER_CUBIC)
    # The lower part of a picture is read as nearer: take that slope out, the mesh has one of its own.
    row=np.polyval(np.polyfit(np.arange(H),np.median(d,1),2),np.arange(H)); d=d-row[:,None]; return (d/d.std()).astype(np.float32)
win=np.hanning(S+2)[1:-1].astype(np.float32)[None,:]
for i in range(11):
    x=np.arange(i*step,i*step+S)%W; d=depth(i*step); big[:,x]+=d*win; weight[:,x]+=win
big/=weight
wrap=lambda f,k:cv2.GaussianBlur(np.concatenate([f[:,-256:],f,f[:,:256]],1),(0,0),k)[:,256:-256]
big-=wrap(big,110)*.6; lo,hi=np.percentile(big,[1,99]); big=np.clip((big-lo)/(hi-lo),0,1)
grey=cv2.cvtColor(np.clip(img,0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32)/255; fine=wrap(grey,1.2)-wrap(grey,14)
low=cv2.resize(wrap(big,2.5),(512,96),interpolation=cv2.INTER_AREA); (np.clip(low,0,1)*255).astype(np.uint8).tofile(A+'/finishes/pilgrimage.bin')
# The mesh carries the large forms; the normals add what is smaller than its cells.
h=(wrap(big,1.5)-wrap(big,9))*26+fine*7; dx=np.roll(h,1,1)-np.roll(h,-1,1); dy=np.roll(h,-1,0)-np.roll(h,1,0); dy[0]=dy[-1]=0
n=np.dstack([np.ones_like(h),dy*.5,dx*.5]); n/=np.linalg.norm(n,axis=2,keepdims=True); cv2.imwrite(A+'/finishes/pilgrimage_n.jpg',128+127*n,[cv2.IMWRITE_JPEG_QUALITY,86])
if os.environ.get('CHECK'): cv2.imwrite(os.environ['CHECK'],np.vstack([img,np.repeat(big[:,:,None]*255,3,2),128+127*n]))
