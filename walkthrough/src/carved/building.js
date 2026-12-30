// ---- The two buildings, storey by storey, from the architect's floor plans. plan.json holds the drawn walls, doors, windows,
// floor outlines and shafts in the model's metres. w0 and w1 are the building round the ship, e0 to e2 the one round the garden court.
const PLAN=PLAN_DATA
// Levels on the plan: ground 0.00, then 0.45, 4.05 and 7.65. The garden building has one storey more, so its roof is at 11.25.
const LEVELS=[.45,4.05,7.65,11.25],STOREY=3.6,CLEAR=3.45,SILL=.9,HEAD=2.4,DOOR_TOP=2.1
// The client's change to the drawing: the block between the ship and the garden building (trust office, dining hall, kitchen) has storeys of 15 ft (4.572 m)
// instead of 3.6 m. The ground floor is one level throughout; from the first floor up the block stands higher, and steps lead up to it from the lobby. Its roof has no steps: the client had them removed.
// [z0,z1,x]: between z0 and z1 the block begins at x. Steps: storey, x at the foot, x at the top, z from, z to, number of risers.
const RAISED={storey:4.572,west:[[-36,-19.7,44.88],[-19.7,10,45.72]],steps:[[1,44.22,45.72,-17.84,-12.84,6]]},EXTRA=RAISED.storey-STOREY
const raisedAt=(b,x,z)=>b==='w'&&x<64&&RAISED.west.some(([p,q,c])=>z>=p&&z<q&&x>=c-.01)
// Floor of a storey, and its clear height, at a place in a building.
const floorAt=(b,f,x,z)=>LEVELS[f]+(raisedAt(b,x,z)?f*EXTRA:0),clearAt=(b,x,z)=>CLEAR+(raisedAt(b,x,z)?EXTRA:0)
const edgeMid=e=>[(e[0]+e[2])/2,(e[1]+e[3])/2]
// A floor rectangle in parts that each lie on one level.
const splitLevels=(b,q)=>b!=='w'||q[2]<44.9?[q]:RAISED.west.flatMap(([p,r,c])=>{const z0=Math.max(q[1],p),z1=Math.min(q[3],r);return [[q[0],z0,Math.min(q[2],c),z1],[Math.max(q[0],c),z0,q[2],z1]]}).filter(([x0,z0,x1,z1])=>x1-x0>.01&&z1-z0>.01)
// How far the steps have risen at a place on them, from the lower floor. Null beside them.
const stepRise=(f,x,z)=>{for(const [k,a,b,p,q,n] of RAISED.steps)if(k===f&&x>=a&&x<b&&z>=p&&z<=q)return f*EXTRA/n*(1+Math.floor((x-a)/(b-a)*n*.999999));return null}
const floorsOf=b=>b==='w'?2:3,sheetOf=(b,f)=>PLAN.floors[b+f]
// What a walker cannot pass, for each storey: [x0,z0,x1,z1, 1 when it is only a railing].
const solids=[[],[],[]],roofSolids={w:[],e:[]}
// Pieces of ground that are neither level 0 nor floor: steps and ramps. Each has a rectangle and a height.
const slopes=[]
const wallM=plaster(0xf4e6ca)
// Door leaves, frames and tables. tests/architecture/section.mjs tells them from the walls by this mark.
oak.userData.joinery=honey.userData.joinery=true
// The walls themselves. tools/measure-building.mjs measures from their faces, not from frames and trim.
wallM.userData.masonry=true
const clearGlass=new T.MeshStandardMaterial({color:0x24343a,roughness:.06,metalness:0,transparent:true,opacity:.3,depthWrite:false})
// A wall frame. n is the side it faces: 0 +z, 1 +x, 2 -z, 3 -x. u runs along the wall, v points outward.
function frameOf(n,c,lo,hi){
 const a=[0,pi/2,pi,-pi/2][n],co=Math.round(Math.cos(a)),si=Math.round(Math.sin(a)),x=n===0?lo:n===2?hi:c,z=n===1?hi:n===3?lo:c
 const at=(u,y,v,w,h,d,m,g=cube)=>instance(g,m,x+u*co+v*si,y,z-u*si+v*co,w,h,d,a)
 return {at,a,L:hi-lo,U:q=>n===0||n===3?q-lo:hi-q,X:(u,v)=>x+u*co+v*si,Z:(u,v)=>z-u*si+v*co}
}
const within=(list,x,z)=>list.some(([a,b,c,d])=>x>=a&&x<=c&&z>=b&&z<=d)
const inPlan=(b,f,x,z)=>within(sheetOf(b,f).plan,x,z)&&!within(sheetOf(b,f).duct,x,z)
// Railing with a pierced panel, 1.1 m high.
function guardRail(at,p,q,y,v=-.17){
 const L=q-p,c=(p+q)/2,n=Math.max(1,Math.round(L/2));if(L<.1)return
 at(c,y+.09,v,L,.18,.22,trim);at(c,y+.55,v,L,.76,.075,jalaW);at(c,y+.97,v,L,.09,.2,trim);at(c,y+1.055,v,L,.09,.26,pinkS)
 for(let i=1;i<n;i++)at(p+L*i/n,y+.55,v,.16,.8,.2,trim)
}
// ---- Windows: a stone frame through the wall, clear glass, oak bars. Outside, a sill on brackets and a stepped hood.
function windowAt(at,u,y,w,t,sill,head,out){
 const h=head-sill,m=y+(sill+head)/2,v=-t/2,small=w<1
 for(const s of [-1,1])at(u+s*(w/2+.02),m,v,.09,h+.04,t+.08,pinkS)
 at(u,y+head+.02,v,w+.2,.09,t+.1,pinkS);at(u,y+sill-.02,v,w+.24,.08,t+.16,trim)
 if(small)at(u,m,v,w,h,.05,jalaW)
 else{
  at(u,m,v,w,h,.012,clearGlass);at(u,m,v,.05,h,.05,oak);at(u,y+head-.42,v,w,.045,.045,oak)
  for(const s of [-1,1])at(u+s*(w/2-.045),m,v,.05,h,.045,oak)
 }
 if(!out)return
 if(small){at(u,y+head+.12,.08,w+.3,.07,.24,trim);return}
 at(u,y+sill+.2,.05,w,.4,.05,jalaW);at(u,y+sill+.42,.06,w+.06,.05,.1,trim)
 for(const s of [-1,1]){at(u+s*(w/2+.1),m,.05,.13,h+.1,.12,trim);at(u+s*(w/2+.1),y+head-.05,.06,.2,.11,.18,pinkS);at(u+s*(w/2-.12),y+sill-.3,.1,.16,.22,.22,pinkS)}
 at(u,y+sill-.13,.13,w+.44,.17,.3,velaP);at(u,y+sill-.03,.14,w+.52,.05,.34,trim)
 at(u,y+head+.13,.19,w+.6,.08,.44,pinkS);at(u,y+head+.2,.16,w+.48,.06,.36,trim);at(u,y+head+.3,.08,w*.72,.14,.18,pinkS);at(u,y+head+.41,.07,w*.44,.09,.15,trim)
}
// ---- Stairs and lifts of the plan. Two flights of 12 risers of 15 cm, treads of 25 cm, round a core, with a landing half way.
const STAIRS=PLAN.stairs.map(s=>({...s,lo:Math.min(s.a[0],s.d[0]),hi:Math.max(s.a[1],s.d[1])}))
const RISER=.15,GOING=.25
function stairs(s,y){
 const put=(lat0,lat1,p,q,y0,y1,m)=>{const l=(lat0+lat1)/2,t=s.s*(p+q)/2,w=lat1-lat0,d=q-p;s.ax?box(l,(y0+y1)/2,t,w,y1-y0,d,m):box(t,(y0+y1)/2,l,d,y1-y0,w,m)}
 const A=s.s*s.a[2],D=s.s*s.d[2],E=s.s*s.end
 for(let i=1;i<12;i++){
  const h=y+i*RISER,p=A+(i-1)*GOING,k=y+3.6-i*RISER,q=D+(i-1)*GOING
  put(s.a[0],s.a[1],p,p+GOING,Math.max(y,h-.32),h-.04,pinkS);put(s.a[0],s.a[1],p-.02,p+GOING,h-.04,h,trim)
  put(s.d[0],s.d[1],q,q+GOING,k-.32,k-.04,pinkS);put(s.d[0],s.d[1],q-.02,q+GOING,k-.04,k,trim)
 }
 const p=A+11*GOING;put(s.lo,s.hi,p,E,y+1.64,y+1.8,corridor)
 if(D<A-.01)put(s.d[0],s.d[1],D+11*GOING,p,y+1.64,y+1.8,corridor)
 // Brass handrails on the core side of each flight.
 const near=s.a[0]<s.d[0]
 for(const [l,start,up] of [[near?s.a[1]-.07:s.a[0]+.07,A,1],[near?s.d[0]+.07:s.d[1]-.07,D,-1]]){
  const L=11*GOING,H=11*RISER,m=start+L/2,Y=y+(up>0?1.8/2+.08:3.6-.9-.08)+.95,tilt=Math.atan2(H,L)*up*s.s
  s.ax?box(l,Y,s.s*m,Math.hypot(L,H),.05,.05,brass,-pi/2,tilt):box(s.s*m,Y,l,Math.hypot(L,H),.05,.05,brass,0,tilt)
 }
}
// A lift shaft with its door on side n, one storey high.
function liftShaft([b,x0,z0,x1,z1,n],y,h,list){
 const f=frameOf(n,n===0?z1:n===2?z0:n===1?x1:x0,n%2?z0:x0,n%2?z1:x1),D=n%2?x1-x0:z1-z0,m=y+h/2,{at,L}=f,W=1.1,t=.15
 for(const s of [0,1])at(s?L-t/2:t/2,m,-D/2,t,h,D,lime);at(L/2,m,-D+t/2,L,h,t,lime)
 for(const s of [-1,1])at(L/2+s*(W/2+(L-W)/4),m,-t/2,(L-W)/2,h,t,lime);at(L/2,y+(DOOR_TOP+h)/2,-t/2,W,h-DOOR_TOP,t,lime)
 for(const s of [-1,1]){at(L/2+s*W/4,y+DOOR_TOP/2,-.09,W/2-.01,DOOR_TOP,.05,brass);at(L/2+s*(W/2+.05),y+DOOR_TOP/2,.02,.12,DOOR_TOP+.1,.1,pinkS)}
 at(L/2,y+DOOR_TOP+.08,.03,W+.34,.16,.14,trim);at(L/2+W/2+.3,y+1.15,.01,.12,.2,.03,bronze)
 list.push([x0,z0,x1,z1])
}
// ---- One storey
// The carved panels on passage walls: [building, storey, x, z]. rooms/shell.js keeps clear of them.
const wallPanels=[]
const wallRect=([ax,c0,c1,lo,hi])=>ax?[c0,lo,c1,hi]:[lo,c0,hi,c1]
function storey(b,f){
 const F=sheetOf(b,f),y0=LEVELS[f],S=solids[f],here=(x,z)=>[floorAt(b,f,x,z),clearAt(b,x,z)]
 for(const [x0,z0,x1,z1] of F.slab.flatMap(q=>f?splitLevels(b,q):[q]))box((x0+x1)/2,(f?floorAt(b,f,(x0+x1)/2,(z0+z1)/2):y0)-.075,(z0+z1)/2,x1-x0,.15,z1-z0,corridor)
 // Brass inlays identify the written area inside a wider open floor. They have no collision volume.
 for(const {rect:[x,z,X,Z]} of F.zones||[]){
  const w=.024
  for(const v of [z+w/2,Z-w/2])box((x+X)/2,y0+.002,v,X-x,.004,w,brass)
  for(const u of [x+w/2,X-w/2])box(u,y0+.002,(z+Z)/2,w,.004,Z-z-2*w,brass)
 }
 const shafts=STAIRS.filter(s=>s.b===b)
 for(const w of F.walls){
  const [ax,c0,c1,lo,hi,low]=w,t=c1-c0,c=(c0+c1)/2,mid=(lo+hi)/2,[y,CLEAR]=ax?here(c,mid):here(mid,c)
  const outside=(q,s)=>{const p=s>0?c1+.3:c0-.3;return !(ax?inPlan(b,f,p,q):inPlan(b,f,q,p))}
  if(b==='w'&&!f&&!ax&&Math.abs(c-3.86)<.1&&lo>48&&hi<55){
   // The wash counter beside the ground-floor toilets.
   box(mid,y+.42,c,hi-lo,.84,t,wallM);box(mid,y+.87,c,hi-lo+.02,.06,t+.3,trim);S.push([...wallRect(w),1]);continue
  }
  if(low){
   // A balcony front: parapet and railing, open above, under a beam.
   const n=ax?1:c<-13?2:0,{at,L}=frameOf(n,n===2?c0:c1,lo,hi)
   at(L/2,y+.2,-t/2,L,.4,t,wallM);roofRail(at,0,L,y+.4,-t/2);at(L/2,y+3.2,-t/2,L,.5,t+.02,wallM);at(L/2,y+3.0,-t/2,L+.04,.1,t+.14,pinkS);at(L/2,y+3.24,.02,L,.34,.06,velaP)
   for(const k of [.1,L-.1]){at(k,y+1.7,-t/2,.2,2.6,t+.04,trim);at(k,y+2.88,-t/2,.32,.14,t+.16,pinkS)}
   S.push([...wallRect(w),1]);continue
  }
  const holes=F.win.filter(k=>k[0]===ax&&Math.abs((k[1]+k[2])/2-c)<.1&&k[3]>lo-.05&&k[4]<hi+.05).sort((p,q)=>p[3]-q[3])
  const put=(p,q,y0,y1)=>{if(q-p>.004)ax?box(c,y+(y0+y1)/2,(p+q)/2,t,y1-y0,q-p,wallM):box((p+q)/2,y+(y0+y1)/2,c,q-p,y1-y0,t,wallM)}
  let from=lo
  for(const [,,,p,q] of holes){
   const m=(p+q)/2,wide=q-p,out=[1,-1].find(s=>outside(m,s))
   // A window over a stair landing sits above the landing.
   const landing=shafts.some(s=>s.ax!==ax&&Math.abs(c-s.end)<.4&&m>s.lo-.2&&m<s.hi+.2),sill=landing?2.45:wide<1?1.65:SILL,head=landing?3.3:HEAD
   put(from,p,0,CLEAR);put(p,q,0,sill);put(p,q,head,CLEAR);from=q
   const n=ax?(out===-1?3:1):(out===-1?2:0),{at,U}=frameOf(n,out===-1?c0:c1,lo,hi)
   windowAt(at,U(m),y,wide,t,sill,head,out!==undefined&&!landing)
  }
  put(from,hi,0,CLEAR);S.push(wallRect(w))
 }
 for(const [ax,c0,c1,lo,hi] of F.doors){
  const c=(c0+c1)/2,t=c1-c0,L=hi-lo,{at}=frameOf(ax?1:0,c1,lo,hi),[y,CLEAR]=ax?here(c,(lo+hi)/2):here((lo+hi)/2,c)
  at(L/2,y+(DOOR_TOP+CLEAR)/2,-t/2,L,CLEAR-DOOR_TOP,t,wallM)
  for(const k of [.035,L-.035])at(k,y+DOOR_TOP/2,-t/2,.07,DOOR_TOP,t+.07,pinkS)
  at(L/2,y+DOOR_TOP+.05,-t/2,L+.12,.1,t+.09,pinkS)
 }
 // Long blank walls beside a passage carry framed panels, one opposite each arch.
 for(const e of F.edges)if(e[5]){
  const n=e[4],c=n%2?e[0]:e[1],lo=n%2?e[1]:e[0],hi=n%2?e[3]:e[2],into=n===0||n===1?-1:1,N=Math.max(1,Math.round((hi-lo)/4)),[y]=here(...edgeMid(e))
  for(let j=0;j<N;j++){
   const q=lo+(j+.5)*(hi-lo)/N,near=k=>k[0]===(n%2?1:0)&&k[3]<q+.75&&k[4]>q-.75&&(c-(k[1]+k[2])/2)*-into>1&&(c-(k[1]+k[2])/2)*-into<3.6,w=F.walls.find(k=>near(k)&&k[3]<q-.6&&k[4]>q+.6)
   if(!w||F.win.some(near)||F.doors.some(near)||F.walls.some(k=>k!==w&&near(k)))continue
   const {at,X,Z}=frameOf(n,into<0?w[2]:w[1],q-1,q+1);wallPanels.push([b,f,X(1,0),Z(1,0)])
   at(1,y+1.72,.03,.86,1.3,.07,janghaP);for(const s of [-1,1])at(1+s*.5,y+1.72,.04,.12,1.42,.1,trim);at(1,y+1.02,.07,1.24,.1,.18,pinkS);at(1,y+2.45,.08,1.3,.1,.2,pinkS);at(1,y+2.54,.07,1.0,.08,.16,trim)
  }
 }
 // Doors stand open, as they are drawn.
 for(const [x0,z0,x1,z1] of F.leaves){
  const w=Math.max(x1-x0,.045),d=Math.max(z1-z0,.045),x=(x0+x1)/2,z=(z0+z1)/2,[y]=here(x,z)
  box(x,y+DOOR_TOP/2,z,w,DOOR_TOP-.05,d,oak);for(const h of [.6,1.5])w>d?box(x,y+h,z,w*.66,.6,d+.02,honey):box(x,y+h,z,w+.02,.6,d*.66,honey)
 }
 // Shafts for pipes and air: a pierced screen closes every side that shows. Where the drawing runs the outer wall past the shaft, it is that plain wall.
 for(const [x0,z0,x1,z1] of F.duct)for(const [n,c,p,q] of [[0,z1,x0,x1],[2,z0,x0,x1],[1,x1,z0,z1],[3,x0,z0,z1]]){
  const [y,CLEAR]=here((x0+x1)/2,(z0+z1)/2),tall=CLEAR/3.45
  const edge=F.edges.some(e=>e[4]===n&&Math.abs((n%2?e[0]:e[1])-c)<.2&&(n%2?e[1]:e[0])<p+.1&&(n%2?e[3]:e[2])>q-.1),passage=b==='w'?n===1&&Math.abs(c-39.33)<.05||n===2&&Math.abs(c+6.93)<.05:n===0&&Math.abs(c+29.53)<.05||n===2&&Math.abs(c-4.54)<.05||n===3&&Math.abs(c-121.05)<.05
  if(!edge&&!passage||F.walls.some(w=>w[0]===n%2&&!w[5]&&w[1]<c+.03&&w[2]>c-.03&&w[3]<p+.1&&w[4]>q-.1))continue
  const past=F.edges.find(e=>e[4]===n&&Math.abs((n%2?e[0]:e[1])-c)>.1&&Math.abs((n%2?e[0]:e[1])-c)<.2&&(n%2?e[1]:e[0])<p+.1&&(n%2?e[3]:e[2])>q-.1),next=past&&F.walls.find(w=>w[0]===n%2&&!w[5]&&w[1]<c+.03&&w[2]>c-.03&&Math.abs(w[4]-p)<.03)
  if(next){
   const m=(next[1]+next[2])/2,t=next[2]-next[1]
   n%2?box(m,y+CLEAR/2,(p+q)/2,t,CLEAR,q-p,wallM):box((p+q)/2,y+CLEAR/2,m,q-p,CLEAR,t,wallM)
   S.push(n%2?[next[1],p,next[2],q]:[p,next[1],q,next[2]]);continue
  }
  const {at,L}=frameOf(n,c,p,q);at(L/2,y+CLEAR/2,-.1,L,CLEAR,.06,jalaW);for(const h of [.05,1.2,2.3,3.38])at(L/2,y+h*tall,-.1,L,.1,.14,h>3?trim:pinkS)
  S.push(n%2?[c-.2,p,c+.05,q]:[p,c-.2,q,c+.05])
 }
 for(const s of shafts){stairs(s,y0);if(b==='e')continue}
 for(const l of PLAN.lifts)if(l[0]===b)liftShaft(l,y0,CLEAR,S)
 // The wash corners behind the treatment rooms and the doctor's room had daylight only and looked blue beside the warm rooms.
 const wash=b==='e'?[67.4,72.28,77.16,82.04].map(x=>[x+2.4,9.55,5]).filter(([x,z])=>(f===1||x<70||f===0&&x>84)&&!F.lamps.some(l=>Math.hypot(l[0]-x,l[1]-z)<1.2)):[]
 for(const [x,z,area] of [...F.lamps,...wash]){
  const [y,CLEAR]=here(x,z)
  box(x,y+CLEAR-.2,z,.018,.4,.018,bronze);instance(bowl,brass,x,y+CLEAR-.5,z);instance(smooth,flame,x,y+CLEAR-.34,z,.03,.075,.03)
  lanterns.push([x,y+CLEAR-.62,z,area>30?52:area>8?34:area>4?18:10,1,.84,.64])
 }
}
// ---- Arcades: open sides of passages. The railing stands on the parapet line of the plan. `open` lists the bays without a railing on the ground floor.
// The plan draws no columns, so they keep clear of every way in: [building, side, line, ends without a pier, how far the end piers step back on the ground floor].
const arcadeEnds=[['w',0,-9.99,[1,0]],['w',1,60.16,[0,1]],['e',0,-14.74,[0,1]],['e',2,-.99,[1,0]],['e',3,80.66,[0,0],-.3]]
function postsOf(b,n,c,L,U){
 const even=(p,q)=>{const N=Math.max(1,Math.round((q-p)/4));return Array.from({length:N},(_,i)=>p+(q-p)*i/N)}
 if(b!=='w'||n!==1||c!==60.16)return [...even(0,L),L]
 // The east passage: one bay for each of its two flights of steps, even bays between them.
 const stops=[0,...waysIn.filter(w=>w[0]===b&&w[1]===n&&w[2]===c).flatMap(w=>[U(w[4])-.24,U(w[3])+.24]).sort((p,q)=>p-q)];stops[stops.length-1]=L
 return [...stops.slice(1).flatMap((q,i)=>even(stops[i],q)),L]
}
// The way in to the dining hall from the east, between z -14.37 and -11.37, has a gate of its own in the design of the outer gates (drawn at the end of gate.js).
// Its opening is the arcade's: only the two columns, the arch and the eave of that bay give way to it. DINING: middle, half the opening, width of a pier, its two faces.
const DINING={z:-12.87,half:1.5,pier:.8,x0:59.83,x1:60.85}
// The corner column beside the trust office's board has its base, carved panel and cap at the same heights as the column on the wall at the board's other end (see dress).
const PAIR={wide:.56,cap:.58,c:9.43,x1:60.16,j:3}
function cornerPier(at,u,v,y,E){
 const {wide:w,cap:q}=PAIR,h=1.8+E,m=y+1.75+E/2
 at(u,y+2.1,v,w,4.2,w,trim);at(u,m,v,.32,h,w+.06,velaP);at(u,m,v,w+.06,h,.32,velaP)
 at(u,y+.15,v,q+.02,.26,q+.02,trim);at(u,y+.31,v,q+.04,.07,q+.04,pinkS);at(u,y+2.86+E,v,q,.12,q+.04,pinkS)
}
// Round the common lobby the plan sets the ground floor 60 cm back from the floors above. At the client's request its columns, arches and corner pilasters stand
// under those of the upper floors, in one straight line: the columns come down to the ground beside the steps. Walls, floors and steps stay as drawn.
const IN_LINE=[[-14.74,-14.14],[-.99,-1.59]],inLine=(b,f,e)=>b!=='e'||f||e[2]>80.67?e:e.map((v,i)=>i===1||i===3?(IN_LINE.find(q=>q[0]===v)??[0,v])[1]:v)
// The bays of the arcades, for facade.js: [placing function, middle, floor, width, height against 3.45 m, depth].
const BAYS=[]
function arcadeSide(b,f,e,open=[],drawn=e){
 const n=e[4],c=n%2?e[0]:e[1],lo=n%2?e[1]:e[0],hi=n%2?e[3]:e[2],F=frameOf(n,c,lo,hi),{L,U,X,Z,a}=F,y=floorAt(b,f,...edgeMid(e)),clear=clearAt(b,...edgeMid(e)),k9=.9*clear/CLEAR,posts=postsOf(b,n,c,L,U),N=posts.length-1,v0=-.075
 const [,,,bare=[0,0],back=0]=arcadeEnds.find(q=>q[0]===b&&q[1]===n&&q[2]===(n%2?drawn[0]:drawn[1]))??[],moved=c!==(n%2?drawn[0]:drawn[1])
 const base=(u,w)=>{if(moved){F.at(u,.225,v0,w,.45,w,trim);F.at(u,.4,v0,w+.05,.07,w+.05,pinkS)}}
 // Everything is drawn 10% lower than the 4 m bay it was designed for, and as much taller as the storey is.
 const at=(u,h,v,w,d,t,m,g)=>F.at(u,y+h*k9,v+v0,w,d*k9,t,m,g),pushRect=(u0,u1,w,low,v=0)=>{const x=[X(u0,v0+v-w),X(u1,v0+v+w)],z=[Z(u0,v0+v-w),Z(u1,v0+v+w)];solids[f].push([Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z),low])}
 at(L/2,3.5,0,L,.06,.27,trim);F.at(L/2,y+clear-.02,v0,L,.06,.3,lime)
 // The front and the back bracket meet in the middle and are wide enough for the scallops at the foot of the arch to end inside them.
 // The one on the other side is turned round, not mirrored: a mirrored copy in a batch shows its inside.
 const bracket=(u,side)=>{for(const v of [-.031,-.312]){const D=1.5,q=v0+(side>0?v+.027*D:v+.207*D);instance(corbel,trim,X(u,q),y+2.47*k9,Z(u,q),1.15,k9,D,a+(side>0?0:pi))}}
 const mine=u=>b==='w'&&!f&&n===1&&c===60.16&&Math.abs(Math.abs(Z(u,0)-DINING.z)-1.74)<.02
 for(let j=0;j<=N;j++){
  const u=posts[j],p=(posts[j+1]??0)-u,k=p/4
  if(j===0||j===N){if(!bare[j?1:0]){const q=u+(j?-.2:.2),v=f?0:back;b==='w'&&c===60.16?cornerPier(F.at,q,v+v0,y,clear-CLEAR):pier((U,Y,V,...r)=>at(U,Y,V+v,...r),q,0);base(q,.6);pushRect(q-.28,q+.28,.28,0,v)}
   // Where a wall takes the place of the pier, the arch springs from a bracket on it, above head height.
   else{const s=j?-1:1;bracket(u,s);at(u+s*.15,2.41,0,.3,.12,.68,trim);at(u+s*.12,2.32,0,.24,.07,.56,pinkS)}}
  else if(mine(u)){const z=DINING.z+Math.sign(Z(u,0)-DINING.z)*(DINING.half+DINING.pier/2);solids[0].push([DINING.x0,z-DINING.pier/2,DINING.x1,z+DINING.pier/2])}
  else{
   base(u,.56);at(u,.23,0,.48,.46,.48,trim);at(u,.48,0,.42,.06,.42,pinkS);at(u,.5,0,1,1,1,trim,shaft)
   at(u,2.29,0,.42,.09,.42,pinkS);at(u,2.41,0,.56,.16,.56,trim);at(u,3.05,0,.36,1.14,.38,trim)
   // The carved panel stands on the face of the brackets, between the two rings.
   for(const q of [-1,1]){at(u,2.99,q*.31,.44,.84,.08,janghaP);at(u,2.53,q*.28,.52,.07,.2,pinkS);at(u,3.45,q*.28,.52,.07,.2,pinkS)}
   for(const side of [-1,1]){bracket(u,side);for(const q of [-.31,.315])at(u+side*.49,3.315,q,1,1,1,sand,roundel)}
   pushRect(u-.24,u+.24,.24)
  }
  if(j===N)continue
  const m=u+p/2
  if(mine(u)&&mine(posts[j+1]))continue
  BAYS.push([F.at,m,y,p,clear/CLEAR,v0])
  at(m,2.45,-.14,k,1,1,lime,arch);at(m,2.45,.162,k,1,1,trim,bead);at(m,2.45,-.17,k,1,1,trim,bead)
  // The eave is short on the side that faces the bow of the boat, to leave open space there.
  instance(eave,pinkS,X(u+p,0),y+clear-.18,Z(u+p,0),b==='w'&&n===3?.35:1,1,k,a-pi/2)
  const i0=u+(j?.2:bare[0]?0:.45),i1=u+p-(j<N-1?.2:bare[1]?0:.45)
  // A bay may be open over its whole width, or only over the part [from,to] the steps take.
  const gap=f?null:open.find(g=>g.x>u+.05&&g.x<u+p-.05)
  const runs=!gap?[[i0,i1]]:gap.w?[[i0,Math.max(i0,gap.x-gap.w/2)],[Math.min(i1,gap.x+gap.w/2),i1]]:[]
  for(const [q,r] of runs)if(r-q>.2){guardRail(F.at,q,r,y,v0);pushRect(q,r,.11,1)}
 }
}
// What facade.js needs to dress an outer face: building, storey, edge, the middles of its pilasters and the stretches with a way in.
const FACES=[]
// ---- Outer face: plinth, floor bands, pilasters between the windows, cornice and roof railing.
function dress(b,f,e,skip=[]){
 const own={b,f,e,posts:[],skip};FACES.push(own)
 const [x0,z0,x1,z1,n,open]=e,c=n%2?x0:z0,lo=n%2?z0:x0,hi=n%2?z1:x1,{at,L,U}=frameOf(n,c,lo,hi),y=floorAt(b,f,...edgeMid(e)),E=clearAt(b,...edgeMid(e))-CLEAR,F=sheetOf(b,f)
 if(!f){
  let spans=[[-.2,L+.2]];for(const [p,q] of skip)spans=spans.flatMap(([a,d])=>[[a,Math.min(d,p)],[Math.max(a,q),d]].filter(([a,d])=>d-a>.05))
  for(const [p,q] of spans)footing((u,h,v,w,d,t,m)=>at(u,h*.62,v,w,d*.62,t,m),(p+q)/2,q-p-.4)
 }else{at(L/2,y-.2,.05,L+.1,.3,.14,velaP);at(L/2,y-.02,.08,L+.16,.09,.2,pinkS);at(L/2,y-.38,.07,L+.14,.07,.18,trim)}
 if(open)return
 const near=k=>k[0]===(n%2?1:0)&&Math.abs((k[1]+k[2])/2-c)<.25&&k[4]>lo-.05&&k[3]<hi+.05
 const busy=[...F.win.filter(near),...F.doors.filter(near),...F.walls.filter(k=>near(k)&&k[5]),...F.duct.map(q=>n%2?[1,n===1?q[2]:q[0],n===1?q[2]:q[0],q[1],q[3]]:[0,n===0?q[3]:q[1],n===0?q[3]:q[1],q[0],q[2]]).filter(near)].map(k=>[U(k[3]),U(k[4])].sort((p,q)=>p-q)).concat(skip)
 const N=Math.max(1,Math.round(L/3.6)),foot=f?.05:.02
 for(let j=0;j<=N;j++){
  let u=Math.min(L-.24,Math.max(.24,L*j/N)),ok=false
  for(const d of [0,.3,-.3,.6,-.6,.9,-.9]){const q=u+d;if(q>.2&&q<L-.2&&!busy.some(([a,b])=>q+.52>a&&q-.52<b)){u=q;ok=true;break}}
  if(!ok)continue
  const pair=b==='w'&&n===0&&c===PAIR.c&&hi===PAIR.x1&&j===PAIR.j,w=pair?PAIR.wide-.42:0;if(pair)u+=w/2-.03
  own.posts.push(u)
  at(u,y+(foot+3.1+E)/2,.05,.42+w,3.1+E-foot,.14,trim);at(u,y+1.75+E/2,.1,pair?.32:.28,1.8+E,.1,velaP);at(u,y+foot+.13,.09,pair?PAIR.cap+.02:.52,.26,.24,trim);at(u,y+foot+.29,.1,pair?PAIR.cap+.04:.56,.07,.28,pinkS);at(u,y+2.86+E,.1,pair?PAIR.cap:.5,.12,.24,pinkS)
 }
}
function crownOf(b,e,gaps=[]){
 const [x0,z0,x1,z1,n]=e,c=n%2?x0:z0,lo=n%2?z0:x0,hi=n%2?z1:x1,{at,L,U}=frameOf(n,c,lo,hi),H=floorAt(b,floorsOf(b),...edgeMid(e))-.16
 let spans=[[0,L]];for(const [p,q] of gaps.map(g=>g.map(U).sort((p,q)=>p-q)))spans=spans.flatMap(([a,d])=>[[a,Math.min(d,p)],[Math.max(a,q),d]].filter(([a,d])=>d-a>.05))
 for(const [p,q] of spans){
  const u=(p+q)/2,l=q-p;at(u,H-.2,.06,l+.12,.34,.2,velaP);at(u,H+.0,.12,l+.3,.1,.34,pinkS);at(u,H+.08,.1,l+.24,.08,.28,trim)
  at((p+q)/2,H+.34,-.14,q-p,.74,.34,lime);at((p+q)/2,H+.34,.05,q-p,.4,.08,velaP);at((p+q)/2,H+.7,-.1,q-p+.02,.1,.46,pinkS);roofRail(at,p,q,H+.75)}
}
// ---- Steps and ramps from the ground to the floor at 0.45: three risers of 15 cm, treads of 30 cm, ramps 1:10.
function stepsUp(n,c,lo,hi){
 const {at,L}=frameOf(n,c,lo,hi)
 for(const [i,h] of [[1,.15],[0,.3]]){at(L/2,h/2-.02,.3*i+.15,L,h-.04,.3,pinkS);at(L/2,h-.02,.3*i+.165,L+.03,.04,.33,trim)}
 const far=c+(n===0||n===1?.6:-.6),[p,q]=[Math.min(c,far),Math.max(c,far)],lift=v=>v<.3?.3:.15
 slopes.push(n%2?{r:[p,lo,q,hi],h:x=>lift(Math.abs(x-c))}:{r:[lo,p,hi,q],h:(x,z)=>lift(Math.abs(z-c))})
}
// Ramp along z between x0 and x1, from the ground at z0 up to the floor at z1.
function rampUp(x0,x1,z0,z1,rails=[1,1]){
 const L=Math.abs(z1-z0),up=Math.sign(z1-z0),t=Math.atan2(.45,L)*up,x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,l=Math.hypot(L,.45)
 box(x,.225-.05,z,l,.1,w,courtP0,-pi/2,t);box(x,.06,z+up*L*.2,w-.1,.12,L*.6,pinkS)
 for(const s of [-1,1]){
  if(!rails[(s+1)/2])continue
  const X=x+s*(w/2-.05);box(X,.225+.05,z,l,.2,.1,trim,-pi/2,t);for(const h of [.6,.92])box(X,.225+h,z,l,.045,.045,brass,-pi/2,t)
  for(let i=0;i<=3;i++)box(X,.45*i/3+.46,z0+(z1-z0)*i/3-up*(i===3?.04:i?0:-.04),.06,.92,.06,bronze)
  solids[0].push([X-.05,Math.min(z0,z1),X+.05,Math.max(z0,z1),1])
 }
 slopes.push({r:[x0,Math.min(z0,z1),x1,Math.max(z0,z1)],h:(q,k)=>.45*Math.min(1,Math.max(0,(k-z0)/(z1-z0)))})
}
const courtP0=temple.materials.terraceP
// The garden court is entered where the drawn walks meet its passages: from the north, the west and the east. Third value: half the width of the walks there.
const courtWays=[[0,103.985,1.445],[1,-12.695,1.445],[3,-13.215,.525]]
const waysIn=[
 ['w',0,-9.99,-1.9,0],['w',1,60.16,-14.37,-11.37],['w',1,60.16,-32.01,-29.01],['w',0,9.43,45.87,48.92],['w',0,9.43,58.22,59.96],
 ['e',0,-14.74,67.32,79.38],['e',2,-.99,67.32,79.38],...courtWays.map(([n,q,w])=>['e',n,[-26.92,89.62,1.67,118.23][n],q-w,q+w])]
