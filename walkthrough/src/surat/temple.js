// Maru-Gurjara temple complex. Metres, y up. The temple faces +z, so the late sun crosses its front.
const pi=Math.PI,J=2.4,P=4.2
const plain=(hex,o={})=>{const m=new T.MeshStandardMaterial({color:hex,roughness:.8,...o});m.name=o.name??'';return m}
const pink=plain(0xd19a7a),cream=plain(0xead6c2),rose=plain(0xb87b60),paving=plain(0xcaa384),white=plain(0xf3efe8),ashlar=plain(0xcb9474)
const gajaM=plain(0xcf987a),ashvaM=plain(0xcf987a),gajaS=plain(0xcf987a),naraM=plain(0xcf987a),janghaC=plain(0xe4cbb4),janghaM=plain(0xd49e80),velaM=plain(0xcb9272),jalaM=plain(0xd6a283)
const brass=plain(0xd9a35e,{metalness:.86,roughness:.28}),teak=plain(0x6d3a22),lawn=plain(0x7f9150),soil=plain(0x6d5a44),saffron=plain(0xff6a12,{side:T.DoubleSide}),bark=plain(0x6d4b33)
const flame=new T.MeshBasicMaterial({color:0xffd894}),soffit=new T.MeshBasicMaterial({color:0x8a5a45}),petalM=plain(0xf6c9d2),padM=plain(0x4d7a3c),blossomM=plain(0xfff6e6)
const spray=new T.PlaneGeometry(1,1);spray.translate(0,.5,0)
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,8),panel=new T.PlaneGeometry(),batches=new Map(),obstacles=[],roofParts=[],ceilingParts=[],lampPositions=[]
let roofing=false
function instance(g,m,x,y,z,w=1,h=1,d=1,a=0,b=0,hub=null){
 const key=g.uuid+m.uuid+roofing;if(!batches.has(key))batches.set(key,{g,m,roof:roofing,items:[],hubs:[]})
 const o=new T.Object3D();o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(g===spray?.94*Math.sin(x*32+y*25+a*4):0,a,b,'YXZ');o.updateMatrix()
 const e=batches.get(key);e.items.push(o.matrix);if(hub)e.hubs.push(hub)
}
const box=(x,y,z,w,h,d,m=pink,a=0,b=0)=>instance(cube,m,x,y,z,w,h,d,a,b)
// Span between corners reads closer to a drawing than centre and size.
const span=(x0,x1,y0,y1,z0,z1,m=pink)=>box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,m)
const orb=(x,y,z,w,h,d,m=pink,a=0,b=0)=>instance(sphere,m,x,y,z,w,h,d,a,b)
const stop=(x0,x1,z0,z1)=>obstacles.push([x0,z0,x1,z1])
const cache=new Map()
function turned(x,y,z,profile,m=pink,n=20,s=1,h=s){
 const k=JSON.stringify(profile)+n
 if(!cache.has(k)){
  let g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n)
  // Octagonal shafts keep flat, crisp faces.
  if(n===8){const {type,parameters}=g;g=g.toNonIndexed();g.computeVertexNormals();g.type=type;g.parameters=parameters}
  cache.set(k,g)
 }
 instance(cache.get(k),m,x,y,z,s,h,s)
}
// Loft a rectilinear plan through [offset, height, scale] rows. Every moulding, wall and spire uses this.
function orient(plan){let a=0;plan.forEach(([x,z],i)=>{const [u,v]=plan[(i+1)%plan.length];a+=x*v-u*z});return a>0?plan:[...plan].reverse()}
function ringAt(plan,off,k=1){
 const n=plan.length,nor=plan.map(([x,z],i)=>{const [u,v]=plan[(i+1)%n],l=Math.hypot(u-x,v-z);return [(v-z)/l,-(u-x)/l]})
 return plan.map(([x,z],i)=>{const a=nor[(i+n-1)%n],b=nor[i],q=1+a[0]*b[0]+a[1]*b[1];return [k*x+off*(a[0]+b[0])/q,k*z+off*(a[1]+b[1])/q]})
}
function loft(plan,rows,skip){
 plan=orient(plan);const n=plan.length,rings=rows.map(([o,,k=1])=>ringAt(plan,o,k)),len=[0]
 for(let i=0;i<n;i++)len.push(len[i]+Math.hypot(plan[(i+1)%n][0]-plan[i][0],plan[(i+1)%n][1]-plan[i][1]))
 const up=[0];for(let j=1;j<rows.length;j++)up.push(up[j-1]+Math.max(.004,Math.hypot(rows[j][0]-rows[j-1][0]+(rings[j][0][0]-rings[j-1][0][0])*.5,rows[j][1]-rows[j-1][1])))
 const pos=[],nor=[],uv=[],A=new T.Vector3(),B=new T.Vector3()
 for(let i=0;i<n;i++){
  const i2=(i+1)%n,face=[]
  for(let j=0;j<rows.length-1;j++){
   const a=[rings[j][i][0],rows[j][1],rings[j][i][1]],b=[rings[j][i2][0],rows[j][1],rings[j][i2][1]],d=[rings[j+1][i][0],rows[j+1][1],rings[j+1][i][1]],c=[rings[j+1][i2][0],rows[j+1][1],rings[j+1][i2][1]]
   A.set(b[0]-a[0],0,b[2]-a[2]);B.set((d[0]+c[0]-a[0]-b[0])/2,d[1]-a[1],(d[2]+c[2]-a[2]-b[2])/2)
   face.push({a,b,c,d,n:B.clone().cross(A).normalize()})
  }
  face.forEach((f,j)=>{
   if(skip?.(i,j,f))return
   const lo=j&&f.n.dot(face[j-1].n)>.72?f.n.clone().add(face[j-1].n).normalize():f.n,hi=face[j+1]&&f.n.dot(face[j+1].n)>.72?f.n.clone().add(face[j+1].n).normalize():f.n
   const u0=len[i]/len[n],u1=len[i+1]/len[n],v0=up[j]/up.at(-1),v1=up[j+1]/up.at(-1)
   for(const [p,q,u,v] of [[f.b,lo,u1,v0],[f.a,lo,u0,v0],[f.d,hi,u0,v1],[f.b,lo,u1,v0],[f.d,hi,u0,v1],[f.c,hi,u1,v1]]){pos.push(...p);nor.push(q.x,q.y,q.z);uv.push(u,v)}
  })
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.type='LoftGeometry';g.metres=[len[n],up.at(-1)];return g
}
function wrap(plan,rows,m=pink,skip){
 const o=new T.Mesh(loft(plan,rows,skip),m);o.castShadow=o.receiveShadow=true;scene.add(o);if(roofing)(roofing==='ceiling'?ceilingParts:roofParts).push(o);return o
}
function rect(x0,x1,z0,z1){return [[x0,z0],[x1,z0],[x1,z1],[x0,z1]]}
// Classical profiles, each a list of [projection, height above start].
const round=(o,h,y,n=6)=>Array.from({length:n+1},(_,i)=>[o*Math.sin(pi*i/n),y+h*i/n])
const at=(rows,y,o=0)=>rows.map(([a,b,k])=>[a+o,b+y,k])

// ---- Amalaka, kalasha and roof members
function ribbed(n,seg,rows){
 const g=new T.SphereGeometry(1,seg,rows),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x,z);if(r<.001)continue
  const k=(.90+.10*Math.sqrt(Math.abs(Math.cos(Math.atan2(z,x)*n/2))))*Math.min(1,.42+.62*r)/r
  p.setXYZ(i,x*k*Math.pow(r,.45),y*.9,z*k*Math.pow(r,.45))
 }
 g.computeVertexNormals();return g
}
const amalaka=ribbed(24,96,10),bell=ribbed(8,16,5)
const potProfile=[[0,0],[.34,0],[.4,.06],[.26,.13],[.2,.19],[.42,.32],[.52,.5],[.44,.7],[.2,.82],[.3,.9],[.2,.98],[.13,1.12],[.05,1.36],[0,1.5]]
const kalasha=(x,y,z,s,m=brass)=>turned(x,y,z,potProfile,m,16,s)
function crown(x,y,z,r,big){
 turned(x,y-.05*r,z,[[.62,0],[.62,.24],[.7,.28]],pink,16,r)
 instance(big?amalaka:bell,big?white:pink,x,y+.5*r,z,r,r*.36,r)
 turned(x,y+.74*r,z,[[.66,0],[.72,.07],[.5,.16],[0,.2]],pink,16,r);kalasha(x,y+.92*r,z,r*.62,brass)
}
// Tiered pyramid of slabs with bells: phamsana when small, samvarana when large.
function roofBlock(x,z,y,half,levels,h,bells=false,depth=half){
 const rows=[]
 for(let l=0;l<levels;l++){
  const k=1-l/(levels+.35),a=half*k,b=depth*k,H=h/levels,yy=y+l*H
  for(const [q,t] of [[1,0],[1,.32],[.95,.32],[.95,.5],[.985,.5],[.985,.74],[.88,.74],[.88,1]])rows.push([0,yy+H*t,k*q])
  if(bells){
   const s=.27,nx=Math.max(1,Math.round(2*a/.78)),nz=Math.max(1,Math.round(2*b/.78))
   for(let i=0;i<=nx;i++)for(const q of [-1,1])ghanta(x-a*.94+i*2*a*.94/nx,yy+H*.74,z+q*b*.94,s)
   for(let i=1;i<nz;i++)for(const q of [-1,1])ghanta(x+q*a*.94,yy+H*.74,z-b*.94+i*2*b*.94/nz,s)
   if(l<levels-2)for(const q of [-1,1]){box(x,yy+H*.66,z+q*b,a*.42,H*1.1,.16,janghaM);box(x+q*a,yy+H*.66,z,.16,H*1.1,b*.42,janghaM)}
  }
 }
 if(!bells)box(x,y+.012,z,2*half-.02,.02,2*depth-.02,soffit)
 rows.push([0,y+h,.02]);wrap(rect(-half,half,-depth,depth),rows).position.set(x,0,z)
 crown(x,y+h,z,half*(bells?.2:.34),bells)
}
function ghanta(x,y,z,s){instance(bell,pink,x,y+s*.55,z,s,s*.78,s);orb(x,y+s*1.28,z,s*.26,s*.3,s*.26,white)}

