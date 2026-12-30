const pi=Math.PI,deck=3.4,shrine=new T.Group()
shrine.position.set(34,deck,.59*9.144);shrine.scale.set(-.59,.73,-.59);scene.add(shrine)
const temple=buildShrine(shrine)
const lime=plaster(0xf4e6ca),trim=plaster(0xfff6e3),sand=plaster(0xceb18c),shade=surface(0x957961),bronze=surface(0x5f4938),glass=new T.MeshStandardMaterial({color:0x18212a,roughness:.13,metalness:.51}),oak=surface(0x78452b),honey=surface(0xb77b48),brass=new T.MeshStandardMaterial({color:0xd9a35e,metalness:.32,roughness:.35})
const grass=finish('grass_ground',6,3,0x90bc75,.91,.8)
const spray=new T.PlaneGeometry(1,1);spray.translate(0,.5,0)
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,10,7),batches=new Map(),obstacles=[]
function instance(g,m,x,y,z,w=1,h=1,d=1,a=0,b=0){
 const key=g.uuid+m.uuid
 if(!batches.has(key))batches.set(key,{g,m,items:[]})
 const o=SPOT;o.matrix=new T.Matrix4();o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(g===spray?.94*Math.sin(x*32+y*25+a*4):0,a,b,'YXZ');o.updateMatrix();batches.get(key).items.push(o.matrix)
}
function box(x,y,z,w,h,d,m=lime,a=0,b=0){instance(cube,m,x,y,z,w,h,d,a,b)}
function oval(x,y,z,w,h,d,m,a=0,b=0){instance(sphere,m,x,y,z,w,h,d,a,b)}
function stop(x,z,w,d){obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])}
function tiles(color,repeatX,repeatY){
 const t=texture(512,512,c=>{
 c.fillStyle='#f9f6f1';c.fillRect(0,0,512,512)
 c.fillStyle='rgb(80,66,45)';for(let i=0;i<35000;i++){c.globalAlpha=Math.random()*.16;c.fillRect(Math.random()*512,Math.random()*512,4,2)}
 c.globalAlpha=1
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
 c.fillStyle='rgba(90,60,30,'+Math.random()*.09+')';c.fillRect(i*128,j*128,128,128)
 c.strokeStyle='#bdb3a6';c.strokeRect(i*128,j*128,128,128)
 }})
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeatX,repeatY);return surface(color,t)
}
plane(scene,45,-.06,0,540,540,(m=>{m.color.setRGB(1.2,2.2,2.3);return m})(finish('grass_ground',85,85,0xffffff,.99)))
plane(scene,50,-.012,0,165,37,tiles(0xe0d1bd,44,10))
plane(scene,50,.002,24,190,10,finish('clean_asphalt',54,3,0x989898,.86))
for(let i=-43;i<144;i+=5)box(i,.01,24,2.7,.01,.12,trim)
for(const z of [18.9,29.1])box(50,.04,z,190,.1,.3,trim)
const meshMap=texture(128,128,c=>{
 c.strokeStyle='white';c.lineWidth=12
 for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(i*128,0);c.lineTo((i+1)*128,128);c.moveTo(i*128,128);c.lineTo((i+1)*128,0);c.stroke()}
 c.beginPath();c.arc(64,64,28,0,pi*2);c.stroke()
})
meshMap.wrapS=meshMap.wrapT=T.RepeatWrapping;meshMap.repeat.set(16,4)
const lattice=new T.MeshStandardMaterial({map:meshMap,color:0xf7e2bc,side:T.DoubleSide,alphaTest:.47})
const panel=new T.PlaneGeometry()
const profile=new T.Shape()
profile.moveTo(-2,0)
for(let i=0;i<=88;i++){
 const t=pi*i/88,r=1.9-.095*Math.abs(Math.sin(11*t))
 profile.lineTo(-r*Math.cos(t),r*.53*Math.sin(t))
}
profile.lineTo(2,0);profile.lineTo(2,1.33);profile.lineTo(-2,1.33);profile.closePath()
const arch=new T.ExtrudeGeometry(profile,{depth:.26,bevelSize:.026,bevelThickness:.035,bevelSegments:2})
// All arcade coordinates run along the facade. Positive depth faces the garden.
const scrollPath=new T.Shape()
scrollPath.moveTo(0,0);scrollPath.lineTo(.22,0);scrollPath.bezierCurveTo(.16,.36,.65,.52,.64,.94);scrollPath.lineTo(.68,1.06);scrollPath.lineTo(0,1.06);scrollPath.closePath()
const corbel=new T.ExtrudeGeometry(scrollPath,{depth:.18,bevelSegments:3,bevelThickness:.027,bevelSize:.025})
const profileLine=[]
for(let i=0;i<=110;i++){
 const t=pi*i/110,r=1.925-.095*Math.abs(Math.sin(11*t))
 profileLine.push(new T.Vector3(-r*Math.cos(t),r*.53*Math.sin(t),0))
}
const bead=new T.TubeGeometry(new T.CatmullRomCurve3(profileLine),66,.035,5)
const roundel=new T.TorusGeometry(.088,.027,6,20)
const corridor=finish('marble_01',14,1.1,0xdacca8,.21,.13)
function facade(x,z,a,count,arcade){
 const co=Math.cos(a),si=Math.sin(a)
 function at(u,y,v,w,h,d,m,g=cube){instance(g,m,x+u*co+v*si,y,z-u*si+v*co,w,h,d,a)}
 for(let f=0;f<3;f++){
 const y=f*4,L=count*4
 at(L/2,y+3.91,-1.45,L+.26,.24,3.85,trim)
 if(arcade){
 at(L/2,y+.04,-1.51,L,.022,2.96,corridor)
 for(const edge of [-.34,-2.58])at(L/2,y+.055,edge,L,.01,.059,shade)
 at(L/2,y+3.58,.14,L,.06,.32,sand)
 at(L/2,y+3.51,.12,L,.045,.27,trim)
 }
 at(L/2,y+3.72,.34,L+.18,.1,.26,sand)
 for(let j=0;j<count;j++){
 const u=4*j+2
 if(x===100&&f===0){at(2,y+2.45,-.14,1,1,1,lime,arch)
 at(u,y+2.45,.162,1,1,1,trim,bead)
 at(u,y+2.45,-.17,1,1,1,trim,bead);continue}
 if(arcade){
 at(u,y+2.45,-.14,1,1,1,lime,arch)
 at(u,y+2.45,.162,1,1,1,trim,bead)
 at(u,y+2.45,-.17,1,1,1,trim,bead)
 for(const k of [u-2,...j===count-1?[u+2]:[]]){
 at(k,y+1.8,0,.28,3.6,.33,trim)
 for(const [h,w] of [[.16,.52],[.34,.42],[2.26,.42],[2.39,.56],[2.54,.67]])at(k,y+h,0,w,.135,w,trim)
 at(k,y+1.31,.169,.15,1.64,.018,sand)
 at(k,y+1.31,.186,.109,1.58,.018,lime)
 for(const side of [-1,1]){
 at(k,y+2.47,.113,side,1,1,trim,corbel)
 at(k,y+2.47,-.285,side,1,1,trim,corbel)
 at(k+side*.49,y+3.315,.315,1,1,1,sand,roundel)
 at(k+side*.49,y+3.315,-.31,1,1,1,sand,roundel)
 at(k+side*.49,y+3.315,.32,.065,.065,.033,trim,sphere)
 }
 for(let h of [.45,2.15,2.61,3.49])at(k,y+h,0,h>2.5?.61:.38,.048,h>2.5?.59:.42,sand)
 }
 if(f||(j%4!==2&&!(x===116&&z===0&&j===3))){
 at(u,y+.55,0,3.8,.78,1,lattice,panel)
 for(const h of [.12,1])at(u,y+h,0,3.92,.15,.24,trim)
 for(let i=-1;i<=1;i++)at(u+i*.94,y+.55,0,.086,.9,.15,trim)
 }
 if(!f&&x===116&&z===0&&j===3)continue
 at(u,y+1.28,-2.91,1.42,2.56,.14,bronze)
 at(u,y+2.66,-2.85,1.56,.115,.27,sand)
 for(let k of [-1,1])at(u+.72*k,y+1.3,-2.88,.085,2.6,.23,sand)
 at(u,y+1.25,-2.81,1.21,2.5,.075,oak)
 for(let k of [-1,1])for(let h of [.64,1.81])at(u+k*.287,y+h,-2.714,.39,.93,.057,oak)
 at(u+.085,y+1.15,-2.65,.05,.24,.055,brass)
 for(let k of [-1,1])at(u+k*.285,y+1.29,-2.755,.47,2.2,.05,bronze)
 }else{
 at(u,y+1.94,.04,1.5,1.66,.14,shade)
 at(u,y+1.94,.13,1.32,1.48,.09,glass)
 at(u,y+1.94,.2,.06,1.48,.07,sand)
 at(u,y+2.86,.22,1.85,.12,.72,trim)
 at(u,y+1.1,.16,1.66,.14,.46,trim)
 if(j%3===0)at(u-1.65,y+2,.08,.51,3.76,.15,bronze)
 }
 }
 }
 at(count*2,12.34,-.14,count*4,.74,.34,lime)
 at(count*2,12.68,-.1,count*4,.09,.42,bronze)
}
function wing(x1,z1,x2,z2){
 const w=x2-x1,d=z2-z1,x=(x1+x2)/2,z=(z1+z2)/2
 box(x,6,z,w,12,d);box(x,12,z,w+.54,.22,d+.54,trim)
 box(x,.28,z,w+.26,.56,d+.26,shade)
 for(let s of [-1,1]){
 box(x,12.34,z+s*d/2,w,.68,.24);box(x+s*w/2,12.34,z,.24,.68,d)
 }
 stop(x,z,w,d)
}
wing(-24,-26,60,-15);wing(-24,-15,-7,12);wing(51,-15,60,12)
facade(-4,-12,0,13,true);facade(-4,12,pi/2,6,true);facade(48,-12,-pi/2,6,true)
facade(-24,12,0,5,false);facade(48,12,0,3,false)
facade(60,12,pi/2,9,false);facade(-24,-24,-pi/2,9,false);facade(60,-26,pi,21,false)
wing(68,-36,128,-27);wing(68,3,100,12);wing(104,3,128,12);box(102,8,7.5,4,8,9);wing(68,-27,85,3);wing(119,-27,128,3)
facade(68,12,0,8,false);facade(104,12,0,6,false);facade(100,12,0,1,true);facade(128,12,pi/2,12,false);facade(68,-36,-pi/2,12,false);facade(128,-36,pi,15,false)
facade(88,-24,0,7,true);facade(116,0,pi,7,true);facade(88,0,pi/2,6,true);facade(116,-24,-pi/2,6,true)
for(let x of [76,94,118]){
 box(x,6.55,12.48,3.5,13.1,1.1,trim)
 for(let y of [2,6,10]){
 box(x,y,13.08,1.88,2.5,.09,glass)
 box(x,y-.55,13.4,2.6,.11,1,shade)
 for(let i=-6;i<=6;i++)box(x+i*.2,y-.11,13.85,.05,.9,.05,bronze)
 box(x,y+.35,13.85,2.56,.07,.09,bronze)
 }
}
for(let [x,z] of [[-17,5],[50,-19],[76,-31],[102,7],[123,-18]]){
 box(x,13.32,z,5,2.6,4);box(x,14.66,z,5.4,.18,4.4,trim)
 box(x,13.3,z+2.03,1.3,2.32,.1,oak)
}
// Vary the beam along the hull, narrowing to a curved bow.
function beam(x){return 8.48*Math.sqrt(Math.max(0,1-((x-22.7)/21.8)**4))*(1-.32*Math.max(0,(x-29)/15))}
const perimeter=[]
for(let s of [1,-1])for(let i=0;i<=90;i++){
 const x=22.7-s*21.8*Math.cos(i*pi/90)
 perimeter.push([x,s*beam(x)])
}
function course(y,h,k,m){
 const shape=new T.Shape(perimeter.map(([x,z])=>new T.Vector2((x-22.7)*k,-z*k)))
 const g=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false})
 g.rotateX(-pi/2);g.translate(22.7,y,0);g.rotatedUp=true
 const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;scene.add(o)
}
const timber=(m=>{m.color.setRGB(.56,.42,.29);return m})(finish('oak_wood_planks',.28,.41,0xffffff,.54,.6))
const timberLight=(m=>{m.color.setRGB(.80,.63,.45);return m})(finish('oak_wood_planks',.28,.41,0xffffff,.58,.5))
for(let i=0;i<15;i++){
 const k=.902+.098*Math.sin(i/14*pi/2)
 course(i*.22,.218,k,i%3?timber:timberLight);course(i*.22,.028,k+.001,bronze)
}
course(3.3,.07,1.004,brass);course(3.37,.03,1,trim)
const tileDeck=finish('marble_01',.29,.29,0xfff6e7,.48,.35)
course(3.4,.006,1,tileDeck)
const ring=new T.TorusGeometry(.28,.06,8,24)
for(let s of [-1,1]){
 for(let x of [6,10,14,18,22,26,34,38]){
 const z=s*beam(x)*.983
 oval(x,1.96,z,.29,.29,.085,glass)
 instance(ring,brass,x,1.96,z+s*.045,1,1,1,s<0?pi:0)
 }
 let last
 for(let i=0;i<=68;i++){
 const x=22.7-21.7*Math.cos(i*pi/68),z=s*beam(x)*.99
 if(last&&!(s>0&&last[0]<32.5&&x>27.5)){
 const dx=x-last[0],dz=z-last[1]
 for(let j=0;j<4;j++)box(x-dx/2,3.62+j*.28,z-dz/2,Math.hypot(dx,dz)+.04,.062,.072,j===3?brass:bronze,-Math.atan2(dz,dx))
 }
 if(!(s>0&&x>27.5&&x<32.5))box(x,3.94,z,.086,1.08,.086,brass)
 last=[x,z]
 }
}
for(let i=0;i<20;i++){
 const h=(i+1)*.17
 box(30,h/2,14.34-.32*i,5,h,.32,sand)
 box(30,h-.022,14.36-.32*i,5.08,.048,.35,trim)
 for(let s of [-1,1])box(30+s*2.55,h/2+.22,14.34-.32*i,.24,h+.44,.32,shade)
}
box(30,3.34,7.52,5,.12,1.22,trim)
for(let s of [-1,1]){
 box(30+s*2.54,2.75,11.3,7.23,.09,.085,brass,pi/2,.488)
 for(let j=0;j<6;j++)box(30+s*2.54,3.89-.646*j,8.24+j*1.216,.09,.98,.09,bronze)
}
for(let j=0;j<6;j++){
 const h=(j+1)*.1095
 box(30,deck+h/2,5.64-j*.265,2.6,h,.267,trim)
 box(30,deck+h-.022,5.65-j*.265,2.65,.04,.28,sand)
}
function flower(x,y,z,r,m){
 for(let j=0;j<10;j++){
 const a=j*pi/5
 oval(x+.58*r*Math.cos(a),y+.58*r*Math.sin(a),z,r*.47,r*.18,r*.14,m,0,a)
 }
 oval(x,y,z+.04,r*.25,r*.25,r*.18,brass)
}
const nameplate=texture(1024,192,c=>{
 c.fillStyle='#74543d';c.fillRect(0,0,1024,192);c.strokeStyle='#efce92';c.lineWidth=6;c.strokeRect(10,10,1004,172)
 c.fillStyle='#fff2d1';c.textAlign='center';c.font='92px Georgia';c.fillText('P A R A S   V A T I K A',512,128,916)
})
function gate(x){
 for(let s of [-1,1]){
 const u=x+s*3.44
 box(u,3,18,1.45,6,1.38,sand);stop(u,18,1.45,1.38)
 for(let y of [.22,.58,1.38,4.66,5.57,5.94,6.22])box(u,y,18,1.78,.18,1.7,trim)
 for(let y of [.95,1.95,2.93,3.92,5.1])flower(u,y,18.76,.405,trim)
 for(let v of [-.52,.52])for(let t of [-.52,.52])box(u+v,6.84,18+t,.16,1.24,.16,trim)
 for(let j=0;j<5;j++)box(u,7.45+.14*j,18,1.95-j*.32,.15,1.95-j*.32,trim)
 oval(u,8.29,18,.18,.31,.18,brass)
 }
 instance(arch,sand,x,3.58,17.56,1.51,1.52,2.9)
 for(let y of [5.68,5.97])box(x,y,18,9.25,.18,1.85,trim)
 for(let s of [-1,1])flower(x+2.2*s,5.15,18.48,.36,trim)
 box(x,6.49,18,5,.96,.67,sand)
 instance(panel,new T.MeshStandardMaterial({map:nameplate}),x,6.5,18.35,4.73,.87,1)
 flower(x,7.38,18,.81,trim)
}
gate(30);gate(64)
for(let [a,b] of [[-24,26],[34,60],[68,128]]){
 box((a+b)/2,1,18,b-a,2,.32,lime)
 for(let y of [.17,1.94])box((a+b)/2,y,18,b-a,.14,.48,sand)
 for(let x=a;x<b;x+=4){
 box(x,1.12,18,.45,2.24,.47,trim);oval(x,2.33,18,.23,.31,.23,trim)
 flower(x+2,1,18.18,.41,sand)
 }
}
let seed=802
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
/* PLANTS */
for(let [x,z,w,d] of [[11,12.2,29,6.4],[40.9,12.2,12,6.4],[22,-9.84,49,1.86],[102,-12,27,23]]){
 box(x,.014,z,w,.06,d,finish('grass_ground',w/3,d/3,0x98ba74,.98,.8))
 for(let j=0;j<w;j++)shrub(x-w/2+.5+j,z+d/2-.64,.62+rand()*.22)
}
for(let x of [-1,5,22,38,45,94,110])tree(x,x>50?-18:12,1.9+rand()*.55)
for(let x=-30;x<147;x+=8){tree(x,-41-rand()*5,2+rand()*2);tree(x,34+rand()*6,2+rand()*1.4)}
for(let a of [-.66,.66])box(102,.072,-12,32,.06,1.7,trim,a)
for(let x of [97,107])for(let z of [-17,-7])shrub(x,z,1.7)
const shadow=texture(128,128,c=>{
 let gradient=c.createRadialGradient(64,64,0,64,64,64)
 gradient.addColorStop(0,'rgba(37,23,13,.74)');gradient.addColorStop(.56,'rgba(37,23,13,.34)');gradient.addColorStop(1,'rgba(37,23,13,0)')
 c.fillStyle=gradient;c.fillRect(0,0,128,128)
})
const contact=new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false})
plane(scene,22,.005,0,52,22,contact)
for(let x of [-1,5,22,38,45,94,110])plane(scene,x,.05,x>50?-18:12,6,5,contact)
for(let x of [5,9,13,17,25,29,33,37,41,44])for(let z of [-6,-2,2,6]){
 if(x>29&&x<44&&Math.abs(z)===2)continue
 plane(scene,34-x*.59,4.074,z*.59,1.55,1.55,contact)
}
for(const {g,m,items} of batches.values()){
 const mesh=new T.InstancedMesh(g,m,items.length)
 items.forEach((t,i)=>mesh.setMatrixAt(i,t));mesh.receiveShadow=mesh.castShadow=true;scene.add(mesh)
}
scene.fog=new T.Fog(0xece7dc,80,207)
let mode,yaw=0,pitch=0,drag,keys={},dirty=true,gallery=false
function height(x,z){
 if(gallery)return 4.03
 if(Math.abs(x-30)<1.3&&z>4.156&&z<5.773)return deck+.1095*Math.min(6,1+Math.floor((5.773-z)/.265))
 if(Math.abs(x-30)<2.5&&z>8.1&&z<=14.5)return .17*Math.min(20,1+Math.floor((14.5-z)/.32))
 if(Math.abs(x-30)<2.5&&z>=7&&z<=8.1)return deck
 if(Math.abs(z)>beam(x)||x<=.9||x>=44.5)return 0
 return deck+.73*temple.height((34-x)/.59,9.144-z/.59)
}
// Permanent obstructions, independent of the starting position.
function blocked(x,z){
 if(gallery)return !free(x,z,x,z)
 const h=height(x,z)
 if(h>=deck){const u=(34-x)/.59,v=9.144-z/.59;return temple.solid.some(([a,b,c,d])=>u>a&&u<c&&v>b&&v<d)}
 return obstacles.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d)||(z>17.7&&z<18.3&&Math.abs(x-30)>2.5&&Math.abs(x-64)>2.5)
}
function free(x,z,fx=camera.position.x,fz=camera.position.z){
 if(gallery)return (x>-6.5&&x<50.5&&z>-14.46&&z<11.64)&&(z<-12.4||x<-4.4||x>48.4)
 const h=height(x,z)
 if(Math.abs(h-height(fx,fz))>.21)return false
 if(h>=deck){
 const u=(34-x)/.59,v=9.144-z/.59
 if(!(Math.abs(x-30)<2.22&&z>=7)&&Math.abs(z)>beam(x)-.36)return false
 return !temple.solid.some(([a,b,c,d])=>u>a-.32&&u<c+.32&&v>b-.32&&v<d+.32)
 }
 if(z>17.53&&z<18.5&&Math.abs(x-30)>2.4&&Math.abs(x-64)>2.4)return false
 if(z>8&&z<14.6&&Math.abs(Math.abs(x-30)-2.5)<.27)return false
 if(z>8.9&&z<15.5&&(x<25.7||x>34.7)&&x>-3.6&&x<47.2)return false
 const court=x>88.4&&x<115.6&&z>-23.6&&z<-.3
 const tunnel=x>100.42&&x<103.58&&z>=-.4&&z<13
 const street=x>-3.55&&x<126&&z>12.7&&z<21.7
 const garden=x>-3.55&&x<47.55&&z>-8.81&&z<13
 if(court&&[97,107].some(a=>[-17,-7].some(b=>Math.hypot(x-a,z-b)<2)))return false
 return (street||garden||court||tunnel)&&!obstacles.some(([a,b,c,d])=>x>a-.22&&x<c+.22&&z>b-.22&&z<d+.22)
}
function locationLabel(){
 const {x,z,y}=camera.position
 const label=gallery?'Upper gallery':x>85&&z<12?'Garden court':y<1.7?'Garden approach':y<5.04?'Processional stair':y<5.5?'Temple deck':x<15?'Sanctum court':'Mandapa'
 if($('level').textContent!==label)$('level').textContent=label
}
function change(m){
 mode=m;gallery=false
 const walk=m==='walk',plan=m==='plan',wide=m==='campus'
 document.body.classList.toggle('walk',walk)
 for(const id of ['walk','plan','orbit','campus','garden','gf','ff'])$(id).classList.toggle('active',id===m)
 if(temple.roof.visible===plan){temple.roof.visible=!plan;renderer.shadowMap.needsUpdate=true}
 controls.enabled=!walk;controls.enableRotate=!plan;controls.maxPolarAngle=plan?.0001:1.51
 controls.mouseButtons.LEFT=plan?T.MOUSE.PAN:T.MOUSE.ROTATE
 controls.minDistance=plan?22:5;controls.maxDistance=560
 camera.near=walk?.115:.55;camera.fov=walk?homeFov():plan?23:39
 scene.fog.near=wide||plan?390:77;scene.fog.far=wide||plan?550:200
 camera.updateProjectionMatrix()
 if(walk){yaw=0;pitch=.16;camera.position.set(30,1.65,21.4);look();locationLabel()}
 else{
 controls.target.set(wide?51:22,plan?0:wide?2:6,wide?-5:0)
 const dist=Math.max(plan?124:wide?122:60,(plan?169:wide?266:91)/camera.aspect)
 camera.position.copy(controls.target).addScaledVector(plan?new T.Vector3(0,1,.00003):wide?new T.Vector3(-.35,.76,.86).normalize():new T.Vector3(.49,.44,.88).normalize(),dist)
 controls.update()
 $('level').textContent=plan?'Roof cutaway':wide?'Paras Vatika campus':'Mandir courtyard'
 }
 $('meta').textContent=walk?'Eye level · 1.65 m':'Design study · 03'
 say(walk?'Click the floor to walk there  ·  WASD to move  ·  Drag to look  ·  Scroll to zoom':plan?'Drag to pan  ·  Scroll to zoom':'Drag to orbit  ·  Right-drag to pan  ·  Scroll to zoom')
 dirty=true
}
for(let name of ['orbit','plan','walk','campus'])$(name).onclick=()=>change(name)
$('gf').onclick=()=>{fade();change('walk');gallery=true;camera.position.set(39,5.68,-13.32);yaw=2.31;pitch=.065;look();locationLabel();$('gf').classList.add('active')}
$('ff').onclick=()=>{fade();change('walk');camera.position.set(25.74,5.707,0);yaw=Math.PI/2;pitch=.04;look();locationLabel();$('ff').classList.add('active')}

$('garden').onclick=()=>{fade();change('walk');camera.position.set(102,1.65,-2);yaw=.24;pitch=.13;look();locationLabel();$('garden').classList.add('active')}
