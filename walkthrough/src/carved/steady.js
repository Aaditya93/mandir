// ---- A steady, light picture: nothing pops or fights as the camera moves, and nothing smaller than a pixel is drawn.
renderer.shadowMap.needsUpdate=true
// A lighter version of a shape for when it is only a few pixels tall: corners closer than `cell` become one. It shares the original's data. `loose` merges corners that face different ways too: for petals and other ruffled shapes, and only when they are very small.
function coarse(g,cell,loose=false){
 const p=g.attributes.position,n=g.attributes.normal,c=g.attributes.lcell,l=g.attributes.luv??g.attributes.uv,idx=g.index,count=idx?idx.count:p.count,N=p.count,to=new Uint32Array(N),out=[],side=v=>v>.5?2:v<-.5?0:1
 // The numbers of each attribute in lists of their own.
 const read=(a,k)=>{const {itemSize:w,array}=a,all=new Float64Array(N);if(a.isInterleavedBufferAttribute||a.normalized)for(let i=0;i<N;i++)all[i]=a.getComponent(i,k);else for(let i=0,j=k;i<N;i++,j+=w)all[i]=array[j];return all}
 const X=read(p,0),Y=read(p,1),Z=read(p,2),nx=n&&read(n,0),ny=n&&read(n,1),nz=n&&read(n,2),cx=c&&read(c,0),cy=c&&read(c,1),cz=c&&read(c,2),lx=l&&read(l,0)
 // A table of the corners met so far. Two corners are one when the place, the side they face, the half of the light cell and the light cell itself agree.
 let size=64;while(size<N*2)size*=2
 const slots=new Int32Array(size).fill(-1),place=new Float64Array(N),mask=size-1
 for(let i=0;i<N;i++){
  // One number for the place (14 bits an axis), the side it faces and the half of the light cell.
  const x=Math.round(X[i]/cell)+8192,y=Math.round(Y[i]/cell)+8192,z=Math.round(Z[i]/cell)+8192;if(!(x>=0&&x<16384&&y>=0&&y<16384&&z>=0&&z<16384))return g
  const e=(n&&!loose?side(nx[i])*9+side(ny[i])*3+side(nz[i]):0)*2+(l&&(c?(lx[i]-cx[i])/(cz[i]-cx[i])>.5:lx[i]>.5)?1:0),k=((x*16384+y)*16384+z)*54+e,u=c?cx[i]:0,v=c?cy[i]:0
  place[i]=k
  let h=Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791)^Math.imul(e,2654435761)^Math.imul(u*8|0,1640531527)^Math.imul(v*8|0,97531);h=(h^h>>>15)&mask
  for(;;h=h+1&mask){const j=slots[h];if(j<0){slots[h]=i;to[i]=i;break}if(place[j]===k&&(!c||cx[j]===u&&cy[j]===v)){to[i]=j;break}}
 }
 const I=idx?.array,at=i=>to[I?I[i]:i],same=(a,b)=>X[a]===X[b]&&Y[a]===Y[b]&&Z[a]===Z[b]
 for(let i=0;i<count;i+=3){const a=at(i),b=at(i+1),d=at(i+2);if(!same(a,b)&&!same(b,d)&&!same(a,d))out.push(a,b,d)}
 if(out.length<3||out.length>count*.75)return g
 const low=shellOf(g);low.setIndex(p.count<65536?new T.Uint16BufferAttribute(out,1):new T.Uint32BufferAttribute(out,1));low.clearGroups();return low
}
let lighter=null,drawnAt=0
canvas.style.background='#000' // Soft leaf edges are partly see-through; the page must not shine through them.
// Pieces that stand far apart but are drawn together all take the detail of the nearest one. Groups of carved pieces are cut into squares of 8 m, so each square takes its own. The light atlas is laid out before this, so it does not change.
if(!BAKING){
 const own=new Set(thin.map(e=>e.mesh)),wide=[],m=new T.Matrix4()
 scene.traverse(o=>{if(o.isInstancedMesh&&!own.has(o)&&o.geometry.type!=='BoxGeometry'&&!plantMaterials.has(o.material)&&!o.morphTexture&&o.count>1&&(o.geometry.index?.count??o.geometry.attributes.position.count)/3*o.count>40000)wide.push(o)})
 for(const o of wide){
  const squares=new Map();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);if(m.getMaxScaleOnAxis()<1e-6)continue;const e=m.elements,k=Math.floor(e[12]/8)+','+Math.floor(e[14]/8);if(!squares.has(k))squares.set(k,[]);squares.get(k).push(i)}
  if(squares.size<2)continue
  const pick=(a,list)=>{const n=a.itemSize,to=new a.array.constructor(list.length*n);list.forEach((i,j)=>to.set(a.array.subarray(i*n,i*n+n),j*n));return new T.InstancedBufferAttribute(to,n,a.normalized,a.meshPerAttribute)}
  for(const list of squares.values()){
   const g=shellOf(o.geometry);for(const [k,a] of Object.entries(g.attributes))if(a.isInstancedBufferAttribute)g.setAttribute(k,pick(a,list))
   const q=new T.InstancedMesh(g,o.material,0);T.Object3D.prototype.copy.call(q,o,false);q.count=list.length;q.instanceMatrix=pick(o.instanceMatrix,list);if(o.instanceColor)q.instanceColor=pick(o.instanceColor,list);o.parent.add(q)
  }
  o.removeFromParent()
 }
}
if(POST){shadePane(clearGlass,false);shadePane(M.mirror,true)}
const parts=[],tiny=.7,siteBox=new T.Box3(new T.Vector3(-60,-1,-75),new T.Vector3(162,27,75)),keep={value:new T.Vector2(1,.16)},sculpted=[],statues=[]
{
 scene.updateMatrixWorld(true)
 const own=new Map(thin.map(e=>[e.mesh,e])),m=new T.Matrix4(),soft=new Map(),ship=new T.Vector3(22,6+RISE,0),pond=new T.Vector3(waters[0].x,0,waters[0].z)
 for(const o of [sun,...scene.children.filter(o=>o.isLight)]){o.layers.enable(2);o.layers.enable(3);o.layers.enable(4)}
 scene.traverse(o=>{
  if(!o.isMesh||o===mirror||o===lake)return
  indexPane(o)
  o.matrixAutoUpdate=false
  const g=o.geometry,e=own.get(o);if(!g.boundingSphere)g.computeBoundingSphere()
  let r=0;if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);r=Math.max(r,m.getMaxScaleOnAxis())}o.computeBoundingSphere()}
  const s=(o.isInstancedMesh?o.boundingSphere:g.boundingSphere).clone().applyMatrix4(o.matrixWorld);r=o.isInstancedMesh?r*g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis():s.radius
  // The blurred reflections show only what is large and close to the water or the hall floor.
  if(o.layers.isEnabled(0)&&(r>.5||o.material===flame)&&Math.min(s.center.distanceTo(ship)-s.radius,s.center.distanceTo(pond)-s.radius)<34)o.layers.enable(2)
  // Leaf edges blend into what is behind them instead of switching on and off.
  if(o.material.alphaTest>0)o.material.alphaToCoverage=true
  if(o.material.transparent)o.material.defines={...o.material.defines,SEE_THROUGH:''}
  if(o.layers.isEnabled(0)&&r>.3&&!e?.plant&&!plantMaterials.has(o.material))o.layers.enable(3)
  // Vertical mirrors also see furniture, which is excluded from the room probes.
  if(POST&&o.layers.isEnabled(0)&&r>.12&&!e?.plant&&(!plantMaterials.has(o.material)||o.material.userData.room))o.layers.enable(4)
  // Which side of a closed wall it is on: 1 wholly inside the lower mandir, 2 on the ship above its deck, 3 in the sanctum there, 0 anything else.
  if(o.isInstancedMesh)o.computeBoundingBox();else if(!g.boundingBox)g.computeBoundingBox()
  const b=(o.isInstancedMesh?o.boundingBox:g.boundingBox).clone().applyMatrix4(o.matrixWorld),room=b.min.x>HOLD.room[1][0]-.5&&b.max.x<HOLD.end+.1&&b.min.z>-HOLD.wall&&b.max.z<HOLD.door&&b.max.y<deckTop?1:b.min.x>8&&b.max.x<12.6&&Math.max(-b.min.z,b.max.z)<4&&b.min.y>deckTop+.3&&b.max.y<deckTop+4.7?3:b.min.y>deckTop+.5&&b.min.x>-3&&b.max.x<44&&Math.max(-b.min.z,b.max.z)<9?2:0
  parts.push({o,r,room,box:b.expandByScalar(.3),x:s.center.x,y:s.center.y,z:s.center.z,R:s.radius,crown:!!o.userData.crown,near:e&&!e.plant&&g.near?g.near*1.8:0,full:null})
  if(o.isInstancedMesh&&g.type!=='BoxGeometry'&&!e?.plant&&(g.index?.count??g.attributes.position.count)>360)sculpted.push(parts.at(-1))
  if(!o.isInstancedMesh&&(g.index?.count??g.attributes.position.count)>24000&&s.radius<6)statues.push(parts.at(-1))
 })
 const made=new Map(),light=(g,cell,loose=false)=>{const k=g.attributes.position.array;if(!made.has(k))made.set(k,new Map());const m=made.get(k);const id=loose?-cell:cell;if(!m.has(id))m.set(id,coarse(g,cell,loose));const c=m.get(id);if(c===g||!c.index)return g;const s=shellOf(g);s.setIndex(c.index);s.clearGroups();return s}
 lighter=light
 for(const p of BAKING?[]:sculpted){const g=p.o.geometry,R=g.boundingSphere.radius;p.full=g;p.mid=light(g,R/9);p.low=light(g,R/3.5);if(p.mid===g){const near=light(g,R/7,true);p.low=light(g,R/3,true);if(near!==g)p.steps=[[7,p.low],[16,near]]}}
 // Distant planting thins out plant by plant. Each one shrinks away over a few steps, so none blinks.
 for(const e of thin)if(e.plant){
  const o=e.mesh,was=o.material,g=o.geometry=shellOf(o.geometry)
  // Shuffled, so every plant loses a few leaves instead of whole trees going bare.
  {const a=o.instanceMatrix.array,t=new Float32Array(16);let seed=7;for(let i=e.all-1;i>0;i--){seed=(seed*16807)%2147483647;const j=seed%(i+1);t.set(a.subarray(i*16,i*16+16));a.copyWithin(i*16,j*16,j*16+16);a.set(t,j*16)}if(g.attributes.lmOrigin)throw Error('Shuffle the lightmap offsets too')}
  g.setAttribute('rank',new T.InstancedBufferAttribute(Float32Array.from({length:e.all},(_,i)=>i/e.all),1))
  if(!soft.has(was)){
   const n=was.clone(),key=was.customProgramCacheKey.call(was)
   n.onBeforeCompile=(s,r)=>{was.onBeforeCompile(s,r);s.uniforms.keep=keep
    s.vertexShader='attribute float rank;uniform vec2 keep;'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    {vec3 root=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float far=length(root.xz-cameraPosition.xz)*keep.x;transformed*=clamp((clamp(9./(far+1.),keep.y,1.)*1.15-rank)/.15,0.,1.);}`)}
   n.customProgramCacheKey=()=>'soft'+key
   if(plantMaterials.has(was))plantMaterials.add(n);soft.set(was,n)
  }
  o.material=soft.get(was)
 }
}
// Closed rooms are not drawn from where no line of sight reaches them. The lower mandir has one way in for the eye: the ship's door. A piece counts when a line from the eye through that opening meets its box.
function sight1({x,y,z}){
 if(gallery==='stair'||mode==='plan'||typeof tapeOn!=='undefined'&&tapeOn)return ()=>true
 const door=DOORWAY.back,X=DOORWAY.x,w=DOORWAY.half+.35,front=DOORWAY.front-.6,foot=RISE,head=RISE+BOWSTAIR.pass*deck/8.16+.4
 if(z<front+.4){const near=Math.abs(x-X)<3&&z>door-1&&y<deckTop&&y>foot;return ()=>near}
 const meets=({min,max})=>[min.z,max.z].reduce((a,q)=>{const k=(z-q)/(z-front),b=[x+(X-w-x)*k,x+(X+w-x)*k,y+(foot-y)*k,y+(head-y)*k];return a?[Math.min(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.max(a[3],b[3])]:b},null).every((v,i)=>[v<max.x,v>min.x,v<max.y,v>min.y][i])
 return meets({min:{x:X-w,y:foot,z:door},max:{x:X+w,y:head,z:door}})?meets:()=>false
}
// The sanctum on the deck opens to the east only, into the hall, whose own doors all lie east of x = 24. From the ground a line of sight through them climbs over the idols unless one stands far off.
const seesSanctum=({x,y})=>mode==='plan'||typeof tapeOn!=='undefined'&&tapeOn||x>(y<deckTop?24+2.4*(deckTop-y):slimX(9.2+TRIO.fore+1.15))
// Statues have up to 280 000 triangles, far more than pixels at a distance. Each gets lighter versions, [cell, used below this size in pixels]: a cell is about a pixel wide when its version takes over. They are made one at a time while the view rests, so neither the start nor a movement waits.
const LEVELS_OF=[[72,80],[40,44],[22,24],[9,9],[3.5,3.5]]
function lightenStatues(){
 const p=statues[0];if(!p)return
 if(!drawnAt||performance.now()-drawnAt<250||document.hidden){setTimeout(lightenStatues,120);return}
 const g=p.source??=p.o.geometry,R=g.boundingSphere.radius,n=(p.made??=[]).length,[cell]=LEVELS_OF[n];p.made.push(lighter(g,R/cell))
 if(p.made.length===LEVELS_OF.length){p.steps=LEVELS_OF.map(([,under],i)=>[under,p.made[i]]).reverse();p.mid=p.made[3];p.low=p.made[4];p.full=g;statues.shift()}
 setTimeout(lightenStatues,0)
}
if(!BAKING)setTimeout(lightenStatues,600)
// Repeated carvings get two more versions between the whole shape and the one for 26 pixels, with corners merged by the same two to three pixels. They are made while the view rests as well.
const finer=BAKING?[]:sculpted.filter(p=>p.mid!==p.full)
function refine(){
 const from=performance.now()
 if(!drawnAt||from-drawnAt<250||document.hidden||statues.length){setTimeout(refine,200);return}
 while(finer.length&&performance.now()-from<8){const p=finer.pop(),g=p.full,R=g.boundingSphere.radius;p.steps=[[8,p.low],[26,p.mid],[55,lighter(g,R/20)],[110,lighter(g,R/40)]].filter(([,v])=>v!==g)}
 if(finer.length)setTimeout(refine,16)
}
if(!BAKING)setTimeout(refine,800)
// ---- What stands wholly behind something else is not drawn. After the solid things of a picture, the graphics chip is asked for each costly piece whether any pixel of a box round it would show. The answer comes a picture or two later.
// Every doubt counts as seen: a piece without a fresh answer, one that has just come into the picture, one at the border of it while the view turns, and all of them after a jump. The box is wider than the piece, the more so far away, so a piece is back before it shows.
// From the air hardly anything is hidden, so it is asked only on foot.
// When the view comes to rest, one last picture is drawn with everything in it, so a wrong answer could never stay on the screen.
const ASK_FROM=2500,asks=[],eyeAt=new T.Vector3(1e9,0,0),eyeWay=new T.Quaternion(),eyeStep=new T.Vector3(),around=new T.Box3(),middle=new T.Vector3(),extent=new T.Vector3()
let picture=0,turnedAt=0,jumpedAt=0,eyeFov=0,asking=false,wholeNext=false,wholeTimer=0,hidden=0
const askBox=new T.Mesh(new T.BoxGeometry(1,1,1),new T.ShaderMaterial({vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}',colorWrite:false,depthWrite:false,side:T.DoubleSide,toneMapped:false}))
if(!BAKING){
 const chip=renderer.getContext()
 for(const p of parts){const g=p.o.geometry,n=(p.full??g).index?.count??(p.full??g).attributes.position.count;if(n/3*(p.o.count??1)>=ASK_FROM&&!p.o.material.transparent)asks.push(Object.assign(p,{ask:{query:null,waiting:false,behind:false,at:-99,sent:-99,turn:asks.length}}))}
 // A box of no size, last of the solid things. It is told when they are drawn, and it is how three.js comes to send the box to the chip.
 const last=new T.Mesh(askBox.geometry,askBox.material);last.matrix.makeScale(0,0,0);last.frustumCulled=false;last.renderOrder=1e6;last.layers.set(1);last.matrixAutoUpdate=false
 last.onAfterRender=()=>{
  if(!asking)return
  asking=false
  for(const p of asks){
   const a=p.ask
   if(a.waiting&&chip.getQueryParameter(a.query,chip.QUERY_RESULT_AVAILABLE)){a.waiting=false;a.behind=!chip.getQueryParameter(a.query,chip.QUERY_RESULT);a.at=a.sent}
   if(p.inside!==picture||a.waiting||!a.behind&&(picture+a.turn)%6)continue
   around.copy(p.box).expandByScalar(.04*Math.max(0,Math.hypot(p.x-camera.position.x,p.y-camera.position.y,p.z-camera.position.z)-p.R))
   if(around.distanceToPoint(camera.position)<.3){a.behind=false;continue}
   a.query??=chip.createQuery();around.getCenter(middle);around.getSize(extent)
   askBox.matrixWorld.makeScale(extent.x,extent.y,extent.z).setPosition(middle);askBox.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse,askBox.matrixWorld)
   chip.beginQuery(chip.ANY_SAMPLES_PASSED_CONSERVATIVE,a.query);renderer.renderBufferDirect(camera,scene,askBox.geometry,askBox.material,askBox,null);chip.endQuery(chip.ANY_SAMPLES_PASSED_CONSERVATIVE)
   a.waiting=true;a.sent=picture
  }
 }
 scene.add(last)
}
// Is the whole box within the picture?
const wholly=({min,max})=>seen.planes.every(({normal:n,constant:c})=>n.x*(n.x>0?min.x:max.x)+n.y*(n.y>0?min.y:max.y)+n.z*(n.z>0?min.z:max.z)+c>0)
function behind(){
 picture++;asking=true;hidden=0
 const p=camera.position,step=eyeStep.copy(p).sub(eyeAt),far=step.length(),ahead=-(step.x*camera.matrixWorld.elements[8]+step.y*camera.matrixWorld.elements[9]+step.z*camera.matrixWorld.elements[10])
 if(eyeWay.angleTo(camera.quaternion)>.001||eyeFov!==camera.fov||far>.001&&ahead<.8*far)turnedAt=picture
 if(far>1.2||eyeWay.angleTo(camera.quaternion)>.35)jumpedAt=picture
 eyeAt.copy(p);eyeWay.copy(camera.quaternion);eyeFov=camera.fov
 clearTimeout(wholeTimer)
 const whole=wholeNext||typeof tapeOn!=='undefined'&&tapeOn;wholeNext=false
 for(const p of asks){
  if(!p.o.visible)continue
  p.inside=picture;const a=p.ask
  if(!whole&&a.behind&&a.at>=jumpedAt&&picture-a.at<8&&(a.at>turnedAt||wholly(p.box))){hidden++;skip(p.o)}
 }
 if(hidden)wholeTimer=setTimeout(()=>{wholeNext=true;invalidate()},260)
}
const drawnRooms=[...roomList,...shellList]
// Skipped pieces are out for one picture only. draw() puts them back, and the whole shapes in place of the lighter ones, so between pictures the model is whole.
const skipped=[],skip=o=>{o.visible=false;skipped.push(o)}
function cull(){
 const {x,y,z}=camera.position,walk=mode==='walk'
 covered=walk&&(!gallery||gallery==='top')&&y>deckTop+2.2&&x>7.78&&x<29.38&&Math.abs(z)<3.6
 const below=walk&&gallery==='stair'&&!aloft&&z<HOLD.door&&inside(HOLD.hall,x,z),meets=sight1(camera.position),holy=seesSanctum(camera.position)&&!below
 const lens=70/camera.fov,sight=innerHeight*renderer.getPixelRatio()/2/Math.tan(camera.fov*pi/360)
 for(const p of parts){
  const d=Math.max(.1,Math.hypot(p.x-x,p.y-y,p.z-z)-p.R)
  const size=p.size=p.r*sight/d;p.o.visible=size>tiny&&!(covered&&p.crown)&&!(p.near&&walk&&d>p.near*lens)
  if(p.room&&p.o.visible&&!(p.room===1?meets(p.box):p.room===2?!below:holy))skip(p.o)
  if(p.full)p.o.geometry=p.steps?(p.steps.find(([under])=>size<under)?.[1]??p.full):size<8?p.low:size<26?p.mid:p.full
 }
 // A furnished room is drawn only from inside it or close by, on the same storey.
 for(const o of drawnRooms){const [a,b,c,e]=o.rect;if(o.make&&walk&&Math.abs(y-1.6-o.y)<2.4&&Math.hypot(Math.max(a-x,0,x-c),Math.max(b-z,0,z-e))<(o.near??14)+2)o.make();o.group.visible=walk&&Math.abs(y-1.6-o.y)<2.4&&Math.hypot(Math.max(a-x,0,x-c),Math.max(b-z,0,z-e))<(o.near??14);if(o.glow)o.glow.visible=o.group.visible}
 keep.value.set(1/Math.max(lens,.5),walk?.16:.4)
 for(const e of thin)if(e.plant){
  const d=Math.max(0,Math.hypot(e.x-x,e.z-z)-e.r)*keep.value.x
  e.mesh.count=Math.max(1,Math.ceil(e.all*Math.min(1,1.15*Math.max(keep.value.y,9/(d+1)))))
 }
}
// Depth is split between the nearest and the furthest point. Seen from outside, the near limit moves out towards the site,
// so surfaces a few millimetres apart keep their order.
function clip(){
 let near=.115
 if(mode!=='walk'){const d=.45*Math.min(siteBox.distanceToPoint(camera.position)||Math.max(0,camera.position.y-22),Math.max(0,camera.position.y-1));near=Math.min(camera.position.y<20?2:60,Math.max(.55,1.4**Math.floor(Math.log(Math.max(d,.1))/Math.log(1.4))))}
 near*=camera.userData.depth??1 // Changed only by flicker.mjs.
 if(camera.near!==near||camera.far!==4300){camera.near=near;camera.far=4300;camera.updateProjectionMatrix()}
}
// A mirror's picture is small and soft. It leaves out what would be two pixels high in it, takes the lighter shapes, and in a room or hall what is well outside. Ripples hide more than polish does. Returns the way back to the full scene.
const turned=new T.Box3()
function lighten(m){
 const scale=(m===lake?640:384)/(innerHeight*renderer.getPixelRatio()),was=[],{x,y,z}=mirror.position,[beyond,high,small,light]=m===lake?[0,0,2,90]:sheen.value?[.3,5,3,40]:[2.5,14,1.6,40],w=mirror.scale.x/2+beyond,d=mirror.scale.y/2+beyond
 for(const p of parts){
  if(!p.o.visible)continue
  const s=p.size*scale,g=p.o.geometry,{min,max}=p.box
  // What the picture of the mirror shows is what the eye would see of a building turned upside down under its plane.
  turned.min.set(min.x,2*m.position.y-max.y,min.z);turned.max.set(max.x,2*m.position.y-min.y,max.z)
  if(s<small||!seen.intersectsBox(turned)||m===mirror&&(min.x>x+w||max.x<x-w||min.z>z+d||max.z<z-d||max.y<y||min.y>y+high)){was.push([p.o,g]);p.o.visible=false}
  else if(p.full&&s<light){was.push([p.o,g]);p.o.geometry=s<light*.3?p.low:p.mid}
 }
 return ()=>{for(const [o,g] of was){o.visible=true;o.geometry=g}}
}
// The polished floor of the room a visitor stands in, drawn by the mirror of the ship's hall. Rooms and lobbies of the west block open into each other, so there one mirror serves all floors of the same height: no line shows where one room ends.
const westFloors=new Map(),westFloor=o=>{const k=o.f+','+o.y.toFixed(2);if(!westFloors.has(k))westFloors.set(k,shellList.filter(q=>q.b==='w'&&q.f===o.f&&Math.abs(q.y-o.y)<.01).reduce((m,q)=>[Math.min(m[0],q.zone[0]),Math.min(m[1],q.zone[1]),Math.max(m[2],q.zone[2]),Math.max(m[3],q.zone[3])],[1e9,1e9,-1e9,-1e9]));return westFloors.get(k)}
function roomReflection(){
 sheen.value=0;spread.value=.016;if(mode!=='walk'||typeof LOW!=='undefined'&&LOW)return
 const {x,y,z}=camera.position,here=o=>x>o.rect[0]&&x<o.rect[2]&&z>o.rect[1]&&z<o.rect[3]&&Math.abs(y-1.65-o.y)<.7,zone=shellList.find(here),o=zone??roomList.find(o=>!o.plain&&here(o));if(!o||mirror.visible&&!(gallery===true&&zone?.b==='w'))return
 const [a,b,c,e]=o.zone&&o.b==='w'?westFloor(o):o.zone??o.rect;sheen.value=1;spread.value=.012;mirror.visible=true;mirror.scale.set(c-a,e-b,1);mirror.position.set((a+c)/2,o.y+.004,(b+e)/2);mirror.updateMatrix();mirror.updateMatrixWorld(true)
}
// The eye gets used to a place, so the picture is set a little lighter or darker by where one is. How much follows from where one stands, so nothing has to be measured in the picture. It changes over about a second and then rests.
// DIM holds the rooms with little light for their size, by name (or by id where the plan has no name), with the value that brings their walls to the brightness of the others. tools/rooms-light.mjs measures them after a bake.
const bright=renderer.toneMappingExposure,INDOORS={room:.92,hall:.97,lower:.75,gallery:1.15},eyeWas=new T.Vector3(1e9,0,0),DIM={"Bhojnalay":1.08,"Changing Room":.88,"Kitchen":.96,"Meditation Room":1.05,"Sadhu Bhagwant Upashray":1.22,"Sadhvi Bhagwant Upashray":1.0,"Storage":.84,"Vividhalakshi Hall":1.08,"Waiting hall":1.52,"court":1.45}
let eased=1,easedAt=0,inRoom=0,roomGoal=0
function wanted(){
 roomGoal=0;if(mode!=='walk')return 1
 const {x,y,z}=camera.position,deepIn=(a,b,c,d,over)=>clamp(Math.min(x-a,c-x,z-b,d-z)/over+.5,0,1)
 // The whole inside of the ship is one place for the eye. On the last flight, under the open sky, it gets used to the daylight step by step, as the marble does (IN_SHIP in carve.mjs).
 if(y<deckTop+2&&inWell(x,z)){const k=clamp(wellAt(x,z)[0]/3.5,0,1);roomGoal=1-k;return INDOORS.lower+(1-INDOORS.lower)*k}
 if(gallery==='stair'){if(z>DOORWAY.front-.4)return 1;roomGoal=1;return INDOORS.lower}
 if(covered)return INDOORS.hall
 const r=roomAt(x,z);if(!r){const s=shellList.find(o=>x>o.rect[0]&&x<o.rect[2]&&z>o.rect[1]&&z<o.rect[3]&&Math.abs(y-1.65-o.y)<.9&&!/^court/i.test(o.name));if(s)roomGoal=1;const o=roomList.find(o=>DIM[o.id]&&x>o.rect[0]&&x<o.rect[2]&&z>o.rect[1]&&z<o.rect[3]&&Math.abs(y-1.65-o.y)<.7);return o?1+(DIM[o.id]-1)*deepIn(...o.rect,2):gallery===true||gallery===2?INDOORS.gallery:1}
 roomGoal=deepIn(r[2],r[3],r[4],r[5],.9);return 1+((DIM[r[6]]??INDOORS.room)-1)*roomGoal
}
function adapt(){
 const goal=grade.exposure?wanted():1,now=performance.now(),jump=eyeWas.distanceToSquared(camera.position)>4;eyeWas.copy(camera.position)
 const slow=jump||BAKING?0:Math.exp(-Math.min(50,now-easedAt)/300);eased=goal+(eased-goal)*slow;inRoom=roomGoal+(inRoom-roomGoal)*slow;easedAt=now
 if(Math.abs(eased-goal)<.006&&Math.abs(inRoom-roomGoal)<.01){eased=goal;inRoom=roomGoal}else invalidate()
 renderer.toneMappingExposure=bright*eased;if(POST){lastUniforms.indoors.value=inRoom;const air=mode==='walk'&&(covered||gallery)?1:roomGoal;dusty.value=air+(dusty.value-air)*slow;if(Math.abs(dusty.value-air)<.01)dusty.value=air;else invalidate()}
}
// three.js leaves out what lies outside the picture by a sphere round each piece. Walls and rows of pillars are long, so many were drawn behind one's back. Their boxes tell exactly. Mirrors and probes look elsewhere, so this comes after them.
function inPicture(){
 if(BAKING)return
 camera.updateMatrixWorld();seen.setFromProjectionMatrix(seenMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 for(const p of parts)if(p.o.visible&&!seen.intersectsBox(p.box))skip(p.o)
 if(mode==='walk'&&!window.showHidden)behind()
}
let warm=false
function draw(){
 clip()
 // The shadow map is drawn once, so it needs the complete model.
 if(BAKING||renderer.shadowMap.needsUpdate){covered=false;for(const p of parts){p.o.visible=true;if(p.full)p.o.geometry=p.full}for(const e of thin)e.mesh.count=e.all;if(!BAKING)sunShadow()}
 if(!BAKING)cull()
 adapt() // After cull(), which knows whether one stands in the hall.
 // Prepare every material and picture behind the loading screen, so the first turn of the head does not stutter.
 if(!warm){warm=true;if(POST){fitPictures();renderer.setRenderTarget(canvasPicture)}renderer.compile(scene,camera);renderer.setRenderTarget(null);const seen=new Set();scene.traverse(o=>{if(o.isMesh)for(const k of ['map','normalMap','alphaMap','roughnessMap'])if(o.material[k]?.image)seen.add(o.material[k])});if(lmTexture.image)seen.add(lmTexture);for(const t of surfaceTextures)if(t.image)seen.add(t);for(const t of seen)renderer.initTexture(t)}
 // Nothing moves within one picture, so the places of all pieces are worked out once, not again for every mirror.
 scene.updateMatrixWorld();scene.matrixWorldAutoUpdate=false
 paneMap.value=null;panePlane.value.set(0,0,0,1000)
 updateProbes();floorReflection();roomReflection();lakeReflection()
 present();scene.matrixWorldAutoUpdate=true
 for(const o of skipped)o.visible=true;skipped.length=0;for(const p of parts)if(p.full)p.o.geometry=p.full
 drawnAt=performance.now()
}
for(const m of [mirror,lake]){const get=m.getReflectionCamera;m.getReflectionCamera=function(c){const v=get.call(this,c);v.layers.set(m===mirror&&sheen.value?3:2);return v}}
