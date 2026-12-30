// ---- Main temple, after the client's reference picture: all white marble, a tall ribbed spire over the sanctum,
// a stepped roof of bells over the hall, an arched porch, pink stone doors and a pierced rail.
// World metres, drawn from the deck up. x runs from the sanctum (west) to the porch (east).
const {loftG,spireG:spireT,spireS,amalakaG}=temple.materials,FLOOR=.66
// The picture's spire stays full for most of its height and draws in near the crown.
const [spireG,spireL]=[spireT,spireS].map(spireT=>{const g=new T.BufferGeometry().copy(spireT),p=g.attributes.position;g.type=spireT.type;g.metres=spireT.metres;for(let i=0;i<p.count;i++){const t=Math.min(1,Math.max(0,p.getY(i))),k=(1-.64*Math.pow(t,2.2))/(1-.70*Math.pow(t,1.75));p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();return g})
// Beads are small, so they use a light sphere.
const pearl=new T.SphereGeometry(1,10,7)
const white=(name,o={})=>{const m=surface(0xe8e5de);reliefs.push([m,name,o]);return m}
const mar=white(),vineM=white('vela',{aspect:4,tile:.9,turns:2,rows:2}),eleM=white('gaja',{aspect:4,tile:1.2}),figM=white('jangha',{aspect:1.3333,tile:2}),danceM=white('nara',{aspect:4,tile:1.1}),laceM=white('jala',{aspect:1,tile:.62,world:1}),screenM=white('jala',{aspect:1,tile:.9,world:1}),rosetteM=white('padma',{aspect:1,tile:1})
// The floor of the courtyard and the roofs, used on the ship as well.
const courtP=temple.materials.terraceP
const doorM=surface(0xd19a7a);reliefs.push([doorM,'padma',{aspect:1,tile:1}])
const kalashG=lathe([[0,0],[.34,0],[.38,.06],[.2,.13],[.16,.2],[.33,.34],[.36,.47],[.24,.64],[.12,.72],[.17,.79],[.07,.88],[.012,1.3]],24)
const bellG=lathe([[1,0],[1.03,.1],[.97,.22],[.84,.5],[.58,.82],[.3,.97],[.2,1.02],[.3,1.12],[.24,1.22],[.09,1.32],[0,1.42]],12)
const blockM=(x0,x1,y0,y1,z0,z1,m=mar)=>box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,m)
// Under every murti lies a carved marble slab, at the client's request: a foot, a band of vines, a gilt line, a row of lotus petals and a plain top. u0 to u1 is its width, y its underside, h its height,
// v0 to v1 its depth from the back to the front. With `east` it faces +x and its width runs along z; otherwise it faces +z.
// With `back` it faces -z instead, and v runs from its wall towards -z.
// With `bold` it is the gadi, the seat of a murti, which the client wants to see from the hall, first for the three murtis upstairs and then for all: brighter marble, a gilt band of vines and a wider top.
const platM=white(),platVineM=white('vela',{aspect:4,tile:.9});platM.color.set(0xffffff);platM.userData.finish={color:new T.Color(1,1,1)};platVineM.userData.paint='diffuseColor.rgb=vec3(.74,.43,.13);gild=.7;'
const murtiSlab=(u0,u1,y,h,v0,v1,east,bold,back)=>{
 const b=(e,p,q,m)=>east?blockM(v0,v1+e,y+p*h,y+q*h,u0-e,u1+e,m):back?blockM(u0-e,u1+e,y+p*h,y+q*h,-v1-e,-v0,m):blockM(u0-e,u1+e,y+p*h,y+q*h,v0,v1+e,m)
 if(bold){b(.02,0,.22,platM);b(-.03,.22,.6,platVineM);b(-.015,.6,.63,brass);b(-.035,.63,.8,platM);b(.03,.8,1,platM)}
 else{b(0,0,.2,mar);b(-.03,.2,.62,vineM);b(-.018,.62,.67,brass);b(-.035,.67,.86,mar);b(0,.86,1,mar)}
 const petal=(u,v,side)=>{const w=.047,d=.03,r=.125*h;instance(pearl,bold?platM:mar,east?v:u,y+(bold?.715:.765)*h,east?u:back?-v:v,side===east?w:d,r,side===east?d:w)}
 const row=(a,z,f)=>{const n=Math.max(1,Math.round((z-a)/.09));for(let i=0;i<n;i++)f(a+(i+.5)*(z-a)/n)}
 row(u0+.03,u1-.03,u=>petal(u,v1-.022,false));for(const u of [u0+.022,u1-.022])row(v0,v1-.03,v=>petal(u,v,true))
}
// The front of an altar after the client's photograph: a plain white marble block with a low plinth, a strip along the top, flat slabs with open joints between them, and a top that stands out over a moulding.
// u0 to u1 is its width, y0 to y1 its height, v its face and n the number of slabs. It stands before a body that is already there, and `east` and `back` are as in murtiSlab. At an end with `e0` or `e1` = 1 the mouldings run on by as much as they stand out, to meet those of a front round the corner.
const altarFront=(u0,u1,y0,y1,v,n,east,back,e0=0,e1=0)=>{
 const b=(p,q,r,t,d,m=platM)=>{if(p===u0)p-=e0*d;if(q===u1)q+=e1*d;return east?blockM(v-.04,v+d,r,t,p,q,m):back?blockM(p,q,r,t,-v-d,.04-v,m):blockM(p,q,r,t,v-.04,v+d,m)},h=y1-y0,foot=y0+.16*h,strip=y1-.24*h,J=.008
 b(u0,u1,y0,y1,0);b(u0,u1,y0,foot-J,.03);b(u0,u1,strip,y1-.12*h,.018);b(u0,u1,y1-.12*h,y1-.05*h,.04);b(u0,u1,y1-.05*h,y1,.065);b(u0,u1,y1-.225*h,y1-.135*h,.034,vineM)
 for(let i=0;i<n;i++)b(i?u0+(u1-u0)*i/n+J/2:u0,i<n-1?u0+(u1-u0)*(i+1)/n-J/2:u1,foot,strip-J,.018)
}
// The client had 1 ft (.3048 m) taken off the length and the width of the mandir. Every number in this file is the first size, 24.14 x 9.44 m over
// the platform; SLIM brings it to 23.835 x 9.135 m about its own middle. Heights stay. slimX and slimZ give the finished place of a point, on the ship where it stands now (SHIP in carve.mjs).
const AMID=20.13,SLIM={x:1-.3048/24.14,z:1-.3048/9.44},slimX=x=>AMID+SHIP+(x-AMID)*SLIM.x,slimZ=z=>z*SLIM.z
const squeeze0=squeeze=new T.Matrix4().makeScale(SLIM.x,1,SLIM.z).setPosition(AMID*(1-SLIM.x)+SHIP,0,0)
// Obstacles are kept in the temple's own units. While the mandir is drawn they follow its finished size; afterwards they are plain metres.
const keepOut=(x0,z0,x1,z1)=>{if(squeeze)[x0,z0,x1,z1]=[slimX(x0),slimZ(z0),slimX(x1),slimZ(z1)];temple.solid.push([(34-x1)/.59,9.144-z1/.59,(34-x0)/.59,9.144-z0/.59])}
// The platform ends where the walls do: z half as wide as the hall from xs on, zs beside the sanctum.
// It stays flush with the foot of the walls, so no strip of floor shows outside them.
// The sanctum holds three murtis side by side, and three doors in the wall before it, one before each murti, at the client's request. TRIO holds them: z of the side ones, half the width of the middle and
// the side doors, their heights over the floor, and half the width of the room inside (its walls were thicker before; outside nothing changed).
// One pillar stands between the middle door and each side door, at the client's request (`one`: its width). z follows from it: the three doors stand as close as that pillar and the bands of vines allow.
// The client wants to see all three murtis from the hall. The lines of sight spread behind the doors, so the side murtis stand further out than their doors (`murti`: their z), and the wall with the doors is .45 m thick up to `wall`, not .85 m.
// `fore` is how far the wall behind all three murtis stands before the end of the room. The client then had them moved back as far as they go, so that no space is lost behind them: it was 2.2. The recess of the main one
// takes up .84. All three now show whole from the front door of the hall, and no longer from its middle.
const TRIO={z:1.95,mid:.88,side:.56,midH:2.69,sideH:2.3,room:3,one:.22,murti:2.46,fore:.87,wall:14.2}
// GATE_STEPS: the steps before the gate in the middle of each long side, at the client's request, like those of the porch: their middle and half their free width. With their side walls they are as wide as the carved frame of the gate.
const GATE_STEPS={x:19.7,half:1.05},P={x0:8.06,xs:13.8,x1:32.2,z:4.72,zs:3.62},step=(d)=>FLOOR*(3-Math.floor(d/.35))/4
temple.height=(u,v)=>{
 const X=34-u*.59,Z=Math.abs(.59*(9.144-v))
 const x=AMID+(X-SHIP-AMID)/SLIM.x,z=Z/SLIM.z,h=(x>=P.x0&&x<=P.x1&&z<=(x<P.xs?P.zs:P.z)?FLOOR:x>P.x1&&x<P.x1+1.05&&z<3?step(x-P.x1):z>P.z&&z<P.z+1.05&&Math.abs(x-GATE_STEPS.x)<GATE_STEPS.half?step(z-P.z):0)
 return h/.73
}
// A carved wall of niches (gokhla) for the murtis of both mandirs, at the client's request for a setting like that of a Jain mandir: every murti stands in an opening of its own under a cusped arch, before a maroon back, between carved piers, and one cornice runs over all.
// (ox, oz) is the foot of the wall at u = 0 and a the way it faces: u runs along the wall, v out of it. y0 is the marble the wall stands on, spring where the arches begin, rise their height, top the underside of the cornice and d how far the wall stands out.
// bays holds the middle and half the width of every opening, from left to right between from and to. c0 and c1 are the ends of the cornice.
const cuspPlates=new Map(),gokhla=(ox,oz,a,{y0,spring,rise=.26,top,d,back=.1,bays,from,to,c0=from,c1=to,bare})=>{
 const co=Math.cos(a),si=Math.sin(a),put=(g,m,u,y,v,...k)=>instance(g,m,ox+u*co+v*si,y,oz-u*si+v*co,...k,a),at=(u0,u1,y,Y,v0,v1,m=mar)=>put(cube,m,(u0+u1)/2,(y+Y)/2,(v0+v1)/2,u1-u0,Y-y,v1-v0)
 for(const [c,w] of bays){
  const key=[w,rise,top-spring].map(v=>v.toFixed(3)).join()
  if(!cuspPlates.has(key)){
   // Seven cusps on a pointed line.
   const n=7,H=top-spring,p=i=>{const t=pi*i/n;return [-w*Math.cos(t),(rise-.07)*Math.sin(t)+.07*Math.max(0,1-Math.abs(Math.cos(t))*3)]},l=[[-w,0]],q=new T.Shape()
   for(let i=0;i<n;i++){const [x0,z0]=p(i),[x1,z1]=p(i+1),L=Math.hypot(x1-x0,z1-z0);for(let j=1;j<=8;j++){const t=j/8,h=.2*L*Math.sin(pi*t);l.push([x0+(x1-x0)*t-(z1-z0)/L*h,z0+(z1-z0)*t+(x1-x0)/L*h])}}
   for(const e of l){e[0]=Math.max(-w,Math.min(w,e[0]));e[1]=Math.min(e[1],H-.03)}
   q.moveTo(-w,H);for(const e of l)q.lineTo(...e);q.lineTo(w,H);q.closePath()
   cuspPlates.set(key,[new T.ExtrudeGeometry(q,{depth:.1,bevelEnabled:false}),new T.TubeGeometry(new T.CatmullRomCurve3(l.map(([x,y])=>new T.Vector3(x,y,0)),false,'catmullrom',.1),112,.011,5)])
  }
  const [plate,edge]=cuspPlates.get(key);plate.userData.part='gokhla';put(plate,mar,c,spring,d-.1,1,1,1);put(edge,giltM,c,spring,d+.002,1,1,1)
  at(c-w,c+w,y0,top,.02,back,altarM)
  for(const e of [-1,1])at(c+e*w-.006,c+e*w+.006,y0+.16,spring,d-.004,d+.008,giltM)
 }
 const ends=[from,...bays.flatMap(([c,w])=>[c-w,c+w]),to]
 for(let i=0;i<ends.length;i+=2){
  const p=ends[i],q=ends[i+1],w=q-p,m=(p+q)/2,foot=y0+.16,head=spring-.12;if(w<.02)continue
  if(i===bare){at(p,q,y0,top,0,d);continue} // Behind the one pillar of a corner (lower.js).
  at(p,q,y0,top,0,d);at(p-.012,q+.012,y0,foot,0,d+.035);at(p-.012,q+.012,head,spring,0,d+.035);at(p-.004,q+.004,head-.045,head-.02,0,d+.02,giltM)
  if(w>.18){at(m-w*.27,m+w*.27,foot+.1,head-.12,d-.01,d+.016,vineM);for(const e of [-1,1])at(m+e*w*.36-.006,m+e*w*.36+.006,foot+.06,head-.08,d-.004,d+.008,giltM);at(m-w*.27,m+w*.27,spring+.05,top-.05,d-.01,d+.014,rosetteM)}
  else if(w>.08)put(colonG,mar,m,foot,d+.01,.5,(head-foot)/1.8,.5)
 }
 at(c0,c1,top,top+.05,0,d+.05);at(c0,c1,top+.05,top+.19,0,d+.02,vineM);at(c0,c1,top+.19,top+.25,0,d+.09);at(c0,c1,top+.018,top+.032,d+.04,d+.056,giltM);at(c0,c1,top+.213,top+.227,d+.08,d+.096,giltM)
}
// Lamps of both mandirs, at the client's request for brighter interiors: polished brass and a bowl of lit glass, so that they read as lamps from below too.
const giltM=surface(0xd9a35e),altarM=surface(0x7a2320),archM=surface(0xd9a35e),coveM=new T.MeshBasicMaterial({color:0xffd9a0}),glassM=new T.MeshBasicMaterial({vertexColors:true});glassM.color.multiplyScalar(2.6);reliefs.push([giltM],[archM])
// White carved scrolls for the friezes indoors, and white marble inlaid with small maroon and indigo stones.
const scrollM=white('vela',{aspect:4,tile:1.15}),inlayM=white()
// Two gilt lines and an inlaid band along a wall, and a thin gilt line round a carved panel. `at` is (u, y, v, w, h, d, material): u along the wall, v out of it.
const gildWall=(at,u,l,lift=0)=>{for(const [y,h,d] of [[.675,.022,.115],[1.043,.018,.13],[3.735+lift,.022,.12],[4.052+lift,.018,.125]])at(u,y,d/2,l,h,d,giltM);at(u,1.165,.055,l,.09,.11,inlayM)},gildPanel=(at,u,y,v,w,h)=>{for(const s of [-1,1]){at(u+s*w/2,y,v,.014,h,.014,giltM);at(u,y+s*h/2,v,w,.014,.014,giltM)}}
const LOWER={} // Where the domes of the mandir inside the hull are, for the paint in festival.js.
const lampRim=lathe([[.93,-.02],[1.0,-.05],[1.06,0],[1.06,.10],[1.0,.16],[.93,.12],[.93,-.02]],32),frosted=g=>{ // Frosted glass: brightest where the light stands behind it, warmer towards the rim, with soft ribs.
 g=g.clone();g.computeBoundingBox();const {min,max}=g.boundingBox,p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const t=(p.getY(i)-min.y)/(max.y-min.y),r=Math.cos(Math.atan2(p.getZ(i),p.getX(i))*16),k=(1.08-.42*t*t)*(1-.05*(r<0?1:0));c.push(k,k*(.86-.10*t),k*(.66-.20*t))}g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g},globeG=frosted(new T.SphereGeometry(1,14,10)),lampGlass=frosted(lathe([[0,-.62],[.16,-.61],[.30,-.58],[.45,-.52],[.58,-.44],[.70,-.35],[.80,-.24],[.88,-.12],[.93,0]],32)),lampCrown=lathe([[.05,.62],[.10,.60],[.16,.52],[.08,.45],[.07,.38],[.22,.30],[.26,.24],[.09,.19],[.06,0]],16),lampDrop=lathe([[0,-.90],[.03,-.86],[.10,-.78],[.05,-.71],[.12,-.66],[.16,-.61],[.0,-.58]],14)
