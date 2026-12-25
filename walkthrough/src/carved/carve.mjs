// Design upgrade for the Paras Vatika temple. Plan, footprint, pillar grid and wings are untouched. The deck is level with the roof terrace.
// Each edit names the original line it refines, so a changed source fails loudly.
import fs from 'node:fs'
const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8')
const swap=(s,a,b)=>{if(!s.includes(a))throw Error('Source changed: '+a.slice(0,80));return s.replace(a,()=>b)}
const cut=(s,a,b,c)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)throw Error('Source changed: '+a.slice(0,80));return s.slice(0,i)+c+s.slice(j)}
const surat=read('../surat/temple.js'),part=(a,b)=>{const i=surat.indexOf(a),j=surat.indexOf(b,i);if(i<0||j<0)throw Error(a);return surat.slice(i,j)}
const shapes=part('function orient(','function wrap(')+part('function rect(','// Classical')+part('function ribbed(','const amalaka')+part('const ratha=','const spireLow')
export function carveTemple(s){
 // Only roof parts are skipped indoors. The dome interiors stay visible.
 s=swap(s,"key=o.elements[13]>6.52?'crown'","key=top&&o.elements[13]>6.52?'crown'")
 // The gold rings belonged to the old round shafts.
 const rings=s.indexOf('for(let x of X)for(let z of Z){\n if(x===21||x>29');if(rings>0)s=cut(s,'for(let x of X)for(let z of Z){\n if(x===21||x>29','for(const {geo,m,top,items}','')
 s=swap(s,'function add(geo,',`
const pinkS=surface(0xd19a7a),reliefs=[]
const relief=(name,color,o)=>{const m=surface(color);reliefs.push([m,name,o]);return m}
const gajaP=relief('gaja',0xcf987a,{aspect:4,tile:1.2}),naraP=relief('nara',0xcf987a,{aspect:4,tile:1.1}),velaP=relief('vela',0xcb9272,{aspect:4,tile:.9}),janghaP=relief('jangha',0xd49e80,{aspect:1.3333,tile:2})
const velaW=relief('vela',0xf3ece0,{aspect:4,tile:.9,turns:1}),jalaW=relief('jala',0xf3ece0,{aspect:1,tile:1.15,world:1}),padmaP=relief('padma',0xcf987a,{aspect:1,tile:1}),terraceP=relief(undefined,0xd9ccb8,{joint:'court'}),drumP=relief('vela',0xcb9272,{aspect:4,tile:1,turns:20}),naraR=relief('nara',0xd9ab8c,{aspect:4,tile:1,turns:17}),murti=surface(0xf6f3ec),bandR=relief('vela',0xe6cdb4,{aspect:4,tile:1,turns:2})
${shapes}
const amalaka=ribbed(24,96,10)
let drawn=false
function lofted(plan,rows,m,x=0,top=true,crown=false){
 if(!drawn)return
 const o=new T.Mesh(loft(plan,rows),m);o.position.set(x,0,C);o.castShadow=o.receiveShadow=true;o.userData.crown=crown;(top?roof:shrine).add(o)
}
function octagon(x,y,z,profile,m,r=1){
 const k='8'+JSON.stringify(profile)
 if(!cache.has(k)){let g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),8);const {type,parameters}=g;g=g.toNonIndexed();g.computeVertexNormals();g.type=type;g.parameters=parameters;cache.set(k,g)}
 add(cache.get(k),m,x,y,z,r,1,r)
}
function add(geo,`)
 s=swap(s," const key=geo.uuid+m.uuid+top\n"," if(!drawn)return\n const key=geo.uuid+m.uuid+top\n")
 // Pillars: same position, height and obstacle. Carved base, faceted shaft, ghata-pallava capital, brackets.
 s=cut(s," for(const [y,w,h,m] of [[1.01,.95,.22,rose]","}\nconst X=[5,9,13",` for(const [y,w,h,m] of [[1.01,.95,.22,pinkS],[1.17,.86,.1,cream],[1.51,.72,.58,velaP],[1.85,.82,.1,cream],[4.36,.78,.1,cream],[4.48,.92,.14,pinkS],[4.61,1.02,.12,cream],[4.86,.62,.38,velaW],[5.1,.9,.1,cream],[5.22,1.28,.18,pinkS]])block(x,y,z,w,h,w,m)
 octagon(x,1.9,z,[[.40,0],[.40,.28],[.43,.33],[.43,.42],[.35,.5],[.35,1.02],[.41,1.07],[.41,1.16],[.335,1.22],[.31,1.84]],cream)
 turned(x,2.43,z,[[.372,0],[.372,.46]],bandR,24);for(const y of [2.4,2.89])turned(x,y,z,[[.37,0],[.40,.02],[.37,.045]],pinkS,24)
 turned(x,3.7,z,[[.31,0],[.38,.03],[.38,.08],[.28,.12],[.35,.2],[.395,.3],[.36,.41],[.25,.49],[.28,.53],[.38,.6]],velaW,24)
 for(let i=0;i<8;i++){const a=i*pi/4+pi/8;orb(x+.37*Math.cos(a),4.17,z-.37*Math.sin(a),.04,.15,.1,i%2?cream:pinkS,false,a,-.32)}
 for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){block(x+u*.55,4.93,z+v*.55,u?.5:.34,.24,v?.5:.34,cream);block(x+u*.8,5.04,z+v*.8,u?.32:.3,.12,v?.32:.3,pinkS);orb(x+u*.76,4.83,z+v*.76,.1,.1,.1,cream)}
 // Bracket figures face the garden on the outer rows and the dome on the inner ones.
 const inner=Math.abs(z)===2.7,v=Math.sign(z)*(inner?-1:1)
 if(Math.abs(z)===6||inner){block(x,4.12,z+v*.52,.41,1,.16,janghaP);block(x,3.59,z+v*.5,.48,.07,.26,cream);block(x,4.65,z+v*.54,.48,.07,.28,cream)}
`)
 s=pillarPlan(s)
 // Plinth steps: a pale tread over a warmer riser, so each step reads in full sun.
 s=swap(s,'block(u,h/2,0,.35,h,6.2,cream)','block(u,h/2,0,.35,h,6.2,pinkS);block(u-.02,h-.02,0,.41,.045,6.3,cream)')
 s=swap(s,'block(21,h/2,s*(C-u),6.2,h,.35,cream)','{block(21,h/2,s*(C-u),6.2,h,.35,pinkS);block(21,h-.02,s*(C-u+.02),6.3,.045,.41,cream)}')
 // Plinth and cornice become carved bands of the same overall size.
 s=swap(s,'[.45,.38,.12,clay],[.69,.1,.06,dark]','[.47,.46,.1,gajaP],[.72,.05,.04,cream]')
 // The roof is a frame with two openings, so the domes can be seen from below.
 s=swap(s,'for(const [y,w,h,d,m] of [[5.62,40.6,.23,13,rose],[5.82,41,.17,13.45,cream],[6,41.8,.22,13.94,clay],[6.16,41.84,.1,13.98,cream],[6.31,40.7,.21,13.1,rose],[6.49,40.88,.15,13.27,cream]])block(24.5,y,0,w,h,d,m,true)',`for(const [y,w,h,d,m] of [[5.69,40.6,.38,13,naraP],[5.92,41,.09,13.45,cream],[6.03,41.8,.14,13.94,pinkS],[6.14,41.84,.08,13.98,cream],[6.32,40.7,.28,13.1,velaP],[6.51,40.88,.11,13.27,cream]]){
  for(const s of [-1,1])block(24.5,y,s*(d/2+4.6)/2,w,h,d/2-4.6,m,true)
  if(y>5.7&&y<6.4){for(const s of [-1,1])block(24.5+s*(w/2-.4),y,0,.8,h,9.2,m,true);continue}
  const fill=m===naraP?clay:m
  for(const [a,b] of [[24.5-w/2,6.2],[11.8,16.4],[25.6,24.5+w/2]])block((a+b)/2,y,0,b-a,h,9.2,a<5?m:fill,true)
  for(const s of [-1,1])block(9,y,s*3.7,5.6,h,1.8,fill,true)
 }`)
 // Chhajja: a deep sloping eave shades the colonnade.
 s=swap(s,'function finial(x,z,y,s){',`{
 const plan=rect(-20.2,20.2,-6.45,6.45),p=1.45
 lofted(plan,[[0,5.42],[p,5.06],[p+.04,5.12],[p,5.18],[p*.55,5.42],[.1,5.56]],pinkS,24.5)
 for(const [L,W,a] of [[40.4,6.45,0],[12.9,20.2,1]])for(const q of [-1,1]){const n=Math.round(L/.68);for(let i=0;i<=n;i++){const u=-L/2+L*i/n,v=q*(W+p*.97);orb(24.5+(a?v:u),5.05,a?u:v,.075,.1,.075,cream,true)}}
}
function finial(x,z,y,s){`)
 // Domes keep their form and gain a carved drum and a ribbed amalaka under the kalasha.
 s=swap(s,' finial(x,z,y+r*.93,r*.37)\n',` add(amalaka,cream,x,y+r*.96,z,r*.3,r*.12,r*.3,0,0,true);turned(x,y+r*1.03,z,[[r*.19,0],[r*.21,r*.02],[r*.13,r*.05],[0,r*.06]],pinkS,24,true);finial(x,z,y+r*1.07,r*.3)
 if(r>1)turned(x,y-.02,z,[[r*1.035,0],[r*1.035,.42],[r*.98,.5]],drumP,64,true)
`)
 // The two large domes are shells, open to the hall. The small one keeps its flat rosette.
 s=swap(s,'[[0,0],[R*.95,0],[R,.12*h],[R,.45*h],[R*.94,.83*h],[R*.94,h],[0,h]]','[[r>3?R*.7:0,0],[R*.95,0],[R,.12*h],[R,.45*h],[R*.94,.83*h],[R*.94,h],[r>3?R*.7:0,h]]')
 s=swap(s,' medallion(x,5.493,r*.77,true)\n',' if(r>3)continue\n medallion(x,5.493,r*.77,true)\n')
 s=swap(s,'for(const [x,r] of [[21,6],[9,3.54],[29,2.04]]){\n for(const [radius','for(const [x,r] of [[29,2.04]]){\n for(const [radius')
 // Shikhara: one curved ratha spire with half-spires climbing its faces, inside the old tower's outline.
 s=cut(s,'// Curved ribbed tower','block(37,22.87,0',`
const tall=spire(24,true),small=spire(9,false)
function peak(g,x,y,z,w,h){
 add(g,jalaW,x,y,z,w,h,w,0,0,true);const r=w*.185
 turned(x,y+h-.03*r,z,[[.62*r,0],[.62*r,.2*r],[.72*r,.26*r]],pinkS,16,true)
 add(amalaka,cream,x,y+h+.5*r,z,r,r*.36,r,0,0,true);turned(x,y+h+.74*r,z,[[.66*r,0],[.72*r,.07*r],[.5*r,.16*r],[0,.2*r]],pinkS,16,true);finial(x,z,y+h+.9*r,r*.72)
}
{const x=37,y=7.05
 for(const [yy,w,h,m] of [[6.72,10.5,.34,velaP],[6.97,10.8,.16,cream]])block(x,yy,0,w,h,w,m,true)
 peak(tall,x,y,0,7,13)
 for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
  peak(small,x+u*2.15,y,v*2.15,4.2,8.8);peak(small,x+u*3.4,y,v*3.4,2.9,5.4);peak(small,x+u*4.2,y,v*4.2,1.9,2.8)
  for(const q of [-1,1]){peak(small,x+u*3.35+v*q*2,y,v*3.35+u*q*2,1.8,4.4);peak(small,x+u*2.65+v*q*1.7,y+4.1,v*2.65+u*q*1.7,1.4,2.9);peak(small,x+u*4.15+v*q*1.35,y,v*4.15+u*q*1.35,1.15,2.1)}
 }
 for(const u of [-1,1])for(const v of [-1,1]){peak(small,x+u*3.45,y,v*3.45,2.05,3.5);peak(small,x+u*2.95,y+2.5,v*2.95,1.8,3.2);peak(small,x+u*2.45,y+5.1,v*2.45,1.5,2.9)}
 // Sukanasa: the stepped gable that faces the hall.
 for(let i=0;i<3;i++){block(x-4.35+.35*i,y+3+i*.9,0,.5,.9,2.6-.75*i,janghaP,true);block(x-4.35+.35*i,y+3.48+i*.9,0,.62,.1,2.8-.75*i,cream,true)}
}
`)
 s=swap(s,'block(x,4.61,z,.024,1.77,.024,gold,true)','const drop=x===21?8.75:x===9?7:5.5;block(x,(3.7+drop)/2,z,.024,drop-3.7,.024,gold)')
 s=cut(s,'for(let i=0;i<5;i++)block(38.6,1.02','for(let x of [9,21,31,38.5])',read('./idol.js')+read('./temple-extra.js'))
 // Hanging lamps: a rimmed brass bowl with a drop finial and a flame that glows.
 s=swap(s,'[[0,0],[.09,.08],[.27,.19],[.3,.26],[.05,.21],[.05,.38]],gold,18','[[0,-.16],[.028,-.13],[.045,-.085],[.018,-.045],[.05,-.02],[.075,0],[.15,.03],[.235,.09],[.275,.17],[.305,.185],[.305,.215],[.265,.21],[.2,.12],[.05,.09]],gold,24')
 s=swap(s,'orb(x,3.78,z,.081,.19,.081,glow,true)','orb(x,3.66,z,.05,.15,.05,glow,true);for(let i=0;i<6;i++)orb(x+.29*Math.cos(i*pi/3),3.55,z+.29*Math.sin(i*pi/3),.028,.045,.028,gold,true)')
 s=s.replace(/(glow=new T\.MeshBasicMaterial\(\{color:0x\w+\}\))/,'$1;glow.color.multiplyScalar(4.5)')
 // Sanctum: figure niches in place of plain panels.
 s=cut(s,' for(let i=0;i<7;i++){\n block(34+i,3,','pillar(32.96',` block(37,3.02,s*3.76,7.1,2.8,.14,janghaP);block(37,1.62,s*3.8,7.3,.1,.3,cream);block(37,4.45,s*3.8,7.3,.1,.3,cream)
 `)
 s=swap(s,'wall(40.5,0,.4,7.4)\n','wall(40.5,0,.4,7.4)\nblock(40.76,3.02,0,.14,2.8,7.1,janghaP);block(40.8,1.62,0,.3,.1,7.3,cream);block(40.8,4.45,0,.3,.1,7.3,cream)\n')
 return s
}
// Fewer, heavier pillars: outer rows carry the long beams, eight pillars ring the main dome, and the nave is clear.
function pillarPlan(s){
 s=cut(s,'const X=[5,9,13,','// Cusped stone openings',`const outer=[5,11,17.5,24.5,31,37.5,44],ringP=[[14.5,-2.7],[27.5,-2.7],[14.5,2.7],[27.5,2.7]]
for(const x of outer)for(const s of [-1,1])pillar(x,s*6)
for(const x of [5,44])for(const s of [-1,1])pillar(x,s*2)
for(const [x,z] of ringP)pillar(x,z)
`)
 s=cut(s,'for(const z of Z)for(let x=7;','for(const [y,w,h,d,m] of',`function between(x0,z0,x1,z1){
 const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),a=Math.atan2(-dz,dx),x=(x0+x1)/2,z=(z0+z1)/2
 add(arch,cream,x-.145*Math.sin(a),0,z-.145*Math.cos(a),L/4,1,1,a,0,true)
 add(cube,pinkS,x,5.43,z,L,.18,.6,a,0,true);add(cube,cream,x,5.32,z,L,.07,.68,a,0,true)
 const n=Math.round(L*2.6);for(let i=0;i<=n;i++){const t=(i/n-.5)*pi*.92,u=1.84*Math.sin(t)*L/4;add(ball,cream,x+u*Math.cos(a),3.84+1.39*Math.cos(t),z-u*Math.sin(a),.085,.1,.17,a,0,true)}
}
for(const s of [-1,1])for(let i=1;i<outer.length;i++)between(outer[i-1],s*6,outer[i],s*6)
for(const x of [5,44])for(const z of [-4,0,4])between(x,z-2,x,z+2)
for(const x of [14.5,27.5])between(x,-2.7,x,2.7)
for(const s of [-1,1]){between(14.5,s*2.7,17.5,s*6);between(24.5,s*6,27.5,s*2.7)}
`)
 return s
}
export const returned=',pinkS,velaP,velaW,jalaW,janghaP,gajaP,padmaP,terraceP,reliefs,murti,statue,spireS:small,spireG:tall,loftG:loft,rectG:rect,amalakaG:amalaka,figureS:figure.small'
// Entrance gate: same opening, height and nameplate, now pink stone with carved panels.
// Top of the ship's deck: level with the tiled roof terrace of the two-storey building. The original is 3.4.
export const DECK=8.16
// Centre of the main entrance along the road wall. Wall, forecourt, garden beds and walking rules follow it. The original is 30.
// The gate, the ship's door, portholes, beds, floor medallions and street trees share this centre line.
export const GATE=16.2
// Door in the hull: its middle and half its width.
export const DOOR={x:GATE,half:1.2}
// Outer wall of the ship's upper stair: it follows the ship's rail on deck and the narrower hull below. Pairs of x and z, stern to bow, one for each step.
export const EDGE=(()=>{
 const beam=x=>8.48*Math.sqrt(Math.max(0,1-((x-22.7)/21.8)**4)),k=y=>.79+.21*Math.sin(Math.min(1,y/(DECK-.1))*Math.PI/2)**.85
 const hull=(x,y)=>beam(22.7+(x-22.7)/k(y))*k(y),posts=Array.from({length:57},(_,i)=>{const x=22.7-21.6*Math.cos(i*Math.PI/56);return [x,beam(x)*.985]})
 const rail=x=>{const i=posts.findIndex((p,i)=>p[0]<=x&&posts[i+1][0]>x),[a,b]=[posts[i],posts[i+1]];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])-.135}
 return [5.6,6.4,...Array.from({length:22},(_,i)=>7.22+.28*i),13.4].map(x=>[+x.toFixed(2),+Math.min(rail(x),hull(x,Math.max(4.3,4.42+(x-7.22)/.28*.17-.35))-.1).toFixed(3)])
})()
export function carveCampus(s){
 const part=f=>read('./'+f)
 // Hull: finer strakes with real flare, so the ship is narrow at the water and full at the deck.
 s=cut(s,'function course(y,h,k,m){','const timber=',`// Stair hall inside the hull: plan x0-x1, z0-z1 for the lower flight; the upper flight is wide metres across and runs along edge(), ceiling at top. The steps start at foot; the deck opens from o1 to foot.
const WELL={x0:5.65,x1:18.1,z0:2.4,z1:4.9,wide:1.715,o1:9.3,foot:13.1,top:7.85}
const EDGE_LINE=EDGE_DATA,edge=x=>{let i=0;while(i<EDGE_LINE.length-2&&EDGE_LINE[i+1][0]<x)i++;const [a,b]=[EDGE_LINE[i],EDGE_LINE[i+1]];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}
// Points along that wall from p to q, moved in by d.
const along=(p,q,d)=>[p,...EDGE_LINE.map(e=>e[0]).filter(x=>x>p+.02&&x<q-.02),q].map(x=>[x,edge(x)-d])
const strakeAt=[0];for(let i=0;i<90;i++)strakeAt.push(strakeAt[i]+Math.hypot(perimeter[i+1][0]-perimeter[i][0],perimeter[i+1][1]-perimeter[i][1]))
// The hull is built up from solid layers. Each one leaves out what the hall, its door and the deck opening need.
function course(y,h,k,m){
 let line=perimeter.map(([x,z])=>[22.7+(x-22.7)*k,z*k]),hole
 const {x1,z0,z1,wide,o1,foot,top}=WELL,mid=y+h/2
 // Below the landing the hall is only as long as the steps, since the hull is narrower there.
 const x0=mid>4.23?WELL.x0:Math.max(WELL.x0,foot-((y+h-.68)/.17+1.5)*.28)
 if(mid>top)hole=[...along(o1,foot,wide+.02),...along(o1,foot,-.03).reverse()]
 else if(mid>4.23){const end=Math.min(foot+.08,7.22+((y+h-4.42)/.17+1.5)*.28);hole=[[x0,z0],[x1,z0],[x1,z1],[foot+.04,z1],...(end<foot-.05?along(end,foot+.04,wide+.05).map(([x,z])=>[x,Math.max(z1,z)]).reverse():[]),...along(x0,end,-.05).reverse()]}
 else if(mid>3.22)hole=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]
 else if(mid>.6){
  const i=line.findIndex(([x],i)=>i<90&&x<=DOOR.x-DOOR.half-.15&&line[i+1][0]>DOOR.x-DOOR.half-.15),j=line.findIndex(([x],i)=>i<90&&x<=DOOR.x+DOOR.half+.15&&line[i+1][0]>DOOR.x+DOOR.half+.15)
  const at=(n,x)=>{const [p,q]=[line[n],line[n+1]];return [x,p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0])]}
  line=[...line.slice(0,i+1),at(i,DOOR.x-DOOR.half-.15),[DOOR.x-DOOR.half-.15,z1],[x0,z1],[x0,z0],[x1,z0],[x1,z1],[DOOR.x+DOOR.half+.15,z1],at(j,DOOR.x+DOOR.half+.15),...line.slice(j+1)]
 }
 const flat=l=>l.map(([x,z])=>new T.Vector2(x-22.7,-z)),shape=new T.Shape(flat(line));if(hole)shape.holes.push(new T.Path(flat(hole)))
 const g=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false})
 g.rotateX(-pi/2);g.translate(22.7,y,0);g.rotatedUp=true
 // uv.x is the distance along the hull from the stern, so painted bands follow the curve.
 {const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const x=22.7+(p.getX(i)-22.7)/k;let j=0;while(j<89&&perimeter[j+1][0]<x)j++;const [a,b]=perimeter[j],[c,d]=perimeter[j+1];const half=strakeAt[90]/2;uv.setX(i,half+k*(strakeAt[j]+Math.hypot(c-a,d-b)*Math.min(1,Math.max(0,(x-a)/(c-a||1)))-half))}}
 const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;scene.add(o)
}
`)
 s=cut(s,'for(let i=0;i<15;i++){\n const k=.902','course(3.3,.07',`const hullK=y=>.79+.21*Math.pow(Math.sin(Math.min(1,y/(deck-.1))*pi/2),.85)
const planks=Math.round((deck-.1)/.2),plank=(deck-.1)/planks
for(let i=0;i<planks;i++)course(i*plank,plank-.001,hullK((i+.6)*plank),i%4===3?timberLight:timber)
`)
 s=cut(s,' for(let x of [6,10,14,18,22,26,34,38]){','}\nfor(let i=0;i<20;i++){',` for(let x of [GATE-8,GATE-4,GATE,GATE+4,GATE+8,36]){
 for(const y of [2.7,5.75]){
 if(s>0&&x===GATE&&y<3)continue
 const k=hullK(y),z=s*beam(x)*k+s*.02
 oval(22.7+(x-22.7)*k,y,z,.27,.27,.09,glass,a0(x,s))
 instance(ring,brass,22.7+(x-22.7)*k,y,z+s*.05,1,1,1,a0(x,s))
 }
 }
 // Marble balustrade with pierced panels and a brass handrail.
 let last
 for(let i=0;i<=56;i++){
 const x=22.7-21.6*Math.cos(i*pi/56),z=s*beam(x)*.985
 if(last&&i<55){
 const dx=x-last[0],dz=z-last[1],l=Math.hypot(dx,dz)+.03,a=-Math.atan2(dz,dx),X=x-dx/2,Z=z-dz/2
 box(X,deck+.09,Z,l,.18,.25,pinkS,a);box(X,deck+.46,Z,l,.56,.075,jalaW,a);box(X,deck+.79,Z,l,.1,.24,trim,a);box(X,deck+1.02,Z,l,.05,.07,brass,a)
 }
 // The rail opens at bow and stern for the bridges.
 if(i>0&&i<54){box(x,deck+.46,z,.19,.92,.19,trim,a0(x,s));instance(smooth,trim,x,deck+.98,z,.1,.1,.1)}
 last=[x,z]
 }
`)
 s=swap(s,'function course(y,h,k,m){','const a0=(x,s)=>-Math.atan2(s*(beam(Math.min(44.4,x+.2))-beam(Math.max(1,x-.2))),.4)\nfunction course(y,h,k,m){')
 // The first temple's masonry gives way to the white marble one in marble.js. Its lights and sanctum figure stay.
 s=swap(s,'const temple=buildShrine(shrine)\n',`const temple=buildShrine(shrine),dhwaja2=surface(0xc8141e)
for(const o of [...shrine.children,...temple.roof.children])if(o.isMesh&&!o.isInstancedMesh)o.removeFromParent()
temple.solid.length=0;temple.roof=new T.Group();scene.add(temple.roof)
`)
 s=cut(s,'for(let j=0;j<6;j++){\n const h=(j+1)*.1095','function flower(','')
 s=cut(s,' if(Math.abs(x-30)<1.3&&z>4.156',' if(Math.abs(x-30)<2.5&&z>8.1','')
 // The deck is level with the roof terrace. The outside stair is left out for now, so the rail and hull run on unbroken.
 s=swap(s,',deck=3.4,',`,deck=${DECK},`)

 // The bow taper eases in, so no crease shows amidships.
 s=swap(s,'Math.max(0,(x-29)/15)','(x<25?0:x<33?(x-25)**2/16:x-29)/15')
 s=swap(s,'course(3.3,.07,1.004,brass);course(3.37,.03,1,trim)','course(deck-.1,.07,1.004,brass);course(deck-.03,.03,1,trim)')
 s=swap(s,'course(3.4,.006,1,tileDeck)','course(deck,.006,1,tileDeck)')
 s=cut(s,'for(let i=0;i<20;i++){\n const h=(i+1)*.17','function flower(','')
 s=cut(s,' if(Math.abs(x-30)<2.5&&z>8.1',' if(Math.abs(z)>beam(x)||x<=.9','')
 s=cut(s,' if(z>8&&z<14.6&&Math.abs(Math.abs(x-30)-2.5)<.27)',' if(z>8.9&&z<15.5','')
 s=swap(s,'!(Math.abs(x-30)<2.22&&z>=7)&&','')
 s=swap(s,"y<5.04?'Processional stair':y<5.5?","y<deck+2.1?")
 s=swap(s,'plan?0:wide?2:6,','plan?0:wide?2:8.6,')
 s=swap(s,'25.74,5.707,0','23.9,deck+2.307,0')
 // Everything on the roof terrace is raised together, and has its own walking rules.
 s=swap(s,'function instance(g,m,','let lift=0,roofed=0\nfunction instance(g,m,')
 s=swap(s,'const key=g.uuid+m.uuid\n','const key=g.uuid+m.uuid+roofed\n')
 s=swap(s,'batches.set(key,{g,m,items:[]})','batches.set(key,{g,m,items:[],top:roofed})')
 s=swap(s,'o.position.set(x,y,z)','o.position.set(x,y+lift,z)')
 s=swap(s,'if(gallery)return 4.03',"if(gallery==='stair')return stairY(x,z)??0\n if(gallery)return gallery!=='top'?4.03:inWell(x,z)?stairY(x,z):onBridge(x,z)?deck+.05:aboard(x,z)?deck+.73*temple.height((34-x)/.59,9.144-z/.59):terrace.height(x,z)")
 s=swap(s,'function height(x,z){',"// The ship's staircase is a level of its own. It overlaps the forecourt at the walkway and the deck at the upper steps, where the levels hand over.\nconst gang=(x,z)=>Math.abs(x-DOOR.x)<(z>8.3?1.35:1.1)&&z>7.2&&z<10.45,astern=x=>DOOR.x*2-x,inWell=(x,z)=>astern(x)>19.3&&astern(x)<23.1&&z>edge(x)-1.675&&z<edge(x)-.06\nconst EDGE_LINE=EDGE_DATA\nfunction edge(x){let i=0;while(i<EDGE_LINE.length-2&&EDGE_LINE[i+1][0]<x)i++;const [a,b]=[EDGE_LINE[i],EDGE_LINE[i+1]];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}\nfunction stairY(x,z){\n if(gang(x,z))return .17*Math.min(4,1+Math.floor((10.45-z)/.3))\n if(Math.abs(x-DOOR.x)<1.1&&z>4.4&&z<7.3)return .68\n const out=edge(x)-.06\n x=astern(x)\n if(z>2.5&&z<4.82){if(x>14.4&&x<19.3)return .68;if(x>=19.3&&x<25.18)return .68+.17*(1+Math.floor((x-19.3)/.28));if(x>=25.18&&x<26.65)return 4.42}\n if(z>=4.82&&z<out&&x>=25.18&&x<26.65)return 4.42\n if(z>out-1.615&&z<out&&x>19.3&&x<25.18)return 4.42+.17*(1+Math.floor((25.18-x)/.28))\n return null\n}\nconst onStair=(x,z)=>[-.18,.18].every(a=>[-.18,.18].every(b=>stairY(x+a,z+b)!==null))\n// Roof, bridge and ship's deck are one walk.\nconst aboard=(x,z)=>x>.9&&x<44.5&&Math.abs(z)<=beam(x),onBridge=(x,z)=>Math.abs(z)<1.5&&(x>-4.5&&x<1.9||x>43.5&&x<48.5)\nfunction height(x,z){")
 s=swap(s,'if(gallery)return (x>-6.5',"if(gallery==='stair')return onStair(x,z)&&Math.abs(stairY(x,z)-(stairY(fx,fz)??stairY(x,z)))<=.21\n if(gallery==='top'){if(inWell(x,z))return z>edge(x)-1.515&&z<edge(x)-.22&&Math.abs(height(x,z)-height(fx,fz))<=.21;if(Math.abs(z)<1.12&&(x>-4.9&&x<1.95||x>43.45&&x<48.9))return Math.abs(height(x,z)-height(fx,fz))<=.21;if(!aboard(x,z))return terrace.free(x,z,fx,fz)}else if(gallery)return (x>-6.5")
 s=swap(s,"gallery?'Upper gallery'","gallery==='stair'?'Ship staircase':gallery==='top'&&onBridge(x,z)?'Bridge to the ship':gallery==='top'&&!aboard(x,z)?'Shrine terrace':gallery&&gallery!=='top'?'Upper gallery'")
 s=swap(s,' const {x,z,y}=camera.position\n'," const {x,z,y}=camera.position\n if(mode==='walk'&&!gallery&&y>deck&&aboard(x,z))gallery='top'\n if(mode==='walk'){\n  if(!gallery&&gang(x,z)&&z<8.6)gallery='stair'\n  else if(gallery==='stair'&&z>9)gallery=false\n  else if(gallery==='stair'&&y>deck-1.7+1.65&&z>5.5&&astern(x)>18.9&&astern(x)<21.3)gallery='top'\n  else if(gallery==='top'&&inWell(x,z)&&astern(x)>22.1)gallery='stair'\n }\n")
 s=swap(s,"'garden','gf','ff']","'garden','gf','ff','roof']")
 s=swap(s,"$('ff').onclick=","$('roof').onclick=()=>{fade();change('walk');gallery='top';camera.position.set(-2,terrace.y+1.65,-16.2);yaw=-1.5;pitch=.05;look();locationLabel();$('roof').classList.add('active')}\n$('ff').onclick=")
 s=swap(s,"'Drag to pan  ·  Scroll to zoom':'Drag to orbit  ·  Right-drag to pan  ·  Scroll to zoom'","'Drag or WASD to move  ·  Scroll to zoom':'Drag to turn  ·  WASD or arrow keys to move  ·  Q and E for down and up  ·  Scroll to zoom'")
 // The building round the ship has two storeys; the garden court keeps three.
 s=swap(s,'function facade(x,z,a,count,arcade){\n','function facade(x,z,a,count,arcade){\n const storeys=x<64?2:3,H=storeys*4\n')
 s=swap(s,' for(let f=0;f<3;f++){\n const y=f*4,L=count*4',' for(let f=0;f<storeys;f++){\n const y=f*4,L=count*4')
 s=swap(s,'at(count*2,12.34,-.14,count*4,.74,.34,lime)',"const spans=a&&(x===-4||x===48)?[[0,10.36],[13.64,24]]:[[0,count*4]];for(const [p,q] of spans)at((p+q)/2,H+.34,-.14,q-p,.74,.34,lime)")
 s=swap(s,'function wing(x1,z1,x2,z2){\n','function wing(x1,z1,x2,z2){\n const H=x1<64?8:12\n')
 s=swap(s,'box(x,6,z,w,12,d);box(x,12,z,','box(x,H/2,z,w,H,d);box(x,H,z,')
 s=swap(s,'box(x,12.34,z+s*d/2,w,.68,.24);box(x+s*w/2,12.34,z,.24,.68,d)','box(x,H+.34,z+s*d/2,w,.68,.24);box(x+s*w/2,H+.34,z,.24,.68,d)')
 s=swap(s,'box(x,H+.34,z+s*d/2,w,.68,.24);','if(x1<64)continue\n box(x,H+.34,z+s*d/2,w,.68,.24);')
 // Planting, water and garden courts.
 s=cut(s,'for(let [x,z,w,d] of [[11,12.2,29,6.4]','for(let x=-30;x<147;x+=8)',"/* SITE */")
 s=swap(s,'for(let x=-30;x<147;x+=8){tree','for(let x=GATE-44;x<149;x+=8){tree')
 s=cut(s,'for(let a of [-.66,.66])box(102','const shadow=texture','')
 s=s.replace('/* SITE */',()=>part('site.js')+part('marble.js').replace('/* MURTI */',()=>part('murti.js'))+part('terrace.js')+part('bridge.js')+part('stair.js')+part('festival.js'))
 // Walking rules follow the new ground.
 s=swap(s,' if(Math.abs(z)>beam(x)||x<=.9||x>=44.5)return 0\n',' if(gang(x,z))return stairY(x,z)\n if(Math.abs(z)>beam(x)||x<=.9||x>=44.5)return x>85?courtHeight(x,z):0\n')
 s=swap(s,'if(z>8.9&&z<15.5&&(x<25.7||x>34.7)&&x>-3.6&&x<47.2)return false',"if(gang(x,z))return Math.abs(x-DOOR.x)<1.17\n if(h<deck&&inBasin(x,z,.6))return false\n if(z>10.55&&z<15.6&&(x>-1.5&&x<GATE-4.4||x>GATE+4.4&&x<45.9))return false")
 s=cut(s,'function gate(x){','gate(30);gate(64)',part('gate.js'))
 // Both gates have one more carved panel in their piers and a name plate of 16 x 4 ft.
 s=swap(s,'gate(30);gate(64)','gate(GATE,1,1.2192,4.8768);gate(64,1,1.2192,4.8768)')
 s=swap(s,'z<18.3&&Math.abs(x-30)>2.5','z<18.3&&Math.abs(x-GATE)>2.5')
 s=swap(s,'z<18.5&&Math.abs(x-30)>2.4','z<18.5&&Math.abs(x-GATE)>2.4')
 s=swap(s,'camera.position.set(30,1.65,21.4)','camera.position.set(GATE,1.65,21.4)')
 s=swap(s,'x<47.55&&z>-8.81&&z<13','x<47.55&&z>-11.5&&z<13')
 s=swap(s,"y<1.7?'Garden approach'","y<1.7?(z<12.6&&inBasin(x,z,4)?'Ship and basin':'Garden approach')")
 // The ground-floor galleries round the second court open where a bay has no railing.
 s=swap(s,' const court=x>88.4&&x<115.6&&z>-23.6&&z<-.3\n',` const lawn=x>88.4&&x<115.6&&z>-23.6&&z<-.3,arcade=x>85.45&&x<118.55&&z>-26.55&&z<2.55&&!(x>87.6&&x<116.4&&z>-24.4&&z<.4)
 const bay=(q,...k)=>k.some(c=>Math.abs(q-c)<1.4),opening=(z<-23.5&&z>-24.5&&bay(x,98,114))||(z>-.4&&z<.5&&bay(x,106,90))||(x>87.5&&x<88.5&&bay(z,-10))||(x>115.5&&x<116.5&&bay(z,-14))
 const court=lawn||arcade||opening
`)
 s=swap(s,'if(court&&[97,107].some(a=>[-17,-7].some(b=>Math.hypot(x-a,z-b)<2)))return false','if(court&&inPool(x,z,.42))return false')
 // Terraces: the courtyard's patterned marble, inside a pink stone border.
 s=swap(s,' box(x,.28,z,w+.26,.56,d+.26,shade)\n',` for(const [p,q] of parts){box((p+q)/2,.28,z,q-p+(slot?.04:.16),.56,d+.16,pinkS);box((p+q)/2,.58,z,q-p+(slot?.05:.2),.05,d+.2,trim)}
 if(x1>64){plane(scene,x,H+.13,z,w-.1,d-.1,temple.materials.pinkS);plane(scene,x,H+.16,z,w-1.5,d-1.5,temple.materials.terraceP)}
`)
 s=swap(s,'function facade(x,z,a,count,arcade){\n',''+part('arcade.js').replace(/\$/g,'$$$$')+'\nfunction facade(x,z,a,count,arcade){\n')
 s=swap(s,'scene.fog.far=wide||plan?550:200','scene.fog.far=wide||plan?2600:walk?480:1900')
 s=swap(s,'scene.fog.near=wide||plan?390:77','scene.fog.near=wide||plan?420:walk?77:230')
 // Gallery bays: faceted columns with bracket figures, a deep eave, and a finished back wall.
 s=cut(s," for(const k of [u-2,...j===count-1?[u+2]:[]]){\n at(k,y+1.8,0,.28",' if(f||(j%4!==2',` for(const k of [u-2,...j===count-1?[u+2]:[]]){
 if(pierAt(x+k*co,z-k*si)){pier(at,k,y);continue}
 at(k,y+.23,0,.48,.46,.48,trim);at(k,y+.48,0,.42,.06,.42,pinkS);at(k,y+.5,0,1,1,1,trim,shaft)
 at(k,y+2.29,0,.42,.09,.42,pinkS);at(k,y+2.41,0,.56,.16,.56,trim);at(k,y+3.05,0,.36,1.14,.38,trim)
 for(const q of [-1,1]){at(k,y+2.99,q*.22,.44,.84,.08,janghaP);at(k,y+2.53,q*.25,.52,.07,.2,pinkS);at(k,y+3.45,q*.25,.52,.07,.2,pinkS)}
 }
 instance(eave,pinkS,x+(u+2)*co+.16*si,y+3.62,z-(u+2)*si+.16*co,1,1,1,a-pi/2)
`)
 s=swap(s," if(!f&&x===116&&z===0&&j===3)continue\n at(u,y+1.28",` if(!f&&x===116&&z===0&&j===3)continue
 for(const q of [-1,1]){at(u+q*1.4,y+.45,-2.96,1.2,.8,.07,sand);at(u+q*1.4,y+.9,-2.94,1.2,.13,.11,velaP)}
 at(u,y+2.84,-2.86,1.86,.14,.32,pinkS);at(u,y+2.97,-2.88,1.3,.13,.26,trim);at(u,y+3.09,-2.9,.7,.12,.2,pinkS)
 at(u,y+3.45,-2.95,4,.26,.08,velaP);at(u-2,y+3.65,-1.5,.24,.28,2.9,trim)
 if(!pierAt(x+(u-2)*co,z-(u-2)*si)){at(u-2,y+1.95,-2.95,.62,1.1,.08,trim);at(u-2,y+1.95,-2.9,.46,.92,.05,janghaP);at(u-2,y+2.54,-2.92,.74,.09,.16,pinkS);at(u-2,y+1.36,-2.9,.7,.08,.22,pinkS)}
 if((j+f)%2===0){at(u,y+3.4,-1.45,.018,.8,.018,bronze);at(u,y+2.95,-1.45,1,1,1,brass,bowl);at(u,y+3.12,-1.45,.03,.075,.03,flame,smooth);lanterns.push([x+u*co-1.45*si,y+2.9,z-u*si-1.45*co,11])}
 at(u,y+1.28`)
 s=swap(s,'if(x===100&&f===0){','if(x===100&&f===0){pier(at,0,y);pier(at,4,y);')
 s=swap(s,'at(L/2,y+3.58,.14,L,.06,.32,sand)','if(f===storeys-1)at(L/2,y+3.945,-1.45,L+.2,.03,3.8,trim)')
 s=swap(s,'at(L/2,y+3.51,.12,L,.045,.27,trim)','if(x!==100||f)at(L/2,y+3.5,.04,L,.045,.27,trim)')
 s=swap(s,"for(const edge of [-.34,-2.58])at(","if(x!==100||f)for(const edge of [-.34,-2.58])at(")
 // The gallery corners were open to the sky.
 s=swap(s,'facade(88,-24,0,7,true);',`for(const [x,z] of [[86.5,-25.5],[117.5,-25.5],[86.5,1.5],[117.5,1.5]])for(let f=0;f<3;f++){box(x,f*4+3.91,z,3.1,.24,3.1,trim);box(x,f*4+.04,z,3,.022,3,corridor);if(f===2)box(x,11.945,z,3.3,.03,3.3,trim)}
facade(88,-24,0,7,true);`)
 s=swap(s,'at(L/2,y+3.91,-1.45,L+.26,.24,3.85,trim)','at(L/2,y+3.91,-1.45,L+(arcade?.26:.95),.24,3.85,trim)')
 // Every floor line carries a carved stone band.
 s=swap(s,'at(L/2,y+3.72,.34,L+.18,.1,.26,sand)','at(L/2,y+3.72,.33,L+(arcade?.18:.94),.1,.28,pinkS);if(!arcade)at(L/2,y+3.5,.08,L+.1,.34,.16,velaP)')
 // Outer walls: carved pilasters mark the bays and each window becomes a small stone jharokha.
 s=cut(s,' at(u,y+1.94,.04,1.5,1.66,.14,shade)',' }\n }\n }\n const spans',` const way=!a&&z===12&&passages.find(q=>q[0]===x+u)
 if(way)openBay(at,way[1]-x,y,f,way[2]);else bay(at,u,y)
 for(const k of [u-2,...j===count-1?[u+2]:[]]){
 if(pierAt(x+k*co,z-k*si))continue
 const foot=f?.02:.7
 at(k,y+(foot+3.49)/2,.07,.46,3.49-foot,.16,trim);at(k,y+2.02,.13,.3,2.02,.1,velaP)
 at(k,y+foot+.14,.11,.56,.28,.26,trim);at(k,y+foot+.31,.12,.6,.08,.3,pinkS);at(k,y+3.2,.13,.54,.13,.26,pinkS)
 }
 if(!f&&!j)footing(at,count*2,count*4)
`)
 // The plan runs these lobbies through to the front of the building.
 s=swap(s,'wing(-24,-15,-7,12);wing(51,-15,60,12)','wing(-24,-15,-7,12,[-14,2.0]);wing(51,-15,60,12,[58,1.9])')
 // A wing with a lobby is two blocks with the corridor between them.
 s=swap(s,'function wing(x1,z1,x2,z2){','function wing(x1,z1,x2,z2,slot){\n const parts=slot?[[x1,slot[0]-slot[1]/2],[slot[0]+slot[1]/2,x2]]:[[x1,x2]];if(slot)lobby(slot[0],slot[1],z1,z2)')
 s=swap(s,'box(x,H/2,z,w,H,d);box(x,H,z','for(const [p,q] of parts)box((p+q)/2,H/2,z,q-p,H,d);box(x,H,z')
 // Parapet: carved band, stone coping and a pierced marble railing. Its top is 1.3 m above the roof floor.
 s=swap(s,'at(count*2,12.68,-.1,count*4,.09,.42,bronze)','for(const [p,q] of spans){at((p+q)/2,H+.34,.05,q-p,.4,.08,velaP);at((p+q)/2,H+.7,-.1,q-p+.1,.1,.46,pinkS)}for(const [p,q] of spans)roofRail(at,p,q,H+.75)')
 // Carved lotus rosettes replace the loose petals.
 s=cut(s,'function flower(x,y,z,r,m){','const nameplate=',`function flower(x,y,z,r,m,a=0){box(x,y,z,2*r,2*r,.07,padmaP,a)}
`)
 // Boundary wall: a compound wall on all four sides, with framed panels, coping and post finials.
 s=cut(s,'for(let [a,b] of [[-24,26],[34,60],[68,128]]){','let seed=802',`function boundary(x0,z0,L,a){
 const co=Math.cos(a),si=Math.sin(a),n=Math.round(L/4),p=L/n,at=(u,y,v,w,h,d,m)=>box(x0+u*co+v*si,y,z0-u*si+v*co,w,h,d,m,a)
 at(L/2,1,0,L,2,.3,lime);at(L/2,.12,0,L+.1,.24,.5,trim);at(L/2,.28,0,L+.06,.08,.42,pinkS)
 at(L/2,1.86,0,L,.1,.38,trim);at(L/2,1.97,0,L+.1,.12,.56,pinkS);at(L/2,2.06,0,L+.06,.06,.42,trim)
 for(let i=0;i<=n;i++){
  const u=i*p;at(u,1.1,0,.46,2.2,.5,trim);at(u,.14,0,.6,.28,.64,trim);at(u,1.1,0,.28,1.25,.54,velaP);at(u,2.22,0,.62,.09,.66,pinkS);at(u,2.3,0,.5,.07,.52,trim)
  instance(finialG,trim,x0+u*co,2.33,z0-u*si,.8,.8,.8)
  if(i===n)continue
  for(const s of [-1,1]){
   const c=u+p/2,w=p-1.1
   for(const h of [.54,1.62])at(c,h,s*.165,w,.07,.07,pinkS);for(const e of [-1,1])at(c+e*(w/2-.035),1.08,s*.163,.07,1.02,.066,pinkS)
   for(const e of [-1,1])at(c+e*(w/2+.42)/2,1.08,s*.155,w/2-.60,.84,.05,jalaW)
   const X=c*co+s*.15*si,Z=-c*si+s*.15*co;flower(x0+X,1.08,z0+Z,.42,pinkS,a+(s<0?pi:0))
  }
 }
}
for(const [a,b] of [[-31,GATE-4],[GATE+4,60],[68,133]])boundary(a,18,b-a,0)
boundary(-31,18,56,pi/2);boundary(133,18,56,pi/2);boundary(-31,-38,164,0)
`)
 // Paving: patterned marble over the whole plot, from the kerb to the back wall.
 s=swap(s,'plane(scene,50,-.012,0,165,37,tiles(0xe0d1bd,44,10))','const paving=surface(0xd2bea2);plane(scene,51,-.012,-9.575,164,56.85,paving)')
 s=swap(s,"plane(scene,50,.002,24,190,10,finish('clean_asphalt',54,3,0x989898,.86))","plane(scene,50,.002,24,520,10,finish('clean_asphalt',148,3,0x989898,.86))")
 s=swap(s,'for(let i=-43;i<144;i+=5)','for(let i=-208;i<310;i+=5)')
 s=swap(s,'box(50,.04,z,190,.1,.3,trim)','box(50,.04,z,520,.1,.3,trim)')
 // Street front: real balconies with doors, pierced railings and canopies.
 s=cut(s,'for(let x of [76,94,118]){','for(let [x,z] of [[-17,5]',`for(const x of [74,94,118]){
 const at=(u,y,v,w,h,d,m)=>box(x+u,y,13.03+v,w,h,d,m)
 box(x,6.5,12.48,3.44,13,1.1,lime);stop(x,12.7,4,1.4)
 for(const s of [-1,1])at(s*1.56,6.5,-.5,.36,13,1.1,trim)
 at(0,.07,-.5,4.16,.14,1.72,trim);at(0,.17,-.5,4,.06,1.56,pinkS);at(0,.40,-.5,3.84,.42,1.4,gajaP);at(0,.63,-.5,4,.06,1.56,pinkS);at(0,.69,-.5,3.9,.06,1.46,trim)
 bay(at,0,0)
 for(const y of [4,8]){
  at(0,y+1.42,.02,1.62,2.56,.1,pinkS);at(0,y+1.4,.05,1.3,2.36,.1,pane);at(0,y+1.4,.11,.06,2.36,.05,oak);for(const h of [.95,1.9])at(0,y+h,.108,1.3,.055,.046,oak)
  for(const s of [-1,1]){at(s*.74,y+1.4,.08,.16,2.5,.2,trim);at(s*.74,y+2.55,.09,.24,.12,.26,pinkS)}
  at(0,y+.16,.44,3,.1,1.04,trim);at(0,y+.02,.42,2.8,.2,.94,velaP);at(0,y-.1,.40,2.5,.06,.8,trim)
  for(const s of [-1,1]){at(s*.95,y-.24,.3,.24,.24,.56,pinkS);at(s*.95,y-.42,.17,.2,.16,.32,trim)}
  at(0,y+.62,.88,2.62,.66,.07,jalaW);at(0,y+.99,.88,2.96,.09,.18,trim);at(0,y+.27,.88,2.9,.07,.14,pinkS)
  for(const s of [-1,1]){
   at(s*1.38,y+.62,.44,.07,.66,.8,jalaW);at(s*1.38,y+.99,.42,.18,.09,.86,trim);at(s*1.38,y+.27,.42,.14,.07,.86,pinkS)
   at(s*1.38,y+.66,.88,.2,.92,.2,trim);at(s*1.38,y+1.8,.88,.12,1.6,.12,trim);at(s*1.38,y+2.52,.88,.26,.14,.26,pinkS)
  }
  at(0,y+2.66,.46,2.94,.16,1.02,velaP);at(0,y+2.79,.52,3.3,.1,1.24,pinkS);at(0,y+2.87,.48,3,.07,1.08,trim);at(0,y+2.97,.4,2.3,.14,.84,pinkS);at(0,y+3.1,.32,1.5,.12,.62,trim)
 }
 at(0,12.4,-.5,3.6,.42,1.24,velaP);at(0,12.66,-.5,3.9,.1,1.5,pinkS);at(0,12.75,-.5,3.7,.09,1.34,trim);at(0,13.02,-.5,3.6,.12,1.24,pinkS);for(const s of [-1,0,1])instance(finialG,trim,x+s*1.5,13.08,12.53,.8,.8,.8)
}
`)
 // The plain roof rooms give way to stair and lift rooms placed as on the plan (terrace.js).
 s=cut(s,'for(let [x,z] of [[-17,5]','// Vary the beam','')
 return s
}
// Court trees stand on a clear trunk, so nobody walks through the leaves.
export function carvePlants(s){
 return swap(s,'function tree(x,z,r){\n',`const leafSpots=[],setPlant=(g,m,...k)=>instance(g,g===branches?bark:m,...k)
function tree(x,z,r,up=0){
 leafSpots.length=0
 const instance=(g,m,X,y,Z,...k)=>{if(g===spray)leafSpots.push([X,y+up,Z]);setPlant(g,m,X,y+up,Z,...k)}
 if(up)setPlant(branches,bark,x,up/2+.02,z,.142*r,up+.08,.142*r)
`)
}
// Lets any surface carry a painted pattern: material.userData.paint is shader text that may change the colour, set `gild` for gold leaf,
// or set `ground`, the colour in the hollows of a carving. See festival.js.
function paintable(s){
 s=swap(s,"'#include <map_fragment>')\n  .replace('#include <normal_fragment_begin>'","'#include <map_fragment>')\n  .replace('#include <normal_fragment_begin>',()=>(m.userData.paint??'')+'\\nmetalnessFactor=mix(metalnessFactor,.8,gild);roughnessFactor=mix(roughnessFactor,.34,gild);\\n#include <normal_fragment_begin>').replace('#include <normal_fragment_begin>'")
 s=swap(s,"float cavity=1.;","float cavity=1.,gild=0.;vec3 ground=vec3(-1.);\n  // n petals round the origin between two radii, and a plain disc. Edges are one pixel soft.\n  float petals(vec2 p,float n,float r0,float r1,float w,float px){float r=length(p),t=clamp((r-r0)/(r1-r0),0.,1.),u=abs(fract(atan(p.y,p.x)*n/6.28318)-.5)*2.,e=px*n/(3.14*max(r,.01));return (1.-smoothstep(-e,e,u-w*pow(sin(3.14159*pow(t,.75)),.8)))*step(r0,r)*step(r,r1);}\n  float disc(vec2 p,float r,float px){return 1.-smoothstep(-px,px,length(p)-r);}")
 s=swap(s,"diffuseColor.rgb*=mix(1.,.5+.5*cavity,.8);","diffuseColor.rgb*=mix(1.,.5+.5*cavity,.8);if(ground.r>=0.)diffuseColor.rgb=mix(ground,diffuseColor.rgb,smoothstep(.45,.92,cavity));")
 s=swap(s,"m.customProgramCacheKey=()=>'surat'+mode+","m.customProgramCacheKey=()=>'surat'+mode+(m.userData.paint??'')+")
 return s
}
export function carveLight(original){
 // A leaf card seen edge-on smears into a dark streak, so it is dropped before that happens.
 const rest=swap(read('../surat/baked.js'),"'varying vec4 fromHub;\\n'+s.fragmentShader","'varying vec4 fromHub;\\n'+s.fragmentShader.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>\n  #ifdef CARD\n  if(abs(dot(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),normalize(vViewPosition)))<.30)discard;\n  #endif`)"),i=rest.indexOf('const prepared=')
 // Same result as an inverse transpose for stretched and turned pieces, at a fraction of the work per corner.
 return original.slice(0,original.indexOf('const prepared='))+`
kind(temple.materials.pinkS,'white_plaster_02',.55,.5,temple.materials.pinkS.color,.6)
for(const [m,relief,o] of temple.materials.reliefs){kind(m,'white_plaster_02',.55,.42,m.color,.62);Object.assign(kinds.get(m),{relief,...o})}
kind(temple.materials.murti,'white_plaster_02',.8,.12,temple.materials.murti.color,.3)
kind(paving,'marble_01',.3,.36,new T.Color(0xeee6d8),.45);Object.assign(kinds.get(paving),{joint:'court'})
// The roof terraces, the ship's deck and the mandir share the courtyard's floor.
kind(temple.materials.terraceP,'marble_01',.3,.36,new T.Color(0xeee6d8),.45);Object.assign(kinds.get(temple.materials.terraceP),{joint:'court'})
kind(tileDeck,'marble_01',.3,.36,new T.Color(0xeee6d8),.45);Object.assign(kinds.get(tileDeck),{joint:'court'})
kind(corridor,'marble_01',.35,.5,new T.Color(0xe2d8c8),.3);Object.assign(kinds.get(corridor),{joint:'floor'})
lamps.push(...lanterns,[12.7,deck+3.1,-.95,20],[12.7,deck+3.1,.95,20])
for(const k of kinds.values())k.hue??=k.type.startsWith('oak')?1:.22
`+paintable(swap(swap(swap(rest.slice(i).replace("m.bumpMap=null\n","m.bumpMap=null;m.userData.kind=k\n"),"${k.joint?`{","${k.joint==='tile'?`{\n   vec2 q=wPos.xz/.6,id=floor(q),e=(.5-abs(fract(q)-.5))*.6;float px=max(length(fwidth(wPos.xz))*.7,.0005),h=fract(sin(dot(id,vec2(41.3,289.1)))*4375.5);\n   // Joints narrower than a pixel keep their average brightness, so distant roofs still read as tiled.\n   float d=min(e.x,e.y),joint=(1.-smoothstep(.011,.011+px,d))*clamp(.034/px,0.,1.);\n   diffuseColor.rgb*=mix(1.,.80+.40*h,clamp(.3/px,0.,1.));\n   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.54,.45),joint*.85);\n  }`:k.joint==='court'?`"+read('./court-floor.glsl')+"`:k.joint?`{"),"{HUB:''}","{CARD:''}"),"'q.x=rUv.x*6.;'","'q.x=rUv.x*'+(k.turns??6).toFixed(1)+';'").replace('k.tile,k.joint]','k.tile,k.joint,k.turns]'))
 .replace('wNor=normalize(transpose(inverse(mat3(full)))*objectNormal);','{mat3 q=mat3(full);wNor=normalize(q*(objectNormal/vec3(dot(q[0],q[0]),dot(q[1],q[1]),dot(q[2],q[2]))));}')
 .replace('baked*=baked*${RANGE.toFixed(1)};','baked=.004*exp(baked*6.6201);{float q=dot(baked,vec3(.2126,.7152,.0722)),k=smoothstep(.02,.45,q);baked=mix(vec3(q),baked,mix(.5,.86,k))*mix(1.3,1.,k);}\n  // The hall on the ship: warmer, and a little deeper towards the dome, so the white marble does not wash out to grey.\n  if(wPos.x>14.&&wPos.x<31.&&abs(wPos.z)<4.7&&wPos.y>8.6&&wPos.y<18.)baked*=vec3(1.07,.97,.86);')
 +'\nscene.children.filter(o=>o.material===contact).forEach(o=>scene.remove(o))\n'
 +`// The idol is lit by its lamps, evenly and without lightmap seams.
{
 const m=temple.materials.statue;m.roughness=.34;m.envMapIntensity=.25
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',\`#include <lights_fragment_end>
  {vec3 n=(vec4(normal,0.)*viewMatrix).xyz;float f=.5+.5*n.x,u=.5+.5*n.y,side=abs(n.z);
  reflectedLight.indirectDiffuse=diffuseColor.rgb*(vec3(1.,.84,.66)*(.05+.60*f*f+.07*side*f)+vec3(.95,.86,.78)*.10*u);}
  reflectedLight.indirectSpecular*=.5;\`)}
}
`
 // The small shrines' figures sit in shade, lit by their own lamp.
 +`seated.envMapIntensity=.25;seated.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',\`#include <lights_fragment_end>
 {vec3 n=(vec4(normal,0.)*viewMatrix).xyz;float f=clamp(dot(normal,normalize(vViewPosition)),0.,1.);reflectedLight.indirectDiffuse=diffuseColor.rgb*(vec3(1.,.84,.66)*(.08+.55*f*f)+vec3(.95,.86,.78)*.10*(.5+.5*n.y));}\`)}
`
 // Land beyond the modelled ground runs on into the haze, so no edge shows against the sky.
 +'{const far=new T.Mesh(new T.RingGeometry(150,4000,64,1),finish("grass_ground",1259,1259,0xffffff,.99));far.material.color.setRGB(1.2,2.2,2.3);far.receiveShadow=false;far.rotation.x=-pi/2;far.position.set(45,-.35,0);scene.add(far);scene.fog.color.setRGB(.34,.355,.35)}\n'
}
