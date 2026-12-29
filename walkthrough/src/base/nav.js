// Navigation and on-demand rendering. Nothing is drawn while the view is still.
let sceneReady=false,queued=false,last=0,settleTimer
const lookAim={yaw:0,pitch:0},glide={x:0,y:0},pointers=new Map()
let fovAim=null,pinch=0,press=null,forward=0,side=0,rising=false,path=null,spin=0,mouseLook=false
const TAU=Math.PI*2,clamp=T.MathUtils.clamp
const homeFov=()=>innerWidth<innerHeight?82:panorama?65:70
function invalidate(){if(!queued){queued=true;requestAnimationFrame(frame)}}
controls.addEventListener('change',invalidate)
controls.enableDamping=true;controls.dampingFactor=.09;controls.zoomToCursor=true
function resetMotion(){
 forward=side=glide.x=glide.y=spin=last=0;path=null;press=null;fovAim=null;pinch=0;pointers.clear();rising=false;hideMarker()
 lookAim.yaw=yaw;lookAim.pitch=pitch
}
// Camera jumps clear any leftover easing.
function look(){lookAim.yaw=yaw;lookAim.pitch=pitch;camera.rotation.set(pitch,yaw,0,'YXZ');invalidate()}
function zoom(f){
 if(mode==='walk')fovAim=clamp((fovAim??camera.fov)*f,18,88)
 else{camera.position.sub(controls.target).multiplyScalar(f).add(controls.target);controls.update()}
 invalidate()
}
const perPixel=()=>camera.fov*Math.PI/180/innerHeight
function turnBy(dx,dy){
 lookAim.yaw+=dx*perPixel()*1.15;lookAim.pitch=clamp(lookAim.pitch+dy*perPixel()*1.15,-1.5,1.5);invalidate()
}
canvas.style.touchAction='none'
canvas.addEventListener('pointerdown',e=>{
 if(mode!=='walk'||mouseLook)return
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);glide.x=glide.y=0
 press=pointers.size===1&&e.button===0?{x:e.clientX,y:e.clientY,t:e.timeStamp,moved:false}:null
 pinch=0;document.body.classList.add('dragging')
})
canvas.addEventListener('pointermove',e=>{
 if(mode!=='walk')return
 if(mouseLook){turnBy(-e.movementX,-e.movementY);return}
 const p=pointers.get(e.pointerId)
 if(!p){if(e.pointerType==='mouse')hover(e.clientX,e.clientY);return}
 const dx=e.clientX-p[0],dy=e.clientY-p[1]
 if(pointers.size===2){
  p[0]=e.clientX;p[1]=e.clientY
  const [a,b]=[...pointers.values()],gap=Math.hypot(a[0]-b[0],a[1]-b[1])
  if(pinch)zoom(pinch/gap);pinch=gap;return
 }
 if(press&&!press.moved){
  if(Math.hypot(e.clientX-press.x,e.clientY-press.y)<5)return
  press.moved=true;hideMarker()
 }
 p[0]=e.clientX;p[1]=e.clientY
 turnBy(dx,dy)
 const dt=Math.max(4,e.timeStamp-(press?.last??e.timeStamp-16));if(press)press.last=e.timeStamp
 glide.x+=(dx/dt-glide.x)*.35;glide.y+=(dy/dt-glide.y)*.35
})
function release(e){
 if(!pointers.delete(e.pointerId))return
 if(!pointers.size)document.body.classList.remove('dragging')
 if(press&&!press.moved&&e.type==='pointerup'&&e.timeStamp-press.t<450)walkTo(e.clientX,e.clientY)
 // Only carry on turning when the pointer was still moving at release.
 if(!press?.moved||e.timeStamp-(press.last??0)>60)glide.x=glide.y=0
 press=null;invalidate()
}
canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release)
canvas.addEventListener('pointerleave',()=>{hideMarker();invalidate()})
canvas.addEventListener('wheel',e=>{
 if(mode!=='walk')return
 e.preventDefault();zoom(Math.exp(clamp(e.deltaY*(e.deltaMode?16:1),-120,120)*(e.ctrlKey?.008:.0016)))
},{passive:false})
const typing=()=>document.querySelector('dialog[open]')
onkeydown=e=>{
 if(typing()||e.metaKey||e.ctrlKey||e.altKey)return
 if(/^Arrow|Space/.test(e.code))e.preventDefault()
 keys[e.code]=true
 if(e.repeat)return
 if(e.code==='KeyM')$('minimap').classList.toggle('off')
 if(e.code==='KeyF')toggleMouse()
 invalidate()
}
onkeyup=e=>{keys[e.code]=false;invalidate()}
onblur=()=>{keys={};if(mode)resetMotion();invalidate()}
for(const el of document.querySelectorAll('[data-key]')){
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys[el.dataset.key]=true;invalidate()}
 el.onlostpointercapture=()=>{keys[el.dataset.key]=false}
}
function toggleMouse(){
 if(document.pointerLockElement){document.exitPointerLock();return}
 if(mode!=='walk')return
 Promise.resolve(canvas.requestPointerLock()).catch(()=>{})
}
document.addEventListener('pointerlockchange',()=>{
 mouseLook=document.pointerLockElement===canvas;$('mouselook').classList.toggle('active',mouseLook);hideMarker()
 if(mouseLook)say('Move the mouse to look  ·  WASD to walk  ·  Esc to release')
})
$('mouselook').onclick=toggleMouse
$('source').onclick=()=>$('map').showModal();$('info').onclick=()=>$('notes').showModal()
$('plus').onclick=()=>zoom(.8);$('minus').onclick=()=>zoom(1.25)
let sayTimer
function say(text){
 $('hint').textContent=text;document.body.classList.remove('hidehint');clearTimeout(sayTimer)
 sayTimer=setTimeout(()=>document.body.classList.add('hidehint'),5200)
}