// ---- Precinct ground, with an opening for the kund
const KZ=43.5,KX=11,KD=10
floor(-80,-KX,0,-75,85,lawn);floor(KX,80,0,-75,85,lawn);floor(-KX,KX,0,-75,KZ-KD,lawn);floor(-KX,KX,0,KZ+KD,85,lawn)
// One upward face. Buried slab sides would only waste light texture.
function floor(x0,x1,y,z0,z1,m){return plane(scene,(x0+x1)/2,y,(z0+z1)/2,x1-x0,z1-z0,m)}
{const o=wrap(rect(-79,79,-74,84),[[560,-.03],[0,-.03]],lawn);o.geometry.metres=[60,20];o.castShadow=false}
function walkway(x0,x1,z0,z1,y=.035){floor(x0,x1,y,z0,z1,paving);for(const s of [0,1]){span(x0,x1,-.05,y+.004,s?z1-.16:z0,s?z1:z0+.16,white);span(s?x1-.16:x0,s?x1:x0+.16,-.05,y+.004,z0,z1,white)}}
walkway(-16,16,53.6,74);walkway(-16,-11.05,33.4,53.6,.03);walkway(11.05,16,33.4,53.6,.03);walkway(-16,16,17,33.4,.032)
walkway(16,34,36,40,.028);walkway(-34,-16,36,40,.028)
walkway(26.2,34,-58,36,.026);walkway(-34,-26.2,-58,36,.026);walkway(-26.2,26.2,-58,-50.6,.026)

// ---- Kund: ten ghat steps, turned stairs and lamp niches
for(let i=0;i<10;i++){
 const a=i*.4,b=a+.4,y=-.17*(i+1),x=KX-a,z=KD-a
 for(const s of [-1,1]){
  box(0,y-.6,KZ+s*(z-.2),2*x,1.2,.4,pink);box(s*(x-.2),y-.6,KZ,.4,1.2,2*(z-.4),pink)
  box(0,y+.008,KZ+s*(z-.375),2*x-.7,.016,.05,white);box(s*(x-.375),y+.008,KZ,.05,.016,2*(z-.4),white)
 }
}
for(const s of [-1,1])for(const t of [-1,1]){
 // Corner shrines step down with the ghats.
 for(const [i,h] of [[1,1.15],[5,1]]){
  const x=s*(KX-i*.4-.55),z=KZ+t*(KD-i*.4-.55),y=-.17*(i+1)
  box(x,y+.3,z,.9,.6,.9,ashlar);box(x,y+.63,z,1.02,.07,1.02,white)
  for(const u of [-.32,.32])for(const v of [-.32,.32])box(x+u,y+.67+h/2,z+v,.13,h,.13,pink)
  roofBlock(x,z,y+.67+h,.62,4,.7)
  orb(x,y+.76,z,.12,.06,.12,brass);orb(x,y+.86,z,.03,.07,.03,flame)
 }
}
for(const s of [-1,1])for(let i=-3;i<=3;i++){
 if(!i)continue
 const x=i*2.5,z=KZ+s*(KD+.32);box(x,.32,z,.62,.64,.42,pink);box(x,.67,z,.76,.08,.54,white);box(x,.36,z-s*.2,.34,.36,.06,rose)
 orb(x,.76,z,.09,.05,.09,brass);orb(x,.84,z,.022,.055,.022,flame)
}
const WATER=-1.98
function lotus(x,z,s){
 const y=WATER+.02
 for(let i=0;i<4;i++){const a=i*1.7+x;orb(x+s*.62*Math.cos(a),y,z+s*.62*Math.sin(a),s*.34,.008,s*.34,padM,a)}
 for(let r=0;r<3;r++)for(let i=0;i<8;i++){const a=i*pi/4+r*.4,q=s*(.17-.045*r);orb(x+q*Math.cos(a),y+.05+.035*r,z-q*Math.sin(a),s*.1,s*.03,s*.055,petalM,a,.5+.32*r)}
 orb(x,y+.1,z,s*.05,s*.04,s*.05,brass)
}
for(const [x,z,s] of [[-4.6,47.4,1],[-3.6,46.6,.8],[-5.4,46.1,.75],[4.9,40,.95],[3.9,39.2,.75],[5.5,47.7,.9],[-5.6,39.4,.85],[1.8,48,.7]])lotus(x,z,s)

