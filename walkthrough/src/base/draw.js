const crown=[];shrine.traverse(o=>{if(o.userData.crown)crown.push(o)})
let covered=false
// Skip work the eye cannot see: the roof from inside the hall, and sub-pixel detail far away.
function cull(){
 const {x,y,z}=camera.position
 const inside=mode==='walk'&&!gallery&&y>5.6&&x>8.4&&x<31.2&&Math.abs(z)<3.4
 if(inside!==covered){covered=inside;for(const o of crown)o.visible=!inside}
 const lens=70/camera.fov
 for(const e of thin){
  const d=Math.max(0,Math.hypot(e.x-x,e.z-z)-e.r)/Math.max(lens,.5)
  if(e.plant)e.mesh.count=Math.max(1,Math.ceil(e.all*Math.min(1,Math.max(mode==='walk'?.16:.4,9/(d+1)))))
  else e.mesh.visible=mode!=='walk'||d<e.limit
 }
}
function draw(){
 // The shadow map is drawn once, so it needs the complete model.
 if(renderer.shadowMap.needsUpdate){for(const o of crown)o.visible=true;covered=false;for(const e of thin){e.mesh.count=e.all;e.mesh.visible=true}}
 else cull()
 floorReflection()
 renderer.render(scene,camera)
}
// The blurred floor reflection only needs large shapes. Layer 1 is visible to the eye but not to the mirror.
camera.layers.enable(1)
for(const e of thin)e.mesh.layers.set(1)
for(const o of crown)o.layers.set(1)
scene.traverse(o=>{if(o.isMesh&&(plantMaterials.has(o.material)||o.geometry===branches||(o.isInstancedMesh&&o.geometry.type==='ExtrudeGeometry'&&o.geometry.attributes.position.count<900)))o.layers.set(1)})
const mirrorCamera=mirror.getReflectionCamera
mirror.getReflectionCamera=function(c){const v=mirrorCamera.call(this,c);v.layers.set(0);return v}
