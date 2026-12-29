# One-off: sculpts the bracket figures of the ceiling of the main mandir (src/carved/hall-ceiling.js). They are modelled here from round shapes;
# the client's photograph only showed the kind of figure: a four-armed dancer under a pointed arch, on a bracket that a crouching dwarf carries.
# Placeholders for the sculptor's work: they carry no signs that would name one goddess.
# Writes ../assets/vidyadevi/a.bin and b.bin, two poses. Uint32 points, Uint32 triangles, points as 3 x Uint16 in units of 1/40000 m from (-.3,-.32,-.1),
# 3 x Uint8 per point (light that reaches it, how much it stands out, 0), triangles as 3 x Uint32.
# u runs to the visitor's right, y up, v out of the wall; metres, the feet at y .035. Run: uv run --with numpy --with scikit-image --with fast-simplification tools/vidyadevi.py
import numpy as np, os
from skimage.measure import marching_cubes
import fast_simplification
OUT=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','vidyadevi')); os.makedirs(OUT,exist_ok=True)
L=lambda *p:np.float32(p)
def ell(P,c,r): q=(P-L(*c))/L(*r); n=np.sqrt((q*q).sum(-1)); g=np.sqrt(((q/L(*r))**2).sum(-1)); return n*(n-1)/np.maximum(g,1e-6)
def cap(P,a,b,r,R=None):
    a,b=L(*a),L(*b); d=b-a; t=np.clip(((P-a)@d)/(d@d),0,1); return np.sqrt(((P-a-t[...,None]*d)**2).sum(-1))-(r+((r if R is None else R)-r)*t)
def box(P,c,h,r=.004): q=np.abs(P-L(*c))-L(*h)+r; return np.sqrt((np.maximum(q,0)**2).sum(-1))+np.minimum(q.max(-1),0)-r
def torus(P,c,R,r,flat=1,tilt=0): q=P-L(*c); y=q[...,1]+tilt*q[...,2]; return np.sqrt((np.sqrt(q[...,0]**2+(q[...,2]/flat)**2)-R)**2+y**2)-r
def join(k,*d):
    m=d[0]
    for e in d[1:]: h=np.clip(.5+.5*(e-m)/k,0,1); m=e+(m-e)*h-k*h*(1-h)
    return m
def chain(P,pts,r,R=None):
    n=len(pts)-1; R=r if R is None else R; return np.minimum.reduce([cap(P,pts[i],pts[i+1],r+(R-r)*i/n,r+(R-r)*(i+1)/n) for i in range(n)])
def curve(a,b,c,n=9): a,b,c=map(np.array,(a,b,c)); return [tuple((1-t)**2*a+2*t*(1-t)*b+t*t*c) for t in np.linspace(0,1,n)]
H=.94 # the top of the arch
def outline(y): # half the width of the pointed arch
    t=np.clip((y-.56)/(H-.56),0,1); return .168*np.sqrt(np.maximum(0,1-t**1.9))
def frame(P):
    x,y,z=np.abs(P[...,0]),P[...,1],P[...,2]; w=outline(y); d=(x-w)*.8
    slab=np.maximum(np.maximum(d,np.abs(z-.010)-.014),np.maximum(.03-y,y-H))
    rim=np.maximum(np.hypot(np.maximum(np.abs(d+.014)-.008,0),np.maximum(np.abs(z-.030)-.016,0))-.006,np.maximum(.03-y,y-H+.004))
    # Notches along the arch and rings round the two posts.
    s=np.where(y>.56,np.sin(np.arctan2(y-.56,x*2.2)*30),0); rim=rim+.0035*np.clip(s,0,1)
    post=np.minimum.reduce([box(np.stack([x,y,z],-1),(.150,q,.034),(.024,.008,.026),.005) for q in (.07,.20,.33,.46,.56)])
    # Pierced openings beside the figure.
    hole=np.minimum.reduce([ell(np.stack([x,y,z],-1),(.105,q,.01),(.020,.040,.2)) for q in (.29,.41)])
    return np.minimum(np.maximum(np.minimum(slab,rim),-hole),post)
