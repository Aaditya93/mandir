// Cycles equirectangular projections. The middle ray matches the named Blender camera.
const stops=[
 ['gallery','Upper gallery',39,5.68,-13.32,Math.atan2(15,-13.32),.06],
 ['boat','Temple deck',40,5.05,4.2,Math.atan2(21,4.2),.13],
 ['hall','Mandapa',25.74,5.707,0,Math.PI/2,.035],
 ['garden','Garden court',102,1.65,-2,Math.atan2(5,12),.16],
 ['court','Courtyard',45,26,37,Math.atan2(23,37),-.41]
].filter(v=>v[0] in panoramaFiles)
let activeStop=0,panorama=false,loaded=null
const sphereScene=new T.Scene(),screenCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
let detailImage=null,requestId=0
const params={detail:{value:null},detailTilt:{value:0},enabled:{value:0},pano:{value:null},basis:{value:new T.Matrix3()},invProj:{value:camera.projectionMatrixInverse}}
const panoramaShader=new T.ShaderMaterial({uniforms:params,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 screen; void main(){screen=position.xy; gl_Position=vec4(screen,0.,1.);}',
 fragmentShader:`varying vec2 screen;uniform sampler2D pano,detail;uniform float enabled,detailTilt;uniform mat3 basis;uniform mat4 invProj;
 void main(){
 vec3 ray=normalize(basis*(invProj*vec4(screen,1.,1.)).xyz);
 vec2 uv=vec2(.5+atan(ray.x,-ray.z)/6.283185307,.5+asin(clamp(ray.y,-1.,1.))/3.141592654);
 // Wrap longitude gradients across the panorama seam to avoid a blurred vertical line.
 vec2 dx=dFdx(uv),dy=dFdy(uv);
 dx.x-=round(dx.x);dy.x-=round(dy.x);
 gl_FragColor=textureGrad(pano,uv,dx,dy);
 if(enabled>.5){
 float c=cos(detailTilt),s=sin(detailTilt);
 vec3 v=vec3(ray.x,c*ray.y+s*ray.z,-s*ray.y+c*ray.z);
 vec2 pixel=.5+v.xy*vec2(1.,1.6)*(16.8/36.)/max(.0001,-v.z);
 vec2 edge=min(pixel,1.-pixel);
 float mask=smoothstep(.008,.075,min(edge.x,edge.y));
 if(v.z<0.&&mask>0.)gl_FragColor=mix(gl_FragColor,texture2D(detail,pixel),mask);
 }
 #include <colorspace_fragment>
 }`})
sphereScene.add(new T.Mesh(new T.PlaneGeometry(2,2),panoramaShader))
function showSphere(){
 params.basis.value.setFromMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,yaw-stops[activeStop][5],0,'YXZ')))
 renderer.render(sphereScene,screenCam)
}
function leaveTour(){
 ++requestId;params.detail.value=null;detailImage?.dispose();detailImage=null;params.enabled.value=0;panorama=false;document.body.classList.remove('tour')
 if(loaded){loaded.dispose();loaded=null;params.pano.value=null}
}
function stopAt(i){
 fade()
 resetMotion()
 activeStop=(i+stops.length)%stops.length
 const [key,title,x,y,z,angle,tilt]=stops[activeStop]
 panorama=true;mode='walk';controls.enabled=false;gallery=key==='gallery'
 document.body.classList.remove('walk');document.body.classList.add('tour')
 camera.position.set(x,y,z);camera.fov=homeFov();camera.updateProjectionMatrix()
 pitch=tilt;yaw=angle;look()
 $('level').textContent=title;$('meta').textContent='Ray-traced 360°'
 say('Drag to look around  ·  Scroll to zoom')
 $('continue').textContent=key==='court'?'Orbit in 3D':'Walk from here'
 for(let j=0;j<stops.length;j++)$('spot'+j).classList.toggle('active',j===activeStop)
 const id=++requestId
 const loader=new T.TextureLoader()
 const load=source=>loader.loadAsync('data:image/jpeg;base64,'+source)
 Promise.all([load(panoramaFiles[key]),detailFiles[key]?load(detailFiles[key]).catch(()=>null):null]).then(([img,sharp])=>{
  if(id!==requestId){img.dispose();sharp?.dispose();return}
  loaded?.dispose();detailImage?.dispose()
  img.colorSpace=T.SRGBColorSpace;img.wrapS=T.RepeatWrapping;img.anisotropy=4
  if(sharp){sharp.colorSpace=T.SRGBColorSpace;sharp.anisotropy=4}
  params.pano.value=loaded=img;params.detail.value=detailImage=sharp
  params.detailTilt.value=tilt;params.enabled.value=sharp?1:0;dirty=true
 }).catch(()=>{if(id===requestId)resumeWalk()})
}
function resumeWalk(){
 const [key,,x,y,z]=stops[activeStop],angle=yaw,tilt=pitch,fov=camera.fov
 if(key==='court'){change('orbit');return}
 if(key==='garden')$('garden').click()
 else if(key==='gallery')$('gf').click()
 else change('walk')
 camera.fov=fov;camera.updateProjectionMatrix();camera.position.set(x,y,z);yaw=angle;pitch=tilt;look();locationLabel()
}
stops.forEach(([name,title],i)=>{
 const el=document.createElement('button');el.id='spot'+i;el.textContent=title;el.onclick=()=>stopAt(i);$('spots').appendChild(el)
})
$('continue').onclick=resumeWalk
$('tour').onclick=()=>stopAt(activeStop)
$('reset').onclick=()=>panorama?stopAt(activeStop):change(mode)
window.addEventListener('keydown',e=>{
 if(!panorama||document.querySelector('dialog[open]'))return
 if(['KeyW','KeyA','KeyS','KeyD'].includes(e.code))resumeWalk()
 if(e.code==='ArrowLeft'||e.code==='ArrowRight')stopAt(activeStop+(e.code==='ArrowLeft'?-1:1))
})