lampGlass.userData={part:'hanging lamp'};globeG.userData={part:'lamp globe'}
// A hanging lamp: r the radius of its rim, y the height of the rim, top where its rod is fixed. Six small lights stand round the rim of a large one.
const hangLamp=(x,y,z,r,top,lights=0)=>{for(const [g,m] of [[lampRim,giltM],[lampGlass,glassM],[lampDrop,giltM],[lampCrown,giltM]])instance(g,m,x,y+(g===lampCrown?.42*r:0),z,r,r,r);box(x,(y+r+top)/2,z,.02,top-y-r,.02,giltM);instance(pearl,giltM,x,top-.03,z,.09,.05,.09)
 for(let i=0;i<3;i++){const a=i*2*pi/3+.5,g=[.5*r*Math.cos(a),.5*r*Math.sin(a)],l=Math.hypot(r,.84*r);instance(cube,giltM,x+g[0],y+.50*r,z-g[1],.012,l,.012,a,Math.atan2(r,.84*r))}
 for(let i=0;i<lights;i++){const a=i*2*pi/lights,u=x+1.16*r*Math.cos(a),v=z-1.16*r*Math.sin(a);instance(bowl,giltM,u,y+.10*r,v,.32,.32,.32);instance(globeG,glassM,u,y+.10*r+.085,v,.042,.062,.042)}}
