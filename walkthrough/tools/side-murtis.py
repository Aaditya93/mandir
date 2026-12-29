# One-off: sculpts the two side murtis of the main mandir. Both are modelled here from round shapes, not made from pictures; the client's photographs only showed which murtis are wanted.
#  parshva  left:  a white Parshvanath under a hood of nine serpents, an attendant on either side and a throne with animals
#  shyam    right: a black Jina with a gold crown and gold ornaments, before a carved black arch on a throne with elephants and lions
# Writes ../assets/side-murtis/NAME.bin: Uint32 points, Uint32 triangles, points as 3 x Uint16 in units of 1/40000 m from (-.5,-.01,-.1), colours as 3 x Uint8 (sRGB, with the soft shade of the hollows), triangles as 3 x Uint32.
# u runs to the visitor's right, y up from the gadi, v out of the wall; metres. Run: uv run --with numpy --with scikit-image --with fast-simplification tools/side-murtis.py parshva|shyam [preview.png]
import numpy as np, os, sys
from skimage.measure import marching_cubes
import fast_simplification
from concurrent.futures import ThreadPoolExecutor
OUT=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','side-murtis')); NAME=sys.argv[1]
WHITE,GOLD,RED,PINK,DARK,SAFFRON,CREAM,GREY,FIELD,FOOT,BLACK,ROSE=[np.float32(c) for c in [(246,243,236),(214,160,56),(196,38,46),(238,172,172),(30,26,28),(240,160,40),(240,232,218),(112,106,104),(236,208,170),(120,96,62),(46,45,50),(222,60,96)]]
L=lambda *p:np.float32(p)
def ell(P,c,r): q=(P-L(*c))/L(*r); n=np.sqrt((q*q).sum(-1)); g=np.sqrt(((q/L(*r))**2).sum(-1)); return n*(n-1)/np.maximum(g,1e-6)
def cap(P,a,b,r,R=None):
    a,b=L(*a),L(*b); d=b-a; t=np.clip(((P-a)@d)/(d@d),0,1); return np.sqrt(((P-a-t[...,None]*d)**2).sum(-1))-(r+((r if R is None else R)-r)*t)
def box(P,c,h,r=.004): q=np.abs(P-L(*c))-L(*h)+r; return np.sqrt((np.maximum(q,0)**2).sum(-1))+np.minimum(q.max(-1),0)-r
def torus(P,c,R,r,flat=1,tilt=0):
    q=P-L(*c); y=q[...,1]+tilt*q[...,2]; return np.sqrt((np.sqrt(q[...,0]**2+(q[...,2]/flat)**2)-R)**2+y**2)-r
def join(k,*d):
    m=d[0]
    for e in d[1:]: h=np.clip(.5+.5*(e-m)/k,0,1); m=e+(m-e)*h-k*h*(1-h)
    return m
both=lambda f:[f(-1),f(1)]
def face(P,c,k,smile=0):
    # A head with chin, cheeks, nose and brow. c is its middle, k its size against the large one.
    q=(P-L(*c))/k
    d=join(.02,ell(q,(0,.008,0),(.064,.074,.066)),ell(q,(0,-.042,.018),(.040,.034,.040)))
    d=join(.008,d,ell(q,(0,-.010,.066),(.0085,.021,.011)),ell(q,(0,-.024,.071),(.0115,.0075,.009)))
    d=join(.008,d,*both(lambda s:ell(q,(s*.027,.013,.053),(.020,.0095,.010))),ell(q,(0,-.041,.058),(.017,.0055,.0065)))
    return join(.006,d,*both(lambda s:ell(q,(s*.066,-.006,-.006),(.009,.030,.015))))*k
def paint(P,c,k,col,dark=False):
    # Calm eyes under a heavy lid, brows, lips and the mark on the forehead.
    q=(P-L(*c))/k; x,y,z=np.moveaxis(q,-1,0); f=z>.025; line=GOLD*.5 if dark else DARK
    for s in (-1,1):
        X=(x-s*.0275)*s; Y=y-.010-.07*X; w=np.sqrt(np.maximum(0,1-(X/.0205)**2)); up=.0062*w; low=-.0058*w; eye=f&(Y<up)&(Y>low)
        col[f&(Y<up+.0026)&(Y>low-.0008)&(np.abs(X)<.0225)]=line; col[eye]=(252,250,246); r=np.hypot(X+.001,Y-.0016); col[eye&(r<.0068)]=(74,46,32); col[eye&(r<.0036)]=(12,10,12)
        b=.0275+.0050*np.cos((X+.001)*75); col[f&(np.abs(y-b-.02*X)<.0016)&(np.abs(X)<.021)]=(150,40,40) if dark else (74,52,46)
    w=.0160; m=np.abs(x)<w; up=.0050*np.sqrt(np.maximum(0,1-(x/w)**2)); base=-.0415+13*x*x; col[f&m&(np.abs(y-base)<up)]=(206,60,70) if dark else (212,92,98); col[f&m&(np.abs(y-base)<.0008)]=(120,26,34)
    if not dark: col[f&(np.abs(x)<.0021)&(y>.033)&(y<.047)]=RED
    return col
