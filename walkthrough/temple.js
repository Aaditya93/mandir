let site=false
const roof=new T.Group();scene.add(roof)
const C=D/2,pi=Math.PI,clay=surface(0xe6ad79),cream=surface(0xffdfb0),dark=surface(0x995432),rose=surface(0xcf8051),wood=surface(0x743113)
const gold=new T.MeshStandardMaterial({color:0xffbb49,metalness:.54,roughness:.27}),glow=new T.MeshBasicMaterial({color:0xffe39a})
const batches=new Map(),cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,10,7),cache=new Map(),solid=[]
function add(geo,m,x,y,z,w=1,h=1,d=1,a=0,b=0,top=false){
 const key=geo.uuid+m.uuid+top
 if(!batches.has(key))batches.set(key,{geo,m,top,items:[]})
 const o=new T.Object3D();o.position.set(x,y,z+C);o.scale.set(w,h,d);o.rotation.set(0,a,b,'YXZ');o.updateMatrix();batches.get(key).items.push(o.matrix)
}
function block(x,y,z,w,h,d,m=clay,top=false,a=0){add(cube,m,x,y,z,w,h,d,a,0,top)}
function orb(x,y,z,w,h,d,m=cream,top=false,a=0,b=0){add(ball,m,x,y,z,w,h,d,a,b,top)}
function turned(x,y,z,profile,m=cream,n=24,top=false,s=1){
 const k=JSON.stringify(profile)+n
 if(!cache.has(k))cache.set(k,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n))
 add(cache.get(k),m,x,y,z,s,s,s,0,0,top)
}
function obstacle(x,z,w,d){solid.push([x-w/2,z+C-d/2,x+w/2,z+C+d/2])}
function height(x,z){
 const v=Math.abs(z-C)
 if(x>=2.1&&x<=W&&v<=7.044)return .9
 if(x>=0&&x<2.1&&v<3.1)return .15*(1+Math.floor(x/.35))
 if(Math.abs(x-21)<3.1&&v<=9.144&&v>7.044)return .15*(1+Math.floor((9.144-v)/.35))
 return 0
}
function free(x,z){
 return x>-3&&x<48.4&&z>-.55&&z<27.4&&(!site||!floors[0].some(([a,b,c,d])=>x>a-.23&&x<c+.23&&z>b-.23&&z<d+.23))&&!solid.some(([a,b,c,d])=>x>a-.22&&x<c+.22&&z>b-.22&&z<d+.22)&&Math.abs(height(x,z)-height(camera.position.x,camera.position.z))<.24
}
for(let i=0;i<6;i++){
 const h=.15*(i+1),u=.175+.35*i
 block(u,h/2,0,.35,h,6.2,cream)
 for(const s of [-1,1])block(21,h/2,s*(C-u),6.2,h,.35,cream)
}
for(const [y,h,inset,m] of [[.09,.18,0,rose],[.22,.08,.04,cream],[.45,.38,.12,clay],[.69,.1,.06,dark],[.8,.12,0,cream],[.88,.04,0,clay]])block(23.91,y,0,43.62-inset*2,h,14.088-inset*2,m)
const marble=texture(1024,1024,c=>{
 c.fillStyle='#fff3dc';c.fillRect(0,0,1024,1024)
 for(let k=0;k<95;k++){
 c.beginPath();let y=Math.random()*1500-500
 for(let x=0;x<1030;x+=3){y+=1.5+Math.random()*6-3;c.lineTo(x,y+14*Math.sin(x/69+k))}
 c.strokeStyle='rgba(147,99,64,.055)';c.lineWidth=Math.random()*7;c.stroke()
 }
 c.strokeStyle='#c8ae93';c.lineWidth=3;c.strokeRect(0,0,1024,1024)
})
marble.wrapS=marble.wrapT=T.RepeatWrapping;marble.repeat.set(31,10)
const polish=surface(0xfff9ee,marble);polish.roughness=.24
plane(scene,23.91,.903,C,43.62,14.088,polish)
for(const s of [-1,1])for(const z of [1.88,2.09,5.92,6.14])block(23.91,.906,s*z,43.6,.004,z%1>.5?.09:.035,dark)
function medallion(x,y,r,top=false){
 const map=texture(1024,1024,c=>{
 c.translate(512,512)
 for(let i=0;i<7;i++){
 let R=500-i*69
 c.fillStyle=['#713821','#f2c281','#412e24','#a24a26'][i%4];c.beginPath();c.arc(0,0,R,0,2*pi);c.fill()
 for(let j=0;j<32;j++){
 c.rotate(pi/16);c.beginPath();c.moveTo(R-78,0);c.quadraticCurveTo(R-30,-R*.15,R-5,0);c.quadraticCurveTo(R-30,R*.15,R-78,0);c.fillStyle=i%2?'#803d21':'#ffe5ac';c.fill()
 }
 }
 })
 const p=plane(top?roof:scene,x,y,C,r*2,r*2,new T.MeshStandardMaterial({map,roughness:.32,side:T.DoubleSide}))
 // A true disc keeps light under its corners. Ceiling discs face the hall.
 p.geometry=new T.CircleGeometry(r*.976,96);const uv=p.geometry.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(uv.getX(i)-.5)*.976,.5+(uv.getY(i)-.5)*.976)
 if(top)p.rotation.x=pi/2
}
medallion(21,.915,3.3);medallion(9,.915,1.8)
function pillar(x,z){
 obstacle(x,z,.85,.85)
 for(const [y,w,h,m] of [[1.01,.95,.22,rose],[1.18,.86,.12,cream],[1.36,.71,.25,clay],[1.54,.82,.11,cream],[4.87,.86,.16,rose],[5.04,1,.18,cream],[5.22,1.28,.18,clay]])block(x,y,z,w,h,w,m)
 turned(x,1.59,z,[[.39,0],[.41,.07],[.32,.15],[.38,.23],[.36,.29],[.27,.39],[.27,.57],[.34,.61],[.34,.68],[.25,.74],[.215,2.25],[.3,2.31],[.31,2.4],[.23,2.44],[.24,2.6],[.41,2.77],[.42,2.85],[.33,2.91],[.43,3.09],[.43,3.22]],cream,12)
 for(let j=0;j<12;j++){
 const a=j*pi/6,u=Math.cos(a),v=-Math.sin(a)
 orb(x+.238*u,3.06,z+.238*v,.048,.72,.046,clay)
 for(let y of [1.98,4.29,4.65])orb(x+.32*u,y,z+.32*v,.10,.19,.077,clay,false,a,-.34)
 }
 for(const y of [2.3,3.98,4.49])turned(x,y,z,[[.28,0],[.33,.025],[.33,.065],[.28,.09]],rose,16)
}
const X=[5,9,13,17,21,25,29,33,37,41,44],Z=[-6,-2,2,6]
for(const x of X)for(const z of Z)if(x<33||x>41||Math.abs(z)>2)if(x!==21)pillar(x,z)
// Cusped stone openings, repeated along both colonnades.
const shape=new T.Shape();shape.moveTo(-2,5.47);shape.lineTo(-2,3.8)
for(let i=0;i<=80;i++){
 const t=i*pi/80,r=1.86-.12*Math.abs(Math.sin(t*9))
 shape.lineTo(-r*Math.cos(t),3.8+1.37*Math.sin(t)*r/1.86)
}
shape.lineTo(2,3.8);shape.lineTo(2,5.47);shape.closePath()
const arch=new T.ExtrudeGeometry(shape,{depth:.29,bevelSize:.032,bevelThickness:.04,bevelSegments:2})
function gateway(x,z,a=0){
 add(arch,clay,x-.145*Math.sin(a),0,z-.145*Math.cos(a),1,1,1,a,0,true)
 for(let i=-8;i<=8;i++){
 let t=i*pi/18,u=1.84*Math.sin(t)
 orb(x+u*Math.cos(a),3.84+1.39*Math.cos(t),z-u*Math.sin(a),.095,.113,.212,cream,true,a)
 }
}
for(const z of Z)for(let x=7;x<43;x+=4)if(Math.abs(z)>2||x<31)if(Math.abs(x-21)>3)gateway(x,z)
for(const x of [5,9,13,29,44])for(let z of [-4,0,4])gateway(x,z,pi/2)
for(let z of Z)block(24.5,5.38,z,40,.28,.53,cream,true)
for(let x of X)if(x!==21)block(x,5.38,0,.53,.28,12.55,cream,true)
for(const [y,w,h,d,m] of [[5.62,40.6,.23,13,rose],[5.82,41,.17,13.45,cream],[6,41.8,.22,13.94,clay],[6.16,41.84,.1,13.98,cream],[6.31,40.7,.21,13.1,rose],[6.49,40.88,.15,13.27,cream]])block(24.5,y,0,w,h,d,m,true)
for(const s of [-1,1]){
 for(let i=0;i<99;i++){const x=4.41+i*.41
 block(x,6.73,s*6.36,.32,.41,.36,clay,true)
 orb(x,6.97,s*6.36,.15,.23,.15,cream,true)
 block(x,5.66,s*6.53,.17,.19,.22,cream,true,pi/4)
 }
 for(let x of [5,13,29,43]){block(x,6.9,s*5.9,1.35,.7,1.35,clay,true);dome(x,s*5.9,7.25,.87)}
}
function finial(x,z,y,s){
 turned(x,y,z,[[.38,0],[.45,.08],[.32,.19],[.17,.25],[.34,.39],[.34,.55],[.12,.74],[.21,.8],[.08,.87],[.013,1.28]],gold,20,true,s)
}
function dome(x,z,y,r){
 for(let j=0;j<11;j++){
 let u=j/11,R=r*Math.sqrt(1-u*u),h=r*.082
 turned(x,y+j*h,z,[[0,0],[R*.95,0],[R,.12*h],[R,.45*h],[R*.94,.83*h],[R*.94,h],[0,h]],j%2?cream:clay,40,true)
 }
 for(let j=0;j<24;j++){
 let a=j*pi/12
 orb(x+Math.cos(a)*r*.38,y+r*.83,z-Math.sin(a)*r*.38,r*.32,r*.122,r*.073,cream,true,a,-.37)
 }
 finial(x,z,y+r*.93,r*.37)
}
for(const [x,r] of [[9,3.54],[21,6],[29,2.04]]){
 dome(x,0,6.56,r)
 medallion(x,5.493,r*.77,true)
 for(let j=0;j<5;j++){
 const R=r*(.79-j*.09)
 turned(x,5.41-j*.04,0,[[R-.1,.14],[R-.1,.02],[R-.055,0],[R,.035],[R,.14]],j%2?gold:clay,48,true)
 }
}
// Curved ribbed tower with a ring of smaller spires.
function tower(x,z,y,r,h,n){
 for(let i=0;i<n;i++){
 const t=i/n,R=r*(1-.38*t-.43*t*t),H=h/n
 turned(x,y+i*H,z,[[0,0],[R*.97,0],[R,H*.13],[R,.34*H],[R*.94,H*.45],[R*.94,H],[0,H]],i%3?clay:cream,24,true)
 for(let j=0;j<12;j++){
 const a=j*pi/6
 block(x+Math.cos(a)*R,y+(i+.48)*H,z-Math.sin(a)*R,R*.21,H*.94,R*.245,i%4?clay:cream,true,a)
 }
 }
 for(let i=0;i<24;i++){
 const a=i*pi/12
 orb(x+Math.cos(a)*r*.27,y+h+.24*r,z+Math.sin(a)*r*.27,r*.08,r*.115,r*.08,cream,true)
 }
 turned(x,y+h,z,[[.19*r,0],[.29*r,.14*r],[.3*r,.26*r],[.17*r,.38*r],[0,.38*r]],clay,24,true)
 finial(x,z,y+h+.38*r,r*.38)
}
tower(37,0,6.56,4.76,12.8,29)
for(let i=0;i<8;i++){
 const a=i*pi/4
 tower(37+Math.cos(a)*4.13,Math.sin(a)*4.13,6.56,1.58,i%2?5.6:7.25,15)
}
block(37,22.87,0,.058,3.4,.058,gold,true)
const flag=new T.PlaneGeometry(3,1.12,24,4),pos=flag.attributes.position
for(let i=0;i<pos.count;i++){let t=pos.getX(i)/3+.5;pos.setXYZ(i,3*t,pos.getY(i)*(1-t)+.18*Math.sin(6*t),.21*Math.sin(9*t))}
add(flag,new T.MeshStandardMaterial({color:0xff4508,side:T.DoubleSide}),37,23.94,0,1,1,1,0,0,true)
// Enclosed garbhagriha and open aisle around it.
function wall(x,z,w,d){block(x,3.2,z,w,4.6,d,clay);obstacle(x,z,w,d)}
wall(40.5,0,.4,7.4)
for(let s of [-1,1]){
 wall(37,s*3.5,7,.4);wall(33.5,s*2.38,.4,2.24)
 for(let y of [1.14,1.46,4.57,4.94]){
 block(37,y,s*3.5,7.5,.16,.65,cream)
 block(33.5,y,s*2.45,.65,.16,2.45,cream)
 }
 for(let i=0;i<7;i++){
 block(34+i,3,s*3.74,.81,2.6,.13,rose)
 block(34+i,3,s*3.82,.68,2.43,.09,cream)
 orb(34+i,3,s*3.9,.24,.52,.12,clay)
 }
 pillar(32.96,s*1.59)
 block(34.56,2.65,s*1.23,2.11,3.5,.13,wood);obstacle(34.56,s*1.23,2.11,.13)
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
 block(33.9+j*.64,1.38+i*.82,s*1.138,.56,.74,.065,dark)
 orb(33.9+j*.64,1.38+i*.82,s*1.08,.083,.083,.056,gold)
 }
}
block(33.5,4.97,0,.45,1.1,2.65,clay,true)
block(33.08,4.49,0,.5,.25,2.64,gold,true)
obstacle(38.6,0,2.1,3.7)
for(let i=0;i<5;i++)block(38.6,1.02+i*.21,0,2.1-i*.19,.215,3.7-i*.24,i%2?gold:cream)
for(let i=0;i<24;i++){
 const a=i*pi/12
 orb(40.21,3.11+Math.sin(a)*.99,Math.cos(a)*.99,.57,.19,.13,gold,false,-pi/2,a)
}
orb(40.15,3.11,0,.12,.76,.76,rose)
for(let x of [9,21,31,38.5]){
 const light=new T.PointLight(0xffb457,x>30?21:19,9)
 light.position.set(x,3.6,C);scene.add(light)
 for(const s of [-1,1]){
 const z=s*(x===38.5?1:1.58)
 block(x,4.61,z,.024,1.77,.024,gold,true)
 turned(x,3.41,z,[[0,0],[.09,.08],[.27,.19],[.3,.26],[.05,.21],[.05,.38]],gold,18,true)
 orb(x,3.78,z,.081,.19,.081,glow,true)
 }
}
for(let j=0;j<2;j++){
 const x=j?44.72:4.28
 for(let i=-15;i<=15;i++){
 block(x,6.73,i*.41,.36,.41,.32,clay,true)
 orb(x,6.97,i*.41,.15,.23,.15,cream,true)
 }
}
for(const {geo,m,top,items} of batches.values()){
 // Everything above the cornice is hidden from inside the hall, so it is kept separate.
 const parts=new Map()
 for(const o of items){
  const x=o.elements[12],key=o.elements[13]>6.52?'crown':Math.floor(x/16)
  if(!parts.has(key))parts.set(key,[]);parts.get(key).push(o)
 }
 for(const [key,part] of parts){
  const mesh=new T.InstancedMesh(geo,m,part.length)
  part.forEach((t,i)=>mesh.setMatrixAt(i,t))
  mesh.castShadow=mesh.receiveShadow=true;mesh.userData.crown=key==='crown'
  ;(top?roof:scene).add(mesh)
 }
}
scene.fog=new T.Fog(0xffeddb,56,155)
const sky=new T.Mesh(new T.SphereGeometry(360,32,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 dir;void main(){float h=max(normalize(dir).y,0.);gl_FragColor=vec4(mix(vec3(1.,.93,.86),vec3(.31,.61,.81),smoothstep(0.,.64,h)),1.);}' }))
scene.add(sky)
