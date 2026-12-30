# One-off: turns the client's two pictures for the side walls of the main mandir on the deck into carved layers: ../assets/angi/source.png (the crowned Jina in jewelled ornaments) and ../assets/parshva/source.png (the white Parshvanath under the hood of blue serpents).
# It overwrites them, so only run it to rebuild them. Run: uv run --with opencv-python-headless --with numpy --with onnxruntime tools/deck-pair.py [angi|parshva], with ESRGAN and DEPTH set as layers.py says.
# The same method as archer.py, but the outline is found by GrabCut between a polygon that is surely stone and one round the whole. The angi picture is cut just above the names at its foot; the label on the Parshvanath is filled from the marble beside it.
import cv2, numpy as np, os, sys
from layers import soft, Shapes, join, solid, rounded, write
A=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets')); PAD=30
def outline(im,sure,maybe):
    m=np.zeros(im.shape[:2],np.uint8); cv2.fillPoly(m,[np.int32(maybe)],cv2.GC_PR_FGD); cv2.fillPoly(m,[np.int32(sure)],cv2.GC_FGD); a,b=np.zeros((1,65)),np.zeros((1,65)); cv2.setRNGSeed(1); cv2.grabCut(im,m,None,a,b,8,cv2.GC_INIT_WITH_MASK)
    q=((m==1)|(m==3)).astype(np.uint8); _,l,st,_=cv2.connectedComponentsWithStats(q); q=(l==1+st[1:,4].argmax()).astype(np.uint8); cs,_=cv2.findContours(q,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); z=np.zeros_like(q); cv2.fillPoly(z,cs,1); return z
def make(name,raw,fig,shapes,foot,mid,check):
    pad=lambda a,v:cv2.copyMakeBorder(a,PAD,PAD,PAD,PAD,v); src=pad(raw,cv2.BORDER_REPLICATE); fig=soft(pad(fig,cv2.BORDER_CONSTANT),2); H,W=fig.shape; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); xx-=PAD; yy-=PAD
    z=shapes(xx,yy,Shapes(xx,yy)); z=solid(z,fig,2.5); z=rounded(z,fig,9,12,.15); z=np.where(fig>0,z,0).astype(np.float32)
    v=write(A+'/'+name,'figure',src.astype(np.float32),mid+PAD,foot+PAD,fig,z,np.ones_like(fig),False,1,13)
    if check: cv2.imwrite(f'{check}-{name}.png',v)
def angi():
    raw=cv2.imread(A+'/angi/source.png')[:,:,:3]; FOOT=846
    fig=outline(raw,[(385,125),(440,220),(480,260),(440,380),(480,430),(600,430),(590,690),(620,760),(625,845),(140,845),(140,760),(165,690),(160,430),(290,420),(320,360),(280,260),(330,200)],[(385,105),(440,165),(440,205),(492,225),(490,290),(455,335),(485,350),(485,410),(580,400),(630,420),(632,460),(605,480),(605,640),(620,690),(640,770),(640,868),(126,868),(126,770),(140,700),(140,660),(155,630),(150,480),(128,440),(140,400),(200,400),(275,415),(280,345),(310,340),(268,290),(268,225),(330,200),(330,150)])
    fig[FOOT:]=0
    def shapes(x,y,O):
        b,l=O.ball,O.limb; z=join([b(378,395,95,64,74,62),b(380,268,75,108,82,70),b(384,165,75,52,60,34),b(378,560,75,120,150,75),l((262,500,95),(248,620,110),34,30),l((498,500,95),(512,620,110),34,30),l((250,640,110),(345,690,165),30,26),l((512,640,110),(420,690,165),30,26),l((205,705,130),(380,705,185),36,42),l((555,705,130),(380,705,185),36,42),b(305,400,95,24,56,16),b(455,400,95,24,56,16)],6)
        frame=np.where((y>400)&(y<715),42,0); z=np.maximum(z,frame); z=np.where(y>735,np.maximum(z,np.interp(y,[735,765],[150,215])),z); return z.astype(np.float32)
    make('angi',raw,fig,shapes,FOOT,381,os.environ.get('CHECK'))
