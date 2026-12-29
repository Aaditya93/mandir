// ---- Planting and water used across the site
const blooms=[0xf07c12,0xf8bd22,0xfaf5ea,0xe07f9f,0x557c3a,0x7d9a3c,0xa07c55].map(c=>new T.MeshStandardMaterial({color:c,roughness:.7,side:T.DoubleSide}))
const [marigold,saffron,jasmine,rosePink,padGreen,lawnGreen,bark]=blooms
const bloom=(()=>{const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1+.22*Math.sin(p.getX(i)*9+p.getY(i)*7+p.getZ(i)*11);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)}g.computeVertexNormals();return g})()
// A marigold head: four rings of ruffled petals over a small green cup, the outer ones hanging, the inner ones closed.
const bud=(()=>{const v=[],n=[],N=9;for(const [r,y,c,t,turn] of [[1.18,-.10,-.02,.0,1],[1.0,.24,.16,.35,1],[.74,.52,.36,.7,1],[.42,.72,.52,.2,1]])for(let i=0;i<N;i++){const a=(i+t)*2*pi/N,e=.60*pi/N*2,R=r*(1+.10*Math.sin(i*4.1+t*9)),q=(k,f,h)=>[R*f*Math.cos(a+k),h,R*f*Math.sin(a+k)],O=[0,c-.10,0],A=q(-e,.86,y+.04),B=q(0,1.04,y-.05+.05*Math.sin(i*2.3)),C=q(e,.86,y+.04),up=(P,k)=>{const l=Math.hypot(P[0],P[2])||1;return [P[0]/l*k,.75,P[2]/l*k]};v.push(...O,...B,...A,...O,...C,...B);n.push(0,1,0,...up(B,.9),...up(A,.6),0,1,0,...up(C,.6),...up(B,.9))}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.normalizeNormals();g.isPlant=true;return g})()
// Five open petals, for champa and jasmine.
const star=(()=>{const v=[];for(let i=0;i<5;i++){const a=i*2*pi/5,q=(r,t,y)=>[r*Math.cos(a+t),y,r*Math.sin(a+t)];v.push(0,0,0,...q(.62,-.42,.22),...q(1,0,.34),0,0,0,...q(1,0,.34),...q(.62,.42,.22))}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.computeVertexNormals();g.isPlant=true;return g})()
// The white flower of the moon garden: five broad petals, narrow at the heart and rounded at the end, each a little folded.
const moonStar=(()=>{const v=[];for(let i=0;i<5;i++){const a=i*2*pi/5,q=(r,t,y)=>[r*Math.cos(a+t),y,r*Math.sin(a+t)],O=[0,0,0],M=q(.62,0,.13),E=q(1,0,.10);for(const s of [-1,1]){const A=q(.60,s*.50,.20),B=q(.93,s*.30,.16);for(const f of s<0?[[O,M,A],[A,M,B],[B,M,E]]:[[O,A,M],[A,B,M],[B,E,M]])v.push(...f.flat())}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.computeVertexNormals();g.isPlant=true;return g})()
const petal=new T.SphereGeometry(1,8,5);bloom.isPlant=true
// Farmland trees beyond the walls, so the site does not sit on an empty plain.
for(let i=0;i<64;i++){const a=i*2.4,r=62+i*1.9+rand()*14,x=40+r*1.35*Math.cos(a),z=-12+r*1.1*Math.sin(a);if(z>44||z<backLine(x)-6||x<-80||x>146)tree(x,z,2.2+rand()*2.2)}
for(let z=-36;z<17;z+=6.5){const x=-36-rand()*6,k=z+rand()*3,r=2.3+rand()*1.5;if(k<backLine(x)-2)tree(x,k,r);tree(138+rand()*6,z+rand()*3,2.3+rand()*1.5)}
const pinkTrim=(x,y,z,w,h,d)=>box(x,y,z,w,h,d,pinkS)
// Shade trees on the lawns behind and beside the buildings.
for(const [x,z,r] of [[4,-33,1.9],[24,-35,2.2],[70,-45,2.5],[84,-48,2.8],[98,-44.5,2.4],[112,-50,3],[126,-46,2.5],[120,-58,2.6],[104,-54,2.6]]){tree(x,z,r,1);stop(x,z,.8,.8)}
const PLOT_TREES=[]
// The public plot at the west end: its trees stand in a row along the inside of the compound wall, on the road, the west and the back, at the client's request. The middle is open lawn with the name plate.
for(const [x,z,r] of [[-59.5,15,2.3],[-54.2,15.3,2.6],[-42.8,15.2,2.5],[-37.2,15.3,2.3],[-31.5,15,2.5],[-62.2,8.4,2.6],[-63.2,2,2.4],[-64.1,-4.4,2.7],[-65,-10.8,2.4],...[[-61.8,2.5],[-55.6,2.7],[-49.4,2.4],[-43.2,2.6],[-37,2.4],[-31,2.6]].map(([x,r])=>[x,backLine(x)+3,r])]){tree(x,z,r,.6);stop(x,z,.8,.8);PLOT_TREES.push([x,z,r])}
// A tuft of short grass: narrow blades that bend over, each a pointed strip in two pieces. Tufts are scattered over every lawn so it reads as planted ground.
const tuft=(()=>{const v=[],n=[],N=typeof LOW!=='undefined'&&LOW?11:21;for(let i=0;i<N;i++){const a=i*2.4,r=Math.sqrt((i+.5)/N),x=r*Math.cos(a),z=r*Math.sin(a),b=a*1.7,w=.030+.016*((i*3)%5)/5,h=.62+.62*((i*5)%7)/7,o=.16+.30*((i*4)%9)/9,q=(k,t)=>[x+k*w*(1-.35*t)*Math.cos(b)+o*t*t*Math.cos(b+1.3),h*t*(1-.12*t),z+k*w*(1-.35*t)*Math.sin(b)+o*t*t*Math.sin(b+1.3)],A=q(-1,0),B=q(1,0),C=q(1,.58),D=q(-1,.58),E=q(0,1);v.push(...A,...B,...C,...A,...C,...D,...D,...C,...E);for(let k=0;k<9;k++)n.push(0,1,0)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.isPlant=true;return g})()
function blades(x0,z0,x1,z1,y,skip=()=>false,density=13){
 const n=Math.round((x1-x0)*(z1-z0)*density)
 for(let i=0;i<n;i++){const x=x0+rand()*(x1-x0),z=z0+rand()*(z1-z0);if(skip(x,z))continue;const s=.15+rand()*.09;instance(tuft,lawnGreen,x,y,z,s,.045+rand()*.045,s,rand()*6)}
}
// A stone ring round a tree, filled with flowers.
const kerbRing=lathe([[1,0],[1,.8],[.96,1],[.84,1],[.84,.3]],32)
function treeRing(x,z,mats,r=.78,y=0){
 instance(kerbRing,pinkS,x,y+.03,z,r,.24,r)
 for(let i=0;i<46;i++){const a=i*2.4,k=r*(.28+.52*Math.sqrt(i/46)),u=x+k*Math.cos(a),v=z+k*Math.sin(a),m=mats[i%mats.length];if(i%2)instance(spray,leafCards[i%3],u,y+.1,v,.28,.3,.28,a);if(m===jasmine||m===rosePink)instance(m===jasmine?moonStar:star,m,u,y+.36+rand()*.08,v,.065,.065,.065,a,.2);else instance(bud,m,u,y+.33+rand()*.08,v,.048,.038,.048,a)}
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
// Mown lawn: the picture of the grass gives the blades, the colour is a natural green with paler and yellower places.
const TURF=`{vec2 p=wPos.xz;float b=dot(diffuseColor.rgb,vec3(.33)),k=clamp(dot(fin.tint,vec3(.33)),.35,1.8);
 float a=sin(p.x*.83+1.7*sin(p.y*.41))*sin(p.y*.71+1.3*sin(p.x*.53)),c=sin(p.x*2.9+2.*sin(p.y*1.7))*sin(p.y*3.3+sin(p.x*2.1));
 diffuseColor.rgb=mix(vec3(.140,.222,.050),vec3(.205,.270,.068),clamp(.5+.40*a+.24*c,0.,1.));
 // No lawn is one green: dry, thin places, darker clover, and small bare wear between them.
 float e=sin(p.x*.37+2.1*sin(p.y*.29+1.))*sin(p.y*.43+1.8*sin(p.x*.31)),f1=sin(p.x*7.1+2.*sin(p.y*5.3))*sin(p.y*6.7+2.*sin(p.x*4.9)),dry=smoothstep(.25,.95,e+.30*c+.16*f1),wet=smoothstep(.30,.95,-e+.35*a+.20*f1);
 diffuseColor.rgb=mix(mix(diffuseColor.rgb,vec3(.262,.246,.098),.62*dry),vec3(.092,.172,.050),.50*wet)*(1.+.07*f1)*(.35+.65*k);roughnessFactor=.95;}`
// Things that stand on the ground of the garden court: middle, half size, and which way they are turned. The ground is a little darker right round them (festival.js).
const turfs=[],feet=[]
const turf=(w,d)=>(m=>{m.color.multiplyScalar(3.9);m.userData.paint=TURF;turfs.push(m);return m})(finish('grass_ground',w/2.4,d/2.4,0xa4d27c,.96,.8))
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
 const o=plane(scene,x,y,z,w,d,m);o.castShadow=false;waters.push({x,y,z,w,d,m})
}
// ---- Small stone structures
const cupola=lathe([[1,0],[1.04,.05],[1,.1],[.97,.3],[.88,.55],[.7,.8],[.44,.97],[.16,1.06],[.1,1.12],[0,1.12]],28)
const kalash=lathe([[.32,0],[.36,.06],[.2,.14],[.14,.2],[.3,.34],[.32,.5],[.12,.68],[.18,.75],[.06,.84],[.01,1.25]],16)
const tier=facet([[0,0],[1,0],[1,.7],[1.05,.76],[1.05,1],[0,1]])
function chhatri(x,y,z,r,h){
 for(const u of [-1,1])for(const v of [-1,1]){instance(shaft,trim,x+u*r*.72,y,z+v*r*.72,.62*r,h/1.75,.62*r);box(x+u*r*.72,y+.05,z+v*r*.72,.3*r,.1,.3*r,pinkS)}
 box(x,y+h+.06,z,r*2,.13,r*2,velaP);box(x,y+h+.17,z,r*2.5,.07,r*2.5,pinkS);box(x,y+h+.24,z,r*2.1,.08,r*2.1,trim)
 instance(cupola,trim,x,y+h+.28,z,r*.92,r*.8,r*.92);instance(kalash,brass,x,y+h+.28+r*.86,z,r*.34,r*.4,r*.34)
}
function planter(x,y,z,w,d,mats){
 box(x,y+.24,z,w,.48,d,velaP);box(x,y+.51,z,w+.12,.07,d+.12,trim);box(x,y+.55,z,w-.12,.02,d-.12,oak)
 const n=Math.round(w*d*48);for(let i=0;i<n;i++){const u=x+(rand()-.5)*(w-.2),v=z+(rand()-.5)*(d-.2);instance(spray,leafCards[i%3],u,y+.54,v,.34,.34,.34,rand()*6);instance(bloom,mats[i%mats.length],u,y+.74+rand()*.16,v,.042,.032,.042)}
}
// ---- The ship's basin: exactly the 150 x 60 ft reservation on the drawing. The lake in it is in ship.js.
const basin={x0:0,x1:45.72,z:9.144}
// ---- Foredeck: a compass of petals between the top of the ship's stair and the steps of the temple, after the client's picture. The hall keeps the first, round mandala (marble.js).
const deckStop=(x,z,w,d)=>{const u=(34-x)/.59,v=9.144-z/.59;temple.solid.push([u-w/1.18,v-d/1.18,u+w/1.18,v+d/1.18])}
const hallMandala=new T.MeshStandardMaterial({roughness:.3})
{
 hallMandala.map=texture(1024,1024,c=>{
  c.translate(512,512);const ring=(r,f)=>{c.fillStyle=f;c.beginPath();c.arc(0,0,r,0,7);c.fill()}
  const petals=(n,r0,r1,w,f)=>{c.fillStyle=f;for(let i=0;i<n;i++){c.save();c.rotate(i*2*pi/n);c.beginPath();c.moveTo(r0,0);c.quadraticCurveTo((r0+r1)/2,-w,r1,0);c.quadraticCurveTo((r0+r1)/2,w,r0,0);c.fill();c.restore()}}
  ring(506,'#8f5a45');ring(490,'#f3e9d8');petals(48,410,486,20,'#a8664c');ring(404,'#4d4a45');ring(396,'#e9dcc4');petals(24,270,392,46,'#b97a4c');petals(24,300,372,22,'#f6eddc');ring(262,'#8f5a45');ring(252,'#f3e9d8');petals(8,96,250,74,'#c48c4d');petals(8,120,228,40,'#f7efdf');ring(92,'#8f5a45');ring(80,'#f3e9d8');petals(8,8,76,20,'#a8664c')
 })
 // Sixteen petals of rose and tan marble in turn, each of two halves with a gold line between them, in a gold ring on white. The longest points to the porch.
 const map=texture(1024,1024,c=>{
  c.fillStyle='#f3eee6';c.fillRect(0,0,1024,1024);c.lineWidth=1.5
  for(let i=0;i<34;i++){c.strokeStyle='rgba(150,138,124,'+(.05+.09*((i*.37)%1))+')';c.beginPath();for(let k=0;k<=16;k++){const x=k*68-20,y=i*37-90+k*(9+7*Math.sin(i))+16*Math.sin(k*.8+i*2.1);k?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}
  c.translate(512,512);const disc=(r,f)=>{c.fillStyle=f;c.beginPath();c.arc(0,0,r,0,7);c.fill()},hoop=(r,w,f)=>{c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,7);c.stroke()}
  hoop(494,15,'#a97b35');hoop(494,7,'#d3a650')
  const petal=(a,l,w,at,light,dark)=>{c.save();c.rotate(a);for(const [s,f] of [[-1,light],[1,dark]]){c.fillStyle=f;c.beginPath();c.moveTo(40,0);c.bezierCurveTo(l*at*.55,s*w,l*at*1.25,s*w*1.02,l,0);c.closePath();c.fill()}
   c.strokeStyle='#b98a3e';c.lineWidth=5;c.beginPath();for(const s of [-1,1]){c.moveTo(40,0);c.bezierCurveTo(l*at*.55,s*w,l*at*1.25,s*w*1.02,l,0)}c.moveTo(40,0);c.lineTo(l-4,0);c.stroke();c.restore()}
  for(let i=0;i<8;i++)petal((i+.5)*pi/4,404,86,.62,'#bf7f77','#ab6a64')
  for(let i=0;i<8;i++)petal(i*pi/4,i===4?474:i%2?392:430,i===4?66:56,.5,'#c2934f','#a97a3c')
  disc(66,'#b98a3e');disc(60,'#c98f86');hoop(34,4,'#b98a3e')
 })
 const m=new T.MeshStandardMaterial({map,roughness:.3}),g=new T.CircleGeometry(1.3,72),o=new T.Mesh(g,m);o.rotation.x=-pi/2;o.position.set(34.6+SHIP,deckTop+.012,0);o.receiveShadow=true;o.userData.part='deck flower';scene.add(o)
}
// ---- Approach garden, between the lake and the road
for(const [a,b,z0] of [[-1.2,GATE-4.7,10.9],[GATE+4.7,GATE+11.3,10.9],[GATE+11.55,45.6,10.9]]){
 const w=b-a,cx=(a+b)/2,d=15.3-z0,cz=z0+d/2,slim=d<4
 box(cx,.05,cz,w,.1,d,turf(w,d))
 for(const s of [-1,1]){pinkTrim(cx,.09,cz+s*(d/2+.06),w+.24,.18,.12);pinkTrim(cx+s*(w/2+.06),.09,cz,.12,.18,d)}
 drift(cx,14.95,w-1.2,.42,[marigold]);drift(cx,14.48,w-1.6,.36,[saffron]);if(!slim)drift(cx,11.28,w-1.2,.4,[jasmine,rosePink])
 hedge(cx,slim?z0+.3:11.72,w-1,slim?.3:.4,.34)
 blades(a+.1,z0+.1,b-.1,15.2,.105)
 for(let x=a+.9;x<b;x+=(w-1.8)/Math.round((w-1.8)/5.9)-1e-6)ashoka(x,14.1,4.9+rand()*.6)
}
for(const [x,z] of [[5.8,12.9],[13.4,12.9],[41.8,12.9]])champa(x,z,1.75)
for(const [x,Z,k] of [[9.6,13,1],[30.4,13,1],[38.4,13,1]]){for(let i=0;i<72;i++){const a=i*2*pi/72;for(const [r,m] of [[1.02,marigold],[.93,marigold],[.82,saffron],[.73,saffron],[.62,marigold]])instance(bloom,m,x+k*r*Math.cos(a+r),.2+.12*(1-r),Z+k*r*Math.sin(a+r),.045,.035,.045)}shrub(x,Z,.55*k)}
// Planted strip outside the rear and side passages is left clear for the walk around the lake.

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
// The garden court is a moon garden, after the client's picture: white flowers along the walks and round the trees, with dark wine-red leaves behind them.
const wineLeaves=leafCards.slice(0,3).map((m,i)=>{const c=m.clone();c.color.setRGB([.40,.30,.50][i],[.055,.045,.07][i],[.17,.14,.21][i]);c.userData={...m.userData,wine:true};blooms.push(c);return c})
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
  q.forEach(([a,b],i)=>{const [c,d]=q[(i+1)%q.length],l=Math.hypot(c-a,d-b),nx=-(d-b)/l,nz=(c-a)/l,k=inRing(q,(a+c)/2+nx*.1,(b+d)/2+nz*.1)?.06:-.06;box((a+c)/2+nx*k,h+.005,(b+d)/2+nz*k,l+.04,.09,.16,trim,-Math.atan2(d-b,c-a))})
  const xs=q.map(p=>p[0]),zs=q.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
  const cross=z=>q.flatMap(([a,b],i)=>{const [c,d]=q[(i+1)%q.length];return (b>z)!==(d>z)?[a+(c-a)*(z-b)/(d-b)]:[]}).sort((u,v)=>u-v)
  for(let z=z0;z<z1-.01;z+=.4){const Z=Math.min(z1,z+.4),A=cross(z+.001),B=cross(Z-.001);for(let i=0;i<A.length;i+=2){const u=Math.max(A[i],B[i]??A[i]),v=Math.min(A[i+1],B[i+1]??A[i+1]);if(v>u)stop((u+v)/2,(z+Z)/2,v-u,Z-z)}}
  blades(x0,z0,x1,z1,h,(x,z)=>!inRing(q,x,z)||onWalk(x,z,.12)||moonBed(x,z),9)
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
 // The marble canopy in the water, over a lotus seat after the water shrine at Pawapuri, is in moon.js.
 for(const [u,v,s] of [[590,570,.42],[700,560,.36],[715,680,.4],[640,690,.34],[575,640,.32]]){const [x,z]=px([u,v]);lotus(x,.205,z,s,u<600?jasmine:rosePink)}
 // Planters carry the row of palms drawn on the terrace edge.
 for(const [u,v,w,d] of [[572,494,2.6,.55],[690,755,3.1,.5],[768,640,.5,2.4]]){const [x,z]=px([u,v]);planter(x,.3,z,w,d,[jasmine]);stop(x,z,w+.1,d+.1)}
 // Trees and shrub belts follow the drawing.
 for(const [u,v,r] of [[165,190,1.5],[300,345,1.4],[200,455,1.3],[270,140,1.3],[395,215,1.3],[915,200,1.4],[1041,136,1.5],[1125,330,1.5],[1130,700,1.4],[1090,960,1.5],[300,1085,1.4],[480,1100,1.3],[850,1090,1.4],[966,1042,1.3],[210,960,1.3]]){const [x,z]=px([u,v]);const y=bedAt(x,z);tree(x,z,r+rand()*.3,1.15+y);treeRing(x,z,[jasmine],.78,y);courtTrees.push([x,z])}
 for(const [u,v,r] of [[506,336,1.35],[330,540,1.5],[865,390,1.35],[930,690,1.2],[790,840,1.3],[330,725,1.35]]){const [x,z]=px([u,v]);const y=bedAt(x,z);champa(x,z,r,.9+y);treeRing(x,z,[jasmine],.78,y);courtTrees.push([x,z])}
 // Eight stone benches along the walks, facing them: walk, side, metres from its start. The hedge leaves a gap for each.
 const walkBenches=[[0,1,5.5],[1,-1,4.2],[3,-1,3.6],[6,-1,5],[7,-1,4],[8,1,4.6],[9,1,9.5],[10,1,6.4]]
 // The beds along the walks are in moon.js: white flowers, with wine-red leaves behind them.
 for(const [u,v,w,d] of [[385,1128,12,.5],[900,1128,12,.5],[1146,860,.5,8],[1146,330,.5,8],[146,360,.5,6],[146,850,.5,8]]){const [x,z]=px([u,v]);const q=Math.min(w,w<1?w:Math.abs(x-MID.x)*2-3);hedge(x,z,q,d,.4)}
 blades(90.1,-26.45,117.75,1.2,.045,(x,z)=>bedAt(x,z)||onWalk(x,z,.12)||moonBed(x,z)||courtTrees.some(([a,b])=>Math.hypot(x-a,z-b)<.8))
 // Low stone lamps light the walks at dusk.
 for(const [u,v] of [[545,430],[735,430],[545,810],[745,810],[215,600],[1010,560]]){const [x,z]=px([u,v]);if(onWalk(x,z,.2))continue
  const y=bedAt(x,z);feet.push([x,z,.25,.25,0]);box(x,y+.1,z,.5,.2,.5,trim);box(x,y+.42,z,.34,.46,.34,janghaP);box(x,y+.68,z,.44,.07,.44,trim);instance(shaft,trim,x,y+.7,z,.62,.42,.62);box(x,y+1.47,z,.4,.06,.4,pinkS);chhatri(x,y+1.5,z,.21,.34);instance(bowl,brass,x,y+1.58,z,.42,.42,.42);oval(x,y+1.7,z,.022,.055,.022,flame);stop(x,z,.5,.5)}
 for(const [x,z] of courtTrees)stop(x,z,.7,.7)
 // Stone benches face the water. The eastern one stands on the terrace, clear of the raised bed.
 for(const [x,z,y] of [[...px([470,560]),0],[...px([470,660]),0],[107.1,-14.5,.3]]){feet.push([x,z,.75,.23,pi/2]);box(x,y+.44,z,1.5,.08,.46,trim,pi/2);for(const q of [-.55,.55])box(x,y+.22,z-q,.1,.4,.4,pinkS,pi/2);stop(x,z,.5,1.5)}
 for(const [k,s,m] of walkBenches){
  const [a,b,w]=walks[k],[x,z]=px(a),[u,v]=px(b),l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,o=s*(w/2+.5),X=x+dx*m-dz*o,Z=z+dz*m+dx*o,t=-Math.atan2(dz,dx)
  feet.push([X,Z,.75,.23,t]);box(X,.44,Z,1.5,.08,.46,trim,t);for(const q of [-.55,.55])box(X+dx*q,.22,Z+dz*q,.1,.4,.4,pinkS,t);for(const q of [-.5,0,.5])stop(X+dx*q,Z+dz*q,.5,.5)
 }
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