// Click to walk. The floor is analytic, so picking and routing never touch the render geometry.
const ray=new T.Vector3()
function pick(cx,cy){
 if(!sceneReady||panorama||mode!=='walk')return null
 ray.set(cx/innerWidth*2-1,1-cy/innerHeight*2,.5).unproject(camera).sub(camera.position).normalize()
 if(ray.y>-.015)return null
 const o=camera.position;let x=o.x,z=o.z,h=height(x,z)
 for(let t=.3;t<70;t+=.06){
  const nx=o.x+ray.x*t,nz=o.z+ray.z*t,ny=o.y+ray.y*t,nh=height(nx,nz)
  if(ny<=nh+.01)return free(nx,nz,nx,nz)?{x:nx,z:nz,y:nh}:near(nx,nz)
  // Stop at the first pillar, wall or building in front of the floor.
  if(ny<nh+3.2&&blocked(nx,nz))return near(x,z)
  x=nx;z=nz;h=nh
 }
 return null
}
function near(x,z){
 for(let r=.15;r<1.1;r+=.15)for(let i=0;i<12;i++){
  const u=x+r*Math.cos(i*TAU/12),v=z+r*Math.sin(i*TAU/12)
  if(free(u,v,u,v))return {x:u,z:v,y:height(u,v)}
 }
 return null
}
let marker=null
function hideMarker(){if(marker)marker.visible=false}
function hover(cx,cy){
 if(path||!sceneReady||panorama)return
 const p=pick(cx,cy);canvas.style.cursor=p?'pointer':'grab'
 if(!p){if(marker?.visible){hideMarker();invalidate()}return}
 showMarker(p,.55);invalidate()
}
function showMarker(p,opacity){
 if(!marker){
  marker=new T.Mesh(new T.RingGeometry(.2,.255,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,toneMapped:false}))
  marker.renderOrder=5;scene.add(marker)
 }
 marker.visible=true;marker.position.set(p.x,p.y+.035,p.z);marker.material.opacity=opacity
}
const clear=(a,b,c,d)=>{
 const n=Math.ceil(Math.hypot(c-a,d-b)/.07);let x=a,z=b
 for(let i=1;i<=n;i++){const u=a+(c-a)*i/n,v=b+(d-b)*i/n;if(!free(u,v,x,z))return false;x=u;z=v}
 return true
}
function route(a,b){
 if(clear(a.x,a.z,b.x,b.z))return [b]
 // A* over a 25 cm grid with a binary heap.
 const G=.25,W=800,key=(i,j)=>(i+200)*W+j+400,cost=new Map(),from=new Map(),heap=[]
 const gx=Math.round((b.x-a.x)/G),gz=Math.round((b.z-a.z)/G),h=(i,j)=>{const u=Math.abs(i-gx),v=Math.abs(j-gz);return Math.max(u,v)+.414*Math.min(u,v)}
 const push=n=>{let i=heap.push(n)-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=n[0])break;heap[i]=heap[p];i=p}heap[i]=n}
 const pop=()=>{const top=heap[0],n=heap.pop();if(heap.length){let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=n[0])break;heap[i]=heap[c];i=c}heap[i]=n}return top}
 const K=(i,j)=>(i+1000)*4096+j+1000
 cost.set(K(0,0),0);push([h(0,0),0,0]);let end=null
 while(heap.length&&cost.size<260000){
  const [,i,j]=pop(),k=K(i,j),c=cost.get(k)
  if(Math.abs(i-gx)<=1&&Math.abs(j-gz)<=1){end=k;break}
  const x=a.x+i*G,z=a.z+j*G
  for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
   if(!u&&!v)continue
   const q=K(i+u,j+v),n=c+(u&&v?1.414:1)
   if(n>=(cost.get(q)??Infinity))continue
   if(!free(x+u*G,z+v*G,x,z)||!free(x+u*G/2,z+v*G/2,x,z))continue
   cost.set(q,n);from.set(q,k);push([n+h(i+u,j+v),i+u,j+v])
  }
 }
 if(end===null)return null
 const pts=[b];for(let k=end;k!==undefined;k=from.get(k)){pts.push({x:a.x+(Math.floor(k/4096)-1000)*G,z:a.z+(k%4096-1000)*G})}
 pts.reverse()
 // Pull the route tight between corners.
 const out=[];let i=0
 while(i<pts.length-1){
  let j=Math.min(pts.length-1,i+90);while(j>i+1&&!clear(pts[i].x,pts[i].z,pts[j].x,pts[j].z))j--
  out.push(pts[j]);i=j
 }
 return out
}
function walkTo(cx,cy){const p=pick(cx,cy);if(p)travel(p)}
function travel(p){
 const r=route({x:camera.position.x,z:camera.position.z},p)
 if(!r){say('No walking route to that spot');return false}
 let l=0,q=camera.position;for(const n of r){l+=Math.hypot(n.x-q.x,n.z-q.z);q=n}
 path={points:r,speed:clamp(l/3.2,1.7,5.5),steer:true,stall:0};showMarker({...p,y:p.y??height(p.x,p.z)},.9);invalidate();return true
}
function fade(){const f=$('fade');f.classList.remove('run');void f.offsetWidth;f.classList.add('run')}

