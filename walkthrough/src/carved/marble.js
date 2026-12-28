// ---- Main temple, after the client's reference picture: all white marble, a tall ribbed spire over the sanctum,
// a stepped roof of bells over the hall, an arched porch, pink stone doors and a pierced rail.
// World metres, drawn from the deck up. x runs from the sanctum (west) to the porch (east).
const {loftG,spireG:spireT,spireS,amalakaG}=temple.materials,FLOOR=.66
// The picture's spire stays full for most of its height and draws in near the crown.
const [spireG,spireL]=[spireT,spireS].map(spireT=>{const g=new T.BufferGeometry().copy(spireT),p=g.attributes.position;g.type=spireT.type;g.metres=spireT.metres;for(let i=0;i<p.count;i++){const t=Math.min(1,Math.max(0,p.getY(i))),k=(1-.64*Math.pow(t,2.2))/(1-.70*Math.pow(t,1.75));p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();return g})
// Beads are small, so they use a light sphere.
const pearl=new T.SphereGeometry(1,10,7)
const white=(name,o={})=>{const m=surface(0xe8e5de);reliefs.push([m,name,o]);return m}
const mar=white(),vineM=white('vela',{aspect:4,tile:.9}),eleM=white('gaja',{aspect:4,tile:1.2}),figM=white('jangha',{aspect:1.3333,tile:2}),danceM=white('nara',{aspect:4,tile:1.1}),laceM=white('jala',{aspect:1,tile:.62,world:1}),screenM=white('jala',{aspect:1,tile:.9,world:1}),rosetteM=white('padma',{aspect:1,tile:1})
// The floor of the courtyard and the roofs, used on the ship as well.
const courtP=temple.materials.terraceP
const doorM=surface(0xd19a7a);reliefs.push([doorM,'padma',{aspect:1,tile:1}])
const kalashG=lathe([[.34,0],[.38,.06],[.2,.13],[.16,.2],[.33,.34],[.36,.47],[.24,.64],[.12,.72],[.17,.79],[.07,.88],[.012,1.3]],24)
const bellG=lathe([[1,0],[1.03,.1],[.97,.22],[.84,.5],[.58,.82],[.3,.97],[.2,1.02],[.3,1.12],[.24,1.22],[.09,1.32],[0,1.42]],12)
const blockM=(x0,x1,y0,y1,z0,z1,m=mar)=>box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,m)
// The client had 1 ft (.3048 m) taken off the length and the width of the mandir. Every number in this file is the first size, 24.14 x 9.44 m over
// the platform; SLIM brings it to 23.835 x 9.135 m about its own middle. Heights stay. slimX and slimZ give the finished place of a point.
const AMID=20.13,SLIM={x:1-.3048/24.14,z:1-.3048/9.44},slimX=x=>AMID+(x-AMID)*SLIM.x,slimZ=z=>z*SLIM.z
const squeeze0=squeeze=new T.Matrix4().makeScale(SLIM.x,1,SLIM.z).setPosition(AMID*(1-SLIM.x),0,0)
// Obstacles are kept in the temple's own units. While the mandir is drawn they follow its finished size; afterwards they are plain metres.
const keepOut=(x0,z0,x1,z1)=>{if(squeeze)[x0,z0,x1,z1]=[slimX(x0),slimZ(z0),slimX(x1),slimZ(z1)];temple.solid.push([(34-x1)/.59,9.144-z1/.59,(34-x0)/.59,9.144-z0/.59])}
// The platform ends where the walls do: z half as wide as the hall from xs on, zs beside the sanctum.
// It stays flush with the foot of the walls, so no strip of floor shows outside them.
const P={x0:8.06,xs:13.8,x1:32.2,z:4.72,zs:3.62},step=(d)=>FLOOR*(3-Math.floor(d/.35))/4
temple.height=(u,v)=>{
 const X=34-u*.59,Z=Math.abs(.59*(9.144-v))
 const x=AMID+(X-AMID)/SLIM.x,z=Z/SLIM.z,h=(x>=P.x0&&x<=P.x1&&z<=(x<P.xs?P.zs:P.z)?FLOOR:x>P.x1&&x<P.x1+1.05&&z<3?step(x-P.x1):z>P.z&&z<P.z+1.05&&x>26.3&&x<30.5?step(z-P.z):0)
 return h/.73
}
lift=deck
// ---- Platform, steps and rail
for(const [y,h,e,m] of [[.05,.1,.16,mar],[.14,.08,.08,mar],[.34,.32,.02,eleM],[.54,.08,.1,mar],[.612,.08,.14,mar]]){
 box((P.xs+P.x1)/2,y,0,P.x1-P.xs+e,h,2*P.z+e,m);const x1=P.xs-e/2,x0=P.x0-e/2;box((x0+x1)/2,y,0,x1-x0,h,2*P.zs+e,m)
}
// Tiles lie indoors and in the porch only. The rim outside the walls is plain marble, 8 mm lower: settle.js would push a closer face under it.
box(19.7,FLOOR-.02,0,11,.04,8.2,courtP);box(28.675,FLOOR-.02,0,6.95,.04,9.3,courtP);box(11.5,FLOOR-.02,0,4.9,.04,5.2,courtP);box(14.17,FLOOR-.02,0,.5,.04,2.7,courtP)
// People keep a hand's breadth away from the walls of the platform.
for(const s of [-1,1]){const side=(x0,x1,z)=>keepOut(x0,s>0?z-.1:-z-.22,x1,s>0?z+.22:-z+.1);side(P.x0-.22,P.xs,P.zs);side(P.xs-.22,26.1,P.z);keepOut(P.xs-.22,s>0?P.zs:-P.z-.22,P.xs+.1,s>0?P.z+.22:-P.zs)}
keepOut(P.x0-.22,-P.zs-.2,P.x0+.1,P.zs+.2)
for(let i=0;i<3;i++){
 const h=FLOOR*(3-i)/4,d=.175+.35*i
 box(P.x1+d,h/2,0,.35,h,6,mar)
 for(const s of [-1,1])box(28.4,h/2,s*(P.z+d),4.2,h,.35,mar)
}
// Low side walls of the steps, with a row of rosettes.
const cheek=(x,z,w,d)=>{box(x,.3,z,w,.6,d,mar);box(x,.63,z,w+.1,.08,d+.1,mar);box(x,.04,z,w+.08,.08,d+.08,mar);const n=3;for(let i=0;i<n;i++){const t=(i-1)*.36;for(const s of [-1,1])w>d?box(x+t,.32,z+s*d/2,.28,.28,.05,rosetteM):box(x+s*w/2,.32,z+t,.05,.28,.28,rosetteM)}keepOut(x-w/2,z-d/2,x+w/2,z+d/2)}
for(const s of [-1,1]){cheek(P.x1+.56,s*3.17,1.12,.3);for(const x of [26.13,30.67])cheek(x,s*(P.z+.56),.3,1.12)}
function rail(x0,z0,x1,z1){
 const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/1.5)),a=x0===x1?pi/2:0,X=(x0+x1)/2,Z=(z0+z1)/2
 box(X,FLOOR+.07,Z,L,.1,.2,mar,a);box(X,FLOOR+.38,Z,L,.5,.06,screenM,a);box(X,FLOOR+.68,Z,L,.09,.19,mar,a);box(X,FLOOR+.74,Z,L,.04,.13,mar,a)
 for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;box(x,FLOOR+.42,z,.2,.84,.2,mar);box(x,FLOOR+.86,z,.27,.06,.27,mar);instance(pearl,mar,x,FLOOR+.97,z,.1,.11,.1)}
 keepOut(Math.min(x0,x1)-.1,Math.min(z0,z1)-.1,Math.max(x0,x1)+.1,Math.max(z0,z1)+.1)
}
// Only the open porch needs a rail; elsewhere the platform is no wider than the walls.
for(const s of [-1,1]){const z=s*(P.z-.1);rail(25.55,z,26.1,z);rail(30.7,z,32.05,z);rail(32.05,s*3.2,32.05,z)}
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
const TOP=4.52,arches=new Map()
// A round arch in a pierced plate, with a scalloped edge.
function toran(x,z,span,a,spring=2.55){
 const k=span+','+spring,rise=Math.min(TOP-.32-spring,span/2)
 if(!arches.has(k)){
  const s=new T.Shape();s.moveTo(-span/2,spring);const n=48,line=[]
  for(let i=0;i<=n;i++){const t=pi*i/n;const p=[-span/2*Math.cos(t),spring+rise*Math.sin(t)];s.lineTo(...p);line.push(new T.Vector3(...p,0))}
  s.lineTo(span/2,TOP);s.lineTo(-span/2,TOP);s.closePath()
  arches.set(k,[new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false}),new T.TubeGeometry(new T.CatmullRomCurve3(line),60,.055,6),line])
 }
 const [plate,edge,line]=arches.get(k),co=Math.cos(a),si=Math.sin(a)
 instance(plate,laceM,x-.1*si,0,z-.1*co,1,1,1,a)
 for(const v of [-.1,.1])instance(edge,mar,x+v*si,0,z+v*co,1,1,1,a)
 for(let i=2;i<line.length-1;i+=2){const p=line[i];instance(pearl,mar,x+p.x*.985*co,p.y-.03,z-p.x*.985*si,.075,.075,.13,a)}
}
// Porch: open on three sides, a wide arch to the north, south and east.
for(const s of [-1,1]){for(const x of [25.95,31.05])column(x,s*4.05,1.12);column(31.05,s*1.75);toran(28.5,s*4.05,4.5,0,2.5);toran(31.05,s*2.9,1.72,pi/2,3.15)}
toran(31.05,0,2.95,pi/2,2.75)
// ---- Walls: moulded base, niches with figures between small pillars, carved upper bands
const colonG=lathe([[.085,0],[.1,.05],[.07,.1],[.07,.5],[.09,.55],[.065,.6],[.06,1.2],[.085,1.26],[.06,1.32],[.06,1.6],[.11,1.72],[.11,1.8]],10)
const gableG=(()=>{const s=new T.Shape();[[-.5,0],[.5,0],[.5,.12],[.36,.16],[.36,.32],[.22,.38],[.22,.52],[.1,.6],[.08,.74],[0,.92],[-.08,.74],[-.1,.6],[-.22,.52],[-.22,.38],[-.36,.32],[-.36,.16],[-.5,.12]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false})})()
function doorway(at,u,w,h){
 at(u,FLOOR+h/2,.1,w,h,.12,pinkS)
 for(const s of [-1,1]){
  at(u+s*(w/2+.12),FLOOR+h/2+.05,.16,.22,h+.1,.24,vineM);at(u+s*(w/2+.12),FLOOR+.16,.2,.3,.32,.3,mar)
  for(let j=0;j<5;j++)at(u+s*w/4,FLOOR+h*(j+.5)/5,.18,w*.42,h/5-.07,.05,doorM)
  at(u+s*.07,FLOOR+h*.48,.23,.035,.2,.035,brass)
 }
 at(u,FLOOR+h/2,.17,.03,h,.04,bronze);at(u,FLOOR+h+.13,.2,w+.6,.18,.32,mar);at(u,FLOOR+h+.3,.16,w+.4,.18,.2,vineM);at(u,FLOOR+h+.43,.2,w+.7,.08,.36,mar)
 at(u,FLOOR+h+.46,.06,w*.8,.55,1,mar,gableG)
}
const windowG=(()=>{const f=(w,h,r)=>{const s=new T.Shape();s.moveTo(-w,0);s.lineTo(w,0);s.lineTo(w,h);for(let i=1;i<=20;i++){const t=pi*i/20;s.lineTo(w*Math.cos(t),h+r*Math.sin(t))}s.closePath();return s},o=f(.78,1.6,.78),i=f(.6,1.55,.62);o.holes.push(new T.Path(i.getPoints()));return [new T.ExtrudeGeometry(o,{depth:.2,bevelEnabled:false}),new T.ExtrudeGeometry(i,{depth:.05,bevelEnabled:false})]})()
function face(x,z,L,a,doors=[],windows=[]){
 const co=Math.cos(a),si=Math.sin(a),at=(u,y,v,w,h,d,m,g=cube)=>instance(g,m,x+u*co+v*si,y,z-u*si+v*co,w,h,d,a)
 const gaps=doors.map(u=>[u-.95,u+.95]).sort((p,q)=>p[0]-q[0]),runs=[];let from=-L/2
 for(const [p,q] of gaps){runs.push([from,p]);from=q}runs.push([from,L/2])
 for(const [p,q] of runs)for(const [y,h,d,m] of [[.774,.252,.34,mar],[.95,.1,.2,mar],[1.12,.24,.26,eleM],[1.29,.1,.18,mar],[1.41,.14,.28,vineM],[1.52,.08,.36,mar]])at((p+q)/2,y,0,q-p,h,d*2,m)
 for(const [y,h,d,m] of [[3.62,.08,.17,mar],[3.76,.2,.1,vineM],[3.9,.08,.22,mar],[4.14,.38,.07,danceM],[4.38,.1,.2,mar]])at(0,y,0,L+d,h,d*2,m)
 for(const u of doors)doorway(at,u,1.15,2.3)
 for(const u of windows){at(u,1.56,.0,1,1,1,mar,windowG[0]);at(u,1.6,.06,1,1,1,screenM,windowG[1])}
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
 blockM(8.4,14.2,FLOOR,TOP,s>0?2.5:-3.3,s>0?3.3:-2.5);keepOut(8.4,s>0?2.5:-3.3,14.2,s>0?3.3:-2.5)
 blockM(14.2,25.2,FLOOR,TOP,s>0?4:-4.4,s>0?4.4:-4);keepOut(14.2,s>0?4:-4.4,25.2,s>0?4.4:-4)
 blockM(13.75,14.6,FLOOR,TOP,s>0?1.3:-4,s>0?4:-1.3);keepOut(13.75,s>0?1.3:-4,14.6,s>0?4:-1.3)
 blockM(24.8,25.2,FLOOR,TOP,s>0?1:-4,s>0?4:-1);keepOut(24.8,s>0?1:-4,25.2,s>0?4:-1)
 face(11.3,s*3.3,5.8,s>0?0:pi,[],[0]);face(19.7,s*4.4,11,s>0?0:pi,[-2.7*s,2.7*s],[])
 face(14.2,s*3.85,1.1,-pi/2)
 for(const x of [8.4,14.2,16.1,19.7,23.3])column(x,s*(x<14?3.3:x===14.2?4.4:4.5),.72)
}
blockM(8.4,9.2,FLOOR,TOP,-2.5,2.5);keepOut(8.4,-2.5,9.2,2.5);face(8.4,0,6.6,-pi/2,[],[0])
for(const s of [-1,1]){face(25.2,s*2.72,2.56,pi/2,[],[]);doorway((u,y,v,w,h,d,m,g=cube)=>instance(g,m,25.42+v,y,s*2.7-u,w,h,d,pi/2),0,1.2,2.4)}
// The middle door stands open, under a carved lintel.
blockM(24.8,25.2,FLOOR+2.75,TOP,-1,1)
for(const s of [-1,1]){box(25.26,FLOOR+1.4,s*1.12,.3,2.8,.26,vineM);box(25.3,FLOOR+.18,s*1.12,.4,.36,.36,mar);box(24.3,FLOOR+1.32,s*1.04,.95,2.62,.08,pinkS);for(let j=0;j<5;j++)box(24.3,FLOOR+.3+j*.51,s*.985,.8,.42,.05,doorM)}
box(25.3,FLOOR+2.85,0,.42,.2,2.7,mar);box(25.26,FLOOR+3.04,0,.3,.2,2.5,vineM);box(25.3,FLOOR+3.2,0,.46,.09,2.8,mar);instance(gableG,mar,25.2,FLOOR+3.24,0,1.6,.62,1,pi/2)
// ---- Inside the hall
for(const s of [-1,1]){
 for(const [y,h,d,m] of [[.86,.36,.1,eleM],[1.08,.08,.16,mar],[3.9,.3,.1,danceM],[4.1,.08,.18,mar]])box(19.7,y,s*(4-d/2),10,h,d,m)
 for(let i=0;i<8;i++){const x=15.6+i*1.17;box(x,2.45,s*3.96,.86,2.1,.1,mar);box(x,2.4,s*3.92,.64,1.7,.08,figM);box(x,3.6,s*3.92,.98,.09,.2,mar);box(x,1.36,s*3.92,.98,.08,.2,mar)}
 for(const x of [17,22.4])column(x,s*2.75,.86)
 box(14.66,2.0,s*1.42,.2,2.7,.3,vineM);box(14.68,FLOOR+.18,s*1.42,.3,.36,.38,mar);box(14.64,2.35,s*2.7,.12,1.9,1.5,figM);box(14.66,3.42,s*2.7,.2,.09,1.7,mar)
 for(const [y,h,d,m] of [[.9,.4,.08,eleM],[1.14,.08,.13,mar],[3.75,.26,.08,vineM]])box(11.5,y,s*(2.5-d/2),4.5,h,d,m)
 for(const x of [10.1,11.5,12.9])box(x,2.45,s*2.46,1,1.9,.08,figM)
}
blockM(13.75,14.6,3.35,TOP,-1.3,1.3);box(14.68,3.46,0,.26,.22,3.2,vineM);box(14.7,3.62,0,.36,.09,3.4,mar);box(14.72,3.46,0,.2,.05,2.7,brass)
{const o=scene.children.find(o=>o.geometry?.type==='CircleGeometry'&&o.geometry.parameters.segments===72);for(const [x,k] of [[19.7,.86],[28.5,.6]]){const c=o.clone();c.position.set(slimX(x),deck+FLOOR+.012,0);c.scale.setScalar(k*2.7/o.geometry.parameters.radius);scene.add(c)}}
/* MURTI */
// ---- Ceilings. `roofed` puts a piece in the roof, which the plan view lifts off: 1 is hidden from indoors, 2 is the ceiling itself.
roofed=2
blockM(9.2,13.75,4.3,TOP,-2.5,2.5);blockM(24.8,31.4,4.5,4.7,-4.4,4.4)
for(const s of [-1,1]){blockM(14.2,25.2,4.5,4.7,s>0?2.65:-4.4,s>0?4.4:-2.65);blockM(s<0?14.2:22.35,s<0?17.05:25.2,4.5,4.7,-2.65,2.65)}
{
 // Corbelled dome over the hall: each ring steps in and up, edged with a bead.
 const pts=[[0,6.28],[.32,6.26],[.34,6.1]];for(let i=7;i>=0;i--){const t=(i+1)/9,r=2.6*Math.cos(t*pi/2*.93),y=4.6+1.55*Math.sin(t*pi/2);pts.push([r-.03,y],[r,y-.07],[r+.07,y-.09],[r+.09,y-.02])}
 pts.push([2.6,4.62],[2.6,4.47],[2.72,4.44],[2.8,4.49],[3.78,4.49])
 instance(lathe(pts,72),mar,19.7,0,0)
 for(let j=0;j<3;j++){const t=[.16,.42,.66][j],r=2.6*Math.cos(t*pi/2*.93),y=4.6+1.55*Math.sin(t*pi/2),n=[32,24,14][j];for(let i=0;i<n;i++){const a=i*2*pi/n;instance(pearl,mar,19.7+r*Math.cos(a),y-.08,-r*Math.sin(a),.1,.13,.1)}}
 instance(lathe([[0,-.7],[.05,-.62],[.16,-.5],[.2,-.38],[.12,-.28],[.3,-.12],[.42,0]],24),mar,19.7,6.25,0)
 for(const r of [1.5,1.05,.6])instance(lathe([[r-.09,.06],[r-.06,-.03],[r,-.06],[r+.06,-.03],[r+.09,.06]],48),mar,28.5,4.5,0)
}
// ---- Eaves and parapet follow one outline
const outline=[[8.1,-3.6],[14,-3.6],[14,-4.7],[31.55,-4.7],[31.55,4.7],[14,4.7],[14,3.6],[8.1,3.6]]
roofed=1
instance(loftG(outline,[[-.2,4.46],[.62,4.36],[.68,4.41],[.66,4.5],[.2,4.74],[.02,4.8],[.02,4.86],[.3,4.9],[.32,5.02],[.12,5.06],[.12,5.4],[.26,5.44],[.28,5.54],[.1,5.58],[-.35,5.58],[-.35,5.42]]),mar,0,0,0)
blockM(8.1,14,5.1,5.44,-3.6,3.6);for(const s of [-1,1])blockM(14,31.55,5.1,5.44,s>0?2.7:-4.7,s>0?4.7:-2.7);blockM(14,17,5.1,5.44,-2.7,2.7);blockM(22.4,31.55,5.1,5.44,-2.7,2.7)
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
for(const s of [-1,1]){
 samvarana(15.6,s*3.45,1.15,1.05,5.44,1.15,3)
 // Small domed pavilions between the hall roof and the porch roof.
 const x=25.6,z=s*3.55,r=.72;for(const u of [-1,1])for(const v of [-1,1])instance(colonG,mar,x+u*r*.72,5.44,z+v*r*.72,1.1,.42,1.1)
 box(x,5.5,z,r*2.1,.12,r*2.1,mar);box(x,6.24,z,r*2.4,.1,r*2.4,mar);box(x,6.33,z,r*1.9,.1,r*1.9,mar);instance(cupola,mar,x,6.37,z,r*.88,r*.72,r*.88);instance(kalashG,brass,x,6.37+r*.78,z,.32,.36,.32)
}
// Flag of red, white and red, curling down from its staff. `put` places a piece in the frame of the spire it stands on.
const ribbon=[-1,0,1].map(k=>{
 const f=t=>[-.1-1.25*Math.sin(t*pi*.92),3.5-2.5*t],edge=e=>Array.from({length:33},(_,i)=>{const t=i/32,[x,y]=f(t),[p,q]=f(t-.01),[r,s]=f(t+.01),l=Math.hypot(r-p,s-q);return [x-(s-q)/l*e,y+(r-p)/l*e]})
 const s=new T.Shape();[...edge((k-.5)*.14),...edge((k+.5)*.14).reverse()].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false})})
