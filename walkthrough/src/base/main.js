import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import floors from './walls.json'
const $=s=>document.getElementById(s), scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true}),canvas=renderer.domElement
document.body.prepend(canvas)
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.shadowMap.autoUpdate=false
scene.background=new T.Color(0xeeeade)
scene.fog=new T.FogExp2(0xeeeade,.0038)
const camera=new T.PerspectiveCamera(36,1,.04,700),controls=new OrbitControls(camera,canvas)
controls.maxPolarAngle=1.51
controls.minDistance=5
controls.maxDistance=190
const sun=new T.DirectionalLight(0xfff4de,2.7)
sun.castShadow=true
sun.target.position.set(18,0,0)
scene.add(sun,sun.target,new T.HemisphereLight(0xfffaff,0xc9b89d,1.55))
Object.assign(sun.shadow.camera,{left:-56,right:56,top:49,bottom:-49,near:1,far:190})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(4096,4096)
sun.shadow.normalBias=.022
sun.shadow.bias=-.00008
sun.shadow.radius=3
function lighting(x){sun.position.set(x,49,-38);renderer.shadowMap.needsUpdate=true}
lighting(-34)
function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'))
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
const stone=texture(512,512,c=>{
 c.fillStyle='#f7f4ef';c.fillRect(0,0,512,512)
 c.fillStyle='rgb(91,73,48)';for(let i=0;i<90000;i++){c.globalAlpha=Math.random()*.12;c.fillRect(Math.random()*512,Math.random()*512,2,1)}
 c.globalAlpha=1
})
stone.wrapS=stone.wrapT=T.RepeatWrapping
function surface(color,map=stone){return new T.MeshStandardMaterial({color,map,roughness:.78,bumpMap:map,bumpScale:.015})}
const ivory=surface(0xefe0c8),base=surface(0xe6dbca),teal=surface(0x44877f),line=new T.MeshBasicMaterial({color:0xfff5cb})
function plane(parent,x,y,z,w,d,m){
 let o=new T.Mesh(new T.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.receiveShadow=true;parent.add(o);return o
}
const ground=stone.clone();ground.repeat.set(140,140)
plane(scene,0,-.015,0,700,700,surface(0xe2dccc,ground))
function box(parent,x,y,z,w,h,d,m){
 let o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o
}
const slabs=[[-24.14,-9.34,-16.45,20.25],[-16.45,-11.38,-11.15,2.28],[-14.5,2.28,-3.2,18.29],[-11.2,-13.8,23.25,-3.74],[-3.35,-3.75,39.33,-.85],[23.2,-17.9,39.35,-3.73],[39.32,-17,45.86,-.86],[44.85,-19.4,58.24,-16.9],[45.86,-.9,60.15,18.55],[49,-23,60.15,0],[51.55,-26,60.15,-22.9]]
const shade=texture(128,128,c=>{for(let i=0;i<64;i++){c.fillStyle='rgba(52,32,15,'+.16*(1-i/64)**3+')';c.fillRect(0,63-i,128,1);c.fillRect(0,64+i,128,1)}})
const groups=floors.map((walls,n)=>{
 const g=new T.Group();scene.add(g)
 slabs.forEach(([x,z,X,Z],i)=>box(g,(x+X)/2,.22+i*.0003,(z+Z)/2,X-x,.45,Z-z,base))
 const blocks=new T.InstancedMesh(new T.BoxGeometry(),ivory,walls.length)
 const ao=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),walls.length)
 const tmp=new T.Object3D()
 walls.forEach(([x,z,X,Z],i)=>{
 const w=X-x,d=Z-z,low=(z>=-4&&z<0&&x>=-3.21&&w>10)||(x>=45.7&&x<46&&d>12),h=low?1.45:3.65
 tmp.position.set((x+X)/2,h/2,(z+Z)/2);tmp.scale.set(w,h,d);tmp.rotation.set(0,0,0);tmp.updateMatrix();blocks.setMatrixAt(i,tmp.matrix)
 tmp.position.y=.463;tmp.rotation.set(-Math.PI/2,0,w>d?0:Math.PI/2);tmp.scale.set(Math.max(w,d),.95,1);tmp.updateMatrix();ao.setMatrixAt(i,tmp.matrix)
 })
 blocks.castShadow=blocks.receiveShadow=true;g.add(blocks,ao)
 return g
})
const W=45.72,D=18.288
const tile=stone.clone();tile.repeat.set(10,4);teal.map=tile
plane(scene,W/2,.001,D/2,W,D,teal)
const grid=new T.MeshBasicMaterial({color:0xcbe1d7,transparent:true,opacity:.21})
for(let i=1;i<30;i++)plane(scene,i*1.524,.005,D/2,.018,D,grid)
for(let i=1;i<12;i++)plane(scene,W/2,.005,i*1.524,W,.018,grid)
function label(str,x,z,w,h,rot=0,serif=false){
 const map=texture(2048,Math.round(2048*h/w),c=>{
 c.fillStyle='#fffae4';c.textAlign='center';c.textBaseline='middle';c.font=(serif?'normal ':'500 ')+Math.floor(c.canvas.height*.79)+(serif?'px Georgia':'px Arial')
 c.fillText(str,1024,c.canvas.height/2,1980)})
 const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
 plane(scene,x,.027,z,w,h,m).rotation.z=rot
}
label('Proposed Jain Derasar',W/2,8.25,23,2.6,0,true)
label('F O O T P R I N T    O N L Y',W/2,10.75,11,.94)
for(let a of [0,1]){
 const L=a?D:W
 function rule(x,z,w,d){plane(scene,a?z:x,.018,a?x:z,a?d:w,a?w:d,line)}
 for(let k of [1,L-1])rule(k,1,.044,.7)
 let gap=a?6:7
 for(let k of [1,L/2+gap/2])rule(k+(L/2-1-gap/2)/2,1,L/2-1-gap/2,.03)
 label(a?'60′  /  18.29 m':'150′  /  45.72 m',a?1:L/2,a?L/2:1,gap-.45,1.04,a?Math.PI/2:0)
}
const passage=stone.clone();passage.repeat.set(15,3)
plane(scene,W/2,.001,D+4.572,W,9.144,surface(0xf6eddc,passage))
const ink=new T.MeshBasicMaterial({color:0x635540,transparent:true,opacity:.2})
for(let i=0;i<=30;i++)plane(scene,i*1.524,.007,D+4.572,.018,9.144,ink)
for(let i=0;i<=6;i++)plane(scene,W/2,.007,D+i*1.524,W,.018,ink)
let mode,floor=0,yaw=0,pitch=0,drag,keys={},dirty=true
function level(n){
 floor=n;groups.forEach((g,i)=>g.visible=n===i)
 $('level').textContent=n?'First floor':'Ground floor'
 $('gf').classList.toggle('active',!n);$('ff').classList.toggle('active',!!n)
 renderer.shadowMap.needsUpdate=dirty=true
}
function change(m){
 mode=m;const walk=m==='walk',plan=m==='plan'
 document.body.classList.toggle('walk',walk)
 for(let name of ['orbit','walk','plan'])$(name).classList.toggle('active',m===name)
 controls.enabled=!walk;controls.enableRotate=!plan;controls.maxPolarAngle=plan?.0001:1.51
 controls.maxDistance=plan?1200:460
 controls.minDistance=plan?18:5
 controls.mouseButtons.LEFT=plan?T.MOUSE.PAN:T.MOUSE.ROTATE
 camera.near=walk?.035:1.3;scene.fog.density=plan?0:.002;camera.fov=walk?70:plan?14:36
 camera.updateProjectionMatrix()
 if(walk){level(0);yaw=-.62;pitch=-.17;camera.position.set(5,1.65,24);look()}
 else{
 controls.target.set(19,0,3)
 const dist=Math.max(plan?284:78,(plan?381:132)/camera.aspect)
 camera.position.copy(controls.target).addScaledVector(plan?new T.Vector3(0,1,.00005):new T.Vector3(.30,.73,.67).normalize(),dist)
 controls.update()
 }
 $('hint').textContent=walk?'WASD or arrows to walk  ·  Drag to look  ·  Scroll to zoom':plan?'Drag to pan  ·  Scroll to zoom':'Drag to orbit  ·  Right-drag to pan  ·  Scroll to zoom'
 $('meta').textContent=walk?'Eye level · 1.65 m':'Site study · PDF'
 dirty=true
}
function look(){camera.rotation.set(pitch,yaw,0,'YXZ');dirty=true}
function zoom(f){
 if(mode==='walk'){camera.fov=T.MathUtils.clamp(camera.fov*f,24,95);camera.updateProjectionMatrix()}
 else{camera.position.sub(controls.target).multiplyScalar(f).add(controls.target);controls.update()}
 dirty=true
}
for(let name of ['orbit','plan','walk'])$(name).onclick=()=>change(name)
$('gf').onclick=()=>level(0);$('ff').onclick=()=>{if(mode==='walk')change('orbit');level(1)}
$('source').onclick=()=>$('map').showModal();$('info').onclick=()=>$('notes').showModal()
$('reset').onclick=()=>change(mode);$('plus').onclick=()=>zoom(.82);$('minus').onclick=()=>zoom(1.22)
$('sun').onclick=()=>{lighting(sun.position.x<0?78:-34);dirty=true}
canvas.onpointerdown=e=>{if(mode==='walk'){drag=e;canvas.setPointerCapture(e.pointerId)}}
canvas.onlostpointercapture=()=>drag=null
canvas.onpointermove=e=>{if(mode==='walk'&&drag){yaw-=(e.clientX-drag.clientX)*.004;pitch=T.MathUtils.clamp(pitch-(e.clientY-drag.clientY)*.004,-1.56,1.56);drag=e;look()}}
canvas.addEventListener('wheel',e=>{if(mode==='walk')zoom(Math.exp(e.deltaY*.001))},{passive:true})
onkeydown=e=>keys[e.code]=true;onkeyup=e=>keys[e.code]=false;onblur=()=>{keys={}}
for(let el of document.querySelectorAll('[data-key]')){
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys[el.dataset.key]=true}
 el.onlostpointercapture=()=>keys[el.dataset.key]=false
}
function free(x,z){return x>-26&&x<63&&z>-28&&z<29&&!floors[0].some(([a,b,c,d])=>x>a-.23&&x<c+.23&&z>b-.23&&z<d+.23)}
controls.addEventListener('change',()=>dirty=true)
let last=0
function frame(t){
 const dt=Math.min(.05,(t-last)/1000);last=t
 if(mode==='walk'&&!document.querySelector('dialog[open]')){
 const f=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown)),r=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))
 if(f||r){
 const p=camera.position,v=dt*(keys.ShiftLeft?3.8:1.65)/Math.hypot(f,r)
 const x=p.x+v*(r*Math.cos(yaw)-f*Math.sin(yaw)),z=p.z-v*(f*Math.cos(yaw)+r*Math.sin(yaw))
 if(free(x,p.z))p.x=x
 if(free(p.x,z))p.z=z
 p.y=1.65+(slabs.some(([a,b,c,d])=>p.x>a&&p.x<c&&p.z>b&&p.z<d)?.45:0)
 $('level').textContent=p.x>=0&&p.x<W&&p.z>=0&&p.z<D?'Derasar footprint':p.z>=D&&p.x>=0&&p.x<W?'Open passage':'Ground floor'
 dirty=true
 }
 }
 if(dirty){renderer.render(scene,camera);dirty=false}
 requestAnimationFrame(frame)
}
onresize=()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);dirty=true}
onresize();level(0);change('orbit');frame(0)