function frame(t){
 queued=false
 const dt=last&&t-last<160?Math.min(.05,(t-last)/1000):1/60
 // Half rate on 120 Hz displays keeps the GPU cool with no visible cost.
 if(last&&t-last<12){invalidate();return}
 const gap=t-last;last=t
 const live=mode==='walk',walk=live&&!panorama&&sceneReady&&!typing()
 let busy=false
 if(live){
  if(!pointers.size&&(glide.x||glide.y)){
   turnBy(glide.x*dt*1000,glide.y*dt*1000)
   const k=Math.exp(-dt*7);glide.x*=k;glide.y*=k
   if(Math.hypot(glide.x,glide.y)<.012)glide.x=glide.y=0
   busy=true
  }
  const turn=typing()?0:Number(!!(keys.KeyQ||!panorama&&keys.ArrowLeft))-Number(!!(keys.KeyE||!panorama&&keys.ArrowRight))
  spin+=(turn*1.7-spin)*(1-Math.exp(-dt*10));if(!turn&&Math.abs(spin)<.01)spin=0
  if(spin){lookAim.yaw+=spin*dt;busy=true}
  if(walk)busy=move(dt)||busy
  const k=1-Math.exp(-dt*26),a=lookAim.yaw-yaw,b=lookAim.pitch-pitch
  if(Math.abs(a)+Math.abs(b)>.00015){yaw+=a*k;pitch+=b*k;busy=true}else{yaw=lookAim.yaw;pitch=lookAim.pitch}
  camera.rotation.set(pitch,yaw,0,'YXZ')
  if(fovAim!==null){
   const d=fovAim-camera.fov;camera.fov+=d*(1-Math.exp(-dt*13))
   if(Math.abs(d)<.04){camera.fov=fovAim;fovAim=null}else busy=true
   camera.updateProjectionMatrix()
  }
 }else if(controls.enabled&&controls.update())busy=true
 if(panorama){if(loaded)showSphere();if(busy)invalidate();return}
 if(!sceneReady)return
 if(busy){pace(gap);invalidate()}
 clearTimeout(settleTimer)
 if(busy&&quality<1)settleTimer=setTimeout(()=>{sharpen=true;invalidate()},200)
 const full=sharpen||!busy;sharpen=false
 setQuality(full?1:quality)
 draw();drawMap()
 document.body.classList.remove('loading')
}
// Full resolution is the normal state. Only sustained slow frames lower it, and only during movement.
let quality=Math.min(1,1.6/baseRatio()),sharpen=false,slow=0,quick=0,applied=0
function pace(gap){
 if(gap>120)return
 if(gap>26){slow++;quick=0}else{slow=Math.max(0,slow-.4);quick++}
 const floor=Math.min(1,.88/baseRatio())
 if(slow>5&&quality>floor){quality=Math.max(floor,quality*(gap>40?.76:.88));slow=0;quick=0}
 if(quick>260&&quality<1){quality=Math.min(1,quality*1.08);quick=0}
}
function baseRatio(){return Math.min(devicePixelRatio,2,Math.sqrt(5200000/(innerWidth*innerHeight)))}
function setQuality(q){
 const r=baseRatio()*q
 if(Math.abs(r-applied)<.001)return
 applied=r;renderer.setPixelRatio(r)
}
const step=new T.Vector2()
function move(dt){
 const p=camera.position
 let f=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown)),r=Number(!!keys.KeyD)-Number(!!keys.KeyA)
 const fast=keys.ShiftLeft||keys.ShiftRight
 if(f||r){
  if(path){path=null;hideMarker()}
  // Return from a zoomed view, since walking through a telephoto lens is disorienting.
  if(camera.fov<homeFov()-12)fovAim=homeFov()
 }
 let speed=(fast?4.6:2.3)/Math.max(1,Math.hypot(f,r)),wx=0,wz=0
 if(path){
  let n=path.points[0],dx=n.x-p.x,dz=n.z-p.z,d=Math.hypot(dx,dz)
  if(d<(path.points.length>1?.3:.06)){path.points.shift();n=path.points[0]}
  if(!n){path=null;hideMarker()}
  else{
   dx=n.x-p.x;dz=n.z-p.z;d=Math.hypot(dx,dz)||1
   const v=path.points.length>1?path.speed:Math.min(path.speed,.35+d*2.6)
   wx=dx/d*v;wz=dz/d*v
   if(press?.moved)path.steer=false
   if(path.steer&&(path.points.length>1||d>1.2)){
    let a=Math.atan2(-dx,-dz)-lookAim.yaw;a-=TAU*Math.round(a/TAU)
    lookAim.yaw+=a*(1-Math.exp(-dt*2.6));lookAim.pitch+=(.02-lookAim.pitch)*(1-Math.exp(-dt*1.4))
   }
   if(camera.fov<homeFov()-12)fovAim=homeFov()
  }
 }
 const ax=path?wx:speed*(r*Math.cos(yaw)-f*Math.sin(yaw)),az=path?wz:-speed*(f*Math.cos(yaw)+r*Math.sin(yaw))
 const ease=1-Math.exp(-dt*(f||r||path?11:16))
 forward+=(ax-forward)*ease;side+=(az-side)*ease
 if(!(f||r||path)&&Math.hypot(forward,side)<.02)forward=side=0
 if(!forward&&!side&&!rising)return false
 const n=Math.max(1,Math.ceil(Math.hypot(forward,side)*dt/.05)),dx=forward*dt/n,dz=side*dt/n,sx=p.x,sz=p.z
 for(let i=0;i<n;i++){
  if(free(p.x+dx,p.z+dz,p.x,p.z)){p.x+=dx;p.z+=dz}
  else if(dx&&free(p.x+dx,p.z,p.x,p.z))p.x+=dx
  else if(dz&&free(p.x,p.z+dz,p.x,p.z))p.z+=dz
  else slip(p,dx,dz)
 }
 if(path&&Math.hypot(p.x-sx,p.z-sz)<.2*Math.hypot(forward,side)*dt){if(++path.stall>25){path=null;hideMarker()}}
 const eye=1.65+height(p.x,p.z);p.y+=(eye-p.y)*(1-Math.exp(-dt*11));rising=Math.abs(eye-p.y)>.0015
 if(!rising)p.y=eye
 locationLabel();return true
}
// Slide around the corners of square pillar bases instead of sticking to them.
function slip(p,dx,dz){
 const l=Math.hypot(dx,dz);if(!l)return
 for(const a of [.6,-.6,1.1,-1.1]){
  const c=Math.cos(a),s=Math.sin(a),u=(dx*c-dz*s)*.6,v=(dx*s+dz*c)*.6
  if(free(p.x+u,p.z+v,p.x,p.z)){p.x+=u;p.z+=v;return}
 }
}

