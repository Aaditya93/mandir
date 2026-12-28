// ---- Festival layer: painted colour, flowers, cloth, palms, fountains and the land around the site.
// Nothing here takes a place in the light atlas. Paint is a surface pattern (material.userData.paint, added in carveLight), and everything else
// uses plant, unlit or see-through materials, so this file can change without a new bake.
const chance=(s=>()=>(s=s*16807%2147483647)/2147483647)(4711)
const cloth=o=>{const m=new T.MeshStandardMaterial({roughness:.75,side:T.DoubleSide,...o});blooms.push(m);return m}
const coral=cloth({color:0xee4a1c}),frondGreen=cloth({color:0x5d8a34}),frondDry=cloth({color:0xa98a4a}),dyed=cloth({color:0xffffff,vertexColors:true,map:texture(128,64,c=>{
 // Petals of a marigold, one row of heads high. The corner stays white for plain cloth, which reads only that point.
 c.fillStyle='#fff';c.fillRect(0,0,128,64);let s=31;const next=()=>(s=s*16807%2147483647)/2147483647
 for(let i=0;i<150;i++){const x=6+next()*116,y=8+next()*48,r=4+next()*4;c.strokeStyle='rgba(70,18,0,'+(.07+.15*next())+')';c.lineWidth=1.2+next();c.beginPath();c.arc(x,y,r,3.3,6.1);c.stroke()}})})
// Masses of blossom: the leaf card in flower colours.
const bloomCard=(r,g,b)=>{const m=leafCards[0].clone();m.color.setRGB(r,g,b);leafCards.push(m);return m},flameCard=bloomCard(2.6,.30,.06)
const hue=h=>new T.Color(h).toArray()
const GENDA=[hue(0xff7a0c),hue(0xffbe1a)],YELLOW=hue(0xf6b012),WHITE=hue(0xf7f1e4),ORANGE=hue(0xf0690a),LEAF=hue(0x3d6b25)
// Loose triangles with a colour each, gathered into one mesh per place.
function fabric(){const p=[],c=[],own=[],uv=[];return {tri(a,b,d,k){p.push(...a,...b,...d);c.push(...k,...k,...k);own.push(...Array(9).fill(NaN));uv.push(0,0,0,0,0,0)},
 // A corner with its own facing, shade and place on the petals: [point, normal, colour, u, v].
 soft(...q){for(const [a,n,k,u,v] of q){p.push(...a);own.push(...n);c.push(...k);uv.push(u,v)}},quad(a,b,d,e,k){this.tri(a,b,d,k);this.tri(a,d,e,k)},done(M){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('normal',new T.Float32BufferAttribute(own,3));if(M)g.applyMatrix4(M)
 const n=g.attributes.normal;g.deleteAttribute('normal');g.computeVertexNormals();const flat=g.attributes.normal;for(let i=0;i<n.count;i++)if(!isNaN(n.getX(i)))flat.setXYZ(i,n.getX(i),n.getY(i),n.getZ(i))
 const o=new T.Mesh(g,dyed);o.castShadow=o.receiveShadow=true;scene.add(o)}}}