ring=lambda P,d,y0,y1,grow:np.maximum(d-grow,np.maximum(y0-P[...,1],P[...,1]-y1))
plain=lambda *shapes:lambda P:np.minimum.reduce([f(P) for f in shapes])
H=(0,.700,.215)
headOf=lambda P:join(.012,face(P,H,1),cap(P,(0,.60,.202),(0,.655,.206),.035))
def torso(P): return join(.03,ell(P,(0,.425,.195),(.094,.125,.066)),ell(P,(0,.515,.198),(.114,.078,.066)),cap(P,(-.104,.560,.190),(.104,.560,.190),.038),cap(P,(0,.57,.2),(0,.625,.203),.035))
def limbs(P):
    d=torso(P)
    for s in (-1,1): d=join(.014,d,join(.012,cap(P,(s*.136,.550,.192),(s*.166,.412,.212),.034,.029),cap(P,(s*.166,.412,.212),(s*.050,.345,.312),.029,.020)))
    return join(.018,d,*both(lambda s:join(.02,cap(P,(s*.06,.325,.225),(s*.172,.316,.285),.050,.042),cap(P,(s*.172,.312,.290),(-s*.02,.302,.338),.039,.029))))
def palms(P): return join(.005,ell(P,(-.026,.338,.336),(.046,.012,.025)),ell(P,(.026,.351,.332),(.046,.012,.025)),*both(lambda s:join(.004,ell(P,(s*.098,.350,.318),(.046,.013,.022)),*[cap(P,(s*(.128+i*.004),.351,.306+i*.008),(s*(.143+i*.002),.350,.304+i*.008),.0052) for i in range(4)])))
def limbRing(P,at,w,grow): 
    return np.minimum.reduce(both(lambda s:np.maximum(cap(P,(s*.136,.550,.192),(s*.166,.412,.212),.034+grow,.029+grow),np.abs(P[...,1]-at)-w)))
AX=.322; THIN=.42 # the share of triangles kept, on top of each part's own; faces keep all
def figure(tag,s,ax=AX,z0=.225,y0=0,size=1):
    # A standing attendant, .80 m high at size 1, as one shape per colour. s mirrors it.
    def f(P):
        Q=(P-L(s*ax,y0,z0))*L(s,1,1)/size; y=Q[...,1]; fold=.0011*np.sin(y*330+24*np.abs(Q[...,0]))*np.clip((.39-y)*12,0,1)*np.clip((y-.11)*20,0,1)
        if tag=='head': return join(.008,face(Q,(0,.655,.012),.74),cap(Q,(0,.575,.002),(0,.625,.006),.021))*size
        legs=join(.022,cap(Q,(-.024,.40,0),(-.029,.10,.004),.041,.027),cap(Q,(.026,.40,0),(.034,.10,.012),.041,.027),ell(Q,(0,.405,0),(.061,.055,.045)))+fold
        hands=join(.004,ell(Q,(.004,.452,.072),(.016,.014,.014)),ell(Q,(.002,.500,.072),(.016,.014,.014))); feet=np.minimum.reduce([ell(Q,(e*.033,.074,.036),(.020,.0135,.040)) for e in (-1,1)])
        if tag=='pink': return np.minimum(hands,feet)*size
        if tag=='whisk': return join(.012,cap(Q,(.004,.535,.074),(.010,.36,.070),.006),ell(Q,(.014,.290,.064),(.015,.080,.014)))*size
        if tag=='skin': return join(.009,join(.022,legs,ell(Q,(0,.49,0),(.050,.085,.038)),ell(Q,(0,.535,.002),(.058,.048,.041)),cap(Q,(-.048,.560,0),(.048,.560,0),.0235),cap(Q,(0,.56,0),(0,.60,.004),.020)),join(.01,cap(Q,(.066,.555,0),(.078,.455,.012),.0215,.018),cap(Q,(.078,.455,.012),(.012,.452,.066),.018,.013)),join(.01,cap(Q,(-.064,.555,0),(-.074,.462,.018),.0215,.018),cap(Q,(-.074,.462,.018),(-.004,.500,.066),.018,.013)))*size
        crown=join(.006,ring(Q,face(Q,(0,.655,.012),.74),.687,.703,.0055),ell(Q,(0,.718,.006),(.041,.024,.041)),ell(Q,(0,.746,.006),(.028,.022,.028)),ell(Q,(0,.772,.006),(.013,.022,.013)),ell(Q,(0,.722,.045),(.011,.019,.007)),*[ell(Q,(e*.024,.717,.036),(.008,.014,.007)) for e in (-1,1)])
        gold=[crown,torus(Q,(0,.577,.006),.036,.0065,.9,-.55),torus(Q,(0,.560,.010),.043,.004,.9,-.75),torus(Q,(0,.425,0),.058,.006,.74),cap(Q,(.004,.375,.075),(.008,.352,.072),.0085),ell(Q,(0,.545,.047),(.008,.010,.005))]
        gold+=[ell(Q,(e*.053,.620,.008),(.009,.012,.009)) for e in (-1,1)]+[np.maximum(cap(Q,(e*.067,.555,0),(e*.077,.457,.014),.0245,.0215),np.abs(y-.515)-.007) for e in (-1,1)]
        gold+=[np.maximum(legs-.004,np.abs(y-.190)-.005),*[torus(Q,(e*.032,.103,.008),.029,.004) for e in (-1,1)]]; return np.minimum.reduce(gold)*size
    return f
