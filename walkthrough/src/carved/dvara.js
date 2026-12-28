// ---- The gates of the main temple, after the client's photograph of a carved Jain temple door, in the colours of this project: white marble, pink stone and brass.
// A band of vines runs round the opening. Outside it stand pillars of small niches with dancers, on a guardian under an arch of leaves. The lintel has a seated
// figure in its middle under a deep eave, and over it stands a crest of small shrines that steps down to both sides. The leaves are framed in a grid of sunk
// panels with brass studs, and carry a pierced brass lattice, two rings and a bolt.
// The figures are small sculpture: they are lit live and take no place in the light atlas. Their hollows are darkened once, when the shapes are made.
const sculptM=new T.MeshStandardMaterial({color:0xe9e3d8,roughness:.66,vertexColors:true}),latticeM=new T.MeshStandardMaterial({color:0xd0963a,metalness:.25,roughness:.36}),leafM=new T.MeshStandardMaterial({color:0xcf9270,roughness:.6,vertexColors:true});blooms.push(sculptM,latticeM,leafM)
// The sky would colour these pieces blue in the shade, where the baked stone round them has the warm light of the floor. So they take the strength of the sky light only, in the
// tone of that stone, a little brighter and warmer inside the hall, where the lamps burn. carve.mjs calls this last, because everything in `blooms` is first lit as leaves are.
function dvaraLight(){for(const [m,out,hall] of [[sculptM,'vec3(1.86,1.62,1.32)','vec3(2.12,1.72,1.24)'],[latticeM,'vec3(1.95,1.62,1.12)','vec3(2.1,1.7,1.12)'],[leafM,'vec3(1.5,1.38,1.2)','vec3(1.7,1.45,1.12)']]){
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 dvaraAt;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  #ifdef USE_INSTANCING
  dvaraAt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
  #else
  dvaraAt=(modelMatrix*vec4(transformed,1.)).xyz;
  #endif`)
  s.fragmentShader='varying vec3 dvaraAt;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {vec3 tone=dvaraAt.x>13.08&&dvaraAt.x<23.68&&abs(dvaraAt.z)<4.?${hall}:${out},l=vec3(.3,.5,.2);
   vec3 own=max(material.diffuseContribution,vec3(.001));reflectedLight.indirectDiffuse=own*dot(reflectedLight.indirectDiffuse/own,l)*tone;reflectedLight.indirectSpecular=vec3(dot(reflectedLight.indirectSpecular,l))*tone;}`)}
 m.customProgramCacheKey=()=>'dvara'+out;m.roughness=m===latticeM?.36:.64;m.envMapIntensity=1
}}
// The gate in the middle of each long side of the hall. The client asked for it to be 5 ft (1.524 m) wide in the finished mandir, which is drawn a little larger and
// then brought to size (SLIM in marble.js). It was 2.47 m wide before. DOOR_LEAF is the width of one of its two leaves.
const SIDE_GATE={w:1.524/(1-.3048/24.14),h:2.4},DOOR_LEAF=SIDE_GATE.w/2-.04
const DVARA=(()=>{
 // Each shape is a list of simple solids. x runs along the wall, y up, z out of the wall.
 const chisel=()=>{
  const parts=[],add=g=>{parts.push(g);return g},V=p=>new T.Vector3(p[0],p[1],p[2]??0)
  const ball=(x,y,z,a,b=a,c=a,turn=0,n=8)=>{const g=new T.SphereGeometry(1,n,Math.max(5,n-2));g.scale(a,b,c);if(turn)g.rotateZ(turn);g.translate(x,y,z);add(g)}
  const slab=(x,y,z,w,h,d,turn=0)=>{const g=new T.BoxGeometry(w,h,d);if(turn)g.rotateZ(turn);g.translate(x,y,z);add(g)}
  const rod=(p,q,r,e=r,n=6)=>{const a=V(p),b=V(q),d=b.clone().sub(a),g=new T.CylinderGeometry(e,r,d.length(),n,1);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate(...a.add(b).multiplyScalar(.5).toArray());add(g)}
  const limb=(l,r,e=r)=>{for(let i=1;i<l.length;i++){const f=k=>r+(e-r)*k/(l.length-1);rod(l[i-1],l[i],f(i-1),f(i));ball(l[i][0],l[i][1],l[i][2]??0,f(i)*1.06,undefined,undefined,0,6)}}
  const cord=(l,r,n=12,k=5)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(l.map(V)),n,r,k))
  const ring=(x,y,z,R,r,arc=2*pi,n=18)=>{const g=new T.TorusGeometry(R,r,5,n,arc);g.translate(x,y,z);add(g)}
  const turned=(x,y,z,rows,n=8)=>{const g=new T.LatheGeometry(rows.map(q=>new T.Vector2(...q)),n);g.translate(x,y,z);add(g)}
  // A leafy scroll that curls to the side s.
  const curl=(x,y,z,s,R,r=R*.2)=>{const l=[];for(let i=0;i<=10;i++){const t=i/10,a=-1.7+6.4*t,q=R*(1-.7*t);l.push([x+s*q*Math.cos(a),y+q*Math.sin(a),z])}cord(l,r,16);ball(x,y,z,R*.3,undefined,undefined,0,6)}
  // Standing figure, bent at hip and neck, s high from the feet. m mirrors it. pose: 0 an arm over the head, 1 a fly whisk, 2 folded hands.
  const dancer=(x,y,z,s,pose=0,m=1)=>{
   const P=(a,b,c=0)=>[x+m*a*s,y+b*s,z+c*s],o=(a,b,c,...r)=>ball(...P(a,b,c),r[0]*s,(r[1]??r[0])*s,(r[2]??r[0])*s,m*(r[3]??0),8)
   limb([P(.05,.46,.01),P(.075,.25,.03),P(.04,.03)],.074*s,.036*s);limb([P(-.055,.46,.02),P(-.15,.27,.07),P(-.06,.03,.03)],.074*s,.036*s)
   o(.05,.015,.04,.035,.02,.06);o(-.07,.015,.07,.045,.02,.05)
   o(0,.49,.01,.135,.085,.095);o(.01,.585,.01,.076,.085,.065);o(-.012,.69,.015,.118,.09,.08,.12);o(0,.775,.01,.042,.045,.042)
   o(.028,.85,.03,.062,.074,.064);turned(...P(.034,.895,.02),[[.062*s,0],[.066*s,.02*s],[.045*s,.05*s],[.048*s,.065*s],[.02*s,.11*s],[0,.15*s]],8)
   for(const e of [-1,1])o(.028+e*.058,.83,.02,.018,.032,.02)
   // Belt, necklace, sash and a scarf that swings out on both sides.
   {const g=new T.TorusGeometry(.125*s,.019*s,5,14);g.scale(1,.8,1);g.rotateX(pi/2);g.translate(...P(0,.505,.01));add(g)}
   cord([P(-.07,.755,.065),P(-.012,.665,.108),P(.055,.75,.065)],.011*s,8,4);cord([P(0,.49,.09),P(.02,.36,.09),P(-.01,.22,.07)],.018*s,8,4)
   for(const e of [-1,1])cord([P(e*.10,.50,.02),P(e*.20,.42,0),P(e*.17,.26,0),P(e*.24,.12,0)],.016*s,8,4)
   ring(...P(.028,.86,-.02),.115*s,.014*s)
   const A=.037*s,B=.027*s
   if(pose===0){limb([P(.09,.735,.02),P(.205,.82,.03),P(.10,.985,.03)],A,B);limb([P(-.11,.72,.02),P(-.20,.60,.03),P(-.105,.51,.06)],A,B)}
   if(pose===1){limb([P(.09,.735,.02),P(.18,.61,.05),P(.17,.79,.06)],A,B);limb([P(.17,.79,.06),P(.20,.90,.04)],.014*s,.014*s);o(.215,.965,.03,.038,.085,.03,-.25);limb([P(-.11,.72,.02),P(-.17,.58,.02),P(-.165,.42,.04)],A,B)}
   if(pose===2)for(const e of [-1,1])limb([P(e*.10,.73,.02),P(e*.165,.61,.06),P(e*.02,.665,.12)],A,B)
  }
  // Seated figure in the lotus position, s high.
  const seated=(x,y,z,s)=>{
   const o=(a,b,c,r,t=r,u=r)=>ball(x+a*s,y+b*s,z+c*s,r*s,t*s,u*s)
   slab(x,y+.03*s,z,.86*s,.06*s,.4*s);o(0,.16,.05,.40,.10,.2);for(const e of [-1,1]){o(e*.27,.16,.08,.16,.09,.14);limb([[x+e*.23*s,y+.62*s,z],[x+e*.31*s,y+.40*s,z+.04*s],[x+e*.05*s,y+.25*s,z+.2*s]],.085*s,.06*s);o(e*.125,.80,0,.03,.07,.03)}
   o(0,.42,0,.2,.24,.13);o(0,.59,.01,.27,.105,.12);o(0,.70,.01,.07,.08,.07);o(0,.81,.02,.13,.145,.125);turned(x,y+.90*s,z+.01*s,[[.13*s,0],[.135*s,.03*s],[.09*s,.07*s],[.09*s,.1*s],[.04*s,.17*s],[0,.22*s]],8);ring(x,y+.80*s,z-.05*s,.22*s,.028*s)
  }
  // Small shrine: a base, two posts, an arch with cusps and a stepped roof with a finial. w wide, h to the eave, r the height of the roof.
  const shrine=(x,y,z,w,h,r,d=.1)=>{
   slab(x,y+h/2,z+.01,w*.9,h,.02);slab(x,y+.03*h,z+d/2,w,.06*h,d);slab(x,y+.09*h,z+d*.42,w*.92,.05*h,d*.84)
   for(const e of [-1,1]){const u=x+e*w*.41;rod([u,y+.1*h,z+d*.55],[u,y+.9*h,z+d*.55],w*.045);for(const k of [.14,.36,.6,.84])ball(u,y+k*h,z+d*.55,w*.068,w*.045,w*.068,0,6)}
   const R=w*.36;ring(x,y+h*.93-R*.72,z+d*.6,R,w*.036,pi,14);for(let i=1;i<6;i++){const a=pi*i/6;ball(x+R*.9*Math.cos(a),y+h*.93-R*.72+R*.9*Math.sin(a),z+d*.6,w*.045,undefined,undefined,0,6)}
   slab(x,y+h*.97,z+d*.55,w*1.12,.06*h,d*1.1)
   if(r)for(let i=0;i<4;i++){const k=1-i*.23;slab(x,y+h+r*(.08+i*.17),z+d*.45,w*.96*k,r*.10,d*.9*k);slab(x,y+h+r*(.155+i*.17),z+d*.45,w*.80*k,r*.07,d*.75*k);if(i<3)for(const e of [-1,0,1])ball(x+e*w*.36*k,y+h+r*(.17+i*.17),z+d*.8*k,w*.07*k,r*.06,w*.06*k,0,6)}
   if(r){ball(x,y+h+r*.76,z+d*.45,w*.15,r*.06,w*.15);ball(x,y+h+r*.86,z+d*.45,w*.07,r*.12,w*.07)}
  }
  // One solid of all parts, with the hollows darkened: every corner looks how far the stone round it stands in front.
  const done=(part,soft=.05)=>{
   const pos=[],nor=[];for(let g of parts){if(g.index)g=g.toNonIndexed();for(const v of g.attributes.position.array)pos.push(v);for(const v of g.attributes.normal.array)nor.push(v)}
   const b=[1/0,1/0,-1/0,-1/0];for(let i=0;i<pos.length;i+=3){b[0]=Math.min(b[0],pos[i]);b[1]=Math.min(b[1],pos[i+1]);b[2]=Math.max(b[2],pos[i]);b[3]=Math.max(b[3],pos[i+1])}
   const cell=Math.max(b[2]-b[0],b[3]-b[1])/190,W=Math.ceil((b[2]-b[0])/cell)+1,H=Math.ceil((b[3]-b[1])/cell)+1,top=new Float32Array(W*H)
   for(let i=0;i<pos.length;i+=9){
    const q=[0,3,6].map(k=>[(pos[i+k]-b[0])/cell,(pos[i+k+1]-b[1])/cell,pos[i+k+2]]),[p0,p1,p2]=q,D=(p1[0]-p0[0])*(p2[1]-p0[1])-(p2[0]-p0[0])*(p1[1]-p0[1]);if(Math.abs(D)<1e-6)continue
    const lo=k=>Math.max(0,Math.floor(Math.min(...q.map(p=>p[k])))),hi=(k,n)=>Math.min(n-1,Math.ceil(Math.max(...q.map(p=>p[k]))))
    for(let y=lo(1);y<=hi(1,H);y++)for(let x=lo(0);x<=hi(0,W);x++){const s=((x-p0[0])*(p2[1]-p0[1])-(p2[0]-p0[0])*(y-p0[1]))/D,t=((p1[0]-p0[0])*(y-p0[1])-(x-p0[0])*(p1[1]-p0[1]))/D;if(s<-.02||t<-.02||s+t>1.02)continue;const z=p0[2]+s*(p1[2]-p0[2])+t*(p2[2]-p0[2]);if(z>top[y*W+x])top[y*W+x]=z}
   }
   const col=new Float32Array(pos.length),look=[...Array(24)].map((_,i)=>{const a=i*2.39996,r=soft*Math.sqrt((i+.5)/24);return [r*Math.cos(a)/cell,r*Math.sin(a)/cell+.25*soft/cell]})
   for(let i=0;i<pos.length;i+=3){
    const x=(pos[i]-b[0])/cell,y=(pos[i+1]-b[1])/cell;let sum=0;for(const [u,v] of look){const X=Math.round(x+u),Y=Math.round(y+v);if(X>=0&&Y>=0&&X<W&&Y<H)sum+=Math.min(1,Math.max(0,top[Y*W+X]-pos[i+2]-.004)/(soft*.7))}
    const k=Math.max(.3,1-1.1*sum/look.length)*(1+.1*Math.min(0,nor[i+1]));col.set([k,k*(.93+.07*k),k*(.86+.14*k)],i)
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));if(part)g.userData.part=part;return g}
  return {add,ball,slab,rod,limb,cord,ring,turned,curl,dancer,seated,shrine,done}
 }
 const make=(f,part,soft)=>{const c=chisel();f(c);return c.done(part,soft)}
 // A niche of the pillars, 1 wide and 1.25 high, for each pose and side.
 const niche=(pose,m)=>make(c=>{c.shrine(0,0,0,.92,1.12,0,.24);c.dancer(0,.15,.13,.88,pose,m);for(const e of [-1,1]){c.curl(e*.33,1.0,.13,e,.075);c.ball(e*.29,.2,.12,.05,.09,.05)}c.slab(0,1.19,.12,1.06,.05,.27);for(let i=0;i<7;i++)c.ball((i-3)*.15,1.235,.2,.055,.03,.05,0,6)},undefined,.09)
 // The guardian at the foot of the pillar, 1 wide and 1.9 high, between two small attendants under an arch of leaves.
 const guardian=m=>make(c=>{
  c.slab(0,.95,.01,1,1.9,.02);c.slab(0,.04,.14,1.06,.08,.3);c.slab(0,.11,.13,.98,.06,.27);for(let i=0;i<9;i++)c.ball((i-4)*.115,.16,.22,.055,.03,.04,0,6)
  c.dancer(0,.17,.17,1.3,1,m);c.dancer(-m*.34,.17,.13,.52,2,m);c.dancer(m*.36,.17,.12,.46,0,-m)
  for(const e of [-1,1]){c.rod([e*.45,.16,.12],[e*.45,1.3,.12],.032);for(const y of [.2,.5,.8,1.08,1.28])c.ball(e*.45,y,.12,.05,.034,.05,0,6)}
  for(let i=0;i<=8;i++){const a=pi*i/8,u=.43*Math.cos(a),v=1.36+.36*Math.sin(a);c.curl(u,v,.15,u<0?-1:1,.075,.018);if(i<8){const q=pi*(i+.5)/8;c.ball(.33*Math.cos(q),1.36+.27*Math.sin(q),.16,.032,.032,.032,0,6)}}
  c.ring(0,1.36,.13,.36,.02,pi,20);c.ring(0,1.36,.13,.50,.02,pi,20);c.slab(0,1.87,.14,1.06,.06,.3);for(const e of [-1,1])c.curl(e*.42,1.76,.13,-e,.055)
 },'dvarapala',.10)
 // The seated figure of the lintel, 1 wide and about 1.5 high.
 const patron=make(c=>{c.shrine(0,0,0,.92,1.02,.42,.3);c.seated(0,.16,.17,.66)},undefined,.09)
 // The crest, 3.4 wide and .92 high: nine small shrines with figures, in steps, with scrolls between them and leaves along the edge. Its back plate is a piece of its own.
 const STEPS=[[0,.52,.46,.42],[.46,.36,.42,.26],[.81,.32,.31,.23],[1.12,.28,.24,.18],[1.39,.25,.18,.14]]
 const edge=(()=>{const half=[[1.66,.04],[1.66,.2]],lobe=(b,k)=>{const [p,q]=half.at(-1),l=Math.hypot(b[0]-p,b[1]-q);for(let i=1;i<=7;i++){const t=i/7,o=k*Math.sin(pi*t);half.push([p+(b[0]-p)*t+(b[1]-q)/l*o,q+(b[1]-q)*t-(b[0]-p)/l*o])}}
  for(const [a,b,k] of [[1.44,.31,.04],[1.18,.40,.04],[.9,.53,.05],[.58,.67,.05],[.24,.83,.05],[.04,.93,.03]])lobe([a,b],k);return half})()
 const plate=(()=>{const s=new T.Shape([...edge,...edge.slice().reverse().map(([x,y])=>[-x,y])].map(p=>new T.Vector2(...p)));return new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false})})()
 const crest=make(c=>{
  c.slab(0,.025,.09,3.42,.05,.18);for(let i=0;i<38;i++)c.ball((i-18.5)*.09,.058,.16,.036,.018,.026,0,6)
  STEPS.forEach(([x,w,h,r],i)=>{for(const e of i?[-1,1]:[1]){
   c.shrine(e*x,.065,.02,w,h,r,i?.13:.17);const f=h*.76;if(i%2)c.dancer(e*x,.065+h*.13,.09,f*1.02,i===1?0:2,-e);else c.seated(e*x,.065+h*.13,i?.09:.11,i?f*.86:f*.98)
   if(!i)for(const q of [-1,1])c.dancer(q*.205,.12,.1,.24,1,q)}})
  for(const e of [-1,1]){
   // The rim of the plate, with leaves standing along it.
   c.cord(edge.slice(1).map(([x,y])=>[e*(x-.012),y-.015,.045]),.02,110,5)
   for(let i=4;i<edge.length-1;i+=3.5){const k=Math.floor(i),[x,y]=edge[k],[X,Y]=edge[k+1],a=Math.atan2(Y-y,x-X);c.ball(e*(x-.02),y-.05,.05,.02,.036,.02,-e*a*.5,6);c.ball(e*x,y+.018,.045,.02,.034,.02,-e*a*.6,6)}
   for(const [x,y,R] of [[.36,.80,.04],[.44,.70,.035],[.66,.63,.04],[.80,.585,.03],[1.0,.47,.035],[1.12,.43,.028],[1.3,.33,.03],[.27,.56,.07],[.25,.70,.05],[.62,.50,.055],[.62,.38,.06],[.61,.22,.05],[.94,.36,.052],[.94,.23,.055],[.95,.11,.04],[1.225,.25,.045],[1.225,.14,.045],[1.51,.17,.05],[1.53,.09,.035]]){c.curl(e*x,y,.07,e,R);c.ball(e*(x+R*.3),y+R*1.35,.06,R*.35,R*.6,R*.35,-e*.4,6)}
   c.turned(e*1.62,.06,.09,[[.05,0],[.06,.02],[.035,.05],[.07,.09],[.075,.12],[.04,.17],[.03,.19],[.012,.26],[0,.27]],10)}
 },'gateCrest',.055)
 // The lion face of the threshold, about 1 wide.
 const lion=make(c=>{
  c.ball(0,.48,.05,.36,.34,.2,0,12);c.ball(0,.36,.2,.17,.13,.14,0,10);c.ball(0,.44,.33,.06,.045,.05);c.slab(0,.2,.2,.36,.05,.14);for(let i=0;i<6;i++)c.rod([(i-2.5)*.06,.28,.3],[(i-2.5)*.06,.2,.3],.022,.008,5)
  for(const e of [-1,1]){c.ball(e*.15,.53,.2,.085,.08,.07);c.ball(e*.15,.53,.255,.038);c.cord([[e*.05,.62,.2],[e*.16,.68,.21],[e*.28,.6,.14]],.03,8);c.ball(e*.22,.36,.17,.11,.09,.09);c.curl(e*.42,.62,.06,e,.13);c.curl(e*.46,.34,.05,e,.12);c.curl(e*.38,.12,.05,e,.10);c.curl(e*.2,.86,.06,e,.10)}
  c.ball(0,.86,.08,.07,.13,.06)
 },'lion',.10)
 // Half of the brass lattice, .36 x .72, its inner edge at x = 0: a frame with four-leaved openings.
 const lattice=(()=>{const c=chisel(),n=5,k=.66/n;for(const [x,y,w,h] of [[.18,.345,.36,.03],[.18,-.345,.36,.03],[.345,0,.03,.72],[.006,0,.012,.72]])c.slab(x,y,.02,w,h,.04)
  for(let i=0;i<3;i++)for(let j=0;j<n;j++){const x=i*k,y=(j-(n-1)/2)*k,arc=i?2*pi:pi;const g=new T.TorusGeometry(k*.36,.0095,5,14,arc);if(!i)g.rotateZ(-pi/2);g.translate(x,y,.02);c.add(g)
   for(const e of i?[-1,1]:[1])for(const f of [-1,1]){c.rod([x+e*k*.22,y+f*k*.22,.02],[x+e*k*.5,y+f*k*.5,.02],.0095,.0095,5);if(i<2||e<0)c.ball(x+e*k*.5,y+f*k*.5,.026,.019,.019,.014,0,6)}}
  const g=c.done('lattice');g.deleteAttribute('color');return g})()
 // A ring on a lotus boss, and the bolt with its lock.
 const metal=f=>{const c=chisel();f(c);const g=c.done();g.deleteAttribute('color');return g}
 const handle=metal(c=>{for(let i=0;i<8;i++){const a=i*pi/4;c.ball(.045*Math.cos(a),.045*Math.sin(a),.01,.026,.015,.012,a,6)}c.ball(0,0,.02,.026,.026,.025);c.ring(0,-.07,.035,.065,.0095)})
 const bolt=metal(c=>{c.rod([-.33,0,.03],[.33,0,.03],.014,.014,8);for(const x of [-.3,-.12,.12,.3])c.slab(x,0,.02,.03,.055,.05);c.ball(-.34,0,.03,.022);c.ball(.34,0,.03,.022);c.ring(0,-.045,.045,.03,.008);c.slab(0,-.115,.045,.085,.09,.035);c.ball(0,-.16,.045,.042,.02,.018)})
 // One leaf of a door, W x H, from its lower middle: a grid of sunk panels with a lotus in each.
 const leaf=(W,H,cols,rows)=>make(c=>{const b=.075,cw=(W-b)/cols,ch=(H-b)/rows
  c.slab(0,H/2,.004,W-.02,H-.02,.012);for(let i=0;i<=cols;i++)c.slab(b/2+i*cw-W/2,H/2,.024,b,H,.052);for(let j=0;j<=rows;j++)c.slab(0,b/2+j*ch,.022,W,b,.048)
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const x=b/2+(i+.5)*cw-W/2,y=b/2+(j+.5)*ch,R=Math.min(cw,ch)-b
   for(const [w,h,u,v] of [[cw-b-.03,.012,0,(ch-b)/2-.02],[.012,ch-b-.03,(cw-b)/2-.02,0]])for(const e of [-1,1])c.slab(x+e*u,y+e*v,.012,w,h,.018)
   for(let k=0;k<8;k++){const a=k*pi/4;c.ball(x+.24*R*Math.cos(a),y+.24*R*Math.sin(a),.012,.13*R,.062*R,.02,a,6)}
   c.ball(x,y,.018,.085*R,.085*R,.022,0,8)}
 },undefined,.05)
 return {leaves:{closed:leaf(DOOR_LEAF,2.35,2,7),open:leaf(.95,2.6,2,6)},niches:[0,1,2].map(p=>[-1,1].map(m=>niche(p,m))),guardians:[-1,1].map(guardian),patron,crest,plate,lion,lattice,handle,bolt}
})()
// Live pieces that carry no shade of their own.
const plainly=g=>{const o=new T.BufferGeometry().copy(g);o.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(o.attributes.position.count*3).fill(1),3));return o},beadS=plainly(new T.SphereGeometry(1,10,7))
// A leaf W wide and h high, its middle at u and its face at v, with brass studs where the bars cross.
function panelled(at,u,y0,v,shape,W,h,cols,rows){
 const b=.075,cw=(W-b)/cols,ch=(h-b)/rows;at(u,y0,v,1,1,1,leafM,shape)
 for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++)at(u-W/2+b/2+i*cw,y0+b/2+j*ch,v+.049,.021,.021,.017,latticeM,pearl)
}
// A gate of w x h at height y0. `at` draws in the frame of the wall: u along it, v out of it. o: pier is the width of the pillars, lintel and crest the heights over the opening,
// vine the width of the band round the opening, closed draws the two leaves in it. only: 1 or -1 draws the pillar on that side alone, where the gate shares the other one with its neighbour;
// the eave then ends at the shared pillar, the crest stands over the opening, and a small pot crowns the pillar.
function dvara(at,w,h,y0,{pier=.42,vine=.19,lintel=.32,crest=.92,closed=true,only=0}={}){
 const e=w/2,top=y0+h,Y=top+lintel,full=e+vine+.05+pier,tall=Math.min(.47,pier*1.18),low=.31+1.9*tall,n=Math.round((h+lintel-.11-low)/(pier*1.15)),step=(h+lintel-.11-low)/n
 for(const s of [-1,1]){
  const V=e+vine/2,X=e+vine+.05+pier/2,k=s<0?0:1
  at(s*(e+.018),y0+h/2,.13,.036,h,.26,mar);at(s*V,y0+(h+.16)/2,.1,vine-.03,h+.16,.2,vineM);at(s*(e+vine+.02),y0+h/2,.12,.04,h,.24,mar)
  for(let i=0,m=Math.round(h/.1);i<m;i++)at(s*(e+vine+.02),y0+(i+.5)*h/m,.245,.017,.026,.017,sculptM,beadS)
  at(s*V,y0+.13,.14,vine+.03,.26,.28,mar);at(s*V,y0+.13,.283,.13,.17,.02,rosetteM)
  if(only&&s!==only)continue
  // The pillar: its base, the guardian, and the niches up to the eave.
  at(s*X,y0+(h+lintel)/2,.05,pier,h+lintel,.1,mar)
  for(const [y,t,g,d,m] of [[.05,.1,.05,.32,mar],[.17,.14,0,.28,eleM],[.265,.05,.04,.31,mar]])at(s*X,y0+y,d/2,pier+g,t,d,m)
  at(s*X,y0+.29,.09,pier*.98,tall,.62,sculptM,DVARA.guardians[k])
  for(let i=0;i<n;i++)at(s*X,y0+low+i*step,.09,pier*.94,step/1.27,.48,sculptM,DVARA.niches[(i+(s>0?1:0))%3][k])
 }
 // Lintel: two carved bands over the opening, the seated figure in the middle, small bells and the deep eave.
 const L=2*(e+vine);at(0,top+.018,.13,w+.07,.036,.26,mar);at(0,top+(lintel-.05)*.32+.02,.1,L,(lintel-.05)*.5,.2,vineM);at(0,top+(lintel-.05)*.6+.02,.125,L,.028,.25,mar);at(0,top+(lintel-.05)*.82+.01,.1,L,(lintel-.05)*.34,.2,danceM)
 at(0,top-.08,.17,.34,(lintel+.06)/1.44,.5,sculptM,DVARA.patron)
 const near=e+vine+.03,E=only?full+.05+near:2*full+.1,mid=only*(full+.05-near)/2;at(mid,Y-.05,.18,E-.08,.04,.36,mar);at(mid,Y-.005,.22,E+(only?0:.02),.05,.44,mar);at(mid,Y+.035,.19,E-.1,.035,.38,mar)
 for(let i=0,m=Math.round(E/.115);i<m;i++)at(mid+(i+.5)*E/m-E/2,Y-.045,.415,.03,.038,.03,sculptM,beadS)
 // Crest, on a field of pink stone so that the white carving is seen in the shade too.
 const kx=(only?2*near:E)/3.44,ky=crest/.98;at(0,Y+.05,.2,kx,ky,1,pinkS,DVARA.plate);at(0,Y+.05,.235,kx,ky,1,sculptM,DVARA.crest);at(0,Y+.05+.90*ky,.30,.1,.1,.1,brass,kalashG)
 if(only){at(only*(full-pier/2),Y+.09,.2,pier*.8,.08,.2,mar);at(only*(full-pier/2),Y+.13,.2,.17,.2,.17,mar,kalashG)}
 if(!closed)return
 at(0,y0+h/2,.1,w,h,.12,pinkS)
 for(const s of [-1,1]){panelled(at,s*(DOOR_LEAF/2+.004),y0+.04,.16,DVARA.leaves.closed,DOOR_LEAF,2.35,2,7);fittings(at,0,y0+h*.56,.205,s,.74)}
 at(0,y0+h*.56-.335,.205,.78,.9,1,latticeM,DVARA.bolt);at(0,y0+.02,.16,w,.04,.3,mar)
}
// The brass on one leaf, s to the right or the left of the edge u where the leaves meet: half the lattice on a dark board, and a ring.
const latticeL=(()=>{const g=DVARA.lattice.clone(),p=g.attributes.position,n=g.attributes.normal;g.userData={...DVARA.lattice.userData}
 for(let i=0;i<p.count;i++){p.setX(i,-p.getX(i));n.setX(i,-n.getX(i))}
 for(let i=0;i<p.count;i+=3)for(const a of [p,n]){const v=[a.getX(i+1),a.getY(i+1),a.getZ(i+1)];a.setXYZ(i+1,a.getX(i+2),a.getY(i+2),a.getZ(i+2));a.setXYZ(i+2,...v)}
 return g})()
function fittings(at,u,y,v,s,k=1){at(u+s*.182*k,y,v+.004,.35*k,.71*k,.02,bronze);at(u,y,v+.01,k,k,1,latticeM,s<0?latticeL:DVARA.lattice);at(u+s*(.36*k+.12),y+.06,v,1.05,1.05,1,latticeM,DVARA.handle)}
// It stays slim, so that the platform keeps the size the client chose (mandir-size).
// The threshold of a gate that stands on the edge of a platform H high, whose face is at v: a round lotus step between two lion faces, on a half-round stone.
const lotusStepG=plainly(lathe([[.0,0],[.33,0],[.35,.05],[.31,.1],[.24,.15],[.22,.2],[.27,.27],[.33,.36],[.35,.42],[.36,.46],[.36,.5],[0,.5]],28)),moonG=plainly(lathe([[0,0],[.62,0],[.62,.03],[.58,.045],[.56,.045],[.54,.06],[0,.06]],36))
function threshold(at,v,H){
 at(0,0,v,1,1,1,sculptM,moonG);at(0,.05,v-.06,.72,(H-.1)/.5,.72,sculptM,lotusStepG);at(0,H-.025,v,1.9,.05,.34,mar)
 for(let i=0;i<9;i++){const a=pi*(i+.5)/9;at(.223*Math.cos(a),.37,v-.06+.223*Math.sin(a),.034,.09,.034,sculptM,beadS)}
 for(const s of [-1,1]){at(s*.66,.32,v-.045,.56,.5,.12,mar);at(s*.66,.08,v+.01,.44,.47,.24,sculptM,DVARA.lion)}
}