// ---- Spire
const ratha=[[-.42,.42],[-.33,.42],[-.33,.47],[-.17,.47],[-.17,.52],[.17,.52],[.17,.47],[.33,.47],[.33,.42],[.42,.42]]
const spirePlan=[0,1,2,3].flatMap(q=>ratha.slice(0,-1).map(([x,z])=>q===0?[x,z]:q===1?[z,-x]:q===2?[-x,-z]:[-z,x]))
const curve=t=>1-.70*Math.pow(t,1.75)
function spire(tiers,detail){
 const rows=[]
 for(let i=0;i<tiers;i++){const t=i/tiers,d=1/tiers,k=curve(t),e=curve(t+d*.8);rows.push([-.006,t,k],[.004,t+d*.08,k]);if(detail)rows.push([.004,t+d*.4,curve(t+d*.4)]);rows.push([.004,t+d*.74,e],[-.012,t+d*.82,e])}
 rows.push([0,1,curve(1)],[-.2,1.001,curve(1)]);return loft(spirePlan,rows)
}
const spireLow=spire(9,false)
function shringa(x,y,z,w,h){instance(spireLow,jalaM,x,y,z,w,h,w);crown(x,y+h,z,w*.185,w>2.4)}

// ---- Pillar with pot-and-foliage base and capital
const shaft=[[.30,0],[.30,.62],[.34,.66],[.34,.74],[.27,.8],[.27,1.5],[.31,1.54],[.31,1.62],[.25,1.68],[.25,2.18],[.3,2.22],[.3,2.3],[.24,2.36]]
function pillar(x,z,y=P,h=4.6,k=1,figures=false){
 if(y===P)stop(x-.42*k,x+.42*k,z-.42*k,z+.42*k)
 const b=(yy,w,hh,m=pink)=>box(x,y+yy,z,w*k,hh,w*k,m)
 b(.09,.98,.18,rose);b(.25,.86,.14);b(.39,.74,.14);b(.51,.82,.1,rose)
 b(.88,.62,.64,velaM);b(1.23,.7,.06)
 turned(x,y+1.26,z,shaft.map(([r,v])=>[r,v*.78]),pink,8,k,1)
 for(const v of [1.62,2.62])turned(x,y+v,z,[[.27,0],[.33,.03],[.33,.07],[.27,.1]],rose,16,k,1)
 // Ghata-pallava: a full vase with carved foliage and leaves folding down at eight points.
 const v=y+3.06;turned(x,v,z,[[.2,0],[.33,.07],[.385,.2],[.36,.32],[.25,.42],[.27,.46],[.36,.5]],velaM,24,k,1)
 for(let i=0;i<8;i++){const a=i*pi/4+pi/8,r=(i%2?.40:.37)*k;orb(x+r*Math.cos(a),v+.4,z-r*Math.sin(a),.035*k,.15,.1*k,i%2?pink:rose,a,-.32)}
 b(3.62,.84,.12);b(3.75,.98,.14,rose);b(3.88,1.12,.12)
 for(const [u,w] of [[1,0],[-1,0],[0,1],[0,-1]]){
  box(x+u*.62*k,y+4.03,z+w*.62*k,(u?.5:.34)*k,.24,(w?.5:.34)*k,pink);box(x+u*.92*k,y+4.13,z+w*.92*k,(u?.34:.3)*k,.13,(w?.34:.3)*k,rose);orb(x+u*.88*k,y+3.96,z+w*.88*k,.11,.11,.11,pink)
  if(figures)madalika(x+u*.56*k,y+3.0,z+w*.56*k,Math.atan2(u,w))
 }
 b(4.1,.66,.42);b(h-.24,.9,.12)
}
// Bracket figure: one carved niche leaning outward.
function madalika(x,y,z,a){
 const u=Math.sin(a),w=Math.cos(a)
 box(x+u*.13,y+.52,z+w*.13,.12,1.0,.335,janghaM,a-pi/2,-.16)
 box(x+u*.05,y+.0,z+w*.05,.2,.07,.4,rose,a-pi/2);box(x+u*.2,y+1.03,z+w*.2,.2,.07,.4,rose,a-pi/2)
}

// ---- Jagati
const jag=rect(-26,26,-50,17)
wrap(jag,[[.55,0],[.55,.22],[.42,.26],[.42,.44],...at(round(.14,.2,0),.46,.24),[.2,.68],[.2,.74]],ashlar)
wrap(jag,[[.2,.74],[.2,1.44]],gajaM);wrap(jag,[[.2,1.44],[.34,1.47],[.34,1.54],[.12,1.6],[.12,1.92]],ashlar)
wrap(jag,[[.12,1.92],[.12,2.16]],velaM);wrap(jag,[[.12,2.16],[.36,2.22],[.4,2.3],[.4,J],[-.5,J]],white)
floor(-25.6,25.6,J,-49.6,16.6,paving)
for(const [x0,x1,z0,z1] of [[-24.9,24.9,-48.9,-48.72],[-24.9,24.9,15.7,15.88],[-24.9,-24.72,-48.9,15.88],[24.72,24.9,-48.9,15.88]])span(x0,x1,J-.05,J+.004,z0,z1,white)
// Low parapet of stone posts and pierced panels
const lattice=new T.MeshStandardMaterial({color:0xd6a283,side:T.DoubleSide,alphaTest:.5,roughness:.8,map:texture(256,256,c=>{
 c.strokeStyle='#fff';c.lineWidth=17
 for(const [x,y] of [[128,128],[0,0],[256,0],[0,256],[256,256]]){c.beginPath();for(let i=0;i<=8;i++){const a=i*pi/4+pi/8,r=88;c.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))}c.stroke();c.beginPath();for(let i=0;i<8;i++){const a=i*pi/4;c.moveTo(x+22*Math.cos(a),y+22*Math.sin(a));c.lineTo(x+82*Math.cos(a),y+82*Math.sin(a))}c.stroke();c.beginPath();c.arc(x,y,24,0,7);c.stroke()}
})})
lattice.map.wrapS=lattice.map.wrapT=T.RepeatWrapping;lattice.name='jali'
function railing(x0,z0,x1,z1,y){
 const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/2)),a=-Math.atan2(z1-z0,x1-x0)
 for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n;box(x,y+.46,z,.24,.92,.24,pink);box(x,y+.95,z,.32,.07,.32,white);orb(x,y+1.06,z,.1,.12,.1,pink)
  if(i<n){const u=x+(x1-x0)/n/2,v=z+(z1-z0)/n/2;box(u,y+.13,v,L/n,.16,.17,pink,a);box(u,y+.78,v,L/n,.13,.2,pink,a);instance(panel,lattice,u,y+.46,v,L/n-.2,.54,1,a)}}
}
railing(-25.6,16.6,-7.3,16.6,J);railing(7.3,16.6,25.6,16.6,J);railing(25.6,16.6,25.6,-49.6,J);railing(-25.6,-49.6,25.6,-49.6,J);railing(-25.6,-17,-25.6,-49.6,J);railing(-25.6,16.6,-25.6,-13.2,J)
stop(-26,-25.35,-13.4,17);stop(-26,-25.35,-50,-16.9)
// Sopana
for(let i=0;i<16;i++){const h=.15*(16-i),z=17+.4*i;box(0,h/2,z+.2,14,h,.4,pink);box(0,h-.018,z+.215,14.02,.036,.42,white)}
for(const s of [-1,1]){
 for(let i=0;i<4;i++){const h=J-.6*i;box(s*7.45,h/2,17.8+1.6*i,.9,h,1.6,ashlar);box(s*7.45,h+.04,17.8+1.6*i,1.04,.08,1.66,white)}
 orb(s*7.45,J+.3,17.6,.24,.24,.24,pink);stop(s>0?7:-7.9,s>0?7.9:-7,17,23.5)
}
// Ramps at 1:12 with handrails
function ramp(x,w,z0,z1,y0,y1){const L=Math.hypot(z1-z0,y1-y0),a=Math.atan2(y1-y0,z0-z1),n0=0
 const n=36;for(let i=0;i<n;i++){const z=z0+(z1-z0)*(i+.5)/n,y=y0+(y1-y0)*(i+1)/n;box(x,(y+y0)/2-.02,z,w,Math.max(.05,y-y0+.04),Math.abs(z1-z0)/n+.001,paving)}
 for(const s of [-1,1])for(let i=0;i<=12;i++){const t=i/12,z=z0+(z1-z0)*t,y=y0+(y1-y0)*t;box(x+s*(w/2-.06),y+.45,z,.05,.9,.05,brass);if(i<12)railBar(x+s*(w/2-.06),y+.9,z,z0+(z1-z0)*(t+1/12),(y1-y0)/12)}}