def beast(P,kind,s,x,y0,z0,k=1):
    E=(P-L(x,y0,z0))*L(s,1,1)/k
    if kind=='elephant': d=join(.008,ell(E,(0,.062,0),(.025,.019,.014)),ell(E,(-.024,.073,.003),(.013,.015,.011)),cap(E,(-.034,.068,.006),(-.036,.022,.008),.005,.0032),cap(E,(.024,.066,0),(.028,.035,0),.002),*[cap(E,(a,.052,z),(a,.004,z),.0062) for a,z in ((-.014,.004),(.015,.004),(-.004,-.002),(.022,-.002))],ell(E,(-.017,.075,.011),(.009,.012,.0035)))
    if kind=='lion': d=join(.007,ell(E,(.004,.050,0),(.024,.0135,.012)),*[cap(E,(a,.045,.002),(a-.003,.003,.005),.0052) for a in (-.013,-.004,.014,.022)],cap(E,(.025,.054,0),(.034,.076,0),.0026),cap(E,(.034,.076,0),(.028,.086,0),.0036),ell(E,(-.024,.066,.007),(.009,.010,.010)))
    if kind=='mane': d=ell(E,(-.020,.066,.001),(.016,.018,.010))
    return d*k
BAY=.0875
def heads(P,eyes=False):
    # The gold rim of the hood with nine serpent heads.
    out=[]; t=np.linspace(-TOP,TOP,163); r=[rim(a) for a in t]
    for a,b in zip(r[:-1],r[1:]): out.append(cap(P,a,b,.0070))
    d=np.minimum.reduce(out); dark=[]
    for i in range(9):
        # A small cobra: a flat spread neck with a groove on either side, a head that looks at the visitor, a snout and a bead on top.
        a=TOP*(i-4)/4.5; p=np.float32(rim(a)); n=L(np.sin(a),np.cos(a),0); side=L(np.cos(a),-np.sin(a),0); g=1.12 if i==4 else 1; Q=np.stack([(P-p)@side,(P-p)@n,P[...,2]-p[2]-.017],-1)/g; m=np.abs(Q[...,0])
        neck=ell(Q,(0,-.012,.008),(.041,.050,.013))+.0025*np.exp(-((m-.016)/.0035)**2)*(Q[...,2]>.012)
        head=join(.009,ell(Q,(0,.024,.022),(.0195,.0165,.014)),ell(Q,(0,.013,.034),(.0135,.0095,.011)))
        d=np.minimum(d,join(.010,neck,head)*g); dark+=[ell(Q,(e*.0115,.0265,.0345),(.0036,.0036,.0036))*g for e in (-1,1)]
    return np.minimum.reduce(dark) if eyes else d
TOP=2.02; A,B,CY=.335,.585,.640
def rim(a):
    # The edge of the hood swells a little at every serpent.
    k=1+.030*abs(np.cos((a/TOP*4.5)*np.pi))**.7; x,y,z=edge(a); return (x*k,CY+(y-CY)*k,z)
def edge(a): return (A*np.sin(a)*(1 if abs(a)<1.571 else 1-.10*(abs(a)-1.571)),CY+B*np.cos(a) if abs(a)<1.571 else CY+.62*B*np.cos(a),.185)
def hood():
    # Nine serpent bodies side by side, that spread from behind the head: a net of its own, fine enough for the scales.
    n,m=9*16,150; t=np.linspace(-TOP,TOP,n+1); r=np.linspace(.10,1,m+1); R=np.float32([rim(a) for a in t]); V=[];C=[]
    for i,a in enumerate(t):
        q=(a+TOP)/(2*TOP)*9; x=2*(q-np.floor(q))-1 if i<n else 1.; h=np.sqrt(max(0,1-x*x))
        P=np.stack([R[i,0]*r,CY+(R[i,1]-CY)*r,.172+.026*h*np.minimum(1,r*1.4)+.016*r**3],-1); c=np.tile(WHITE,(m+1,1))
        # Broad belly plates, each a little darker where the next one covers it, and one thin gold seam between two serpents.
        e=(r*11+.40*(1-x*x))%1; plate=np.clip((e-.45)/.55,0,1)**2*np.clip((r-.22)*8,0,1)*np.clip((.80-abs(x))*9,0,1); c=c*(1-.13*plate)[:,None]*(1-.16*np.clip((abs(x)-.55)/.4,0,1)); P[:,2]-=.0022*plate
        if abs(x)>.95: c[:]=GOLD
        V.append(P);C.append(c)
    i,j=np.mgrid[0:n,0:m]; k=(i*(m+1)+j).ravel(); F=np.r_[np.c_[k,k+1,k+m+1],np.c_[k+1,k+m+2,k+m+1]]; return np.concatenate(V),F,np.concatenate(C)
