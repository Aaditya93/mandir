// ---- Festival layer: painted colour, flowers, cloth, palms, fountains and the land around the site.
// Nothing here takes a place in the light atlas. Paint is a surface pattern (material.userData.paint, added in carveLight), and everything else
// uses plant, unlit or see-through materials, so this file can change without a new bake.
const chance=(s=>()=>(s=s*16807%2147483647)/2147483647)(4711)
const cloth=o=>{const m=new T.MeshStandardMaterial({roughness:.75,side:T.DoubleSide,...o});blooms.push(m);return m}
const coral=cloth({color:0xee4a1c}),frondGreen=cloth({color:0x5d8a34}),frondDry=cloth({color:0xa98a4a}),dyed=cloth({color:0xffffff,vertexColors:true})
// Masses of blossom: the leaf card in flower colours.
const bloomCard=(r,g,b)=>{const m=leafCards[0].clone();m.color.setRGB(r,g,b);leafCards.push(m);return m},flameCard=bloomCard(2.6,.30,.06)
const hue=h=>new T.Color(h).toArray()
const GENDA=[hue(0xff7a0c),hue(0xffbe1a)],YELLOW=hue(0xf6b012),WHITE=hue(0xf7f1e4),ORANGE=hue(0xf0690a),LEAF=hue(0x3d6b25)
// Loose triangles with a colour each, gathered into one mesh per place.
// The v of a corner says what it is: 0 to 1 a petal, -2 to -1 a leaf from stalk to tip (u is then -1 to 1 across it).
const SMALL_HEADS=typeof LOW!=='undefined'&&LOW
function fabric(){const p=[],c=[],own=[],uv=[];return {heads:[],tri(a,b,d,k,at=[0,0,0,0,0,0]){p.push(...a,...b,...d);c.push(...k,...k,...k);own.push(...Array(9).fill(NaN));uv.push(...at)},
 // A corner with its own facing, shade and place on the petals: [point, normal, colour, u, v].
 soft(...q){for(const [a,n,k,u,v] of q){p.push(...a);own.push(...n);c.push(...k);uv.push(u,v)}},quad(a,b,d,e,k){this.tri(a,b,d,k);this.tri(a,d,e,k)},done(M){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('normal',new T.Float32BufferAttribute(own,3));if(M)g.applyMatrix4(M)
 const n=g.attributes.normal;g.deleteAttribute('normal');g.computeVertexNormals();const flat=g.attributes.normal;for(let i=0;i<n.count;i++)if(!isNaN(n.getX(i)))flat.setXYZ(i,n.getX(i),n.getY(i),n.getZ(i))
 const o=new T.Mesh(g,dyed);o.castShadow=o.receiveShadow=true;scene.add(o)
 // The flower heads of one place are one set of instances, each with its own colour.
 if(this.heads.length){const q=new T.InstancedMesh(head,dyed,this.heads.length),k=new T.Color();this.heads.forEach(([m,c],i)=>{q.setMatrixAt(i,M?m.premultiply(M):m);q.setColorAt(i,k.setRGB(...c))});q.castShadow=q.receiveShadow=true;q.layers.enable(2);scene.add(q)}}}}
