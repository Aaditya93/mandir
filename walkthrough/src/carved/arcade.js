// Arcade parts shared by every gallery bay.
const {pinkS,velaP,velaW,jalaW,janghaP,gajaP,padmaP,reliefs}=temple.materials,lanterns=[]
const flame=new T.MeshBasicMaterial({color:0xff7a12,toneMapped:false});flame.color.multiplyScalar(4)
function facet(points,n=8){let g=new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),n);const {type,parameters}=g;g=g.toNonIndexed();g.computeVertexNormals();g.type=type;g.parameters=parameters;return g}
const lathe=(points,n=20)=>new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),n)
const shaft=facet([[.2,0],[.2,.14],[.225,.18],[.225,.24],[.17,.3],[.165,.78],[.2,.82],[.2,.89],[.165,.93],[.15,1.52],[.2,1.6],[.21,1.68],[.17,1.75]])
const bowl=lathe([[0,-.13],[.02,-.11],[.03,-.07],[.012,-.03],[.05,0],[.13,.045],[.17,.11],[.19,.125],[.19,.15],[.16,.145],[.1,.07],[.03,.05]],14)
const eaveShape=new T.Shape();[[0,0],[.74,-.25],[.77,-.19],[.42,.0],[.06,.14],[0,.14]].forEach(([x,y],i)=>i?eaveShape.lineTo(x,y):eaveShape.moveTo(x,y));eaveShape.closePath()
const eave=new T.ExtrudeGeometry(eaveShape,{depth:4,bevelEnabled:false})
const smooth=new T.SphereGeometry(1,20,14)
// Window panes: the room behind is dim, with pale curtains drawn to the sides.
const pane=new T.MeshStandardMaterial({roughness:.07,metalness:0,map:texture(256,288,c=>{
 const g=c.createLinearGradient(0,0,0,288);g.addColorStop(0,'#2a2622');g.addColorStop(.55,'#3b3028');g.addColorStop(1,'#1d1a18');c.fillStyle=g;c.fillRect(0,0,256,288)
 const glow=c.createRadialGradient(128,70,4,128,80,120);glow.addColorStop(0,'rgba(226,160,86,.55)');glow.addColorStop(1,'rgba(226,160,86,0)');c.fillStyle=glow;c.fillRect(0,0,256,288)
 for(const s of [0,1])for(let i=0;i<86;i++){const f=.5+.5*Math.sin(i*.62+Math.sin(i*.17)*2),v=Math.round(96+88*f);c.fillStyle='rgb('+v+','+Math.round(v*.93)+','+Math.round(v*.82)+')';c.fillRect(s?255-i:i,0,1,288-6*Math.sin(i*.31))}
 c.fillStyle='rgba(20,16,12,.55)';c.fillRect(0,0,256,10)
})})
// One carved window: pierced lower panel, posts, sill on brackets and a stepped hood.
function bay(at,u,y){
 at(u,y+1.94,.05,1.72,1.72,.16,pinkS);at(u,y+1.94,.12,1.32,1.5,.1,pane)
 at(u,y+2.05,.19,.055,1.3,.06,oak);at(u,y+2.12,.188,1.32,.05,.05,oak)
 at(u,y+1.46,.2,1.3,.56,.07,jalaW);at(u,y+1.765,.22,1.36,.07,.12,trim)
 for(const k of [-1,1]){at(u+k*.76,y+1.95,.2,.15,1.5,.2,trim);at(u+k*.76,y+2.6,.21,.23,.12,.27,pinkS);at(u+k*.76,y+1.29,.21,.23,.12,.27,pinkS);at(u+k*.6,y+.84,.17,.17,.28,.3,pinkS);at(u+k*.6,y+.93,.26,.15,.1,.32,trim)}
 at(u,y+1.07,.24,1.86,.22,.44,velaP);at(u,y+1.2,.25,1.94,.055,.5,trim)
 at(u,y+2.78,.32,2.02,.09,.62,pinkS);at(u,y+2.85,.28,1.9,.07,.52,trim)
 at(u,y+2.97,.15,1.4,.18,.26,pinkS);at(u,y+3.12,.13,.94,.13,.22,trim);at(u,y+3.24,.12,.5,.12,.2,pinkS)
}
// The building stands on one unbroken moulded base: foot, elephant course, cap.
function footing(at,u,L){
 at(u,.07,0,L+.72,.14,.72,trim);at(u,.17,0,L+.56,.06,.56,pinkS);at(u,.40,0,L+.4,.42,.4,gajaP);at(u,.63,0,L+.56,.06,.56,pinkS);at(u,.69,0,L+.46,.06,.46,trim)
}
// Where a carved wall meets a gallery, one square pier takes the corner.
const pierAt=(x,z)=>Math.abs(z-12)<.1&&[-4,48,100,104].some(q=>Math.abs(x-q)<.1)
function pier(at,k,y){
 at(k,y+1.84,0,.56,3.6,.56,trim);at(k,y+.36,0,.7,.68,.7,trim);at(k,y+.74,0,.76,.1,.76,pinkS)
 at(k,y+1.98,0,.32,2.1,.62,velaP);at(k,y+1.98,0,.62,2.1,.32,velaP)
 at(k,y+3.14,0,.76,.12,.76,pinkS);at(k,y+3.26,0,.68,.12,.68,trim)
}
const finialG=lathe([[.24,0],[.27,.04],[.16,.1],[.13,.14],[.23,.24],[.25,.33],[.19,.43],[.08,.49],[.1,.53],[.04,.6],[0,.72]],18)
// Passages and lobbies that the plan runs out to the front: [bay centre, opening centre, clear width].
const passages=[[-6,-5.62,2.7],[50,49.62,2.7],[-14,-14,2.0],[58,58,1.9]]
// Their ends stay open on both floors: an arch on two posts above a low pierced railing.
function openBay(at,u,y,f,w){
 const s=w/3.76,low=f?.03:.7
 at(u,y+2.45,-.13,s,.86,1,lime,arch);at(u,y+2.45,.166,s,.86,1,trim,bead);at(u,y+2.45,-.17,s,.86,1,trim,bead)
 for(const k of [-1,1]){at(u+k*(w/2+.09),y+(low+2.4)/2,.0,.2,2.4-low,.36,trim);at(u+k*(w/2+.09),y+2.45,.01,.32,.12,.46,pinkS);at(u+k*(w/2+.09),y+low+.09,.01,.3,.18,.44,pinkS)}
 const top=f?.98:1.2;at(u,y+(low+top)/2,.02,w,top-low-.06,.07,jalaW);at(u,y+low+.05,.02,w,.1,.18,trim);at(u,y+top,.02,w,.1,.24,trim)
 if(f)at(u,y+3.46,0,w+.4,.2,.3,lime)
}
// The lobby behind: floor and ceiling on each storey, doors along both sides and hanging lamps.
function lobby(c,w,z1,z2){
 const z=(z1+z2)/2,d=z2-z1
 for(let f=0;f<2;f++){
  const y=f*4;box(c,y+3.9,z,w,.24,d,trim);box(c,y+.03,z,w,.04,d,corridor)
  for(const s of [-1,1]){
   box(c+s*(w/2-.02),y+.2,z,.04,.3,d,pinkS)
   for(let k=z2-4;k>z1+2;k-=5){box(c+s*(w/2-.03),y+1.3,k,.08,2.6,1.3,trim);box(c+s*(w/2-.05),y+1.24,k,.08,2.4,1.06,oak);box(c+s*(w/2-.07),y+2.68,k,.16,.12,1.5,pinkS);for(const q of [-.25,.25])for(const h of [.66,1.8])box(c+s*(w/2-.085),y+h,k+q,.05,.9,.36,oak);instance(smooth,brass,c+s*(w/2-.13),y+1.2,k+.08,.035,.035,.035)}
  }
  for(const k of [z2-2.4,z2-10]){box(c,y+3.5,k,.018,.6,.018,bronze);instance(bowl,brass,c,y+3.14,k);instance(smooth,flame,c,y+3.3,k,.03,.075,.03);lanterns.push([c,y+3.05,k,11])}
 }
}

// Safety railing along every roof edge. `at` places a piece in the wall's own frame, from p to q, standing on height y.
function roofRail(at,p,q,y,v=-.1){
 const L=q-p,c=(p+q)/2,n=Math.max(1,Math.round(L/2))
 at(c,y+.04,v,L,.09,.22,trim);at(c,y+.33,v,L,.52,.075,jalaW);at(c,y+.63,v,L,.09,.2,trim);at(c,y+.69,v,L,.05,.27,trim)
 for(let i=0;i<=n;i++){const u=p+(i===0?.09:i===n?-.09:0)+L*i/n;at(u,y+.38,v,.18,.76,.24,trim);at(u,y+.78,v,.25,.06,.31,trim)}
}