function railBar(x,y,z,z2,dy){const L=Math.hypot(z2-z,dy);instance(cube,brass,x,y+dy/2,(z+z2)/2,L,.055,.055,pi/2,Math.atan2(dy,Math.abs(z2-z)))}
ramp(-27.2,2,15,-13.8,0,J);span(-28.2,-25.6,0,J,-16.6,-13.8,paving)
ramp(-12.9,1.8,7,-14.6,J,P);span(-13.8,-11.4,J,P,-16.4,-14.6,paving);stop(-13.95,-13.75,-16.5,7);stop(-14,-11.4,-16.6,-16.35);stop(-12.05,-11.9,-14.4,7)

// ---- Temple base
const half=[[4.9,9.3],[4.9,2.9],[11.8,2.9],[11.8,-16.6],[9.4,-16.6],[9.4,-28.2],[7.4,-28.2],[7.4,-31.6],[8.1,-31.6],[8.1,-38.4],[7.4,-38.4],[7.4,-41.8],[3.4,-41.8],[3.4,-42.5]]
const base=[...half,...half.map(([x,z])=>[-x,z]).reverse()]
wrap(base,[[.62,J],[.62,J+.16],[.5,J+.2]],ashlar)
wrap(base,[[.44,J+.2],[.44,J+.62]],gajaS);wrap(base,[[.44,J+.62],[.52,J+.65],[.52,J+.7],[.34,J+.72]],white)
wrap(base,[[.34,J+.72],[.34,J+1.06]],ashvaM);wrap(base,[[.34,J+1.06],[.42,J+1.09],[.42,J+1.13],[.22,J+1.15]],pink)
wrap(base,[[.22,J+1.15],[.22,J+1.58]],naraM);wrap(base,[[.22,J+1.58],[.3,J+1.62],[.36,J+1.7],[.36,J+1.8],[-.4,J+1.8]],white)
floor(-4.7,4.7,P,2,9.1,paving);floor(-11.6,11.6,P,-16.4,2.7,paving);floor(-9.2,9.2,P,-28.2,-16.4,paving);floor(-7.2,7.2,P,-41.5,-28.2,paving)
for(let i=0;i<12;i++){const h=.15*(12-i),z=9.66+.35*i;box(0,J+h/2,z+.175,8.4,h,.35,pink);box(0,J+h-.016,z+.19,8.42,.032,.36,white)}
for(const s of [-1,1]){for(let i=0;i<3;i++){const h=1.8-.6*i;box(s*4.5,J+h/2,10.35+1.4*i,.6,h,1.4,velaM);box(s*4.5,J+h+.04,10.35+1.4*i,.72,.08,1.46,white)}stop(s>0?4.2:-4.8,s>0?4.8:-4.2,9.6,13.9)}

// ---- Sabhamandapa: open hall, octagon of tall pillars, corbelled dome
const HZ=-7,TOP=P+4.6
for(const [x,z] of [[5.6,2.4],[5.6,-2.4],[-5.6,2.4],[-5.6,-2.4],[2.4,5.6],[-2.4,5.6],[2.4,-5.6],[-2.4,-5.6]])pillar(x,HZ+z,P,4.6,1.1,true)
for(const s of [-1,1]){for(const z of [-8.2,-5.6,-2.4,2.4,5.6,8.2])pillar(s*10.2,HZ+z);for(const z of [-8.2,8.2])for(const x of [5.6,2.4])pillar(s*x,HZ+z)}
for(const x of [-3.9,3.9])for(const z of [8.3,4.9])pillar(x,z)
const beam=(x0,x1,z0,z1)=>{const xs=x1-x0>z1-z0;span(x0,x1,TOP,TOP+.3,z0,z1,pink);span(xs?x0:x0-.07,xs?x1:x1+.07,TOP+.3,TOP+.62,xs?z0-.07:z0,xs?z1+.07:z1,velaM)}
for(const s of [-1,1]){beam(s*10.2-.36,s*10.2+.36,-15.6,1.6);beam(s*5.6-.36,s*5.6+.36,-15.6,1.6);beam(-10.6,10.6,HZ+s*8.2-.36,HZ+s*8.2+.36);beam(-10.6,10.6,HZ+s*5.6-.36,HZ+s*5.6+.36);beam(s*3.9-.34,s*3.9+.34,1.6,8.8)}
beam(-4.3,4.3,7.96,8.64);beam(-4.3,4.3,4.56,5.24)
roofing='ceiling'
// Flat ceilings between beams, with an opening under the dome
for(const s of [-1,1]){span(s>0?5.2:-10.9,s>0?10.9:-5.2,TOP+.62,TOP+.82,-16.7,1.9,cream);span(-5.3,5.3,TOP+.62,TOP+.82,s>0?-1.8:-16.7,s>0?1.9:-12.2,cream)}
span(-4.5,4.5,TOP+.62,TOP+.82,1.9,8.9,cream)
for(const s of [-1,1])for(const t of [-1,1])for(let i=0;i<4;i++)box(s*(5.05-.5*i),TOP+.72,HZ+t*(3.55+.5*i),.95,.2,.95,cream,pi/4)
roofing=false
// Kakshasana seat-backs between the outer pillars
for(const s of [-1,1]){
 const runs=s<0?[[-8.8,-5.2],[-4,-.4],[.2,.6]]:[[-14.6,-13.2],[-12,-10],[-8.8,-5.2],[-4,-2],[-.8,.6]]
 for(const [a,b] of runs){if(b-a<.5)continue;span(s*10.35-.2,s*10.35+.2,P,P+.5,a,b,naraM);span(s*10.35-.32,s*10.35+.32,P+.5,P+.6,a,b,white);span(s*10.62-.07,s*10.62+.07,P+.6,P+1.08,a,b,velaM);span(s*10.62-.12,s*10.62+.12,P+1.08,P+1.16,a,b,pink);stop(s*10.35-.4,s*10.35+.4,a,b)}
}
roofing='ceiling'
// Dome: stepped rings of petals rising to a lotus pendant
const D0=TOP+.82,ringY=[0,.36,.7,1.02,1.32,1.6,1.84],ringR=[5.0,4.35,3.65,2.9,2.15,1.45,.85]
for(let i=0;i<7;i++){
 const r=ringR[i],y=D0+ringY[i]
 turned(0,y,HZ,[[r-.1,.36],[r-.1,.06],[r-.02,0],[r+.1,.02],[r+.75,.05],[r+.75,.36]],i%2?cream:white,64)
 const n=Math.round(r*7.5);for(let k=0;k<n;k++){const a=k*2*pi/n;orb((r-.02)*Math.cos(a),y+.13,HZ-(r-.02)*Math.sin(a),.12,.17,r*2.5/n,i%3===1?white:cream,a,.35)}
}
turned(0,D0+2.05,HZ,[[0,.16],[.9,.16],[1.0,.2],[0,.24]],cream,32)
for(let l=0;l<4;l++)for(let k=0;k<12-2*l;k++){const a=k*2*pi/(12-2*l)+l*.3,r=.62-.15*l;orb(r*Math.cos(a),D0+1.98-.2*l,HZ-r*Math.sin(a),.17,.13,.1,l%2?white:cream,a,.7)}
orb(0,D0+1.2,HZ,.1,.2,.1,brass)
turned(0,D0-.005,HZ,[[4.9,0],[7.3,0]],cream,64)
roofing=false
// Marble lotus set into the floor
{const map=texture(1024,1024,c=>{c.translate(512,512);const col=['#a9745a','#f3ece0','#7d4a38','#e9d2bd']
 for(let i=0;i<6;i++){const R=506-i*84;c.fillStyle=col[i%4];c.beginPath();c.arc(0,0,R,0,7);c.fill();for(let j=0;j<16+(5-i)*4;j++){c.rotate(2*pi/(16+(5-i)*4));c.fillStyle=col[(i+1)%4];c.beginPath();c.moveTo(R-78,0);c.quadraticCurveTo(R-34,-R*.17,R-6,0);c.quadraticCurveTo(R-34,R*.17,R-78,0);c.fill()}}})
 const o=new T.Mesh(new T.CircleGeometry(3.7,96),new T.MeshStandardMaterial({map,roughness:.26}));o.rotation.x=-pi/2;o.position.set(0,P+.008,HZ);o.receiveShadow=true;scene.add(o)}