arches=lambda P:((P[...,0]+2.5*BAY)%BAY-BAY/2,np.abs(P[...,0])<2.5*BAY)
def posts(P,z=.377,y1=.205):
    q,near=arches(P); y,Z=P[...,1],P[...,2]-z; post=np.maximum(np.sqrt((np.abs(q)-BAY/2)**2+Z**2)-.005,np.maximum(y-y1,.026-y)); arch=np.maximum(np.sqrt((np.hypot(q,(y-y1)*1.05)-.0385)**2+Z**2)-.005,y1-y); return np.where(np.abs(P[...,0])<2.5*BAY+.006,np.minimum(post,arch),.1)
def petals(P): q,near=arches(P); return np.where(near,ell(np.stack([q,P[...,1],P[...,2]],-1),(0,.211,.372),(.034,.031,.015)),.1)
def oval(P,c,h,r): return box(P,c,h,r)
def discs(P,tag):
    out=[]
    for s in (-1,1):
        for y in (.41,.49,.57): out.append(ell(P,(s*.150,y,.176),(.044,.040,.022)) if tag=='w' else np.minimum(tilt(P,(s*.150,y,.196),.014,.0032),tilt(P,(s*.150,y,.185),.036,.0034)))
    return np.minimum.reduce(out)
def tilt(P,c,R,r): q=P-L(*c); return np.sqrt((np.hypot(q[...,0],q[...,1])-R)**2+q[...,2]**2)-r # a ring that faces the visitor
def stars(P):
    d=[]
    for s in (-1,1):
        for i in range(6): a=i*np.pi/3; d.append(ell(P,(s*.176+.009*np.cos(a),.322+.009*np.sin(a),.326),(.0055,.0055,.006)))
    return np.minimum.reduce(d)
# The seated figure turns on its throne towards the middle of the room, so that it looks straight at a visitor who stands there; the throne, the hood and the arch stay square to the wall.
P6=[]; TURN=np.radians(28)*(1 if NAME=='parshva' else -1); turning=True
def back(P): x,z=P[...,0],P[...,2]-.2; c,s=np.cos(TURN),np.sin(TURN); return np.stack([x*c-z*s,P[...,1],.2+x*s+z*c],-1).astype(np.float32)
def part(f,c,lo,hi,h,keep,p=None):
    if turning:
        q=[(x*np.cos(TURN)+(z-.2)*np.sin(TURN),.2-x*np.sin(TURN)+(z-.2)*np.cos(TURN)) for x in (lo[0],hi[0]) for z in (lo[2],hi[2])]; lo=(min(a for a,_ in q),lo[1],min(b for _,b in q)); hi=(max(a for a,_ in q),hi[1],max(b for _,b in q))
        P6.append((lambda P:f(back(P)),c,lo,hi,h,keep,p and (lambda P,c:p(back(P),c))))
    else: P6.append((f,c,lo,hi,h,keep,p))