// A small lamp on a wall: the wall's face is at (x, z) and looks along a. It hangs from a carved bracket.
const wallLamp=(x,y,z,a)=>{const co=Math.cos(a),si=Math.sin(a),at=(g,m,u,v,d,w,h,k)=>instance(g,m,x+u*co+d*si,y+v,z-u*si+d*co,w,h,k,a);at(cube,giltM,0,0,.012,.10,.34,.024);at(pearl,giltM,0,.17,.02,.05,.06,.03);at(pearl,giltM,0,-.17,.02,.05,.06,.03);at(cube,giltM,0,-.02,.09,.022,.022,.16);at(bowl,giltM,0,.0,.17,.44,.5,.44);at(globeG,glassM,0,.125,.17,.062,.085,.062)}
lift=deck
// ---- Platform, steps and rail
for(const [y,h,e,m] of [[.05,.1,.16,mar],[.14,.08,.08,mar],[.34,.32,.02,eleM],[.54,.08,.1,mar],[.612,.08,.14,mar]]){
 box((P.xs+P.x1)/2,y,0,P.x1-P.xs+e,h,2*P.z+e,m);const x1=P.xs-e/2,x0=P.x0-e/2;box((x0+x1)/2,y,0,x1-x0,h,2*P.zs+e,m)
}
// Tiles lie indoors and in the porch only. The rim outside the walls is plain marble, 8 mm lower: settle.js would push a closer face under it.
box(19.7,FLOOR-.02,0,11,.04,8.2,courtP);box(28.675,FLOOR-.02,0,6.95,.04,9.3,courtP);box(11.5,FLOOR-.02,0,4.9,.04,6.2,courtP);for(const [z,w] of [[0,TRIO.mid],[-TRIO.z,TRIO.side],[TRIO.z,TRIO.side]])box(14.17,FLOOR-.02,z,.5,.04,2*w+.1,courtP)
// People keep a hand's breadth away from the walls of the platform.
for(const s of [-1,1]){const side=(x0,x1,z)=>keepOut(x0,s>0?z-.1:-z-.22,x1,s>0?z+.22:-z+.1);side(P.x0-.22,P.xs,P.zs);side(P.xs-.22,GATE_STEPS.x-GATE_STEPS.half,P.z);side(GATE_STEPS.x+GATE_STEPS.half,26.1,P.z);keepOut(P.xs-.22,s>0?P.zs:-P.z-.22,P.xs+.1,s>0?P.z+.22:-P.zs)}
keepOut(P.x0-.22,-P.zs-.2,P.x0+.1,P.zs+.2)
for(let i=0;i<3;i++){
 const h=FLOOR*(3-i)/4,d=.175+.35*i
 box(P.x1+d,h/2,0,.35,h,6,mar)
 for(const s of [-1,1])box(GATE_STEPS.x,h/2,s*(P.z+d),2*GATE_STEPS.half+.02,h,.35,mar)
}
// Low side walls of the steps, with a row of rosettes.
const cheek=(x,z,w,d)=>{box(x,.3,z,w,.6,d,mar);box(x,.63,z,w+.1,.08,d+.1,mar);box(x,.04,z,w+.08,.08,d+.08,mar);const n=3;for(let i=0;i<n;i++){const t=(i-1)*.36;for(const s of [-1,1])w>d?box(x+t,.32,z+s*d/2,.28,.28,.05,rosetteM):box(x+s*w/2,.32,z+t,.05,.28,.28,rosetteM)}keepOut(x-w/2,z-d/2,x+w/2,z+d/2)}
for(const s of [-1,1]){cheek(P.x1+.56,s*3.17,1.12,.3)
 // The side walls of the steps before the gates end in the lion faces that stood on their thresholds.
 for(const e of [-1,1]){const x=GATE_STEPS.x+e*(GATE_STEPS.half+.16);cheek(x,s*(P.z+.56),.32,1.12);instance(DVARA.lion,sculptM,x,.13,s*(P.z+1.115),.27,.42,.24,s>0?0:pi)}}
