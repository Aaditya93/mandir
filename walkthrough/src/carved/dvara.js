// ---- The gates of the main temple, after the client's photograph of a carved Jain temple door, in the colours of this project: white marble, pink stone and brass.
// A band of vines runs round the opening. Outside it stand pillars of small niches with dancers, on a guardian under an arch of leaves. The lintel has a seated
// figure in its middle under a deep eave, and over it stands a crest of small shrines that steps down to both sides. The leaves carry a brass tree of life, after a second picture from the client.
// The figures are small sculpture: they are lit live and take no place in the light atlas. Their hollows are darkened once, when the shapes are made.
const sculptM=new T.MeshStandardMaterial({color:0xe9e3d8,roughness:.66,vertexColors:true}),latticeM=new T.MeshStandardMaterial({color:0xd0963a,metalness:.25,roughness:.36}),leafM=new T.MeshStandardMaterial({color:0xc07465,roughness:.6,vertexColors:true});blooms.push(sculptM,latticeM,leafM)
// The sky would colour these pieces blue in the shade, where the baked stone round them has the warm light of the floor. So they take the strength of the sky light only, in the
// tone of that stone, a little brighter and warmer inside the hall, where the lamps burn. carve.mjs calls this last, because everything in `blooms` is first lit as leaves are.
function dvaraLight(){for(const [m,out,hall] of [[sculptM,'vec3(1.86,1.62,1.32)','vec3(4.1,3.55,2.85)'],[latticeM,'vec3(1.95,1.62,1.12)','vec3(2.1,1.7,1.12)'],[leafM,'vec3(1.5,1.38,1.2)','vec3(1.7,1.45,1.12)']]){
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 dvaraAt;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  #ifdef USE_INSTANCING
  dvaraAt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
  #else
  dvaraAt=(modelMatrix*vec4(transformed,1.)).xyz;
  #endif`)
  s.fragmentShader='varying vec3 dvaraAt;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {vec3 tone=dvaraAt.x>13.08&&dvaraAt.x<23.68&&abs(dvaraAt.z)<4.||dvaraAt.y>${(RISE+.3).toFixed(2)}&&dvaraAt.y<${(deckTop-1).toFixed(2)}&&abs(dvaraAt.z)<5.6?${hall}:${out},l=vec3(.3,.5,.2);
   vec3 own=max(material.diffuseContribution,vec3(.001));reflectedLight.indirectDiffuse=own*dot(reflectedLight.indirectDiffuse/own,l)*tone;reflectedLight.indirectSpecular=vec3(dot(reflectedLight.indirectSpecular,l))*tone;}`)}
 m.customProgramCacheKey=()=>'dvara'+out;m.roughness=m===latticeM?.36:.64;m.envMapIntensity=1
}
liveFinish()}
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
   const flat=parts.map(g=>g.index?g.toNonIndexed():g),run=k=>{const all=new Float32Array(flat.reduce((n,g)=>n+g.attributes[k].array.length,0));let n=0;for(const g of flat){all.set(g.attributes[k].array,n);n+=g.attributes[k].array.length}return all},pos=run('position'),nor=run('normal')
   const b=[1/0,1/0,-1/0,-1/0];for(let i=0;i<pos.length;i+=3){b[0]=Math.min(b[0],pos[i]);b[1]=Math.min(b[1],pos[i+1]);b[2]=Math.max(b[2],pos[i]);b[3]=Math.max(b[3],pos[i+1])}
   const cell=Math.max(b[2]-b[0],b[3]-b[1])/190,W=Math.ceil((b[2]-b[0])/cell)+1,H=Math.ceil((b[3]-b[1])/cell)+1,top=new Float32Array(W*H)
   for(let i=0;i<pos.length;i+=9){
    const ax=(pos[i]-b[0])/cell,ay=(pos[i+1]-b[1])/cell,az=pos[i+2],bx=(pos[i+3]-b[0])/cell,by=(pos[i+4]-b[1])/cell,bz=pos[i+5],cx=(pos[i+6]-b[0])/cell,cy=(pos[i+7]-b[1])/cell,cz=pos[i+8]
    const ux=bx-ax,uy=by-ay,vx=cx-ax,vy=cy-ay,D=ux*vy-vx*uy;if(Math.abs(D)<1e-6)continue
    const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(W-1,Math.ceil(Math.max(ax,bx,cx))),y1=Math.min(H-1,Math.ceil(Math.max(ay,by,cy)))
    for(let y=Math.max(0,Math.floor(Math.min(ay,by,cy)));y<=y1;y++)for(let x=x0;x<=x1;x++){const s=((x-ax)*vy-vx*(y-ay))/D,t=(ux*(y-ay)-(x-ax)*uy)/D;if(s<-.02||t<-.02||s+t>1.02)continue;const z=az+s*(bz-az)+t*(cz-az);if(z>top[y*W+x])top[y*W+x]=z}
   }
   const col=new Float32Array(pos.length),L=24,U=new Float64Array(L),V=new Float64Array(L),deep=soft*.7;for(let i=0;i<L;i++){const a=i*2.39996,r=soft*Math.sqrt((i+.5)/L);U[i]=r*Math.cos(a)/cell;V[i]=r*Math.sin(a)/cell+.25*soft/cell}
   for(let i=0;i<pos.length;i+=3){
    const x=(pos[i]-b[0])/cell,y=(pos[i+1]-b[1])/cell,z=pos[i+2];let sum=0;for(let j=0;j<L;j++){const X=Math.round(x+U[j]),Y=Math.round(y+V[j]);if(X>=0&&Y>=0&&X<W&&Y<H){const d=(top[Y*W+X]-z-.004)/deep;if(d>0)sum+=d<1?d:1}}
    const k=Math.max(.3,1-1.1*sum/L)*(1+.1*Math.min(0,nor[i+1]));col[i]=k;col[i+1]=k*(.93+.07*k);col[i+2]=k*(.86+.14*k)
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
 // The lion face at the foot of the steps before a side gate, about 1 wide.
 const lion=make(c=>{
  c.ball(0,.48,.05,.36,.34,.2,0,12);c.ball(0,.36,.2,.17,.13,.14,0,10);c.ball(0,.44,.33,.06,.045,.05);c.slab(0,.2,.2,.36,.05,.14);for(let i=0;i<6;i++)c.rod([(i-2.5)*.06,.28,.3],[(i-2.5)*.06,.2,.3],.022,.008,5)
  for(const e of [-1,1]){c.ball(e*.15,.53,.2,.085,.08,.07);c.ball(e*.15,.53,.255,.038);c.cord([[e*.05,.62,.2],[e*.16,.68,.21],[e*.28,.6,.14]],.03,8);c.ball(e*.22,.36,.17,.11,.09,.09);c.curl(e*.42,.62,.06,e,.13);c.curl(e*.46,.34,.05,e,.12);c.curl(e*.38,.12,.05,e,.10);c.curl(e*.2,.86,.06,e,.10)}
  c.ball(0,.86,.08,.07,.13,.06)
 },'lion',.10)
 const metal=(f,part)=>{const c=chisel();f(c);const g=c.done(part);g.deleteAttribute('color');return g}
 // The doors, after the client's picture: a brass tree of life that grows across both leaves of rose stone colour, with its trunk where they meet, so each leaf carries half of it. Under it an elephant among scrolls,
 // over it a cusped arch. The long handles stand where the trunk divides. x runs from the edge where the leaves meet, to the side s. Each leaf is a carved board and the brass on it.
 const treeOf=(W,H,s)=>{
  const a=W/.732,b=H/2.35,X=u=>s*u*a,Y=v=>v*b
  const board=make(c=>{
   c.slab(s*W/2,H/2,.004,W-.01,H-.01,.012);for(const [u,v,w,h] of [[.016,H/2,.032,H],[W-.032,H/2,.064,H],[W/2,.05,W,.1],[W/2,H-.034,W,.068]])c.slab(s*u,v,.022,w,h,.046)
   for(let i=0,n=Math.round(W/.045);i<n;i++)c.ball(s*(i+.5)*W/n,.05,.046,.016,.03,.012,0,6);for(let i=0,n=Math.round(H/.06);i<n;i++)c.ball(s*(W-.032),(i+.5)*H/n,.046,.018,.024,.012,0,6)
   c.slab(s*W/2,.125,.016,W-.08,.018,.03)
   // The arch: five cusps on this half, from a slender column at the side to the middle.
   const R=W-.10,P=k=>{const q=k*pi/2/4.5;return [R*Math.cos(q),H-.62+.50*Math.sin(q)]};let last=null
   for(let k=0;k<5;k++){const p=P(k),q=k<4?P(k+1):[.0,H-.10],l=[];for(let i=0;i<=6;i++){const t=i/6,o=.030*Math.sin(pi*t),d=Math.hypot(q[0]-p[0],q[1]-p[1]);l.push([s*Math.max(.034,p[0]+(q[0]-p[0])*t+(q[1]-p[1])/d*o),p[1]+(q[1]-p[1])*t-(q[0]-p[0])/d*o,.02])}c.cord(l,.013,10);if(k)c.ball(s*p[0],p[1],.024,.017,.017,.014,0,6)}
   c.rod([s*R,.16,.018],[s*R,H-.62,.018],.013);for(const v of [.2,.62,1.05,1.48,H-.64])c.ball(s*R,v,.02,.022,.016,.018,0,6)
   for(const [u,v,r] of [[W-.115,H-.13,.034],[W-.12,H-.24,.03],[W-.24,H-.105,.026],[W-.105,H-.35,.022]])c.curl(s*u,v,.018,s,r)
   // Scrolls over the elephant.
   for(const [u,v,r,e] of [[.20,.66,.055,-1],[.33,.72,.065,1],[.47,.66,.055,1],[.57,.75,.045,1],[.27,.86,.05,-1],[.41,.88,.055,1],[.54,.90,.042,1],[.34,1.01,.042,-1],[.47,1.03,.04,1],[.58,.36,.034,1],[.59,.52,.038,1]]){c.curl(X(u),Y(v),.016,s*e,r*a);c.ball(X(u+e*r*.9),Y(v+r*.9),.018,.013,.028,.012,-s*e*.7,6)}
   c.cord([[X(.24),Y(.56),.014],[X(.36),Y(.80),.014],[X(.44),Y(.95),.014],[X(.42),Y(1.08),.014]],.010);c.cord([[X(.56),Y(.60),.014],[X(.50),Y(.78),.014],[X(.56),Y(1.0),.014]],.009)
   // The elephant walks to the middle with its trunk up.
   const E=(u,v,z=.02)=>[X(.40+u),Y(.145+v),z],o=(u,v,z,p,q,r,m=0)=>c.ball(...E(u,v,z),p*a,q*b,r,s*m,10)
   o(0,.255,.02,.125,.088,.045);o(.075,.245,.02,.078,.088,.043);o(-.145,.305,.03,.058,.064,.044);o(-.105,.295,.060,.034,.052,.014,.2)
   c.limb([E(-.185,.29,.04),E(-.215,.21,.045),E(-.250,.215,.045),E(-.262,.30,.045),E(-.238,.35,.045)],.025,.011);c.limb([E(-.18,.255,.06),E(-.215,.262,.07)],.008,.004)
   for(const [u,r] of [[-.085,.030],[-.030,.026],[.070,.026],[.118,.031]]){c.limb([E(u,.19,.025),E(u-.004,.09,.027),E(u,.012,.025)],r,r*.86);o(u,.010,.03,.034,.014,.03)}
   c.cord([E(.150,.28),E(.178,.20),E(.172,.12)],.007);o(.172,.105,.02,.010,.02,.01);o(.005,.285,.046,.070,.062,.026);for(let i=0;i<7;i++){const q=pi*i/6;o(.005+.075*Math.cos(q),.268-.055*Math.sin(q),.066,.009,.009,.008)}o(.005,.355,.03,.05,.016,.03)
  },'tree door',.045)
  const brassTree=metal(c=>{
   const z=.040,p=(u,v,k=z)=>[X(u),Y(v),k],along=(l,r,e,leaves,from=.2)=>{
    const q=new T.CatmullRomCurve3(l.map(([u,v])=>new T.Vector3(...p(u,v)))),n=9;c.limb(q.getPoints(n).map(v=>[v.x,v.y,v.z]),r,e)
    for(let i=0;i<leaves;i++){
     const t=from+(1-from)*(i+.6)/leaves,g=q.getPoint(Math.min(1,t)),d=q.getTangent(Math.min(1,t)),m=i%2?1:-1,w=i===leaves-1?0:m*.95,ux=d.x*Math.cos(w)-d.y*Math.sin(w),uy=d.x*Math.sin(w)+d.y*Math.cos(w),L=(i===leaves-1?.03:.052)+.012*((i*.618)%1)
     const x=g.x+ux*L,y=g.y+uy*L;if(s*x<.034||s*x>W-.08||y>H-.10)continue
     c.rod([g.x,g.y,z],[x,y,z],.0036,.0036,4);c.ball(x+ux*.024,y+uy*.024,z+.002,.0175,.034,.007,Math.atan2(-ux,uy),6)
    }}
   // Trunk with two strands, and its roots.
   c.limb([p(.052,.36),p(.058,.62),p(.046,.92),p(.042,1.20),p(.046,1.46)],.036,.022);c.cord([p(.075,.34,.066),p(.066,.62,.068),p(.056,.92,.064),p(.052,1.42,.056)],.007,16);c.cord([p(.040,.36,.068),p(.050,.70,.068),p(.036,1.0,.062),p(.040,1.42,.056)],.006,16)
   for(const [l,r] of [[[[.056,.40],[.10,.25],[.18,.175],[.27,.155]],.026],[[[.052,.38],[.075,.24],[.11,.16]],.024],[[[.046,.36],[.042,.22],[.045,.15]],.022]])c.limb(l.map(q=>p(...q)),r,.007)
   along([[.10,.26],[.15,.33],[.20,.44]],.007,.004,4,.3)
   along([[.046,1.38],[.18,1.53],[.40,1.56],[.61,1.45]],.018,.005,13);along([[.30,1.555],[.46,1.44],[.55,1.29],[.53,1.12]],.010,.004,9);along([[.20,1.54],[.32,1.40],[.38,1.27],[.35,1.16]],.009,.004,7,.35)
   along([[.046,1.46],[.15,1.70],[.35,1.79],[.61,1.72]],.016,.005,13);along([[.34,1.785],[.46,1.70],[.52,1.62],[.61,1.60]],.008,.004,6)
   along([[.044,1.52],[.10,1.82],[.26,1.98],[.48,1.95]],.014,.005,12);along([[.14,1.88],[.24,1.86],[.36,1.90],[.46,1.86]],.007,.004,6)
   along([[.042,1.56],[.052,1.88],[.10,2.06],[.22,2.13]],.012,.005,9);along([[.044,1.60],[.09,1.70],[.17,1.80],[.22,1.90]],.007,.004,5)
   for(const [u,v] of [[.60,1.38],[.47,2.02],[.36,1.09]]){for(let i=0;i<6;i++){const q=i*pi/3;c.ball(X(u)+.018*Math.cos(q),Y(v)+.018*Math.sin(q),z,.015,.009,.008,q,6)}c.ball(...p(u,v,z+.006),.010)}
   // A bird on the second branch.
   {const [u,v]=[.47,1.83];c.ball(...p(u,v,z+.008),.034*a,.020*b,.014,s*.35,8);c.ball(...p(u-.032,v+.022,z+.010),.014,.014,.012);c.rod(p(u-.044,v+.022,z+.01),p(u-.062,v+.018,z+.01),.005,.001,5);c.limb([p(u+.025,v-.008,z+.008),p(u+.075,v-.028,z+.006)],.010,.004)}
   // The handle: a turned bar on two lotus bosses.
   {const u=X(.155),y=Y(.93);c.turned(u,y,.092,[[0,-.02],[.014,-.012],[.012,0],[.020,.03],[.012,.055],[.015,.075],[.021,.15],[.024,.22],[.021,.29],[.015,.365],[.013,.385],[.022,.41],[.012,.44],[.014,.452],[0,.46]],12);for(const h of [.03,.41]){c.rod([u,y+h,.02],[u,y+h,.092],.011,.011,8);for(let i=0;i<8;i++){const q=i*pi/4;c.ball(u+.030*Math.cos(q),y+h+.030*Math.sin(q),.034,.018,.011,.010,q,6)}c.ball(u,y+h,.04,.018,.018,.014)}}
  },'brass tree')
  return [board,brassTree]
 }
 const pair=(W,H)=>[-1,1].map(s=>treeOf(W,H,s))
 return {trees:{closed:pair(DOOR_LEAF,2.35),open:pair(.95,2.6)},niches:[0,1,2].map(p=>[-1,1].map(m=>niche(p,m))),guardians:[-1,1].map(guardian),patron,crest,plate,lion,make}
})()
// Live pieces that carry no shade of their own.
const plainly=g=>{const o=new T.BufferGeometry().copy(g);o.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(o.attributes.position.count*3).fill(1),3));return o},beadS=plainly(new T.SphereGeometry(1,10,7))
// One leaf of a door at height y0 with its face at v: `u` is the edge where the two leaves meet, and the leaf lies on the side s of it.
function treeLeaf(at,u,y0,v,trees,s){const [board,tree]=trees[s<0?0:1];at(u,y0,v,1,1,1,leafM,board);at(u,y0,v,1,1,1,latticeM,tree)}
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
 for(const s of [-1,1])treeLeaf(at,s*.004,y0+.04,.16,DVARA.trees.closed,s)
 at(0,y0+.02,.16,w,.04,.3,mar)
}
