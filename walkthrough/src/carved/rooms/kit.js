// ---- Furnished rooms. kit.js holds the parts every room is made of; the other files in rooms/ furnish one room of each kind on the plan.
// Furniture takes no place in the light atlas (as in festival.js), so a room can change without a new bake.
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const borrowed={},roomList=[],shellList=[],roomMaterials=[],roomStuff=new Map(),roomsToLight=[]
// A material lit like the inside of a room. `grain` is the finish that light.js draws: 'wood', 'weave' (cloth), 'pile' (rugs), 'leaf' or nothing. `metal` 0 to 1. `glow` is a light source.
// `bump` raises the light parts of a picture by that many metres (food). `plank` is the width of the boards of a wooden floor; on a plain finish it marks a moulded seat. `art` names a painting that light.js puts in place of a drawn one.
function stuff(color,o={}){
 const key=JSON.stringify([color,o.rough,o.metal,o.grain,o.glow,o.two,o.plank,o.print,o.carve,o.tile])
 if(!o.map&&roomStuff.has(key))return roomStuff.get(key)
 const m=o.glow?new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(o.glow)}):new T.MeshStandardMaterial({color,map:o.map??null,side:o.two?T.DoubleSide:T.FrontSide})
 if(!o.glow){m.userData.room={rough:o.rough??.6,metal:o.metal??0,grain:o.grain??'',bump:o.bump??0,plank:o.plank??0,art:o.art??o.print,tile:o.tile,carve:o.carve,shift:o.shift??[0,0],shell:o.trim};if(o.trim)m.userData.joinery=true;roomMaterials.push(m)}
 if(!o.map)roomStuff.set(key,m)
 return m
}
// `print` names a picture that repeats over the piece, one repeat being `tile` [along, across] in metres: block prints, inlay, cane. `carve` does the same with a carving of assets/relief.
// `trim` marks cladding, so that the tests measure the wall behind it, as they do with other joinery.
// Shared palette, so all rooms belong to one building.
const M={
 teak:stuff(0x80583a,{grain:'wood',rough:.36}),walnut:stuff(0x4e3422,{grain:'wood',rough:.36}),pale:stuff(0xc79a66,{grain:'wood',rough:.5}),table:stuff(0x68452c,{grain:'wood',rough:.36}),
 white:stuff(0xf2eee4,{rough:.5}),cream:stuff(0xe9dcc0),gold:stuff(0xc79a4a,{grain:'weave',rough:.8}),laminate:stuff(0xeeeae0,{rough:.35}),black:stuff(0x1d1d1f,{rough:.4}),grey:stuff(0x8b8d8e),dark:stuff(0x3b3f43),
 steel:stuff(0xc9ccce,{metal:.95,rough:.24}),chrome:stuff(0xe2e5e8,{metal:.95,rough:.12}),brassy:stuff(0xd2a24c,{metal:.92,rough:.24}),copper:stuff(0xc47a4c,{metal:.92,rough:.26}),iron:stuff(0x33363a,{metal:.4,rough:.5}),bronze:stuff(0xa67c38,{metal:.9,rough:.34}),
 ceramic:stuff(0xf7f7f4,{rough:.14}),tile:stuff(0xf0ede4,{rough:.2}),mirror:stuff(0xe4eef0,{metal:1,rough:.04}),water:stuff(0x5fa9b8,{rough:.05}),
 drape:stuff(0xf6e6c8,{grain:'weave',rough:.96}),cotton:stuff(0xf4f0e6,{grain:'weave',rough:.95}),saffron:stuff(0xe08a1e,{grain:'weave',rough:.95}),maroon:stuff(0x6f2732,{grain:'weave',rough:.95}),wine:stuff(0x7a2320,{grain:'weave',rough:.95}),sage:stuff(0xffffff,{grain:'weave',rough:.95,print:'print_maroon',tile:[.36,.36]}),blue:stuff(0xffffff,{grain:'weave',rough:.95,print:'print_indigo',tile:[.40,.40]}),sky:stuff(0xebe3d3,{grain:'weave',rough:.95}),rose:stuff(0x94414a,{grain:'weave',rough:.95}),wool:stuff(0xe6dcc6,{grain:'weave',rough:1}),jute:stuff(0xb8935c,{grain:'weave',rough:1}),
 red:stuff(0xc0392b),yellow:stuff(0xf0b429),green:stuff(0x3f8f4f),leaf:stuff(0x3f7433,{grain:'leaf',rough:.38}),frond:stuff(0x47762f,{grain:'leaf',rough:.36,two:true}),blade:stuff(0x5b8a3a,{grain:'leaf',rough:.34,two:true}),stalk:stuff(0x6d5a38,{rough:.8}),soil:stuff(0x4a3324),clayPot:stuff(0xb5623c,{rough:.85}),paper:stuff(0xf6f1e1,{rough:.9}),plastic:stuff(0x8a2f39,{rough:.34,plank:1}),shellBlue:stuff(0x2a3c63,{rough:.36}),
 // The building's own stone, and the pieces made for its rooms (tools/interiors.py).
 marble:stuff(0xf3e9e0,{grain:'marble',rough:.34,trim:true}),pink:stuff(0xa87665,{grain:'pink',rough:.66,trim:true}),maroonS:stuff(0x7a2430,{grain:'pink',rough:.5,trim:true}),indigoS:stuff(0x27407e,{grain:'pink',rough:.5,trim:true}),lime:stuff(0xe6ccb6,{rough:.95,trim:true}),plaster:stuff(0xf5dcc4,{rough:.96,trim:true}),gilt:stuff(0xd2a24c,{metal:.92,rough:.3,trim:true}),
 vine:stuff(0xd3a67e,{rough:.6,carve:'vela',tile:[1.04,.26],trim:true}),carvedM:stuff(0xf1e9dc,{rough:.42,carve:'jala',tile:[.6,.6]}),carvedP:stuff(0xc78c6d,{rough:.66,carve:'vela',tile:[.6,.15]}),
 inlay:stuff(0xffffff,{rough:.3,print:'inlay_diamond',tile:[.075,.075],trim:true}),inlayF:stuff(0xe9e2d6,{rough:.26,print:'inlay_diamond',tile:[.16,.16],trim:true}),ceilingRose:stuff(0xffffff,{rough:.8,print:'ceiling_rose',tile:[.70,.70],trim:true}),frieze:stuff(0xffffff,{rough:.5,print:'border_inlay',tile:[.20,.137],trim:true}),
 printM:stuff(0xffffff,{grain:'weave',rough:.95,print:'print_maroon',tile:[.36,.36]}),printI:stuff(0xffffff,{grain:'weave',rough:.95,print:'print_indigo',tile:[.40,.40]}),cane:stuff(0xffffff,{rough:.6,print:'cane_weave',tile:[.22,.22]}),deep:stuff(0x5a1c27,{grain:'weave',rough:.95}),indigo:stuff(0x33405a,{grain:'weave',rough:.95}),
 opal:stuff(0xffd49a,{glow:2.1}),cove:stuff(0xffc070,{glow:2.6}),rib:stuff(0xa78370,{grain:'pink',rough:.7,trim:true}),
 lamp:stuff(0xfffaf0,{glow:8}),screen:stuff(0x9cc4dc,{glow:.55})
}
// Shapes of unit size with the base at y = 0, so a height is always the height of the underside.
const unit=(()=>{
 const up=g=>{g.translate(0,.5,0);return g},cone=(a,b,n=20)=>up(new T.CylinderGeometry(a,b,1,n))
 const ball=new T.SphereGeometry(.5,20,14),dome=new T.SphereGeometry(.5,20,10,0,pi*2,0,pi/2);dome.scale(1,2,1)
 return {cube:up(new T.BoxGeometry()),rod:cone(.5,.5,28),thin:cone(.5,.5,8),taper:cone(.36,.5),flare:cone(.5,.34),ball:up(ball),dome,face:up(new T.PlaneGeometry()),flat:new T.PlaneGeometry().rotateX(-pi/2),disc:new T.CircleGeometry(.5,32).rotateX(-pi/2)}
})()
const softShapes=new Map()
// A soft block (mattress, cushion, seat) with corners of radius r.
function softShape(w,h,d,r){const k=[w,h,d,r].map(v=>Math.round(v*100)).join();if(!softShapes.has(k)){if(r>=.03&&h>=.05&&w>.15&&d>.12)softShapes.set(k,cushion(w,d,h,{c:Math.min(r*1.3,w/2.2,d/2.2),low:.42,crown:.10}));else{const g=new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.01,h/2.01,d/2.01));g.translate(0,h/2,0);softShapes.set(k,g)}}return softShapes.get(k)}
// ---- Shaped parts: bent and tapered limbs, boards with a rounded edge, cushions and leaves. Each shape is made once, brought to unit size (so that the grain and the
// polish of light.js know its real size from the instance) and used by every piece that needs it. Phones get fewer points.
const FINE=typeof LOW==='undefined'||!LOW,shapes=new Map()
const mixed=list=>{const p=[],n=[],x=[];for(const g of list){const b=p.length/3;for(const v of g.attributes.position.array)p.push(v);for(const v of g.attributes.normal.array)n.push(v);if(g.index)for(const i of g.index.array)x.push(b+i);else for(let i=0;i<g.attributes.position.count;i++)x.push(b+i)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(x);return g}
function kept(key,make){if(!shapes.has(key)){
 const made=make(),g=mixed(Array.isArray(made)?made:[made]);g.computeBoundingBox();const b=g.boundingBox,size=b.getSize(new T.Vector3()).max(new T.Vector3(1e-4,1e-4,1e-4)),at=[(b.min.x+b.max.x)/2,b.min.y,(b.min.z+b.max.z)/2]
 g.translate(-at[0],-at[1],-at[2]);g.applyMatrix4(new T.Matrix4().makeScale(1/size.x,1/size.y,1/size.z));g.boundingBox=null;g.computeBoundingBox();g.computeBoundingSphere();g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));shapes.set(key,{g,at,size:size.toArray()})}
 return shapes.get(key)}
