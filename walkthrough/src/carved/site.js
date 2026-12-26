// ---- Planting and water used across the site
const blooms=[0xf07c12,0xf8bd22,0xfaf5ea,0xe07f9f,0x557c3a,0x7d9a3c,0xa07c55].map(c=>new T.MeshStandardMaterial({color:c,roughness:.7,side:T.DoubleSide}))
const [marigold,saffron,jasmine,rosePink,padGreen,lawnGreen,bark]=blooms
const bloom=(()=>{const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1+.22*Math.sin(p.getX(i)*9+p.getY(i)*7+p.getZ(i)*11);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)}g.computeVertexNormals();return g})()
// A marigold head: two layers of ruffled petals.
const bud=(()=>{const v=[],n=[];for(const [r,y,c,t] of [[1.15,-.15,.35,0],[.78,.35,.85,.35]])for(let i=0;i<16;i++){const q=k=>{const a=k*pi/8+t,R=r*(k%2?.80:1);return [R*Math.cos(a),y+(k%2?.16:0),R*Math.sin(a)]},A=q(i),B=q(i+1);v.push(0,c,0,...B,...A);n.push(0,1,0,B[0],.6,B[2],A[0],.6,A[2])}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.normalizeNormals();g.isPlant=true;return g})()
// Five open petals, for champa and jasmine.
const star=(()=>{const v=[];for(let i=0;i<5;i++){const a=i*2*pi/5,q=(r,t,y)=>[r*Math.cos(a+t),y,r*Math.sin(a+t)];v.push(0,0,0,...q(.62,-.42,.22),...q(1,0,.34),0,0,0,...q(1,0,.34),...q(.62,.42,.22))}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.computeVertexNormals();g.isPlant=true;return g})()
const petal=new T.SphereGeometry(1,8,5);bloom.isPlant=true
// Farmland trees beyond the walls, so the site does not sit on an empty plain.
for(let i=0;i<64;i++){const a=i*2.4,r=62+i*1.9+rand()*14,x=40+r*1.35*Math.cos(a),z=-12+r*1.1*Math.sin(a);if(z>44||z<backLine(x)-6||x<-80||x>146)tree(x,z,2.2+rand()*2.2)}
for(let z=-36;z<17;z+=6.5){tree(-36-rand()*6,z+rand()*3,2.3+rand()*1.5);tree(138+rand()*6,z+rand()*3,2.3+rand()*1.5)}
const pinkTrim=(x,y,z,w,h,d)=>box(x,y,z,w,h,d,pinkS)
// Shade trees on the lawns behind and beside the buildings.
for(const [x,z,r] of [[-32,8,2.6],[-40,-3,3],[-34,-13,2.4],[-50,10,2.8],[-55,-6,2.5],[-44,-16,2.2],[4,-33,1.9],[24,-35,2.2],[70,-45,2.5],[84,-48,2.8],[98,-44.5,2.4],[112,-50,3],[126,-46,2.5],[120,-58,2.6],[104,-54,2.6]]){tree(x,z,r,1);stop(x,z,.8,.8)}
// A tuft of short grass. Tufts are scattered over every lawn so it reads as planted ground.
const tuft=(()=>{const v=[],n=[];for(let i=0;i<11;i++){const a=i*2.4,r=.10+.9*(i%7)/7,x=r*Math.cos(a),z=r*Math.sin(a),b=a*1.7,w=.075,h=.75+.5*((i*5)%7)/7;v.push(x-w*Math.cos(b),0,z-w*Math.sin(b),x+w*Math.cos(b),0,z+w*Math.sin(b),x+.35*Math.cos(b+1),h,z+.35*Math.sin(b+1));n.push(0,1,0,0,1,0,0,1,0)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.isPlant=true;return g})()
function blades(x0,z0,x1,z1,y,skip=()=>false,density=13){
 const n=Math.round((x1-x0)*(z1-z0)*density)
 for(let i=0;i<n;i++){const x=x0+rand()*(x1-x0),z=z0+rand()*(z1-z0);if(skip(x,z))continue;const s=.14+rand()*.08;instance(tuft,lawnGreen,x,y,z,s,.055+rand()*.05,s,rand()*6)}
}
// A stone ring round a tree, filled with flowers.
const kerbRing=lathe([[1,0],[1,.8],[.96,1],[.84,1],[.84,.3]],32)
function treeRing(x,z,mats,r=.78,y=0){
 instance(kerbRing,pinkS,x,y+.03,z,r,.24,r)
 for(let i=0;i<46;i++){const a=i*2.4,k=r*(.28+.52*Math.sqrt(i/46)),u=x+k*Math.cos(a),v=z+k*Math.sin(a),m=mats[i%mats.length];if(i%2)instance(spray,leafCards[i%3],u,y+.1,v,.28,.3,.28,a);if(m===jasmine||m===rosePink)instance(star,m,u,y+.36+rand()*.08,v,.065,.065,.065,a,.2);else instance(bud,m,u,y+.33+rand()*.08,v,.048,.038,.048,a)}
}
// A drift of flowers over low leaves. Order is random, so thinning with distance stays even.
function drift(x,z,w,d,mats,density=30){
 const n=Math.round(w*d*density)
 for(let i=0;i<n;i++){
  const u=x+(rand()-.5)*w,v=z+(rand()-.5)*d,h=.2+rand()*.16,s=.034+rand()*.02,m=mats[i%mats.length]
  if(m===jasmine||m===rosePink)instance(star,m,u,h+.04,v,s*1.7,s*1.7,s*1.7,rand()*6,rand()*.6-.3);else instance(bud,m,u,h,v,s*1.1,s*.85,s*1.1,rand()*6)
  if(i%3===0)instance(spray,leafCards[i%3],u,.03,v,.34,.3+rand()*.12,.34,rand()*6)
 }
}
const turf=(w,d)=>(m=>{m.color.multiplyScalar(3.9);return m})(finish('grass_ground',w/2.4,d/2.4,0xa4d27c,.96,.8))
function hedge(x,z,w,d,h=.42){
 const n=Math.max(1,Math.round(Math.max(w,d)/.42))
 for(let i=0;i<n;i++){const t=(i+.5)/n-.5,u=x+(w>d?t*w:0),v=z+(w>d?0:t*d)
  if(x>85&&(onWalk(u,v)||atWay(u,v)))continue
  if(i%2===0)instance(plants[i/2%4],foliage,u,.02,v,h*1.6,h*1.15,h*1.6,rand()*6);for(let e=0;e<6;e++)instance(spray,leafCards[e%3],u+(rand()-.5)*.4,.02,v+(rand()-.5)*.4,h*.95,h*.95,h*.95,rand()*6,rand()*.8-.4)}
}
// Ashoka: the narrow, drooping tree planted along temple approaches.
function ashoka(x,z,h){
 instance(branches,bark,x,h*.18,z,.05,h*.36,.05)
 for(let i=0;i<230;i++){
  const t=Math.pow(rand(),.8),y=.55+t*(h-.6),r=.50*Math.pow(1-t,.55)*(.55+.45*rand())+.05,a=i*2.4,s=.42+.4*(1-t)*rand()
  instance(spray,leafCards[i%3],x+r*Math.cos(a),y+.25,z-r*Math.sin(a),s*.9,s,s*.9,a,-2.5-.35*rand())
 }
 // Inner leaves close the crown around the trunk.
 for(let i=0;i<90;i++){const t=(i+.5)/90,a=i*2.4,k=.13*(1-t);instance(spray,leafCards[i%3],x+k*Math.cos(a),.75+t*(h-.9),z-k*Math.sin(a),.55,.6,.55,a,-1.2-rand()*1.6)}
}
// Champa: a small spreading tree in white blossom.
function champa(x,z,r,up=0){
 tree(x,z,r,up)
 // Blossoms sit on real leaf clusters, on the outside of the crown.
 const spots=[...leafSpots],cy=up+r*1.05
 for(let i=0;i<260;i++){const a=rand()*6.28,[u,y,v]=spots[Math.floor(rand()*spots.length)],s=.05+rand()*.025,X=u-x,Y=y-cy,Z=v-z,l=Math.hypot(X,Y,Z)||1,o=.10+.16*((i*7%10)/10);instance(star,i%5?jasmine:rosePink,u+X/l*o,y+Y/l*o,v+Z/l*o,s,s,s,a,-.5*Math.min(1,Math.hypot(X,Z)/r))}
}
const pad=new T.CircleGeometry(1,26,.12,6.04);pad.rotateX(-pi/2);pad.isPlant=true
function lotus(x,y,z,s,m=rosePink){
 for(let i=0;i<4;i++){const a=i*1.7+x*3,r=s*(.8+.55*(i%3)/2);instance(pad,padGreen,x+r*Math.cos(a),y+.006+.002*i,z+r*Math.sin(a),s*(.5+.12*(i%2)),1,s*(.5+.12*(i%2)),a*2)}
 for(const [n,r,tilt,l] of [[8,.21,.45,.24],[7,.12,.95,.24],[5,.05,1.25,.2]])for(let i=0;i<n;i++){const a=i*2*pi/n+tilt;instance(petal,m,x+s*r*Math.cos(a),y+s*(.09+.12*tilt),z-s*r*Math.sin(a),s*l,s*.035,s*.105,a,tilt)}
 instance(petal,saffron,x,y+s*.2,z,s*.07,s*.06,s*.07)
}
const ripple=(()=>{
 const N=256,h=new Float32Array(N*N),c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),d=g.createImageData(N,N)
 const waves=Array.from({length:22},(_,i)=>[Math.round((i%7-3)*1.7)||1,Math.round((i*5%11)-5)||2,i*1.3,1/(1+i*.12)])
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0;for(const [a,b,p,k] of waves)v+=k*Math.sin((a*x+b*y)/N*2*pi+p);h[y*N+x]=v}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=4*(y*N+x),u=h[y*N+(x+1)%N]-h[y*N+x],v=h[((y+1)%N)*N+x]-h[y*N+x];d.data.set([128+u*120,128+v*120,255,255],i)}
 g.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=6;return t
})()
const waters=[]
function water(x,y,z,w,d,tone=0x2fa3a6){
 const n=ripple.clone();n.repeat.set(w/3.2,d/3.2);n.needsUpdate=true
 const m=new T.MeshStandardMaterial({color:tone,roughness:.07,normalMap:n,normalScale:new T.Vector2(.16,.16),transparent:true,opacity:.93,depthWrite:false});m.userData.water=true
 const o=plane(scene,x,y,z,w,d,m);o.castShadow=false;waters.push({x,y,z,w,d})
}
// ---- Small stone structures
const cupola=lathe([[1,0],[1.04,.05],[1,.1],[.97,.3],[.88,.55],[.7,.8],[.44,.97],[.16,1.06],[.1,1.12],[0,1.12]],28)
const kalash=lathe([[.32,0],[.36,.06],[.2,.14],[.14,.2],[.3,.34],[.32,.5],[.12,.68],[.18,.75],[.06,.84],[.01,1.25]],16)
const tier=facet([[1,0],[1,.7],[1.05,.76],[1.05,1],[0,1]])
function chhatri(x,y,z,r,h){
 for(const u of [-1,1])for(const v of [-1,1]){instance(shaft,trim,x+u*r*.72,y,z+v*r*.72,.62*r,h/1.75,.62*r);box(x+u*r*.72,y+.05,z+v*r*.72,.3*r,.1,.3*r,pinkS)}
 box(x,y+h+.06,z,r*2,.13,r*2,velaP);box(x,y+h+.17,z,r*2.5,.07,r*2.5,pinkS);box(x,y+h+.24,z,r*2.1,.08,r*2.1,trim)
 instance(cupola,trim,x,y+h+.28,z,r*.92,r*.8,r*.92);instance(kalash,brass,x,y+h+.28+r*.86,z,r*.34,r*.4,r*.34)
}
// Lamp pillar in the manner of a manastambha: carved base, faceted shaft with rings of lamps, canopy.
function stambha(x,z){
 box(x,.14,z,1.5,.28,1.5,trim);box(x,.5,z,1.2,.46,1.2,gajaP);box(x,.78,z,1.32,.1,1.32,trim);box(x,1.42,z,.84,1.2,.84,janghaP);box(x,2.07,z,1.04,.1,1.04,trim)
 instance(shaft,trim,x,2.12,z,1.45,1.35,1.45)
 for(const y of [2.75,3.6,4.3]){instance(tier,pinkS,x,y,z,.42,.1,.42);for(let i=0;i<8;i++){const a=i*pi/4,u=x+.42*Math.cos(a),v=z+.42*Math.sin(a);instance(bowl,brass,u,y+.13,v,.5,.5,.5);oval(u,y+.24,v,.022,.055,.022,flame)}}
 box(x,4.52,z,.62,.12,.62,pinkS);chhatri(x,4.58,z,.42,.62);stop(x,z,1.5,1.5);lanterns.push([x,3.4,z,14])
}
function planter(x,y,z,w,d,mats){
 box(x,y+.24,z,w,.48,d,velaP);box(x,y+.51,z,w+.12,.07,d+.12,trim);box(x,y+.55,z,w-.12,.02,d-.12,oak)
 const n=Math.round(w*d*48);for(let i=0;i<n;i++){const u=x+(rand()-.5)*(w-.2),v=z+(rand()-.5)*(d-.2);instance(spray,leafCards[i%3],u,y+.54,v,.34,.34,.34,rand()*6);instance(bloom,mats[i%mats.length],u,y+.74+rand()*.16,v,.042,.032,.042)}
}
// ---- The ship's basin: exactly the 150 x 60 ft reservation on the drawing, measured over its stone rim
const basin={x0:0,x1:45.72,z:9.144}
{
 const E=.42,w=45.72-2*E,cx=45.72/2,z=9.144-E,hx=w/2
 water(cx,.26,0,w,2*z)
 for(const s of [-1,1]){
  box(cx,.2,s*(z+.12),w+.4,.4,.24,velaP);box(cx,.43,s*(z+.21),w+.84,.08,.42,trim)
  box(cx+s*(hx+.12),.2,0,.24,.4,2*z+.48,velaP);box(cx+s*(hx+.21),.43,0,.42,.08,2*z+.84,trim)
 }
 for(const [x,zz,s] of [[1.6,7.6,.62],[3,7.9,.5],[1.1,5.8,.46],[1.5,-7.5,.6],[3.6,-7.9,.5],[1.2,-5.5,.42],[43.9,7.7,.6],[42.1,7.9,.5],[44.8,6,.46],[44.2,-7.5,.62],[42.4,-8,.46],[44.5,-5.6,.42],[9,8.1,.4],[20.5,8.1,.4],[36.5,8.1,.4]])lotus(x,.265,zz,s,rand()<.35?jasmine:rosePink)
}
// ---- Hull ornament: carved strakes, stem posts, marble balustrade
const giltV=surface(0xc18a45),giltG=surface(0xb67f3e);reliefs.push([giltV,'vela',{aspect:4,tile:.9}],[giltG,'gaja',{aspect:4,tile:1.2}])
function strake(y,h,k,m,t=.07,step=3){
 // The hull flares outward, most of all at the tips, so each piece is thick enough to stand proud of the planks from its foot to its top.
 const top=hullK(y+h/2+.1),foot=hullK(y-h/2),mid=(top+foot)/2+k-hullK(y)
 // Short pieces follow the tight curve at bow and stern.
 for(let i=0,n;i<perimeter.length;i+=n){n=i%91<18||i%91>71?1:step;const [a,b]=perimeter[i],[c,d]=perimeter[(i+n)%perimeter.length],l=Math.hypot(c-a,d-b)
  if(l<1e-6)continue
  const out=Math.abs((a-22.7)*(d-b)-b*(c-a))/l
  // Bands stop on either side of the door in the hull.
  const p=22.7+(a-22.7)*mid,q=22.7+(c-22.7)*mid,D0=DOOR.x-DOOR.half-.65,D1=DOOR.x+DOOR.half+.65
  for(const [u,v] of i<90&&y<3.4&&p<D1&&q>D0?[[p,D0],[D1,q]]:[[p,q]]){
   if(i<90&&v-u<.01)continue
   const f=u===p&&v===q?.5:((u+v)/2-p)/(q-p),w=u===p&&v===q?1:(v-u)/(q-p)
   box(p+(q-p)*f,y,(b+(d-b)*f)*mid,l*mid*w+.02,h,t+(top-foot)*out,m,-Math.atan2(d-b,c-a))
  }}
}
for(const [d,h,m,o,t] of [[.42,.46,giltG,.0022,.08],[.7,.06,brass,.003,.09],[.15,.06,brass,.003,.1]])strake(deck-d,h,hullK(deck-d)+o,m,t);for(const [y,h,m,o] of [[4.2,.3,giltV,.003],[4,.05,brass,.004],[4.4,.05,brass,.004]])strake(y,h,hullK(y)+o,m,.07+o)
strake(1.02,.26,hullK(1.02)+.003,giltV,.07);strake(.84,.05,hullK(.84)+.004,brass,.08);strake(1.19,.05,hullK(1.19)+.004,brass,.08)
{
 // Stem and stern posts rise to the deck and end under the bridges.
 const curve=new T.CatmullRomCurve3([[40,-.1],[40.95,.35],[42.35,1.05],[43.85,2.3],[44.6,3.63],[44.72,3.95]].map(([x,y])=>new T.Vector3(x,y<4.03?y*deck/4.03:y+deck-4.03,0))),n=60,L=[],R=[]
 for(let i=0;i<=n;i++){const t=i/n,p=curve.getPoint(t),q=curve.getTangent(t),w=.40*(1-.72*t)+.04;L.push([p.x-q.y*w,p.y+q.x*w]);R.push([p.x+q.y*w,p.y-q.x*w])}
 const s=new T.Shape();[...L,...R.reverse()].forEach(([x,y],i)=>i?s.lineTo(x-22.7,y):s.moveTo(x-22.7,y));s.closePath()
 const stem=new T.ExtrudeGeometry(s,{depth:.44,bevelSize:.03,bevelThickness:.04,bevelSegments:2})
 for(const q of [0,pi]){
  instance(stem,timberLight,22.7,0,q?.22:-.22,1,1,1,q)
  const c=Math.cos(q)
  for(let i=8;i<=n;i+=2){const p=curve.getPoint(i/n);for(const v of [-.27,.27])instance(smooth,brass,22.7+c*(p.x-22.7),p.y,v,.05,.05,.03)}
  // The painted eye that looks ahead of every Kutchi vessel.
  for(const v of [-1,1]){const x=22.7+c*19.2,zz=v*beam(x)*hullK(5.6)*(1+.012);const t=-Math.atan2((beam(x+.3)-beam(x-.3))*v,.6);instance(smooth,trim,22.7+(x-22.7)*hullK(5.6),5.6,zz,.62,.3,.06,t);instance(smooth,shade,22.7+(x-22.7)*hullK(5.6),5.6,zz+v*.03,.19,.19,.06,t)}
 }
}
// ---- Foredeck: an inlaid mandala
const deckStop=(x,z,w,d)=>{const u=(34-x)/.59,v=9.144-z/.59;temple.solid.push([u-w/1.18,v-d/1.18,u+w/1.18,v+d/1.18])}
{
 const map=texture(1024,1024,c=>{
  c.translate(512,512);const ring=(r,f)=>{c.fillStyle=f;c.beginPath();c.arc(0,0,r,0,7);c.fill()}
  const petals=(n,r0,r1,w,f)=>{c.fillStyle=f;for(let i=0;i<n;i++){c.save();c.rotate(i*2*pi/n);c.beginPath();c.moveTo(r0,0);c.quadraticCurveTo((r0+r1)/2,-w,r1,0);c.quadraticCurveTo((r0+r1)/2,w,r0,0);c.fill();c.restore()}}
  ring(506,'#8f5a45');ring(490,'#f3e9d8');petals(48,410,486,20,'#a8664c');ring(404,'#4d4a45');ring(396,'#e9dcc4');petals(24,270,392,46,'#b97a4c');petals(24,300,372,22,'#f6eddc');ring(262,'#8f5a45');ring(252,'#f3e9d8');petals(8,96,250,74,'#c48c4d');petals(8,120,228,40,'#f7efdf');ring(92,'#8f5a45');ring(80,'#f3e9d8');petals(8,8,76,20,'#a8664c')
 })
 const m=new T.MeshStandardMaterial({map,roughness:.3}),g=new T.CircleGeometry(2.7,72),o=new T.Mesh(g,m);o.rotation.x=-pi/2;o.position.set(38.4,deck+.012,0);o.receiveShadow=true;scene.add(o)
}
// ---- Approach garden, between the basin and the road
for(const [a,b] of [[-1.2,GATE-4.7],[GATE+4.7,45.6]]){
 const w=b-a,cx=(a+b)/2
 box(cx,.05,13.1,w,.1,4.4,turf(w,4.4))
 for(const s of [-1,1]){pinkTrim(cx,.09,13.1+s*2.26,w+.24,.18,.12);pinkTrim(cx+s*(w/2+.06),.09,13.1,.12,.18,4.4)}
 drift(cx,14.95,w-1.2,.42,[marigold]);drift(cx,14.48,w-1.6,.36,[saffron]);drift(cx,11.28,w-1.2,.4,[jasmine,rosePink])
 hedge(cx,11.72,w-1,.4,.34)
 blades(a+.1,11,b-.1,15.2,.105)
 for(let x=a+.9;x<b;x+=(w-1.8)/Math.round((w-1.8)/5.9)-1e-6)ashoka(x,14.1,4.9+rand()*.6)
}
for(const x of [GATE-13.9,GATE+13.9,41.8])champa(x,12.9,1.75)
for(const x of [GATE-8.1,GATE+8.1,36]){for(let i=0;i<72;i++){const a=i*2*pi/72;for(const [r,m] of [[1.02,marigold],[.93,marigold],[.82,saffron],[.73,saffron],[.62,marigold]])instance(bloom,m,x+r*Math.cos(a+r),.2+.12*(1-r),13+r*Math.sin(a+r),.045,.035,.045)}shrub(x,13,.55)}
stambha(GATE-3.9,13);stambha(GATE+3.9,13)
// Planted strip outside the rear and side passages is left clear for the walk around the basin.