function rail(x0,z0,x1,z1){
 const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/1.5)),a=x0===x1?pi/2:0,X=(x0+x1)/2,Z=(z0+z1)/2
 box(X,FLOOR+.07,Z,L,.1,.2,mar,a);box(X,FLOOR+.38,Z,L,.5,.06,screenM,a);box(X,FLOOR+.68,Z,L,.09,.19,mar,a);box(X,FLOOR+.74,Z,L,.04,.13,mar,a)
 for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;box(x,FLOOR+.42,z,.2,.84,.2,mar);box(x,FLOOR+.86,z,.27,.06,.27,mar);instance(pearl,mar,x,FLOOR+.97,z,.1,.11,.1)}
 keepOut(Math.min(x0,x1)-.1,Math.min(z0,z1)-.1,Math.max(x0,x1)+.1,Math.max(z0,z1)+.1)
}
// Only the open porch needs a rail; elsewhere the platform is no wider than the walls.
// It runs unbroken along both sides: the client had the wide steps there removed, so the way into the porch is from the front.
for(const s of [-1,1]){const z=s*(P.z-.1);rail(25.55,z,32.05,z);rail(32.05,s*3.2,32.05,z)}
// ---- Pillars and arches
const shaftM=lathe([[.27,0],[.29,.05],[.27,.1],[.22,.14],[.22,.3],[.26,.34],[.26,.4],[.2,.45],[.2,.95],[.24,.99],[.24,1.06],[.2,1.1],[.19,1.6],[.23,1.64],[.25,1.71],[.23,1.78],[.18,1.83],[.18,2.0],[.27,2.12],[.3,2.22],[.27,2.3]],20)
const fluteM=facet([[.225,0],[.225,.46]],12)
function column(x,z,k=1){
 const y=FLOOR;box(x,y+.084,z,.74*k,.192,.74*k,mar);box(x,y+.24,z,.64*k,.12,.64*k,mar);box(x,y+.5,z,.54*k,.42,.54*k,figM);box(x,y+.75,z,.64*k,.09,.64*k,mar)
 instance(shaftM,mar,x,y+.79,z,k,1,k);instance(fluteM,vineM,x,y+1.26,z,k*.96,1,k*.96)
 for(let i=0;i<8;i++){const a=i*pi/4;instance(pearl,mar,x+.24*k*Math.cos(a),y+2.2,z-.24*k*Math.sin(a),.05,.13,.05);instance(pearl,mar,x+.23*k*Math.cos(a),y+1.06,z-.23*k*Math.sin(a),.05,.08,.05)}
 box(x,y+3.14,z,.66*k,.12,.66*k,mar);box(x,y+3.45,z,.5*k,.54,.5*k,danceM);box(x,y+3.76,z,.72*k,.12,.72*k,mar)
 for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){box(x+u*.4*k,y+3.6,z+v*.4*k,u?.34:.26,.2,v?.34:.26,mar);instance(pearl,mar,x+u*.5*k,y+3.46,z+v*.5*k,.09,.09,.09)}
 keepOut(x-.3*k,z-.3*k,x+.3*k,z+.3*k)
}
// Gilt rings round a pillar indoors: k as in column().
const ringG=lathe([[.985,-.5],[1.03,-.35],[1.05,0],[1.03,.35],[.985,.5],[.985,-.5]],24),gildColumn=(x,z,k=1)=>{for(const [y,r,h] of [[.43,.268,.03],[1.025,.247,.05],[1.71,.257,.05],[2.22,.306,.045]])instance(ringG,giltM,x,FLOOR+.79+y,z,r*k,h,r*k);box(x,FLOOR+.75,z,.65*k,.035,.65*k,giltM);box(x,FLOOR+3.76,z,.73*k,.035,.73*k,giltM)}
const TOP=4.52,arches=new Map()
// A round arch in a pierced plate, with a scalloped edge. With `foils` its edge is cut into that many large cusps, after the client's photograph.
function toran(x,z,span,a,spring=2.55,foils=0,edgeM=mar){
 const k=span+','+spring+','+foils,rise=Math.min(TOP-.32-spring,span/2)
 if(!arches.has(k)){
  const s=new T.Shape();s.moveTo(-span/2,spring);const n=48,line=[]
  if(foils){
   // The first and the last cusp are cut in half, so that the arch rises straight from the pillars.
   const A=span/2-.16,B=rise-.12,at=i=>[-A*Math.cos(pi*i/foils),spring+B*Math.sin(pi*i/foils)]
   for(let i=0;i<foils;i++){const [a0,b0]=at(i),[a1,b1]=at(i+1),l=Math.hypot(a1-a0,b1-b0),o=Math.min(.34*l,.15);for(let j=i?1:4;j<=(i<foils-1?8:4);j++){const t=j/8,h=o*Math.sin(pi*t),p=[a0+(a1-a0)*t-(b1-b0)/l*h,b0+(b1-b0)*t+(a1-a0)/l*h];s.lineTo(...p);line.push(new T.Vector3(...p,0))}}
  }else for(let i=0;i<=n;i++){const t=pi*i/n;const p=[-span/2*Math.cos(t),spring+rise*Math.sin(t)];s.lineTo(...p);line.push(new T.Vector3(...p,0))}
  s.lineTo(span/2,TOP);s.lineTo(-span/2,TOP);s.closePath()
  arches.set(k,[new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false}),new T.TubeGeometry(new T.CatmullRomCurve3(line),foils?foils*10:60,foils?.04:.055,6),line])
 }
 const [plate,edge,line]=arches.get(k),co=Math.cos(a),si=Math.sin(a)
 instance(plate,laceM,x-.1*si,0,z-.1*co,1,1,1,a)
 for(const v of [-.1,.1])instance(edge,edgeM,x+v*si,0,z+v*co,1,1,1,a)
 // A plain arch springs beside its pillars, so each foot rests on a small block that reaches back into the pillar.
 if(!foils)for(const s of [-1,1]){const u=s*(span/2+.11);box(x+u*co,spring-.05,z-u*si,.38,.12,.36,mar,a)}
 for(let i=foils?4:2;i<line.length-1;i+=foils?8:2){const p=line[i];instance(pearl,mar,x+p.x*.985*co,p.y-.03,z-p.x*.985*si,.075,.075,.13,a)}
}
// Porch: open on three sides, a wide arch to the north, south and east.
for(const s of [-1,1]){for(const x of [25.95,31.05])column(x,s*4.05,1.12);column(31.05,s*1.75);toran(28.5,s*4.05,4.5,0,2.5);toran(31.05,s*2.9,1.72,pi/2,3.15)}
toran(31.05,0,2.95,pi/2,2.75)
// A porch over each side gate, at the client's request: two pillars only, and a cusped arch between them.
// The pillars stand at the edge of the ship, on two posts of its rail, so that the whole width of the deck stays free to walk; an arch at either end spans it. SIDE_PORCH holds its middle, the pillars (half their distance, and z) and the edge of its roof.
// The eave ends over the pillars, not beyond them: the client wants open sky all round the hull (open-passage).
const SIDE_PORCH={x:19.7,half:1.823,z:8.38,ex:2.3,ez:8.2}
for(const s of [-1,1]){
 const {x,half,z}=SIDE_PORCH
 for(const e of [-1,1]){
  const X=x+e*half,Z=s*z
  box(X,.06,Z,.74,.12,.74,mar);box(X,.33,Z,.64,.42,.64,mar);box(X,.6,Z,.72,.12,.72,mar);for(const q of [-1,1]){box(X+q*.32,.33,Z,.04,.34,.34,rosetteM);box(X,.33,Z+q*.32,.34,.34,.04,rosetteM)}
  keepOut(X-.33,Z-.33,X+.33,Z+.33);column(X,Z,.85);toran(X,s*(4.5+z-.25)/2,z-4.75,pi/2,2.95,11)
 }
 toran(x,s*z,2*half-.5,0,2.6,9)
}
// ---- Walls: moulded base, niches with figures between small pillars, carved upper bands
const colonG=lathe([[.085,0],[.1,.05],[.07,.1],[.07,.5],[.09,.55],[.065,.6],[.06,1.2],[.085,1.26],[.06,1.32],[.06,1.6],[.11,1.72],[.11,1.8]],10)
const gableG=(()=>{const s=new T.Shape();[[-.5,0],[.5,0],[.5,.12],[.36,.16],[.36,.32],[.22,.38],[.22,.52],[.1,.6],[.08,.74],[0,.92],[-.08,.74],[-.1,.6],[-.22,.52],[-.22,.38],[-.36,.32],[-.36,.16],[-.5,.12]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false})})()
// The gates of the mandir are drawn by dvara() in dvara.js, after the photograph of a carved door that the client sent.
const windowG=(()=>{const f=(w,h,r)=>{const s=new T.Shape();s.moveTo(-w,0);s.lineTo(w,0);s.lineTo(w,h);for(let i=1;i<=20;i++){const t=pi*i/20;s.lineTo(w*Math.cos(t),h+r*Math.sin(t))}s.closePath();return s},o=f(.78,1.6,.78),i=f(.6,1.55,.62);o.holes.push(new T.Path(i.getPoints()));return [new T.ExtrudeGeometry(o,{depth:.2,bevelEnabled:false}),new T.ExtrudeGeometry(i,{depth:.05,bevelEnabled:false})]})()
// One gate stands in the middle of each long side of the hall, at the client's request (SIDE_GATE in dvara.js). It took the place of two doors and the column between them.
function face(x,z,L,a,doors=[],windows=[]){
 const co=Math.cos(a),si=Math.sin(a),at=(u,y,v,w,h,d,m,g=cube)=>instance(g,m,x+u*co+v*si,y,z-u*si+v*co,w,h,d,a)
 const gaps=doors.map(u=>[u-SIDE_GATE.w/2-.69,u+SIDE_GATE.w/2+.69]).sort((p,q)=>p[0]-q[0]),runs=[];let from=-L/2
 for(const [p,q] of gaps){runs.push([from,p]);from=q}runs.push([from,L/2])
 for(const [p,q] of runs)for(const [y,h,d,m] of [[.774,.252,.34,mar],[.95,.1,.2,mar],[1.12,.24,.26,eleM],[1.29,.1,.18,mar],[1.41,.14,.28,vineM],[1.52,.08,.36,mar]])at((p+q)/2,y,0,q-p,h,d*2,m)
 for(const [y,h,d,m] of [[3.62,.08,.17,mar],[3.76,.2,.1,vineM],[3.9,.08,.22,mar],[4.14,.38,.07,danceM],[4.38,.1,.2,mar]])at(0,y,0,L+d,h,d*2,m)
 for(const u of doors){const on=(p,...k)=>at(u+p,...k);dvara(on,SIDE_GATE.w,SIDE_GATE.h,FLOOR)}
 for(const u of windows){at(u,1.56,.0,1,1,1,mar,windowG[0]);at(u,1.55,.06,1,1.023,1,screenM,windowG[1])}
 for(const [p,q] of runs){
  const n=Math.max(1,Math.round((q-p)/.92)),w=(q-p)/n
  for(let i=0;i<n;i++){
   const u=p+(i+.5)*w;if(windows.some(k=>Math.abs(k-u)<.78+w/2-.1))continue
   at(u,2.36,.03,w*.6,1.36,.14,figM);at(u,1.62,.08,w*.72,.1,.22,mar);at(u,3.07,.08,w*.74,.08,.24,mar);at(u,3.1,.05,w*.7,.52,1,mar,gableG)
   for(const s of [-1,1])at(u+s*w*.41,1.6,.1,1,1.12,1,mar,colonG)
  }
 }
}
for(const s of [-1,1]){
 blockM(8.4,14.2,FLOOR,TOP,s>0?TRIO.room:-3.3,s>0?3.3:-TRIO.room);keepOut(8.4,s>0?TRIO.room:-3.3,14.2,s>0?3.3:-TRIO.room)
 blockM(14.2,25.2,FLOOR,TOP,s>0?4:-4.4,s>0?4.4:-4);keepOut(14.2,s>0?4:-4.4,25.2,s>0?4.4:-4)
 for(const [a,b,y] of [[TRIO.mid,TRIO.z-TRIO.side,FLOOR],[TRIO.z-TRIO.side,TRIO.z+TRIO.side,FLOOR+TRIO.sideH],[TRIO.z+TRIO.side,TRIO.room,FLOOR]]){blockM(13.75,TRIO.wall,y,TOP,s>0?a:-b,s>0?b:-a);if(y===FLOOR)keepOut(13.75,s>0?a:-b,TRIO.wall,s>0?b:-a)}
 blockM(13.75,14.6,FLOOR,TOP,s>0?TRIO.room:-4,s>0?4:-TRIO.room);keepOut(13.75,s>0?TRIO.room:-4,14.6,s>0?4:-TRIO.room)
 blockM(24.8,25.2,FLOOR,TOP,s>0?1:-4,s>0?4:-1);keepOut(24.8,s>0?1:-4,25.2,s>0?4:-1)
 face(11.3,s*3.3,5.8,s>0?0:pi,[],[0]);face(19.7,s*4.4,11,s>0?0:pi,[0],[])
 face(14.2,s*3.85,1.1,-pi/2)
 for(const x of [8.4,14.2,16.1,23.3])column(x,s*(x<14?3.3:x===14.2?4.4:4.5),.72)
}
blockM(8.4,9.2,FLOOR,TOP,-TRIO.room,TRIO.room);keepOut(8.4,-TRIO.room,9.2,TRIO.room);face(8.4,0,6.6,-pi/2,[],[0])
// The front wall has one door, in the middle. The client had the closed door on either side of it taken out: the carved niches run on there.
for(const s of [-1,1])face(25.2,s*2.84,2.32,pi/2)
// The middle door stands open, under a carved lintel.
blockM(24.8,25.2,FLOOR+2.75,TOP,-1,1)
// An `at` for a gate that faces the porch, on a wall whose face is at x.
const eastward=x=>(u,y,v,w,h,d,m,g=cube)=>instance(g,m,x+v,y,-u,w,h,d,pi/2)
dvara(eastward(25.2),2,2.75,FLOOR,{pier:.37,lintel:.27,crest:.78,closed:false})
// Its two leaves stand open against the sides of the passage, with the same carved tree as the closed ones.
for(const s of [-1,1]){
 const on=(u,y,v,w,h,d,m,g=cube)=>instance(g,m,24.3-s*u,y,s*(1.0-v),w,h,d,s>0?pi:0)
 box(24.3,FLOOR+1.32,s*1.05,.95,2.62,.08,pinkS);treeLeaf(on,s*.475,FLOOR+.01,0,DVARA.trees.open,-s)
}
// ---- Inside the hall
for(const s of [-1,1]){
 for(const [y,h,d,m] of [[.86,.36,.1,eleM],[1.08,.08,.16,mar],[3.9,.3,.1,danceM],[4.1,.08,.18,mar]])box(19.7,y,s*(4-d/2),10,h,d,m===danceM?scrollM:m)
 {const at=(u,y,v,w,h,d,m)=>box(19.7+u,y,s*(4-v),w,h,d,m);gildWall(at,0,10);for(let i=0;i<8;i++)gildPanel(at,15.6+i*1.17-19.7,2.4,.125,.67,1.73)}
 for(let i=0;i<8;i++){const x=15.6+i*1.17;box(x,2.45,s*3.96,.86,2.1,.1,mar);box(x,2.4,s*3.92,.64,1.7,.08,figM);box(x,3.6,s*3.92,.98,.09,.2,mar);box(x,1.36,s*3.92,.98,.08,.2,mar)}
 // These pillars stand near the side walls, at the client's request, so that nothing hides the three doors of the sanctum. They stood at 2.75 before.
 for(const x of [17,22.4]){column(x,s*3.25,.86);gildColumn(x,s*3.25,.86)}
 // The lower bands of the last room end before the altar, so that nothing is cut off behind the shrines. Its two carved panels on each side wall gave way to a shrine with a murti, at the client's request (murti.js).
 for(const [y,h,d,m,x] of [[.9,.4,.08,eleM,11.3],[1.14,.08,.13,mar,11.3],[3.75,.26,.08,vineM,9.25]])box((x+13.75)/2,y,s*(TRIO.room-d/2),13.75-x,h,d,m)
}
// The two end walls of the hall wear the carving of its long sides, at the client's request; they were bare. u runs along the wall in z, `x` is its face and `out` the way into the hall.
{
 const end=(x,out,z0,z1,panels,w,plinth=true)=>{for(const s of [-1,1]){const at=(y,h,d,m,p=z0,q=z1)=>box(x+out*d/2,y,s*(p+q)/2,d,h,q-p,m)
  if(plinth){at(.86,.36,.1,eleM);at(1.08,.08,.16,mar)}at(3.9,.3,.1,scrollM);at(4.1,.08,.18,mar)
  {const on=(u,y,v,w,h,d,m)=>box(x+out*v,y,s*u,d,h,w,m),l=z1-z0,mid=(z0+z1)/2;if(plinth)gildWall(on,mid,l);else for(const y of [3.735,4.052])on(mid,y,.06,l,.02,.12,giltM);for(const z of panels)gildPanel(on,z,2.4,.125,w*.74+.03,1.73)}
  for(const z of panels){at(2.45,2.1,.09,mar,z-w/2,z+w/2);at(2.4,1.7,.12,figM,z-w*.37,z+w*.37);at(3.6,.09,.18,mar,z-w*.57,z+w*.57);at(1.36,.08,.18,mar,z-w*.57,z+w*.57)}}}
 end(24.8,-1,1.34,4,[1.96,3.12],.86);end(14.6,1,3.02,4,[3.45],.84);end(14.2,1,1.36,3,[],0,false)
 // The front door from inside: carved posts, a lintel with a band of vines, a gable and its kalash.
 for(const s of [-1,1]){const at=(y,h,d,m,p,q)=>box(24.8-d/2,y,s*(p+q)/2,d,h,q-p,m);at(FLOOR+1.40,2.80,.12,mar,1,1.32);at(FLOOR+1.55,2.3,.16,vineM,1.06,1.26);at(FLOOR+.17,.34,.2,mar,.99,1.34)}
 box(24.73,FLOOR+2.90,0,.14,.26,2.72,mar);box(24.71,FLOOR+2.91,0,.18,.17,2.5,vineM);box(24.68,FLOOR+3.06,0,.24,.07,2.84,mar);instance(gableG,mar,24.74,FLOOR+3.09,0,2.1,.56,1.1,-pi/2);instance(kalashG,giltM,24.66,FLOOR+3.6,0,.1,.1,.1)
 for(const s of [-1,1]){for(const x of [16.185,18.525,20.865,23.205])wallLamp(x,2.72,s*4,s>0?pi:0);wallLamp(24.8,2.72,s*2.54,-pi/2)}
}
blockM(13.75,TRIO.wall,FLOOR+TRIO.midH,TOP,-TRIO.mid,TRIO.mid);// The way into the sanctum wears the frame of the gates, without leaves, so that the idol is seen from the hall.
dvara(eastward(TRIO.wall),2*TRIO.mid,TRIO.midH,FLOOR,{pier:TRIO.one,vine:.11,lintel:.27,crest:.78,closed:false})
for(const s of [-1,1]){const on=eastward(TRIO.wall);dvara((u,...k)=>on(s*TRIO.z+u,...k),2*TRIO.side,TRIO.sideH,FLOOR,{pier:.22,vine:.09,lintel:.25,crest:.55,closed:false,only:s})}
{const o=scene.children.find(o=>o.geometry?.type==='CircleGeometry'&&o.geometry.parameters.segments===72);for(const [x,k] of [[19.7,.86],[28.5,.6]]){const c=o.clone();c.userData={};c.material=hallMandala;c.position.set(slimX(x),deck+FLOOR+.012,0);c.scale.setScalar(k*2.7/o.geometry.parameters.radius);scene.add(c)}}
/* MURTI */
// ---- Ceilings. `roofed` puts a piece in the roof, which the plan view lifts off: 1 is hidden from indoors, 2 is the ceiling itself.
roofed=2
// The ceiling of the last room is .68 m higher than before, up to the roof slab, because the client asked for a bigger murti.
blockM(9.2,13.75,4.98,5.1,-TRIO.room,TRIO.room);blockM(13.75,TRIO.wall,TOP-.02,5.1,-3.3,3.3);for(const s of [-1,1])blockM(9.2,13.75,TOP-.02,5.1,s>0?TRIO.room:-3.3,s>0?3.3:-TRIO.room)
// They reach over the inner edge of the eave, so no slit into the roof shows between the two.
blockM(24.8,31.4,4.5,4.7,-4.55,4.55)
for(const s of [-1,1]){blockM(14.2,25.2,4.5,4.7,s>0?2.65:-4.55,s>0?4.55:-2.65);blockM(s<0?14.2:22.35,s<0?17.05:25.2,4.5,4.7,-2.65,2.65)}
{
 // Corbelled dome over the hall: each ring steps in and up, edged with a bead.
 const pts=[[0,6.28],[.32,6.26],[.34,6.1]];for(let i=7;i>=0;i--){const t=(i+1)/9,r=2.6*Math.cos(t*pi/2*.93),y=4.6+1.55*Math.sin(t*pi/2);pts.push([r-.03,y],[r,y-.07],[r+.07,y-.09],[r+.09,y-.02])}
 pts.push([2.6,4.62],[2.6,4.47],[2.72,4.44],[2.8,4.49],[3.78,4.49])
 instance(lathe(pts,72),mar,19.7,0,0)
 for(let j=0;j<3;j++){const t=[.16,.42,.66][j],r=2.6*Math.cos(t*pi/2*.93),y=4.6+1.55*Math.sin(t*pi/2),n=[32,24,14][j];for(let i=0;i<n;i++){const a=i*2*pi/n;instance(pearl,mar,19.7+r*Math.cos(a),y-.08,-r*Math.sin(a),.1,.13,.1)}}
 instance(lathe([[0,-.7],[.05,-.62],[.16,-.5],[.2,-.38],[.12,-.28],[.3,-.12],[.42,0]],24),mar,19.7,6.25,0)
 for(const r of [1.5,1.05,.6])instance(lathe([[r-.09,.06],[r-.06,-.03],[r,-.06],[r+.06,-.03],[r+.09,.06]],48),mar,28.5,4.5,0)
}
/* CEILING */
// The ceiling of the side porches.
for(const s of [-1,1]){const {x,ex,ez}=SIDE_PORCH;blockM(x-ex,x+ex,4.5,4.7,s>0?4.55:-ez,s>0?ez:-4.55)}
// ---- Eaves and parapet follow one outline, round the side porches too
const jut=s=>[-1,1].flatMap(e=>{const X=SIDE_PORCH.x-s*e*SIDE_PORCH.ex,p=[[X,s*4.7],[X,s*SIDE_PORCH.ez]];return e<0?p:p.reverse()}),outline=[[8.1,-3.6],[14,-3.6],[14,-4.7],...jut(-1),[31.55,-4.7],[31.55,4.7],...jut(1),[14,4.7],[14,3.6],[8.1,3.6]]
roofed=1
instance(loftG(outline,[[-.2,4.46],[.62,4.36],[.68,4.41],[.66,4.5],[.2,4.74],[.02,4.8],[.02,4.86],[.3,4.9],[.32,5.02],[.12,5.06],[.12,5.4],[.26,5.44],[.28,5.54],[.1,5.58],[-.35,5.58],[-.35,5.42]]),mar,0,0,0)
blockM(8.1,14,5.1,5.44,-3.6,3.6);for(const s of [-1,1])blockM(14,31.55,5.1,5.44,s>0?2.7:-4.7,s>0?4.7:-2.7);blockM(14,17,5.1,5.44,-2.7,2.7);blockM(22.4,31.55,5.1,5.44,-2.7,2.7)
for(const s of [-1,1]){const {x,ex,ez}=SIDE_PORCH;blockM(x-ex,x+ex,5.1,5.44,s>0?4.7:-ez,s>0?ez:-4.7)}
for(let i=0;i<outline.length;i++){
 const [x0,z0]=outline[i],[x1,z1]=outline[(i+1)%outline.length],L=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/L,dz=(z1-z0)/L,nx=dz,nz=-dx,a=Math.atan2(nx,nz),n=Math.round(L/.46),m=Math.round(L/.31)
 for(let k=0;k<n;k++){const t=(k+.5)*L/n;instance(gableG,mar,x0+dx*t+nx*.08,5.06,z0+dz*t+nz*.08,.4,.36,1,a)}
 for(let k=0;k<=m;k++){const t=k*L/m;instance(sphere,mar,x0+dx*t+nx*.6,4.33,z0+dz*t+nz*.6,.055,.1,.055)}
}
// ---- Stepped roof of bells (samvarana)
const crownBell=(x,y,z,r)=>{instance(bellG,mar,x,y,z,r,r*.92,r)}
function golden(x,y,z,s){instance(tier,mar,x,y,z,s*1.0,s*.22,s*1.0);instance(amalakaG,mar,x,y+s*.42,z,s*1.05,s*.42,s*1.05);instance(tier,mar,x,y+s*.62,z,s*.7,s*.2,s*.7);instance(kalashG,brass,x,y+s*.8,z,s*1.2,s*1.25,s*1.2)}
function samvarana(x,z,hx,hz,y,h,n,hollow=0){
 const H=h/n
 for(let i=0;i<n;i++){
  const k=1-.86*i/n,X=hx*k,Z=hz*k,Y=y+i*H
  const slab=(yy,t,e)=>{if(i<hollow){for(const s of [-1,1]){box(x,yy,z+s*(Z+2.35)/2,2*X+e,t,Z-2.35+e,mar);box(x+s*(X+2.35)/2,yy,z,X-2.35+e,t,4.7,mar)}}else box(x,yy,z,2*X+e,t,2*Z+e,mar)}
  slab(Y+H*.27,H*.54,-.16);slab(Y+H*.6,H*.14,.1)
  // Bells stand along the edge of every step, larger on the axes and corners.
  const r=Math.min(.27,H*.52),top=Y+H*.66
  for(const [A,B,turn] of [[X,Z,0],[Z,X,1]]){const m=Math.max(1,Math.round(2*A/(r*2.15)));for(const s of [-1,1])for(let j=0;j<=m;j++){const u=-A+.02+j*(2*A-.04)/m;if(turn&&(j===0||j===m))continue;crownBell(x+(turn?s*(B-r*.7):u),top,z+(turn?u:s*(B-r*.7)),r*(j===0||j===m?1.12:1))}}
  if(i<n-2){const R=r*1.75;for(const s of [-1,1]){crownBell(x+s*(X-R*.4),top,z,R);crownBell(x,top,z+s*(Z-R*.4),R)}}
 }
 golden(x,y+h-.04,z,Math.min(.62,hx*.24))
}
// The client asked for the spire and the two stepped roofs to be 5 ft (1.524 m) taller: TALLER. The stepped roofs get more steps of the same height.
const TALLER=1.524
samvarana(19.7,0,4.75,4.3,5.44,3.5+TALLER,11,2)
samvarana(28.6,0,2.7,3.2,5.44,1.9+TALLER,9)
for(const s of [-1,1])samvarana(SIDE_PORCH.x,s*6.4,1.85,1.65,5.44,1.9,6)
for(const s of [-1,1]){
 samvarana(15.6,s*3.45,1.15,1.05,5.44,1.15,3)
 // Small domed pavilions between the hall roof and the porch roof.
 const x=25.6,z=s*3.55,r=.72;for(const u of [-1,1])for(const v of [-1,1])instance(colonG,mar,x+u*r*.72,5.44,z+v*r*.72,1.1,.42,1.1)
 box(x,5.5,z,r*2.1,.12,r*2.1,mar);box(x,6.24,z,r*2.4,.1,r*2.4,mar);box(x,6.33,z,r*1.9,.1,r*1.9,mar);instance(cupola,mar,x,6.37,z,r*.88,r*.72,r*.88);instance(kalashG,brass,x,6.37+r*.78,z,.32,.36,.32)
}
// Flag and flagstaff after the client's photograph: a brass pole with collars, a square fluted cap, a chain with a bell at each corner of it,
// and a long red and white dhwaja that hangs from an arm on its side, embroidered with a flower, a crescent, the swastika with its four dots and a lamp.
// Lit live, so it takes no place in the light atlas. `put` places a piece in the frame of the spire it stands on; everything is drawn 3.745 high.
const joined=parts=>{const flat=parts.map(g=>g.index?g.toNonIndexed():g),chain=k=>{const all=new Float32Array(flat.reduce((n,g)=>n+g.attributes[k].array.length,0));let n=0;for(const g of flat){all.set(g.attributes[k].array,n);n+=g.attributes[k].array.length}return all},pos=chain('position'),nor=chain('normal');const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(pos,3));o.setAttribute('normal',new T.Float32BufferAttribute(nor,3));o.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));return o}
const staffM=new T.MeshStandardMaterial({color:0xc99a45,metalness:.72,roughness:.32}),STAFF=(()=>{
 const parts=[],put=(g,x,y,z)=>{g.translate(x,y,z);parts.push(g)},turned=(rows,n,x,y,z)=>put(new T.LatheGeometry(rows.map(q=>new T.Vector2(...q)),n),x,y,z),slab=(x,y,z,w,h,d)=>put(new T.BoxGeometry(w,h,d),x,y,z)
 turned([[.05,.62],[.05,3.3]],16,0,0,0)
 for(const y of [.8,1.5,2.2])turned([[.052,0],[.072,.01],[.072,.055],[.14,.085],[.145,.10],[.075,.125],[.075,.17],[.052,.18]],20,0,y,0)
 // The cap: a hollow square box with a fluted face between two lips, and a spike on top.
 slab(0,3.30,0,.66,.03,.66);slab(0,3.39,0,.62,.16,.62);slab(0,3.48,0,.70,.035,.70);slab(0,3.505,0,.60,.03,.60);for(const s of [-1,1])for(let i=0;i<11;i++){const t=(i-5)*.055;slab(t,3.385,s*.315,.03,.12,.022);slab(s*.315,3.385,t,.022,.12,.03)}
 turned([[.07,0],[.07,.02],[.035,.04],[.05,.075],[.04,.11],[.02,.15],[0,.225]],14,0,3.52,0)
 // The arm that carries the flag.
 slab(-.44,3.44,0,.34,.06,.10);{const g=new T.CylinderGeometry(.045,.045,.34,12);g.rotateX(pi/2);put(g,-.60,3.44,0)}
 // Chains of links, each with its bell.
 for(const a of [-1,1])for(const b of [-1,1]){const x=a*.26,z=b*.26;for(let i=0;i<13;i++){const g=new T.TorusGeometry(.026,.0075,5,9);g.scale(.8,1.25,1);if(i%2)g.rotateY(pi/2);put(g,x,3.26-i*.055,z)}
  turned([[0,.13],[.022,.125],[.03,.10],[.042,.05],[.055,.02],[.075,0],[.068,-.005],[0,.02]],14,x,2.435,z);put(new T.SphereGeometry(.016,7,5),x,2.425,z)}
 const g=joined(parts);g.userData.part='staff';return g})()