BODY=((-.226,.255,.09),(.226,.64,.372)); HEAD=((-.082,.585,.12),(.082,.79,.302))
if NAME=='parshva':
    part(limbs,WHITE,*BODY,.0030,.22); part(headOf,WHITE,*HEAD,.0021,1,lambda P,c:paint(P,H,1,c))
    part(lambda P:join(.012,ell(P,(0,.778,.207),(.038,.030,.038)),ell(P,(0,.806,.204),(.018,.028,.018))),WHITE,(-.045,.74,.16),(.045,.84,.25),.0028,.3)
    part(palms,GOLD,(-.16,.31,.28),(.16,.38,.372),.0024,.4); part(lambda P:np.maximum(torso(P)-.0035,np.abs(P[...,1]-.372)-.016),SAFFRON,(-.12,.34,.11),(.12,.40,.29),.0030,.25)
    part(lambda P:np.maximum(torso(P)-.0055,np.abs(P[...,1]-.389)-.0028),RED,(-.12,.38,.11),(.12,.40,.29),.0024,.3)
    part(lambda P:np.minimum.reduce([ring(P,face(P,H,1),.735,.760,.0055),ell(P,(0,.768,.281),(.010,.015,.007)),torus(P,(0,.590,.212),.050,.0062,.95,-.55),torus(P,(0,.578,.216),.062,.0036,.95,-.62),tilt(P,(0,.528,.263),.0155,.0042),*both(lambda s:ell(P,(s*.067,.654,.212),(.0095,.012,.0095))),*both(lambda s:ell(P,(s*.038,.520,.262),(.0075,.0075,.005))),limbRing(P,.480,.012,.0045),stars(P),
        *[ell(P,(.076*np.sin(a),.760,.215+.076*np.cos(a)*.97),(.006,.009,.005)) for a in np.linspace(-1.3,1.3,11)]]),GOLD,(-.21,.31,.12),(.21,.79,.345),.0022,.4)
    part(lambda P:np.minimum.reduce([ell(P,(0,.528,.264),(.0115,.0115,.008)),*[ell(P,(.074*np.sin(a),.747,.215+.074*np.cos(a)),(.0042,.0042,.004)) for a in np.linspace(-1.2,1.2,9)]]),RED,(-.085,.51,.2),(.085,.76,.30),.0020,.5)
    turning=False
    part(lambda P:np.minimum(box(P,(0,.140,.190),(.214,.120,.182)),box(P,(0,.262,.195),(.222,.010,.203),.008)),WHITE,(-.23,.015,-.005),(.23,.278,.403),.0040,.08); part(lambda P:box(P,(0,.012,.205),(.224,.012,.199)),FOOT,(-.23,-.005,0),(.23,.03,.41),.0040,.06)
    part(lambda P:box(P,(0,.137,.373),(.213,.112,.003),.001),FIELD,(-.22,.02,.365),(.22,.255,.380),.0024,.04); part(petals,PINK,(-.23,.17,.35),(.23,.25,.392),.0024,.3); part(posts,GOLD,(-.23,.02,.366),(.23,.255,.388),.0020,.35)
    part(lambda P:np.minimum.reduce([beast(P,'elephant',s,s*BAY,.028,.383) for s in (-1,1)]+[beast(P,'lion',s,s*2*BAY,.028,.383) for s in (-1,1)]),CREAM,(-.225,.02,.364),(.225,.13,.404),.0019,.5)
    part(lambda P:np.minimum.reduce([beast(P,'mane',s,s*2*BAY,.028,.383) for s in (-1,1)]+[ell(P,(0,.126,.386),(.014,.019,.006))]),GREY,(-.225,.07,.364),(.225,.15,.404),.0019,.5)
    part(lambda P:join(.006,torus(P,(0,.040,.385),.019,.0075,.45),torus(P,(0,.053,.385),.014,.007,.5),cap(P,(.010,.058,.388),(0,.112,.389),.007,.006)),CREAM,(-.03,.028,.36),(.03,.125,.404),.0019,.5)
    part(heads,GOLD,(-.42,.34,.16),(.42,1.32,.28),.0026,.30); part(lambda P:heads(P,True),RED,(-.42,.34,.21),(.42,1.32,.28),.0020,.6)
    part(lambda P:np.minimum(box(P,(0,.33,.132),(.262,.33,.043),.012),discs(P,'w')),WHITE,(-.27,-.004,.08),(.27,.67,.205),.0040,.12); part(lambda P:discs(P,'g'),GOLD,(-.20,.36,.16),(.20,.62,.205),.0022,.4)
    for s in (-1,1):
        x=s*AX; part(figure('skin',s),WHITE,(x-.105,.08,.17),(x+.105,.60,.32),.0026,.3); part(figure('head',s),WHITE,(x-.062,.572,.17),(x+.062,.715,.302),.0018,1,lambda P,c,s=s:paint((P-L(s*AX,0,.225))*L(s,1,1),(0,.655,.012),.74,c))
        part(figure('pink',s),PINK,(x-.07,.055,.20),(x+.07,.525,.32),.0022,.4); part(figure('whisk',s),CREAM,(x-.04,.20,.26),(x+.04,.55,.32),.0024,.35); part(figure('gold',s),GOLD,(x-.105,.09,.16),(x+.105,.80,.315),.0021,.4)
        part(lambda P,x=x:box(P,(x,.036,.215),(.083,.025,.098)),WHITE,(x-.09,.008,.11),(x+.09,.065,.32),.0040,.08); part(lambda P,x=x:box(P,(x,.008,.215),(.086,.008,.101)),FOOT,(x-.09,-.004,.11),(x+.09,.02,.322),.0040,.08)