// ---- Second court, laid out from the architect's plan (94 ft court, water body, diagonal walks)
const px=([u,v])=>[89.77+(u-127)/1038*28.43,-26.91+(v-107)/1038*28.43],MID={x:103.98,z:-12.7}
const court={t0:px([497,474]),t1:px([783,774]),p0:px([553,532]),p1:px([738,712])}
const walks=[[[619,131],[149,594],2],[[668,124],[811,265],2],[[790,268],[960,268],1.3],[[950,262],[950,520],1.35],[[944,505],[1050,606],1.35],[[1040,606],[1160,606],1],[[1100,620],[764,957],1],[[866,874],[1135,1140],1],[[553,756],[760,963],1.3],[[560,742],[165,1137],1.3],[[125,628],[402,898],2],[[150,110],[345,300],1],[[1139,110],[960,280],1]]
// The court floor as drawn: x0, z0, x1, z1.
const CE=[89.62,-26.92,118.23,1.67]
// The two beds the drawing prints a height in: outline and height above the court floor. Both are planted, so nobody walks on them.
const beds=[[[[97.55,-19.25],[103.99,-25.69],[107.6,-22],[107.6,-16.7],[100.17,-16.7]],.75],[[[107.6,-21.85],[111.57,-21.85],[111.57,-12.69],[113.52,-10.75],[107.19,-4.36],[102.75,-8.8],[107.6,-8.8]],.3]]
const inRing=(q,x,z)=>q.reduce((o,[a,b],i)=>{const [c,d]=q[(i+1)%q.length];return (b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b)?!o:o},false)
const bedAt=(x,z)=>beds.find(([q])=>inRing(q,x,z))?.[1]??0
// An upright prism on a ground outline, from y up by h.
function prism(q,y,h,m){
 const g=new T.ExtrudeGeometry(new T.Shape(q.map(([x,z])=>new T.Vector2(x,-z))),{depth:h,bevelEnabled:false});g.rotateX(-pi/2);g.translate(0,y,0);g.rotatedUp=g.shown=true
 const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;scene.add(o)
}
// Ground in front of the steps into the court stays clear.
const atWay=(x,z)=>courtWays.some(([n,q])=>n%2?Math.abs(z-q)<1.7&&(n===1?x<92:x>116):Math.abs(x-q)<1.7&&(n===0?z<-24.7:z>-.7))
const courtTrees=[],onWalk=(x,z,r=.3)=>walks.some(([a,b,w])=>{const [p,q]=px(a),[u,v]=px(b),t=Math.max(0,Math.min(1,((x-p)*(u-p)+(z-q)*(v-q))/((u-p)**2+(v-q)**2)));return Math.hypot(x-p-t*(u-p),z-q-t*(v-q))<w/2+r})||x>court.t0[0]-.8&&x<court.t1[0]+.8&&z>court.t0[1]-.8&&z<court.t1[1]+.8
{
 const [ex0,ez0,ex1,ez1]=CE,ew=ex1-ex0,ed=ez1-ez0,ecx=(ex0+ex1)/2,ecz=(ez0+ez1)/2
 box(ecx,.02,ecz,ew-.5,.05,ed-.5,turf(ew-.5,ed-.5))
 // A stone margin closes the gap between the lawn and the galleries.
 for(const z of [ez0+.3,ez1-.3])box(ecx,.03,z,ew,.05,.6,trim)
 for(const x of [ex0+.3,ex1-.3])box(x,.03,ecz,.6,.05,ed,trim)
 for(const [a,b,w] of walks){
  const [x,z]=px(a),[u,v]=px(b),l=Math.hypot(u-x,v-z),t=-Math.atan2(v-z,u-x)
  box((x+u)/2,.052,(z+v)/2,l+w*.5-.2,.05,w+.22,pinkS,t)
  // Laid as separate flagstones with narrow joints.
  const len=l+w*.5-.16,count=Math.round(len/1.05),p=len/count,cx=(x+u)/2,cz=(z+v)/2
  for(let i=0;i<count;i++){const o=(i+.5)*p-len/2;box(cx+o*Math.cos(t),.062,cz-o*Math.sin(t),p-.014,.05,w,trim,t)}
 }
 // Raised beds: a stone retaining wall with a coping, turf on top. Walking is stopped row by row, inside the outline.
 const soil=turf(1,1)
 for(const [q,h] of beds){
  prism(q,0,h-.02,pinkS);prism(q,h-.02,.025,soil)
  q.forEach(([a,b],i)=>{const [c,d]=q[(i+1)%q.length],l=Math.hypot(c-a,d-b),nx=-(d-b)/l,nz=(c-a)/l,k=inRing(q,(a+c)/2+nx*.1,(b+d)/2+nz*.1)?.08:-.08;box((a+c)/2+nx*k,h+.02,(b+d)/2+nz*k,l,.06,.16,trim,-Math.atan2(d-b,c-a))})
  const xs=q.map(p=>p[0]),zs=q.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
  const cross=z=>q.flatMap(([a,b],i)=>{const [c,d]=q[(i+1)%q.length];return (b>z)!==(d>z)?[a+(c-a)*(z-b)/(d-b)]:[]}).sort((u,v)=>u-v)
  for(let z=z0;z<z1-.01;z+=.4){const Z=Math.min(z1,z+.4),A=cross(z+.001),B=cross(Z-.001);for(let i=0;i<A.length;i+=2){const u=Math.max(A[i],B[i]??A[i]),v=Math.min(A[i+1],B[i+1]??A[i+1]);if(v>u)stop((u+v)/2,(z+Z)/2,v-u,Z-z)}}
  blades(x0,z0,x1,z1,h,(x,z)=>!inRing(q,x,z)||onWalk(x,z,.12),9)
 }
 // Raised terrace with two steps, then the water.
 const [x0,z0]=court.t0,[x1,z1]=court.t1,[a0,b0]=court.p0,[a1,b1]=court.p1,cx=(x0+x1)/2,cz=(z0+z1)/2,pcx=(a0+a1)/2,pcz=(b0+b1)/2
 box(cx,.075,cz,x1-x0+.8,.15,z1-z0+.8,sand)
 const slab=(x,z,X,Z)=>{box((x+X)/2,.15,(z+Z)/2,X-x,.3,Z-z,trim)}
 slab(x0,z0,x1,b0);slab(x0,b1,x1,z1);slab(x0,b0,a0,b1);slab(a1,b0,x1,b1)
 for(const [x,z,w,d] of [[pcx,b0,a1-a0+.4,.2],[pcx,b1,a1-a0+.4,.2],[a0,pcz,.2,b1-b0+.4],[a1,pcz,.2,b1-b0+.4]]){box(x,.34,z,w,.1,d,pinkS)}
 water(pcx,.2,pcz,a1-a0,b1-b0)
 // One corner of the water is cut off, as on the drawing.
 {const s=new T.Shape([[0,0],[1.78,0],[0,1.79]].map(([x,y])=>new T.Vector2(x,y))),g=new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false});g.rotateX(-pi/2);g.translate(a0,0,b1);g.rotatedUp=g.shown=true;const o=new T.Mesh(g,trim);o.castShadow=o.receiveShadow=true;scene.add(o)}
 // A small marble canopy stands in the water over a lotus seat, after the water shrine at Pawapuri.
 instance(tier,trim,pcx,.1,pcz,1.12,.26,1.12);instance(tier,pinkS,pcx,.34,pcz,.96,.16,.96);chhatri(pcx,.5,pcz,.78,1.75)
 for(let i=0;i<12;i++){const a=i*pi/6;instance(smooth,trim,pcx+.27*Math.cos(a),.66,pcz-.27*Math.sin(a),.16,.05,.075,a,.5)}
 instance(tier,trim,pcx,.5,pcz,.26,.2,.26);lanterns.push([pcx,1.95,pcz,16]);instance(bowl,brass,pcx,1.98,pcz,.8,.8,.8);oval(pcx,2.16,pcz,.03,.08,.03,flame)
 for(const [u,v,s] of [[590,570,.42],[700,560,.36],[715,680,.4],[640,690,.34],[575,640,.32]]){const [x,z]=px([u,v]);lotus(x,.205,z,s,u<600?jasmine:rosePink)}
 // Planters carry the row of palms drawn on the terrace edge.
 for(const [u,v,w,d] of [[572,494,2.6,.55],[690,755,3.1,.5],[768,640,.5,2.4]]){const [x,z]=px([u,v]);planter(x,.3,z,w,d,[marigold,jasmine]);stop(x,z,w+.1,d+.1)}
 // Trees and shrub belts follow the drawing.
 for(const [u,v,r] of [[165,190,1.5],[300,345,1.4],[200,455,1.3],[270,140,1.3],[395,215,1.3],[915,200,1.4],[1041,136,1.5],[1125,330,1.5],[1130,700,1.4],[1090,960,1.5],[300,1085,1.4],[480,1100,1.3],[850,1090,1.4],[966,1042,1.3],[210,960,1.3]]){const [x,z]=px([u,v]);const y=bedAt(x,z);tree(x,z,r+rand()*.3,1.15+y);treeRing(x,z,u%2?[jasmine,rosePink]:[marigold,saffron],.78,y);courtTrees.push([x,z])}
 for(const [u,v,r] of [[506,336,1.35],[330,540,1.5],[865,390,1.35],[930,690,1.2],[790,840,1.3],[330,725,1.35]]){const [x,z]=px([u,v]);const y=bedAt(x,z);champa(x,z,r,.9+y);treeRing(x,z,[jasmine,rosePink],.78,y);courtTrees.push([x,z])}
 // Every walk is edged with a low hedge and a ribbon of flowers, as the drawing plants them.
 const inside=(x,z)=>x>90.5&&x<117.4&&z>-26.05&&z<.8
 walks.forEach(([a,b,w],k)=>{
  const [x,z]=px(a),[u,v]=px(b),l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,n=Math.round(l/.5),m=[[marigold,saffron],[jasmine,rosePink],[saffron,marigold]][k%3]
  for(const q of [-1,1])for(let i=0;i<=n;i++){
   const t=l*i/n,o=q*(w/2+.42),X=x+dx*t-dz*o,Z=z+dz*t+dx*o
   if(!inside(X,Z)||onWalk(X,Z,.22)||atWay(X,Z))continue
   const Y=bedAt(X,Z)
   if(i%4===0)instance(plants[i/4%4],foliage,X,Y+.02,Z,.72,.46+rand()*.1,.72,rand()*6);for(let e=0;e<5;e++)instance(spray,leafCards[e%3],X+(rand()-.5)*.55*dx-dz*(rand()-.5)*.2,Y+.02,Z+(rand()-.5)*.55*dz+dx*(rand()-.5)*.2,.40,.36,.40,rand()*6,rand()*.8-.4)
   for(let e=0;e<12;e++){const U=X-dz*q*(.34+rand()*.3)+(rand()-.5)*.5*dx,V=Z+dx*q*(.34+rand()*.3)+(rand()-.5)*.5*dz,M=m[e%2];if(M===jasmine||M===rosePink)instance(star,M,U,Y+.19+rand()*.1,V,.055,.055,.055,rand()*6,rand()*.5-.25);else instance(bud,M,U,Y+.13+rand()*.1,V,.05,.04,.05,rand()*6);if(e%2===0)instance(spray,leafCards[e%3],U,Y+.01,V,.36,.27,.36,rand()*6)}
  }
 })
 for(const [u,v,w,d] of [[385,1128,12,.5],[900,1128,12,.5],[1146,860,.5,8],[1146,330,.5,8],[146,360,.5,6],[146,850,.5,8]]){const [x,z]=px([u,v]);const q=Math.min(w,w<1?w:Math.abs(x-MID.x)*2-3);hedge(x,z,q,d,.4)}
 blades(90.1,-26.45,117.75,1.2,.045,(x,z)=>bedAt(x,z)||onWalk(x,z,.12)||courtTrees.some(([a,b])=>Math.hypot(x-a,z-b)<.8))
 // Low stone lamps light the walks at dusk.
 for(const [u,v] of [[545,430],[735,430],[545,810],[745,810],[215,600],[1010,560]]){const [x,z]=px([u,v]);if(onWalk(x,z,.2))continue
  const y=bedAt(x,z);box(x,y+.1,z,.5,.2,.5,trim);box(x,y+.42,z,.34,.46,.34,janghaP);box(x,y+.68,z,.44,.07,.44,trim);instance(shaft,trim,x,y+.7,z,.62,.42,.62);box(x,y+1.47,z,.4,.06,.4,pinkS);chhatri(x,y+1.5,z,.21,.34);instance(bowl,brass,x,y+1.58,z,.42,.42,.42);oval(x,y+1.7,z,.022,.055,.022,flame);stop(x,z,.5,.5)}
 for(const [x,z] of courtTrees)stop(x,z,.7,.7)
 // Stone benches face the water. The eastern one stands on the terrace, clear of the raised bed.
 for(const [x,z,y] of [[...px([470,560]),0],[...px([470,660]),0],[107.1,-14.5,.3]]){box(x,y+.44,z,1.5,.08,.46,trim,pi/2);for(const q of [-.55,.55])box(x,y+.22,z-q,.1,.4,.4,pinkS,pi/2);stop(x,z,.5,1.5)}
 // In the passages beside the court the drawing has two planter strips with 45 degree ends and two benches in each.
 // They stand on the gallery floor. No height is printed; the planter walls are seat height.
 for(const [out,into,z0,z1,seats] of [[88.18,88.97,-9.73,.14,[[-7.95,-5.65],[-4,-1.72]]],[119.79,119,-25.53,-13.92,[[-22.88,-20.57],[-18.95,-16.65]]]]){
  const y=LEVELS[0],d=into-out,w=Math.abs(d),cx=(out+into)/2
  const at=(x,z)=>[x,Math.max(z0+Math.abs(x-out),Math.min(z1-Math.abs(x-out),z))]
  for(const [a,b] of [[z0,seats[0][0]],[seats[0][1],seats[1][0]],[seats[1][1],z1]]){
   const q=(i,k)=>[at(out+i*d/w,a+k),at(into-i*d/w,a+k),at(into-i*d/w,b-k),at(out+i*d/w,b-k)]
   prism(q(0,0),y,.4,velaP);prism(q(.09,.09),y+.4,.015,oak)
   const n=Math.round((b-a)*w*40)
   for(let i=0;i<n;i++){const [u,v]=at(out+d*(.14+.72*rand()),a+.14+rand()*(b-a-.28)),m=[marigold,jasmine,saffron,rosePink][i%4];instance(spray,leafCards[i%3],u,y+.38,v,.26,.26,.26,rand()*6);instance(bloom,m,u,y+.56+rand()*.12,v,.04,.03,.04)}
  }
  for(const [a,b] of seats){box(cx,y+.44,(a+b)/2,w-.09,.08,b-a,trim);for(const v of [a+.3,b-.3])box(cx,y+.2,v,w-.2,.4,.14,pinkS)}
  solids[0].push([Math.min(out,into),z0,Math.max(out,into),z1,1])
 }
}
function courtHeight(x,z){
 const [x0,z0]=court.t0,[x1,z1]=court.t1
 if(x>x0&&x<x1&&z>z0&&z<z1)return .3
 return x>x0-.4&&x<x1+.4&&z>z0-.4&&z<z1+.4?.15:0
}
const inPool=(x,z,r=0)=>x>court.p0[0]-r&&x<court.p1[0]+r&&z>court.p0[1]-r&&z<court.p1[1]+r
const inBasin=(x,z,r=0)=>x>basin.x0-r&&x<basin.x1+r&&Math.abs(z)<basin.z+r
