// The eye opens up under the roofs. The change follows position, so it never lags or pulses.
function adapt(){
 const {x,y,z}=camera.position,s=T.MathUtils.smoothstep,on=mode==='walk'&&y>5.6
 const hall=on?s(-z,-6,1)*(1-s(Math.abs(x),8.5,11.5)):0,inner=on&&Math.abs(x)<8.4?s(-z,14.5,19):0
 renderer.toneMappingExposure=1.0425*(1+.55*hall+.35*inner)
}
let covered=false
function cull(){
 const {x,y,z}=camera.position,inside=mode==='walk'&&y>5.6&&Math.abs(x)<9.6&&z<1&&z>-34
 if(inside!==covered){covered=inside;for(const o of roofParts)o.visible=!inside}
 for(const e of thin){const d=Math.max(0,Math.hypot(e.x-x,e.z-z)-e.r)*camera.fov/70;e.mesh.count=Math.max(1,Math.ceil(e.all*Math.min(1,Math.max(.15,10/(d+1)))))}
}
function draw(){
 adapt()
 if(renderer.shadowMap.needsUpdate){for(const o of ceilingParts)o.visible=mode!=='plan';for(const o of roofParts)o.visible=mode!=='plan';covered=false;for(const e of thin)e.mesh.count=e.all}
 else if(mode!=='plan')cull()
 floorReflection();renderer.render(scene,camera)
}
camera.layers.enable(1);for(const e of thin)e.mesh.layers.set(1)
const mirrorCamera=mirror.getReflectionCamera
mirror.getReflectionCamera=function(c){const v=mirrorCamera.call(this,c);v.layers.set(0);return v}
