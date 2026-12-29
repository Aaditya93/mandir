// Arcade parts shared by every gallery bay.
const {pinkS,velaP,velaW,jalaW,janghaP,gajaP,padmaP,reliefs}=temple.materials,lanterns=[]
const flame=new T.MeshBasicMaterial({color:0xc8500c});flame.color.multiplyScalar(4)
function facet(points,n=8){let g=new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),n);const {type,parameters}=g;g=g.toNonIndexed();g.computeVertexNormals();g.type=type;g.parameters=parameters;return g}
const lathe=(points,n=20)=>new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),n)
const shaft=facet([[.2,0],[.2,.14],[.225,.18],[.225,.24],[.17,.3],[.165,.78],[.2,.82],[.2,.89],[.165,.93],[.15,1.52],[.2,1.6],[.21,1.68],[.17,1.75]])
const bowl=lathe([[0,-.13],[.02,-.11],[.03,-.07],[.012,-.03],[.05,0],[.13,.045],[.17,.11],[.19,.125],[.19,.15],[.16,.145],[.1,.07],[.03,.05]],14)
const eaveShape=new T.Shape();[[0,0],[.74,-.25],[.77,-.19],[.42,.0],[.06,.14],[0,.14]].forEach(([x,y],i)=>i?eaveShape.lineTo(x,y):eaveShape.moveTo(x,y));eaveShape.closePath()
const eave=new T.ExtrudeGeometry(eaveShape,{depth:4,bevelEnabled:false})
const smooth=new T.SphereGeometry(1,20,14)
// The building stands on one unbroken moulded base: foot, elephant course, cap.
function footing(at,u,L){
 at(u,.07,0,L+.72,.14,.72,trim);at(u,.17,0,L+.56,.06,.56,pinkS);at(u,.40,0,L+.4,.42,.4,gajaP);at(u,.63,0,L+.56,.06,.56,pinkS);at(u,.69,0,L+.46,.06,.46,trim)
}
// Where two arcades meet, one square pier takes the corner.
function pier(at,k,y){
 at(k,y+1.84,0,.56,3.6,.56,trim);at(k,y+.36,0,.7,.68,.7,trim);at(k,y+.74,0,.76,.1,.76,pinkS)
 at(k,y+1.98,0,.32,2.1,.62,velaP);at(k,y+1.98,0,.62,2.1,.32,velaP)
 at(k,y+3.14,0,.76,.12,.76,pinkS);at(k,y+3.26,0,.68,.12,.68,trim)
}
const finialG=lathe([[0,0],[.24,0],[.27,.04],[.16,.1],[.13,.14],[.23,.24],[.25,.33],[.19,.43],[.08,.49],[.1,.53],[.04,.6],[0,.72]],18)
// The ends of passages and lobbies stay open: an arch on two posts above a low pierced railing.
function openBay(at,u,y,f,w){
 const s=w/3.76,low=f?.03:.7
 at(u,y+2.45,-.13,s,.86,1,lime,arch);at(u,y+2.45,.166,s,.86,1,trim,bead);at(u,y+2.45,-.17,s,.86,1,trim,bead)
 for(const k of [-1,1]){at(u+k*(w/2+.09),y+(low+2.4)/2,.0,.2,2.4-low,.36,trim);at(u+k*(w/2+.09),y+2.45,.01,.32,.12,.46,pinkS);at(u+k*(w/2+.09),y+low+.09,.01,.3,.18,.44,pinkS)}
 const top=f?.98:1.2;at(u,y+(low+top)/2,.02,w,top-low-.06,.07,jalaW);at(u,y+low+.05,.02,w,.1,.18,trim);at(u,y+top,.02,w,.1,.24,trim)
 if(f)at(u,y+3.46,0,w+.4,.2,.3,lime)
}
// Safety railing along every roof edge. `at` places a piece in the wall's own frame, from p to q, standing on height y.
function roofRail(at,p,q,y,v=-.1){
 const L=q-p,c=(p+q)/2,n=Math.max(1,Math.round(L/2))
 at(c,y+.04,v,L,.09,.22,trim);at(c,y+.33,v,L,.52,.075,jalaW);at(c,y+.63,v,L,.09,.2,trim);at(c,y+.69,v,L,.05,.27,trim)
 for(let i=0;i<=n;i++){const u=p+(i===0?.09:i===n?-.09:0)+L*i/n;at(u,y+.38,v,.18,.76,.24,trim);at(u,y+.78,v,.25,.06,.31,trim)}
}