// A skin over rows of points. Every row runs the same way round (from x towards z) and the rows go up.
function skin(rows,closed=true){const n=rows[0].length,p=rows.flat(2),x=[];for(let i=0;i<rows.length-1;i++)for(let j=0;j<n-(closed?0:1);j++){const k=(j+1)%n,A=i*n+j,B=i*n+k,C=A+n,D=B+n;x.push(A,D,B,A,C,D)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(x);g.computeVertexNormals();return g}
// The outline of a rectangle with round corners (radius c), drawn in by i. m cuts the straight sides into pieces, for boards that are bent.
const rect=(w,d,c=.02,m=1)=>i=>{const a=w/2-i,b=d/2-i,r=Math.max(.0005,Math.min(c-i*.6,a,b)),K=FINE?4:2,q=[];for(let k=0;k<4;k++)for(let j=0;j<=K;j++){const t=(k+j/K)*pi/2;q.push([(k%3?-1:1)*(a-r)+r*Math.cos(t),(k<2?1:-1)*(b-r)+r*Math.sin(t)])}
 return m<2?q:q.flatMap((u,j)=>(j+1)%(K+1)?[u]:Array.from({length:m},(_,e)=>{const v=q[(j+1)%q.length];return [u[0]+(v[0]-u[0])*e/m,u[1]+(v[1]-u[1])*e/m]}))}
const ovalLine=(w,d,e=2,n=FINE?28:14)=>i=>Array.from({length:n},(_,j)=>{const t=j*2*pi/n,f=v=>Math.sign(v)*Math.pow(Math.abs(v),2/e);return [(w/2-i)*f(Math.cos(t)),(d/2-i)*f(Math.sin(t))]})
// A body from an outline and rows [drawn in by, height, share of the outline]. warp moves every point at the end.
const body=(line,rows,warp=q=>q)=>skin(rows.map(([i,y,s=1])=>line(i).map(([x,z])=>warp([x*s,y,z*s]))))
const lid=(r,t,k=[])=>[[0,0,.001],[r,0],[r*.3,r*.3],[0,r],[0,t-r],[r*.3,t-r*.3],[r,t],[r*1.6,t],...k.map(s=>[r*1.6,t,s]),[0,t,.001]]
const board=(w,d,t,{c=.012,r=.006,m=1,warp,k}={})=>body(rect(w,d,c,m),lid(Math.min(r,t*.45),t,k??(warp?[.75,.5,.25]:[])),warp)
// A table top: a rounded lip over a small hollow.
const lipped=(w,d,t)=>body(rect(w,d,.018),[[.02,0,.001],[.02,0],[.018,t*.28],[.009,t*.34],[.002,t*.44],[0,t*.62],[.002,t*.84],[.008,t],[.016,t],[0,t,.001]])
// A cushion: full in the middle, thin at the seam. low is how much of its height lies under the seam.
const cushion=(w,d,t,{c=.05,low=.5,crown=.25,warp=q=>q,pinch=0}={})=>{const S=FINE?[1,.985,.94,.86,.72,.5,.25,.001]:[1,.95,.8,.45,.001],f=s=>Math.pow(1-Math.pow(s,7),.42)*(1-crown*s*s),L=pinch?i=>rect(w,d,c,4)(i).map(([x,z])=>[x*(1-pinch*(1-(2*z/d)**2)),z*(1-pinch*(1-(2*x/w)**2))]):rect(w,d,c,2)
 return body(L,[...[...S].reverse().map(s=>[0,t*low*(1-f(s)),s]),...S.map(s=>[0,t*(low+(1-low)*f(s)),s])],warp)}
// A limb along a line of points, with a section [width, depth] at each: legs, rails, arms. The width lies along `side`. round: true for a turned or drawn one.
function limb(line,sect,{side=[1,0,0],round=false,n=(line.length>2?(FINE?4:2):1)*(line.length-1),c=.22}={}){
 const P=line.map(p=>new T.Vector3(...p)),curve=P.length>2?new T.CatmullRomCurve3(P):new T.LineCurve3(...P),S0=new T.Vector3(...side),S=new T.Vector3(),B=new T.Vector3(),N=FINE?10:6
 const ring=round?Array.from({length:N},(_,j)=>[Math.cos(j*2*pi/N),Math.sin(j*2*pi/N)]):[[1,1-c],[1-c,1],[c-1,1],[-1,1-c],[-1,c-1],[c-1,-1],[1-c,-1],[1,c-1]],rows=[]
 for(let i=0;i<=n;i++){const t=i/n,p=P.length>2?curve.getPoint(t):curve.getPointAt(t),d=curve.getTangent(t),u=t*(sect.length-1),k=Math.min(sect.length-2,Math.floor(u)),f=u-k,[w,h]=sect.length<2?sect[0]:[0,1].map(e=>sect[k][e]+(sect[k+1][e]-sect[k][e])*f)
  S.copy(S0).addScaledVector(d,-S0.dot(d)).normalize();B.crossVectors(S,d);rows.push(ring.map(([a,b])=>[0,1,2].map(e=>p.getComponent(e)+a*w/2*S.getComponent(e)+b*h/2*B.getComponent(e))))}
 const mid=q=>{const m=[0,1,2].map(e=>q.reduce((v,o)=>v+o[e],0)/q.length);return q.map(()=>m)};return mixed([skin(rows),skin([mid(rows[0]),rows[0]]),skin([rows.at(-1),mid(rows.at(-1))])])}
const both=f=>[-1,1].flatMap(f)
// A bent sheet of even thickness from a profile [z,h] and a width at each point of it: moulded seats. dish is how far its middle lies back.
function shell(line,wide,thick,dish=.02){
 const C=new T.CatmullRomCurve3(line.map(([z,h])=>new T.Vector3(0,h,z))),n=FINE?18:9,m=FINE?8:4,at=(k,off)=>Array.from({length:n+1},(_,i)=>{const t=i/n,p=C.getPoint(t),d=C.getTangent(t),nz=-d.y,ny=d.z,u=t*(wide.length-1),e=Math.min(wide.length-2,Math.floor(u)),w=wide[e]+(wide[e+1]-wide[e])*(u-e),x=k*2/m-1,b=off-dish*(1-x*x);return [x*w/2,p.y-ny*b,p.z-nz*b]})
 const rows=off=>Array.from({length:m+1},(_,k)=>at(k,off)),A=rows(0),B=rows(thick),edge=(a,b,...d)=>facing(skin([a,b],false),...d)
 return mixed([facing(skin(A,false),0,1,1),facing(skin(B,false),0,-1,-1),edge(A[m],B[m],1,0,0),edge(A[0],B[0],-1,0,0),edge(A.map(q=>q[0]),B.map(q=>q[0]),0,-1,1),edge(A.map(q=>q[n]),B.map(q=>q[n]),0,1,0)])}
const spun=p=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),FINE?18:9)
// A blade of a leaf from the stalk (0,0,0) up along y, bent over by `bend` and folded a little along its rib.
function blade(l,w,{bend=.3,fold=.18,peak=.45,n=FINE?6:3,twist=0}={}){const row=i=>{const t=i/n,a=bend*t*1.4,y=l*(t-.18*bend*t*t),z=l*bend*t*t*.62,q=w/2*Math.pow(Math.sin(pi*Math.min(1,Math.pow(t*.97+.015,Math.log(.5)/Math.log(peak)))),.8),c=Math.cos(twist*t),s=Math.sin(twist*t);return [-1,0,1].map(k=>[k*q*c,y+fold*q*Math.abs(k)*Math.sin(a),z-fold*q*Math.abs(k)*Math.cos(a)*-1+k*q*s])}
 return skin(Array.from({length:n+1},(_,i)=>row(i)),false)}