// Minimap, drawn once from the same rules that govern walking.
const M={x:-26,z:-38,w:156,h:72,s:2},chart=$('chart'),pen=chart.getContext('2d');let plate=null
function drawPlate(){
 plate=document.createElement('canvas');plate.width=M.w*M.s*2;plate.height=M.h*M.s*2
 const c=plate.getContext('2d'),d=c.createImageData(plate.width,plate.height),was=gallery;gallery=false
 for(let j=0;j<plate.height;j++)for(let i=0;i<plate.width;i++){
  const x=M.x+i/4,z=M.z+j/4,h=height(x,z),deckHere=h>=3.4,ok=free(x,z,x,z)
  const wing=blocked(x,z)&&h<1
  const v=ok?(h>4?[255,253,246]:deckHere?[240,228,204]:h>.05?[232,214,184]:z>12.7?[222,214,196]:[196,208,168]):wing?[126,98,72]:deckHere?[146,112,78]:[168,186,140]
  d.data.set([...v,ok?245:wing||deckHere?235:120],(j*plate.width+i)*4)
 }
 gallery=was;c.putImageData(d,0,0)
}
function drawMap(){
 if(mode!=='walk'||!pen||$('minimap').classList.contains('off'))return
 if(!plate)drawPlate()
 const k=chart.width/M.w,p=camera.position,x=(p.x-M.x)*k,y=(p.z-M.z)*k
 pen.clearRect(0,0,chart.width,chart.height);pen.imageSmoothingEnabled=true;pen.drawImage(plate,0,0,chart.width,chart.height)
 pen.save();pen.translate(x,y);pen.rotate(-yaw)
 const half=Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect),R=52
 const g=pen.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,'#7a2430d0');g.addColorStop(1,'#7a243000')
 pen.fillStyle=g;pen.beginPath();pen.moveTo(0,0);pen.arc(0,0,R,-Math.PI/2-half,-Math.PI/2+half);pen.fill()
 pen.restore();pen.beginPath();pen.arc(x,y,7,0,TAU);pen.fillStyle='#7a2430';pen.fill();pen.lineWidth=3;pen.strokeStyle='#fff';pen.stroke()
}
chart.onclick=e=>{
 const b=chart.getBoundingClientRect(),x=M.x+(e.clientX-b.left)/b.width*M.w,z=M.z+(e.clientY-b.top)/b.height*M.h
 const was=gallery;if(!(gallery&&free(x,z,x,z)))gallery=false
 const p=free(x,z,x,z)?{x,z}:nearFar(x,z)
 if(!p){gallery=was;return}
 resetMotion();fade();camera.position.set(p.x,1.65+height(p.x,p.z),p.z);locationLabel();look()
}
function nearFar(x,z){for(let r=.3;r<4;r+=.3)for(let i=0;i<20;i++){const u=x+r*Math.cos(i*TAU/20),v=z+r*Math.sin(i*TAU/20);if(free(u,v,u,v))return {x:u,z:v}}return null}
onresize=()=>{
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 applied=baseRatio();renderer.setPixelRatio(applied);renderer.setSize(innerWidth,innerHeight);invalidate()
}
if(location.search==='?debug'){
 window.viewState=()=>({x:camera.position.x,y:camera.position.y,z:camera.position.z,yaw,pitch,fov:camera.fov,path:!!path,ready:sceneReady,quality,frames:renderer.info.render.frame,tris:renderer.info.render.triangles,calls:renderer.info.render.calls})
 window.viewAt=(x,z,a=0,b=0,up=1.65,f=70,l)=>{if(l!==undefined)gallery=[false,true,2][l];camera.position.set(x,up+height(x,z),z);yaw=a;pitch=b;camera.fov=f;camera.updateProjectionMatrix();look();locationLabel()}
 window.viewRoute=(x,z)=>route({x:camera.position.x,z:camera.position.z},{x,z})
}
