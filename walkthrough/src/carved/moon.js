// ---- The moon garden, after the client's picture: a marble canopy with a ribbed dome in the middle of the garden court, deep beds of white flowers along the walks,
// dark wine-red leaves behind them, and low lanterns at the edge of the paving. The walks, the pool and the raised beds stay where the drawing has them (site.js).
const moonDice=(s=>()=>(s=s*16807%2147483647)/2147483647)(240611)
// How far a place in the court lies from the nearest paving: walks and water terrace.
function fromWalk(x,z){
 const [x0,z0]=court.t0,[x1,z1]=court.t1
 return Math.min(Math.hypot(Math.max(x0-.4-x,0,x-x1-.4),Math.max(z0-.4-z,0,z-z1-.4)),...walks.map(([a,b,w])=>{const [p,q]=px(a),[u,v]=px(b),t=Math.max(0,Math.min(1,((x-p)*(u-p)+(z-q)*(v-q))/((u-p)**2+(v-q)**2)));return Math.hypot(x-p-t*(u-p),z-q-t*(v-q))-w/2-.11}))
}
// What grows at a place: 1 white flowers, 2 wine-red leaves, 0 lawn. The line between them wanders, so no bed looks ruled.
function moonBed(x,z){
 if(x<90.45||x>117.4||z<-26.1||z>.85||atWay(x,z))return 0
 const d=fromWalk(x,z),n=.20*Math.sin(x*1.3+1.7*Math.sin(z*.7))+.16*Math.sin(z*2.1+1.3*Math.sin(x*.9));if(d<.26)return 0
 const y=bedAt(x,z);if([[.3,0],[-.3,0],[0,.3],[0,-.3]].some(([a,b])=>bedAt(x+a,z+b)!==y))return 0
 if(courtTrees.some(([a,b])=>Math.hypot(x-a,z-b)<.98)||feet.some(([a,b,w])=>Math.hypot(x-a,z-b)<(w>.5?1.12:.55)))return 0
 return d<1.30+n?1:d<2.45+n?2:0
}
// Wine-red foliage: a tuft of broad, pointed leaves that arch outwards, the inner ones upright.
const wineTuft=(()=>{
 const v=[],N=13
 for(let i=0;i<N;i++){
  const a=i*2.4,k=(i+.5)/N,lean=1.25-.95*k,l=.62+.42*((i*5)%7)/7,w=.105+.035*((i*3)%5)/5,c=Math.cos(a),s=Math.sin(a)
  // Along the leaf: outwards and up, the tip hanging. Across: a shallow fold on the rib.
  const at=(t,q)=>{const r=l*t*Math.sin(lean)*(1+.18*t),h=l*(t*Math.cos(lean)+.34*Math.sin(pi*t)*Math.sin(lean)-.10*t*t),b=q*w*Math.pow(Math.sin(pi*Math.min(.97,.10+.86*t)),.75);return [r*c-b*s,h+.35*Math.abs(b),r*s+b*c]}
  for(let j=0;j<4;j++)for(const q of [-1,1]){const A=at(j/4,0),B=at((j+1)/4,0),C=at((j+1)/4,q),D=at(j/4,q);q>0?v.push(...A,...B,...C,...A,...C,...D):v.push(...A,...C,...B,...A,...D,...C)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.computeVertexNormals();g.isPlant=true;return g})()
const wineM=new T.MeshStandardMaterial({color:0x431426,roughness:.5,side:T.DoubleSide});wineM.userData.wine=true;blooms.push(wineM)
// Low lanterns stand at the edge of the paving, on both sides in turn: a stone foot, a box of warm light, a small roof.
const glowM=new T.MeshBasicMaterial({color:0xffd09a});glowM.color.multiplyScalar(1.5)
const glowBox=new T.BoxGeometry();glowBox.userData.part='moon lantern'
const moonLamps=[]
{
 const put=moonLamps
 walks.forEach(([a,b,w])=>{
  const [x,z]=px(a),[u,v]=px(b),l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,t=-Math.atan2(dz,dx)
  for(let m=1.3,k=0;m<l-.6;m+=2.7,k++){
   const o=(k%2?1:-1)*(w/2+.24),X=x+dx*m-dz*o,Z=z+dz*m+dx*o,y=bedAt(X,Z)
   if(X<90.6||X>117.2||Z<-26||Z>.7||fromWalk(X,Z)<.08||atWay(X,Z)||feet.some(([p,q,s])=>Math.hypot(X-p,Z-q)<s+.35)||put.some(([p,q])=>Math.hypot(X-p,Z-q)<2)||[[.2,0],[-.2,0],[0,.2],[0,-.2]].some(([p,q])=>bedAt(X+p,Z+q)!==y))continue
   put.push([X,Z]);box(X,y+.09,Z,.20,.18,.20,trim,t);instance(glowBox,glowM,X,y+.275,Z,.135,.19,.135,t)
   for(const p of [-1,1])for(const q of [-1,1])box(X+(p*dx-q*dz)*.072,y+.275,Z+(p*dz+q*dx)*.072,.022,.19,.022,brass,t)
   box(X,y+.385,Z,.21,.03,.21,trim,t);box(X,y+.41,Z,.12,.025,.12,trim,t)
  }
 })
}
{
 const r=moonDice,[ex0,ez0,ex1,ez1]=CE,step=.50
 for(let gx=ex0+.6;gx<ex1-.6;gx+=step)for(let gz=ez0+.6;gz<ez1-.6;gz+=step){
  const x=gx+(r()-.5)*.36,z=gz+(r()-.5)*.36,kind=moonBed(x,z);if(!kind)continue
  const y=bedAt(x,z)+.03,clear=(u,v,r=.2)=>!moonLamps.some(([a,b])=>Math.hypot(u-a,v-b)<r)
  if(!clear(x,z,.3))continue
  if(kind===1){
   // One bush: leaves in a low dome, flowers over its whole top, each turned outwards. The bushes at the walk are lower.
   const h=Math.min(.52,.27+.16*fromWalk(x,z))+.09*r(),w=.33
   if(r()<.16)instance(plants[Math.floor(r()*4)],foliage,x,y-.02,z,.85,h*1.05,.85,r()*6)
   for(let e=0;e<6;e++){const a=e*2.4+r(),o=.17*Math.sqrt(e/6);instance(spray,leafCards[e%3],x+o*Math.cos(a),y-.03,z+o*Math.sin(a),.66,h*(1.12+.25*r()),.66,r()*6,(r()-.5)*.9)}
   const n=13+Math.floor(r()*6)
   for(let e=0;e<n;e++){const q=Math.sqrt((e+.5)/n),a=e*2.4+r()*.7,s=.040+.015*r(),u=x+w*q*Math.cos(a),v=z+w*q*Math.sin(a);if(clear(u,v))instance(moonStar,jasmine,u,y+h*(.70+.40*Math.sqrt(1-q*q*.9))+.05*r(),v,s,s,s,-a,-(.15+.75*q)-.2*r())}
  }else{
   const h=.62+.28*r();instance(wineTuft,wineM,x,y,z,h*.78,h*(.80+.25*r()),h*.78,r()*6)
   instance(wineTuft,wineM,x+(r()-.5)*.5,y,z+(r()-.5)*.5,h*.6,h*.66,h*.6,r()*6)
   for(let e=0;e<3;e++)instance(spray,wineLeaves[e],x+(r()-.5)*.3,y-.02,z+(r()-.5)*.3,.46,h*(.62+.25*r()),.46,r()*6,(r()-.5)*.9)
  }
 }
}
// ---- The canopy in the water: three eight-sided steps, eight pillars with cusped arches, a sloping eave, a ribbed dome with a gold kalash, and a lit lotus seat under it.
const ribbedDome=(()=>{
 const g=lathe([[1.0,0],[1.05,.05],[1.05,.10],[.98,.13],[1.0,.20],[1.03,.34],[1.0,.50],[.90,.68],[.74,.83],[.53,.95],[.30,1.03],[.15,1.07],[.17,1.10],[.11,1.14],[0,1.15]],96),p=g.attributes.position
 // Twenty-four ribs that fade out towards the ring at the foot and the crown.
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.028*Math.max(0,Math.min(1,(y-.13)/.12,(1.05-y)/.2))*(Math.abs(Math.cos(Math.atan2(z,x)*12))*2-1);p.setX(i,x*k);p.setZ(i,z*k)}
 g.computeVertexNormals();return g})()
const moonEave=facet([[1.0,.02],[1.50,-.17],[1.53,-.16],[1.53,-.12],[1.06,.12],[0,.12]])
const cuspArch=(()=>{
 // One side of the canopy between two pillars, 1 wide. The lower edge has seven lobes on a pointed arch.
 const s=new T.Shape(),n=7,line=[]
 for(let i=0;i<n;i++)for(let j=0;j<6;j++){const u=(i+j/6)/n,x=-.41+.82*u,q=1-Math.abs(2*u-1);line.push([x,-.62+.44*Math.pow(q,.62)+.055*Math.sin(pi*j/6)])}
 s.moveTo(-.5,0);s.lineTo(-.5,-.66);s.lineTo(-.41,-.66);for(const [x,y] of line)s.lineTo(x,y);s.lineTo(.41,-.66);s.lineTo(.5,-.66);s.lineTo(.5,0);s.closePath()
 return new T.ExtrudeGeometry(s,{depth:.10,bevelEnabled:false})})();cuspArch.userData.part='moon arch';ribbedDome.userData.part='moon dome'
const MOON={r:1.16,floor:.70,head:2.72}
{
 const [a0,b0]=court.p0,[a1,b1]=court.p1,x=(a0+a1)/2,z=(b0+b1)/2,{r,floor,head}=MOON,turn=pi/8,ap=r*Math.cos(pi/8),side=2*r*Math.sin(pi/8)
 for(const [w,y,h] of [[1.62,.08,.28],[1.47,.36,.17],[1.32,.53,.17]])instance(tier,trim,x,y,z,w,h,w,turn)
 for(let i=0;i<8;i++){
  const a=i*pi/4+turn,X=x+r*Math.sin(a),Z=z+r*Math.cos(a)
  box(X,floor+.07,Z,.27,.14,.27,trim,a);instance(shaft,trim,X,floor+.14,Z,.55,(head-floor-.14)/1.75,.55,turn)
  const b=i*pi/4;instance(cuspArch,trim,x+(ap-.05)*Math.sin(b),head,z+(ap-.05)*Math.cos(b),side-.12,1,1,b)
 }
 instance(tier,trim,x,head-.02,z,r+.09,.16,r+.09,turn);instance(moonEave,trim,x,head+.24,z,r+.06,1,r+.06,turn);instance(tier,trim,x,head+.35,z,r+.02,.14,r+.02,turn)
 instance(ribbedDome,trim,x,head+.49,z,r*.98,1.10,r*.98);instance(kalash,brass,x,head+1.74,z,.30,.40,.30)
 // The seat: a stepped pedestal with a lotus, and a lamp over it.
 instance(tier,trim,x,floor,z,.46,.22,.46,turn);instance(tier,trim,x,floor+.22,z,.34,.26,.34,turn);instance(tier,trim,x,floor+.48,z,.42,.07,.42,turn)
 for(let i=0;i<12;i++){const a=i*pi/6;instance(smooth,trim,x+.27*Math.cos(a),floor+.63,z-.27*Math.sin(a),.16,.05,.075,a,.5)}
 instance(tier,trim,x,floor+.55,z,.24,.13,.24)
 box(x,head-.24,z,.016,.46,.016,brass);instance(bowl,brass,x,head-.52,z,.9,.9,.9);oval(x,head-.33,z,.035,.09,.035,flame);lanterns.push([x,head-.72,z,46,1,.86,.62])
}