// Turns a sheet so that its front looks along x,y,z.
const facing=(g,x,y,z)=>{const n=g.attributes.normal,i=g.index;let d=0;for(let k=0;k<n.count;k++)d+=n.getX(k)*x+n.getY(k)*y+n.getZ(k)*z;if(d<0){for(let k=0;k<i.count;k+=3){const a=i.getX(k);i.setX(k,i.getX(k+1));i.setX(k+1,a)}for(let k=0;k<n.count;k++)n.setXYZ(k,-n.getX(k),-n.getY(k),-n.getZ(k))}return g}
const moved=(g,x,y,z,a=0,b=0,c=0,s=1)=>g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(b,a,c,'YXZ')),new T.Vector3(s,s,s)))
// Light that a piece keeps from the floor under it: deepest in the middle, gone at the edge without a line.
const blotMaterial=new T.MeshBasicMaterial({map:texture(128,128,c=>{const g=c.getImageData(0,0,128,128);for(let i=0;i<128;i++)for(let j=0;j<128;j++){const f=t=>{const q=Math.min(1,Math.max(0,(1-Math.abs(t-63.5)/64)/.6));return q*q*(3-2*q)},a=f(i)*f(j);g.data.set([14,9,5,255*.30*a],(j*128+i)*4)}c.putImageData(g,0,0)}),transparent:true,depthWrite:false,toneMapped:false})
// The light a tube throws on the wall behind it.
const haloMaterial=new T.MeshBasicMaterial({map:texture(4,4,c=>c.fillRect(0,0,4,4)),transparent:true,depthWrite:false,blending:T.AdditiveBlending}) // light.js draws it.
// The border of glazed tiles along the top of a tiled wall. k: dots per metre.
const trimTiles=(c,W,H,k)=>{const b=.10*k;c.fillStyle='#f6f2e8';c.fillRect(0,0,W,b);c.fillStyle='#27407e';c.fillRect(0,b*.0,W,b*.14);c.fillRect(0,b*.86,W,b*.14);const q=.10*k;for(let i=0;i<W;i+=q){c.fillStyle='#27407e';c.beginPath();c.moveTo(i+q/2,b*.24);c.lineTo(i+q*.78,b/2);c.lineTo(i+q/2,b*.76);c.lineTo(i+q*.22,b/2);c.fill();c.fillStyle='#7a2430';c.beginPath();c.moveTo(i-q*.12,b/2);c.lineTo(i,b*.36);c.lineTo(i+q*.12,b/2);c.lineTo(i,b*.64);c.fill()}}
// How finely signs and pictures are drawn, in dots per metre.
const pictureDots=typeof LOW!=='undefined'&&LOW?320:440
// One room. b,f: building and storey on the plan ('e',0). rect: the room in metres [x0,z0,x1,z1]. stand and look: where a visitor arrives and what they face.
// Everything drawn by `build(r)` is in the model's metres, heights are from the room's floor.
// On phones every room with furniture waits like that, so that the first picture comes sooner.
// `lazy` rooms (the repeated ones and the shells) first run only to learn what stands in a visitor's way and where their lamps hang. Their pieces are made when a visitor comes near (steady.js).
function room(o,build){
 o.later=!!o.lazy||typeof LOW!=='undefined'&&LOW&&!o.plain
 let dry=o.later
 const NOTHING={userData:{}},mid=[(o.rect[0]+o.rect[2])/2,(o.rect[1]+o.rect[3])/2],y=floorAt(o.b,o.f,...mid)+(o.drop??0),hang=clearAt(o.b,...mid)-.03,group=new T.Group(),lots=new Map(),frames=[new T.Matrix4()],tmp=new T.Object3D(),bulbs=[]
 ;(o.shell?shellList:roomList).push(Object.assign(o,{y,group}))
 if(BAKING_ROOMS)return
 const put=(g,m,x,h,z,w,t,d,a=0,b=0,c=0)=>{
  if(dry)return
  const k=g.uuid+m.uuid;if(!lots.has(k))lots.set(k,{g,m,all:[]})
  tmp.position.set(x,h,z);tmp.scale.set(w,t,d);tmp.rotation.set(b,a,c,'YXZ');tmp.updateMatrix();lots.get(k).all.push(frames.at(-1).clone().multiply(tmp.matrix))}
 const r={o,y,hang,M,unit,stuff,put,
  // Whether a place of the local frame lies in the room, m metres clear of its walls.
  within:(x,z,m=0)=>{const p=new T.Vector3(x,0,z).applyMatrix4(frames.at(-1)),[a,b,c,d]=o.rect;return p.x>a+m&&p.x<c-m&&p.z>b+m&&p.z<d-m},
  light:(x,h,z,e)=>o.placed||bulbs.push([...new T.Vector3(x,h,z).applyMatrix4(frames.at(-1)).toArray(),e]),
  // x,z is the centre, h the height of the underside, w (x) t (height) d (z) the size, a the turn about the vertical, b a tilt about x, c a tilt about z.
  box:(m,x,h,z,w,t,d,a,b,c)=>put(unit.cube,m,x,h,z,w,t,d,a,b,c),
  rod:(m,x,h,z,dia,t,b,c)=>put(dia<.05?unit.thin:unit.rod,m,x,h,z,dia,t,dia,0,b,c),
  taper:(m,x,h,z,dia,t)=>put(unit.taper,m,x,h,z,dia,t,dia),flare:(m,x,h,z,dia,t)=>put(unit.flare,m,x,h,z,dia,t,dia),
  ball:(m,x,h,z,w,t=w,d=w)=>put(unit.ball,m,x,h,z,w,t,d),dome:(m,x,h,z,dia,t)=>put(unit.dome,m,x,h,z,dia,t,dia),
  soft:(m,x,h,z,w,t,d,a=0,b=0,q=.05)=>dry||put(softShape(w,t,d,q),m,x,h,z,1,1,1,a,b),
  // A shaped part (see above). It is drawn once for each key.
  shape:(key,make,m,x=0,h=0,z=0,a=0,b=0,c=0)=>{if(dry)return NOTHING;const {g,at,size}=kept(key,make);r.tilt(x,h,z,a,b,c,()=>put(g,m,...at,...size));return g},
  // A local frame that may lean as well.
  tilt(x,h,z,a,b,c,fn){tmp.position.set(x,h,z);tmp.scale.set(1,1,1);tmp.rotation.set(b,a,c,'YXZ');tmp.updateMatrix();frames.push(frames.at(-1).clone().multiply(tmp.matrix));fn();frames.pop()},
  // Where a leg meets the floor. day.js puts a small shadow there.
  foot:(x,z,w=.045,d=w)=>{if(dry)return;const p=new T.Vector3(x,0,z).applyMatrix4(frames.at(-1));(o.feet??=[]).push([p.x,p.z,w,d])},
  disc:(m,x,h,z,dia)=>put(unit.disc,m,x,h,z,dia,1,dia),
  // A smooth pipe or rope through points [x,h,z].
  tube:(m,line,rad=.015)=>dry||put(new T.TubeGeometry(new T.CatmullRomCurve3(line.map(p=>new T.Vector3(...p))),Math.max(8,line.length*6),rad,8),m,0,0,0,1,1,1),
  // A turned shape (vessel, lamp, vase) from an outline of [radius,height] pairs.
  turn:(m,x,h,z,outline,s=1)=>dry||put(r.lathe(outline),m,x,h,z,s,s,s),lathes:new Map(),
  lathe(p){const k=p.join();if(!r.lathes.has(k))r.lathes.set(k,new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),24));return r.lathes.get(k)},
  // Picture drawn on a canvas: draw(c,w,h). `wall` hangs it upright facing +z before the turn a; `floor` lays it flat (rugs, floor patterns).
  picture:(w,h,draw,rough=.8,grain=rough>.94?'pile':'',plank)=>{if(dry)return M.white;const q=Math.min(1024,Math.max(64,Math.round(pictureDots*Math.max(w,h)))),W=Math.round(q*w/Math.max(w,h)),H=Math.round(q*h/Math.max(w,h));return stuff(0xffffff,{map:texture(W,H,c=>draw(c,W,H)),rough,grain,plank,art:draw.art})},
  // A painting of assets/finishes, whole, on r.wall or r.floor.
  art:(name,rough)=>artOf(name,rough),
  wall:(m,x,h,z,w,t,a=0)=>put(unit.face,m,x,h,z,w,t,1,a),
  floor:(m,x,h,z,w,d,a=0)=>put(unit.flat,m,x,h,z,w,1,d,a),
  // A local frame: inside fn, x,z are measured from this point and turned by a, h from height h0. Frames nest.
  place(x,z,a,fn,h0=0){tmp.position.set(x,h0,z);tmp.scale.set(1,1,1);tmp.rotation.set(0,a,0);tmp.updateMatrix();frames.push(frames.at(-1).clone().multiply(tmp.matrix));fn(r);frames.pop()},
  // Something people walk round: w by d at x,z in the current frame. Also lays a soft shadow on the floor. shade:false leaves that out.
  solid(x,z,w,d,shade=true){
   if(o.placed){if(shade)r.shade(x,z,w,d);return}
   const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>new T.Vector3(x+i*w/2,0,z+j*d/2).applyMatrix4(frames.at(-1))),X=p.map(q=>q.x),Z=p.map(q=>q.z)
   solids[o.f].push([Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z),1]);if(shade)r.shade(x,z,w,d)},
  // The small shadow under a plate or a vessel that stands on a table.
  rest:(x,h,z,w,d=w)=>put(unit.flat,blotMaterial,x,h+.0012,z,w,1,d),
  shade:(x,z,w,d,h=.006)=>put(unit.flat,blotMaterial,x,h,z,w+.16,1,d+.16)}
 Object.assign(r,furniture(r));build(r)
 const finish=()=>{for(const {g:shape,m,all} of lots.values()){
  const q=new T.InstancedMesh(shape,m,all.length);all.forEach((t,i)=>q.setMatrixAt(i,t));q.receiveShadow=!m.isMeshBasicMaterial;q.castShadow=false;if(m===blotMaterial||m===haloMaterial)q.renderOrder=1;group.add(q)}lots.clear()}
 const entry={o,group,bulbs};roomsToLight.push(entry) // day.js adds the daylight, because it needs the windows of the finished building.
 group.position.y=y;scene.add(group)
 // The floor of the building takes part as well: what lies flat on it has to give way to it, as it does when everything is settled at once.
 const settled=()=>{const [a,b,c,d]=o.rect,floor=new T.InstancedMesh(new T.BoxGeometry(),blotMaterial,1);floor.setMatrixAt(0,new T.Matrix4().makeScale(c-a+1,.3,d-b+1).setPosition((a+c)/2,-.15,(b+d)/2));group.add(floor);settle(group);group.remove(floor);floor.geometry.dispose();floor.dispose()}
 if(!dry)finish();else o.make=()=>{o.make=null;dry=false;o.placed=true;build(r);finish();if(!o.lazy)settled();group.updateMatrixWorld(true);entry.lit();group.updateMatrixWorld(true);group.traverse(q=>{q.matrixAutoUpdate=false;if(q.isInstancedMesh){q.computeBoundingSphere();q.layers.enable(3)}})}
}
const painted=new Map(),artKept=new Map(),artOf=(name,rough=.85)=>{if(!artKept.has(name))artKept.set(name,stuff(0xffffff,{map:texture(4,4,()=>{}),art:name,rough}));return artKept.get(name)}
// Common furniture. Each piece stands at x,z and is turned by a; with a = 0 its front faces +z, and its back is at -z.
// A leg of unit size: square, tapering to the foot, or turned on a lathe with a ball foot and rings.
const TURNED=[[.001,0],[.26,0],[.38,.012],[.42,.03],[.36,.05],[.24,.062],[.27,.075],[.30,.2],[.40,.44],[.46,.56],[.36,.6],[.36,.61],[.5,.625],[.5,.645],[.36,.66],[.46,.68],[.5,.70],[.5,1],[.001,1]]
const legShapes={square:()=>limb([[0,0,0],[0,.72,0],[0,1,0]],[[.62,.62],[1,1],[1,1]],{n:4}),plain:()=>limb([[0,0,0],[0,1,0]],[[1,1]],{n:1}),turned:()=>spun(TURNED)}
// The pieces of pieces.js come with it.
function furniture(r){Object.assign(r,common(r));return crafted(r)}
function common(r){
 const {box,rod,soft,ball,tube,put,shape,foot}=r,style=[...r.o.id].reduce((a,c)=>(a*31+c.charCodeAt(0))%997,7),steely=m=>(m.userData?.room?.metal??0)>.6||m===M.dark||m===M.white
 // Pieces of one kind are never set out quite alike: a small turn and shift, always the same one at the same place.
 const luck=(x,z,k=0)=>{const v=Math.sin(x*12.9898+z*78.233+k*37.7)*43758.5453;return v-Math.floor(v)-.5}
 const post=(m,kind,x,z,h,t,h0=0)=>{put(kept('leg'+kind,legShapes[kind]).g,m,x,h0,z,t,h,t);if(!h0)foot(x,z,t)}
 const legs=(m,w,d,h,t=.045,kind=steely(m)?'plain':'square')=>{for(const i of [-1,1])for(const j of [-1,1])post(m,kind,i*(w/2-t),j*(d/2-t),h,t)}
 // The top of a table: things that stand on it mirror it (day.js).
 const top=(m,x,h,z,w,t,d,kind='board')=>{shape(kind+[w,t,d].map(v=>v.toFixed(3)),()=>kind==='board'?board(w,d,t,{r:.006}):lipped(w,d,t),m,x,h,z).userData.board=true}
 const slab=(m,x,h,z,w,t,d,a=0,b=0,q=.005)=>shape('slab'+[w,t,d,q].map(v=>v.toFixed(3)),()=>board(w,d,t,{c:Math.min(.008,w/3,d/3),r:q}),m,x,h,z,a,b)
 // A door or drawer front that stands upright, facing +z: a field with a raised middle.
 const field=(m,x,h,z,w,t,deep=.012)=>shape('field'+[w,t].map(v=>v.toFixed(2)),()=>moved(body(rect(w,t,.004),[[0,0],[.004,deep*.4],[.022,deep*.45],[.05,deep],[.052,deep],[0,deep,.001]]),0,t/2,0,0,pi/2),m,x,h,z)
 const pull=(x,h,z,l=.1,m=M.brassy)=>shape('pull'+l,()=>[limb([[0,0,0],[0,.012,.022],[0,l/2,.03],[0,l-.012,.022],[0,l,0]],[[.014,.014],[.009,.009],[.012,.012],[.009,.009],[.014,.014]],{round:true}),moved(spun([[.001,0],[.014,0],[.012,.004],[.001,.005]]),0,0,0,0,pi/2),moved(spun([[.001,0],[.014,0],[.012,.004],[.001,.005]]),0,l,0,0,pi/2)],m,x,h,z)
 const knob=(x,h,z,m=M.brassy,a=0)=>shape('knob',()=>moved(spun([[.001,0],[.013,0],[.013,.003],[.006,.006],[.006,.014],[.014,.020],[.016,.026],[.011,.032],[.001,.034]]),0,0,0,0,pi/2),m,x,h,z,a)
 const seatPad=(m,h,z=.01)=>shape('pad',()=>piped(.425,.41,.066,{n:FINE?20:12,e:6,cord:.005,warp:([x,y,q])=>[x*(1+.16*q),y-.008*Math.max(0,q/.2)**3,q]}),m,0,h-.004,z)
 // Chairs of teak in two kinds. A room has one kind. They stand in rows, so each has few triangles; the top rail is carved.
 const chairSides=H=>both(s=>[limb([[s*.178,0,-.222],[s*.18,.24,-.194],[s*.18,.43,-.19],[s*.186,.7,-.214],[s*.19,H,-.256]],[[.028,.032],[.034,.038],[.036,.040],[.034,.032],[.032,.026]],{n:6}),limb([[s*.196,0,.186],[s*.198,.28,.184],[s*.198,.425,.184]],[[.026,.026],[.036,.036],[.040,.040]],{n:2}),limb([[s*.183,.385,-.19],[s*.197,.385,.184]],[[.022,.066]]),limb([[s*.180,.17,-.2],[s*.197,.17,.184]],[[.018,.026]])])
 const chairSeat=[limb([[-.19,.385,.186],[.19,.385,.186]],[[.022,.066]],{side:[0,0,1]}),limb([[-.17,.385,-.19],[.17,.385,-.19]],[[.022,.066]],{side:[0,0,1]}),limb([[-.188,.17,.0],[.188,.17,.0]],[[.018,.024]],{side:[0,0,1]})]
 const chairs=[
  // Upright slats under an arched top rail.
  ()=>[['a',()=>[...chairSides(.900),...[-.112,-.056,0,.056,.112].map(x=>limb([[x,.535,-.203],[x*1.02,.70,-.228-.008*(1-(x/.19)**2)],[x*1.03,.875,-.252-.010*(1-(x/.19)**2)]],[[.030,.010],[.024,.010],[.030,.010]],{n:2})),
    limb([[-.185,.535,-.202],[.185,.535,-.202]],[[.020,.040]],{side:[0,0,1]}),...chairSeat]],['crest',()=>limb([[-.205,.895,-.252],[-.13,.905,-.262],[0,.922,-.268],[.13,.905,-.262],[.205,.895,-.252]],[[.022,.056],[.026,.078],[.026,.104],[.026,.078],[.022,.056]],{side:[0,0,1],n:FINE?8:4}),1]],
  // Three broad bowed rails across.
  ()=>[['d',()=>[...chairSides(.925),...[[.60,-.206,.058],[.735,-.226,.060]].map(([h,z,t])=>limb([[-.186,h,z],[0,h+.006,z-.018],[.186,h,z]],[[.015,t*.8],[.015,t],[.015,t*.8]],{side:[0,0,1],n:4})),...chairSeat]],['crest2',()=>limb([[-.200,.870,-.247],[-.11,.888,-.260],[0,.900,-.266],[.11,.888,-.260],[.200,.870,-.247]],[[.020,.058],[.024,.078],[.024,.096],[.024,.078],[.020,.058]],{side:[0,0,1],n:FINE?8:4}),1]]
 ]
 const wooden=(frame,seat,kind,h=.415)=>{for(const [k,make,cut] of chairs[kind]())shape('chair'+k,make,cut&&frame===M.teak?teakVine:frame);if(seat)seatPad(seat,h);for(const s of [-1,1]){foot(s*.178,-.222,.03);foot(s*.196,.186,.028)}}
 // A stacking chair: a bent steel tube with an upholstered seat and back.
 const stacker=(m,frame=M.chrome)=>{shape('stackframe',()=>both(s=>[limb([[s*.2,0,.2],[s*.2,.2,.19],[s*.2,.398,.172],[s*.2,.423,.12],[s*.2,.418,-.12],[s*.2,.438,-.19],[s*.2,.7,-.226],[s*.185,.86,-.252]],[[.021,.021]],{round:true}),limb([[s*.2,0,-.225],[s*.2,.2,-.18],[s*.2,.413,-.10]],[[.021,.021]],{round:true})]).concat([limb([[-.2,.378,-.115],[.2,.378,-.115]],[[.016,.016]],{round:true}),limb([[-.2,.388,.165],[.2,.388,.165]],[[.016,.016]],{round:true})]),frame)
  shape('stackseat',()=>cushion(.43,.42,.06,{c:.07,low:.4,crown:.15,warp:([x,y,z])=>[x,y-.02*Math.max(0,z/.21)**3+.012*(x/.2)**2,z]}),m,0,.408,.005)
  shape('stackback',()=>moved(cushion(.42,.33,.046,{c:.08,low:.4,crown:.2,warp:([x,y,z])=>[x*(1-.10*z/.16),y+.05*(x/.2)**2,z]}),0,.735,-.252,0,pi/2-.13),m)
  for(const s of [-1,1]){foot(s*.2,.2,.03);foot(s*.2,-.225,.03)}}
 return {
  legs,shape,foot,top,slab,field,pull,knob,luck,stacker,wooden,post,seatPad,
  chair:(x,z,a=0,seat=M.maroon,frame=M.teak)=>r.place(x+.03*luck(x,z),z+.03*luck(x,z,1),a+.12*luck(x,z,2),()=>{steely(frame)?stacker(seat,M.chrome):wooden(frame,seat,style%2);r.solid(0,0,.4,.4)}),
  // Five feet on castors, a gas spring, a seat that rolls over at the front, a curved back and looped arms.
  officeChair:(x,z,a=0,seat=M.black)=>r.place(x,z,a+.3*luck(x,z),()=>{
   shape('starbase',()=>Array.from({length:5},(_,i)=>{const t=i*pi*.4,s=Math.sin(t),c=Math.cos(t);return limb([[s*.03,.105,c*.03],[s*.15,.095,c*.15],[s*.27,.062,c*.27]],[[.05,.034],[.040,.028],[.026,.018]],{side:[c,0,-s]})}),M.dark)
   shape('castors',()=>Array.from({length:5},(_,i)=>{const t=i*pi*.4,g=new T.CylinderGeometry(.026,.026,.044,12);return moved(g,.265*Math.sin(t),.027,.265*Math.cos(t),t+1.2,0,pi/2)}),M.black)
   shape('gas',()=>spun([[.001,.09],[.032,.09],[.032,.22],[.018,.225],[.018,.36],[.07,.365],[.07,.385],[.001,.385]]),M.dark)
   shape('officeseat',()=>cushion(.49,.48,.095,{c:.11,low:.35,crown:.2,warp:([p,y,q])=>[p*(1-.07*q/.24),y-.04*Math.max(0,q/.24)**2.6+.022*(p/.24)**2,q]}),seat,0,.38,.03)
   shape('officeback',()=>moved(cushion(.45,.54,.075,{c:.13,low:.35,crown:.12,warp:([p,y,q])=>[p*(1-.12*(q/.27)),y+.075*(p/.22)**2-.03*Math.cos(q*7),q]}),0,.80,-.235,0,pi/2-.12),seat)
   shape('officespine',()=>limb([[0,.40,-.12],[0,.42,-.24],[0,.55,-.292],[0,.76,-.30]],[[.06,.02],[.06,.02],[.05,.018],[.05,.016]]),M.dark)
   shape('officearms',()=>both(s=>[limb([[s*.2,.40,.02],[s*.27,.42,.02],[s*.285,.52,.03],[s*.285,.63,.03]],[[.03,.018]],{side:[0,0,1]}),limb([[s*.285,.635,-.11],[s*.285,.642,.02],[s*.28,.636,.15]],[[.055,.024],[.062,.028],[.05,.022]])]),M.black)
   r.solid(0,0,.46,.46)}),
  // Splayed legs with rungs under a dished round seat.
  stool:(x,z,m=M.teak,h=.45)=>{r.place(x,z,style%7*.2+luck(x,z),()=>{
   if(m===M.plastic||m===M.white)shape('tub'+h,()=>spun([[.001,h-.03],[.12,h-.03],[.128,h-.022],[.128,h-.012],[.142,h],[.152,h-.006],[.156,h-.03],[.150,h-.045],[.162,h*.45],[.176,.03],[.182,.012],[.182,0],[.172,0],[.172,.012],[.14,h-.045],[.001,h-.04]].reverse()),m)
   else{shape('stool'+h,()=>[spun([[.001,h-.036],[.15,h-.036],[.17,h-.028],[.176,h-.014],[.17,h-.002],[.155,h],[.09,h-.006],[.001,h-.009]])],m);shape('stoollegs'+h,()=>Array.from({length:4},(_,i)=>{const t=i*pi/2+pi/4,s=Math.sin(t),c=Math.cos(t);return limb([[s*.168,0,c*.168],[s*.15,h*.4,c*.15],[s*.118,h-.03,c*.118]],[[.022,.022],[.031,.031],[.026,.026]],{round:true})}),m)
    shape('rungs'+h,()=>Array.from({length:4},(_,i)=>{const t=i*pi/2+pi/4,u=t+pi/2,e=i%2?.36:.44,q=.155;return limb([[q*Math.sin(t),h*e,q*Math.cos(t)],[q*Math.sin(u),h*e,q*Math.cos(u)]],[[.016,.016]],{round:true,side:[0,1,0]})}),m)}
   r.solid(0,0,.3,.3)})},
  // Slats with round edges on two shaped trestles.
  bench:(x,z,a,w=1.5,m=M.teak)=>r.place(x,z,a,()=>{
   for(let i=0;i<4;i++)shape('slat'+w.toFixed(2),()=>board(w,.094,.03,{c:.012,r:.009}),m,0,.414+(i===0||i===3?-.003:0),-.156+i*.104,0,i===0?.05:i===3?-.05:0)
   for(const s of [-1,1])shape('trestle',()=>[limb([[0,0,-.18],[0,.2,-.15],[0,.38,-.165]],[[.05,.055],[.05,.042],[.05,.06]]),limb([[0,0,.18],[0,.2,.15],[0,.38,.165]],[[.05,.055],[.05,.042],[.05,.06]]),limb([[0,.39,-.2],[0,.385,0],[0,.39,.2]],[[.05,.05],[.05,.06],[.05,.05]]),limb([[0,.17,-.15],[0,.17,.15]],[[.032,.045]])],m,s*(w/2-.17),0,0)
   for(const s of [-1,1])for(const j of [-1,1])foot(s*(w/2-.17),j*.18,.05)
   slab(m,0,.15,0,w-.34,.045,.028);r.solid(0,0,w,.42)}),
  table:(x,z,a,w=1.4,d=.75,h=.75,wood=M.teak,leg=wood)=>r.place(x,z,a,()=>{
   if(steely(leg)){legs(leg,w-.06,d-.06,h-.03,.034,'plain');for(const j of [-1,1])box(leg,0,h-.075,j*(d/2-.064),w-.13,.045,.02);for(const i of [-1,1])box(leg,i*(w/2-.064),h-.075,0,.02,.045,d-.13);top(wood,0,h-.03,0,w,.03,d)}
   else{const side_=leg===M.teak&&w<.62&&d<.62&&h>.4,t=side_?.042:Math.min(.062,d*.14,w*.14),in_=t/2+.022;if(side_){const L=w-2*in_-t+.004,B=d-2*in_-t+.004;for(const j of [-1,1])r.place(0,0,j<0?pi:0,()=>{const y=d/2-in_+t/2-.008;box(teakVine,0,h-.135,y,L,.085,.010);shape('cusps'+L.toFixed(2),()=>cuspedApron(L),leg,0,h-.200,y-.012);if(j>0)knob(0,h-.094,y+.004)});for(const j of [-1,1])r.place(0,0,j*pi/2,()=>{const y=w/2-in_+t/2-.008;box(teakVine,0,h-.135,y,B,.085,.010);shape('cusps'+B.toFixed(2),()=>cuspedApron(B),leg,0,h-.200,y-.012)})}for(const i of [-1,1])for(const j of [-1,1])post(leg,w*d>.6&&(style%3===1)?'turned':side_?'plain':'square',i*(w/2-in_),j*(d/2-in_),h-.03,t);const q=Math.min(.085,h*.16)
    for(const j of [-1,1])slab(leg,0,h-.034-q,j*(d/2-in_-.004),w-2*in_-t+.01,q,.02);for(const i of [-1,1])slab(leg,i*(w/2-in_-.004),h-.034-q,0,.02,q,d-2*in_-t+.01);top(wood,0,h-.034,0,w,.034,d,w*d>.3?'lipped':'board')}
   r.solid(0,0,w,d)}),
  // Desk with drawers on the right; the user sits on the -z side.
  desk:(x,z,a,w=1.4,d=.7,wood=M.teak,inner=M.walnut)=>r.place(x,z,a,()=>{
   top(wood,0,.72,0,w,.036,d,'lipped');slab(inner,-w/2+.045,.03,0,.035,.69,d-.08);post(wood,'square',-w/2+.045,-d/2+.06,.05,.05);foot(-w/2+.045,d/2-.06)
   box(inner,w/2-.235,.07,0,.4,.65,d-.09);slab(inner,w/2-.235,0,0,.37,.07,d-.13);slab(inner,-.2,.3,d/2-.07,w-.47,.42,.02);field(wood,-.2,.33,d/2-.06,w-.56,.36)
   for(let i=0;i<3;i++){const h=[.095,.32,.53][i],t=[.215,.2,.165][i];r.place(w/2-.235,-d/2+.045,pi,()=>{field(wood,0,h,0,.37,t,.016);knob(-.08,h+t/2,.014);knob(.08,h+t/2,.014)})}
   r.solid(0,0,w,d)}),
  // Cupboard with n doors: bracket feet, framed doors with panels of cane or, with a pierced mesh, one tall panel of jali each, brass handles, and a flared cornice over a row of small carved arches.
  // Painted ones have flat doors with steel handles.
  cupboard:(x,z,a,w=1,h=2,d=.5,m=M.teak,n=2,panel=M.walnut,mesh=M.cane)=>r.place(x,z,a,()=>{
   const plain=m===M.laminate||m===M.white||m===M.cream,q=(w-.03)/n
   if(plain){box(m,0,.07,0,w,h-.07,d);slab(M.dark,0,0,-.01,w-.04,.075,d-.05)
    shape('cornice'+[w,d].map(v=>v.toFixed(2)),()=>body(rect(w+.05,d+.05,.006),[[.025,0,.001],[.025,0],[.02,.004],[.02,.03],[.024,.034],[0,.034,.001]]),m,0,h,0)
    for(let i=0;i<n;i++){const u=-w/2+.015+q*(i+.5),s=i%2?-1:1;box(M.grey,u,.095,d/2,q-.004,h-.135,.003);slab(panel,u,.1,d/2+.012,q-.012,h-.145,.02);pull(u+s*(q/2-.045),h*.47,d/2+.021,.13,M.steel)}}
   else{const F=d/2,low=h<1.4,y0=.125,y1=h-(low?.055:.125),H=y1-y0,jali=mesh.userData.room?.tile&&mesh!==M.cane,net=mesh===M.cane?fineCane:mesh,st=Math.min(.062,q*.16)
    box(m,0,.10,-.006,w-.01,h-.10,d-.012);shape('feet'+[w,d].map(v=>v.toFixed(2)),()=>{const side=(W,D)=>{const s=new T.Shape(),e=W/2,c=Math.min(.17,W*.22);s.moveTo(-e,0);s.lineTo(-e,.115);s.lineTo(e,.115);s.lineTo(e,0);s.lineTo(e-c*.55,0);s.quadraticCurveTo(e-c*.62,.035,e-c*.85,.038);s.quadraticCurveTo(e-c,.040,e-c*1.05,.062);s.lineTo(-e+c*1.05,.062);s.quadraticCurveTo(-e+c,.040,-e+c*.85,.038);s.quadraticCurveTo(-e+c*.62,.035,-e+c*.55,0);s.lineTo(-e,0);const g=new T.ExtrudeGeometry(s,{depth:.022,bevelEnabled:false,curveSegments:FINE?4:2});return moved(g,0,0,D-.022)};return [side(w+.024,F+.012),...[-1,1].map(k=>side(d+.02,w/2+.012).applyMatrix4(new T.Matrix4().makeRotationY(k*pi/2)))]},m,0,0,0)
    box(m,0,.108,0,w+.036,.014,d+.036)
    shape('flare'+[w,d].map(v=>v.toFixed(2)),()=>body(rect(w+.07,d+.07,.004),[[.036,-.026],[.030,-.018],[.030,-.010],[.024,-.004],[.012,.004],[.004,.014],[0,.018],[0,.030],[.006,.036],[.02,.036],[0,.034,.001]]),m,0,h,0)
    if(!low){box(M.walnut,0,h-.105,F-.004,w-.012,.080,.012);shape('arches'+w.toFixed(2),()=>{const W=w-.004,k=Math.max(4,Math.round(W/.078)),u=W/k,s=new T.Shape([[-W/2,0],[W/2,0],[W/2,.078],[-W/2,.078]].map(q=>new T.Vector2(...q)));for(let i=0;i<k;i++){const c=-W/2+u*(i+.5),e=u*.34;s.holes.push(new T.Path([[c-e,.010],[c-e,.036],[c-e*.62,.050],[c-e*.40,.054],[c,.068],[c+e*.40,.054],[c+e*.62,.050],[c+e,.036],[c+e,.010]].map(q=>new T.Vector2(...q))))}return new T.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false})},m,0,h-.104,F+.002);box(m,0,h-.118,F+.006,w,.014,.020);for(const s of [-1,1])box(M.walnut,s*(w/2+.001),h-.095,0,.006,.05,d-.06)}
    for(let i=0;i<n;i++){const u=-w/2+.015+q*(i+.5),s=i%2?-1:1,W=q-.008,open=W-2*st,cuts=jali||low?[]:[H*.36];box(M.dark,u,y0-.004,F,q+.004,H+.008,.003)
     for(const k of [-1,1])box(m,u+k*(W/2-st/2),y0,F+.012,st,H,.024);for(const y of [0,...cuts.map(c=>c-st/2),H-st])box(m,u,y0+y,F+.012,open+.002,st,.024)
     const levels=[st,...cuts.flatMap(c=>[c-st/2,c+st/2]),H-st];for(let e=0;e<levels.length;e+=2){const A=levels[e],B=levels[e+1];box(net,u,y0+A,F+.006,open,B-A,.008);shape('bead'+[open,B-A].map(v=>v.toFixed(2)),()=>moved(body(rect(open+.010,B-A+.010,.003),[[0,0],[.001,.007],[.006,.010],[.011,.005],[.013,-.006]]),0,(B-A)/2,0,0,pi/2),m,u,y0+A,F+.0225)}
     if(jali)for(const y of [.14,.84])rod(M.brassy,u-s*(W/2+.001),y0+H*y,F+.020,.011,.06)
     pull(u+s*(W/2-st/2),Math.min(h*.46,y0+H*.5),F+.024,low?.10:.17)}}
   r.solid(0,0,w,d)}),
  // Open shelves; fill(level height, inner width) puts things on each board.
  shelf:(x,z,a,w=1,h=1.8,d=.32,n=4,m=M.teak,fill)=>r.place(x,z,a,()=>{
   const metal=steely(m)||m===M.iron;for(const i of [-1,1]){box(m,i*(w/2-.015),0,0,.03,h,d);if(!metal)slab(m,i*(w/2-.02),.05,d/2+.002,.04,h-.06,.012)}box(m,0,0,-d/2+.008,w,h,.015)
   if(!metal){shape('crown'+[w,d].map(v=>v.toFixed(2)),()=>body(rect(w+.035,d+.02,.006),[[.02,-.03],[.014,-.022],[.012,-.012],[.002,0],[0,.006],[0,.014],[.005,.02],[0,.02,.001]]),m,0,h-.012,.008);slab(m,0,0,d/2-.004,w-.02,.06,.016)}
   for(let i=0;i<=n;i++){const y=.06+(h-.09)*i/n;metal?box(m,0,y,0,w-.04,.028,d):shape('plank'+[w,d].map(v=>v.toFixed(2)),()=>board(w-.04,d-.004,.026,{c:.004,r:.006}),m,0,y,0);if(i<n)fill?.(y+.028,w-.08,i,(h-.09)/n-.04)}r.solid(0,0,w,d)}),
  // A row of books on a board at height h, from x0, over a width. Backs are round, and here and there one leans on its neighbour.
  books:(x0,h,z,w,tall=.24,seed=1)=>{let x=x0,s=seed*7919+13;const c=[M.maroon,M.wine,M.cream,M.indigo,M.cream,M.maroon,M.indigo,M.gold];while(x<x0+w-.03){s=s*16807%2147483647;const t=.022+s%7*.005,q=tall*(.78+s%5*.05),deep=.15+s%4*.008,gap=s%11===0?.06:0
   const back=()=>skin([0,1].map(y=>[[-.5,-.5],[.5,-.5],[.5,.36],[.42,.45],[.2,.5],[-.2,.5],[-.42,.45],[-.5,.36]].map(([a,b])=>[a,y,b])))
   put(kept('book',back).g,c[s%8],x+t/2,h,z+.085-deep/2,t-.002,q,deep);put(unit.cube,M.paper,x+t/2,h+.004,z+.08-deep/2,Math.max(.006,t-.010),q-.002,deep-.012);if(s%3===0)put(unit.cube,M.brassy,x+t/2,h+q*.72,z+.083,t*.7,.005,.004)
   x+=t+gap}},
  rug:(x,z,w,d,draw,a=0)=>r.floor(r.picture(w,d,draw??((c,W,H)=>{c.fillStyle='#7a2430';c.fillRect(0,0,W,H);c.strokeStyle='#e0b25a';c.lineWidth=W*.02;c.strokeRect(W*.05,W*.05,W*.9,H-W*.1);c.strokeStyle='#f3e4c4';c.lineWidth=W*.008;c.strokeRect(W*.085,W*.085,W*.83,H-W*.17)}),1),x,.012,z,w,d,a),
  // Three blades with a twist on iron arms, a motor with a rounded case, and a cup at the ceiling.
  fan:(x,z,h=2.75)=>r.place(x,z,.4+2*luck(x,z),()=>{rod(M.bronze,0,h+.12,0,.026,r.hang-h-.12);shape('canopy',()=>spun([[.001,-.07],[.03,-.07],[.04,-.05],[.062,-.02],[.066,0],[.001,0]]),M.bronze,0,r.hang,0)
   shape('motor',()=>spun([[.001,-.02],[.045,-.018],[.075,-.006],[.082,.006],[.115,.012],[.135,.03],[.14,.05],[.135,.07],[.118,.088],[.075,.1],[.04,.108],[.03,.14],[.016,.146],[.001,.146]]),M.bronze,0,h,0)
   shape('blades',()=>[0,1,2].map(i=>moved(body(rect(.145,.54,.05,FINE?5:2),[[0,0,.001],[.002,0],[0,.003],[.002,.006],[0,.006,.001]],([p,y,q])=>[p*(1+.16*q/.27),y+p*.20*(1-.35*q/.27)-.010*(p/.07)**2,q+.43]),0,0,0,i*pi*2/3)),M.teak,0,h+.03,0)
   shape('fanarms',()=>[0,1,2].map(i=>moved(limb([[0,.004,.1],[0,.0,.17],[0,-.004,.25]],[[.05,.006],[.026,.006],[.07,.006]]),0,0,0,i*pi*2/3)),M.bronze,0,h+.034,0)}),
  // A cusped arch of sandstone round a painting on plaster. x,z is the point on the wall line. w and t are the size of the opening.
  niche:(x,z,a,art,h=1.0,w=.92,t=1.42)=>r.place(x,z,a,()=>{const cusp=(W,H,n=7)=>{const R=W/2,S=H-R*1.12,p=[[-R,0],[-R,S]];for(let i=0;i<n;i++){const A=pi-pi*i/n,B=pi-pi*(i+1)/n,at=q=>[R*Math.cos(q),S+R*1.12*Math.sin(q)],[a0,b0]=at(A),[a1,b1]=at(B);for(let j=1;j<=6;j++){const k=j/6,g=Math.sin(pi*k)*R*.12,m=(A+B)/2;p.push([a0+(a1-a0)*k+g*Math.cos(m),b0+(b1-b0)*k+g*Math.sin(m)])}}p.push([R,0]);return p}
   const ring=(W,H,ow,ot,d,y=0)=>{const v=q=>new T.Vector2(...q),s=new T.Shape(cusp(W,H).map(v));s.holes.push(new T.Path(cusp(ow,ot).map(([p,q])=>[p,q+y]).map(v).reverse()));return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false})},K=[w,t].map(v=>v.toFixed(2))
   shape('arch'+K,()=>ring(w+.15,t+.085,w+.075,t+.045,.042),M.pink,0,h,.002);shape('archin'+K,()=>ring(w+.080,t+.048,w-.01,t-.006,.026),M.marble,0,h,.002)
   if(!painted.has(K+'')){const g=new T.ShapeGeometry(new T.Shape(cusp(w,t).map(q=>new T.Vector2(...q)))),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/t);painted.set(K+'',g)}
   put(painted.get(K+''),r.art(art),0,h,.010,1,1,1)
   box(M.pink,0,h-.045,.04,w+.24,.040,.08);box(M.pink,0,h-.068,.028,w+.16,.024,.055);for(const s of [-1,1]){r.ball(M.brassy,s*(w/2+.13),h+.0,.075,.045);}r.ball(M.pink,0,h+t+.10,.03,.09,.13,.05)}),
  // A bracket lamp: a brass arm with a bell of opal glass. It throws the light the tube lamps gave.
  sconce:(x,h,z,a,e=.32)=>r.place(x,z,a,()=>{shape('sconceplate',()=>moved(board(.10,.22,.014,{c:.045,r:.006}),0,0,0,0,pi/2),M.brassy,0,h,.001)
   shape('sconcearm',()=>[limb([[0,.02,.012],[0,.075,.045],[0,.165,.085],[0,.185,.135],[0,.145,.165],[0,.10,.17]],[[.013,.013]],{round:true}),moved(spun([[.001,-.012],[.052,-.012],[.055,-.004],[.040,.014],[.020,.030],[.012,.046],[.001,.05]]),0,.09,.17),moved(spun([[.001,0],[.018,.004],[.024,.018],[.016,.03],[.001,.034]]),0,.004,.016)],M.brassy,0,h,0)
   shape('sconcebell',()=>spun([[.001,.012],[.070,.006],[.082,0],[.085,.006],[.066,.040],[.058,.080],[.050,.112],[.030,.128],[.001,.130]]),M.opal,0,h-.052,.17)
   put(unit.face,haloMaterial,0,h-.90,.012,1.9,1.75,1);r.light(0,h,.17,e)}),
  // A bell lantern of opal glass and brass round the lamp the plan draws at x,z.
  lantern:(x,z,rich=true)=>r.place(x,z,0,()=>{const h=r.hang+.03-.78,m=(k,g,q)=>shape('lantern'+k,()=>[g()].flat().map(v=>v.scale(.76,1,.76)),q,0,h,0)
   m('glass',()=>spun([[.001,0],[.09,.004],[.165,.05],[.205,.13],[.212,.22],[.185,.30],[.14,.35],[.11,.40]]),M.opal)
   m('brass',()=>[spun([[.112,.395],[.125,.40],[.13,.425],[.10,.44],[.055,.47],[.04,.52],[.018,.54],[.014,.70],[.03,.72],[.075,.745],[.078,.755],[.001,.76]]),spun([[.207,.118],[.217,.122],[.221,.135],[.217,.148],[.207,.152]]),spun([[.001,-.085],[.012,-.075],[.018,-.06],[.008,-.045],[.026,-.028],[.05,-.008],[.095,.004],[.10,.012],[.09,.014]]),...(rich?Array.from({length:8},(_,i)=>{const t=i*pi/4,s=Math.sin(t),c=Math.cos(t);return limb([[.10*s,.008,.10*c],[.170*s,.05,.170*c],[.211*s,.13,.211*c],[.217*s,.22,.217*c],[.190*s,.30,.190*c],[.115*s,.405,.115*c]],[[.009,.006]],{side:[c,0,-s]})}):[])],M.brassy)
   r.light(0,h+.1,0,.55)}),
  // The places where the first design had tube lights.
  tubeLight:(x,h,z,a)=>r.sconce(x,Math.min(h-.35,2.2),z,a),
  // A picture in a moulded frame.
  frame:(x,h,z,a,w,t,draw,edge=M.walnut)=>r.place(x,z,a,()=>{const W=w+.09,H=t+.09;shape('mould'+[W,H].map(v=>v.toFixed(2)),()=>moved(body(rect(W,H,.003),[[0,-.006],[0,.020],[.004,.026],[.010,.028],[.016,.024],[.026,.020],[.034,.019],[.038,.022],[.043,.020],[.048,.012],[.052,.004]]),0,0,0,0,pi/2),edge,0,h+H/2,.007);r.wall(r.picture(w,t,draw),0,h+.045,.018,w,t)}),
  clock:(x,h,z,a)=>r.place(x,z,a,()=>{shape('clock',()=>moved(spun([[.001,0],[.155,0],[.162,.010],[.162,.028],[.155,.038],[.146,.040],[.142,.034],[.14,.026],[.001,.026]]),0,0,0,0,pi/2),M.dark,0,h,0);put(unit.rod,M.paper,0,h,.024,.28,.004,.28,0,pi/2)
   for(let i=0;i<12;i++){const t=i*pi/6,q=.118;box(M.black,q*Math.sin(t),h+q*Math.cos(t)-.009,.029,i%3?.005:.009,.018,.002)}box(M.black,0,h,.031,.009,.095,.002);box(M.black,.032,h-.004,.033,.07,.008,.002);rod(M.brassy,0,h,.031,.014,.006,pi/2)}),
  // Potted plant, about h tall. Three kinds: broad leaves on stems, an areca palm and upright sword leaves.
  plant:(x,z,h=1.1,pot=luck(x,z,8)>0?M.pink:M.bronze)=>r.place(x,z,6*luck(x,z,3),()=>{
   shape('pot',()=>spun([[.001,0],[.118,0],[.124,.008],[.150,.19],[.158,.255],[.176,.262],[.186,.272],[.190,.290],[.186,.312],[.175,.322],[.163,.32],[.158,.29],[.001,.285]]),pot);shape('saucer',()=>spun([[.001,0],[.155,0],[.175,.022],[.170,.024],[.150,.008],[.001,.008]]),pot);r.disc(M.soil,0,.288,0,.31)
   const kind=Math.floor((luck(x,z,5)+.5)*2.99),top_=h-.3
   if(kind===0){for(let i=0;i<4;i++){const t=i*1.7+.4,q=.05+.03*i;tube(M.stalk,[[q*.5*Math.sin(t),.28,q*.5*Math.cos(t)],[q*Math.sin(t),.3+top_*.4,q*Math.cos(t)],[q*1.9*Math.sin(t+.3),.3+top_*(.92-.12*i),q*1.9*Math.cos(t+.3)]],.007)
     for(let k=0;k<9;k++){const v=.26+.74*k/8,y=.3+top_*(.92-.12*i)*v,g=q*(1+v*.9),b=t+.3*v,u=k*2.4+i,l=.23*(1.12-.35*v);r.leaf('ficus',M.frond,g*Math.sin(b),y,g*Math.cos(b),l,u,.75+.45*(1-v)+.2*luck(k,i))}}}
   else if(kind===1){for(let i=0;i<13;i++){const t=i*2.4,q=(i+.5)/13;r.leaf('areca',i%3?M.blade:M.frond,.045*Math.sin(t),.29,.045*Math.cos(t),top_*(1.12-.30*q),t,.12+.62*q)}}
   else for(let i=0;i<15;i++){const t=i*2.4,q=Math.sqrt((i+.5)/15);r.leaf(i%2?'sword':'sword2',i%4?M.frond:M.blade,.11*q*Math.sin(t),.28,.11*q*Math.cos(t),Math.min(.85,top_)*(1-.42*q+.12*luck(i,x)),t,.05+.16*q)}
   r.solid(0,0,.32,.32)}),
  // One leaf or frond of length l at a place, turned by a and leaning over by b.
  leaf(kind,m,x,h,z,l,a,b){const make={ficus:()=>[blade(1,.46,{bend:.55,fold:.12,peak:.42})],sword:()=>[blade(1,.105,{bend:.10,fold:.3,peak:.35,twist:.9})],sword2:()=>[blade(1,.12,{bend:.16,fold:.3,peak:.3,twist:-.7})],
    // A frond of an areca palm: a bare stalk that bows over, with long narrow leaflets that point forward and droop.
    areca:()=>{const at=t=>[0,t*(1-.10*t*t),.27*Math.pow(t,2.3)],n=FINE?13:8,all=[limb([at(0),at(.35),at(.7),at(1)],[[.016,.016],[.011,.011],[.007,.007],[.003,.003]],{c:.6,n:3})];for(let i=0;i<n;i++){const t=.27+.72*i/(n-1),p=at(t),e=(t-.27)/.72,l=.37*Math.pow(Math.sin(pi*(.20+.68*e)),.8);for(const s of [-1,1])all.push(moved(blade(l,.036,{bend:.36,fold:.12,peak:.34,n:2}),...p,s*.35,.10+.55*e,-s*(1.08-.62*e)))}return all},
    // A broad leaf with a pointed end on a stalk of its own.
    lance:()=>[limb([[0,0,0],[0,.16,.004],[0,.30,.02]],[[.020,.020],[.014,.014]],{c:.6,n:2}),moved(blade(.80,.25,{bend:.62,fold:.26,peak:.42,n:FINE?7:4}),0,.24,.012,0,.06)],
    // A twig with leaves on both sides, for trees.
    sprig:()=>{const all=[limb([[0,0,0],[.02,.5,.03],[0,.95,.1]],[[.02,.02],[.008,.008]],{round:true,n:3})];for(let i=0;i<11;i++){const t=.12+.86*i/10,s=i%2?1:-1;all.push(moved(blade(.40-.10*t,.17,{bend:.5,fold:.15,n:FINE?3:2}),.02*Math.sin(t*3),t*.95,.1*t*t,i*2.1,.35,-s*(1.05-.55*t)))}return all}}[kind]
   const g=kept(kind,make);r.tilt(x,h,z,a,b,0,()=>put(g.g,m,...g.at.map(v=>v*l),...g.size.map(v=>v*l)))},
  // Bathroom pieces. All stand with their back to the wall at -z: x,z is the point on the wall line.
  wc:(x,z,a)=>r.place(x,z,a,()=>{
   shape('cistern',()=>[body(rect(.38,.165,.035),[[.02,0,.001],[.02,0],[.012,.006],[0,.05],[0,.33],[.004,.34],[0,.34,.001]]),moved(body(rect(.40,.185,.04),[[.01,0,.001],[.006,0],[0,.006],[0,.022],[.006,.032],[.02,.036],[0,.037,.001]]),0,.342,0)],M.ceramic,0,.385,.095)
   shape('pan',()=>{const o=ovalLine(.36,.50,2.25);return [body(i=>o(0),[[0,0,.001],[0,0,.60],[0,.02,.60],[0,.06,.56],[0,.14,.58],[0,.22,.74],[0,.30,.93],[0,.355,1],[0,.385,1],[0,.395,.97],[0,.395,.70],[0,.33,.62],[0,.2,.40],[0,.17,.001]],([p,y,q])=>[p,y,q*(1-.10*(1-y/.4))-.05*(1-y/.4)])]},M.ceramic,0,0,.40)
   shape('wcseat',()=>{const o=ovalLine(.37,.47,2.2);return [body(i=>o(0),[[0,0,.68],[0,0,1],[0,.012,1.01],[0,.020,.98],[0,.020,.72],[0,.012,.68]])]},M.white,0,.397,.415)
   shape('wclid',()=>moved(body(ovalLine(.37,.44,2.3),[[.01,0,.001],[.004,0],[0,.008],[.004,.018],[.03,.022],[0,.024,.001]]),0,.22,0,0,pi/2),M.white,0,.418,.192,0,-.10)
   rod(M.chrome,0,.762,.095,.04,.008);tube(M.chrome,[[.26,.55,.02],[.27,.4,.05],[.24,.30,.03],[.19,.42,.07]],.007);r.solid(0,.33,.4,.62)}),
  basin:(x,z,a,cabinet)=>r.place(x,z,a,()=>{
   if(cabinet){box(cabinet,0,.1,.22,.56,.58,.38);slab(M.dark,0,0,.2,.5,.1,.32);for(const s of [-1,1]){slab(cabinet,s*.138,.115,.416,.268,.55,.018);field(cabinet,s*.138,.15,.424,.2,.47,.009);knob(s*.03,.58,.424,M.steel)}}
   else shape('pedestal',()=>body(ovalLine(.20,.17,2.6),[[0,0,.001],[0,0,1.1],[0,.02,1.1],[0,.06,.88],[0,.4,.78],[0,.62,.95],[0,.70,1.25]]),M.ceramic,0,0,.17)
   shape('bowl',()=>[body(ovalLine(.55,.42,2.7),[[0,0,.001],[0,0,.42],[0,.025,.62],[0,.07,.86],[0,.115,.97],[0,.135,1],[0,.15,1],[0,.158,.985],[0,.158,.90],[0,.150,.86],[0,.10,.78],[0,.05,.52],[0,.042,.001]]),moved(board(.44,.10,.03,{c:.03,r:.01}),0,.13,-.16)],M.ceramic,0,.685,.235)
   shape('tap',()=>[spun([[.001,0],[.026,0],[.026,.006],[.017,.012],[.016,.075],[.019,.08],[.019,.095],[.001,.1]]),limb([[0,.06,0],[0,.115,.045],[0,.118,.10],[0,.085,.125]],[[.02,.02],[.017,.017],[.015,.015],[.016,.016]],{round:true}),limb([[0,.1,0],[.0,.125,-.01],[.05,.135,-.01]],[[.012,.012],[.010,.010],[.012,.008]],{round:true})],M.chrome,0,.843,.075)
   rod(M.dark,0,.729,.24,.03,.002);r.solid(0,.22,.54,.42)}),
  mirror:(x,h,z,a,w=.5,t=.7)=>r.place(x,z,a,()=>{shape('glass'+[w,t].map(v=>v.toFixed(2)),()=>moved(body(rect(w+.07,t+.07,.004),[[0,0],[0,.016],[.006,.024],[.014,.026],[.024,.022],[.034,.016],[.038,.006]]),0,0,0,0,pi/2),M.walnut,0,h+.025+t/2,.001);box(M.mirror,0,h+.025,.012,w,t,.008)}),
  shower:(x,z,a)=>r.place(x,z,a,()=>{shape('mixer',()=>[moved(board(.2,.05,.035,{c:.02,r:.012}),0,0,0,0,pi/2),...both(s=>[moved(spun([[.001,0],[.022,0],[.026,.008],[.026,.024],[.02,.032],[.001,.034]]),s*.075,0,.034,0,pi/2)])],M.chrome,0,1.03,.01);rod(M.chrome,0,1.06,.03,.02,1.0);tube(M.chrome,[[0,2.05,.03],[0,2.12,.12],[0,2.08,.26]],.01)
   shape('rose',()=>spun([[.001,0],[.085,0],[.09,.006],[.086,.014],[.04,.026],[.014,.05],[.001,.052]]),M.chrome,0,2.03,.28);r.bucket(.3,.35)}),
  // Bucket with a rolled rim, hoops and a bent handle, and a mug beside it.
  bucket:(x,z,m=M.plastic)=>{shape('pail',()=>spun([[.001,0],[.104,0],[.107,.006],[.121,.13],[.125,.131],[.126,.138],[.123,.142],[.140,.262],[.150,.266],[.153,.276],[.148,.284],[.139,.281],[.136,.262],[.122,.13],[.104,.012],[.001,.010]]),m,x,0,z);tube(M.chrome,[[x-.148,.27,z],[x-.12,.20,z+.11],[x,.165,z+.158],[x+.12,.20,z+.11],[x+.148,.27,z]],.0035);r.disc(M.water,x,.215,z,.255)
   shape('mug',()=>[spun([[.001,0],[.045,0],[.047,.004],[.056,.104],[.060,.106],[.060,.11],[.054,.11],[.044,.008],[.001,.006]]),limb([[.05,.092,0],[.088,.086,0],[.09,.045,0],[.05,.026,0]],[[.008,.014]],{side:[0,0,1]})],m,x+.24,0,z+.08)},
  // A towel folded over a rail, with a border.
  towel:(x,h,z,a,m=M.sky)=>r.place(x,z,a,()=>{put(unit.thin,M.chrome,-.28,h,.07,.018,.56,.018,0,0,-pi/2);for(const i of [-1,1])shape('towelpost',()=>limb([[0,0,0],[0,0,.075]],[[.02,.02]],{round:true}),M.chrome,i*.275,h,0)
   shape('towel',()=>{const rows=[];const N=FINE?16:8;for(let i=0;i<=12;i++){const t=i/12,over=Math.max(0,t-.9)/.1,y=.56*Math.min(t/.9,1)+.016*Math.sin(over*pi/2),row=[];for(let j=0;j<=N;j++){const u=j/N-.5;row.push([.42*u*(1-.02*t),y,.022*(1-over)+.012*(1-t)*Math.sin(u*17+1)+.006*Math.sin(u*31)*(1-t)])}rows.push(row)}const back=rows.map(q=>q.map(([p,y])=>[p,Math.max(y,.10),-.016]));return [facing(skin(rows,false),0,0,1),facing(skin(back,false),0,0,-1),facing(skin([rows[12],back[12]],false),0,1,0),facing(skin([back.map(q=>q[0]),rows.map(q=>q[0])],false),-1,0,0),facing(skin([rows.map(q=>q.at(-1)),back.map(q=>q.at(-1))],false),1,0,0)]},m,0,h-.55,.075)}),
  // Glazed tiles on a wall, w wide and t high, facing +z before the turn. The joints are drawn.
  // Tiles lie 8 mm before the wall. From far off that is too little to tell the two apart, so they are drawn as if a little nearer.
  tiles:(x,z,a,w,t=1.5,color,h=0)=>r.place(x,z,a,()=>r.wall(Object.assign(r.picture(w,t,(c,W,H)=>{c.fillStyle='#fbf3e4';c.fillRect(0,0,W,H);c.strokeStyle='#d8cbb4';c.lineWidth=Math.max(1.4,W/w*.004);const q=W/w*.3;for(let i=0;i<W;i+=q)for(let j=H;j>0;j-=q){c.fillStyle=`rgba(${(i*7+j*3|0)%2?'255,255,255':'120,90,60'},${((i*13+j*29|0)%7)*.007})`;c.fillRect(i,j-q,q,q)}for(let i=q;i<W;i+=q){c.beginPath();c.moveTo(i,0);c.lineTo(i,H);c.stroke()}for(let j=H-q;j>0;j-=q){c.beginPath();c.moveTo(0,j);c.lineTo(W,j);c.stroke()}trimTiles(c,W,H,W/w)},.2),{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-6}),0,h,.008,w,t)),
  // A flat screen on a stand with a keyboard and a mouse.
  monitor:(x,h,z,a,w=.52)=>r.place(x,z,a,()=>{const t=w*.6
   shape('screen'+w,()=>[moved(board(w,t,.014,{c:.008,r:.004}),0,.12+t/2,.0,0,pi/2),moved(cushion(w*.82,t*.7,.03,{c:.05,low:1,crown:.2}),0,.12+t/2,-.028,0,pi/2)],M.black)
   shape('screenstand',()=>[board(.22,.17,.010,{c:.04,r:.004}),limb([[0,.006,-.03],[0,.16,-.035],[0,.24,-.02]],[[.05,.014],[.036,.012],[.05,.012]])],M.black);put(unit.face,M.screen,0,.134,.0148,w-.022,t-.030,1)
   shape('keyboard',()=>body(rect(.42,.135,.012),[[0,0,.001],[0,0],[0,.008],[.004,.014],[.01,.015],[0,.013,.001]],([p,y,q])=>[p,y-.05*q*(y>.005?1:0),q]),M.dark,0,0,.24);for(let i=0;i<4;i++)box(M.iron,0,.015+(1.5-i)*-.0013,.193+i*.028,.38,.005,.021)
   shape('mouse',()=>cushion(.058,.10,.036,{c:.026,low:.2,crown:.3}),M.dark,.29,0,.24)},h),
  // A nameboard over or beside a door, facing +z before the turn.
  sign:(x,h,z,a,text,sub='',w=1.1)=>r.place(x,z,a,()=>{slab(M.walnut,0,h,.008,w+.05,.31,.02,0,0,.006);r.wall(r.picture(w,.26,(c,W,H)=>{c.fillStyle='#7a2320';c.fillRect(0,0,W,H);c.fillStyle='#fbf3df';c.textAlign='center';c.textBaseline='middle';c.font=`600 ${H*.36}px Georgia`;c.fillText(text,W/2,H*(sub?.38:.5),W*.92);c.font=`${H*.22}px Arial`;c.fillText(sub,W/2,H*.74,W*.92)}),0,h+.025,.0195,w,.26)})
 }
}