else:
    TOPS=np.float32([(-.40,.27),(-.40,.93),(-.385,.955),(-.385,1.0),(-.345,1.045),(-.30,1.055),(-.262,1.035),(-.235,1.02),(-.20,1.09),(-.14,1.165),(-.085,1.205),(-.07,1.245),(-.03,1.278),(0,1.285)]); POLY=np.r_[TOPS,(TOPS*L(-1,1))[::-1]]
    def flat(P,poly):
        x,y=P[...,0],P[...,1]; d=np.full(x.shape,9.,np.float32); inside=np.zeros(x.shape,bool)
        for a,b in zip(poly,np.roll(poly,-1,0)):
            e=b-a; wx,wy=x-a[0],y-a[1]; t=np.clip((wx*e[0]+wy*e[1])/max((e*e).sum(),1e-9),0,1); d=np.minimum(d,np.hypot(wx-t*e[0],wy-t*e[1])); inside^=((a[1]>y)!=(b[1]>y))&(x<(b[0]-a[0])*(y-a[1])/((b[1]-a[1]) or 1e-9)+a[0])
        return np.where(inside,-d,d)
    def arch(P):
        # The black arch, its face cut with bands, scrolls and beads.
        x,y,z=np.moveaxis(P,-1,0); f=flat(P,POLY); r=np.hypot(x,(y-.70)*.92); a=np.arctan2(x,y-.70); up=y>.79
        cut_=np.where(up,.0045*np.sin(r*150)*np.cos(a*16)+.0035*np.cos(a*32)*np.sin(r*75),.0035*np.sin(x*190)*np.sin(y*120)); band=.010*np.exp(-((f+.016)/.008)**2)
        d=np.maximum(f,np.maximum(.095-z,z-.152-cut_-band)); return np.maximum(d,-np.maximum(np.maximum(np.abs(x)-.205,.27-y),np.maximum(y-.79,.130-z)))*.8
    pillars=lambda P:np.minimum.reduce([join(.004,box(P,(s*u,.60,.160),(.010,.29,.012),.004),*[box(P,(s*u,y,.162),(.015,.008,.016),.003) for y in (.34,.47,.60,.73,.86)]) for s in (-1,1) for u in (.236,.384)])
    ledges=lambda P:np.minimum.reduce([box(P,(s*.31,y,.166),(.086,h,.020),.003) for s in (-1,1) for y,h in ((.905,.010),(.80,.007),(.315,.02))])
    small=lambda P:np.minimum.reduce([join(.005,ell((P-L(s*.31,0,0)),(0,.822,.170),(.036,.010,.016)),ell(P-L(s*.31,0,0),(0,.846,.166),(.016,.022,.011)),ell(P-L(s*.31,0,0),(0,.878,.168),(.0105,.0125,.010)),*[cap(P-L(s*.31,0,0),(e*.016,.857,.166),(e*.008,.828,.180),.0055) for e in (-1,1)]) for s in (-1,1)])
    turning=False
    part(arch,BLACK,(-.41,.26,.09),(.41,1.30,.175),.0030,.30); part(lambda P:np.minimum.reduce([pillars(P),ledges(P),small(P)]),BLACK,(-.41,.29,.13),(.41,.92,.20),.0024,.35); part(lambda P:box(P,(0,.53,.132),(.204,.26,.009),.002),WHITE,(-.21,.26,.115),(.21,.80,.146),.0060,1)
    turning=True
    part(limbs,BLACK,*BODY,.0030,.30); part(headOf,BLACK,*HEAD,.0021,1,lambda P,c:paint(P,H,1,c,True))
    part(palms,BLACK,(-.16,.31,.28),(.16,.38,.372),.0024,.4); part(lambda P:np.minimum.reduce(both(lambda s:box(P,(s*.102,.366,.318),(.040,.0065,.017),.005))+both(lambda s:np.maximum(ell(P,(s*.176,.322,.292),(.040,.037,.040)),.030-(P[...,2]-.292)))),GOLD,(-.225,.28,.29),(.225,.38,.345),.0022,.4)
    part(lambda P:np.minimum.reduce([ell(P,(s*(.084+i*.018),.379,.318+.004*(i%2)),(.0095,.0085,.0095)) for s in (-1,1) for i in range(3)]+[ell(P,(-.022+i*.014,.368,.338),(.0085,.0075,.0085)) for i in range(3)]),ROSE,(-.14,.35,.30),(.14,.395,.355),.0020,.5)
    def crown(P):
        x,y,z=np.moveaxis(P-L(0,0,.212),-1,0); a=np.arctan2(x,z); r=np.hypot(x,z); R=.0745+.24*np.maximum(0,y-.735)*.75; top=.812+.020*np.abs(np.cos(a*7))+.028*np.maximum(0,np.cos(a)); lace=.0022*np.sin(a*28)*np.sin((y-.735)*210)
        shell=np.maximum(np.abs(r-R-lace)-.0045,np.maximum(.733-y,y-top))*.75; beads=[ell(P,(R_*np.sin(t),yy,.212+R_*np.cos(t)),(.0058,)*3) for yy,R_ in ((.737,.079),(.768,.085)) for t in np.linspace(-1.5,1.5,17)]
        tips=[ell(P,(.093*np.sin(t),.836+.024*np.cos(t),.212+.093*np.cos(t)),(.0065,.0095,.0055)) for t in np.linspace(-1.35,1.35,7)]; lotus=[ell(P,(.021*np.sin(t),.838+.026*np.cos(t),.302),(.0085,.0125,.006)) for t in np.linspace(-1.75,1.75,7)]
        return np.minimum.reduce([shell,*beads,*tips,*lotus,ell(P,(0,.838,.306),(.012,.014,.007))])
    part(crown,GOLD,(-.112,.725,.12),(.112,.915,.318),.0020,.45); part(lambda P:ell(P,(0,.775,.21),(.074,.055,.072)),BLACK,(-.08,.73,.13),(.08,.835,.29),.0040,.2)
    part(lambda P:np.minimum.reduce([box(P,(s*.083,.665,.218),(.013,.066,.010),.008)-.0014*np.sin(P[...,1]*300)*np.cos(P[...,0]*420) for s in (-1,1)]),GOLD,(-.10,.59,.20),(.10,.74,.236),.0020,.45)
    part(lambda P:np.minimum.reduce([ell(P,(0,.598,.246),(.012,.011,.008)),ell(P,(0,.506,.266),(.010,.014,.006)),ell(P,(0,.418,.262),(.013,.013,.006)),ell(P,(0,.733,.284),(.006,.009,.004)),*both(lambda s:ell(P,(s*.122,.578,.217),(.012,.010,.012)))]),GOLD,(-.14,.40,.19),(.14,.745,.295),.0020,.5)
    turning=False
    part(lambda P:box(P,(0,.257,.205),(.232,.019,.180),.006),BLACK,(-.24,.232,.02),(.24,.28,.39),.0030,.10); part(lambda P:ell(P,(0,.257,.385),(.032,.013,.006)),GREY,(-.04,.24,.375),(.04,.275,.395),.0020,.5)
    rows=((.010,.010,.412,.403),(.030,.010,.402,.392),(.222,.008,.402,.392),(.236,.007,.412,.402)); part(lambda P:np.minimum.reduce([box(P,(0,.12,.185),(.394,.115,.180),.003)]+[box(P,(0,y,z/2),(w,h,z/2),.003) for y,h,w,z in rows]),BLACK,(-.42,-.004,-.004),(.42,.248,.406),.0040,.12)
    part(lambda P:np.minimum.reduce([join(.004,box(P,(s*u,.125,.368),(.009,.085,.012),.004),*[box(P,(s*u,y,.370),(.015,.007,.015),.003) for y in (.05,.125,.20)]) for s in (-1,1) for u in (.062,.236,.384)]+[beast(P,'elephant',-s,s*.112,.042,.376,1.62) for s in (-1,1)]+[beast(P,'lion',s,s*.196,.042,.376,1.15) for s in (-1,1)]+[beast(P,'mane',s,s*.196,.042,.376,1.15) for s in (-1,1)]+[ell(P,(.05*i,.018,.402),(.012,.013,.006)) for i in range(-7,8)]),BLACK,(-.41,.0,.345),(.41,.215,.412),.0022,.40)
    mini=[(0,.045,.374,.20),(-.31,.045,.374,.20),(.31,.045,.374,.20)]; guards=[(-.31,.335,.168,.55),(.31,.335,.168,.55)]
    for i,(x,y,z,k) in enumerate(mini+guards):
        s=-1 if x<0 else 1; box_=lambda a,b:((x-.115*k,y+a*k,z-.06*k),(x+.115*k,y+b*k,z+.105*k)); h=.0026*max(k/.55,.75)
        for tag,col,keep in (('skin',BLACK,.4),('head',BLACK,.5),('pink',BLACK,.4),('gold',GOLD,.5)): part(figure(tag,s,abs(x),z,y,k),col,*box_(.04,.81),h,keep)
        part(lambda P,x=x,y=y,z=z,k=k:ell(P,(x,y+.735*k,z+.012*k),(.044*k,.030*k,.046*k)),RED,(x-.05*k,y+.70*k,z-.04*k),(x+.05*k,y+.775*k,z+.065*k),h,.6)