function hanging(x,z,y,top,energy){span(x-.015,x+.015,y,top,z-.015,z+.015,brass);turned(x,y-.35,z,[[0,0],[.07,.03],[.2,.12],[.34,.2],[.36,.26],[.3,.24],[.05,.2],[.04,.4]],brass,24);for(let i=0;i<6;i++){const a=i*pi/3;orb(x+.3*Math.cos(a),y-.06,z+.3*Math.sin(a),.022,.05,.022,flame)}lampPositions.push([x,y+.05,z,energy])}
hanging(0,HZ,P+4.1,D0+1.1,230);for(const s of [-1,1]){hanging(s*8,HZ-5.6+1.6,P+3.7,TOP+.6,95);hanging(s*8,HZ+4,P+3.7,TOP+.6,95)}hanging(0,3.4,P+3.7,TOP+.6,80)

// ---- Eaves and roofs over the open halls
roofing=true
const eave=(plan,y,p=1.35)=>{wrap(plan,[[0,y-.05],[p,y-.42],[p+.03,y-.36],[p,y-.3],[p*.55,y-.02],[.12,y+.14],[.12,y+.3]],pink)
 orient(plan).forEach(([x,z],i,q)=>{const [u,v]=q[(i+1)%q.length],L=Math.hypot(u-x,v-z),nx=(v-z)/L,nz=-(u-x)/L,n=Math.round(L/.62);for(let k=0;k<n;k++){const t=(k+.5)/n,X=x+(u-x)*t+nx*(p*.98),Z=z+(v-z)*t+nz*(p*.98);orb(X,y-.42,Z,.07,.1,.07,pink)}})}
const cornice=(plan,y)=>{wrap(plan,[[.02,y],[.02,y+.3]],velaM);wrap(plan,[[.02,y+.3],[.22,y+.34],[.26,y+.44],[.1,y+.5],[.1,y+.62],[.3,y+.66],[.3,y+.76],[-.6,y+.76]],white)}
const hallPlan=rect(-10.95,10.95,-15.95,1.95),porchPlan=rect(-4.55,4.55,1.5,8.95)
roofing='ceiling';eave(hallPlan,TOP+.95);eave(porchPlan,TOP+.95,1.1);cornice(hallPlan,TOP+1.25);cornice(porchPlan,TOP+1.25);roofing=true
const RY=TOP+2.01;for(const [a,b,c,d] of [[-11,-5.9,-16,2],[5.9,11,-16,2],[-5.9,5.9,-16,HZ-5.9],[-5.9,5.9,HZ+5.9,2]])span(a,b,RY-1.2,RY-.02,c,d,pink);span(-6,6,RY+1.12,RY+1.2,HZ-6,HZ+6,pink);span(-4.6,4.6,RY-1.2,RY-.02,1.9,9,pink)
roofBlock(0,HZ,RY,7.9,9,6.9,true,7.4);roofBlock(0,5.6,RY,3.4,6,3.1,true,2.8)
for(const s of [-1,1])for(const z of [-14,.0]){turned(s*9.3,RY,z,[[1.35,0],[1.35,.35],[1.45,.4],[1.45,.5]],pink,24);turned(s*9.3,RY+.5,z,[[1.36,0],[1.36,.3],[1.24,.62],[.98,.95],[.6,1.2],[.3,1.3]],jalaM,32);crown(s*9.3,RY+1.8,z,.42,false)}
roofing=false

