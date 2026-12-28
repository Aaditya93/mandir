// ---- A steady, light picture: nothing pops or fights as the camera moves, and nothing smaller than a pixel is drawn.
// Shadows fade out at the border of the shadow map, where trees would otherwise be cut off in a straight line.
if(!T.ShaderChunk.shadowmap_pars_fragment.includes('float rim=')){
 const s=T.ShaderChunk.shadowmap_pars_fragment;if(!s.includes('shadow/=16.;'))throw Error('Shadow code changed')
 T.ShaderChunk.shadowmap_pars_fragment=s.replace('shadow/=16.;','shadow/=16.;vec2 inner=min(shadowCoord.xy,1.-shadowCoord.xy);shadow=mix(1.,shadow,clamp(min(inner.x,inner.y*.5)*22.,0.,1.));')
}
renderer.shadowMap.needsUpdate=true
// A lighter version of a shape for when it is only a few pixels tall: corners closer than `cell` become one. It shares the original's data.
function coarse(g,cell){
 const p=g.attributes.position,n=g.attributes.normal,c=g.attributes.lcell,l=g.attributes.luv??g.attributes.uv,idx=g.index,count=idx?idx.count:p.count,first=new Map(),to=new Uint32Array(p.count),out=[],q=v=>Math.round(v/cell),side=v=>v>.5?2:v<-.5?0:1
 for(let i=0;i<p.count;i++){
  const k=[q(p.getX(i)),q(p.getY(i)),q(p.getZ(i)),n?side(n.getX(i))*9+side(n.getY(i))*3+side(n.getZ(i)):0,c?c.getX(i)+','+c.getY(i):0,l?(c?(l.getX(i)-c.getX(i))/(c.getZ(i)-c.getX(i))>.5:l.getX(i)>.5):0].join()
  if(!first.has(k))first.set(k,i);to[i]=first.get(k)
 }
 const at=i=>to[idx?idx.getX(i):i],same=(a,b)=>p.getX(a)===p.getX(b)&&p.getY(a)===p.getY(b)&&p.getZ(a)===p.getZ(b)
 for(let i=0;i<count;i+=3){const a=at(i),b=at(i+1),d=at(i+2);if(!same(a,b)&&!same(b,d)&&!same(a,d))out.push(a,b,d)}
 if(out.length<3||out.length>count*.75)return g
 const low=shellOf(g);low.setIndex(p.count<65536?new T.Uint16BufferAttribute(out,1):new T.Uint32BufferAttribute(out,1));low.clearGroups();return low
}
canvas.style.background='#000' // Soft leaf edges are partly see-through; the page must not shine through them.
const parts=[],tiny=.7,siteBox=new T.Box3(new T.Vector3(-60,-1,-75),new T.Vector3(162,24,75)),keep={value:new T.Vector2(1,.16)},sculpted=[]
{
 scene.updateMatrixWorld(true)
 const own=new Map(thin.map(e=>[e.mesh,e])),m=new T.Matrix4(),soft=new Map(),ship=new T.Vector3(22,6,0),pond=new T.Vector3(waters[0].x,0,waters[0].z)
 for(const o of [sun,...scene.children.filter(o=>o.isLight)]){o.layers.enable(2);o.layers.enable(3)}
 scene.traverse(o=>{
  if(!o.isMesh||o===mirror||o===lake)return
  o.matrixAutoUpdate=false
  const g=o.geometry,e=own.get(o);if(!g.boundingSphere)g.computeBoundingSphere()
  let r=0;if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);r=Math.max(r,m.getMaxScaleOnAxis())}o.computeBoundingSphere()}
  const s=(o.isInstancedMesh?o.boundingSphere:g.boundingSphere).clone().applyMatrix4(o.matrixWorld);r=o.isInstancedMesh?r*g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis():s.radius
  // The blurred reflections show only what is large and close to the water or the hall floor.
  if(o.layers.isEnabled(0)&&(r>.5||o.material===flame)&&Math.min(s.center.distanceTo(ship)-s.radius,s.center.distanceTo(pond)-s.radius)<34)o.layers.enable(2)
  // Leaf edges blend into what is behind them instead of switching on and off.
  if(o.material.alphaTest>0)o.material.alphaToCoverage=true
  if(o.layers.isEnabled(0)&&r>.3&&!e?.plant&&!plantMaterials.has(o.material))o.layers.enable(3)
  parts.push({o,r,x:s.center.x,y:s.center.y,z:s.center.z,R:s.radius,crown:!!o.userData.crown,near:e&&!e.plant&&g.near?g.near*1.8:0,full:null})
  if(o.isInstancedMesh&&g.type!=='BoxGeometry'&&!e?.plant&&(g.index?.count??g.attributes.position.count)>360)sculpted.push(parts.at(-1))
 })
 const made=new Map(),light=(g,cell)=>{const k=g.attributes.position.array;if(!made.has(k))made.set(k,new Map());const m=made.get(k);if(!m.has(cell))m.set(cell,coarse(g,cell));const c=m.get(cell);if(c===g||!c.index)return g;const s=shellOf(g);s.setIndex(c.index);s.clearGroups();return s}
 for(const p of BAKING?[]:sculpted){const g=p.o.geometry,R=g.boundingSphere.radius;p.full=g;p.mid=light(g,R/9);p.low=light(g,R/3.5)}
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
function cull(){
 const {x,y,z}=camera.position,walk=mode==='walk'
 covered=walk&&(!gallery||gallery==='top')&&y>deck+2.2&&x>7.78&&x<29.38&&Math.abs(z)<3.6
 const lens=70/camera.fov,sight=innerHeight*baseRatio()/2/Math.tan(camera.fov*pi/360)
 for(const p of parts){
  const d=Math.max(.1,Math.hypot(p.x-x,p.y-y,p.z-z)-p.R)
  const size=p.r*sight/d;p.o.visible=size>tiny&&!(covered&&p.crown)&&!(p.near&&walk&&d>p.near*lens)
  if(p.full)p.o.geometry=size<8?p.low:size<26?p.mid:p.full
 }
 // A furnished room is drawn only from inside it or close by, on the same storey.
 for(const o of roomList){const [a,b,c,e]=o.rect;o.group.visible=walk&&Math.abs(y-1.6-o.y)<2.4&&Math.hypot(Math.max(a-x,0,x-c),Math.max(b-z,0,z-e))<(o.near??14)}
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
// The polished floor of the room a visitor stands in, drawn by the mirror of the ship's hall. Stone is less of a mirror than water: softer, and stronger only at a low angle.
const sheen={value:0}
{const m=mirror.material,swap=(a,b)=>{if(!m.fragmentShader.includes(a))throw Error('Mirror changed: '+a);m.fragmentShader=m.fragmentShader.replace(a,b)}
 m.uniforms.sheen=sheen;swap('uniform sampler2D tDiffuse;','uniform sampler2D tDiffuse;uniform float sheen;')
 swap('vec2 d=vec2(.0015,.003)*(1.+f);','vec2 d=vec2(.0015,.003)*(1.+f)*(1.+1.4*sheen);');swap('.06+.42*f','mix(.06+.42*f,.08+.74*pow(1.-abs(normalize(eye).y),3.),sheen)')}
function roomReflection(){
 sheen.value=0;if(mirror.visible||mode!=='walk'||typeof LOW!=='undefined'&&LOW)return
 const {x,y,z}=camera.position,o=roomList.find(o=>!o.plain&&x>o.rect[0]&&x<o.rect[2]&&z>o.rect[1]&&z<o.rect[3]&&Math.abs(y-1.65-o.y)<.7);if(!o)return
 const [a,b,c,e]=o.rect;sheen.value=1;mirror.visible=true;mirror.scale.set(c-a,e-b,1);mirror.position.set((a+c)/2,o.y+.004,(b+e)/2);mirror.updateMatrix();mirror.updateMatrixWorld(true)
}
let warm=false
function draw(){
 clip()
 // The shadow map is drawn once, so it needs the complete model.
 if(BAKING||renderer.shadowMap.needsUpdate){covered=false;for(const p of parts){p.o.visible=true;if(p.full)p.o.geometry=p.full}for(const e of thin)e.mesh.count=e.all}
 else cull()
 // Prepare every material and picture behind the loading screen, so the first turn of the head does not stutter.
 if(!warm){warm=true;renderer.compile(scene,camera);const seen=new Set();scene.traverse(o=>{if(o.isMesh)for(const k of ['map','normalMap','alphaMap','roughnessMap'])if(o.material[k]?.image)seen.add(o.material[k])});if(lmTexture.image)seen.add(lmTexture);for(const t of seen)renderer.initTexture(t)}
 floorReflection();roomReflection();lakeReflection()
 renderer.render(scene,camera)
}
for(const m of [mirror,lake]){const get=m.getReflectionCamera;m.getReflectionCamera=function(c){const v=get.call(this,c);v.layers.set(m===mirror&&sheen.value?3:2);return v}}