const DHWAJA=(()=>{
 const N=10,M=40,pos=[],uv=[],idx=[],sheet=back=>{const o=pos.length/3;for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const a=i/N-.5,t=j/M,w=.34+.30*Math.min(1,t/.22)**.8
   // It hangs from the arm, swings a little away from the pole and falls in soft folds.
   pos.push(-.60-.34*Math.pow(t,1.3)+.05*Math.sin(t*6)+w*a,3.45-2.95*t+.03*a,(.07*t+.015)*Math.sin(t*7.5+a*3.4)+.045*(1-t)*Math.cos(a*9)+(back?-.004:.004));uv.push(back?1-i/N:i/N,1-t)}
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const p=o+j*(N+1)+i,q=p+1,r=p+N+1,s=r+1;back?idx.push(p,q,r,q,s,r):idx.push(p,r,q,q,r,s)}}
 sheet(false);sheet(true);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.userData.part='dhwaja';return g})()
const dhwajaM=(()=>{
 const W=384,H=1792,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),X=W/2,RED='#c8141e',GOLD='#e2a53a',GREEN='#3f8a55',SILVER='#c9c4b4',ORANGE='#e07a26'
 g.fillStyle=RED;g.fillRect(0,0,W,H);g.fillStyle='#f7f4ee';g.fillRect(W*.27,H*.17,W*.46,H*.80);g.fillStyle=GOLD;g.beginPath();g.moveTo(0,0);g.lineTo(W*.6,0);g.lineTo(0,H*.075);g.fill()
 // Silver braid along the edges and across, with a stitched line inside it.
 g.fillStyle=SILVER;g.fillRect(0,0,16,H);g.fillRect(W-16,0,16,H);for(const y of [.085,.155,.965])g.fillRect(0,H*y,W,24);g.fillStyle='#8d8674';for(let y=0;y<H;y+=12)for(const x of [3,W-13])g.fillRect(x,y,10,4);for(const y of [.085,.155,.965])for(let x=0;x<W;x+=12)g.fillRect(x,H*y+7,4,10)
 g.strokeStyle=GOLD;g.lineWidth=4;for(const s of [0,1]){g.beginPath();for(let y=H*.175;y<H*.96;y+=4){const x=(s?W*.865:W*.135)+14*Math.sin(y/26);y>H*.176?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
 const petals=(x,y,r,n,color)=>{for(let i=0;i<n;i++){g.save();g.translate(x,y);g.rotate(i*2*pi/n);g.fillStyle=color;g.beginPath();g.ellipse(0,-r*.6,r*.24,r*.42,0,0,7);g.fill();g.strokeStyle=GREEN;g.lineWidth=3;g.stroke();g.restore()}g.fillStyle=GOLD;g.beginPath();g.arc(x,y,r*.2,0,7);g.fill()}
 petals(X,H*.128,46,8,ORANGE)
 // The crescent with its dot, and three dots under it.
 const siddha=y=>{g.fillStyle=ORANGE;g.beginPath();g.arc(X,y,58,.15,pi-.15);g.quadraticCurveTo(X,y+44,X+57,y+9);g.fill();g.beginPath();g.arc(X,y-6,13,0,7);g.fill();g.fillStyle=GREEN;for(const s of [-1,0,1]){g.beginPath();g.arc(X+s*44,y+92,11,0,7);g.fill()}}
 // The swastika turns to the right, green with a gold stitched edge.
 const swastika=y=>{const r=74,b=17,path=()=>{for(let q=0;q<4;q++){g.save();g.translate(X,y);g.rotate(q*pi/2);g.fillRect(-b,-r,2*b,r+b);g.fillRect(-b,-r,r+b,2*b);g.restore()}};g.fillStyle=GOLD;g.save();g.translate(X,y);g.scale(1.10,1.10);g.translate(-X,-y);path();g.restore();g.fillStyle=GREEN;path();for(const u of [-1,1])for(const v of [-1,1]){g.beginPath();g.arc(X+u*40,y+v*40,9,0,7);g.fill()}}
 // The lamp: a lantern-shaped medallion in bands of stitching.
 const lamp=y=>{g.lineWidth=5;g.strokeStyle='#5f9fb8';g.beginPath();[[-24,-120],[24,-120],[84,-26],[84,26],[24,120],[-24,120],[-84,26],[-84,-26]].forEach(([u,v],i)=>i?g.lineTo(X+u,y+v):g.moveTo(X+u,y+v));g.closePath();g.stroke();g.fillStyle=GREEN;g.fillRect(X-22,y-118,44,26);g.fillRect(X-22,y+92,44,26);g.fillStyle=GOLD;g.fillRect(X-80,y-20,160,10);g.fillRect(X-80,y+10,160,10);g.fillStyle=GREEN;g.fillRect(X-80,y-6,160,12)
  g.strokeStyle='#a3202a';g.lineWidth=5;for(const s of [-1,1])for(let i=-4;i<=4;i++){g.beginPath();g.moveTo(X+i*15,y+s*32);g.lineTo(X+i*9,y+s*72);g.stroke()}}
 siddha(H*.215);swastika(H*.345);lamp(H*.475);petals(X,H*.60,62,8,ORANGE);siddha(H*.675);swastika(H*.80);petals(X,H*.905,52,8,ORANGE)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return new T.MeshStandardMaterial({map,roughness:.62})})()
dhwajaM.userData.dhwaja=true;blooms.push(staffM,dhwajaM)
function banner(put,y,k){put(0,y,0,k,k,k,staffM,STAFF);put(0,y,0,k,k,k,dhwajaM,DHWAJA)}
// ---- Spire: one curved tower with half-spires climbing its four faces
function peakM(x,y,z,w,h,gold=false){
 const r=w*.19;instance(w>2?spireG:spireL,laceM,x,y,z,w,h,w)
 instance(tier,mar,x,y+h-.02,z,.74*r,.3*r,.74*r);instance(amalakaG,mar,x,y+h+.52*r,z,r*1.05,r*.4,r*1.05);instance(tier,mar,x,y+h+.76*r,z,.72*r,.22*r,.72*r);instance(kalashG,gold?brass:mar,x,y+h+.95*r,z,r*.95,r*1.05,r*.95)
}
{
 // Every part of the spire grows in step with the main tower, which was 9.1 m high.
 const x=11.2,y=5.62,T5=1+TALLER/9.1,peak=(x,y0,z,w,h,gold)=>peakM(x,y+.3+(y0-y-.3)*T5,z,w,h*T5,gold)
 for(const [h,w,m] of [[.09,6.1,mar],[.3,5.8,vineM],[.5,6.0,mar]])box(x,5.4+h,0,w,.2,w+.5,m)
 peak(x,y+.3,0,4.9,9.1,true)
 for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
  peak(x+u*1.45,y+.3,v*1.45,2.7,5.3);peak(x+u*2.1,y+.3,v*2.1,1.9,3.5);peak(x+u*2.5,y+.3,v*2.5,1.2,2.0)
  for(const q of [-1,1]){peak(x+u*2.2+v*q*1.25,y+.3,v*2.2+u*q*1.25,1.05,2.9);peak(x+u*2.6+v*q*.85,y+.3,v*2.6+u*q*.85,.75,1.5)}
 }
 for(const u of [-1,1])for(const v of [-1,1]){peak(x+u*2.2,y+.3,v*2.2,1.25,2.3);peak(x+u*1.95,y+2.1,v*1.95,1.05,2.3);peak(x+u*1.75,y+3.9,v*1.75,.8,1.9)}
 banner((u,y,v,...k)=>instance(k[4],k[3],x-.55+u,y,v,k[0],k[1],k[2]),y+8.326+TALLER,1.25)
}
roofed=0
// ---- Lamps
for(const [x,z] of [[17.7,0],[21.7,0],[28.5,0],[12.9,-1.4],[12.9,1.4]]){const y=x<14?3.62:3.72;hangLamp(x,y,z,x<14?.17:.30,x<14?5:x>25?4.5:4.95,x<14?0:8)}
lift=0
// The first temple's hall lamps go. These burn paler, so the marble reads white indoors.
{shrine.updateMatrixWorld(true);const old=[];shrine.traverse(o=>{if(o.isPointLight&&o.getWorldPosition(new T.Vector3()).x>14)old.push(o)});for(const o of old)o.removeFromParent()}
// A small pool of light on the wall round each wall lamp.
for(const s of [-1,1]){for(const x of [16.185,18.525,20.865,23.205])lanterns.push([slimX(x),deck+2.98,slimZ(s*3.68),4.5,1,.70,.40]);lanterns.push([slimX(24.48),deck+2.98,slimZ(s*2.54),4.5,1,.70,.40])}
for(const [x,z,p] of [[17.7,0,60],[21.7,0,60],[28.5,0,16],[19.7,2.9,34],[19.7,-2.9,34]])lanterns.push([slimX(x),deck+3.30,slimZ(z),p,1,.89,.74])
// Three separate lights behind the lintels of the three doors of the sanctum, one for each murti, warmer than the lamps of the hall. The one before the black Jina is stronger, so that all three read alike from the hall.
for(const [z,p] of [[0,15],[2.2,9],[-2.2,12]])lanterns.push([slimX(12.75),deck+3.5,slimZ(z),p,1,.70,.38])
squeeze=null