// ---- Gudhamandapa and garbhagriha walls
const wallHalf=[[8.4,-16.5],[8.4,-20.4],[8.4,-23.6],[8.4,-28],[6.4,-28],[6.4,-31.8],[7.0,-31.8],[7.0,-38.2],[6.4,-38.2],[6.4,-40.8],[3,-40.8],[3,-41.4]]
const walls=orient([...wallHalf,...wallHalf.map(([x,z])=>[-x,z]).reverse()])
const WH=6.5,gap=(i,j,f)=>{const mx=(f.a[0]+f.b[0])/2,mz=(f.a[2]+f.b[2])/2,my=(f.a[1]+f.d[1])/2;return Math.abs(mx)>8&&Math.abs(mz+22)<1.2&&my>P+.95&&my<P+3.5||Math.abs(mz+16.5)<.6&&Math.abs(mx)<2}
// The front wall gets extra points so the doorway can be left open.
{const k=walls.findIndex(([x,z],i)=>z===-16.5&&walls[(i+1)%walls.length][1]===-16.5);const s=Math.sign(walls[k][0]);walls.splice(k+1,0,[s*1.4,-16.5],[-s*1.4,-16.5])}
wrap(walls,[[.34,P],[.34,P+.22],[.2,P+.26],...at(round(.16,.34,0),P+.28,.14),[.1,P+.64],[.1,P+.7],...at(round(.12,.16,0),P+.72,.1),[.04,P+.9],[.04,P+.98]],pink,gap)
wrap(walls,[[0,P+.98],[0,P+3.46]],janghaM,gap)
wrap(walls,[[.0,P+3.46],[.16,P+3.5],[.16,P+3.6],[.04,P+3.64],[.04,P+3.7]],white,gap)
wrap(walls,[[.04,P+3.7],[.04,P+4.0]],velaM);wrap(walls,[[.04,P+4],[.2,P+4.06],[.24,P+4.18],[.08,P+4.24],[.08,P+4.6],[.22,P+4.66],[.26,P+4.8],[.06,P+4.86],[.06,P+5.0]],pink)
roofing='ceiling';eave(walls,P+5.35,1.0);cornice(walls,P+5.65);roofing=true;span(-8.3,8.3,P+5,P+6.38,-28,-16.6,pink);span(-6.6,6.6,P+5,P+6.38,-41,-28,pink)
roofBlock(0,-22.2,P+6.4,6.6,8,6.2,true,5);roofing=false
// Inner faces
const L1=P+4.6
for(const s of [-1,1]){
 const X0=s>0?7.7:-8.35,X1=s>0?8.35:-7.7
 span(X0,X1,P,L1,-20.4,-16.6,cream);span(X0,X1,P,L1,-28,-23.6,cream);span(X0,X1,P,P+.95,-23.6,-20.4,cream);span(X0,X1,P+3.5,L1,-23.6,-20.4,cream)
 span(s>0?1.4:-8.3,s>0?8.3:-1.4,P,L1,-17.15,-16.55,cream);span(s>0?.95:-8.3,s>0?8.3:-.95,P,L1,-28.6,-28,cream)
 stop(X0,X1,-28,-16.5);stop(s>0?1.4:-8.4,s>0?8.4:-1.4,-17.2,-16.4);stop(s>0?.95:-8.4,s>0?8.4:-.95,-28.7,-27.9)
 // Jharokha: projecting balcony with pierced screens
 const x=s*9.05;box(x,P+.86,-22,1.5,.18,3.5,white);box(x,P+.62,-22,1.2,.3,3.1,velaM);box(x,P+.36,-22,.9,.24,2.5,rose);box(x-s*.12,P+.12,-22,.6,.26,1.9,pink)
 for(const z of [-23.6,-22.5,-21.5,-20.4]){box(s*9.68,P+2.2,z,.16,2.5,.16,pink);box(s*9.68,P+3.28,z,.3,.14,.3,rose);box(s*9.68,P+1.02,z,.26,.14,.26,rose)}
 box(s*9.68,P+1.22,-22,.12,.5,3.2,velaM);box(s*9.68,P+3.42,-22,.26,.18,3.5,pink)
 for(const z of [-23.05,-22,-20.95])instance(panel,lattice,s*9.68,P+2.36,z,.96,1.8,1,pi/2)
 for(const z of [-23.6,-20.4])instance(panel,lattice,s*9.02,P+2.2,z,1.2,2.4,1,0)
 wrap(rect(s>0?8.3:-9.75,s>0?9.75:-8.3,-23.75,-20.25),[[0,P+3.5],[.62,P+3.3],[.62,P+3.38],[.1,P+3.72],[.1,P+3.8]],pink)
 roofBlock(s*9.0,-22,P+3.78,.85,4,1.1,false,1.75)
 for(const z of [-20,-24.6])pillar(s*2.9,z)
}
span(-1.4,1.4,P+3.3,L1,-17.15,-16.55,cream);span(-.95,.95,P+2.7,L1,-28.6,-28,cream)
roofing='ceiling'
span(-8.2,8.2,L1,L1+.4,-28.4,-16.6,cream)
for(let r=0;r<4;r++){const R=2.5-.6*r;turned(0,L1-.12-.05*r,-22.3,[[R-.1,.2],[R-.1,.03],[R,0],[R+.1,.03],[R+.1,.2]],r%2?white:rose,48);const n=Math.round(R*9);for(let k=0;k<n;k++){const a=k*2*pi/n;orb((R-.3)*Math.cos(a),L1-.03-.04*r,-22.3-(R-.3)*Math.sin(a),.26,.09,R*2.3/n,r%2?pink:white,a,.12)}}
roofing=false
// Carved dado and frieze round the closed hall
for(const q of [-1,1]){for(const [a,b] of [[-20.4,-17.1],[-28,-23.6]]){span(q*7.66-.05,q*7.66+.05,P+.9,P+1.25,a,b,velaM);span(q*7.66-.05,q*7.66+.05,P+1.3,P+3.5,a,b,janghaC);span(q*7.66-.08,q*7.66+.08,P+3.52,P+3.64,a,b,white)}
 span(q>0?1.75:-7.7,q>0?7.7:-1.75,P+1.3,P+3.5,-28.03,-27.93,janghaC);span(q>0?1.75:-7.7,q>0?7.7:-1.75,P+.9,P+1.25,-28.03,-27.93,velaM);span(q>0?1.75:-7.7,q>0?7.7:-1.75,P+3.52,P+3.64,-28.06,-27.9,white)}
span(-7.7,7.7,L1-.42,L1-.12,-28.02,-27.85,velaM);span(-7.7,7.7,L1-.42,L1-.12,-17.2,-17.05,velaM)
hanging(0,-22.3,P+3.1,L1,330);for(const s of [-1,1])hanging(s*5.4,-22.3,P+3.1,L1,170)
// Door frames in marble with teak leaves standing open
function door(z,w,h,s=1){
 for(const q of [-1,1])for(let i=0;i<3;i++)span(q>0?w+.14*i:-w-.14*(i+1),q>0?w+.14*(i+1):-w-.14*i,P,P+h+.14*(i+1),z-.12,z+.16-.05*i,[white,velaM,white][i])
 for(let i=0;i<3;i++)span(-w-.14*i,w+.14*i,P+h+.14*i,P+h+.14*(i+1),z-.12,z+.17-.05*i,[white,velaM,white][i]);box(0,P+h+.62,z+.1,1.1,.34,.16,velaM);span(-w,w,P,P+.05,z-.3,z+.3,white)
 for(const q of [-1,1]){const x=q*(w-.05);span(x-.04,x+.04,P+.05,P+h,z-.35-w*.86,z-.35,teak);for(let i=0;i<4;i++)for(let k=0;k<2;k++){const zz=z-.35-w*.22-k*w*.42,y=P+.45+i*(h-.6)/3.4;box(x-q*.05,y,zz,.03,.5,w*.32,teak);orb(x-q*.07,y,zz,.03,.045,.045,brass)}}
}
door(-16.45,1.4,3.05);door(-27.95,.95,2.5);stop(1.28,1.45,-18,-16.5);stop(-1.45,-1.28,-18,-16.5)
// Sanctum. No deity is modelled: the consecrated image is for the trust and its sthapati to define.
for(const s of [-1,1])span(s>0?3.2:-3.8,s>0?3.8:-3.2,P,L1,-36.5,-28.5,white);span(-3.8,3.8,P,L1,-36.9,-36.3,white);for(const s of [-1,1])span(s>0?3.8:-6.35,s>0?6.35:-3.8,P,L1,-38,-28.6,cream);span(-6.35,6.35,P,L1,-40.75,-36.9,cream);roofing='ceiling';span(-3.8,3.8,L1,L1+.3,-36.9,-28.5,white);roofing=false
for(let i=0;i<4;i++)span(-1.7+.18*i,1.7-.18*i,P+.24*i,P+.24*(i+1),-35.7+.12*i,-33.6-.2*i,i%2?velaM:white)
for(const s of [-1,1]){turned(s*1.12,P+.96,-34.9,[[.12,0],[.09,.1],[.07,.5],[.1,.6],[.07,.7],[.07,1.5],[.12,1.6],[.05,1.7]],brass,16);turned(s*1.9,P,-32.6,[[.2,0],[.16,.06],[.04,.14],[.035,.9],[.08,1],[.2,1.08],[.18,1.12],[0,1.1]],brass,20);orb(s*1.9,P+1.18,-32.6,.03,.07,.03,flame)}
for(let i=0;i<=20;i++){const a=pi*i/20;orb(1.12*Math.cos(a),P+2.6+1.05*Math.sin(a),-34.95,.17,.08,.05,brass,0,a)}
for(let i=0;i<24;i++){const a=i*pi/12;orb(.62*Math.cos(a),P+2.45+.62*Math.sin(a),-35.0,.24,.06,.035,brass,0,a)}
orb(0,P+2.45,-35,.42,.42,.04,brass);kalasha(0,P+.96,-34.5,.62);hanging(0,-31.8,P+3.5,L1,130);hanging(0,-34,P+4,L1,110)