V,F,C=[],[],[]; n0=0
def nearest(P): return np.minimum.reduce([f(P) for f,c,lo,hi,h,keep,p in P6 if len(P6)<60])
def normals(v,f):
    e=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); n=np.stack([np.bincount(f.ravel(),np.repeat(e[:,i],3),len(v)) for i in range(3)],1); return (n/np.maximum(np.linalg.norm(n,axis=1),1e-12)[:,None]).astype(np.float32)
def add(v,f,c,own=None):
    global n0
    if not len(f): return
    n=normals(v,f); keep=(n[:,2]>-.35)
    if own is not None:
        # What lies inside another part is never seen.
        near=np.full(len(v),9.,np.float32)
        for g,_,lo,hi,*_ in P6:
            if g is own: continue
            m=((v>L(*lo)-.002)&(v<L(*hi)+.002)).all(1)
            if m.any(): near[m]=np.minimum(near[m],g(v[m]))
        keep&=near>-.005
    f=f[keep[f].any(1)]
    if not len(f): return
    use=np.unique(f); to=np.full(len(v),-1); to[use]=np.arange(len(use)); v,n,c,f=v[use],n[use],c[use],to[f]
    # Soft shade: how near other stone is along the way out, and light from above and in front. Dark stone and gold also get the glint of the lamps.
    o=np.zeros(len(v),np.float32)
    for d,w in ((.008,18),(.02,9),(.045,4.5),(.09,1.8)):
        p=(v+n*d).astype(np.float32); near=np.full(len(v),9.,np.float32)
        for g,_,lo,hi,*_ in P6:
            m=((p>L(*lo)-.004)&(p<L(*hi)+.004)).all(1)
            if m.any(): near[m]=np.minimum(near[m],g(p[m]))
        o+=w*np.maximum(0,d-near)
    ao=np.clip(1-o,.30,1); lit=np.clip(.66+.34*(n@L(.15,.62,.77)),.4,1); k=(lit*(.35+.65*ao))**.72; s=np.clip(n@(L(.10,.52,.85)/1.0),0,1); b=c.mean(1); gold=np.abs(c-GOLD).sum(-1)<1
    c=c*k[:,None]; c[gold]*=(.80+.40*np.clip(n[gold,1]*.7+n[gold,2]*.5,0,1))[:,None]; c+=((b<60)*(70*s**14+22*np.clip(n[:,1],0,1)**2)+gold*60*s**18)[:,None]*(ao**1.5)[:,None]*L(1,.97,.93)
    V.append(v);F.append(f+n0);C.append(np.clip(c,0,255)); n0+=len(v)