def dancer(P,k):
    # k: the pose. 0 stands on one leg with the other crossed before it, 1 turns the other way and lifts a knee.
    s=1 if k==0 else -1; Q=P*L(s,1,1); y=Q[...,1]; Z=.075
    hip,waist,chest,head=(.022,.405,Z),(.006,.470,Z),(-.008,.560,Z+.004),(.004,.690,Z+.014)
    body=join(.026,ell(Q,hip,(.060,.050,.044)),ell(Q,waist,(.036,.050,.032)),ell(Q,chest,(.049,.045,.036)),cap(Q,(-.062,.590,Z),(.044,.596,Z),.0215),cap(Q,(-.006,.60,Z),(.002,.645,Z+.006),.0165))
    body=join(.012,body,*[ell(Q,(-.008+e*.0235,.553,Z+.030),(.0215,.0215,.021)) for e in (-1,1)])
    knee=(.066,.235,Z+.030) if k==0 else (.108,.300,Z+.034); foot=(-.034,.075,Z+.028) if k==0 else (.050,.165,Z+.014)
    legs=join(.018,cap(Q,(.000,.385,Z),(-.020,.225,Z+.010),.037,.025),cap(Q,(-.020,.225,Z+.010),(-.012,.070,Z),.0245,.0135),cap(Q,(.040,.385,Z),knee,.037,.026)); legs=np.minimum(legs,join(.010,cap(Q,knee,foot,.0245,.0130),cap(Q,(.040,.385,Z),knee,.037,.026)))
    feet=np.minimum(cap(Q,(-.012,.052,Z-.004),(-.030,.046,Z+.036),.0145,.010),cap(Q,foot,(foot[0]-.034,foot[1]-.018,foot[2]+.020),.013,.009))
    # Four arms: the front pair low and at the breast, the back pair raised.
    arms=[[(-.070,.590,Z),(-.112,.500,Z+.004),(-.092,.405,Z+.030),(-.090,.365,Z+.036)],[(.052,.592,Z),(.104,.520,Z+.006),(.062,.500,Z+.052),(.030,.520,Z+.060)],[(-.066,.592,Z-.012),(-.122,.575,Z-.006),(-.126,.665,Z+.002),(-.122,.695,Z+.004)],[(.048,.596,Z-.012),(.112,.590,Z-.006),(.122,.670,Z+.004),(.120,.700,Z+.006)]]
    limbs=np.minimum.reduce([join(.008,cap(Q,a,b,.0165,.0130),cap(Q,b,c,.0130,.0098),ell(Q,d,(.0125,.0165,.011))) for a,b,c,d in arms]); figure=join(.010,join(.012,body,legs),limbs)
    q=Q-L(*head); face=join(.012,ell(q,(0,.004,0),(.0335,.040,.035)),ell(q,(0,-.024,.010),(.021,.018,.021))); face=join(.004,face,ell(q,(0,-.006,.035),(.0045,.011,.0065)),ell(q,(0,-.021,.031),(.009,.0042,.005)),*[ell(q,(e*.0135,.006,.0295),(.0095,.005,.005)) for e in (-1,1)])
    # Jewels: a tall crown in tiers, earrings, necklaces, armlets, a girdle with hanging pearls, anklets.
    jewel=[torus(q,(0,.026,0),.0345,.0052,1.05),torus(q,(0,.040,0),.031,.006,1.05),ell(q,(0,.052,0),(.030,.018,.030)),torus(q,(0,.066,0),.0225,.005),ell(q,(0,.078,0),(.020,.017,.020)),torus(q,(0,.092,0),.0135,.004),ell(q,(0,.104,0),(.0105,.018,.0105)),ell(q,(0,.044,.035),(.010,.016,.006))]
    jewel+=[ell(q,(e*.038,-.018,.006),(.0095,.0125,.009)) for e in (-1,1)]
    jewel+=[torus(Q,(-.003,.618,Z+.010),.030,.0045,.95,-.55),torus(Q,(-.006,.596,Z+.014),.042,.0042,.9,-.85),chain(Q,curve((-.036,.600,Z+.034),(-.010,.45,Z+.070),(.022,.602,Z+.034)),.0036),ell(Q,(-.008,.525,Z+.052),(.007,.010,.006))]
    jewel+=[torus(Q,(.014,.428,Z),.0535,.0062,.78),torus(Q,(.018,.412,Z),.060,.0050,.78)]+[chain(Q,curve((.018+u*.052,.408,Z+.044-.02*u*u),(.018+(u+.17)*.052,.36-.02*(1-u*u),Z+.066),(.018+(u+.34)*.052,.408,Z+.044-.02*(u+.34)**2),7),.0030) for u in (-1,-.66,-.33,0,.33,.66)]
    jewel+=[chain(Q,[(.020,.400,Z+.046),(.022,.33,Z+.058),(.018,.255,Z+.048)],.0060,.0085)]
    for a,b,c,d in arms: a,b,c=map(np.array,(a,b,c)); jewel+=[cap(Q,a*.52+b*.48,a*.44+b*.56,.0180),cap(Q,b*.12+c*.88,c,.0135),cap(Q,b*.26+c*.74,b*.20+c*.80,.0135)]
    jewel+=[cap(Q,(-.0125,.088,Z),(-.0125,.080,Z),.0205),cap(Q,tuple(np.array(knee)*.14+np.array(foot)*.86),tuple(np.array(knee)*.08+np.array(foot)*.92),.0180)]
    # The scarf falls in a loop on both sides and swings between the knees.
    scarf=np.minimum.reduce([chain(Q,curve((.060,.41,Z),(.160,.20,Z+.03),(.066,.085,Z+.01),12),.0072),chain(Q,curve((-.040,.40,Z),(-.135,.23,Z+.03),(-.070,.075,Z+.01),12),.0072),chain(Q,curve((-.052,.30,Z+.030),(.010,.13,Z+.075),(.070,.28,Z+.040),12),.0068)])
    # What the raised hands hold: a lotus and a wheel of petals; a small lotus lies in the lower hand.
    a=np.array(arms[2][3]); b=np.array(arms[3][3]); held=[cap(Q,tuple(a-[0,.02,0]),tuple(a+[0,.030,0]),.0048),*[ell(Q,(a[0]+.013*np.sin(t),a[1]+.044+.004*np.cos(t),a[2]+.009*np.cos(t)),(.0085,.019,.0085)) for t in np.arange(6)*np.pi/3]]
    r=Q-L(b[0],b[1]+.038,b[2]); held+=[np.sqrt((np.hypot(r[...,0],r[...,1])-.024)**2+r[...,2]**2)-.0062,ell(r,(0,0,0),(.0085,.0085,.0085)),*[cap(r,(0,0,0),(.022*np.cos(t),.022*np.sin(t),0),.0030) for t in np.arange(6)*np.pi/3]]
    # Two small attendants at the feet.
    small=[]
    for e in (-1,1):
        X=e*.108; small+=[join(.010,ell(P,(X,.105,Z-.002),(.021,.034,.019)),ell(P,(X,.162,Z+.002),(.0155,.018,.016)),cap(P,(X-.014,.062,Z+.012),(X+.014,.062,Z+.012),.017),cap(P,(X+e*.018,.125,Z),(X+e*.006,.108,Z+.024),.0075)),ell(P,(X,.184,Z),(.0095,.014,.0095)),torus(P,(X,.174,Z),.013,.0035)]
    halo=np.sqrt((np.hypot(q[...,0],q[...,1]-.012)-.054)**2+(q[...,2]+.040)**2)-.0075
    halo=np.minimum(halo,np.maximum(np.hypot(q[...,0],q[...,1]-.012)-.054,np.abs(q[...,2]+.042)-.006))
    return np.minimum.reduce([join(.005,figure,face),feet,np.minimum.reduce(jewel),scarf,np.minimum.reduce(held),halo,*small])