// ---- Shikhara and its cluster
roofing=true
{const y=P+6.4,z=-34.6,W=10.2,H=21
 const o=new T.Mesh(spire(26,true),jalaM);o.scale.set(W,H,W);o.position.set(0,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);roofParts.push(o)
 crown(0,y+H,z,W*.185,true)
 for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
  shringa(u*3.2,y,z+v*3.2,6,14);shringa(u*5,y,z+v*5,4.2,8.6);shringa(u*6.2,y,z+v*6.2,2.8,4.4)
  for(const q of [-1,1]){shringa(u*4.9+v*q*2.9,y,z+v*4.9+u*q*2.9,2.6,7);shringa(u*3.9+v*q*2.5,y+6.6,z+v*3.9+u*q*2.5,2.0,4.6);shringa(u*6+v*q*1.95,y,z+v*6+u*q*1.95,1.7,3.3)}
 }
 for(const u of [-1,1])for(const v of [-1,1]){shringa(u*5,y,z+v*5,3,5.6);shringa(u*4.3,y+4,z+v*4.3,2.6,5.2);shringa(u*3.6,y+8.2,z+v*3.6,2.2,4.6);shringa(u*6.1,y,z+v*4.4,1.6,2.8);shringa(u*4.4,y,z+v*6.1,1.6,2.8)}
 // Sukanasa gable facing the hall
 for(let i=0;i<4;i++){box(0,y+5.6+i*1.0,z+6.0-.5*i,3.8-.8*i,1.0,.6,janghaM);box(0,y+6.12+i*1.0,z+6.0-.5*i,4-.8*i,.12,.8,white)}
 // Flag
 const fy=y+H+W*.185*1.9;span(1.0-.04,1.0+.04,fy-2.6,fy+4.2,z-.04,z+.04,brass)
 const flag=new T.PlaneGeometry(4.2,1.5,28,6),p=flag.attributes.position
 for(let i=0;i<p.count;i++){const t=p.getX(i)/4.2+.5;p.setXYZ(i,4.2*t,p.getY(i)*(1-t*.94)-.5*t*t,.3*Math.sin(8*t)*t)}
 flag.computeVertexNormals();const f=new T.Mesh(flag,saffron);f.position.set(1.05,fy+3.4,z);f.rotation.y=-.5;f.castShadow=true;scene.add(f);roofParts.push(f)}
roofing=false