def mesh(one):
    f,col,lo,hi,h,keep,p=one; ax=[np.arange(a,b+h,h,dtype=np.float32) for a,b in zip(lo,hi)]; D=np.empty([len(a) for a in ax],np.float32)
    for i in range(0,len(ax[0]),24): D[i:i+24]=f(np.stack(np.meshgrid(ax[0][i:i+24],ax[1],ax[2],indexing='ij'),-1))
    if D.min()>0: print('empty',lo,hi); return
    v,t,_,_=marching_cubes(np.pad(D,1,constant_values=.02),0); v=((v-1)*h+L(*lo)).astype(np.float32); a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]]
    if (np.cross(b-a,c-a)*a).sum()<0: t=t[:,::-1]
    return fast_simplification.simplify(v,t.astype(np.int32),1-keep*THIN) if keep<1 else (v,t)
with ThreadPoolExecutor(4) as pool: meshes=list(pool.map(mesh,P6))
for (f,col,_,_,_,_,p),m in zip(P6,meshes):
    if m: v,t=m; c=np.tile(col,(len(v),1)); add(v,t,p(v,c) if p else c,f)
if NAME=='parshva':
    v,t,c=hood(); v=v.astype(np.float32); t=t[:,::-1] if normals(v,t)[:,2].mean()<0 else t; add(v,t,c)
V,F,C=np.concatenate(V),np.concatenate(F),np.concatenate(C); os.makedirs(OUT,exist_ok=True)
with open(OUT+f'/{NAME}.bin','wb') as o: o.write(np.uint32([len(V),len(F)]).tobytes()+np.round((V+L(.5,.01,.1))*40000).clip(0,65535).astype('<u2').tobytes()+C.round().astype('u1').tobytes()+(b'\0'*(-(len(V)*9)%4))+F.astype('<u4').tobytes())
print('all',len(V),len(F),V.min(0),V.max(0),os.path.getsize(OUT+f'/{NAME}.bin'))
if len(sys.argv)>2:
    from skimage.io import imsave
    def view(turn,s=700):
        co,si=np.cos(turn),np.sin(turn); p=np.c_[V[:,0]*co-(V[:,2]-.2)*si,V[:,1],V[:,0]*si+(V[:,2]-.2)*co]; im=np.full((int(1.36*s),int(1.0*s),3),70,np.uint8); W=np.random.default_rng(1)
        a,b,d=[p[F[:,i]] for i in range(3)]; ca,cb,cd=[C[F[:,i]] for i in range(3)]; face_=np.cross(b-a,d-a)[:,2]>0; pts=[];cs=[]
        for w in ((1,0,0),(0,1,0),(0,0,1),(.33,.33,.34),(.5,.5,0),(0,.5,.5),(.5,0,.5)): pts.append((a*w[0]+b*w[1]+d*w[2])[face_]);cs.append((ca*w[0]+cb*w[1]+cd*w[2])[face_])
        q,cc=np.concatenate(pts),np.concatenate(cs); o=np.argsort(q[:,2]); q,cc=q[o],cc[o]; X=((q[:,0]+.5)*s).astype(int).clip(0,im.shape[1]-2); Y=((1.33-q[:,1])*s).astype(int).clip(0,im.shape[0]-2)
        for dx in (0,1):
            for dy in (0,1): im[Y+dy,X+dx]=cc
        return im
    imsave(sys.argv[2],np.hstack([view(0),view(.6)]))