function banner(put,y,k){
 put(0,y+1.8*k,0,.055*k,3.7*k,.055*k,brass,cube);put(0,y+3.64*k,0,.32*k,.1*k,.32*k,oak,cube);put(0,y+3.72*k,0,.42*k,.05*k,.42*k,brass,cube)
 ribbon.forEach((g,i)=>put(0,y,-.01*k,k,k,k,i===1?mar:dhwaja2,g))
}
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
 banner((u,y,v,...k)=>instance(k[4],k[3],x-.55+u,y,v,k[0],k[1],k[2]),y+9.0+TALLER,1)
}
roofed=0
// ---- Lamps
for(const [x,z] of [[17.7,0],[21.7,0],[28.5,0],[12.9,-1.4],[12.9,1.4]]){const y=x<14?3.5:3.55;box(x,(y+4.6)/2,z,.018,4.6-y,.018,brass);instance(bowl,brass,x,y,z,1.35,1.35,1.35);instance(smooth,flame,x,y+.2,z,.035,.085,.035)}
lift=0
// The first temple's hall lamps go. These burn paler, so the marble reads white indoors.
{shrine.updateMatrixWorld(true);const old=[];shrine.traverse(o=>{if(o.isPointLight&&o.getWorldPosition(new T.Vector3()).x>14)old.push(o)});for(const o of old)o.removeFromParent()}
for(const [x,z,p] of [[17.7,0,60],[21.7,0,60],[28.5,0,16],[19.7,2.9,34],[19.7,-2.9,34],[12.2,0,24]])lanterns.push([slimX(x),deck+3.35,slimZ(z),p,1,.8,.58])
squeeze=null