// ---- Kirti-stambhas, kirti-torana
for(const s of [-1,1]){
 const x=s*11.6,z=27.5;stop(x-1.25,x+1.25,z-1.25,z+1.25)
 for(const [y,w,h,m] of [[.15,2.5,.3,ashlar],[.42,2.2,.24,white],[.8,1.9,.52,gajaM],[1.12,2.05,.12,white],[1.7,1.5,1.04,naraM],[2.28,1.7,.12,pink]])box(x,y,z,w,h,w,m)
 for(let t=0;t<4;t++){const k=1-.13*t,y=2.34+t*1.95;box(x,y+.75,z,1.12*k,1.5,1.12*k,janghaM);box(x,y+1.56,z,1.5*k,.12,1.5*k,pink);box(x,y+1.68,z,1.75*k,.12,1.75*k,white);box(x,y+1.83,z,1.3*k,.2,1.3*k,velaM);for(const u of [-1,1])for(const v of [-1,1])turned(x+u*.62*k,y,z+v*.62*k,[[.1,0],[.07,.12],[.07,1.2],[.11,1.36],[.12,1.5]],pink,8)}
 for(const u of [-1,1])for(const v of [-1,1])box(x+u*.36,10.7,z+v*.36,.13,1.2,.13,pink);orb(x,10.35,z,.2,.12,.2,brass);orb(x,10.54,z,.06,.13,.06,flame);roofBlock(x,z,11.3,.8,5,1.1)
}
{const z=26.5
 for(const s of [-1,1]){
  const x=s*3.9;stop(x-.85,x+.85,z-.85,z+.85)
  for(const [y,w,h,m] of [[.14,1.7,.28,ashlar],[.4,1.5,.24,white],[.8,1.36,.56,gajaM],[1.13,1.5,.1,white],[2.4,.98,2.44,janghaM],[3.67,1.14,.12,white],[4.3,.9,1.14,naraM],[4.94,1.1,.14,pink],[5.1,1.34,.18,white]])box(x,y,z,w,h,w,m)
  for(const u of [-1,1])for(const v of [-1,1])turned(x+u*.55,1.18,z+v*.55,[[.13,0],[.09,.14],[.09,3],[.14,3.2],[.16,3.5]],pink,8)
  // Makara heads from which the arch springs
  const mx=s*3.05;orb(mx,5.05,z,.42,.26,.3,pink,0,s*.3);orb(mx-s*.4,5.2,z,.3,.12,.2,pink,0,-s*.6);orb(mx-s*.58,5.42,z,.1,.2,.12,rose,0,s*.4);orb(mx-s*.05,5.27,z+.22,.05,.05,.05,white);orb(mx-s*.05,5.27,z-.22,.05,.05,.05,white);for(let i=0;i<4;i++)orb(mx-s*(.2+.1*i),5.06-.02*i,z,.03,.06,.16,white)
  madalika(x+s*.1,3.9,z+.6,0);madalika(x+s*.1,3.9,z-.6,pi)
 }
 // Cusped ilika arch
 for(let i=0;i<=44;i++){const a=pi*i/44,c=Math.abs(Math.sin(a*4.5)),r=2.75+.2*c;box(r*Math.cos(a),5.15+r*.78*Math.sin(a),z,.3,.34,.5,i%2?pink:rose,0,a);if(i%5===2)orb((r-.24)*Math.cos(a),5.15+(r-.24)*.78*Math.sin(a),z,.09,.09,.18,white)}
 span(-4.9,4.9,7.35,7.7,z-.5,z+.5,pink);span(-4.8,4.8,7.7,8.2,z-.44,z+.44,naraM);span(-5.2,5.2,8.2,8.34,z-.72,z+.72,white);span(-4.6,4.6,8.34,8.75,z-.4,z+.4,velaM);span(-4.9,4.9,8.75,8.87,z-.6,z+.6,white)
 for(const s of [-1,1]){box(s*3.9,6.25,z,.8,2.3,.8,velaM);roofBlock(s*4,z,8.87,.75,4,1.1)}
 for(let l=0;l<5;l++){box(0,9.1+.5*l,z,5.2-1.02*l,.38,.56,janghaM);box(0,9.33+.5*l,z,5.4-1.02*l,.1,.78,white);for(const s of [-1,1])ghanta(s*(2.45-.5*l),9.38+.5*l,z,.16)}
 crown(0,11.55,z,.42,true)
 // Hamsa frieze in the round
 for(let i=-4;i<=4;i++){if(!i)continue;const x=i*.95,q=Math.sign(i);for(const v of [-1,1]){const zz=z+v*.5;orb(x,7.52,zz,.2,.11,.08,white);orb(x-q*.18,7.63,zz,.035,.13,.035,white,0,q*.3);orb(x-q*.2,7.75,zz,.05,.04,.04,white);orb(x+q*.2,7.58,zz,.13,.05,.05,white,0,q*.5)}}
}
// ---- Chhatris, garden fountains, boundary
function chhatri(x,z,y,r=1.7){
 box(x,y+.2,z,r*2.3,.4,r*2.3,ashlar);box(x,y+.44,z,r*2.4,.08,r*2.4,white)
 for(const u of [-1,1])for(const v of [-1,1]){const X=x+u*r*.86,Z=z+v*r*.86;box(X,y+.62,Z,.42,.28,.42,rose);turned(X,y+.76,Z,shaft.map(([a,b])=>[a*.62,b*.82]),pink,8);box(X,y+2.76,Z,.5,.14,.5,pink);box(X,y+2.9,Z,.66,.14,.66,rose)}
 span(x-r*1.05,x+r*1.05,y+2.97,y+3.25,z-r*1.05,z+r*1.05,velaM);wrap(rect(x-r*1.05,x+r*1.05,z-r*1.05,z+r*1.05),[[0,y+3.25],[.55,y+3.02],[.55,y+3.1],[.08,y+3.42],[.08,y+3.5]],pink)
 turned(x,y+3.45,z,[[1,0],[1.02,.16],[.95,.4],[.74,.68],[.42,.9],[.2,.97]],jalaM,32,r,r*.95);crown(x,y+3.45+r*.92,z,r*.2,false);stop(x-r*1.2,x+r*1.2,z-r*1.2,z+r*1.2)
}
for(const s of [-1,1]){chhatri(s*22.6,13.4,J);chhatri(s*22.6,-46.4,J);chhatri(s*40,38,.0,2.1)}
const waterDiscs=[]
for(const s of [-1,1]){const x=s*25,z=50;turned(x,0,z,[[2.9,0],[2.9,.12],[2.7,.2],[2.7,.5],[2.9,.56],[2.9,.68],[2.55,.68],[2.5,.3],[0,.3]],pink,48);turned(x,.3,z,[[.5,0],[.3,.2],[.24,.7],[.34,.9],[1.1,1.15],[1.14,1.22],[1,1.2],[0,1.05]],white,32);turned(x,1.35,z,[[.16,0],[.1,.3],[.4,.52],[.42,.57],[0,.5]],white,24);waterDiscs.push([x,.56,z,2.52],[x,1.44,z,1.0]);stop(x-2.6,x+2.6,z-2.6,z+2.6)}
for(const [x0,x1,z0,z1] of [[-60,-9,74,74.5],[9,60,74,74.5],[-60.5,-60,-68,74.5],[60,60.5,-68,74.5],[-60,60,-68.5,-68]]){span(x0,x1,0,1.7,z0,z1,ashlar);span(x0-.1,x1+.1,1.7,1.84,z0-.1,z1+.1,white);const w=x1-x0>1,n=Math.round((w?x1-x0:z1-z0)/6);for(let i=0;i<=n;i++){const x=w?x0+(x1-x0)*i/n:(x0+x1)/2,z=w?(z0+z1)/2:z0+(z1-z0)*i/n;box(x,1.05,z,.7,2.1,.7,pink);box(x,2.15,z,.86,.12,.86,white);instance(bell,pink,x,2.4,z,.3,.24,.3)}}
let seed=917;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const treeStops=[]
/* PLANTS */
for(let z=-54;z<34;z+=1)for(const s of [-1,1]){shrub(s*25.9+s*8.7,z,.55+rand()*.18);if(z<14&&z>-49&&s>0)shrub(27.1,z,.42+rand()*.1)}
for(let x=17.5;x<34;x+=1)for(const s of [-1,1]){shrub(s*x,40.7,.5+rand()*.15);shrub(s*x,35.3,.5+rand()*.15)}
for(const s of [-1,1]){
 for(const z of [-46,-34,-22,-10,2,14,26])tree(s*(40+rand()*3),z+rand()*3,2.5+rand()*.7,false)
 for(const [x,z] of [[34,46],[30,57],[37,55],[33,29],[23.5,61]])tree(s*x,z,1.35+rand()*.3,true)
 for(let z=-62;z<74;z+=11)tree(s*(52+rand()*4),z+rand()*4,2.9+rand()*1.2,false)
 for(let z=-66;z<84;z+=9)tree(s*(68+rand()*7),z,3+rand()*1.6,false)
}
for(let x=-56;x<=56;x+=9){tree(x+rand()*3,-62-rand()*3,2.8+rand(),false);tree(x+rand()*4,-76-rand()*5,3.4+rand()*1.4,false)}

// Split by location so whole areas can be skipped, and keep roofs apart from the halls below them.
const thin=[]
for(const g of plants)g.isPlant=true
for(const {g,m,roof,items,hubs} of batches.values()){
 const groups=new Map(),big=(g.index?.count??g.attributes.position.count)*items.length>9000
 items.forEach((q,i)=>{const e=q.elements,k=big?Math.floor(e[12]/17)+','+Math.floor((e[14]+3)/17):0;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(i)})
 for(const ids of groups.values()){
  let geo=g;if(hubs.length){geo=new T.BufferGeometry();geo.index=g.index;Object.assign(geo.attributes,g.attributes);geo.type=g.type;geo.parameters=g.parameters;geo.setAttribute('hub',new T.InstancedBufferAttribute(new Float32Array(ids.flatMap(i=>hubs[i])),4))}
  const mesh=new T.InstancedMesh(geo,m,ids.length);ids.forEach((id,i)=>mesh.setMatrixAt(i,items[id]));mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
  if(roof)(roof==='ceiling'?ceilingParts:roofParts).push(mesh)
  if(g.isPlant){mesh.computeBoundingSphere();const c=mesh.boundingSphere;thin.push({mesh,all:ids.length,x:c.center.x,z:c.center.z,r:c.radius})}
 }
}
batches.clear()
scene.fog=new T.Fog(0xece7dc,110,330)
