// ---- The two buildings, storey by storey, from the architect's floor plans. plan.json holds the drawn walls, doors, windows,
// floor outlines and shafts in the model's metres. w0 and w1 are the building round the ship, e0 to e2 the one round the garden court.
const PLAN=PLAN_DATA
// Levels on the plan: ground 0.00, then 0.45, 4.05 and 7.65. The garden building has one storey more, so its roof is at 11.25.
const LEVELS=[.45,4.05,7.65,11.25],STOREY=3.6,CLEAR=3.45,SILL=.9,HEAD=2.4,DOOR_TOP=2.1
const floorsOf=b=>b==='w'?2:3,sheetOf=(b,f)=>PLAN.floors[b+f]
// What a walker cannot pass, for each storey: [x0,z0,x1,z1, 1 when it is only a railing].
const solids=[[],[],[]],roofSolids={w:[],e:[]}
// Pieces of ground that are neither level 0 nor floor: steps and ramps. Each has a rectangle and a height.
const slopes=[]
const wallM=plaster(0xf4e6ca)
// Door leaves, frames and tables. tests/architecture/section.mjs tells them from the walls by this mark.
oak.userData.joinery=honey.userData.joinery=true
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
const wallRect=([ax,c0,c1,lo,hi])=>ax?[c0,lo,c1,hi]:[lo,c0,hi,c1]
function storey(b,f){
 const F=sheetOf(b,f),y=LEVELS[f],S=solids[f]
 for(const [x0,z0,x1,z1] of F.slab)box((x0+x1)/2,y-.075,(z0+z1)/2,x1-x0,.15,z1-z0,corridor)
 const shafts=STAIRS.filter(s=>s.b===b)
 for(const w of F.walls){
  const [ax,c0,c1,lo,hi,low]=w,t=c1-c0,c=(c0+c1)/2,mid=(lo+hi)/2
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
  const c=(c0+c1)/2,t=c1-c0,L=hi-lo,{at}=frameOf(ax?1:0,c1,lo,hi)
  at(L/2,y+(DOOR_TOP+CLEAR)/2,-t/2,L,CLEAR-DOOR_TOP,t,wallM)
  for(const k of [.035,L-.035])at(k,y+DOOR_TOP/2,-t/2,.07,DOOR_TOP,t+.07,pinkS)
  at(L/2,y+DOOR_TOP+.05,-t/2,L+.12,.1,t+.09,pinkS)
 }
 // Long blank walls beside a passage carry framed panels, one opposite each arch.
 for(const e of F.edges)if(e[5]){
  const n=e[4],c=n%2?e[0]:e[1],lo=n%2?e[1]:e[0],hi=n%2?e[3]:e[2],into=n===0||n===1?-1:1,N=Math.max(1,Math.round((hi-lo)/4))
  for(let j=0;j<N;j++){
   const q=lo+(j+.5)*(hi-lo)/N,near=k=>k[0]===(n%2?1:0)&&k[3]<q+.75&&k[4]>q-.75&&(c-(k[1]+k[2])/2)*-into>1&&(c-(k[1]+k[2])/2)*-into<3.6,w=F.walls.find(k=>near(k)&&k[3]<q-.6&&k[4]>q+.6)
   if(!w||F.win.some(near)||F.doors.some(near)||F.walls.some(k=>k!==w&&near(k)))continue
   const {at}=frameOf(n,into<0?w[2]:w[1],q-1,q+1)
   at(1,y+1.72,.03,.86,1.3,.07,janghaP);for(const s of [-1,1])at(1+s*.5,y+1.72,.04,.12,1.42,.1,trim);at(1,y+1.02,.07,1.24,.1,.18,pinkS);at(1,y+2.45,.08,1.3,.1,.2,pinkS);at(1,y+2.54,.07,1.0,.08,.16,trim)
  }
 }
 // Doors stand open, as they are drawn.
 for(const [x0,z0,x1,z1] of F.leaves){
  const w=Math.max(x1-x0,.045),d=Math.max(z1-z0,.045),x=(x0+x1)/2,z=(z0+z1)/2
  box(x,y+DOOR_TOP/2,z,w,DOOR_TOP-.05,d,oak);for(const h of [.6,1.5])w>d?box(x,y+h,z,w*.66,.6,d+.02,honey):box(x,y+h,z,w+.02,.6,d*.66,honey)
 }
 // Shafts for pipes and air: a pierced screen closes every side that shows. Where the drawing runs the outer wall past the shaft, it is that plain wall.
 for(const [x0,z0,x1,z1] of F.duct)for(const [n,c,p,q] of [[0,z1,x0,x1],[2,z0,x0,x1],[1,x1,z0,z1],[3,x0,z0,z1]]){
  const edge=F.edges.some(e=>e[4]===n&&Math.abs((n%2?e[0]:e[1])-c)<.2&&(n%2?e[1]:e[0])<p+.1&&(n%2?e[3]:e[2])>q-.1),passage=b==='w'?n===1&&Math.abs(c-39.33)<.05||n===2&&Math.abs(c+6.93)<.05:n===0&&Math.abs(c+29.53)<.05||n===2&&Math.abs(c-4.54)<.05||n===3&&Math.abs(c-121.05)<.05
  if(!edge&&!passage||F.walls.some(w=>w[0]===n%2&&!w[5]&&w[1]<c+.03&&w[2]>c-.03&&w[3]<p+.1&&w[4]>q-.1))continue
  const past=F.edges.find(e=>e[4]===n&&Math.abs((n%2?e[0]:e[1])-c)>.1&&Math.abs((n%2?e[0]:e[1])-c)<.2&&(n%2?e[1]:e[0])<p+.1&&(n%2?e[3]:e[2])>q-.1),next=past&&F.walls.find(w=>w[0]===n%2&&!w[5]&&w[1]<c+.03&&w[2]>c-.03&&Math.abs(w[4]-p)<.03)
  if(next){
   const m=(next[1]+next[2])/2,t=next[2]-next[1]
   n%2?box(m,y+CLEAR/2,(p+q)/2,t,CLEAR,q-p,wallM):box((p+q)/2,y+CLEAR/2,m,q-p,CLEAR,t,wallM)
   S.push(n%2?[next[1],p,next[2],q]:[p,next[1],q,next[2]]);continue
  }
  const {at,L}=frameOf(n,c,p,q);at(L/2,y+CLEAR/2,-.1,L,CLEAR,.06,jalaW);for(const h of [.05,1.2,2.3,3.38])at(L/2,y+h,-.1,L,.1,.14,h>3?trim:pinkS)
  S.push(n%2?[c-.2,p,c+.05,q]:[p,c-.2,q,c+.05])
 }
 for(const s of shafts){stairs(s,y);if(b==='e')continue}
 for(const l of PLAN.lifts)if(l[0]===b)liftShaft(l,y,CLEAR,S)
 for(const [x,z,area] of F.lamps){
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
function arcadeSide(b,f,e,open=[]){
 const n=e[4],c=n%2?e[0]:e[1],lo=n%2?e[1]:e[0],hi=n%2?e[3]:e[2],F=frameOf(n,c,lo,hi),{L,U,X,Z,a}=F,y=LEVELS[f],posts=postsOf(b,n,c,L,U),N=posts.length-1,v0=-.075
 const [,,,bare=[0,0],back=0]=arcadeEnds.find(q=>q[0]===b&&q[1]===n&&q[2]===c)??[]
 // Everything is drawn 10% lower than the 4 m bay it was designed for.
 const at=(u,h,v,w,d,t,m,g)=>F.at(u,y+h*.9,v+v0,w,d*.9,t,m,g),pushRect=(u0,u1,w,low,v=0)=>{const x=[X(u0,v0+v-w),X(u1,v0+v+w)],z=[Z(u0,v0+v-w),Z(u1,v0+v+w)];solids[f].push([Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z),low])}
 at(L/2,3.5,0,L,.06,.27,trim);F.at(L/2,y+3.43,v0,L,.06,.3,lime)
 for(let j=0;j<=N;j++){
  const u=posts[j],p=(posts[j+1]??0)-u,k=p/4
  if(j===0||j===N){if(!bare[j?1:0]){const q=u+(j?-.2:.2),v=f?0:back;pier((U,Y,V,...r)=>at(U,Y,V+v,...r),q,0);pushRect(q-.28,q+.28,.28,0,v)}}
  else{
   at(u,.23,0,.48,.46,.48,trim);at(u,.48,0,.42,.06,.42,pinkS);at(u,.5,0,1,1,1,trim,shaft)
   at(u,2.29,0,.42,.09,.42,pinkS);at(u,2.41,0,.56,.16,.56,trim);at(u,3.05,0,.36,1.14,.38,trim)
   for(const q of [-1,1]){at(u,2.99,q*.22,.44,.84,.08,janghaP);at(u,2.53,q*.25,.52,.07,.2,pinkS);at(u,3.45,q*.25,.52,.07,.2,pinkS)}
   for(const side of [-1,1]){at(u,2.47,.113,side,1,1,trim,corbel);at(u,2.47,-.285,side,1,1,trim,corbel);for(const q of [-.31,.315])at(u+side*.49,3.315,q,1,1,1,sand,roundel)}
   pushRect(u-.24,u+.24,.24)
  }
  if(j===N)continue
  const m=u+p/2
  at(m,2.45,-.14,k,1,1,lime,arch);at(m,2.45,.162,k,1,1,trim,bead);at(m,2.45,-.17,k,1,1,trim,bead)
  instance(eave,pinkS,X(u+p,0),y+3.27,Z(u+p,0),1,1,k,a-pi/2)
  const i0=u+(j?.2:bare[0]?0:.45),i1=u+p-(j<N-1?.2:bare[1]?0:.45)
  // A bay may be open over its whole width, or only over the part [from,to] the steps take.
  const gap=f?null:open.find(g=>g.x>u+.05&&g.x<u+p-.05)
  const runs=!gap?[[i0,i1]]:gap.w?[[i0,Math.max(i0,gap.x-gap.w/2)],[Math.min(i1,gap.x+gap.w/2),i1]]:[]
  for(const [q,r] of runs)if(r-q>.2){guardRail(F.at,q,r,y,v0);pushRect(q,r,.11,1)}
 }
}
// ---- Outer face: plinth, floor bands, pilasters between the windows, cornice and roof railing.
function dress(b,f,e,skip=[]){
 const [x0,z0,x1,z1,n,open]=e,c=n%2?x0:z0,lo=n%2?z0:x0,hi=n%2?z1:x1,{at,L,U}=frameOf(n,c,lo,hi),y=LEVELS[f],F=sheetOf(b,f)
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
  at(u,y+(foot+3.1)/2,.05,.42,3.1-foot,.14,trim);at(u,y+1.75,.1,.28,1.8,.1,velaP);at(u,y+foot+.13,.09,.52,.26,.24,trim);at(u,y+foot+.29,.1,.56,.07,.28,pinkS);at(u,y+2.86,.1,.5,.12,.24,pinkS)
 }
}
function crownOf(b,e,gaps=[]){
 const [x0,z0,x1,z1,n]=e,c=n%2?x0:z0,lo=n%2?z0:x0,hi=n%2?z1:x1,{at,L,U}=frameOf(n,c,lo,hi),H=LEVELS[floorsOf(b)]-.16
 at(L/2,H-.2,.06,L+.12,.34,.2,velaP);at(L/2,H+.0,.12,L+.3,.1,.34,pinkS);at(L/2,H+.08,.1,L+.24,.08,.28,trim)
 let spans=[[0,L]];for(const [p,q] of gaps.map(g=>g.map(U).sort((p,q)=>p-q)))spans=spans.flatMap(([a,d])=>[[a,Math.min(d,p)],[Math.max(a,q),d]].filter(([a,d])=>d-a>.05))
 for(const [p,q] of spans){at((p+q)/2,H+.34,-.14,q-p,.74,.34,lime);at((p+q)/2,H+.34,.05,q-p,.4,.08,velaP);at((p+q)/2,H+.7,-.1,q-p+.02,.1,.46,pinkS);roofRail(at,p,q,H+.75)}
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
   dress(b,f,e,b==='w'&&n===0&&c===-9.99&&!f?[...ways,[0,1.3]]:ways)
   if(!e[5])continue
   // The forecourt's porches are open from end to end on the ground floor; elsewhere only the bay with the steps is.
   const N=Math.max(1,Math.round((hi-lo)/4)),wide=b==='e'&&Math.abs(c)<15&&!(n%2)&&c<0&&lo<70
   const open=f?[]:wide?Array.from({length:N},(_,j)=>({x:(j+.5)*(hi-lo)/N})):b==='w'&&n===0?[{x:1.6,w:3.2}]:ways.map(([p,q])=>({x:(p+q)/2,w:q-p}))
   arcadeSide(b,f,e,open)
  }
 }
}
// Ends of the lobbies and passages, open under an arch: [building, storey, side, wall line, from, to, 1 with a railing].
for(const [b,f,n,c,lo,hi,rail] of [['w',1,0,11.17,-16.44,-14.51,1],['w',0,0,9.43,45.87,48.92],['w',0,0,9.43,58.22,59.96],...[0,1,2].flatMap(f=>[['e',f,3,67.3,-16.16,-14.29,1],['e',f,3,67.3,-1.44,.72,1]])]){
 const {at,L}=frameOf(n,c,lo,hi),y=LEVELS[f],s=L/3.8
 at(L/2,y+2.2,-.21,s,.86,.6,lime,arch);at(L/2,y+2.2,-.02,s,.86,.6,trim,bead);at(L/2,y+3.36,-.08,L+.02,.2,.17,lime)
 for(const k of [.08,L-.08]){at(k,y+1.1,-.08,.16,2.2,.26,trim);at(k,y+2.22,-.08,.28,.12,.36,pinkS);at(k,y+.12,-.08,.28,.24,.36,pinkS)}
 if(rail){guardRail(at,.16,L-.16,y,-.08);solids[f].push(n%2?[c,lo,c+.2,hi,1]:[lo,c-.2,hi,c,1])}
}
// Dining hall: 24 tables for four and the serving table, where the plan draws them.
{
 const y=LEVELS[0],seat=(x,z,s)=>{box(x,y+.44,z,.44,.05,.42,oak);box(x,y+.7,z+s*.2,.44,.5,.04,oak);for(const u of [-.18,.18])for(const v of [-.17,.17])box(x+u,y+.21,z+v,.04,.42,.04,bronze)}
 const table=(x,z,w,d)=>{box(x,y+.74,z,w,.05,d,honey);box(x,y+.67,z,w-.16,.09,d-.16,oak);for(const u of [-1,1])box(x+u*(w/2-.25),y+.32,z,.09,.64,d-.3,oak)}
 for(let j=0;j<8;j++)for(const x of [50.56,53.42,56.5]){
  const z=-20.98+2.656*j;table(x,z,1.6,1.04);for(const u of [-.33,.33])for(const s of [-1,1])seat(x+u,z+s*.78,s)
  solids[0].push([x-.8,z-.95,x+.8,z+.95,1])
 }
 for(const [x,z,w,d] of [[53.5,-24.62,4,.62],[47.12,-23.82,1.9,.76]]){table(x,z,w,d);solids[0].push([x-w/2,z-d/2,x+w/2,z+d/2,1])}
}
// ---- Roofs
for(const b of ['w','e']){
 const top=floorsOf(b),Y=LEVELS[top]
 for(const [x0,z0,x1,z1] of PLAN[b].roof)box((x0+x1)/2,Y-.075,(z0+z1)/2,x1-x0,.15,z1-z0,courtP0)
 for(const e of sheetOf(b,top-1).edges){
  const [x0,z0,x1,z1,n]=e;crownOf(b,e,b==='w'&&(n===1&&x0===-3.2||n===3&&x0===45.72)?[[-1.62,1.62]]:[])
 }
}