def bracket(P):
    # Two slabs, a tapering block, and a dwarf who carries it all on his shoulders.
    d=[box(P,(0,.020,.060),(.178,.012,.075),.003),box(P,(0,.001,.056),(.166,.010,.066),.003)]
    x,y,z=np.abs(P[...,0]),P[...,1],P[...,2]; w=.118+.16*(y+.10); d.append(np.maximum(np.maximum(x-w,np.abs(z-.045)-.050-.10*(y+.10)),np.abs(y+.055)-.050)*.95)
    d+=[box(P,(0,-.110,.055),(.142,.012,.070),.003),box(P,(0,-.130,.050),(.130,.010,.060),.003),box(P,(0,-.215,.004),(.135,.090,.020),.003),box(P,(0,-.298,.045),(.140,.010,.060),.003)]
    Z=.058; q=P-L(0,-.182,Z+.030)
    gana=join(.014,ell(P,(0,-.232,Z+.006),(.042,.036,.036)),ell(P,(0,-.205,Z),(.047,.026,.030)),ell(q,(0,0,0),(.027,.027,.027)))
    for e in (-1,1):
        gana=np.minimum(gana,join(.007,cap(P,(e*.042,-.200,Z),(e*.088,-.196,Z+.010),.0165,.0135),cap(P,(e*.088,-.196,Z+.010),(e*.080,-.146,Z+.012),.0135,.0125)))
        gana=np.minimum(gana,join(.008,cap(P,(e*.024,-.254,Z+.010),(e*.080,-.232,Z+.034),.0215,.0175),cap(P,(e*.080,-.232,Z+.034),(e*.060,-.284,Z+.022),.0165,.0120)))
        gana=np.minimum.reduce([gana,ell(q,(e*.010,.004,.023),(.0070,.0045,.004)),ell(q,(e*.028,-.003,-.002),(.0085,.012,.008)),torus(P,(e*.088,-.196,Z+.010),.014,.0035)])
    gana=np.minimum.reduce([gana,ell(q,(0,-.004,.026),(.0062,.0075,.0065)),ell(q,(0,-.0145,.022),(.013,.0035,.005)),torus(q,(0,.016,0),.024,.0055),ell(q,(0,.024,-.002),(.023,.013,.022)),torus(P,(0,-.212,Z+.010),.036,.004,.9,-.6),torus(P,(0,-.250,Z+.006),.041,.0045,.85)])
    return np.minimum(np.minimum.reduce(d),gana)