// ---- Marigold garlands: a ruffled rope of flower heads, orange and yellow with a white head now and then.
// Each head is a ball of petals: a full ring between two tight ones, shaded as a round thing and darker where two heads meet.
function rope(out,line,r=.055){
 const curve=new T.CatmullRomCurve3(line.map(p=>new T.Vector3(...p))),L=curve.getLength(),n=2*Math.max(2,Math.round(L/(r*1.6))),N=8,up=new T.Vector3(0,1,0),side=new T.Vector3(),b=new T.Vector3();let last
 for(let i=0;i<=n;i++){
  const p=curve.getPointAt(i/n),t=curve.getTangentAt(i/n),full=i%2;side.crossVectors(t,Math.abs(t.y)>.93?new T.Vector3(1,0,0):up).normalize();b.crossVectors(side,t)
  const now=Array.from({length:N},(_,j)=>{const a=(j+(i%4>1?.5:0))*2*pi/N,d=[0,1,2].map(k=>side.getComponent(k)*Math.cos(a)+b.getComponent(k)*Math.sin(a)),R=r*(full?1.2+(j%2?.07:-.05):.66);return {at:[p.x+R*d[0],p.y+R*d[1],p.z+R*d[2]],d}})
  if(last){
   const head=Math.floor((i-1)/2),h=head%14,k=h===13?WHITE:GENDA[+(h>6)],deep=k.map((v,e)=>v*[.80,.62,.6][e]),T3=[t.x,t.y,t.z]
   // Seen from the ball's middle, the tight ring behind faces back and the one ahead faces on.
   const corner=(ring,open,way,j,v)=>{const q=ring[j%N],m=q.d.map((c,e)=>open?c:c*.55+T3[e]*way*.83);return [q.at,m,open?k:deep,.08+.84*((j+head*3)%(N+1))/N,v]}
   for(let j=0;j<N;j++){const A=corner(last,!full,-1,j,full?.12:.5),B=corner(last,!full,-1,j+1,full?.12:.5),C=corner(now,full,1,j+1,full?.5:.88),D=corner(now,full,1,j,full?.5:.88);out.soft(A,B,C,A,C,D)}
  }
  last=now
 }
}
const sag=(a,b,d,n=8)=>Array.from({length:n+1},(_,i)=>{const t=i/n;return [0,1,2].map(k=>a[k]+(b[k]-a[k])*t-(k===1?d*4*t*(1-t):0))})
// A tassel: a short strand that ends in a fuller head and two mango leaves.
function tassel(out,[x,y,z],l,r=.055,u=1,v=0){
 rope(out,[[x,y,z],[x,y-l*.5,z],[x,y-l,z]],r);rope(out,[[x,y-l,z],[x,y-l-r*1.6,z]],r*1.7)
 for(const s of [-1,1])out.tri([x,y-l-r,z],[x+u*s*r*1.3,y-l-r*3.6,z+v*s*r*1.3],[x+u*s*r*.2,y-l-r*4.6,z+v*s*r*.2],LEAF)
}
// Swags along a beam from a to b, with a tassel where they meet.
function festoon(out,a,b,n,d,l,r=.055){
 const P=i=>a.map((v,k)=>v+(b[k]-v)*i/n),L=Math.hypot(b[0]-a[0],b[2]-a[2]),u=(b[0]-a[0])/L,v=(b[2]-a[2])/L
 for(let i=0;i<=n;i++){if(i<n)rope(out,sag(P(i),P(i+1),d),r);if(l)tassel(out,P(i),i===0||i===n?l*1.7:l,r,u,v)}
}
{
 // The main gate, front and back. The second gate hangs its own, in gate.js.
 for(const x of [GATE]){const o=fabric();for(const z of [19.0,17.0]){festoon(o,[x-2.6,7.06,z],[x+2.6,7.06,z],5,.5,.75,.085);for(const s of [-1,1])for(const k of [-.5,0,.5])tassel(o,[x+s*3.44+k,7.4,z+(z>18?.02:-.02)],1.9-Math.abs(k)*1.4,.075)}o.done()}
 // The dining hall's gate wears the same garlands, at its own size.
 {const o=fabric(),x=60.99,C=DINING.z;festoon(o,[x,4.86,C-1.45],[x,4.86,C+1.45],5,.27,.4,.05);for(const s of [-1,1])for(const k of [-.27,0,.27])tassel(o,[x,4.98,C+s*1.9+k],1.05-Math.abs(k)*1.4,.045);o.done()}
 // Across the forecourt, from the gate to the lamp pillars.
 const o=fabric();for(const s of [-1,1])rope(o,sag([GATE+s*3.44,7.5,17.1],[GATE+s*3.9,5.35,15.5],.9,12),.07)
 // It hangs almost straight, so that the plate over the ship's door is seen from the road.
 festoon(o,[GATE-3.5,5.5,15.5],[GATE+3.5,5.5,15.5],5,.2,.2,.07);o.done()
 // The porch of the temple: front and both sides, under the eave.
 const q=fabric(),y=deck+4.28;festoon(q,[31.45,y,-4.4],[31.45,y,4.4],7,.42,.42);for(const s of [-1,1])festoon(q,[26,y,s*4.55],[31.2,y,s*4.55],4,.42,.42)
 for(const s of [-1,1])festoon(q,[19.7-.72,deck+3.03,s*4.64],[19.7+.72,deck+3.03,s*4.64],3,.10,.10,.026)
 // The two side porches, under the eave.
 for(const s of [-1,1])festoon(q,[17.8,y,s*8.77],[21.6,y,s*8.77],4,.3,.34);q.done(squeeze0)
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
 const spout=new T.MeshStandardMaterial({color:0xeef8fb,roughness:.12,transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide}),foam=new T.MeshStandardMaterial({color:0xffffff,roughness:.5,transparent:true,opacity:.55,depthWrite:false})
 // One jet, one metre long and high: a thin stream that breaks up towards the end.
 const jet=(()=>{const v=[],n=26,N=5,ringAt=i=>{const t=i/n,x=t,y=4*t*(1-t),r=.013+.02*t*t*(1+.6*Math.sin(i*2.3));return Array.from({length:N},(_,j)=>{const a=j*2*pi/N;return [x,y+r*Math.cos(a),r*Math.sin(a)]})};for(let i=0;i<n;i++){const A=ringAt(i),B=ringAt(i+1);for(let j=0;j<N;j++){const k=(j+1)%N;v.push(...A[j],...A[k],...B[k],...A[j],...B[k],...B[j])}}
  for(let i=0;i<46;i++){const t=.45+.6*chance(),x=t,y=Math.max(0,4*t*(1-t))+(chance()-.5)*.12,z=(chance()-.5)*.13*t,s=.007+.01*chance();v.push(x-s,y-s,z,x+s,y-s,z,x,y+s,z+s)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.computeVertexNormals();g.userData.part='jet';return g})()
 const splash=(x,y,z,r)=>{for(let i=0;i<3;i++)instance(rippleRing,foam,x,y+.012+.002*i,z,r*(.4+.42*i),1,r*(.4+.42*i))}
 const rippleRing=new T.RingGeometry(.86,1,28);rippleRing.rotateX(-pi/2)
 const throwJet=(x,z,l,h,a,y=.3)=>{instance(jet,spout,x,y,z,l,h,1.1,a);splash(x+l*Math.cos(a),y-.03,z-l*Math.sin(a),.2)}
 // A row along the front and back of the lake, arching in towards the hull.
 for(let x=2.2;x<44.5;x+=2.1)for(const s of [-1,1]){if(s>0&&Math.abs(x-DOOR.x)<2.8)continue;throwJet(x,s*8.6,1.05,1.25,s*pi/2)}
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
 }
}
// ---- Lamp flames are drops, pale at the wick and orange at the tip.
flame.shape=(()=>{const g=lathe([[0,-1],[.42,-.86],[.72,-.55],[.8,-.22],[.68,.15],[.42,.55],[.18,.95],[0,1.45]],14),p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const t=(p.getY(i)+1)/2.45;c.push(1,.78-.52*t,.36*Math.pow(1-t,2)+.02)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g})()
flame.vertexColors=true;flame.color.set(0xffc070).multiplyScalar(2.1)
for(const [k,b] of [...batches])if(b.m===flame)b.g=flame.shape
// ---- Paint. Each string runs in the surface's shader with its place in the world (wPos), its facing (wNor) and its own colour.
// The colours are pigments used on Kutchi boats, doors and temple ceilings: indigo, vermilion, saffron, maroon, gold and lime white.
const pigments='const vec3 IND=vec3(.018,.035,.16),VER=vec3(.42,.035,.018),SAF=vec3(.80,.30,.02),MAR=vec3(.195,.017,.014),GLD=vec3(.78,.44,.10),LIM=vec3(.82,.74,.58),OXB=vec3(.16,.014,.012),MAD=vec3(.24,.020,.022);'
for(const m of [timber,timberLight])m.userData.paint='{'+pigments+`
 float y=wPos.y,s=rUv.x,px=max(fwidth(y)+.35*fwidth(s),.0008),wood=clamp(dot(diffuseColor.rgb,vec3(.33))/.13,.72,1.3);vec3 c=diffuseColor.rgb;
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
 diffuseColor.rgb=c;
 #undef LINE
}`.replaceAll('WALE0','6.09').replaceAll('WALE1',(deck-.75).toFixed(2))
// The marble of the temple: only the hall's ceilings are painted, and its carved bands gilded. Walls and pillars stay white.
// The wall with the three doors stands in a recess of the hall (TRIO in marble.js), so the paint begins at its face there.
const indoors='wPos.x>(abs(wPos.z)<'+slimZ(TRIO.room).toFixed(2)+'?'+(slimX(TRIO.wall)+.01).toFixed(2)+':13.40)&&wPos.x<23.57&&abs(wPos.z)<3.99&&wPos.y>'+(deck+.66).toFixed(2)
const HALL=(deck+4.4).toFixed(2),DOME=(deck+4.6).toFixed(2)
// The flat ceilings of the two side porches are painted like it.
const SIDE_CEILING='wNor.y<-.4&&abs(wPos.x-18.48)<2.1&&abs(wPos.z)>4.45&&abs(wPos.z)<8.3&&wPos.y>'+(deck+4.47).toFixed(2)+'&&wPos.y<'+(deck+4.72).toFixed(2)
mar.userData.paint='if(wPos.y>'+HALL+'&&wPos.y<'+(deck+6.4).toFixed(2)+'&&abs(wPos.z)<4.45&&wPos.x>12.98&&wPos.x<30.28||'+SIDE_CEILING+'){'+pigments+`
 vec2 c=wPos.xz-vec2(18.48,0.);float r=length(c),px=max(length(fwidth(wPos)),.0008),a=atan(c.y,c.x);vec3 v=diffuseColor.rgb;
 if(r<2.83&&wPos.y>HALLY-.0){
  // The dome: every stone ring takes its own ground colour and its own number of lotus petals.
  float t=clamp(atan((wPos.y-DOMEY)/1.55,r/2.6)/1.461,0.,1.),i=floor(t*9.),f=fract(t*9.),n=i<2.?28.:i<4.?24.:i<6.?16.:12.,e=px*n/(6.283*max(r,.3)),u=abs(fract(a*n/6.283+.5*mod(i,2.))-.5)*2.;
  vec3 g=mod(i,2.)<.5?IND:IND*.7;float w=.80*sqrt(max(0.,1.-f*f));
  v=mix(g,GLD,1.-smoothstep(-e*2.,e*2.,u-w));v=mix(v,g*1.25,1.-smoothstep(-e*2.,e*2.,u-w*.80));v=mix(v,GLD,1.-smoothstep(-e*2.,e*2.,u-.34*w));v=mix(v,GLD,smoothstep(.86,.90,f));
  // The rim and the crown are gold.
  if(r>2.52||wPos.y<DOMEY||r<.42){v=GLD;gild=.6;}
 }else if(wNor.y<-.4){
  // Flat ceilings: lotus coffers in a red and gold frame.
  bool porch=wPos.x>23.78;vec2 o=porch?wPos.xz-vec2(27.174,0.):c;float cell=porch?1.1:1.06;vec2 q=(fract(o/cell+.5)-.5)*cell,id=floor(o/cell+.5);
  v=IND;v=mix(v,GLD,petals(q,8.,.08,.40,.62,px));v=mix(v,LIM,petals(q,8.,.12,.34,.36,px));v=mix(v,VER,disc(q,.09,px));
  float b=max(abs(q.x),abs(q.y));v=mix(v,MAD,smoothstep(-px,px,b-.445));v=mix(v,GLD,smoothstep(-px,px,b-cell*.5+.03));
  if(!porch&&r<3.8){float n=36.,e=px*n/(6.283*r),u=abs(fract(a*n/6.283)-.5)*2.,f=clamp((r-2.83)/.72,0.,1.),w=.9*pow(1.-f,.6);v=mix(IND,GLD,1.-smoothstep(-e*2.,e*2.,u-w));v=mix(v,MAD,1.-smoothstep(-e*2.,e*2.,u-w*.8));v=mix(v,GLD,1.-smoothstep(-e*2.,e*2.,u-w*.32));v=mix(v,GLD,smoothstep(3.62,3.62+px,r));}
 }
 diffuseColor.rgb=v;
}`.replace('HALLY',HALL).replace('DOMEY',DOME).replace('DOMEY',DOME)
for(const m of [vineM,danceM,eleM])m.userData.paint='if('+indoors+'){diffuseColor.rgb=vec3(.74,.43,.13);gild=.7;}'
figM.userData.paint='if('+indoors+'&&wPos.y>'+(deck+1.3).toFixed(2)+'&&wPos.y<'+(deck+3.4).toFixed(2)+'){ground=vec3(.10,.02,.02);}'
// Doors and window frames in maroon, like the gates, picked out in ochre. The soil in the planters stays brown.
oak.userData.paint='if(abs(wNor.y)<.6&&!(wPos.y<1.6&&wPos.x>46.&&wPos.x<58.&&wPos.z>-26.&&wPos.z<0.)){float v=clamp(dot(diffuseColor.rgb,vec3(.33))/.09,.7,1.35);diffuseColor.rgb=vec3(.195,.017,.014)*v;}'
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
corridor.userData.paint='if(wNor.y>.4)diffuseColor.rgb*=.78;'
trim.userData.paint=`if(wNor.y>.4&&wPos.y<.32&&wPos.x>${CE[0].toFixed(2)}&&wPos.x<${CE[2].toFixed(2)}&&wPos.z>${CE[1].toFixed(2)}&&wPos.z<${CE[3].toFixed(2)})diffuseColor.rgb*=.78;`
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
// Farmland: strips of crop, fallow and mustard with green hedges between them, in place of one flat plain.
scene.children.find(o=>o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width===540).material.userData.paint=`{
 vec2 p=mat2(.961,.276,-.276,.961)*wPos.xz;float col=floor(p.x/58.),h0=fract(sin(col*91.7)*437.5);vec2 size=vec2(58.,20.+15.*h0),q=vec2(p.x/58.,p.y/size.y+h0*7.),id=floor(q),e=(.5-abs(fract(q)-.5))*size;
 float h=fract(sin(dot(id,vec2(41.3,289.1)))*4375.5),h2=fract(h*57.3),px=max(length(fwidth(wPos.xz)),.001),wob=.5*sin(wPos.x*.21+wPos.z*.13)+.35*sin(wPos.x*.6-wPos.z*.47);
 vec3 k=h<.3?vec3(1.85,1.24,.72):h<.44?vec3(2.15,1.50,.36):h<.64?vec3(1.42,.84,.58):h<.82?vec3(.86,.92,.52):vec3(1.45,1.10,.80);
 float rows=.5+.5*sin((h2<.5?p.x:p.y)*(h<.55?5.2:3.7));k*=1.+(h<.78?.28:.08)*(rows-.5)*clamp(.45/px-.2,0.,1.);
 float edge=min(e.x,e.y)+.5*wob;k=mix(k,vec3(.55,.66,.36),1.-smoothstep(.35,.8+px,edge));
 // The strip beside the walls stays plain, so the site sits quietly.
 float near=length(max(abs(wPos.xz-vec2(36.,-20.))-vec2(103.,46.),0.));k=mix(vec3(1.15,1.02,.78),k,smoothstep(3.,8.,near));
 diffuseColor.rgb*=k*(.92+.16*h2);
}`
