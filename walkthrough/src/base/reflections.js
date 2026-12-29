import {Reflector} from 'three/addons/objects/Reflector.js'
// A single planar reflection follows the occupied floor. Honed stone is a poor mirror: its picture is weak from above and grows only at a low angle, and what stands on the floor is sharp at its foot and dissolves with its height.
// post.js draws the picture and makes the softer copies of it (SOFT). Its depth tells how high above the floor a thing is, because the near limit of the mirror's camera is the floor itself.
const mirror=new Reflector(new T.PlaneGeometry(1,1),{textureWidth:640,textureHeight:384,multisample:0,clipBias:.0001})
mirror.rotation.x=-Math.PI/2
mirror.material.transparent=true
mirror.material.depthWrite=false
// sheen: 1 in a furnished room, 0 in the halls. wide: how far a reflection spreads.
const sheen={value:0},spread={value:.03}
Object.assign(mirror.material.uniforms,{sheen,spread,polishMap:{value:LITE?null:photo('white_marble_orm',1,1,true)},soft1:{value:null},soft2:{value:null},soft3:{value:null}})
mirror.material.vertexShader=`
 uniform mat4 textureMatrix;varying vec4 coord;varying vec3 eye;
 void main(){
 coord=textureMatrix*vec4(position,1.);
 vec4 wp=modelMatrix*vec4(position,1.);eye=cameraPosition-wp.xyz;
 gl_Position=projectionMatrix*viewMatrix*wp;
 }`
mirror.material.fragmentShader=`
 uniform sampler2D tDiffuse,polishMap,soft1,soft2,soft3;uniform float sheen,spread;varying vec4 coord;varying vec3 eye;
 vec4 even(sampler2D t,vec2 p){vec2 d=.5/vec2(textureSize(t,0));return (texture2D(t,p+d)+texture2D(t,p-d)+texture2D(t,p+vec2(d.x,-d.y))+texture2D(t,p+vec2(-d.x,d.y)))*.25;}
 void main(){
 vec2 p=coord.xy/coord.w;
 float low=1.-abs(normalize(eye).y),f=pow(low,5.);
 #ifdef SOFT
 // How far the reflected thing stands off the floor, read from a soft copy so that its outline does not show.
 vec2 floorAt=(cameraPosition-eye).xz;
 float wear=texture2D(polishMap,floorAt/1.8).g-.301;
 float blur=spread*clamp(1.+5.*wear,.55,1.6);
 float high=even(soft3,p).a,wide=clamp(log2(1.+high*blur*640.),0.,3.);vec3 c=vec3(0.);
 // Polish that is not perfect draws a picture out towards the eye far more than sideways, and the more so the higher a thing stands.
 for(int i=0;i<5;i++){
  vec2 q=p+vec2((float(i&1)-.4)*.0012*wide,(float(i)-2.)*high*blur*.7);
  c+=(wide<1.?mix(texture2D(tDiffuse,q).rgb,texture2D(soft1,q).rgb,wide):wide<2.?mix(texture2D(soft1,q).rgb,texture2D(soft2,q).rgb,wide-1.):mix(texture2D(soft2,q).rgb,texture2D(soft3,q).rgb,wide-2.))*(i==2?.3:i==1||i==3?.22:.13);
 }
 gl_FragColor=vec4(min(c,vec3(3.)),mix(.045+.83*pow(low,4.),.058+.82*pow(low,3.6),sheen)*(1.-clamp(wear*1.6,-.12,.18))*(1.-.4*smoothstep(.15,.9,high)));
 #else
 vec2 d=vec2(.0015,.003)*(1.+f);
 vec3 c=texture2D(tDiffuse,p).rgb*2.;
 c+=texture2D(tDiffuse,p+d).rgb+texture2D(tDiffuse,p-d).rgb;
 d.x=-d.x;c+=texture2D(tDiffuse,p+d).rgb+texture2D(tDiffuse,p-d).rgb;
 gl_FragColor=vec4(min(c/6.,vec3(3.)),.04+.6*f);
 #endif
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
mirror.visible=false;scene.add(mirror)
function floorReflection(){
 const {x,y,z}=camera.position
 mirror.visible=mode==='walk'&&(gallery||(y>5.65&&x>6.8&&x<32.8&&Math.abs(z)<4.2))
 if(!mirror.visible)return
 if(!gallery){mirror.scale.set(25.72,8.31,1);mirror.position.set(19.89,4.077,0)}
 else if(x< -4.4||x>48.4){mirror.scale.set(2.86,24,1);mirror.position.set(x<0?-5.5:49.5,4.054,0)}
 else{mirror.scale.set(52,2.87,1);mirror.position.set(22,4.054,-13.51)}
}

// One offscreen camera for nearby vertical panes. Coplanar windows share the same picture.
// Keep the real boxes and their frames. The reflector itself never enters the scene or the light atlas.
const panes=[],paneMap={value:null},paneMatrix={value:new T.Matrix4()},panePlane={value:new T.Vector4(0,0,0,1000)}
let paneCamera
function indexPane(o){
 const silver=o.material===M.mirror
 if(!silver&&o.material!==clearGlass)return
 if(!silver)o.castShadow=false
 if(!POST||!o.isInstancedMesh)return
 const g=o.geometry,t=new T.Matrix4()
 if(!g.boundingBox)g.computeBoundingBox()
 for(let i=0;i<o.count;i++){
  o.getMatrixAt(i,t);t.premultiply(o.matrixWorld)
  const box=g.boundingBox.clone().applyMatrix4(t),size=box.getSize(new T.Vector3()),axis=size.x<size.z?'x':'z'
  if(size[axis]>.035||Math.max(size.x,size.z)<.2)continue
  panes.push({o,box,axis,centre:box.getCenter(new T.Vector3()),area:Math.max(size.x,size.z)*size.y,silver})
 }
}
const paneShader=`
 uniform sampler2D paneMap;uniform mat4 paneMatrix;uniform vec4 panePlane;
 vec3 paneLight(vec3 p,vec3 n,vec3 fallback){
  float gap=abs(dot(panePlane,vec4(p,1.)));
  if(gap>.003||dot(panePlane.xyz,n)<.94)return fallback;
  vec4 q=paneMatrix*vec4(p,1.);
  return mix(fallback,texture2DProj(paneMap,q).rgb,1.-smoothstep(.001,.003,gap));
 }
