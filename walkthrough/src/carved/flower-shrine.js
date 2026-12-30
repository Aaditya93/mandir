// ---- The flower mandir in the front yard, after the client's picture: a row of small shrines dressed in strings of white flowers with dark garlands along their edges,
// on a stone plinth with rows of lamps, a sloping bed of white petals under gold and silver leaf and rose petals, five round flower wheels and a brass railing in front.
// The client asked for it to touch the wall. It first stood on the left, against the part of the left wing that comes forward (z 11.17). The client then had the two windows of the pink wall beside it (z 9.17) taken out and the mandir moved there.
// Everything is lit live and takes no place in the light atlas, so a change here needs no bake.
const FLOWERS={x:-8.78,w:9.6,back:9.15,deep:1.6,bed:1.45,kerb:.34,rail:3.72,top:1.15}
{
 const {x:X,w:W,back:Z,deep:D,bed:BED,kerb:KERB,rail:RAIL,top:TOP}=FLOWERS,F=Z+D,rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(6607)
 const live=(color,o={},skin='paint')=>{const m=new T.MeshStandardMaterial({color,roughness:.6,...o});m.userData.skin=skin;blooms.push(m);return m}
 const stoneM=live(0xe6dccb),bandM=live(0xc9936f),stringM=live(0xffffff,{vertexColors:true,side:T.DoubleSide}),darkM=live(0xffffff,{vertexColors:true}),goldM=live(0xd9a035,{metalness:.7,roughness:.3},'gilt'),glowM=new T.MeshBasicMaterial({map:texture(256,256,c=>{const g=c.createRadialGradient(128,225,6,128,190,190);g.addColorStop(0,'#ffc873');g.addColorStop(.28,'#c9772c');g.addColorStop(.65,'#6a3214');g.addColorStop(1,'#2c140b');c.fillStyle=g;c.fillRect(0,0,256,256)})})
 const cups=[0xffa63a,0x5fae4a,0xd8482a].map(c=>live(c,{emissive:c,emissiveIntensity:.35,roughness:.25}))
 const slab=(y0,y1,z0,z1,m,over=0)=>box(X,(y0+y1)/2,(z0+z1)/2,W+2*over,y1-y0,z1-z0,m)
 const mesh=(pos,col,idx)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setIndex(idx);g.computeVertexNormals();g.type='LoftGeometry';return g}
 // Strings of small white flowers side by side: every second column is a string, every second row a flower. at(u,v) gives a point and its way out.
 const strings=(nu,nv,at)=>{
  const pos=[],col=[],idx=[]
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const [p,n]=at(i/nu,j/nv),out=(i%nu)%2?0:1,bead=j%2,k=out?(bead?.022:.008):-.004,s=out?(bead?1:.80):.50,y=.5+.5*Math.sin(i*7.3+j*2.1);pos.push(p[0]+n[0]*k,p[1],p[2]+n[1]*k);col.push(.93*s,(.885+.02*y)*s,(.77+.05*y)*s)}
  const w=nu+1;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*w+i;idx.push(a,a+w,a+1,a+1,a+w,a+w+1)}
  return mesh(pos,col,idx)}
 // The plan of a spire is a square with rounded corners.
 const square=a=>{const c=Math.cos(a),s=Math.sin(a),r=Math.pow(c**6+s**6,-1/6);return [r*c,r*s]}
 const spire=(w,d,h,wide)=>strings(2*Math.round((w+d)/.055),2*Math.round(h/.05),(u,v)=>{const [p,q]=square(u*2*pi),k=wide(v);return [[p*w/2*k,h*v,q*d/2*k],[p*.7,q*.7]]})
 // Dark garland: a string of maroon flowers with green leaves between them.
 const garland=(pts,r=.032)=>{
  const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n=Math.max(4,Math.round(c.getLength()/.03)),g=new T.TubeGeometry(c,n,r,6),p=g.attributes.position,col=[],v=new T.Vector3()
  for(let j=0;j<=n;j++){const o=c.getPointAt(j/n),k=j%2?1.25:.7,q=j%6===3?[.03,.075,.02]:j%2?[.13,.008,.022]:[.05,.005,.010];for(let i=0;i<=6;i++){const e=j*7+i;v.fromBufferAttribute(p,e).sub(o).multiplyScalar(k).add(o);p.setXYZ(e,v.x,v.y,v.z);col.push(...q)}}
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();g.type='LoftGeometry';return g}
 const rib=(w,d,h,wide,a)=>garland(Array.from({length:13},(_,i)=>{const v=i/12*.97,[p,q]=square(a),k=wide(v);return [p*(w/2*k+.03),h*v,q*(d/2*k+.03)]}))
 // A curtain of strings round the front and both sides, from y = 0 down to -drop(u).
 const curtain=(w,d,drop,n=Math.round((w+2*d)/.05))=>strings(2*n,8,(u,v)=>{const l=u*(w+2*d),[x,z,a,b]=l<d?[-w/2,-d/2+l,-1,0]:l<d+w?[l-d-w/2,d/2,0,1]:[w/2,d/2-(l-d-w),1,0];return [[x,-drop(u)*(1-v),z],[a,b]]})
 const column=strings(16,30,(u,v)=>[[.06*Math.cos(2*pi*u),v,.06*Math.sin(2*pi*u)],[Math.cos(2*pi*u),Math.sin(2*pi*u)]])
 const cup=new T.CylinderGeometry(.036,.028,.085,10),lamp=(x,y,z,i)=>{instance(cup,cups[i%7===3?1:i%5===2?2:0],x,y+.0425,z);instance(smooth,flame,x,y+.115,z,.013,.034,.013)}
 // ---- The plinth, with a ledge for lamps and mouldings
 slab(-.02,.16,Z,F+.10,stoneM,.08);slab(.16,TOP-.22,Z,F,stoneM);slab(.86,.93,Z,F+.05,bandM,.04);slab(TOP-.22,TOP-.08,Z,F+.09,stoneM,.05);slab(TOP-.08,TOP,Z,F+.15,stoneM,.09)
 // ---- The bed: a wedge of stone under the petals, and the kerb with the front row of lamps
 const Y0=.78,Y1=.24,f=F+.10,slope=v=>Y0+(Y1-Y0)*v,PZ=v=>f+BED*v
 {const s=new T.Shape();s.moveTo(0,-.02);s.lineTo(BED,-.02);s.lineTo(BED,Y1);s.lineTo(0,Y0);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:W,bevelEnabled:false});g.rotateY(-pi/2);g.translate(W/2,0,0);g.type='LoftGeometry';g.userData.part='petal bed';instance(g,stoneM,X,0,f)}
 slab(-.02,.20,f+BED,f+BED+KERB,stoneM,.05);slab(.20,.27,f+BED-.02,f+BED+KERB+.03,bandM,.08)
 const o=fabric(),tilt=Math.atan2(Y0-Y1,BED)
 for(let i=0;i<(SMALL_HEADS?5000:11000);i++){
  const x=X+(rnd()-.5)*(W-.06),v=.01+.98*rnd(),a=rnd()*6.283,l=.035+.03*rnd(),w=l*.42,c=Math.cos(a),s=Math.sin(a),lift=.008+.022*rnd(),up=.03*rnd(),t=.62+.36*rnd(),k=rnd()<.12?[t*.80,t*.85,t*.93]:[t,t*.965,t*.88]
  const at=(p,q,h)=>{const dz=(p*s+q*c)*Math.cos(tilt);return [x+p*c-q*s,slope(v)+lift+h-(p*s+q*c)*Math.sin(tilt),PZ(v)+dz]}
  const A=at(-l,0,0),B=at(0,w,up*.4),C=at(l,0,up),E=at(0,-w,up*.4),uv=[.5,.8,.5,.8,.5,.8];o.tri(A,B,C,k,uv);o.tri(A,C,E,k,uv)
 }
 // Over the petals lies a layer of gold and silver leaf (varak), at the client's request: a crumpled sheet, silver with patches of gold, and loose leaves on top. White petals show at its torn edge.
 {
  const foilM=live(0xffffff,{vertexColors:true,side:T.DoubleSide},'foil'),pos=[],col=[],nx=SMALL_HEADS?130:230,nz=SMALL_HEADS?20:36,{noise}=boulders,GOLD=[1,.55,.16],SILVER=[.95,.90,.84]
  const tint=(x,v)=>{const n=noise(x*1.5+31,v*2.1,4)+.35*noise(x*5.3,v*7.1,9)+.04,t=Math.min(1,Math.max(0,n*5+.5));return SILVER.map((q,i)=>q+(GOLD[i]-q)*t)}
  const grid=Array.from({length:nz+1},(_,j)=>Array.from({length:nx+1},(_,i)=>{const u=(i+(i%nx?.7*(rnd()-.5):0))/nx,v=.035+.93*(j+(j%nz?.7*(rnd()-.5):0))/nz;return [X+(u-.5)*(W-.22)+(i%nx?0:.05*(rnd()-.5)),slope(v)+.036+.024*rnd(),PZ(v)+(j%nz?0:.05*(rnd()-.5)),v]}))
  const tri=(a,b,c)=>{const k=tint((a[0]+b[0]+c[0])/3,(a[3]+b[3]+c[3])/3),s=.86+.2*rnd();for(const p of [a,b,c]){pos.push(p[0],p[1],p[2]);col.push(...k.map(q=>q*s))}}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=grid[j][i],b=grid[j][i+1],c=grid[j+1][i],d=grid[j+1][i+1];tri(a,c,b);tri(b,c,d)}
  // Loose leaves, a little lifted, in clear gold or clear silver.
  for(let n=0;n<(SMALL_HEADS?700:1700);n++){const x=X+(rnd()-.5)*(W-.3),v=.05+.9*rnd(),r=.018+.026*rnd(),a=rnd()*6.283,k=rnd()<.55?GOLD:SILVER,y=slope(v)+.058+.012*rnd(),P=[0,1,2,3].map(i=>{const t=a+i*pi/2,q=r*(.75+.5*rnd()),dz=q*Math.sin(t);return [x+q*Math.cos(t),y-dz*Math.tan(tilt)+.018*(rnd()-.3),PZ(v)+dz]});for(const [i,j,l] of [[0,2,1],[0,3,2]])for(const e of [i,j,l]){pos.push(...P[e]);col.push(...k)}}
  const g=mesh(pos,col,Array.from({length:pos.length/3},(_,i)=>i));g.userData.part='foil layer';instance(g,foilM,0,0,0)
 }
 // Loose rose petals lie over the leaf, at the client's request, thicker in some places than in others so the gold and silver show between them. They took the place of the red garlands of the client's picture.
 // One petal: narrow at its foot, broad and a little notched at its lip, cupped, with the lip rolled back.
 {
  const pos=[],col=[],idx=[],{noise}=boulders,ROWS=[[0,.16,0,.55],[.34,.74,.02,.80],[.72,1,.10,1],[1,.62,.13,1.12]],SHADES=[[.36,.006,.022],[.27,.004,.016],[.46,.014,.040],[.56,.045,.095]],up=new T.Vector3(0,1,0),e=new T.Euler(),q=new T.Quaternion(),lie=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),tilt),p=new T.Vector3()
  for(let n=0,all=SMALL_HEADS?1000:1900;n<all;){
   const x=X+(rnd()-.5)*(W-.24),v=.05+.90*rnd();if(rnd()>.72+.45*noise(x*1.1+7,v*1.9,5))continue
   const l=.070+.030*rnd(),w=l*(.46+.08*rnd()),cup=.012+.016*rnd(),k=SHADES[Math.floor(rnd()*rnd()*4)],s=.85+.3*rnd(),at=pos.length/3,lift=.070+.016*rnd()
   q.setFromEuler(e.set(.5*(rnd()-.5),0,.5*(rnd()-.5))).multiply(new T.Quaternion().setFromAxisAngle(up,rnd()*6.283)).premultiply(lie)
   for(const [t,b,h,c] of ROWS)for(const i of [-1,-.5,0,.5,1]){p.set(i*b*w,h*l*.6+cup*i*i*b,(t-.5-(t===1?.07*(i?0:1)+.10*i*i:0))*l).applyQuaternion(q);pos.push(x+p.x,slope(v)+lift+p.y,PZ(v)+p.z);col.push(...k.map(g=>g*s*c))}
   for(let j=0;j<3;j++)for(let i=0;i<4;i++){const a=at+j*5+i;idx.push(a,a+5,a+1,a+1,a+5,a+6)}
   n++}
  const g=mesh(pos,col,idx);g.userData.part='rose petals';instance(g,live(0xffffff,{vertexColors:true,side:T.DoubleSide,roughness:.55}),0,0,0)
 }
 // Places on the bed, in pixels of the client's picture, and the reds of the flower wheels.
 const on=(px,py)=>[X-W/2+.25+(px-40)/990*(W-.5),Math.min(.95,Math.max(.05,(py-455)/205))],RED=[[.36,.004,.018],[.27,.003,.015],[.44,.008,.028]]
 // Five flower wheels lean on the plinth at the head of the bed.
 for(const px of [190,305,385,485,610]){const [x]=on(px,455),R=.215,C=new T.Vector3(x,slope(.06)+R+.01,PZ(.06)+.05),lean=-.28;instance(new T.CylinderGeometry(R,R,.05,24).rotateX(pi/2+lean),bandM,C.x,C.y,C.z-.03)
  for(const [n,r,s,k] of [[17,.185,.040,RED[0]],[13,.135,.037,[.88,.84,.74]],[9,.088,.036,RED[2]],[5,.044,.030,[.88,.84,.74]],[1,0,.042,RED[1]]])for(let i=0;i<n;i++){const a=(i+.5*(n%4===1))*2*pi/n,p=new T.Vector3(r*Math.cos(a),r*Math.sin(a),.02).applyAxisAngle(new T.Vector3(1,0,0),lean).add(C);o.heads.push([new T.Matrix4().compose(p,new T.Quaternion().setFromEuler(new T.Euler(pi/2+lean,0,0)),new T.Vector3(s,s*.8,s)),k])}}
 o.done()
 // ---- The shrines. The client asked for a reference design for this upper part only (reference/flower-mandir/, git-ignored): jasmine strings, garlands of roses with marigolds, pillars wound with roses, and in each opening a carved marble arch
 // with a lotus seat in warm light. The client had the pair of footprints of that design taken out, so the seats are empty. The pictures taleti_* in assets/finishes come from it.
 const zc=F-.68,small=v=>.045+.955*(1-Math.pow(v,1.22))*(1+.06*Math.sin(pi*v)),dome=v=>.07+.93*Math.pow(1-Math.pow(v,2.3),.72)*(1+.06*Math.sin(pi*v))
 const jasmineM=live(0xffffff,{vertexColors:true,side:T.DoubleSide,map:photo('taleti_jasmine')}),arches=[photo('taleti_middle'),photo('taleti_side')],frameM=arches.map(map=>live(0xffffff,{map,side:T.DoubleSide})),lampedM=arches.map(map=>new T.MeshBasicMaterial({map,color:0xffeed2,side:T.DoubleSide,toneMapped:false})),revealM=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
 const leafyM=live(0x3d6b2a,{side:T.DoubleSide})
 const o2=fabric(),ROSE=[[.17,.002,.018],[.12,.002,.013],[.23,.004,.024]],ORANGE=[.92,.19,.006],YELLOW=[.95,.40,.02],buds=[],bloom=(p,s,k,up=new T.Vector3(0,.35,1),flat=.8)=>(ROSE.includes(k)?buds:o2.heads).push([new T.Matrix4().compose(p,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),up.clone().normalize()).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),rnd()*6)),new T.Vector3(s,s*flat,s)),k])
 // Strings of jasmine buds: each string of the picture lies on a string of the surface, 24 across the picture.
 const dressed=(nu,nv,h,at)=>{
  const pos=[],col=[],uv=[],idx=[]
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const [p,n]=at(i/nu,j/nv),out=(i%nu)%2?0:1,k=out?.016+.005*Math.sin(j*2.4+i*1.9):-.006,s=out?1.12:.78;pos.push(p[0]+n[0]*k,p[1],p[2]+n[1]*k);col.push(s,s*.985,s*.94);uv.push((i/2+.5)/24,h*j/nv/.80)}
  const w=nu+1;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*w+i;idx.push(a,a+w,a+1,a+1,a+w,a+w+1)}
  const g=mesh(pos,col,idx);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g}
 const roof=(w,d,h,wide)=>dressed(2*Math.round((w+d)/.062),Math.round(h/.055),h,(u,v)=>{const [p,q]=square(u*2*pi),k=wide(v);return [[p*w/2*k,h*v,q*d/2*k],[p*.7,q*.7]]})
 // One string of jasmine through some points.
 const strand=(pts,r=.017)=>{const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),l=c.getLength(),n=Math.max(6,Math.round(l/.018)),g=new T.TubeGeometry(c,n,r,7),p=g.attributes.position,t=g.attributes.uv,col=[],v=new T.Vector3();for(let j=0;j<=n;j++){const q=c.getPointAt(j/n);for(let i=0;i<=7;i++){const e=j*8+i,b=1+.22*Math.sin(j*2.1+i*1.7);v.fromBufferAttribute(p,e).sub(q).multiplyScalar(b).add(q);p.setXYZ(e,v.x,v.y,v.z);t.setXY(e,(.5+.9*Math.abs(i/3.5-1)-.45)/24+3/24,j/n*l/.8);const s=.86+.22*(b-.78)/.44;col.push(s,s*.985,s*.94)}}g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();g.type='LoftGeometry';return g}
 // A garland of roses on a green string. `dir` gives the way the flowers face.
 const roses=(pts,dir,s=.034,step=.056,tube=.018)=>{const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n=Math.max(2,Math.round(c.getLength()/step));instance(garland(pts,tube),darkM,0,0,0);for(let i=0;i<=n;i++)bloom(c.getPointAt(i/n),s*(.92+.16*rnd()),ROSE[i%3],dir)}
 const medal=(x,y,z,r)=>{const at=(a,q,d)=>new T.Vector3(x+q*Math.cos(a),y+q*Math.sin(a),z+d),face=new T.Vector3(0,.05,1);for(let i=0;i<8;i++)bloom(at(i*pi/4,r*.66,0),r*.42,ORANGE,face,.7);bloom(at(0,0,.018),r*.56,YELLOW,face,.7)}
 const tassel=(x,y,z,l)=>{for(const [d,k] of [[-.022,.86],[.022,.92],[0,1]]){instance(strand([[x,y,z],[x+d,y-l*k*.4,z+(d?0:.012)],[x+d,y-l*k,z+(d?0:.012)]],.016),jasmineM,0,0,0);bloom(new T.Vector3(x+d,y-l*k-.012,z+(d?0:.012)),.026,ROSE[0],new T.Vector3(0,0,1),1)}}
 const swag=(a,b,y,z,drop)=>{for(const k of [1,.72,.44])instance(strand(Array.from({length:9},(_,i)=>{const t=i/8;return [a+(b-a)*t,y-drop*k*4*t*(1-t),z+.012*k]}),.0165),jasmineM,0,0,0)}
 // A dressed pillar: marble foot and cap, strings of jasmine and a winding garland of roses and leaves.
 const shaft=(r,h)=>dressed(18,Math.round(h/.06),h,(u,v)=>[[r*Math.cos(2*pi*u),h*v,r*Math.sin(2*pi*u)],[Math.cos(2*pi*u),Math.sin(2*pi*u)]])
 const pillar=(x,y,z,r,h,g,front)=>{box(x,y+.05,z,2.7*r,.10,2.7*r,stoneM);box(x,y+.115,z,2.35*r,.03,2.35*r,stoneM);box(x,y+h-.03,z,2.7*r,.06,2.7*r,stoneM);instance(g,jasmineM,x,y+.12,z)
  if(!front)return;const T0=2.4,H=h-.24,n=Math.round(T0*2*pi*r*1.25/.042),pts=[];for(let i=0;i<=40;i++){const a=i/40*T0*2*pi;pts.push([x+(r+.016)*Math.sin(a),y+.15+H*i/40,z+(r+.016)*Math.cos(a)])}instance(garland(pts,.016),leafyM,0,0,0)
  for(let i=0;i<=n;i++){const a=i/n*T0*2*pi,q=new T.Vector3(Math.sin(a),0,Math.cos(a));if(q.z<-.25)continue;bloom(new T.Vector3(x+(r+.028)*q.x,y+.15+H*i/n,z+(r+.028)*q.z),.021,ROSE[i%3],q)}}
 // The openings, traced off the pictures in pixels: the right half of the arch from its tip down to the floor.
 const NICHES=[{w:1193,h:1319,m:597,floor:1272,arch:[[597,75],[640,112],[690,146],[722,227],[775,200],[830,215],[860,260],[864,314],[920,290],[970,310],[995,352],[1000,410],[1040,412],[1062,455],[1052,545],[1050,1272]]},{w:1086,h:1448,m:543,floor:1388,arch:[[543,125],[590,162],[645,182],[680,227],[740,200],[808,220],[843,268],[848,317],[900,315],[942,350],[958,412],[956,1388]]}]
 const niche=(kind,x,y,z,W0,H0,deep)=>{
  const {w,h,m,floor,arch}=NICHES[kind],sx=W0/w,sy=H0/h,at=([p,q])=>[(p-m)*sx,(h-q)*sy],half=arch.map(at),line=[...half,...half.slice(1).reverse().map(([p,q])=>[-p,q])]
  const shape=new T.Shape([[-W0/2,0],[W0/2,0],[W0/2,H0],[-W0/2,H0]].map(q=>new T.Vector2(...q)));shape.holes.push(new T.Path(line.map(q=>new T.Vector2(...q))));const mapped=g=>{const p=g.attributes.position,t=g.attributes.uv;for(let i=0;i<p.count;i++)t.setXY(i,p.getX(i)/W0+m/w,p.getY(i)/H0);return g}
  const front=mapped(new T.ShapeGeometry(shape));front.type='LoftGeometry';instance(front,frameM[kind],x,y,z)
  const back=mapped(new T.ShapeGeometry(new T.Shape(line.map(q=>new T.Vector2(...q)))));back.type='LoftGeometry';back.userData.part='lotus niche';instance(back,lampedM[kind],x,y,z-deep)
  // The sides of the opening, lit from above and darker towards the back. The floor is part of them.
  const pos=[],col=[],idx=[];line.forEach(([p,q],i)=>{const k=.55+.45*q/H0;for(const [e,s] of [[0,1],[-deep,.72]]){pos.push(p,q,e);col.push(.92*k*s,.66*k*s,.36*k*s)}const a=2*i,b=2*((i+1)%line.length);idx.push(a,b,a+1,b,b+1,a+1)});instance(mesh(pos,col,idx),revealM,x,y,z)}
 // A finial: a brass kalash, and a small red flag where it does not cover the name board above.
 const kalash=(()=>{const g=new T.LatheGeometry([[0,0],[.085,0],[.092,.012],[.060,.030],[.088,.060],[.094,.085],[.070,.118],[.030,.134],[.046,.148],[.050,.162],[.026,.182],[.018,.200],[.030,.214],[.020,.236],[.007,.262],[.005,.330],[0,.334]].map(q=>new T.Vector2(...q)),22);g.type='LoftGeometry';return g})(),flagM=live(0xb3121c,{side:T.DoubleSide}),flagG=(()=>{const pos=[],col=[],idx=[];for(let i=0;i<=8;i++){const u=i/8,b=.012*Math.sin(u*7);pos.push(.15*u,.045*(1-u),b,.15*u,-.045*(1-u),b);col.push(1,1,1,1,1,1);if(i<8){const a=2*i;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}return mesh(pos,col,idx)})()
 const top=(x,y,z,s,flag=true)=>{instance(kalash,goldM,x,y-.02,z,s,s,s);if(!flag)return;instance(new T.CylinderGeometry(.004,.004,.16,6),goldM,x,y+.31*s+.06,z);instance(flagG,flagM,x+.004,y+.31*s+.09,z)}
 const sw=.80,sd=.86,sh=1.42,SIDE=1.0,shaftS=shaft(.062,SIDE-.18),ribAt=(x,y,w,d,h,wide,a,s)=>{const pts=Array.from({length:13},(_,i)=>{const v=i/12*.965,[p,q]=square(a),k=wide(v);return [x+p*(w/2*k+.022),y+h*v,zc+q*(d/2*k+.022)]}),[p,q]=square(a);if(q>-.1)roses(pts,new T.Vector3(p,.35,q),s);else instance(garland(pts),darkM,0,0,0)}
 const sideRoof=roof(sw+.10,sd+.10,sh,small);sideRoof.userData.part='flower spire'
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const x=X+s*(2.34+i*1.0),y=TOP,b=y+.10,c=b+SIDE,zf=zc+sd/2
  box(x,y+.05,zc,sw+.10,.10,sd+.10,stoneM);box(x,b+SIDE/2,zc-sd/2+.06,sw,SIDE,.08,stoneM);for(const p of [-1,1])box(x+p*(sw/2-.03),b+SIDE/2,zc-.12,.05,SIDE,sd-.26,stoneM)
  niche(1,x,b,zf-.24,.752,SIDE,.30)
  for(const p of [-1,1])for(const q of [-1,1])pillar(x+p*(sw/2-.05),b,zc+q*(sd/2-.05),.062,SIDE,shaftS,q>0)
  box(x,c+.04,zc,sw+.08,.08,sd+.08,stoneM);box(x,c+.085,zc,sw+.12,.03,sd+.12,stoneM)
  instance(sideRoof,jasmineM,x,c+.10,zc);for(const a of [1,3,5,7])ribAt(x,c+.10,sw+.10,sd+.10,sh,small,a*pi/4,.031)
  const yg=c+.085,zg=zf+.085,e=sw/2+.055;roses([[x-e,yg,zg],[x,yg,zg],[x+e,yg,zg]],new T.Vector3(0,.2,1),.034,.054);for(const p of [-1,1])instance(garland([[x+p*e,yg,zg],[x+p*e,yg,zc],[x+p*e,yg,zc-sd/2]],.03),darkM,0,0,0)
  for(const [p,q] of [[-e,0],[0,e]])swag(x+p,x+q,yg-.02,zg-.005,.15);for(const u of [-e,0,e]){medal(x+u,yg,zg+.03,u?.062:.074);tassel(x+u,yg-.05,zg+.012,u?.26:.20)}
  top(x,c+.10+sh,zc,1)
  for(const u of [-.16,.02,.19])lamp(x+u,b,zf-.13-.05*Math.abs(u),i+Math.round(u*50)+9)
 }
 // The middle pavilion: three openings under three domes, the middle one the tallest.
 {
  const w=3.5,d=1.0,H=1.18,y=TOP,b=y+.10,cap=b+H,zf=zc+d/2,shaftM=shaft(.088,H-.18)
  box(X,y+.05,zc,w+.12,.10,d+.12,stoneM);box(X,b+H/2,zc-d/2+.06,w,H,.08,stoneM);for(const u of [-1.70,-.60,.60,1.70])box(X+u,b+H/2,zc-.14,.09,H,d-.32,stoneM)
  for(const u of [-1.14,0,1.14])niche(0,X+u,b,zf-.27,u?1.03:1.10,H,.34)
  for(const u of [-1.68,-.60,.60,1.68]){pillar(X+u,b,zf-.08,.088,H,shaftM,true);if(Math.abs(u)>1)pillar(X+u,b,zc-d/2+.09,.088,H,shaftM,false)}
  box(X,cap+.04,zc,w+.10,.08,d+.10,stoneM);box(X,cap+.09,zc,w+.15,.03,d+.15,stoneM)
  const yg=cap+.10,zg=zf+.10,e=w/2+.075;roses([[X-e,yg,zg],[X,yg,zg],[X+e,yg,zg]],new T.Vector3(0,.2,1),.042,.064,.026);for(const p of [-1,1])instance(garland([[X+p*e,yg,zg],[X+p*e,yg,zc],[X+p*e,yg,zc-d/2]],.038),darkM,0,0,0)
  const M=[-e,-1.14,-.60,0,.60,1.14,e];M.forEach((u,i)=>{medal(X+u,yg,zg+.035,u?.080:.094);tassel(X+u,yg-.06,zg+.014,Math.abs(u)===1.14||!u?.24:.34);if(i)swag(X+M[i-1],X+u,yg-.02,zg-.005,.17)})
  const domes=[[0,1.62,1.12,1.62],[-1.16,1.24,1.02,1.30],[1.16,1.24,1.02,1.30]]
  for(const [u,a,q,h] of domes){const g=roof(a,q,h,dome);g.userData.part='flower dome';instance(g,jasmineM,X+u,cap+.10,zc);for(const t of u?[.02,.25,.5,.75,.98]:[.02,.22,.41,.59,.78,.98])ribAt(X+u,cap+.10,a,q,h,dome,t*pi,.034);top(X+u,cap+.10+h,zc,u?1.2:1.5,!!u)}
  for(const u of [-1.14,0,1.14])for(let i=-2;i<=2;i++)lamp(X+u+i*.12,b,zf-.15-.03*(i%2),i+7+Math.round(u))
 }
 o2.done()
 // The roses are small and many, so they have a light shape of their own: a bud with three rings of petals, dark between them.
 {const N=SMALL_HEADS?6:8,rows=[[0,.86,1.35],[.34,.80,.45],[.50,.72,1.25],[.74,.52,.42],[1,.16,1.15],[.98,-.30,.8],[.30,-.70,.4]],pos=[],col=[],idx=[];rows.forEach(([q,y,k],j)=>{for(let i=0;i<=N;i++){const a=(i+(j>>1)*.5)*2*pi/N,e=q*(1+(j%2?0:.09)*(i%2?1:-1));pos.push(e*Math.cos(a),y,e*Math.sin(a));col.push(k,k,k);if(j&&i<N){const b=j*(N+1)+i,c=b-N-1;idx.push(c,b+1,b,c,c+1,b+1)}}})
  const roseM=live(0xffffff,{vertexColors:true}),o=new T.InstancedMesh(mesh(pos,col,idx),roseM,buds.length),k=new T.Color();buds.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,k.setRGB(...c))});o.castShadow=o.receiveShadow=true;scene.add(o)}
 // Two long rows of lamps: on the edge of the plinth and on the kerb.
 for(let i=0,n=44;i<n;i++)lamp(X-W/2+.1+(W-.2)*i/(n-1),TOP,F+.09,i);for(let i=0,n=34;i<n;i++)lamp(X-W/2+.1+(W-.2)*i/(n-1)+.03*Math.sin(i*5),.27,f+BED+KERB/2+.03*Math.sin(i*3),i+2)
 // ---- The brass railing: round posts with a knob, and two rails
 {const z=Z+RAIL,n=6,bar=new T.CylinderGeometry(1,1,1,12),lie=bar.clone().rotateZ(pi/2);lie.userData={part:'flower railing'}
  for(const y of [.46,.88])instance(lie,goldM,X,y,z,W,.022,.022)
  for(let i=0;i<=n;i++){const x=X-W/2+W*i/n;instance(bar,goldM,x,.48,z,.036,.98,.036);instance(bar,goldM,x,.01,z,.085,.05,.085);instance(bar,goldM,x,.955,z,.055,.03,.055);instance(smooth,goldM,x,1.02,z,.05,.055,.05)}}
 // The name board, at the client's request: a slab of pale marble in a brass frame on the wall above the mandir, below the two small windows of the first floor. It hung in the middle of the pink wall until the mandir took that place, and then on the wall to its left, 4.4 m wide; the space under the windows is lower, so it is 3.5 m wide here.
 {
  const w=3.5,h=1.08,x=-8.835,y=4.86,z=9.2,face=new T.MeshStandardMaterial({roughness:.5,map:texture(2200,680,c=>{
   c.fillStyle='#efe7d8';c.fillRect(0,0,2200,680);let q=9;const r=()=>(q=q*16807%2147483647)/2147483647
   for(let i=0;i<2200;i++){c.fillStyle=`rgba(${r()<.5?'150,125,95':'255,252,244'},${.03+.06*r()})`;const l=2+r()*22;c.beginPath();c.ellipse(r()*2200,r()*680,l,l*(.2+.5*r()),r()*3,0,7);c.fill()}
   c.strokeStyle='#5c0d14';c.lineWidth=16;c.strokeRect(38,38,2124,604);c.strokeStyle='#8a5a22';c.lineWidth=4;c.strokeRect(62,62,2076,556)
   c.textAlign='center';c.textBaseline='alphabetic';c.font='bold 390px "Kohinoor Devanagari","Devanagari Sangam MN","Noto Sans Devanagari","Nirmala UI",Mangal,sans-serif'
   const t='पालीताना तलेटी',m=c.measureText(t),b=340+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;c.fillStyle='#fffaf0';c.fillText(t,1105,b+5,1930);c.fillStyle='#5c0d14';c.fillText(t,1100,b,1930)
  })});face.userData.sign='Palitana Taleti';face.userData.skin='paint';blooms.push(face)
  box(x,y,z+.03,w+.20,h+.20,.12,stoneM);box(x,y,z+.075,w+.10,h+.10,.07,goldM);box(x,y,z+.09,w,h,.06,stoneM);instance(panel,face,x,y,z+.123,w,h,1)
  for(const s of [-1,1])for(const t of [-1,1])instance(smooth,goldM,x+s*(w/2+.05),y+t*(h/2+.05),z+.11,.05,.05,.03)
 }
 stop(X,Z+RAIL/2+.03,W+.18,RAIL+.12)
}
