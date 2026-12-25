let mode='orbit',yaw=0,pitch=0,keys={},gallery=false
const panorama=false,loaded=null;function showSphere(){}
const plinth=[[4.9,2.9,9.3],[11.8,-16.6,2.9],[9.4,-28.2,-16.6],[8.1,-41.8,-28.2]]
function height(x,z){
 const a=Math.abs(x)
 if(a<KX&&Math.abs(z-KZ)<KD)return -.17*Math.min(10,1+Math.floor(Math.min(KX-a,KD-Math.abs(z-KZ))/.4))
 if(a<7&&z>=17&&z<23.4)return .15*(16-Math.floor((z-17)/.4))
 if(x<=-26&&x>-28.2&&z>-16.6&&z<15)return z<-13.8?J:J*(15-z)/28.8
 if(a>=26||z>=17||z<=-50)return 0
 for(const [w,p,q] of plinth)if(a<w&&z>p&&z<=q)return P
 if(a<4.2&&z>9.3&&z<13.86)return J+.15*Math.min(12,Math.max(0,12-Math.floor((z-9.66)/.35)))
 if(x>-13.8&&x<-11.4&&z>-16.4&&z<7)return z<-14.6?P:J+1.8*(7-z)/21.6
 return J
}
function blocked(x,z){return obstacles.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d)||z<-28&&z>-42&&Math.abs(x)<7.4&&(Math.abs(x)>3.2||z<-31.6)}
function free(x,z,fx=camera.position.x,fz=camera.position.z){
 const h=height(x,z),a=Math.abs(x),r=.24
 if(Math.abs(h-height(fx,fz))>.21)return false
 if(a>58.5||z<-66||z>83||z>73.4&&z<75&&a>8.4)return false
 if(a<KX-4.1&&Math.abs(z-KZ)<KD-4.1)return false
 if(h===J&&(x>25.1||z<-49.1||a>7&&z>16.1&&z<17||x<-25.1&&x>-26&&(z>-13.7||z<-16.3)))return false
 if(h===P&&(z<-16.6&&a>7.5||a>11.3&&z>-14.6))return false
 if(z<-28&&z>-42&&a<9&&(z<-31.6||a>.72&&z>-28.75||a>2.95))return h===J&&a>8.3
 return !obstacles.some(([p,q,u,v])=>x>p-r&&x<u+r&&z>q-r&&z<v+r)
}
const places=[['Garbhagriha','Sanctum threshold',(x,y,z)=>y>5&&z<-28],['Gudhamandapa','Closed hall',(x,y,z)=>y>5&&z<-16.6],['Sabhamandapa','Assembly hall',(x,y,z)=>y>5.8&&z<2],['Mukhamandapa','Entrance porch',(x,y,z)=>y>5.8],['Kund','Stepped water tank',(x,y,z)=>y<1.6||Math.abs(x)<16&&z>33&&z<54&&y<2],['Kirti-torana','Ceremonial gateway',(x,y,z)=>y<1.7&&Math.abs(x)<14&&z>22&&z<=33],['Sopana','Ceremonial stairs',(x,y,z)=>y<3.9&&y>1.7],['Jagati','Raised terrace · parikrama',(x,y,z)=>y>=3.9],['Sacred precinct','Approach and gardens',()=>true]]
function locationLabel(){const {x,y,z}=camera.position,p=places.find(q=>q[2](x,y,z));if($('level').textContent!==p[0]){$('level').textContent=p[0];$('meta').textContent=p[1]}}
const views={approach:[21.5,38,.62,.27],kund:[-7.6,53.2,-.26,.16],jagatiView:[17,13.5,.62,.24],hall:[0,1.2,0,.14],sanctum:[0,-19.2,0,.03]}
function change(m){
 resetMotion();const view=views[m],was=mode;mode=view||m==='walk'?'walk':m
 const walk=mode==='walk',plan=mode==='plan'
 document.body.classList.toggle('walk',walk)
 for(const id of ['walk','orbit','plan',...Object.keys(views)])$(id).classList.toggle('active',id===m||id==='walk'&&walk)
 if((was==='plan')!==plan)renderer.shadowMap.needsUpdate=true
 controls.enabled=!walk;controls.enableRotate=!plan;controls.maxPolarAngle=plan?.0001:1.5
 controls.mouseButtons.LEFT=plan?T.MOUSE.PAN:T.MOUSE.ROTATE;controls.minDistance=plan?20:8;controls.maxDistance=260
 camera.near=walk?.115:.6;camera.fov=walk?homeFov():plan?26:36;scene.fog.near=plan?900:walk?110:150;scene.fog.far=plan?1000:walk?330:520;walk?scene.fog.color.setRGB(.30,.335,.38):scene.fog.color.setRGB(.84,.73,.63);camera.updateProjectionMatrix()
 if(walk){const [x,z,a,b]=view??views.approach;fade();camera.position.set(x,1.65+height(x,z),z);yaw=a;pitch=b;look();locationLabel();say('Click the floor to walk there  ·  WASD to move  ·  Drag to look  ·  Scroll to zoom')}
 else{
  controls.target.set(0,plan?0:9,plan?9:-4);const d=Math.max(plan?315:112,(plan?300:140)/camera.aspect)
  camera.position.copy(controls.target).addScaledVector(plan?new T.Vector3(0,1,.00003):new T.Vector3(.56,.30,.80).normalize(),d);controls.update()
  $('level').textContent=plan?'Roofless plan':'Temple complex';$('meta').textContent='Māru-Gurjara concept · Surat';say(plan?'Drag to pan  ·  Scroll to zoom':'Drag to orbit  ·  Right-drag to pan  ·  Scroll to zoom')
 }
 invalidate()
}
for(const id of ['walk','orbit','plan',...Object.keys(views)])$(id).onclick=()=>change(id)
$('reset').onclick=()=>change(mode==='walk'?[...Object.keys(views)].find(k=>$(k).classList.contains('active'))??'approach':mode)