def parshva():
    raw=cv2.imread(A+'/parshva/source.png')[:,:,:3]; FOOT=797
    fig=outline(raw,[(300,60),(200,110),(160,200),(230,340),(240,560),(110,680),(90,740),(90,785),(575,785),(575,740),(540,650),(440,560),(440,340),(510,200),(450,100),(360,50)],[(320,5),(345,5),(420,35),(500,90),(552,180),(545,235),(525,300),(530,540),(470,560),(590,690),(592,800),(72,802),(72,720),(80,660),(190,560),(140,540),(140,250),(115,200),(125,150),(200,60)])
    # The letters are darker and greyer than the marble and the rose hands under them. The round mark hides what is below it: the marble of the body is carried down from above, the hands and the small ornament under them across from both sides, and the two gilt hems run on until they meet behind the hands.
    hsv=cv2.cvtColor(raw,cv2.COLOR_BGR2HSV); hide=np.zeros(raw.shape[:2],np.uint8); box=np.zeros_like(hide); box[650:688,242:428]=1; box[691:709,250:421]=1
    hide[(box>0)&(hsv[...,2]<215)&(hsv[...,1]<75)]=255; raw=cv2.inpaint(raw,cv2.dilate(hide,np.ones((5,5),np.uint8)),5,cv2.INPAINT_TELEA)
    flat=raw.astype(np.float32); t=np.linspace(0,1,142)[None,:,None]; flat[650:710,282:424]=cv2.GaussianBlur(flat[650:710,276:282].mean(1,keepdims=True)*(1-t)+flat[650:710,424:430].mean(1,keepdims=True)*t,(0,0),2); on=np.zeros(raw.shape[:2],np.float32); on[656:709,288:418]=1; on=cv2.GaussianBlur(on,(0,0),2.5)[...,None]; raw=(raw*(1-on)+flat*on).clip(0,255).astype(np.uint8)
    CX,CY,R=335,586,53; im=raw.astype(np.float32); new=im.copy(); body=np.percentile(im[500:534,302:320].reshape(-1,3),75,0)
    for y in range(CY-R,CY+R+1):
        w=int((R*R-(y-CY)**2)**.5)+2; x=np.arange(CX-w,CX+w+1); t=((x-x[0])/(x[-1]-x[0]))[:,None]; l=im[y-1:y+2,x[0]-5:x[0]].mean((0,1)); r=im[y-1:y+2,x[-1]+1:x[-1]+6].mean((0,1))
        top=614-26*((x-CX)/50.)**2; hand=np.clip((y-top)/5+.5,0,1)[:,None]; hem=np.maximum(np.exp(-((x-(293+(y-577)*.5))/3.2)**2),np.exp(-((x-(379-(y-577)*.55))/3.2)**2))[:,None]
        dark=1-.10*np.clip((y-560)/50,0,1)-.10*np.exp(-((y-top)/5)**2)[:,None]; torso=(body*(1-.05*((x-CX)/50.)[:,None]**2))*dark; torso=torso*(1-hem)+np.float32([60,150,190])*hem; palm=(l*(1-t)+r*t)*.5+np.float32([226,224,240])*.5; new[y,x]=torso*(1-hand)+palm*hand
    for p,q in (((338,612),(334,636)),((322,617),(312,628)),((350,617),(362,628))): cv2.line(new,p,q,(176,160,222),1,cv2.LINE_AA)
    on=np.zeros(raw.shape[:2],np.float32); cv2.circle(on,(CX,CY),R,1,-1); on=cv2.GaussianBlur(on,(0,0),1.5)[...,None]; raw=(im*(1-on)+cv2.GaussianBlur(new,(0,0),.8)*on).clip(0,255).astype(np.uint8)
    def shapes(x,y,O):
        b,l=O.ball,O.limb; z=join([b(335,255,95,66,84,64),b(335,195,85,64,46,54),b(335,440,70,112,140,78),l((228,390,90),(222,520,110),32,28),l((445,390,90),(450,520,110),32,28),l((225,540,112),(300,625,175),27,22),l((447,540,112),(370,625,175),27,22),l((125,680,140),(320,670,185),42,40),l((550,680,140),(350,670,185),42,40),b(176,300,55,30,70,26),b(494,300,55,30,70,26)]+[b(cx,cy,40,34,36,26) for cx in (182,488) for cy in (360,435,508)]+[b(cx,cy,46,26,28,24) for cx,cy in ((147,180),(187,110),(250,70),(335,48),(418,70),(482,112),(522,184))],6)
        z=np.maximum(z,np.where(y<340,40,0)); z=np.where(y>718,np.maximum(z,np.interp(y,[718,735],[165,215])),z); return z.astype(np.float32)
    make('parshva',raw,fig,shapes,FOOT,335,os.environ.get('CHECK'))
for n in sys.argv[1:] or ['angi','parshva']: {'angi':angi,'parshva':parshva}[n]()
