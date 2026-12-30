// ---- Three marble shrines let into the walls of the stair inside the ship, after the client's picture of a marble Jain mandir: where one turns round, at the foot of the last flight, and at the top of the flight between them.
// The client then asked for a reference design to be made first and for the recesses to be 4 ft deep. The pictures of that design (reference/stair-shrine/, git-ignored) give the carving: shrine_back, shrine_arch, shrine_dreams, shrine_signs and shrine_jali in assets/finishes.
// A white Parshvanath with a hood of serpents sits above under a lotus tree and two cusped arches with the fourteen dreams round them. Below sit Padmavati, the guru and Saraswati on lotus seats, each under an arch, over a band with the eight auspicious signs.
// The client chose the murtis of this project for it. The places and sizes are BOWSTAIR.niches (carve.mjs), shared with the hull and the walls of the stair, which leave the openings.
// One shrine is drawn in its own metres: u along the wall, y up from the foot of the opening, v out of the wall. Its light is painted on, as on the murtis, so it takes no place in the light atlas.
{
 // The outlines of the arches in pixels of their pictures, the right half from the tip along the outside and back along the inside.
 const ARCH=[[627,3],[690,75],[760,97],[850,120],[912,217],[990,230],[1060,290],[1105,370],[1124,440],[1115,498],[1165,540],[1192,610],[1195,690],[1175,775],[1130,860],[1160,845],[1187,870],[1180,915],[1125,945],[1155,930],[1176,955],[1165,985],[1130,1010],[1190,1015],[1237,1080],[1232,1145],[1185,1192],[1120,1204],[1055,1175],[1000,1115],[965,1030],[952,940],[975,860],[1025,770],[1048,690],[1035,610],[1000,560],[948,538],[968,500],[960,430],[920,370],[865,335],[801,332],[812,290],[772,256],[700,222],[627,180]]
 const LARGE=[[719,4],[745,50],[800,75],[870,100],[925,163],[1000,180],[1065,235],[1098,312],[1155,350],[1197,420],[1211,490],[1197,540],[1220,600],[1226,680],[1210,750],[1195,803],[1232,815],[1244,850],[1228,880],[1195,890],[1140,880],[1100,835],[1086,760],[1100,690],[1115,625],[1100,575],[1053,547],[1085,500],[1080,440],[1045,385],[964,355],[977,310],[935,265],[850,246],[850,205],[800,168],[719,145]]
 const SMALL=[[719,508],[745,545],[800,558],[836,618],[885,645],[907,692],[950,722],[964,765],[955,805],[975,860],[992,920],[976,985],[1000,1010],[1007,1050],[985,1080],[950,1085],[918,1062],[910,1010],[932,950],[953,880],[938,830],[900,808],[925,770],[912,730],[870,713],[872,675],[845,648],[804,641],[800,605],[760,582],[719,558]]
 const HW=.58,TALL=1.62,SHELF=.70,STEP=-.50,PX=2*HW/1439,IVORY=0xf3ebdf,GILT=0xd9a441,WARM=new T.Color(1.04,.985,.90),tint=new T.Color()
 const pictured={};for(const [k,m] of Object.entries({back:photo('shrine_back'),arch:photo('shrine_arch'),dreams:photo('shrine_dreams'),signs:photo('shrine_signs'),jali:photo('shrine_jali')}))pictured[k]=new T.MeshBasicMaterial({map:m,vertexColors:true,side:T.DoubleSide,toneMapped:false,fog:false})
 // The lamp is hidden behind the lintel and shines on the back: brightest high up in the middle, a little darker in the corners and at the foot.
 const glow=(u,y,v,D)=>{const a=Math.hypot(u*1.1,(y-1.45)*.75),deep=Math.min(1,Math.max(0,-v/D));return .84+.24*Math.exp(-a*a*2.4)+.02*(1-deep)}
 // Pieces of the arches: straight between the points of the cusps, smooth elsewhere.
 const smoothed=half=>{const out=[],n=half.length,sharp=i=>{if(!i||i===n-1)return true;const [a,b,c]=[half[i-1],half[i],half[i+1]],p=Math.atan2(b[1]-a[1],b[0]-a[0]),q=Math.atan2(c[1]-b[1],c[0]-b[0]);return Math.cos(p-q)<.45};let i=0;while(i<n-1){let j=i+1;while(!sharp(j))j++;const l=half.slice(i,j+1).map(([x,y])=>new T.Vector3(x,y,0));out.push(...(l.length<3?[l[0]]:new T.CatmullRomCurve3(l,false,'centripetal').getPoints(l.length*3).slice(0,-1)));i=j}out.push(new T.Vector3(...half.at(-1),0));return out.map(p=>[p.x,p.y])}
 const shapes=Object.fromEntries(Object.entries({ARCH,LARGE,SMALL}).map(([k,h])=>{const l=smoothed(h),mid=h[0][0];return [k,[...l,...l.slice(1,-1).reverse().map(([x,y])=>[2*mid-x,y])]]}))
 const make=D=>{
  const pos=[],col=[],parts=[]
  const paint=(g,color,x=0,y=0,z=0,k=1)=>{
   const q=(g.index?g.toNonIndexed():g).clone();q.computeVertexNormals();const p=q.attributes.position,n=q.attributes.normal;tint.set(color)
   for(let i=0;i<p.count;i++){const X=p.getX(i)+x,Y=p.getY(i)+y,Z=p.getZ(i)+z,l=k*Math.max(.42,.62+.26*n.getY(i)+.27*n.getZ(i))*1.12*glow(X,Y,Z,D);pos.push(X,Y,Z);col.push(tint.r*l,tint.g*l*.985,tint.b*l*.95)}}
  const slab=(u0,u1,y0,y1,v0,v1,color=IVORY,k=1)=>paint(new T.BoxGeometry(u1-u0,y1-y0,v1-v0,Math.max(1,Math.round((u1-u0)/.15)),Math.max(1,Math.round((y1-y0)/.2)),Math.max(1,Math.round((v1-v0)/.2))),color,(u0+u1)/2,(y0+y1)/2,(v0+v1)/2,k)
  // A part of a picture (a..b across, c..d up, 0 to 1) on a w x h plane.
  const sheet=(m,u,y,v,w,h,[a,b,c,d]=[0,1,0,1],turn=0,k=1)=>{const g=new T.PlaneGeometry(w,h,8,8);if(turn)g.rotateY(turn);g.translate(u,y,v);const t=g.attributes.uv,p=g.attributes.position,l=[];for(let i=0;i<t.count;i++){t.setXY(i,a+(b-a)*t.getX(i),c+(d-c)*t.getY(i));const e=k*glow(p.getX(i),p.getY(i),p.getZ(i),D);l.push(WARM.r*e,WARM.g*e,WARM.b*e)}g.setAttribute('color',new T.Float32BufferAttribute(l,3));parts.push(new T.Mesh(g,pictured[m]))}
  // An arch stands out from its wall by `out`: its face carries the picture, its edge is plain marble.
  const relief=(m,line,[W,H],s,u,top,v,out,sy=s)=>{
   const f=([x,y])=>new T.Vector2((x-W/2)*s,-y*sy),shape=new T.Shape(line.map(f)),g=new T.ShapeGeometry(shape),p=g.attributes.position,t=g.attributes.uv,l=[]
   for(let i=0;i<p.count;i++){t.setXY(i,p.getX(i)/s/W+.5,1+p.getY(i)/sy/H);const e=1.04*glow(p.getX(i)+u,p.getY(i)+top,v,D);l.push(WARM.r*e,WARM.g*e,WARM.b*e)}
   g.setAttribute('color',new T.Float32BufferAttribute(l,3));g.translate(u,top,v+out);parts.push(new T.Mesh(g,pictured[m]))
   const e=[],q=line.map(f),cw=T.ShapeUtils.isClockWise(q);q.forEach((a,i)=>{const b=q[(i+1)%q.length],[c,d]=cw?[b,a]:[a,b];e.push(c.x,c.y,0,d.x,d.y,0,d.x,d.y,out,c.x,c.y,0,d.x,d.y,out,c.x,c.y,out)});const w=new T.BufferGeometry();w.setAttribute('position',new T.Float32BufferAttribute(e,3));paint(w,IVORY,u,top,v,1.05)}
  const ringed=(r,t,u,y,v,flat=true)=>paint(flat?new T.TorusGeometry(r,t,8,44).rotateX(pi/2):new T.TorusGeometry(r,t,8,44),GILT,u,y,v,1.1)
  const beads=(l,r,c=0xfbf6ee)=>{for(const [x,y,z] of l)paint(new T.SphereGeometry(r,8,6),c,x,y,z)}
  // ---- The recess: the carved back, the sides with the same vines, the ceiling and the floor
  sheet('back',0,SHELF+1093*PX/2,-D,2*HW,1093*PX);slab(-HW,HW,SHELF+1093*PX-.004,TALL,-D,-D+.03)
  {const w=190*PX,n=Math.max(1,Math.round((D-.07)/w)),e=(D-.07)/n
   for(const s of [-1,1]){const x=s*(HW-.006);sheet('arch',x,TALL/2,-D/2,D,TALL,[.32,.68,.12,.62],-s*pi/2,.93);for(let i=0;i<n;i++)sheet('back',x-s*.004,SHELF+1093*PX/2,-.05-e*(i+.5),e,1093*PX,i%2?[.012,.144,.012,1]:[.144,.012,.012,1],-s*pi/2,.96)
    for(const y of [SHELF-.004,TALL-.040])slab(Math.min(x,x-s*.010),Math.max(x,x-s*.010),y-.005,y+.005,-D,-.04,GILT)}}
  slab(-HW,HW,TALL-.007,TALL+.02,-D,0,0xfff0d2,1.75);slab(-HW,HW,TALL-.05,TALL,-.05,-.012,IVORY);slab(-HW+.03,HW-.03,TALL-.012,TALL-.006,-.10,-.055,0xffe2a0,2.2)
  // ---- The front band with the eight signs, the floor of the lower row, and the shelf with its nosing
  slab(-HW,HW,0,.20,STEP,-.014);slab(-HW,HW,0,.024,-.02,.014);slab(-HW,HW,.024,.034,-.02,.004);slab(-HW,HW,.186,.196,-.02,.004);slab(-HW,HW,.196,.218,STEP,.014);slab(-HW,HW,.2165,.2195,.004,.0155,GILT)
  sheet('signs',0,.110,-.0125,2*HW-.012,.150,[0,1,.02,.98],0,1.02)
  slab(-HW,HW,.21,SHELF-.03,-D,STEP-.004);slab(-HW,HW,SHELF-.03,SHELF-.012,-D,STEP+.014);slab(-HW,HW,SHELF-.012,SHELF,-D,STEP+.026);slab(-HW,HW,SHELF-.0135,SHELF-.0095,STEP+.02,STEP+.0275,GILT)
  // ---- The upper arches, the fourteen dreams with the sun and the moon, and the pedestal
  relief('back',shapes.LARGE,[1439,1093],PX,0,SHELF+1093*PX,-D+.003,.040);relief('back',shapes.SMALL,[1439,1093],PX,0,SHELF+1093*PX,-D+.003,.030)
  {const at=[[.492,.86],[.492,.975],[.490,1.09],[.484,1.205],[.424,1.312],[.322,1.402],[.205,1.488]],list=[...at.map(([u,y])=>[-u,y]),...at.slice().reverse()].map((p,i)=>[...p,.050,i]);list.push([-.503,1.505,.064,14],[.503,1.505,.064,15])
   for(const [u,y,R,i] of list){
    const g=new T.CircleGeometry(R,40),t=g.attributes.uv,p=g.attributes.position,l=[],cx=(158.5+310.6*(i%4))/1254,cy=1-(164+308.4*(i>>2))/1254,r=139.5/1254,e=1.04*glow(u,y,-D,D);for(let j=0;j<t.count;j++){t.setXY(j,cx+p.getX(j)/R*r,cy+p.getY(j)/R*r);l.push(e,e*.985,e*.95)}
    g.setAttribute('color',new T.Float32BufferAttribute(l,3));g.translate(u,y,-D+.0225);parts.push(new T.Mesh(g,pictured.dreams));paint(new T.CylinderGeometry(R*1.01,R*1.05,.020,40,1,true).rotateX(pi/2),IVORY,u,y,-D+.012);ringed(R*.985,.0042,u,y,-D+.0225,false)}}
  const P=-D+.21,leaf=(w,h,out)=>{const l=[],N=8,at=(i,s)=>{const t=i/N,b=w*Math.pow(Math.sin(pi*Math.min(1,.16+.84*t)),.8);return [s*b,h*t,out*Math.sin(t*pi*.55)-(s?.32*b:0)]};for(let i=0;i<N;i++)for(const s of [-1,1]){const A=at(i,0),B=at(i+1,0),C=at(i,s),E=at(i+1,s);s>0?l.push(...A,...C,...E,...A,...E,...B):l.push(...A,...E,...C,...A,...B,...E)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(l,3));return g}
  slab(-.215,.215,SHELF,SHELF+.012,P-.13,P+.135);slab(-.205,.205,SHELF+.012,SHELF+.044,P-.13,P+.125);slab(-.215,.215,SHELF+.044,SHELF+.054,P-.13,P+.135);slab(-.215,.215,SHELF+.0525,SHELF+.0555,P+.13,P+.1365,GILT)
  for(let i=-6;i<=6;i++){for(let j=0;j<6;j++)paint(new T.SphereGeometry(1,6,5).scale(.0042,.0062,.003).translate(0,.0075,0).rotateZ(j*pi/3),0xfbf6ee,i*.0315,SHELF+.028,P+.126);paint(new T.SphereGeometry(.0034,6,5),GILT,i*.0315,SHELF+.028,P+.1275)}
  slab(-.165,.165,SHELF+.054,SHELF+.096,P-.11,P+.085);slab(-.172,.172,SHELF+.092,SHELF+.100,P-.11,P+.10);slab(-.172,.172,SHELF+.0985,SHELF+.1015,P+.095,P+.1015,GILT)
  for(let i=-7;i<=7;i++){paint(leaf(.0125,.036,.013),GILT,i*.0222,SHELF+.0545,P+.0855);paint(leaf(.0105,.032,.013),0xfaf4ea,i*.0222,SHELF+.055,P+.088)}
  // ---- The lotus tree over Parshvanath: a stem, a broad crown and a small one, each of three rows of green and white petals with gilt tips
  {const v=-D+.135,y0=1.125
   paint(new T.CylinderGeometry(.020,.026,.018,20),GILT,0,y0+.009,v)
   for(const [y,h,r0,r1] of [[y0+.018,.075,.016,.062],[y0+.150,.055,.011,.038]])for(let i=0;i<14;i++){const a=i*2*pi/14,l=new T.QuadraticBezierCurve3(new T.Vector3(r0*Math.sin(a),0,r0*Math.cos(a)),new T.Vector3(r0*1.1*Math.sin(a),h*.65,r0*1.1*Math.cos(a)),new T.Vector3(r1*Math.sin(a),h,r1*Math.cos(a)));paint(new T.TubeGeometry(l,8,r0*.24,5),i%2?GILT:0xf1dfb4,0,y,v)}
   for(const [y,R,h,n] of [[y0+.082,.112,.078,18],[y0+.196,.070,.056,14]]){
    paint(new T.LatheGeometry([[0,.004],[R*.93,0],[R*.96,.004],[R*.80,h*.52],[R*.42,h*.90],[0,h]].map(q=>new T.Vector2(...q)),36),0xe4dcae,0,y,v)
    for(let j=0;j<4;j++)for(let i=0;i<n;i++){const a=(i+j%2*.5)*2*pi/n,q=[.44,.66,.84,.95][j],yy=h*[.95,.76,.50,.24][j],tilt=[2.0,2.25,2.5,2.72][j],w=R*[.10,.135,.155,.165][j],l=h*[.40,.46,.48,.44][j]
     for(const [c,k,o] of [[GILT,1.14,0],[[0xf5f1de,0xb9cf74,0x5f9a35,0x86b448][j],1,.0022]])paint(leaf(w*k,l*k,.010).translate(0,0,-o).rotateX(tilt).rotateY(a).translate(R*q*.93*Math.sin(a),yy,R*q*.93*Math.cos(a)),c,0,y,v)}
    ringed(R*.93,.0028,0,y+.001,v)}
   paint(new T.LatheGeometry([[0,0],[.020,.002],[.012,.012],[.017,.022],[.010,.034],[.004,.048],[0,.062]].map(q=>new T.Vector2(...q)),16),GILT,0,y0+.248,v)}
  // ---- The lower row: three carved arches on the wall under the shelf, and a lotus bowl before each
  for(const u of [-.3865,0,.3865]){
   const v=-.315,R=.176,y=.218,w=.386;sheet('arch',u,.487,STEP,w,.398,[0,1,0,1],0,.97);relief('arch',shapes.ARCH,[1254,1254],w/1254,u,.686,STEP+.002,.034,.398/1254)
   paint(new T.LatheGeometry([[0,0],[.108,0],[.112,.008],[.104,.012],[.135,.034],[.160,.062],[R-.002,.084],[R+.003,.090],[R+.003,.102],[R-.004,.106],[0,.106]].map(q=>new T.Vector2(...q)),48),IVORY,u,y,v,1.03)
   for(const [n,a0,k,y1,r] of [[15,.5,.96,.012,.121],[15,0,1,.010,.126]])for(let i=0;i<n;i++){const a=(i+a0)*2*pi/n;for(const [c,g,o] of [[GILT,1.10,0],[0xfbf5ec,1,.0026]])paint(leaf(.0265*g*k,.078*k*(g>1?1.05:1),.056).translate(0,0,o).rotateY(a).translate(r*Math.sin(a),y1,r*Math.cos(a)),c,u,y,v)}
   ringed(R+.0025,.0028,u,y+.103,v)
   paint(new T.CylinderGeometry(.112,.120,.012,40),0xf8f1e6,u,y+.111,v-.03);ringed(.114,.002,u,y+.117,v-.03)
  }
  // ---- Two small lamps between the lotus seats
  for(const s of [-1,1]){paint(new T.LatheGeometry([[0,0],[.018,0],[.007,.012],[.010,.022],[.027,.036],[.024,.036],[0,.026]].map(q=>new T.Vector2(...q)),18),GILT,s*.193,.218,-.085,1.1);paint(new T.SphereGeometry(1,8,8).scale(.0055,.017,.0055),0xffd27a,s*.193,.270,-.085,1.7)}
  // ---- The frame on the wall in three steps with a gilt line, and the two pierced doors of the picture, which stand open against it
  for(const s of [-1,1])for(const [a,b,v] of [[0,.018,.030],[.018,.044,.040],[.044,.065,.028]]){const p=[s*(HW+a),s*(HW+b)].sort((x,y)=>x-y);slab(...p,-.05,TALL+.065,-.02,v)}
  for(const [a,b,v] of [[0,.018,.030],[.018,.044,.040],[.044,.065,.028]])slab(-HW-b,HW+b,TALL+a,TALL+b,-.02,v)
  slab(-HW-.085,HW+.085,TALL+.065,TALL+.078,-.02,.050);slab(-HW-.095,HW+.095,TALL+.078,TALL+.09,-.02,.058);slab(-HW-.085,HW+.085,-.075,-.055,-.02,.058);slab(-HW-.075,HW+.075,-.055,-.03,-.02,.048);slab(-HW,HW,-.03,0,-.02,.034)
  for(const s of [-1,1])slab(s*(HW+.009)-.003,s*(HW+.009)+.003,0,TALL+.012,.029,.0335,GILT,1.1);for(const y of [-.006,TALL+.009])slab(-HW-.012,HW+.012,y-.003,y+.003,.029,y<0?.0375:.0335,GILT,1.1)
  beads([-1,1].flatMap(s=>Array.from({length:62},(_,i)=>[s*(HW+.031),.012+i*.0262,.040])),.0068);beads(Array.from({length:45},(_,i)=>[(i-22)*.0262,TALL+.031,.040]),.0068)
  for(const s of [-1,1]){const w=.20,u=s*(HW+.075+w/2),i=.013;for(const [a,b,c,d] of [[u-w/2,u-w/2+i,0,TALL],[u+w/2-i,u+w/2,0,TALL],[u-w/2+i,u+w/2-i,0,i],[u-w/2+i,u+w/2-i,TALL-i,TALL]])slab(a,b,c,d,0,.030)
   const x0=s<0?.02:.60,cut=(TALL-2*i)/3;for(let j=0;j<3;j++)sheet('jali',u,i+cut*(j+.5),.021,w-2*i,cut,j%2?[x0,x0+.36,.985,.015]:[x0,x0+.36,.015,.985],0,.98)
   for(const y of [.22,TALL-.22])paint(new T.CylinderGeometry(.0065,.0065,.075,12),0xc4b48e,s*(HW+.070),y,.040)}
  {const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));const o=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false,fog:false}));parts.push(o)}
  // The flat pieces that share a picture become one mesh each.
  const all=new Map();for(const o of parts){const l=all.get(o.material)??[];l.push(o.geometry.index?o.geometry.toNonIndexed():o.geometry);all.set(o.material,l)}
  return [...all].map(([m,l])=>{const g=new T.BufferGeometry();for(const [k,n] of [['position',3],['color',3],...(m.map?[['uv',2]]:[])]){const a=new Float32Array(l.reduce((t,q)=>t+q.attributes[k].array.length,0));let i=0;for(const q of l){a.set(q.attributes[k].array,i);i+=q.attributes[k].array.length}g.setAttribute(k,new T.BufferAttribute(a,n))}return new T.Mesh(g,m)})
 }
 // ---- The murtis, drawn once and shared by all three. Parshvanath stands on the pedestal, so its distance follows the depth.
 const before=new Set(scene.children),idols=[]
 for(const [l,n,tall,foot,u,y,v] of [[PARSHVA,'parshva',.36,827,0,SHELF+.100,.205],[PADMAVATI,'padmavati',.300,1502,-.3865,.334,-.355],[GURU,'guru',.292,1434,0,.334,-.355],[SARASWATI,'saraswati',.300,2296,.3865,.334,-.355]]){
  murtiFrom(l,n,foot/tall,u,y,v,0,.62);for(const o of scene.children)if(!before.has(o)){before.add(o);idols.push([o,n])}}
 for(const [o] of idols)scene.remove(o)
 const made=new Map()
 for(const {x,y,z,a,k,deep} of BOWSTAIR.niches){
  const D=deep/k,M=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a),new T.Vector3(k,k,k)),co=Math.cos(a),si=Math.sin(a)
  const add=(o,m,tag,v=0)=>{const q=new T.Mesh(o.geometry,m);o.updateMatrix();M.clone().multiply(new T.Matrix4().makeTranslation(0,0,v)).multiply(o.matrix).decompose(q.position,q.quaternion,q.scale);q.castShadow=q.receiveShadow=false;Object.assign(q.userData,tag);scene.add(q)}
  const key=D.toFixed(4);if(!made.has(key))made.set(key,make(D));for(const o of made.get(key))add(o,o.material,{stairShrine:true})
  for(const [o,n] of idols)add(o,polished(o.material.clone(),x+.7*k*si,y+1.5*k,z+.7*k*co),{stairMurti:n},n==='parshva'?-D:0)
  lanterns.push([x+.55*si,y+1.25*k,z+.55*co,16,1,.93,.85])
 }
}