`
function shadePane(m,silver){
 const compile=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>key+'-pane'
 m.onBeforeCompile=function(s,r){
  compile.call(this,s,r)
  Object.assign(s.uniforms,{paneMap,paneMatrix,panePlane})
  s.fragmentShader=paneShader+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 wn=inverseTransformDirection(normal,viewMatrix);
   vec3 wp=cameraPosition-inverseTransformDirection(normalize(vViewPosition),viewMatrix)*length(vViewPosition);
   ${silver?'outgoingLight=paneLight(wp,wn,outgoingLight)*vec3(.91,.95,.96);':`
   // Two air/glass interfaces. The transmitted background comes from ordinary alpha blending.
   float f=.04+.96*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),5.);
   float reflected=2.*f/(1.+f);
   diffuseColor.a=reflected+.065*(1.-reflected);
   vec3 paneRadiance=paneLight(wp,wn,reflectedLight.indirectSpecular/max(f,.04));
   outgoingLight=(paneRadiance*reflected+.065*(1.-reflected)*diffuseColor.rgb)/diffuseColor.a+reflectedLight.directSpecular;
   `}
   #include <opaque_fragment>`)
 }
}
function reflectPane(){
 if(!POST||mode!=='walk'||lake.visible||covered)return
 let best,score=0
 const eye=camera.position
 for(const p of panes){
  if(!p.o.visible||!p.o.parent.visible||!seen.intersectsBox(p.box))continue
  const d=p.centre.distanceTo(eye),across=Math.abs(eye[p.axis]-p.centre[p.axis])
  if(d>5||across<.1)continue
  const weight=p.area*across/(d*d*d)*(p.silver?6:1)
  if(weight>score){best=p;score=weight}
 }
 if(!best||score<.12)return
 const {centre,axis,box}=best,sign=eye[axis]>centre[axis]?1:-1
 if(!paneCamera){
  paneCamera=new Reflector(mirror.geometry,{textureWidth:768,textureHeight:480,multisample:0,clipBias:.0001})
  paneCamera.getReflectionCamera(camera).layers.set(4)
 }
 const m=paneCamera
 m.position.copy(centre);m.position[axis]=(sign>0?box.max:box.min)[axis]
 m.rotation.y=axis==='x'?sign*Math.PI/2:sign>0?0:Math.PI;m.updateMatrixWorld()
 // Clip the reflected view to the neighbourhood, using the same cheaper detail as a floor reflection.
 const restore=[],plane=m.position[axis],limit=best.silver?9:18
 for(const p of parts)if(p.o.visible&&p.o.layers.isEnabled(4)){
  const bounds=p.box
  turned.copy(bounds)
  turned.min[axis]=2*plane-bounds.max[axis];turned.max[axis]=2*plane-bounds.min[axis]
  if(p.o.material===clearGlass||p.o.material===M.mirror||p.size<3||!seen.intersectsBox(turned)||bounds.distanceToPoint(centre)>limit){restore.push([p.o,p.o.geometry]);p.o.visible=false}
  else if(p.full){restore.push([p.o,p.o.geometry]);p.o.geometry=p.size<60?p.low:p.mid}
 }
 try{m.onBeforeRender(renderer,scene,camera)}finally{for(const [o,g] of restore){o.visible=true;o.geometry=g}}
 paneMatrix.value.copy(m.matrixWorld).invert().premultiply(m.material.uniforms.textureMatrix.value)
 panePlane.value.set(0,0,0,-sign*m.position[axis]);panePlane.value[axis]=sign
 paneMap.value=m.getRenderTarget().texture
}