// ---- Marigold garlands: strings of flower heads, orange and yellow with a white head now and then.
// One head: a ball of eight tiers of petals. Each tier ends in a ruffled lip and tucks in under the next, where it is dark. y runs along the string.
const head=(()=>{
 const p=[],n=[],c=[],u=[],x=[],N=SMALL_HEADS?9:16,TIERS=SMALL_HEADS?5:8,rows=2*TIERS+1
 for(let row=0;row<rows;row++)for(let i=0;i<=N;i++){
  const e=i%N,tier=row>>1,lip=row%2,q=Math.min(1,Math.max(0,(row+(lip?.25:0))/(rows-1))),t=pi*(.045+.91*q),a=(e+(tier%2)*.5)*2*pi/N,ruffle=e%2?1:-1,odd=Math.sin(e*5.3+tier*2.7)*.6+Math.sin(e*2.1+tier*4.4)*.4
  const R=lip?1+.030*ruffle+.040*odd:.80+.02*odd,y=.80*Math.cos(t)*R+(lip?(q<.5?.05:-.05)*(1+ruffle*.7):0),r=Math.sin(t)*R
  p.push(r*Math.cos(a),y,r*Math.sin(a));const m=lip?0:(q<.5?-.5:.5),l=Math.hypot(r,y*1.2+m)||1;n.push(r/l*Math.cos(a),(y*1.2+m)/l,r/l*Math.sin(a))
  const v=lip?1.10+.10*odd:.34;c.push(v,v*(lip?1:.62),v*(lip?1:.45));u.push(e*2/N+tier*.13,.10+.80*q)
  if(row&&i){const A=(row-1)*(N+1)+i-1,B=A+1,D=A+N+1,C=D+1;x.push(A,B,C,A,C,D)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(x);return g})()
const strung=(s=>()=>(s=s*16807%2147483647)/2147483647)(9173)
function rope(out,line,r=.055){
 const curve=new T.CatmullRomCurve3(line.map(p=>new T.Vector3(...p))),L=curve.getLength(),n=Math.max(1,Math.round(L/(r*1.5))),up=new T.Vector3(0,1,0),spin=new T.Quaternion(),q=new T.Quaternion()
 // No two heads are the same size, and none sits quite straight on the string.
 for(let i=0;i<n;i++){const h=(i>>0)%14,k=h===13?WHITE:GENDA[+(h>6)],s=r*1.12*(.92+.18*strung()),t=curve.getTangentAt((i+.5)/n);t.x+=.22*(strung()-.5);t.z+=.22*(strung()-.5);q.setFromUnitVectors(up,t.normalize()).multiply(spin.setFromAxisAngle(up,strung()*6.28))
  const tone=.90+.18*strung();out.heads.push([new T.Matrix4().compose(curve.getPointAt((i+.5)/n),q,new T.Vector3(s,s*.98,s)),[k[0]*tone,k[1]*tone*(.94+.12*strung()),k[2]*tone]])}
}
const sag=(a,b,d,n=8)=>Array.from({length:n+1},(_,i)=>{const t=i/n;return [0,1,2].map(k=>a[k]+(b[k]-a[k])*t-(k===1?d*4*t*(1-t):0))})
// A tassel: a short strand that ends in a fuller head and two mango leaves.
function tassel(out,[x,y,z],l,r=.055,u=1,v=0){
 rope(out,[[x,y,z],[x,y-l*.5,z],[x,y-l,z]],r);rope(out,[[x,y-l,z],[x,y-l-r*1.6,z]],r*1.7)
 // Five mango leaves, each folded along its rib and bent outwards.
 for(let e=0;e<5;e++){const a=e*1.2566+x*3+z,c=Math.cos(a),q=Math.sin(a),L=r*(4.6+.9*((e*3)%5)/5),w=r*.62,at=(t,k)=>{const o=r*(.25+1.5*t*t+.3*t),W=w*Math.pow(Math.sin(pi*Math.min(1,.12+.86*t)),.8)*k;return [x+c*o-q*W,y-l-r*1.3-L*t*(1-.10*t)+Math.abs(k)*w*.22,z+q*o+c*W]}
  for(let i=0;i<4;i++)for(const k of [-1,1]){const t0=i/4,t1=(i+1)/4,A=at(t0,0),B=at(t0,k),C=at(t1,k),D=at(t1,0);out.tri(A,B,C,LEAF,[0,-2+t0*.98,k,-2+t0*.98,k,-2+t1*.98]);out.tri(A,C,D,LEAF,[0,-2+t0*.98,k,-2+t1*.98,0,-2+t1*.98])}}
}
// Swags along a beam from a to b, with a tassel where they meet.
function festoon(out,a,b,n,d,l,r=.055){
 const P=i=>a.map((v,k)=>v+(b[k]-v)*i/n),L=Math.hypot(b[0]-a[0],b[2]-a[2]),u=(b[0]-a[0])/L,v=(b[2]-a[2])/L
 for(let i=0;i<=n;i++){if(i<n)rope(out,sag(P(i),P(i+1),d),r);if(l)tassel(out,P(i),i===0||i===n?l*1.7:l,r,u,v)}
}
{
 // The main gate, front and back. The second gate hangs its own, in gate.js.
 for(const x of [ROAD_GATE]){const o=fabric();for(const z of [19.0,17.0]){festoon(o,[x-2.4,7.06,z],[x+2.4,7.06,z],5,.5,.75,.085);for(const s of [-1,1])for(const k of [-.26,0,.26])tassel(o,[x+s*GATE_PIER.u+k,7.4,z+(z>18?.02:-.02)],1.9-Math.abs(k)*1.4,.075)}o.done()}
 // The dining hall's gate wears the same garlands, at its own size.
 {const o=fabric(),x=60.99,C=DINING.z;festoon(o,[x,4.86,C-1.45],[x,4.86,C+1.45],5,.27,.4,.05);for(const s of [-1,1])for(const k of [-.27,0,.27])tassel(o,[x,4.98,C+s*1.9+k],1.05-Math.abs(k)*1.4,.045);o.done()}
 // The porch of the temple: front and both sides, under the eave.
 onShip(true)
 const q=fabric(),y=deck+4.28;festoon(q,[31.45,y,-4.4],[31.45,y,4.4],7,.42,.42);for(const s of [-1,1])festoon(q,[26,y,s*4.55],[31.2,y,s*4.55],4,.42,.42)
 for(const s of [-1,1])festoon(q,[19.7-.72,deck+3.03,s*4.64],[19.7+.72,deck+3.03,s*4.64],3,.10,.10,.026)
 // The two side porches, under the eave.
 for(const s of [-1,1])festoon(q,[17.8,y,s*8.77],[21.6,y,s*8.77],4,.3,.34);q.done(squeeze0)
 // The gate of the mandir inside the boat, on both faces.
 {const o=fabric(),y=BOWSTAIR.low+2.26;for(const z of [HOLD.door+.35,HOLD.door-.33])festoon(o,[ENTRY.x-ENTRY.gate+.04,y,z],[ENTRY.x+ENTRY.gate-.04,y,z],3,.10,.10,.026);o.done()}
 onShip(false)
 // Each shrine on the roof.
 for(const [cx,cz,co,si] of porches){const o=fabric(),at=(u,y,v)=>[cx+u*co+v*si,TERRACE+y,cz-u*si+v*co];festoon(o,at(-1.5,3.34,3.12),at(1.5,3.34,3.12),5,.13,.2,.04);o.done()}
}
// ---- Gulmohar: flame trees in the garden court and along the road, in place of plain green.
for(const [i,[x,z]] of courtTrees.entries())if(i%4===1){
 leafSpots.length=0;tree(x,z,1.75,1.15);const spots=[...leafSpots]
 for(let k=0;k<330;k++){const [u,y,v]=spots[Math.floor(chance()*spots.length)],X=u-x,Y=y-1.15-1.8,Z=v-z,l=Math.hypot(X,Y,Z)||1,o=.12+.3*chance(),e=.75+.5*chance();instance(spray,flameCard,u+X/l*o,y+Math.max(0,Y/l)*o+.05,v+Z/l*o,e,e*.8,e,chance()*6.28,chance()*2-1);if(k%2)instance(star,coral,u+X/l*(o+.3),y+Math.max(-.1,Y/l)*(o+.3)+.2,v+Z/l*(o+.3),.1,.1,.1,chance()*6.28,chance()-.5)}
}
// ---- Date palms, the tree of Kutch: along the far side of the road, and behind and beside the buildings.
const frond=(()=>{
 const v=[],at=t=>[t,.42*Math.sin(t*2.1)-.62*t*t],w=t=>.23*Math.pow(Math.sin(pi*Math.min(1,.12+.88*t)),.6)
 for(let i=0;i<15;i++){const t=.1+.9*i/15,[x,y]=at(t),[X,Y]=at(Math.min(1,t+.035)),l=w(t);for(const s of [-1,1])v.push(x,y,0,X,Y,0,x+l*.75+.03,y-.10*l-.03,s*l)}
 for(let i=0;i<5;i++){const [x,y]=at(i/5),[X,Y]=at((i+1)/5);v.push(x,y,-.012,X,Y,0,x,y,.012)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.computeVertexNormals()
 // Leaflets are lit as one soft crown, not as separate blades.
 const n=g.attributes.normal;for(let i=0;i<n.count;i++){const y=Math.abs(n.getY(i))+.5,l=Math.hypot(n.getX(i),y,n.getZ(i));n.setXYZ(i,n.getX(i)/l,y/l,n.getZ(i)/l)}
 return g
})()
function palm(x,z,h){
 const lean=(chance()-.5)*.05
 instance(branches,bark,x,h/2,z,.17,h,.17,chance()*6,lean)
 for(let y=.35;y<h;y+=.42)instance(branches,bark,x,y,z,.215,.1,.215)
 for(let i=0;i<30;i++){const t=i/30,l=(2.5+.6*chance())*(1-.25*t);instance(frond,i<4?frondDry:frondGreen,x,h-.12+.3*t,z,l,l,l,i*2.4,-.75+1.75*t)}
}
for(let x=GATE-40;x<149;x+=8)if(Math.abs(x-GATE)>3)palm(x+1+chance(),30.6+chance()*.8,6.2+chance()*2.2)
for(let x=-24;x<131;x+=12)palm(x+chance()*3,backLine(x)-2.6-chance()*2,8.5+chance()*2.6)
for(const z of [-13,-5,3,11])for(const x of [-67,139])palm(x,z+chance()*3,7+chance()*2)
// ---- Water: arching jets in the ship's lake and in the pool of the garden court
{
 const spout=waterJet(),foam=waterFoam()
 // One jet, one metre long and high: a thin stream that breaks up towards the end.
 const jet=(()=>{const v=[],n=26,N=5,ringAt=i=>{const t=i/n,x=t,y=4*t*(1-t),r=.013+.02*t*t*(1+.6*Math.sin(i*2.3));return Array.from({length:N},(_,j)=>{const a=j*2*pi/N;return [x,y+r*Math.cos(a),r*Math.sin(a)]})};const core=[],mid=i=>[i/n,4*i/n*(1-i/n),0];for(let i=0;i<n;i++){const A=ringAt(i),B=ringAt(i+1),a=mid(i),b=mid(i+1);for(let j=0;j<N;j++){const k=(j+1)%N;v.push(...A[j],...A[k],...B[k],...A[j],...B[k],...B[j]);core.push(...a,...a,...b,...a,...b,...b)}}
  for(let i=0;i<46;i++){const t=.45+.6*chance(),x=t,y=Math.max(0,4*t*(1-t))+(chance()-.5)*.12,z=(chance()-.5)*.13*t,s=.007+.01*chance();v.push(x-s,y-s,z,x+s,y-s,z,x,y+s,z+s);core.push(...Array.from({length:3},()=>[x,y,z]).flat())}
   // The drops know their own corners, so the shader can round them off. Not in uv: the simpler shape for far away (steady.js) is chosen by it.
   const uvs=new Float32Array(v.length/3*2);for(let i=n*N*6;i<v.length/3;i+=3)uvs.set([0,0,1,0,.5,1],2*i)
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.setAttribute('corner',new T.BufferAttribute(uvs,2));g.setAttribute('core',new T.Float32BufferAttribute(core,3));g.computeVertexNormals();g.userData.part='jet';return g})()
 const splash=(x,y,z,r)=>{for(let i=0;i<3;i++)instance(rippleRing,foam,x,y+.012+.002*i,z,r*(.4+.42*i),1,r*(.4+.42*i))}
 const rippleRing=new T.RingGeometry(.86,1,28);rippleRing.rotateX(-pi/2)
 const throwJet=(x,z,l,h,a,y=.3)=>{instance(jet,spout,x,y,z,l,h,1.1,a);splash(x+l*Math.cos(a),y-.03,z-l*Math.sin(a),.2)}
 // The rows of jets along the sides and the two falls on the rock are gone: the client's picture of the carved mountain has still water there.
 // A crown of jets in each corner, where the water is widest.
 for(const x of [2.7,42.9])for(const z of [-6.7,6.7]){for(let i=0;i<12;i++)throwJet(x,z,1.05,2.2,i*pi/6);for(let i=0;i<6;i++)throwJet(x,z,.35,3.5,i*pi/3)}
 // The garden pool: four low jets from the corners towards the canopy.
 const [a0,b0]=court.p0,[a1,b1]=court.p1;for(const [x,z,q] of [[a0,b0,-pi/4],[a1,b0,-3*pi/4],[a0,b1,pi/4],[a1,b1,3*pi/4]])throwJet(x+.35*Math.cos(q),z-.35*Math.sin(q),.95,1.1,q,.24)
}
// ---- The land: low hills on the horizon, so the plain has an edge
{
 for(const [R,h,c,seed] of [[262,19,0x8f9a86,0],[246,10,0x84906f,3]]){
  const v=[],n=220,y=i=>{const a=i/n*2*pi+seed;return h*(.34+.30*Math.sin(a*3+.6)+.2*Math.sin(a*7+2)+.13*Math.sin(a*17)+.08*Math.sin(a*41+1))},p=(i,k)=>{const a=i/n*2*pi;return [45+R*Math.cos(a),k?Math.max(1,y(i%n)):-1,R*Math.sin(a)]}
  for(let i=0;i<n;i++){const [A,B,C,D]=[p(i,0),p(i+1,0),p(i+1,1),p(i,1)];v.push(...A,...B,...C,...A,...C,...D)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals()
  const o=new T.Mesh(g,new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));o.material.color.multiplyScalar(.8);scene.add(o)
  // Woods and bare slopes, and spurs with light on one side. The foot lies in haze.
  o.material.customProgramCacheKey=()=>'hill';o.material.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 hillAt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n hillAt=position;')
   s.fragmentShader='varying vec3 hillAt;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {float a=atan(hillAt.z,hillAt.x-45.)*250.,y=hillAt.y,n=sin(a*.11+1.7*sin(a*.043+y*.3))*sin(y*.55+2.*sin(a*.07)),m=sin(a*.53+2.*sin(y*.9+a*.17))*sin(y*1.7+1.6*sin(a*.31)),spur=sin(a*.21+y*.35+1.2*sin(a*.06));
   diffuseColor.rgb*=(1.+.16*n+.09*m+.10*spur)*mix(vec3(1.),vec3(1.10,1.,.84),clamp(.5+.8*n,0.,1.));diffuseColor.rgb=mix(vec3(.33,.36,.34),diffuseColor.rgb,smoothstep(-1.,8.,y));}`)}
 }
}
// ---- Lamp flames are drops, pale at the wick and orange at the tip.
flame.shape=(()=>{const g=lathe([[0,-1],[.42,-.86],[.72,-.55],[.8,-.22],[.68,.15],[.42,.55],[.18,.95],[0,1.45]],14),p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const t=(p.getY(i)+1)/2.45;c.push(1,.78-.52*t,.36*Math.pow(1-t,2)+.02)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g})()
flame.vertexColors=true;flame.color.set(0xffc070).multiplyScalar(2.1)
// The heart of a flame is far brighter than its skin, so it glows in the picture; at the wick it is thin and blue.
flame.customProgramCacheKey=()=>'flame';flame.onBeforeCompile=s=>{
 s.vertexShader='varying float hot,rise;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 {mat4 q=modelMatrix;
 #ifdef USE_INSTANCING
 q=modelMatrix*instanceMatrix;
 #endif
 vec3 k=vec3(dot(q[0].xyz,q[0].xyz),dot(q[1].xyz,q[1].xyz),dot(q[2].xyz,q[2].xyz)),n=normalize(mat3(q)*(normal/k)),at=(q*vec4(transformed,1.)).xyz,to=normalize(cameraPosition-at);rise=(position.y+1.)/2.45;hot=abs(dot(normalize(n.xz+1e-5),normalize(to.xz+1e-5)));}`)
 s.fragmentShader='varying float hot,rise;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {float core=smoothstep(.35,.95,hot)*smoothstep(1.,.35,rise)*smoothstep(-.02,.22,rise);diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.95,.62,.34),vec3(5.2,2.9,.95),core);diffuseColor.rgb=mix(vec3(.30,.36,.9),diffuseColor.rgb,smoothstep(.0,.14,rise));}`)}
// Light of the flame on what is closest to it: the inside of its bowl, and the stone round a small lamp. Two soft discs that only add light.
{
 const glow=(kind,r)=>{const m=new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});m.customProgramCacheKey=()=>'glow'+kind;m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','{float d=length(vGlow)*'+(kind?'3.2':'1.2')+';diffuseColor.rgb=vec3(1.,.46,.13)*'+(kind?'.42':'1.5')+'/(1.+9.*d*d)*smoothstep(1.,.25,length(vGlow));}').replace('void main() {','varying vec2 vGlow;\nvoid main() {');s.vertexShader='varying vec2 vGlow;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vGlow=position.xz/'+r.toFixed(3)+';')};return m}
 const inside=lathe([[.165,.118],[.1,.074],[.03,.054],[0,.053]],14),pool=new T.CircleGeometry(.95,24).rotateX(-pi/2),own=[...batches.values()].filter(b=>b.g===bowl&&b.m===brass).flatMap(b=>b.items),small=own.filter(m=>Math.hypot(m.elements[0],m.elements[1],m.elements[2])<.42)
 const lay=(g,m,list,low)=>{if(!list.length)return;const o=new T.InstancedMesh(g,m,list.length),t=new T.Matrix4();list.forEach((q,i)=>o.setMatrixAt(i,t.copy(q).multiply(new T.Matrix4().makeTranslation(0,low,0))));o.castShadow=o.receiveShadow=false;o.userData.glow=true;o.computeBoundingSphere();scene.add(o)}
 lay(inside,glow(0,.17),own,.002);lay(pool,glow(1,.95),small,-.112)
}
for(const [k,b] of [...batches])if(b.m===flame)b.g=flame.shape
// ---- Paint. Each string runs in the surface's shader with its place in the world (wPos), its facing (wNor) and its own colour.
// The colours are pigments used on Kutchi boats, doors and temple ceilings: indigo, vermilion, saffron, maroon, gold and lime white.
const pigments='const vec3 IND=vec3(.018,.035,.16),VER=vec3(.42,.035,.018),SAF=vec3(.80,.30,.02),MAR=vec3(.195,.017,.014),GLD=vec3(.76,.49,.155),LIM=vec3(.82,.74,.58),OXB=vec3(.16,.014,.012),MAD=vec3(.24,.020,.022);'
for(const m of [timber,timberLight])m.userData.paint='{'+pigments+`
 float y=wPos.y-${RISE},s=rUv.x,px=max(fwidth(y)+.35*fwidth(s),.0008),wood=clamp(dot(fin.tint,vec3(.333)),.62,1.35);
 // Every board is a little different; the seams between boards are caulked dark.
 float row=floor(y/.2003),run=s/3.4+row*.37,board=fract(sin(dot(vec2(row,floor(run)),vec2(127.1,311.7)))*4375.5),e1=(.5-abs(fract(y/.2003)-.5))*.2003,e2=(.5-abs(fract(run)-.5))*3.4;
 float seam=max((1.-smoothstep(.0035,.0035+px,e1))*clamp(.009/px,0.,1.),(1.-smoothstep(.002,.002+px,e2))*clamp(.006/px,0.,1.));
 wood*=(.90+.20*board)*(1.-.45*seam);vec3 c=diffuseColor.rgb*(.80+.40*board)*mix(vec3(1.),vec3(1.10,1.,.86),fract(board*7.3))*(1.-.62*seam);vec3 bare=c;
 // Painted by hand: no line is quite straight.
 y+=(.0045*sin(s*2.3+1.3*sin(s*.9))+.0022*sin(s*9.1))*clamp(.02/px,0.,1.);
 #define LINE(a,b) (smoothstep(a-px,a+px,y)*(1.-smoothstep(b-px,b+px,y)))
 // Oxblood below, as boats are painted against the sea.
 c=mix(c,OXB*wood,1.-smoothstep(.72-px,.72+px,y));
 // A row of white and red teeth under the middle strake.
 {float t=abs(fract(s/.42)-.5)*2.,h=(y-3.58)/.4,e=px/.4;float row=step(0.,h)*step(h,1.);float tooth=smoothstep(-e*2.,e*2.,h-t);c=mix(c,mix(VER,LIM,tooth)*wood,row);}
 c=mix(c,GLD*wood,LINE(3.5,3.58));
 // The painted wale: gold lotuses on indigo, with a vermilion lozenge between them.
 float band=LINE(WALE0,WALE1);
 if(band>0.){
  float z=(WALE1-WALE0)/1.14,S=s/z,Y=(y-.5*(WALE0+WALE1))/z;px/=z;vec2 q=vec2((fract(S/1.7)-.5)*1.7,Y),k=vec2((fract(S/1.7+.5)-.5)*1.7,Y);
  vec3 w=IND;w=mix(w,GLD,petals(q,8.,.10,.43,.62,px));w=mix(w,VER,petals(q,8.,.15,.36,.34,px));w=mix(w,LIM,disc(q,.10,px));w=mix(w,VER,disc(q,.055,px));
  w=mix(w,GLD,1.-smoothstep(-px,px,abs(abs(length(q)-.465))-.012));
  float d=abs(k.x)*.75+abs(k.y);w=mix(w,GLD,1.-smoothstep(-px,px,d-.27));w=mix(w,VER,1.-smoothstep(-px,px,d-.21));w=mix(w,LIM,1.-smoothstep(-px,px,d-.07));
  px*=z;w=mix(w,LIM,LINE(WALE0,WALE0+.045)+LINE(WALE1-.045,WALE1));
  c=mix(c,w*wood,band);
 }
 float painted=smoothstep(.0,.03,length(c-bare));diffuseColor.rgb=c;roughnessFactor=clamp(mix(.33+.10*board,.50,painted)+fin.wear+.3*seam,.05,1.);
 #undef LINE
}`.replaceAll('WALE0','6.09').replaceAll('WALE1',(deck-.75).toFixed(2))
// The marble of the temple: only the ceilings of the porches are painted, and the carved bands of the hall gilded. Walls and pillars stay white, and so does the ceiling of the hall since the lotus of lotus.js hangs there.
// The wall with the three doors stands in a recess of the hall (TRIO in marble.js), so the paint begins at its face there.
const indoors='wPos.x>(abs(wPos.z)<'+slimZ(TRIO.room).toFixed(2)+'?'+(slimX(TRIO.wall)+.01).toFixed(2)+':13.40)&&wPos.x<23.57&&abs(wPos.z)<3.99&&wPos.y>'+(deckTop+.66).toFixed(2)
const HALL=(deckTop+4.385).toFixed(3)
// The flat ceilings of the two side porches are painted like it.
const SIDE_CEILING='wNor.y<-.4&&abs(wPos.x-18.48)<2.1&&abs(wPos.z)>4.45&&abs(wPos.z)<8.3&&wPos.y>'+(deckTop+4.47).toFixed(2)+'&&wPos.y<'+(deckTop+4.72).toFixed(2)
mar.userData.paint='if(wPos.y>'+HALL+'&&wPos.y<'+(deckTop+6.4).toFixed(2)+'&&abs(wPos.z)<4.45&&wPos.x>23.78&&wPos.x<30.28||'+SIDE_CEILING+'){'+pigments+`
 vec2 c=wPos.xz-vec2(18.48,0.);float px=max(length(fwidth(wPos)),.0008);vec3 v=diffuseColor.rgb;
 float brush=clamp(dot(fin.tint,vec3(.333)),.6,1.4)*(1.+.07*sin(wPos.x*9.+4.*sin(wPos.z*5.))*sin(wPos.z*11.+3.*sin(wPos.x*7.)));
 if(wNor.y<-.4){
  // Flat ceilings: lotus coffers in a red and gold frame.
  bool porch=wPos.x>23.78;vec2 o=porch?wPos.xz-vec2(27.174,0.):c;float cell=porch?1.1:1.06;vec2 q=(fract(o/cell+.5)-.5)*cell,id=floor(o/cell+.5);
  v=IND;v=mix(v,GLD,petals(q,8.,.08,.40,.62,px));v=mix(v,LIM,petals(q,8.,.12,.34,.36,px));v=mix(v,VER,disc(q,.09,px));
  float b=max(abs(q.x),abs(q.y));v=mix(v,MAD,smoothstep(-px,px,b-.445));v=mix(v,GLD,smoothstep(-px,px,b-cell*.5+.03));
 }
 // Gold leaf where the drawing is gold, matt pigment with brush marks everywhere else.
 float leaf=1.-smoothstep(.06,.30,distance(v,GLD));gild=.46*leaf;roughnessFactor=mix(.74,.42,leaf);diffuseColor.rgb=v*mix(1.,brush,.85);bumpiness*=.6;
}`
for(const m of [vineM,danceM])m.userData.paint='if('+indoors+'){diffuseColor.rgb=vec3(.72,.485,.185);gild=.7;}'
// The mandir inside the hull is white marble with thin gilt lines (lower.js), after the pictures of it, with a gilt heart in the lotuses of its ceiling, and behind its idols a maroon wall with gilt lotuses.
const below='wPos.y<'+(deckTop-.7).toFixed(2)+'&&wPos.x>'+(HOLD.room[1][0]-.05).toFixed(2)+'&&wPos.x<'+(HOLD.end+.02).toFixed(2)+'&&abs(wPos.z)<'+(HOLD.wall+.02)+''
rosetteM.userData.paint='if('+below+`&&wNor.y<-.5){vec2 c=(rUv-.5)*1.6;float px=max(length(fwidth(wPos)),.0008),r=length(c),line=0.,rose=0.;
 for(int i=0;i<3;i++){float k=float(i),a0=.10+.16*k,a1=.34+.17*k;vec2 q=i==1?mat2(.9239,.3827,-.3827,.9239)*c:c;float outer=petals(q,8.,a0,a1,.80,px),inner=petals(q,8.,a0+.014,a1-.022,.70,px);line=max(line,outer-inner);rose+=inner*.22*(1.-smoothstep(a0,a1,r));}
 float g=max(line,max(disc(c,.07,px),max(1.-smoothstep(.006,.006+px,abs(r-.72)),1.-smoothstep(.007,.007+px,abs(max(abs(c.x),abs(c.y))-.76)))));
 diffuseColor.rgb=mix(mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.,.72,.66),clamp(rose,0.,.6)),vec3(.72,.485,.185),g);gild=.7*g;}`
// The edges of the arches are white with one gilt line, and so are the beads in the domes, which hang too high to mirror any light.
const chalk='diffuseColor.rgb=vec3(.80,.77,.72);metalnessFactor=0.;roughnessFactor=.45;'
const satin='diffuseColor.rgb=vec3(.80,.50,.17);metalnessFactor=.55;' // Half metal: it stays gold where there is nothing bright to mirror.
archM.userData.paint=satin+'if(abs(fract(rUv.y*2.+.25)-.5)>.14){'+chalk+'}'
giltM.userData.paint=satin+'if('+below+'&&wPos.y>'+(LOWER.ceiling).toFixed(2)+'&&length(vec2(mod(wPos.x-('+LOWER.first.toFixed(3)+')+'+(LOWER.bay/2).toFixed(3)+','+LOWER.bay.toFixed(3)+')-'+(LOWER.bay/2).toFixed(3)+',wPos.z))>.7&&!(wPos.z>4.8&&wPos.x>19.5)){'+chalk+'}' // Not on the lamps and rails of the stair, which lies beyond the wall at the same height.
altarM.userData.paint=`{vec3 t=normalize(cross(vec3(0.,1.,0.),wNor));float px=max(length(fwidth(wPos)),.0008);vec2 p=vec2(dot(wPos,t),wPos.y)/.26,q=(fract(p)-.5)*.26,k=(fract(p+.5)-.5)*.26;
 float g=max(petals(q,8.,.012,.074,.55,px),petals(k,4.,.008,.050,.55,px));vec2 d=abs(fract(vec2(p.x+p.y,p.x-p.y))-.5);g=max(g,1.-smoothstep(.006,.006+px*5.,.5-max(d.x,d.y)));
 diffuseColor.rgb=mix(vec3(.135,.010,.014),vec3(.80,.47,.13),g*clamp(1.6-px/.012,.25,1.));gild=.75*g*step(px,.012);}`
// The carved panels are white on white, with a warm tone in the hollows. The inlaid band: maroon lozenges with an indigo one between them.
figM.userData.paint='if('+below+'||'+indoors+'){ground=vec3(.40,.30,.22);}'
inlayM.userData.paint=`if(abs(wNor.y)<.5){vec3 t=normalize(cross(vec3(0.,1.,0.),wNor));float px=max(length(fwidth(wPos)),.0008),u=dot(wPos,t)/.052,h=rUv.y;vec2 q=vec2((fract(u)-.5)*.052,(rUv.y-.5)*.09);float k=mod(floor(u),2.);
 float d=abs(q.x)+abs(q.y)-.0215,in1=(1.-smoothstep(-px,px,d))*clamp(.03/px,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,k>.5?vec3(.030,.040,.17):vec3(.24,.022,.030),in1*.92);}`
// Doors and window frames in maroon, like the gates, picked out in ochre. The soil in the planters stays brown.
oak.userData.paint='if(abs(wNor.y)<.6&&!(!tall&&wPos.y<1.6&&wPos.x>49.3&&wPos.x<57.9&&wPos.z>-26.&&wPos.z<-.9)){float v=clamp(dot(diffuseColor.rgb,vec3(.33))/.09,.7,1.35);diffuseColor.rgb=vec3(.195,.017,.014)*v;}'
// Tiled dado along the galleries: indigo flowers on white, with an ochre edge.
sand.userData.paint='if(abs(wNor.y)<.5){'+pigments+`
 vec3 t=normalize(cross(vec3(0.,1.,0.),wNor));float px=max(length(fwidth(wPos)),.0008);vec2 p=vec2(dot(wPos,t),wPos.y-.05)/.2,q=(fract(p)-.5)*.2,k=(fract(p+.5)-.5)*.2;
 vec3 v=LIM;v=mix(v,IND*1.8,petals(q,8.,.012,.086,.62,px));v=mix(v,SAF,disc(q,.018,px));v=mix(v,MAR*1.3,1.-smoothstep(-px,px,abs(k.x)+abs(k.y)-.045));
 float j=max(abs(q.x),abs(q.y));v*=1.-.35*smoothstep(-px,px,j-.098)*clamp(.004/px,0.,1.);diffuseColor.rgb=mix(v,vec3(.30,.34,.40),clamp(px/.05-.6,0.,.8));
}`
// The scrollwork of the outer bands: pale vine on a deep red ground.
for(const m of [velaP])m.userData.paint='ground=vec3(.16,.022,.016);'
janghaP.userData.paint='ground=vec3(.30,.085,.05);'
// Slightly darker tiles, as the client asked: the gallery floors, and the flagstones and water terrace of the garden court.
// Under the benches the ground takes less light. Only these places are looked at, and only in the court.
const COURT='wPos.x>'+CE[0].toFixed(2)+'&&wPos.x<'+CE[2].toFixed(2)+'&&wPos.z>'+CE[1].toFixed(2)+'&&wPos.z<'+CE[3].toFixed(2),FEET='float near=9.;vec2 to;'+feet.map(([x,z,a,b,t])=>`to=wPos.xz-vec2(${x.toFixed(3)},${z.toFixed(3)});near=min(near,length(max(abs(${t?`mat2(${[Math.cos(t),Math.sin(t),-Math.sin(t),Math.cos(t)].map(v=>v.toFixed(4))})*to`:'to'})-vec2(${a},${b}),0.)));`).join('')+'diffuseColor.rgb*=1.-.30*exp(-near*16.)-.26*exp(-near*4.5);'
// Grass passes light on from blade to blade, which the bake does not know: in the shade a lawn is warmer and lighter than a flat green board.
// The size of the light atlas is known only later, so the text is finished when it is read.
for(const m of turfs){const text=m.userData.paint+'if('+COURT+'&&wNor.y>.4){'+FEET+`}{vec3 lm=.004*exp(texture2D(lmTex,clamp(lmUv,lmCell.xy+.5,lmCell.zw-.5)/LM_PAGE).rgb*6.6201);totalEmissiveRadiance+=diffuseColor.rgb*dot(lm,vec3(.3,.6,.1))*vec3(1.10,.95,.50);}`;Object.defineProperty(m.userData,'paint',{enumerable:true,configurable:true,get:()=>text.replaceAll('LM_PAGE',LM_SIZE+'.')})}
corridor.userData.paint='if(wNor.y>.4)diffuseColor.rgb*=.78;'
trim.userData.paint=`if(wNor.y>.4&&wPos.y<.32&&wPos.x>${CE[0].toFixed(2)}&&wPos.x<${CE[2].toFixed(2)}&&wPos.z>${CE[1].toFixed(2)}&&wPos.z<${CE[3].toFixed(2)}){
 diffuseColor.rgb*=.78;${FEET}
 #ifdef LM_BOX
 // The flagstones as they are laid: each from its own block, honed, with a faint cloud in it and an eased, slightly darker edge at the joint.
 if(boxHalf.y<.03&&max(boxHalf.x,boxHalf.z)<1.2){
  float own1=fract(vary*7.31),own2=fract(vary*23.7),k=dot(fin.tint,vec3(.333));vec2 e=boxHalf.xz-abs(boxPt.xz);float px=max(length(fwidth(boxPt.xz)),.0005),d=min(e.x,e.y);
  vec2 q=boxPt.xz+own1*9.;float cloud=sin(q.x*2.3+1.9*sin(q.y*1.7+own2*6.))*sin(q.y*2.9+1.6*sin(q.x*1.3)),vein=abs(sin(q.x*1.9+q.y*(1.2+own2)+1.4*sin(q.y*2.1+own1*5.)+.5*sin(q.x*7.+q.y*5.)));
  diffuseColor.rgb*=(.90+.20*own1)*mix(vec3(1.02,1.,.965),vec3(.975,1.,1.03),own2)*mix(1.,k,.5)*(1.+.04*cloud)*(1.-.045*(1.-smoothstep(0.,.035+px*2.,vein)));
  diffuseColor.rgb*=1.-.42*(1.-smoothstep(.004,.010+px,d))*clamp(.022/px,0.,1.)-.07*(1.-smoothstep(0.,.07,d));roughnessFactor=clamp(.44+.12*own2+fin.wear,.05,1.);}
 #endif
}`
// A rangoli laid in the forecourt, on the line from the gate to the ship.
paving.userData.paint='{'+pigments+`
 vec2 c=wPos.xz-vec2(GATE,14.55);float r=length(c),px=max(length(fwidth(wPos.xz)),.0008);
 if(r<2.75){
  vec3 v=LIM;
  v=mix(v,IND*1.3,smoothstep(-px,px,r-2.62));
  v=mix(v,VER,petals(c,32.,2.12,2.6,.85,px));v=mix(v,SAF,petals(c,32.,2.2,2.5,.45,px));
  v=mix(v,IND*1.3,(1.-smoothstep(-px,px,r-2.12))*smoothstep(-px,px,r-1.98));
  float inner=1.-smoothstep(-px,px,r-1.98);v=mix(v,SAF,inner);
  v=mix(v,LIM,petals(c,16.,1.02,1.95,.9,px));v=mix(v,VER*1.25,petals(c,16.,1.12,1.84,.62,px));v=mix(v,SAF*1.1,petals(c,16.,1.25,1.7,.3,px));
  v=mix(v,MAR*1.4,1.-smoothstep(-px,px,r-1.04));v=mix(v,LIM,petals(c,8.,.2,.99,.8,px));v=mix(v,VER*1.25,petals(c,8.,.28,.9,.52,px));v=mix(v,SAF*1.1,petals(c,8.,.36,.76,.25,px));
  v=mix(v,LIM,disc(c,.24,px));v=mix(v,VER,disc(c,.17,px));v=mix(v,SAF,disc(c,.08,px));
  diffuseColor.rgb=v*clamp(dot(diffuseColor.rgb,vec3(.4)),.8,1.06);
 }
}`
// The passage on the roof between the small mandirs and the ship, after the client's picture: a river of glass mosaic in blues and white with gold lines, and a white lotus in every bend. RIVER is its rectangle.
// Round the Rayan tree runs a ring of golden lotuses. Both are painted on the roof's marble floor (courtP0).
// The client then asked for it on the passage beside it too, before the three small mandirs of the left wing (SIDE_RIVER). It is a second panel with its own border, and its stream runs the other way.
const RIVER=[-10.6,-16.2,44.4,-10.75],SIDE_RIVER=[-10.6,-10.75,-3.75,8.9]
courtP0.userData.paint=(courtP0.userData.paint??'')+`
if(wNor.y>.4&&abs(wPos.y-7.65)<.06){float px=max(length(fwidth(wPos.xz)),.0008);
 bool side=wPos.x>S0&&wPos.x<S2&&wPos.z>S1&&wPos.z<S3;
 if(side||wPos.x>R0&&wPos.x<R2&&wPos.z>R1&&wPos.z<R3){
  const vec3 LAP=vec3(.010,.030,.27),MID=vec3(.045,.135,.44),SKY=vec3(.22,.40,.64),IVO=vec3(.80,.74,.63),AU=vec3(.70,.43,.11);
  float hz=side?.5*(S2-S0):.5*(R3-R1),z=side?.5*(S0+S2)-wPos.x:wPos.z-.5*(R1+R3),k=.6614,x=side?wPos.z-S1:wPos.x-R0,len=side?S3-S1:R2-R0,edge=min(min(x,len-x),hz-abs(z));
  // v is the distance from the middle of the stream, s the way along it; the stream swells and narrows a little.
  float c=1.25*sin(x*k),dc=1.25*k*cos(x*k),n=sqrt(1.+dc*dc),v=(z-c)/mix(n,1.,.25),s=x+.35*dc*(z-c);
  v+=.10*sin(x*1.9+z*1.3)+.16*sin(x*.41+z*.9)*smoothstep(.6,1.8,abs(v));
  float row=floor(v/.085),f=fract(v/.085),h=fract(sin(row*127.1)*4375.5),cell=floor(s/.15+h*7.),g=fract(s/.15+h*7.),r=fract(sin(dot(vec2(row,cell),vec2(41.3,289.1)))*4375.5),a=abs((row+.5)*.085);
  // Bands beside the stream: blue, sky and ivory by turns, wider and paler towards the edges, with a second thin stream on either side.
  float w=(row+.5)*.085,wave=sin(w*7.4+.8*sin(s*.31+w))+.45*sin(w*17.+1.3)+.35*(h-.5);
  vec3 col=wave>.75?IVO:wave>.05?mix(SKY,IVO,.35):wave>-.55?SKY:MID;
  if(abs(a-1.95)<.17)col=mix(LAP,MID,.35);
  if(a<.52)col=mix(LAP,MID,.25*h);
  float gold=step(abs(a-.555),.043);col=mix(col,AU,gold);if(abs(a-1.16)<.043&&h>-1.){col=AU;gold=1.;}
  col*=.78+.44*r;
  float mx=min(min(f,1.-f)*.085,min(g,1.-g)*.15),line=(1.-smoothstep(.003,.003+px,mx))*clamp(.012/px,0.,1.);
  // The lotuses lie in the bends.
  float half1=3.14159/k,id=floor(x/half1),mid=(id+.5)*half1,sgn=mod(id,2.)<.5?1.:-1.;vec2 q=vec2(x-mid,z+sgn*1.12);float d=length(q);
  if(mid<len-1.2&&d<1.24){
   line=0.;gold=0.;col=IVO*1.08;
   col=mix(col,LAP,(1.-smoothstep(-px,px,abs(d-1.03)-.045)));
   float outer=petals(q,12.,.30,.94,.95,px),inner=petals(q,12.,.33,.90,.80,px);col=mix(col,AU,outer);col=mix(col,IVO*1.12,inner);gold=max(gold,outer-inner);
   float hub=disc(q,.13,px);col=mix(col,AU,hub);gold=max(gold,hub);float rim=1.-smoothstep(-px,px,abs(d-1.21)-.018);col=mix(col,AU,rim);gold=max(gold,rim);
  }
  // A gold line and a white border close it off.
  float b=1.-smoothstep(-px,px,edge-.16);col=mix(col,IVO,b);float bl=1.-smoothstep(-px,px,abs(edge-.17)-.022);col=mix(col,AU,bl);gold=max(gold,bl);line*=1.-b;
  float lum=clamp(dot(fin.tint,vec3(.333)),.8,1.15);
  diffuseColor.rgb=mix(col*lum,vec3(.42,.40,.36),line);roughnessFactor=mix(mix(.22+.18*r,.28,gold),.8,line);metalnessFactor=.55*gold*(1.-line);bumpiness*=.25;
 }
 vec2 t=wPos.xz-vec2(TX,TZ);float R=length(t);
 if(R>2.75&&R<3.45){float A=atan(t.y,t.x)*36./6.28318,ia=(fract(A)-.5)*6.28318/36.*3.1;vec2 q=vec2(R-3.0,ia);float d=petals(vec2(q.x+.10,q.y),7.,.0,.21,.75,px)*step(-.11,q.x);d=max(d,1.-smoothstep(-px,px,abs(R-3.3)-.012));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.40,.10),d);metalnessFactor=mix(metalnessFactor,.6,d);roughnessFactor=mix(roughnessFactor,.35,d);}
}`.replace(/\b([RS])([0-3])\b/g,(_,a,i)=>{const v=(a==='R'?RIVER:SIDE_RIVER)[i].toFixed(3);return v<0?`(${v})`:v}).replace('TX','('+RAYAN.x.toFixed(3)+')').replace('TZ','('+RAYAN.z.toFixed(3)+')')
// Farmland: strips of crop, fallow and mustard with green hedges between them, in place of one flat plain.
scene.children.find(o=>o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width===540).material.userData.paint=`{
 vec2 p=mat2(.961,.276,-.276,.961)*wPos.xz;float col=floor(p.x/58.),h0=fract(sin(col*91.7)*437.5);vec2 size=vec2(58.,20.+15.*h0),q=vec2(p.x/58.,p.y/size.y+h0*7.),id=floor(q),e=(.5-abs(fract(q)-.5))*size;
 float h=fract(sin(dot(id,vec2(41.3,289.1)))*4375.5),h2=fract(h*57.3),px=max(length(fwidth(wPos.xz)),.001),wob=.5*sin(wPos.x*.21+wPos.z*.13)+.35*sin(wPos.x*.6-wPos.z*.47);
 // Broken colour: damp hollows, thin places and tracks of the plough, at three sizes.
 vec2 w=wPos.xz;float n1=sin(w.x*.045+1.9*sin(w.y*.031+h*6.))*sin(w.y*.052+1.6*sin(w.x*.027)),n2=sin(w.x*.19+2.1*sin(w.y*.13))*sin(w.y*.23+1.7*sin(w.x*.17+h*9.)),n3=sin(w.x*.83+2.*sin(w.y*.57))*sin(w.y*.91+2.*sin(w.x*.71)),far=clamp(1.2-px*.55,0.,1.);
 vec3 base=diffuseColor.rgb,soil=vec3(1.42,.84,.58)*mix(.86,1.10,.5+.5*n2),k=h<.3?vec3(1.85,1.24,.72):h<.44?vec3(2.15,1.50,.36):h<.64?soil:h<.82?vec3(.86,.92,.52):vec3(1.45,1.10,.80);k*=.92+.16*h2;
 k*=mix(vec3(1.),vec3(1.08,1.,.88),.5+.5*n1);
 k*=1.+(.10*n1+.09*n2+.08*n3)*(.35+.65*far);
 // Crop stands in rows with soil between them; where it is thin the soil shows.
 float line=(h2<.5?p.x:p.y)*(h<.55?5.2:3.7)+.5*n3,rows=smoothstep(-.35,.75,sin(line)),near1=clamp(.45/px-.2,0.,1.);
 k=mix(k,soil*(h>.44&&h<.64?.80:.92),(1.-mix(.80,rows,near1))*(.42+.25*n2));
 // Low banks with grass and bushes of uneven width between the fields, with their shade on one side.
 float edge=min(e.x,e.y)+1.1*wob+.5*n3;k=mix(k,vec3(.50,.62,.33)*(1.+.30*n3),1.-smoothstep(.25,1.3+px,edge));k*=1.-.22*(1.-smoothstep(1.3,2.6+px,edge))*smoothstep(.9,1.4,edge);
 // The strip beside the walls stays plain, so the site sits quietly.
 float near=length(max(abs(wPos.xz-vec2(36.,-20.))-vec2(103.,46.),0.));
 vec3 c=base*mix(mix(vec3(1.02,1.04,.70),vec3(1.28,1.,.84),clamp(.5+.5*n2+.3*n3,0.,1.)),k,smoothstep(2.,14.,near+3.*n2));
 // Shade of the trees that stand outside the reach of the sun's shadows, broken at its edge as leaves break it.
 {vec2 at=wPos.xz+vec2(n3,sin(w.x*1.3+2.*sin(w.y*1.1)))*.45*far;float shade1=texture2D(fieldShade,(at-vec2(45.,0.))/540.+.5).r;c*=mix(vec3(1.),vec3(.40,.44,.50),shade1);}
 diffuseColor.rgb=c;
}`
// Where that shade falls: a small picture of the plain from above, drawn once from the places of the trunks.
const fieldShade=(()=>{
 const N=1024,a=new Uint8Array(N*N),from=sun.position.clone().sub(sun.target.position).normalize(),cam=sun.shadow.camera,view=new T.Matrix4().lookAt(sun.position,sun.target.position,cam.up).setPosition(sun.position).invert(),p=new T.Vector3(),k=540/N,lx=from.x/from.y,lz=from.z/from.y,run=Math.hypot(lx,lz)
 for(const b of batches.values())if(b.g===branches&&b.m===bark)for(const {elements:e} of b.items){
  const w=Math.hypot(e[0],e[1],e[2]),h=Math.hypot(e[4],e[5],e[6]),r=h/1.66;if(Math.abs(w/h-.073/1.66)>.0004||r<1.5)continue
  const x=e[12],z=e[14];p.set(x,0,z).applyMatrix4(view);if(Math.abs(p.x)<cam.right-3&&Math.abs(p.y)<cam.top-3)continue
  const cx=x-lx*1.45*r,cz=z-lz*1.45*r,R=3.4*r
  for(let j=Math.floor((cz-R)/k+N/2);j<(cz+R)/k+N/2;j++)for(let i=Math.floor((cx-R-45)/k+N/2);i<(cx+R-45)/k+N/2;i++){if(i<0||j<0||i>=N||j>=N)continue
   const X=(i+.5-N/2)*k+45,Z=(j+.5-N/2)*k,u=((X-cx)*lx+(Z-cz)*lz)/run/(1.12*r*Math.hypot(1,run*.75)),v=((X-cx)*lz-(Z-cz)*lx)/run/(1.12*r),d=Math.hypot(u,v)+.13*Math.sin(5*Math.atan2(v,u)+x),foot=Math.hypot(X-x,Z-z)/r,s=Math.max(Math.min(1,Math.max(0,(1.12-d)/.34)),.55*Math.max(0,1-foot/1.3))
   a[j*N+i]=Math.max(a[j*N+i],255*s)}}
 const t=new T.DataTexture(a,N,N,T.RedFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})()
// ---- The finish of everything that is lit live: garlands, leaves, grass, flowers, the elephants, cloth, water and flames. Their small textures are drawn here, so they add nothing to the file.
// dvaraLight() in dvara.js calls liveFinish() last of all, because baked.js first gives everything in `blooms` the light of a leaf.
const dataMap=(W,H,fill)=>{const a=new Uint8Array(W*H*4);fill((x,y,...c)=>{const i=4*(((y%H+H)%H)*W+(x%W+W)%W);for(let k=0;k<4;k++)a[i+k]=Math.max(0,Math.min(255,Math.round(c[k]*255)))});const t=new T.DataTexture(a,W,H);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
const SMALL=typeof LOW!=='undefined'&&LOW // phones get pictures of half the size
const dice=s=>()=>(s=s*16807%2147483647)/2147483647
// Normal from a height field, in red and green; the height itself in alpha. b gives blue.
const reliefMap=(W,H,h,strength,b)=>dataMap(W,H,put=>{const at=(x,y)=>h[((y+H)%H)*W+(x+W)%W];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=(at(x-1,y)-at(x+1,y))*strength,v=(at(x,y-1)-at(x,y+1))*strength,l=Math.hypot(u,v,1);put(x,y,.5+.5*u/l,.5+.5*v/l,b?b[y*W+x]:.5+.5/l,at(x,y))}})
// Soft noise that repeats: red is broad, green fine, blue finer, alpha is single grains.
const grainMap=(()=>{const N=256,layer=(cells,seed)=>{const r=dice(seed),g=Array.from({length:cells*cells},r),e=t=>t*t*(3-2*t);return (x,y)=>{const u=x/N*cells,v=y/N*cells,i=Math.floor(u),j=Math.floor(v),a=e(u-i),b=e(v-j),q=(p,k)=>g[(k%cells)*cells+p%cells];return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b}},L=[4,8,16,32,64,128].map((c,i)=>layer(c,911+i*37)),r=dice(77)
 return dataMap(N,N,put=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=L.map(f=>f(x,y));put(x,y,.5+(v[0]+.5*v[1]+.3*v[2]-.9)*.62,.5+(v[2]+.6*v[3]-.8)*.72,.5+(v[4]+.6*v[5]-.8)*.8,r())}})})()
// Petals of a marigold: ruffled florets that overlap from both ends of the head towards its waist. Blue is how far out on its petal a point lies, alpha how high it stands.
const gendaMap=(()=>{
 const W=512,H=256,h=new Float32Array(W*H).fill(-1),lit=new Float32Array(W*H),r=dice(5171)
 const all=[];for(let row=0;row<13;row++){const n=22-Math.floor(Math.abs(row-6)*.6);for(let i=0;i<n;i++)all.push([(i+.5*(row%2)+.6*r())/n*W,(row+.2+.6*r())/13*H,1-Math.abs(row-6)/6.6,row<6?1:row>6?-1:r()<.5?1:-1])}
 for(const [cx,cy,z,way] of all){const a=way*pi/2+(r()-.5)*1.1,co=Math.cos(a),si=Math.sin(a),l=36+r()*13,w=17+r()*8,p1=r()*6,p2=r()*6,k=.86+.28*r()
  for(let Y=-60;Y<=60;Y++)for(let X=-60;X<=60;X++){const t=(X*co+Y*si)/l+.5,b=(-X*si+Y*co)/w;if(t<0||t>1.1)continue
   const wide=.42+.6*Math.pow(Math.min(1,t),.7),tip=1-.16*b*b+.055*Math.sin(b*8+p1)+.03*Math.sin(b*17+p2);if(Math.abs(b)>wide||t>tip)continue
   const q=((Math.round(cy+Y)+H)%H)*W+(Math.round(cx+X)+W)%W,edge=Math.min(1,(tip-t)*9),v=.34*z+.42*t+.14*(1-(b/wide)**2)+.045*Math.cos(b*15+p1+t*3)*t-.10*(1-edge)
   if(v>h[q]){h[q]=v;lit[q]=k*(.34+.66*Math.pow(t,.8))*(.93+.07*Math.cos(b*15+p1+t*3))}}}
 let hi=0;for(let i=0;i<h.length;i++){if(h[i]<0)h[i]=0;hi=Math.max(hi,h[i])}for(let i=0;i<h.length;i++)h[i]/=hi
 return reliefMap(W,H,h,10,lit)})()
// Skin of an elephant: a net of fine wrinkles, small cells inside larger folds. Alpha is dark in the creases.
const hideMap=(()=>{
 const N=SMALL?256:512,h=new Float32Array(N*N),net=(cells,seed,sx)=>{const r=dice(seed),P=Array.from({length:cells*cells*sx},()=>[r(),r()]),cx=cells*sx;return (x,y)=>{const u=x/N*cx,v=y/N*cells,i=Math.floor(u),j=Math.floor(v);let a=9,b=9;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const o=P[((j+q+cells)%cells)*cx+(i+p+cx)%cx],d=Math.hypot(i+p+o[0]-u,j+q+o[1]-v);if(d<a){b=a;a=d}else if(d<b)b=d}return b-a}},big=net(7,31,2),small=net(20,97,2),e=(a,v)=>{const t=Math.min(1,v/a);return t*t*(3-2*t)}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const w=x+5*Math.sin(y*2*pi/N*3)+3*Math.sin(y*2*pi/N*7+1);h[y*N+x]=.55*e(.20,big((w+N)%N,y))+.45*e(.30,small((w+N)%N,y))}
 return reliefMap(N,N,h,2.6)})()
// Sprays of leaves for the trees and bushes: each leaf has its own green, a pale rib with side veins and one half in shade. The second picture says which way each leaf is turned.
const leafArt=(()=>{
 const N=1024,Q=SMALL?.5:1,mk=()=>{const c=document.createElement('canvas');c.width=c.height=N*Q;const g=c.getContext('2d');g.scale(Q,Q);return g},c=mk(),n=mk(),r=dice(60913);n.fillStyle='rgb(128,128,255)';n.fillRect(0,0,N,N)
 const leaf=(x,y,a,l,w)=>{
  const hue=68+r()*34,sat=25+r()*18,li=11+r()*24,rib='hsla('+(hue-14)+','+(sat-6)+'%,'+(li+20)+'%,'
  const half=(g,s)=>{g.beginPath();g.moveTo(0,0);g.bezierCurveTo(s*w*1.15,-l*.22,s*w*.95,-l*.70,0,-l);g.quadraticCurveTo(s*w*.06,-l*.5,0,0);g.fill()}
  for(const g of [c,n]){g.save();g.translate(x,y);g.rotate(a)}
  // Shade of this leaf on the ones behind it.
  c.save();c.globalCompositeOperation='source-atop';c.translate(l*.05,l*.05);c.scale(1.35,1.06);c.fillStyle='rgba(6,12,4,.42)';for(const s of [-1,1])half(c,s);c.restore()
  for(const s of [-1,1]){const g=c.createLinearGradient(0,0,s*w,-l*.5);g.addColorStop(0,'hsl('+hue+','+sat+'%,'+(li+(s>0?5:0))+'%)');g.addColorStop(1,'hsl('+(hue+5)+','+(sat+4)+'%,'+(li+(s>0?9:-3))+'%)');c.fillStyle=g;half(c,s)}
  c.lineCap='round';c.strokeStyle=rib+'.75)';c.lineWidth=2.2;c.beginPath();c.moveTo(0,0);c.lineTo(0,-l*.96);c.stroke()
  c.strokeStyle=rib+'.30)';c.lineWidth=1.1;for(let i=1;i<7;i++)for(const s of [-1,1]){const t=i/7.5,q=w*.72*Math.sin(pi*Math.min(.92,t+.12));c.beginPath();c.moveTo(0,-l*t);c.quadraticCurveTo(s*q*.6,-l*(t+.05),s*q,-l*(t+.13));c.stroke()}
  // Tilt of the whole leaf and of its two halves, turned from the leaf into the card.
  const tx=(r()-.5)*.95,ty=(r()-.5)*.95;for(const s of [-1,1]){const fx=s*.34*Math.cos(a)+tx,fy=s*.34*Math.sin(a)+ty,m=Math.hypot(fx,fy,1);n.fillStyle='rgb('+Math.round(128+127*fx/m)+','+Math.round(128-127*fy/m)+','+Math.round(128+127/m)+')';half(n,s)}
  c.restore();n.restore()}
 const twig=(x,y,a,l,order)=>{
  const dx=Math.sin(a)*l,dy=-Math.cos(a)*l;c.strokeStyle='#4a3a28';c.lineWidth=order*2.6+1.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke()
  for(let i=1;i<=7;i++){const b=a+(i%2?1:-1)*(.4+r()*.9),u=x+dx*i/7,v=y+dy*i/7;if(order>0)twig(u,v,b,l*(.33+.2*r()),order-1);else leaf(u,v,b,44+r()*42,(11+r()*7))}}
 for(let i=-1;i<=1;i++)twig(512,1010,i*.47,462+r()*98,2)
 // Colour runs on under the cut edge, so no dark or light rim shows round a leaf.
 const im=c.getImageData(0,0,N*Q,N*Q),d=im.data;for(let i=0;i<d.length;i+=4)if(d[i+3]<8){d[i]=52;d[i+1]=68;d[i+2]=28}c.putImageData(im,0,0)
 const map=new T.CanvasTexture(c.canvas),tilt=new T.CanvasTexture(n.canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=tilt.anisotropy=4;map.premultiplyAlpha=false;return {map,tilt}})()
for(const m of leafCards){m.map=leafArt.map;m.alphaTest=.34}
const SUN_SEEN=`
 #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
 getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,1.,directionalLightShadows[0].shadowBias,1.,vDirectionalShadowCoord[0]);
 #else
 1.;
 #endif
`
// One shader for all of it. face: GLSL after the colour is known and the normal is ready, it may change diffuseColor, roughnessFactor and normal. light: GLSL after the light is summed up.
// liveAt is the place in the world, own the place on the piece, up the normal in the world, luv the piece's own uv. grain(p) reads the noise.
function liveSkin(m,key,{head='',vertex='',face='',light='',maps={},rough,metal,env=1,own='transformed'}){
 if(rough!==undefined)m.roughness=rough;if(metal!==undefined)m.metalness=metal;m.envMapIntensity=env
 m.customProgramCacheKey=()=>'live'+key
 m.onBeforeCompile=s=>{
  s.uniforms.grainMap={value:grainMap};for(const k in maps)s.uniforms[k]={value:maps[k]}
  const vary='varying vec3 liveAt,own,liveUp;varying vec2 luv;flat varying float each;\n'
  s.vertexShader=vary+(head.split('//FRAGMENT')[0])+'\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  {mat4 q=modelMatrix;
  #ifdef USE_INSTANCING
  q=modelMatrix*instanceMatrix;
  #endif
  vec3 k=vec3(dot(q[0].xyz,q[0].xyz),dot(q[1].xyz,q[1].xyz),dot(q[2].xyz,q[2].xyz));
  liveAt=(q*vec4(transformed,1.)).xyz;own=${own};luv=uv;liveUp=normalize(mat3(q)*(objectNormal/k));each=fract(sin(dot(floor(q[3].xyz*37.),vec3(12.98,78.23,37.71)))*43758.5);
  ${vertex}}`)
  s.fragmentShader=vary+(head.split('//FRAGMENT')[1]??head)+'uniform sampler2D grainMap;'+Object.keys(maps).map(k=>'uniform sampler2D '+k+';').join('')+`
  vec4 grain(vec2 p){return texture2D(grainMap,p);}
  // Noise on any shape, without a seam. The weights are sharp, so mostly one picture is read.
  vec4 round3(sampler2D t,vec3 p,vec3 n){vec3 a=abs(n);a*=a;a*=a;a/=a.x+a.y+a.z;return texture2D(t,p.zy)*a.x+texture2D(t,p.xz)*a.y+texture2D(t,p.xy)*a.z;}
  // Bends the normal by a height map that is read the same way.
  vec3 bend3(sampler2D t,vec3 p,vec3 n,float k){vec3 a=abs(n);a*=a;a*=a;a/=a.x+a.y+a.z;vec2 x=texture2D(t,p.zy).xy*2.-1.,y=texture2D(t,p.xz).xy*2.-1.,z=texture2D(t,p.xy).xy*2.-1.;return normalize(n+k*(vec3(0.,x.y,x.x)*a.x+vec3(y.x,0.,y.y)*a.y+vec3(z.x,z.y,0.)*a.z));}
  `+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {${face}}`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {vec3 hue=diffuseColor.rgb,up=(vec4(normal,0.)*viewMatrix).xyz;const vec3 L=vec3(.2126,.7152,.0722);
  ${light}}`)
 }
}
// Shade under the open sky with the warm floor below. The picture of the sky alone would turn every shadow blue.
const OPEN_AIR='float sky=dot(reflectedLight.indirectDiffuse/max(material.diffuseContribution,vec3(.001)),L);reflectedLight.indirectDiffuse=material.diffuseContribution*(sky*mix(vec3(1.62,1.40,1.12),vec3(1.32,1.34,1.36),clamp(up.y*.5+.5,0.,1.))+vec3(.115,.092,.066)*(1.-up.y));'
function liveFinish(){
 // baked.js draws the plain with a copy of its material, so the shade is given to that copy.
 {const land=scene.children.find(o=>o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width===540).material,was=land.onBeforeCompile;land.onBeforeCompile=function(s,r){was.call(this,s,r);s.uniforms.fieldShade={value:fieldShade};s.fragmentShader='uniform sampler2D fieldShade;\n'+s.fragmentShader}}
 // ---- Standing water: pale over the shallow edge at the kerb, green and dark where it is deep. The ship's lake is a darker green, after the client's picture. One looks through it at a stone bed; the longer the way through the water, the more of its own colour one sees.
 waters.forEach((pool,i)=>liveSkin(pool.m,'water'+i,{env:i?.55:.9,rough:.06,face:`
  vec2 rim=vec2(${(pool.w/2).toFixed(3)},${(pool.d/2).toFixed(3)})-abs(liveAt.xz-vec2(${pool.x.toFixed(3)},${pool.z.toFixed(3)}));float e=min(rim.x,rim.y),px=max(length(fwidth(liveAt.xz)),.0005);
  vec3 eye1=normalize(cameraPosition-liveAt);vec2 bend=texture2D(normalMap,vNormalMapUv*1.7).xy-.5;
  // Below the surface one looks steeper than above it.
  float down=sqrt(1.-(1.-eye1.y*eye1.y)/1.77),depth=mix(.10,${i?'1.15':'.75'},smoothstep(-.05,${i?'1.7':'1.'},e+.25*(grain(liveAt.xz*.21).r-.5)));
  vec2 bed=liveAt.xz-eye1.xz/1.33/down*depth+bend*.16*depth;vec4 g1=grain(bed*.45),g2=grain(bed*1.9);
  vec3 stone=vec3(.42,.40,.31)*(.74+.34*g1.r+.18*(g2.g-.5));
  // Light gathered by the ripples lies on the bed as a net.
  vec2 c1=texture2D(normalMap,bed*.42).xy,c2=texture2D(normalMap,bed.yx*.55+.31).xy;float net=pow(1.-clamp(abs(c1.x+c2.y-1.)*2.6,0.,1.),5.)*clamp(.06/px,0.,1.);
  stone*=1.+.75*net*exp(-depth*.6);
  vec3 pass=exp(-${i?'vec3(5.6,4.3,5.6)':'vec3(3.3,.98,1.15)'}*depth*(.55+.75/down));
  diffuseColor.rgb=stone*pass+${i?'vec3(.012,.020,.010)':'vec3(.013,.082,.082)'}*(.85+.3*grain(liveAt.xz*.06).r)*(1.-pass);
  ${i?`// Rings and froth where the jets come down.
  vec2 o2=vec2(liveAt.x<22.?liveAt.x-2.7:liveAt.x-42.9,abs(liveAt.z)-6.7);float r2=length(o2),r3=abs(r2-1.05);
  vec2 ring=normalize(o2+1e-4)*sin(r2*30.)*exp(-r3*2.2)*.8;ring*=clamp(.03/px,0.,1.);
  normal=normalize(normal+.16*(viewMatrix*vec4(ring.x,0.,ring.y,0.)).xyz);
  float foam1=max(exp(-r3*r3*30.),exp(-pow(r2-.35,2.)*40.))*.8,froth=smoothstep(.62,.95,foam1*.62+.62*grain(liveAt.xz*1.7).g+.10*grain(liveAt.xz*4.).b);
  diffuseColor.rgb=mix(diffuseColor.rgb*(1.+.35*foam1),vec3(.80,.86,.86),froth*.8);roughnessFactor=mix(roughnessFactor,.6,froth);`:''}`,
  light:`
  // The shadow falls into the water and not on a board: ripples break its edge, and the sky still lights the depth.
  float seen=1.;
  #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
  {seen=0.;vec2 j=(grain(liveAt.xz*.9).xy-.5)*.030+(grain(liveAt.xz*.17).xy-.5)*.02;for(int k=0;k<4;k++){float a=float(k)*1.571+.6;vec4 at=vDirectionalShadowCoord[0];at.xy+=(j+vec2(cos(a),sin(a))*.0075)*at.w;seen+=.25*getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,1.,directionalLightShadows[0].shadowBias,1.,at);}}
  #endif
  reflectedLight.directDiffuse=hue*directionalLights[0].color/PI*max(dot(directionalLights[0].direction,(viewMatrix*vec4(0.,1.,0.,0.)).xyz),0.)*mix(.42,1.,seen);`}))
 // ---- Garlands
 liveSkin(dyed,'genda',{maps:{gendaMap},env:.5,face:`
  bool leafy=luv.y<-.5;vec3 n=normalize(vNormal);
  if(leafy){
   float t=luv.y+2.,a=luv.x;normal=dot(n,normalize(vViewPosition))<0.?-n:n;float px=fwidth(a)+.001,vein=abs(fract(t*9.-abs(a)*1.4)-.5)*2.;
   diffuseColor.rgb*=.80+.5*grain(own.xy*3.+own.z).r-.16*abs(a);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.9,1.65,1.5)+vec3(.012,.018,.004),(1.-smoothstep(.05,.05+px,abs(a)))*.75+.22*smoothstep(.80,1.,vein)*clamp(.12/px,0.,1.));
   normal=normalize(normal+.10*sin(t*56.)*(1.-abs(a))*vec3(.3,1.,0.));roughnessFactor=.40;
  }else{
   vec2 q=vec2(luv.x,luv.y);vec4 p=texture2D(gendaMap,q);vec2 v=p.xy*2.-1.;normal=n;
   vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition);vec2 a=dFdx(luv),b=dFdy(luv);vec3 Tn=cross(Y,n)*a.x+cross(n,X)*b.x,Bn=cross(Y,n)*a.y+cross(n,X)*b.y;float k=inversesqrt(max(dot(Tn,Tn),dot(Bn,Bn))+1e-12)*sign(dot(cross(X,Y),n));
   normal=normalize(n+.95*(Tn*k*v.x+Bn*k*v.y));
   // Deep between the petals the light has passed through many of them: darker and redder, never grey.
   float deep=smoothstep(.22,.72,p.a)*smoothstep(-.02,.13,luv.y)*smoothstep(1.02,.87,luv.y);
   diffuseColor.rgb*=mix(vec3(.42,.20,.12),vec3(1.),deep)*(.52+.62*p.b)*(.92+.16*grain(own.xz*2.).g);roughnessFactor=.72;
  }`,light:OPEN_AIR+`
  float seen=${SUN_SEEN}vec3 toSun=directionalLights[0].direction;float leafy=step(luv.y,-.5);
  // Petals and leaves let some of the sun through.
  reflectedLight.directDiffuse+=hue*mix(vec3(1.,.72,.45),vec3(1.1,1.25,.35),leafy)*directionalLights[0].color/PI*seen*mix(.20*clamp(dot(normalize(vNormal),toSun)+.55,0.,1.)+.10,.55*max(0.,-dot(normal,toSun)),leafy);
  reflectedLight.indirectDiffuse*=mix(1.12,.95,leafy);reflectedLight.indirectSpecular*=mix(.12,.5,leafy);reflectedLight.directSpecular*=mix(.35,1.,leafy);`})
 // ---- Leaves of trees and bushes
 const crown=(m,key,o)=>liveSkin(m,key,{maps:o.card?{leafTilt:leafArt.tilt}:{},rough:.5,env:.9,head:(o.card?'attribute vec4 hub;flat varying vec3 cardX,cardY,cardZ;varying vec4 fromHub;//FRAGMENT flat varying vec3 cardX,cardY,cardZ;varying vec4 fromHub;':'//FRAGMENT ')+'\nfloat in3,top;',
  vertex:o.card?'fromHub=vec4((liveAt-hub.xyz)/hub.w,fract(sin(dot(floor(hub.xyz*3.),vec3(12.98,78.23,37.71)))*43758.5));cardX=normalize(mat3(viewMatrix)*q[0].xyz);cardY=normalize(mat3(viewMatrix)*q[1].xyz);cardZ=normalize(mat3(viewMatrix)*q[2].xyz);':'',
  face:(o.card?`
  float edge=abs(dot(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),normalize(vViewPosition)));if(edge<.24)discard;
  vec3 v=texture2D(leafTilt,vMapUv).xyz*2.-1.;float side=dot(cardZ,vViewPosition)<0.?-1.:1.;
  vec3 flatN=normalize(cardX*v.x+cardY*v.y+cardZ*side*max(v.z,.2)),out3=(viewMatrix*vec4(normalize(fromHub.xyz+vec3(0.,.22,0.)),0.)).xyz;
  // Lit partly as one round crown, partly leaf by leaf.
  normal=normalize(mix(flatN,out3,.45));if(dot(normal,vViewPosition)<0.&&dot(flatN,vViewPosition)>0.)normal=normalize(normal+flatN*.6);
  float plant=fromHub.w;in3=smoothstep(.25,1.02,length(fromHub.xyz));
  `:`in3=mix(.45,1.,smoothstep(0.,.5,own.y));float plant=each;`)+`
  float patchy=grain(liveAt.xz*.21+liveAt.y*.13).r;
  ${o.bloom?'diffuseColor.rgb='+o.bloom+'*(.35+1.7*clamp(dot(diffuseColor.rgb,vec3(.33))*7.,0.,1.))*(.8+.4*patchy);':'float leafy1=fract(each*17.3);diffuseColor.rgb*=mix(vec3(.80,.90,.84),vec3(1.16,1.04,.82),plant)*(.74+.52*patchy)*(.62+.76*each)*mix(vec3(.90,1.,1.02),vec3(1.22,1.05,.74),leafy1*leafy1);float grey1=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(vec3(grey1),diffuseColor.rgb,.84);'}
  top=${o.card?'clamp(fromHub.y*.62+.45,0.,1.)':'in3'};diffuseColor.rgb*=mix(${o.card?'.24':'.46'},1.12,in3);roughnessFactor=mix(.62,.42,in3);`,
  light:OPEN_AIR+`
  float seen=${SUN_SEEN}vec3 toSun=directionalLights[0].direction;float through=max(0.,-dot(normal,toSun)),halo=pow(max(0.,dot(normalize(vViewPosition),-toSun)),3.);
  // The leaf is a lit window against the sun: yellower and brighter than its face, most of all when one looks towards the sun.
  reflectedLight.directDiffuse+=hue*${o.bloom?'vec3(1.1,.6,.4)':'vec3(1.20,1.25,.50)'}*directionalLights[0].color/PI*seen*(.95*through+.14*halo)*(.30+.70*in3);
  // What comes down through the crown: seen from below, the outer leaves glow a little and only the core is dark.
  reflectedLight.directDiffuse+=hue*${o.bloom?'vec3(1.1,.7,.45)':'vec3(1.12,1.22,.48)'}*directionalLights[0].color/PI*.17*in3*in3*(1.-.75*top);
  // The sun side is yellower and the crown gives itself shade from below. A leaf shows the sky only as a faint gleam: more of it lay over the tree like mist.
  reflectedLight.directDiffuse*=mix(vec3(1.),vec3(1.16,1.05,.70),${o.bloom?'0.':'top'});
  reflectedLight.indirectDiffuse*=mix(vec3(.98,1.,.74),vec3(1.08,1.10,.95),top)*(.45+.55*in3);reflectedLight.indirectSpecular=dot(reflectedLight.indirectSpecular,L)*hue*2.2*in3;reflectedLight.directSpecular*=.55*in3;`})
 leafCards.forEach((m,i)=>{const bloom=m===flameCard;crown(m,bloom?'flower':'card',{card:true,bloom:bloom&&'vec3(.62,.052,.012)'});m.defines={...m.defines,CARD:'',HUB:''};if(!bloom)m.color.setRGB(...[[1.22,1.12,1.02],[1.04,1.06,.98],[.86,.96,.94]][i%3])})
 crown(foliage,'bush',{});foliage.color.set(0x8fae6c)
 // ---- Grass: every blade stands in the light of the lawn it grows from, pale at the tip and dark where it meets the ground.
 lawnGreen.color.setRGB(.165,.240,.055)
 liveSkin(lawnGreen,'grass',{env:.8,face:`
  float t=clamp(own.y,0.,1.);normal=normalize((viewMatrix*vec4(normalize(vec3(liveUp.x*.3,1.,liveUp.z*.3)),0.)).xyz);
  float p=grain(liveAt.xz*.17).r,q=grain(liveAt.xz*1.7).g;
  diffuseColor.rgb*=mix(vec3(.80,.84,.72),mix(vec3(1.05,1.08,.95),vec3(1.45,1.32,1.10),q),t)*mix(vec3(.84,.92,.9),vec3(1.16,1.06,.92),p)*(.86+.28*each);roughnessFactor=.6;`,
  light:OPEN_AIR+`float seen=${SUN_SEEN}reflectedLight.directDiffuse+=hue*vec3(1.1,1.2,.4)*directionalLights[0].color/PI*seen*(.12+.55*pow(max(0.,dot(normalize(vViewPosition),-directionalLights[0].direction)),2.))*clamp(own.y,0.,1.);reflectedLight.indirectDiffuse*=vec3(1.35,1.28,1.05);reflectedLight.indirectSpecular*=.15;reflectedLight.directSpecular*=.35;`})
 // ---- Flowers: soft petals with a darker heart
 for(const [m,k] of [[marigold,1],[saffron,1],[jasmine,0],[rosePink,0]])liveSkin(m,'petal'+k,{env:.6,rough:.62,face:`
  float r=length(own.xz),a=atan(own.z,own.x);if(dot(normal,vViewPosition)<0.)normal=-normal;
  ${k?`// Rows of petals, each lying over the next one out: pale at its rim, deep where it goes under.
  float R=r*4.6+.12*sin(a*5.+each*40.),i0=floor(R),n1=6.+3.*i0,f1=abs(fract(a*n1/6.2832+.5*i0+each)-.5)*2.,cut=R-i0-.42*f1*f1;float in1=step(0.,cut),i1=i0-1.+in1,n2=6.+3.*i1,g1=abs(fract(a*n2/6.2832+.5*i1+each)-.5)*2.,t=in1>0.?cut:cut+1.;
  float far=clamp(1.6-2.4*fwidth(R),0.,1.),k=mix(.72,(.30+.85*smoothstep(0.,.75,t))*(1.-.38*smoothstep(.72,1.,g1)),far);
  diffuseColor.rgb*=k*mix(vec3(.92,.62,.40),vec3(1.08),smoothstep(.1,.9,r));normal=normalize(normal+far*.45*(viewMatrix*vec4(cos(a)*(t-.5),.2,sin(a)*(t-.5),0.)).xyz);`:'diffuseColor.rgb*=mix(vec3(1.,.72,.25),vec3(1.),smoothstep(.10,.42,r))*(.88+.12*sin(a*40.));'}
  diffuseColor.rgb*=.85+.3*each;`,light:OPEN_AIR+`float seen=${SUN_SEEN}reflectedLight.directDiffuse+=hue*directionalLights[0].color/PI*seen*(.12+.35*max(0.,-dot(normal,directionalLights[0].direction)));reflectedLight.indirectSpecular*=.3;`})
 for(const [m,g] of [[coral,0],[frondGreen,1],[frondDry,1],[padGreen,2]])liveSkin(m,'frond'+g,{env:.7,rough:g===2?.32:.5,face:`if(dot(normal,vViewPosition)<0.)normal=-normal;
  ${g===1?'diffuseColor.rgb*=vec3(.72,.80,.74)*(.72+.5*grain(own.xz*2.+each).g)*(.85+.3*each)*mix(.7,1.1,smoothstep(0.,.7,length(own.xz)));':g===2?'float a=atan(own.z,own.x),r=length(own.xz);diffuseColor.rgb*=(.68+.35*grain(liveAt.xz*1.3).r)*(1.+.22*smoothstep(.90,1.,abs(cos(a*7.)))*(1.-r*.6))*mix(1.12,.86,r);normal=normalize(normal+.10*vec3(cos(a*14.),0.,sin(a*14.))*r);':'diffuseColor.rgb*=.8+.4*each;'}`,
  light:OPEN_AIR+`float seen=${SUN_SEEN}reflectedLight.directDiffuse+=hue*vec3(1.2,1.25,.45)*directionalLights[0].color/PI*seen*.42*max(0.,-dot(normal,directionalLights[0].direction));reflectedLight.indirectSpecular*=${g===2?'.8':'.4'};`})
 // ---- The wine-red leaves of the moon garden: glossy and nearly black at the foot, purple towards the tips, redder where the sun comes through.
 liveSkin(wineM,'wine',{env:.8,rough:.42,face:`if(dot(normal,vViewPosition)<0.)normal=-normal;float up1=clamp(own.y*1.3,0.,1.);
  diffuseColor.rgb*=mix(.38,1.5,up1)*(.70+.6*each)*mix(vec3(.80,.9,1.25),vec3(1.25,1.,.85),grain(liveAt.xz*.6).g);`,
  light:OPEN_AIR+`float seen=${SUN_SEEN}reflectedLight.directDiffuse+=hue*vec3(1.5,.5,.6)*directionalLights[0].color/PI*seen*.40*max(0.,-dot(normal,directionalLights[0].direction));reflectedLight.indirectSpecular*=.35;`})
 // ---- Bark: long ridges with darker furrows between them
 bark.color.setRGB(.205,.160,.118)
 liveSkin(bark,'bark',{env:.5,rough:.9,face:`
  float a=atan(liveUp.z,liveUp.x)*.32;vec2 q=vec2(a*3.+.35*grain(vec2(a,liveAt.y*.3)).r,liveAt.y*.55);vec4 g=grain(q),h=grain(q*vec2(2.3,1.7)+.4);float ridge=smoothstep(.30,.62,g.g*.65+h.g*.35);
  diffuseColor.rgb*=mix(vec3(.42,.40,.38),vec3(1.18,1.14,1.08),ridge)*(.86+.3*h.b)*mix(vec3(.94,1.,.93),vec3(1.05,1.,.95),each);
  float w=dFdx(ridge),v=dFdy(ridge);vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition);vec3 r1=cross(Y,normal),r2=cross(normal,X);float d=dot(X,r1);normal=normalize(abs(d)*normal-sign(d)*.007*(w*r1+v*r2));`,light:OPEN_AIR+'reflectedLight.indirectSpecular*=.2;'})
 // ---- The elephants: painted statues with the skin of an elephant. The points carry the shade in the folds and the pink of ears and trunk; the rest is grey here.
 for(const m of blooms)if(m.userData.skin)({
  hide:()=>{liveSkin(m,'hide',{maps:{hideMap},env:.75,rough:.6,own:'position',face:`
   vec3 v=diffuseColor.rgb,q=own*2.3;float l=dot(v,vec3(.3,.5,.2)),pink=smoothstep(.02,.26,v.r-v.b);vec3 n=normalize(liveUp),nn=vec3(0.);
   // The creases follow the piece itself, so they stay in place on every size of statue.
   vec4 skin=round3(hideMap,q,n),big=round3(grainMap,own*.42+.3,n),fine=round3(grainMap,own*2.3,n);
   vec3 b=bend3(hideMap,q,n,.14);normal=normalize(normal+(viewMatrix*vec4(b-n,0.)).xyz);
   float crease=smoothstep(.10,.7,skin.a);
   // The colours of the statue stay exactly as they were painted. Only their brightness is a little uneven, with thin wrinkles in the paint.
   vec3 c=v*(.94+.12*big.r);
   diffuseColor.rgb=c*mix(.84,1.02,crease)*(.95+.10*fine.b);roughnessFactor=mix(.70,.54,crease)-.08*big.g;`,light:'reflectedLight.indirectSpecular*=.45;'})},
  ivory:()=>liveSkin(m,'ivory',{env:.9,rough:.28,own:'position',face:`vec4 g=grain(vec2(own.y*.55,own.x*3.+own.z*4.)),h=grain(own.xy*.8);diffuseColor.rgb*=.90+.08*g.g+.08*h.r;roughnessFactor=.24+.16*g.r;`,light:'reflectedLight.indirectSpecular*=.45;'}),
  gilt:()=>liveSkin(m,'gilt'+!!m.map,{env:1.35,rough:m.map?.40:.30,metal:m.map?.62:.80,face:`vec4 g=round3(grainMap,own*2.2,normalize(liveUp)),h=round3(grainMap,own*.9+.2,normalize(liveUp));${m.map?'float gold=smoothstep(.02,.16,diffuseColor.r-diffuseColor.b)*step(diffuseColor.r*.42,diffuseColor.g);metalnessFactor*=gold;roughnessFactor=mix(.6,roughnessFactor,gold);':'diffuseColor.rgb=vec3(.92,.53,.105);'}diffuseColor.rgb*=.86+.26*h.r;roughnessFactor+=.20*(g.g-.5)+.10*(h.r-.5);normal=normalize(normal+.05*(g.xyz-.5));`}),
  // Beaten gold and silver leaf: the points carry the metal's colour.
  foil:()=>liveSkin(m,'foil',{env:1.45,rough:.30,metal:.82,face:`vec4 g=grain(liveAt.xz*3.1),h=grain(liveAt.xz*.8);if(dot(normal,vViewPosition)<0.)normal=-normal;diffuseColor.rgb*=.88+.24*h.r;roughnessFactor+=.22*(g.g-.5);normal=normalize(normal+.16*(g.xyz-.5));`}),
  paint:()=>liveSkin(m,'paint',{env:.8,rough:.42,face:`vec4 g=round3(grainMap,own*2.6,normalize(liveUp));diffuseColor.rgb*=.86+.28*g.r;roughnessFactor+=.2*(g.g-.5);`,light:OPEN_AIR}),
  cloth:()=>liveSkin(m,'cloth',{env:.6,rough:.8,metal:0,face:`
   vec2 w=vMapUv*vec2(150.,300.);float f=clamp(1.-length(fwidth(w))*.32,0.,1.),gold=smoothstep(.10,.30,diffuseColor.g-diffuseColor.b*1.2);float weave=sin(w.x*6.283)*sin(w.y*6.283);
   diffuseColor.rgb*=(1.+.20*f*weave)*(.82+.34*grain(vMapUv*vec2(1.3,2.6)).r);metalnessFactor=.75*gold;roughnessFactor=mix(.86,.42,gold)+.1*weave*f;`,light:OPEN_AIR+'reflectedLight.directDiffuse+=hue*directionalLights[0].color/PI*.03*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);'})
 })[m.userData.skin]()
 // ---- Flags: woven cloth with the sun behind it. The drawing on them stays exactly as it is.
 liveSkin(dhwajaM,'flag',{env:.7,rough:.8,face:`vec2 w=vMapUv*vec2(110.,560.);float f=clamp(1.-length(fwidth(w))*.35,0.,1.);diffuseColor.rgb*=1.+.10*f*sin(w.x*6.283)*sin(w.y*6.283);if(dot(normal,vViewPosition)<0.)normal=-normal;normal=normalize(normal+.10*(grain(vMapUv*vec2(1.,4.)).xyz-.5));`,light:OPEN_AIR+`float seen=${SUN_SEEN}reflectedLight.directDiffuse+=hue*hue/(.25+hue)*1.3*directionalLights[0].color/PI*seen*.55*max(0.,-dot(normal,directionalLights[0].direction));`})
 // Staff, cap and bells: polished brass, cast by hand.
 liveSkin(staffM,'staff',{env:1.6,rough:.28,metal:.95,face:`vec4 g=round3(grainMap,own*3.,normalize(liveUp));diffuseColor.rgb=vec3(.80,.52,.21)*(.86+.28*g.r);roughnessFactor+=.24*(g.g-.5);`})
}
// ---- Water. A jet is thin and breaks up: clear and smooth where it leaves the nozzle, a string of drops at the end. Its width stays the same whatever the size of the jet.
function waterJet(){
 const m=new T.MeshStandardMaterial({color:0xf2f8fa,roughness:.08,transparent:true,opacity:1,depthWrite:false,side:T.DoubleSide,envMapIntensity:1})
 m.customProgramCacheKey=()=>'jet';m.onBeforeCompile=s=>{
  s.uniforms.grainMap={value:grainMap}
  s.vertexShader='attribute vec3 core;attribute vec2 corner;varying vec4 along;varying vec2 vJet;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {vec3 k=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));float t=core.x;
  along=vec4(t,fract(dot(instanceMatrix[3].xyz,vec3(3.7,1.3,7.1))),k.y*2.4+k.x,abs(core.z)>1e-7?1.:0.);vJet=corner;}`)
  s.fragmentShader='varying vec4 along;varying vec2 vJet;uniform sampler2D grainMap;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  // A clear column that thins towards its rim, so it looks slimmer than it is. It comes apart only at the crown and where it lands.
  float t=along.x,l=t*along.z,drop=step(.5,along.w),facing=abs(dot(normal,normalize(vViewPosition)));vec4 a=texture2D(grainMap,vec2(l*.30-along.y*3.,along.y)),b=texture2D(grainMap,vec2(l*1.3+along.y,along.y*1.7+.3));
  float land=smoothstep(.72,.98,t),crest=smoothstep(.16,.0,abs(t-.54)),whole=max(land,.55*crest);
  normal=normalize(normal+.5*(b.xyz-.5)*(1.+whole));diffuseColor.rgb=vec3(.90,.94,.95);
  // From the crown on the column necks and parts into beads; a thin veil of spray stays between them.
  float bead=.5+.5*sin(l*41.+17.*a.r+13.*b.r+along.y*40.),cut=mix(-.3,.62,smoothstep(.38,.95,t)),whole1=smoothstep(cut-.16,cut+.16,bead*.38+b.g*.42+texture2D(grainMap,vec2(l*3.1,along.y)).b*.32);
  float streak=.80+.55*(b.g-.5)+.35*(a.g-.5),column=smoothstep(.02,.62,facing)*mix(.60,.80,whole)*streak*mix(.30,1.,whole1);
  // A drop is round and small.
  float round1=1.-smoothstep(.07,.20,length(vec2(vJet.x-.5,(vJet.y-.36)*.9)));
  diffuseColor.a=mix(column,round1*.95,drop)*smoothstep(1.06,.99,t);if(diffuseColor.a<.01)discard;`)
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {vec3 V=normalize(vViewPosition),S=directionalLights[0].direction;float g=dot(reflectedLight.indirectDiffuse,vec3(.21,.72,.07));reflectedLight.indirectDiffuse=vec3(g)*vec3(1.12,1.1,1.06);
  float ahead=pow(max(0.,dot(V,-S)),4.);float seen=${SUN_SEEN}reflectedLight.directDiffuse=directionalLights[0].color*mix(.45,1.,seen)*(.15+.09*whole+.35*ahead);
  // Single drops catch the sun.
  reflectedLight.directSpecular+=directionalLights[0].color*1.6*smoothstep(.93,.99,texture2D(grainMap,vec2(l*2.9,along.y*5.1)).a)*whole*step(.5,along.w)*.6;}`)}
 return m
}
function waterFoam(){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.5,transparent:true,opacity:.5,depthWrite:false});m.customProgramCacheKey=()=>'foam'
 m.onBeforeCompile=s=>{s.uniforms.grainMap={value:grainMap};s.vertexShader='varying vec3 foamAt;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n foamAt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader='varying vec3 foamAt;uniform sampler2D grainMap;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n diffuseColor.a*=1.35*(.35+.65*smoothstep(.34,.60,texture2D(grainMap,foamAt.xz*1.9).g));')}
 return m
}