for(const [,n,c,lo,hi] of waysIn)stepsUp(n,c,lo,hi)
rampUp(-3.2,-1.9,-5.5,-9.99,[0,1]);rampUp(79.38,80.66,-10.23,-14.74,[1,0]);rampUp(79.38,80.66,-5.5,-.99,[1,0])
for(const b of ['w','e']){
 const top=floorsOf(b)
 for(let f=0;f<top;f++){
  storey(b,f)
  for(const e of sheetOf(b,f).edges){
   const n=e[4],c=n%2?e[0]:e[1],lo=n%2?e[1]:e[0],hi=n%2?e[3]:e[2],{U}=frameOf(n,c,lo,hi)
   const ways=f?[]:waysIn.filter(w=>w[0]===b&&w[1]===n&&Math.abs(w[2]-c)<.02&&w[3]>=lo-.1&&w[4]<=hi+.1).map(w=>[U(w[3]),U(w[4])].sort((p,q)=>p-q))
   dress(b,f,e[5]?e:inLine(b,f,e),b==='w'&&n===0&&c===-9.99&&!f?[...ways,[0,1.3]]:ways)
   if(!e[5])continue
   // The forecourt's porches are open from end to end on the ground floor; elsewhere only the bay with the steps is.
   const N=Math.max(1,Math.round((hi-lo)/4)),wide=b==='e'&&Math.abs(c)<15&&!(n%2)&&c<0&&lo<70
   const open=f?[]:wide?Array.from({length:N},(_,j)=>({x:(j+.5)*(hi-lo)/N})):b==='w'&&n===0?[{x:1.6,w:3.2}]:ways.map(([p,q])=>({x:(p+q)/2,w:q-p}))
   arcadeSide(b,f,inLine(b,f,e),open,e)
  }
 }
}
// Ends of the lobbies and passages, open under an arch: [building, storey, side, wall line, from, to, 1 with a railing].
const OPEN_ENDS=[['w',1,0,11.17,-16.44,-14.51,1],['w',0,0,9.43,45.87,48.92],['w',0,0,9.43,58.22,59.96],...[0,1,2].flatMap(f=>[['e',f,3,67.3,-16.16,-14.29,1],['e',f,3,67.3,-1.44,.72,1]])]
for(const [b,f,n,c,lo,hi,rail] of OPEN_ENDS){
 const {at,L}=frameOf(n,c,lo,hi),mid=n%2?[c,(lo+hi)/2]:[(lo+hi)/2,c],y=floorAt(b,f,...mid),E=clearAt(b,...mid)-CLEAR,s=L/3.8
 at(L/2,y+2.2+E,-.21,s,.86,.6,lime,arch);at(L/2,y+2.2+E,-.02,s,.86,.6,trim,bead);at(L/2,y+3.36+E,-.08,L+.02,.2,.17,lime)
 for(const k of [.08,L-.08]){at(k,y+1.1+E/2,-.08,.16,2.2+E,.26,trim);at(k,y+2.22+E,-.08,.28,.12,.36,pinkS);at(k,y+.12,-.08,.28,.24,.36,pinkS)}
 if(rail){guardRail(at,.16,L-.16,y,-.08);solids[f].push(n%2?[c,lo,c+.2,hi,1]:[lo,c-.2,hi,c,1])}
}
// Dining hall: 24 tables for four and the serving table, where the plan draws them.
// The boxes here are what the bake sees. Visitors see the shaped pieces of rooms/dining.js at the same places (light.js takes these boxes out).
const standIns=[],standIn=(x,h,z,...q)=>{standIns.push([x,h,z]);box(x,h,z,...q)}
{
 const y=LEVELS[0],seat=(x,z,s)=>{standIn(x,y+.44,z,.44,.05,.42,oak);standIn(x,y+.7,z+s*.2,.44,.5,.04,oak);for(const u of [-.18,.18])for(const v of [-.17,.17])standIn(x+u,y+.21,z+v,.04,.42,.04,bronze)}
 const table=(x,z,w,d)=>{standIn(x,y+.74,z,w,.05,d,honey);standIn(x,y+.67,z,w-.16,.09,d-.16,oak);for(const u of [-1,1])standIn(x+u*(w/2-.25),y+.32,z,.09,.64,d-.3,oak)}
 for(let j=0;j<8;j++)for(const x of [50.56,53.42,56.5]){
  const z=-20.98+2.656*j;table(x,z,1.6,1.04);for(const u of [-.33,.33])for(const s of [-1,1])seat(x+u,z+s*.78,s)
  solids[0].push([x-.8,z-.95,x+.8,z+.95,1])
 }
 for(const [x,z,w,d] of [[53.5,-24.62,4,.62],[47.12,-23.82,1.9,.76]]){table(x,z,w,d);solids[0].push([x-w/2,z-d/2,x+w/2,z+d/2,1])}
}
// ---- Roofs
for(const b of ['w','e']){
 const top=floorsOf(b)
 for(const [x0,z0,x1,z1] of PLAN[b].roof.flatMap(q=>splitLevels(b,q)))box((x0+x1)/2,floorAt(b,top,(x0+x1)/2,(z0+z1)/2)-.075,(z0+z1)/2,x1-x0,.15,z1-z0,courtP0)
 for(const e of sheetOf(b,top-1).edges){
  const [x0,z0,x1,z1,n]=e;crownOf(b,e,b==='w'&&n===1&&x0===-3.2?[[-1.62,1.62]]:[])
 }
}
// ---- Where the 15 ft block rises above the rest: the walls that close the difference, railings along the edge, and the steps.
{
 const T=.15,[,,,s0,s1]=RAISED.steps[0],face=(n,c,lo,hi,y0,y1)=>{const {at,L}=frameOf(n,c,lo,hi);at(L/2,(y0+y1)/2,-T/2,L,y1-y0,T,wallM)}
 // Ground floor: only the open passage needs one, above head height. First floor: over the whole open side of the lobby.
 face(3,45.72,-19.7,-9.99,LEVELS[0]+CLEAR,LEVELS[0]+CLEAR+EXTRA)
 const open=[[3,44.88,-23.9,-19.7],[0,-19.7,44.88,45.72],[3,45.72,-19.7,-9.99]],top=LEVELS[1]+CLEAR
 for(const [n,c,lo,hi] of open)face(n,c,lo,hi,top,top+2*EXTRA)
 const Y=LEVELS[1]+EXTRA
 for(const [n,c,lo,hi] of [open[0],open[1],[3,45.72,-19.7,s0],[3,45.72,s1,-9.99]]){
  const {at,L}=frameOf(n,c,lo,hi);guardRail(at,0,L,Y,-.14);solids[1].push(n?[c,lo,c+.27,hi,1]:[lo,c-.27,hi,c,1])
 }
 // The roof's edge, with its railing. The short side is taken a hair inside the block, so that it stands at the block's height.
 for(const [x0,z0,x1,z1,n] of [[44.88,-28.56,44.88,-19.7,3],[44.88,-19.701,45.72,-19.701,0],[45.72,-19.7,45.72,-9.99,3]]){
  crownOf('w',[x0,z0,x1,z1,n]);roofSolids.w.push(n?[x0,z0,x0+.3,z1]:[x0,z0-.3,x1,z0])
 }
 for(const [f,x0,x1,z0,z1,n] of RAISED.steps){
  const y=LEVELS[f],h=f*EXTRA/n,g=(x1-x0)/n,z=(z0+z1)/2,w=z1-z0,H=h*(n-1),l=Math.hypot(x1-x0-g,H),t=Math.atan2(H,x1-x0-g),mx=(x0+x1)/2
  for(let i=1;i<=n;i++){
   const q=i*h,a=x0+(i-1)*g;const d=Math.min(q-.04,h+.1);box(a+g/2,y+q-.04-d/2,z,g,d,w-.02,pinkS);for(const Z of [z0+.06,z1-.06])box(a+g/2,y+(q-.04)/2,Z,g,q-.04,.12,pinkS);box(a+g/2-.01,y+q-.02,z,g+.02,.04,w+.02,trim)
  }
  // Brass handrails on bronze posts, one on either side.
  for(const Z of [z0+.08,z1-.08]){
   for(const k of [.55,.92])box(mx,y+h/2+(n*h)/2+k,Z,l,.045,.045,brass,0,t)
   const N=f+1;for(let i=0;i<=N;i++){const X=x0+g*.5+(x1-x0-g)*i/N,b0=y+h*Math.round(1+(n-1)*i/N);box(X,b0+.46,Z,.06,.92,.06,bronze)}
   solids[f].push([x0,Z-.05,x1,Z+.05,1])
  }
 }
}