LO,HI=L(-.19,-.315,-.012),L(.19,.95,.165)
def make(name,k,keep,h=.0024):
    f=lambda P:np.minimum.reduce([frame(P),dancer(P,k),bracket(P)])
    # Only the blocks the surface can pass through are worked out finely; the rest keeps the value of its middle.
    B=16; nb=np.ceil((HI-LO)/h/B).astype(int); vol=np.empty(nb*B,np.float32); mid=np.stack(np.meshgrid(*[LO[i]+(np.arange(nb[i])*B+B/2-.5)*h for i in range(3)],indexing='ij'),-1).astype(np.float32); dm=f(mid); one=np.stack(np.meshgrid(*[np.arange(B)]*3,indexing='ij'),-1)*h
    for i,j,k3 in np.ndindex(*nb):
        q=np.s_[i*B:i*B+B,j*B:j*B+B,k3*B:k3*B+B]; vol[q]=f((LO+np.array([i,j,k3])*B*h+one).astype(np.float32)) if abs(dm[i,j,k3])<B*h*1.7 else dm[i,j,k3]
    V,F,_,_=marching_cubes(vol,0,spacing=(h,h,h),allow_degenerate=False); V=V.astype(np.float32)+LO
    V,F=fast_simplification.simplify(V.astype(np.float32),F.astype(np.int32),target_count=keep)
    e=.0016; at=lambda q:np.concatenate([f(q[i:i+20000]) for i in range(0,len(q),20000)])
    n=np.stack([at(V+e*np.eye(3,dtype=np.float32)[i])-at(V-e*np.eye(3,dtype=np.float32)[i]) for i in range(3)],-1); n/=np.maximum(np.linalg.norm(n,axis=1),1e-6)[:,None]
    # Light in the hollows: how fast the stone falls away in front of each point. Standing out: how much of it lies behind.
    ao=np.ones(len(V))
    for d,w in ((.006,.30),(.014,.34),(.030,.36),(.060,.30)): ao*=1-w*np.clip(1-at(V+n*d)/d,0,1)
    out=np.clip(-at(V-n*.012)/.012,0,1); out=np.clip((.92-out)*2.2,0,1)
    if ((a:=V[F[:,0]]),(np.cross(V[F[:,1]]-a,V[F[:,2]]-a)*n[F[:,0]]).sum())[1]<0: F=F[:,::-1]
    p=np.round((V-L(-.3,-.32,-.1))*4e4).clip(0,65535).astype('<u2'); c=np.round(np.stack([ao,out,0*ao],1)*255).clip(0,255).astype(np.uint8)
    open(f'{OUT}/{name}.bin','wb').write(np.uint32([len(V),len(F)]).tobytes()+p.tobytes()+c.tobytes()+F.astype('<u4').tobytes()); print(name,len(V),len(F),os.path.getsize(f'{OUT}/{name}.bin')//1024,'KB',ao.min(),ao.mean(),flush=True)
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(2) as pool: list(pool.map(make,('a','b'),(0,1),(15000,15000)))
