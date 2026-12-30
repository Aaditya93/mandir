// ---- The rooms that repeat on the plan, and the lobbies and passages. Each kind has one set of furniture, taken from its sample room, and a small planner that
// places it by the plan: with its back to a wall, clear of every doorway, open door leaf and window, and with a way at least .64 m wide between all doors.
// They are `lazy` (kit.js): their pieces are made when a visitor comes near. ZONES is the list of rooms of tests/architecture/rooms.json, as in shell.js.
{
 const zones=ZONES,{eat,water,staffs,patra,lamp,jug,sofa}=borrowed
 // Bays of the ground floor without a rail, where steps go down (waysIn of building.js): building, side, line, from, to.
 const planted=[]
 const STEPS=[['w',0,-9.99,-3.2,0],['w',1,60.16,-14.4,-11.3],['w',1,60.16,-32.1,-29],['e',0,-14.74,67,81],['e',2,-.99,67,81],['e',0,-26.92,102.5,105.5],['e',1,89.62,-14.2,-11.2],['e',3,118.23,-13.8,-12.6]]
 const meets=([a,b,c,d],[e,f,g,h],m=0)=>a<g+m&&c>e-m&&b<h+m&&d>f-m
 // The planner of one room. Sides: 0 north, 1 west, 2 south, 3 east. A place is {x,z,a,p}; p(u,v) turns a point of the piece's own frame (its back at -v) into the model's.
 function planner(b,f,R){
  const [x0,z0,x1,z1]=R,F0=sheetOf(b,f),W=x1-x0,D=z1-z0,mid=[(x0+x1)/2,(z0+z1)/2],Y=floorAt(b,f,...mid),taken=[],hung=[]
  const doors=F0.doors.map(([ax,p,q,lo,hi])=>({ax,lo,hi,c:(p+q)/2,zone:ax?[p-.78,lo-.04,q+.78,hi+.04]:[lo-.04,p-.78,hi+.04,q+.78]})).filter(d=>meets(d.zone,R,-.2)&&(d.ax?d.hi>z0+.1&&d.lo<z1-.1&&d.c>x0-.35&&d.c<x1+.35:d.hi>x0+.1&&d.lo<x1-.1&&d.c>z0-.35&&d.c<z1+.35))
  // A lift has walls like a room. Only the place before its door is kept clear.
  const cars=PLAN.lifts.filter(l=>l[0]===b),lifts=cars.map(([,a,c,d,e,n])=>[[a-.1,e,d+.1,e+1.2],[d,c-.1,d+1.2,e+.1],[a-.1,c-1.2,d+.1,c],[a-1.2,c-.1,a,e+.1]][n]).filter(q=>meets(q,R))
  const F=lifts&&{...F0,walls:[...F0.walls,...cars.flatMap(([,a,c,d,e])=>[[0,c,c+.1,a,d],[0,e-.1,e,a,d],[1,a,a+.1,c,e],[1,d-.1,d,c,e]])]},stairs=(PLAN.stairs??[]).filter(s=>s.b===b&&s.a).map(s=>{const lat=[Math.min(s.a[0],s.d[0]),Math.max(s.a[1],s.d[1])],run=[Math.min(s.a[2],s.d[2],s.end),Math.max(s.a[2],s.d[2],s.end)];return s.ax?[lat[0]-.2,run[0]-.9,lat[1]+.2,run[1]+.9]:[run[0]-.9,lat[0]-.2,run[1]+.9,lat[1]+.2]}).filter(q=>meets(q,R))
  const shut=[...doors.map(d=>d.zone),...F.leaves.map(([a,c,d,e])=>[a-.04,c-.04,d+.04,e+.04]).filter(q=>meets(q,R)),...lifts,...stairs,...(b==='w'&&f&&x0<46.5&&x1>43?[[43.1,-18.1,46.8,-12.6]]:[])]
  const inner=F.walls.filter(w=>!w[5]).map(([ax,p,q,lo,hi])=>ax?[p,lo,q,hi]:[lo,p,hi,q]).filter(q=>meets(q,R,-.03))
  const face=s=>[z0,x0,z1,x1][s],ax=s=>s%2,from=s=>ax(s)?z0:x0,to=s=>ax(s)?z1:x1,turn=[0,pi/2,pi,-pi/2]
  // Is there a wall behind the whole length p..q?
  const behind=[0,1,2,3].map(s=>F.walls.filter(w=>w[0]===ax(s)&&!w[5]&&Math.abs((s===0||s===1?w[2]:w[1])-face(s))<.07))
  const backed=(s,p,q)=>{const all=behind[s];for(let u=p;u<=q+.001;u+=(q-p)/8)if(!all.some(w=>u>=w[3]-.01&&u<=w[4]+.01))return false;return true}
  // How far the wall behind p..q stands out of the room's own line.
  const inLine=[0,1,2,3].map(s=>F.walls.filter(w=>w[0]===ax(s)&&!w[5]&&(s<2?w[2]-face(s):face(s)-w[1])<.07))
  const proud=(s,p,q)=>{let most=0;for(const w of inLine[s])if(w[3]<q&&w[4]>p)most=Math.max(most,s<2?w[2]-face(s):face(s)-w[1]);return most}
  // Where a stone rail closes the open side, and where steps lead through it: the line of its inner face, from, to.
  const railsOf=s=>F.edges.filter(e=>e[5]&&e[4]===[2,3,0,1][s]&&Math.abs((s%2?e[0]:e[1])-face(s))<.3).flatMap(e=>{const n=e[4],c=n%2?e[0]:e[1],lo=n%2?e[1]:e[0],hi=n%2?e[3]:e[2],gaps=f?[]:STEPS.filter(g=>g[0]===b&&g[1]===n&&Math.abs(g[2]-c)<.05);let runs=[[lo+.5,hi-.5]];for(const [,,,p,q] of gaps)runs=runs.flatMap(([u,v])=>[[u,Math.min(v,p-.5)],[Math.max(u,q+.5),v]].filter(([u,v])=>v>u));return runs.map(r=>[c+(s<2?.40:-.40),...r])})
  const allRails=[],rails=s=>allRails[s]??=railsOf(s),windowsOf=[0,1,2,3].map(s=>F.win.filter(w=>w[0]===ax(s)&&w[1]<face(s)+.25&&w[2]>face(s)-.25)),windows=s=>windowsOf[s]
  // Where a side has neither a wall, a window, a door nor a rail, people walk through as they do through a door: the middle of each such opening of .8 m or more, a step inside.
  const openings=[0,1,2,3].flatMap(s=>{const c=face(s),on=w=>w[0]===ax(s)&&w[1]<c+.25&&w[2]>c-.25,shutAt=u=>[...F.walls,...F.win].some(w=>on(w)&&u>w[3]&&u<w[4])||doors.some(d=>d.ax===ax(s)&&Math.abs(d.c-c)<.3&&u>d.lo&&u<d.hi)||F.edges.some(e=>Math.abs((ax(s)?e[0]:e[1])-c)<.3&&Math.abs((ax(s)?e[2]:e[3])-c)<.3&&u>(ax(s)?e[1]:e[0])&&u<(ax(s)?e[3]:e[2])),out=[];let a=null
   for(let u=from(s)+.05;u<=to(s)+.05;u+=.1){const free=u<to(s)&&!shutAt(u);if(free)a??=u;else if(a!==null){if(u-a>.8){const m=(a+u-.1)/2,q=c+(s<2?.42:-.42);out.push(ax(s)?[q,m]:[m,q])}a=null}}return out})
  // The free floor as a grid, .32 m away from everything; the doors must stay joined.
  let empty=null;const step=W*D>120?.16:.09,ways=[],joined=list=>{if(doors.length+ways.length<2&&!list.length)return true
   const nx=Math.ceil(W/step),nz=Math.ceil(D/step)
   // Each thing marks only the squares near it. The walls inside the room are the same every time.
   const mark=(g,bad)=>{for(const [a,c,d,e] of bad){const j1=Math.min(nz-1,Math.ceil((e+.33-z0)/step)),i0=Math.max(0,Math.floor((a-.33-x0)/step)-1),i1=Math.min(nx-1,Math.ceil((d+.33-x0)/step))
    for(let j=Math.max(0,Math.floor((c-.33-z0)/step)-1);j<=j1;j++)for(let i=i0;i<=i1;i++){const x=x0+(i+.5)*step,z=z0+(j+.5)*step;if(Math.hypot(Math.max(a-x,0,x-d),Math.max(c-z,0,z-e))<.33)g[j*nx+i]=1}}return g}
   const g=mark((empty??=mark(new Uint8Array(nx*nz),inner)).slice(),list)
   const seeds=doors.map(d=>{const x=d.ax?(d.c<mid[0]?x0+.42:x1-.42):(d.lo+d.hi)/2,z=d.ax?(d.lo+d.hi)/2:(d.c<mid[1]?z0+.42:z1-.42);const i=Math.min(nx-1,Math.max(0,Math.floor((x-x0)/step))),j=Math.min(nz-1,Math.max(0,Math.floor((z-z0)/step)));return j*nx+i});seeds.push(...ways.map(([x,z])=>Math.min(nz-1,Math.max(0,Math.floor((z-z0)/step)))*nx+Math.min(nx-1,Math.max(0,Math.floor((x-x0)/step)))));if(!seeds.length)return true
   if(seeds.some(k=>g[k]))return false;const todo=[seeds[0]];g[seeds[0]]=2
   const end=nx*nz;while(todo.length){const k=todo.pop(),i=k%nx;if(i&&!g[k-1]){g[k-1]=2;todo.push(k-1)}if(i<nx-1&&!g[k+1]){g[k+1]=2;todo.push(k+1)}if(k>=nx&&!g[k-nx]){g[k-nx]=2;todo.push(k-nx)}if(k+nx<end&&!g[k+nx]){g[k+nx]=2;todo.push(k+nx)}}
   return seeds.every(k=>g[k]===2)}
  // Only openings that the empty room really joins to its doors and to each other count.
  for(const q of openings){ways.push(q);if(!joined([]))ways.pop()}
  const spot=(s,u,w,d,off)=>{const c=face(s)+(s<2?1:-1)*(d/2+off),x=ax(s)?c:u,z=ax(s)?u:c,a=turn[s],C=Math.cos(a),S=Math.sin(a);return {s,x,z,a,w,d,rect:ax(s)?[c-d/2,u-w/2,c+d/2,u+w/2]:[u-w/2,c-d/2,u+w/2,c+d/2],p:(p,q)=>[x+p*C+q*S,z-p*S+q*C]}}
  // A piece w wide and d deep with its back to a wall. tall: it may not stand before a window. at: 0 to 1 along the wall. hang: it only takes a piece of the wall.
  const fit=({w,d,tall=false,hang=false,low=false,at=.5,sides,off=.02,far=9e9,kind,apart=0,clear=0})=>{
   const order=sides??[0,1,2,3].sort((p,q)=>(to(q)-from(q))-(to(p)-from(p)));let best=null
   for(const s of order){const lo=from(s)+w/2+.03,hi=to(s)-w/2-.03;if(hi<lo)continue
    const goal=lo+(hi-lo)*at,tries=[];for(let u=lo;u<=hi+.001;u+=.07)if(Math.abs(u-goal)<far)tries.push(u);tries.sort((p,q)=>Math.abs(p-goal)-Math.abs(q-goal))
    for(const u of tries){const rail=low&&rails(s).find(k=>u-w/2>k[1]&&u+w/2<k[2]);if(low&&!rail)continue
     const q=spot(s,u,w,d,low?Math.abs(rail[0]-face(s))+.02:(hang?0:off)+proud(s,u-w/2,u+w/2)),[a,c,e,g]=q.rect
     if(hang?hung.some(h=>h.s===s&&Math.abs(h.u-u)<(h.w+w)/2+.06)||taken.some(t=>t.tall&&meets(t.rect,q.rect,.06)):taken.some(t=>meets(t.rect,q.rect,.03))||tall&&hung.some(h=>h.s===s&&Math.abs(h.u-u)<(h.w+w)/2+.04))continue
     if(hang?doors.some(k=>k.ax===ax(s)&&Math.abs(k.c-face(s))<.3&&u+w/2>k.lo-.22&&u-w/2<k.hi+.22)||inner.some(k=>meets(k,q.rect))||d>.22&&shut.some(k=>meets(k,q.rect)):[...shut,...inner].some(k=>meets(k,q.rect)))continue
     if((tall||hang)&&windows(s).some(k=>{const m=k[4]-k[3]>1?.46:.14;return u+w/2>k[3]-m&&u-w/2<k[4]+m}))continue
     if(!low&&!backed(s,u-w/2,u+w/2))continue
     // Pieces of one kind stand apart; a plant keeps its leaves out of the doorways.
     if(apart&&[...taken,...hung,...planted.filter(t=>kind==='palm'&&t.b===b&&t.f===f)].some(t=>t.kind===kind&&Math.hypot(t.x-q.x,t.z-q.z)<apart)||clear&&doors.some(k=>meets(q.rect,k.ax?[k.c-clear,k.lo-clear,k.c+clear,k.hi+clear]:[k.lo-clear,k.c-clear,k.hi+clear,k.c+clear])))continue
     if([[a,c],[e,g]].some(([x,z])=>Math.abs(floorAt(b,f,x,z)-Y)>.01))continue
     if(!hang&&!joined([...taken.map(t=>t.rect),q.rect]))continue
     best={...q,u,kind};break}
    if(best)break}
   if(best&&kind==='palm')planted.push({b,f,kind,x:best.x,z:best.z})
   if(best)hang?hung.push(best):taken.push({...best,tall});return best}
  // A free piece of floor for a rug, as near to the middle as it goes.
  const open=sizes=>{for(const [w,d] of sizes)for(const [p,q] of [[w,d],[d,w]]){let best=null,m=9e9;for(let x=x0+p/2+.3;x<=x1-p/2-.3;x+=.1)for(let z=z0+q/2+.3;z<=z1-q/2-.3;z+=.1){const r=[x-p/2,z-q/2,x+p/2,z+q/2],e=Math.hypot(x-mid[0],z-mid[1]);if(e<m&&!taken.some(t=>meets(t.rect,r,.02))&&!inner.some(k=>meets(k,r,.05))&&!F.leaves.some(k=>meets(k,r,.03))){m=e;best=[x,z,p,q]}}if(best)return best}return null}
  const lamps=F.lamps.filter(([x,z])=>x>x0&&x<x1&&z>z0&&z<z1)
  return {b,f,R,W,D,mid,doors,taken,hung,fit,open,lamps,windows,face,spot,
   // Where a visitor comes in, and what they see.
   stand:(()=>{const d=doors[0];if(!d)return mid;return d.ax?[d.c<mid[0]?x0+.5:x1-.5,(d.lo+d.hi)/2]:[(d.lo+d.hi)/2,d.c<mid[1]?z0+.5:z1-.5]})(),
   // Beside the lamp in the middle, along the longer side of the room.
   fan:(()=>{const [x,z]=mid;let q=[x,z];for(const k of [0,1.0,-1.0,1.4,-1.4]){q=W>D?[x+k,z]:[x,z+k];if(!lamps.some(l=>Math.hypot(l[0]-q[0],l[1]-q[1])<.95))return q}return null})()}}
 // Curtains at both sides of every large window, on one brass rail.
 const drapes=(r,L)=>{for(const s of [0,1,2,3])for(const [,,,lo,hi] of L.windows(s)){if(hi-lo<1)continue;const [x0,z0,x1,z1]=L.R,a=s%2?z0:x0,c=s%2?z1:x1;if(lo<a-.05||hi>c+.05)continue
  const {x,z,a:t}=L.spot(s,(lo+hi)/2,1,0,0),w=hi-lo,room=[lo-a,c-hi],near=s===0||s===3?room:[room[1],room[0]] // near: free wall at the left and right of the window, as seen from the room
  r.place(x,z,t,()=>{for(const i of [-1,1]){const free=(s===0||s===3?i<0?lo-a:c-hi:i<0?c-hi:lo-a);if(free>.30)r.curtain(i*(w/2+.10),0,0,.30,.80,2.52,M.cream,false)}r.box(M.brassy,0,2.54,.08,w+.5<c-a?w+.5:w,.022,.022)})}}
 const wall=(r,q,h,art,w,t,rise)=>q&&r.mural(...q.p(0,-q.d/2),h,0,art,w,t,rise)
 const mural=(r,q,h,art,w,t)=>{if(q){const [x,z]=q.p(0,-q.d/2);r.mural(x,h,z,q.a,art,w,t)}},sconce=(r,q)=>{if(q){const [x,z]=q.p(0,-q.d/2);r.sconce(x,1.95,z,q.a)}}
 const rug=(r,q,kind)=>q&&r.dhurrie(...q,kind),fan=(r,L)=>L.fan&&r.fan(...L.fan)
 const inFrame=(r,q,fn)=>q&&fn((u,v)=>q.p(u,v),q.a)

 // ---- The kinds of room. Each has a plan (what goes where) and a set of pieces.
 const KINDS={
  // Two separate beds with a table between them, and no cupboard, as the client asked on 2026-12-30.
  care:{name:'Vaiyavach Kendra',english:'Care room for monks and nuns',plan:(L,n)=>({beds:(two=>two?[two]:[0,1].map(at=>L.fit({w:1.46,d:1.98,at})??L.fit({w:.97,d:1.98,at})).filter(Boolean))(L.fit({w:2.48,d:1.98,at:0,tall:true})??L.fit({w:2.48,d:1.98,at:0})),chair:L.fit({w:.5,d:.5,off:.12,at:.4}),seat:L.fit({w:1.02,d:.44,at:.6}),side:L.fit({w:.94,d:.40,at:.5}),
    a:L.fit({w:.82,d:.06,hang:true,at:.4,kind:'art'}),b:L.fit({w:.74,d:.06,hang:true,at:.6,kind:'art',apart:1.6}),s1:L.fit({w:.22,d:.2,hang:true,kind:'lamp',apart:1.5,at:.3}),s2:L.fit({w:.22,d:.2,hang:true,kind:'lamp',apart:1.5,at:.8}),rug:L.open([[1.25,1.95],[.95,1.5],[.75,1.3]])}),
   make:(r,L,q,n)=>{for(const k of q.beds)inFrame(r,k,(p,a)=>{const two=k.w>2,lone=k.w<1.2,t=two?0:-.50;for(const u of two?[-.76,.76]:[lone?0:.24])r.bed(...p(u,0),a,.95,1.95,M.cotton);if(!lone){r.table(...p(t,-.74),a,.44,.42,.5);const [x,z]=p(t,-.76);r.lota(x,.5,z,M.brassy,1.15)}})
    if(q.chair)r.chair(q.chair.x,q.chair.z,q.chair.a,M.maroon);if(q.seat)r.settee(q.seat.x,q.seat.z,q.seat.a,1.0,n%2?M.printI:M.printM,.42)
    inFrame(r,q.side,(p,a)=>{r.sideboard(q.side.x,q.side.z,a,.9,.86,.36,2);const [x,z]=p(.24,0),[u,v]=p(-.2,0);r.matka(x,.86,z,M.copper,.62);r.box(M.maroon,u,.86,v,.26,.16,.18,a)})
    mural(r,q.a,1.12,n%2?'mural_tree':'mural_herbs',.62,.95);mural(r,q.b,1.2,n%2?'mural_herbs':'mural_tree',.55,.82);sconce(r,q.s1);sconce(r,q.s2);rug(r,q.rug,n%3?'campus':'maroon');fan(r,L);drapes(r,L)}},
  gochari:{name:'Gochari Room',english:'Where monks eat the food collected as alms',plan:L=>({e:[.1,.5,.9,.3,.7].reduce((all,at)=>{if(all.length<3){const q=L.fit({w:.74,d:1.12,at});if(q)all.push(q)}return all},[]),pots:L.fit({w:.86,d:.44,at:0}),staff:L.fit({w:.6,d:.42,tall:true,at:1}),
    shelf:L.fit({w:1.46,d:.28,hang:true,at:.5}),s1:L.fit({w:.22,d:.2,hang:true,kind:'lamp',apart:1.5,at:.2}),s2:L.fit({w:.22,d:.2,hang:true,kind:'lamp',apart:1.5,at:.8}),a:L.fit({w:.74,d:.06,hang:true,at:.7})}),
   make:(r,L,q,n)=>{q.e.forEach((k,i)=>eat(r,...k.p(0,.06),k.a,i+n));inFrame(r,q.pots,p=>{water(r,...p(-.2,0),M.clayPot);water(r,...p(.22,0),M.copper,.8)});if(q.staff)staffs(r,...q.staff.p(0,-.04),q.staff.a,2)
    if(q.shelf){const [x,z]=q.shelf.p(0,-q.shelf.d/2);r.alcove(x,z,q.shelf.a,()=>{for(const u of [.16,.38])patra(r,u,1.18,.15,u<.2?stuff(0x9e1f1a,{rough:.18}):stuff(0x141212,{rough:.18}),1)})}
    mural(r,q.a,1.2,'mural_tree',.55,.82);sconce(r,q.s1);sconce(r,q.s2);drapes(r,L)}},
  guest:{name:'Wellness Room',english:'Guest room for a health stay',plan:L=>{const o={};o.bed=L.fit({w:2.42,d:2.04,tall:true});o.high=!!o.bed;o.bed??=L.fit({w:2.42,d:2.04})??L.fit({w:1.96,d:2.04});o.cup=L.fit({w:1.02,d:.54,tall:true,at:1})??L.fit({w:.7,d:.54,tall:true,at:0});o.desk=L.fit({w:1.12,d:1.12,at:0})??L.fit({w:.92,d:1.05,at:1});o.bag=L.fit({w:.7,d:.42,tall:true,at:.5});o.pot=L.fit({w:.46,d:.46,at:0});o.a=L.fit({w:.74,d:.06,hang:true,at:.3});o.s1=L.fit({w:.22,d:.2,hang:true,kind:'lamp',apart:1.5,at:.2});o.s2=L.fit({w:.22,d:.2,hang:true,kind:'lamp',apart:1.5,at:.8});return o},
   make:(r,L,q,n)=>{const two=q.bed?.w>2.2;inFrame(r,q.bed,(p,a)=>{const u=two?0:.22;r.bed(...p(u,0),a,1.5,2.0,n%3===2?M.blue:M.sage);for(const s of two?[-1,1]:[-1]){const c=p(u+s*.98,-.78),d=p(u+s*.98,-.81);r.table(...c,a,.42,.4,.5);if(s<0)lamp(r,d[0],.5,d[1]);else jug(r,d[0]-.05,.5,d[1]-.03)}
      if(q.high){const [x,z]=p(u,-q.bed.d/2-.02);r.mural(x,1.38,z,a,n%2?'mural_pond':'mural_pond',1.14,.76,.24,7)}const [x0,z0,x1,z1]=L.R,c=p(u,.38),t=q.bed.s%2;const w=t?2.0:2.3,d=t?2.3:2.0;if(c[0]-w/2>x0+.05&&c[0]+w/2<x1-.05&&c[1]-d/2>z0+.05&&c[1]+d/2<z1-.05)r.dhurrie(...c,w,d,n%2?'campus':'cream')})
    if(q.cup)r.cupboard(q.cup.x,q.cup.z,q.cup.a,q.cup.w-.04,2.1,.5);inFrame(r,q.desk,(p,a)=>{const w=q.desk.w-.02;r.desk(...p(0,-q.desk.d/2+.30),a+pi,w,.58);r.chair(...p(0,q.desk.d/2-.26),a+pi,n%2?M.printM:M.maroon);const [x,z]=p(w*.36,-q.desk.d/2+.22);lamp(r,x,.756,z)})
    inFrame(r,q.bag,(p,a)=>r.place(q.bag.x,q.bag.z,a,()=>{for(const i of [-1,1])for(const j of [-1,1])r.box(M.walnut,i*.29,0,j*.14,.035,.45,.035);for(let i=0;i<4;i++)r.box(M.pale,-.23+i*.155,.43,0,.08,.025,.34);r.soft(n%2?M.maroon:M.indigo,0,.455,0,.60,.22,.32,0,0,.05);r.solid(0,0,.64,.36);r.mirror(0,.95,-.20,0,.45,.95)}))
    if(q.pot)r.urn(q.pot.x,q.pot.z,.95);mural(r,q.a,1.15,n%2?'mural_tree':'mural_herbs',.58,.87);sconce(r,q.s1);sconce(r,q.s2);fan(r,L);drapes(r,L)}},
  opd:{name:'OPD',english:"Doctor's consulting room",plan:(L,n)=>{const o={};o.desk=L.fit({w:1.32,d:1.86,sides:L.R[0]<75?[1,0,2,3]:[3,0,2,1]})??L.fit({w:1.32,d:1.86});o.couch=L.fit({w:1.92,d:.68,at:.1});o.cup=L.fit({w:1.02,d:.52,tall:true,at:1});o.basin=L.fit({w:.6,d:.46,tall:true,at:.7});o.pot=L.fit({w:.46,d:.46,at:1});o.a=L.fit({w:1.02,d:.06,hang:true,at:.4});o.b=L.fit({w:.76,d:.06,hang:true,at:.7});o.s1=L.fit({w:.22,d:.2,hang:true,kind:'lamp',apart:1.5,at:.3});return o},
   make:(r,L,q,n)=>{inFrame(r,q.desk,(p,a)=>{r.chair(...p(0,-.62),a,M.maroon);r.desk(...p(0,.02),a,1.25,.62);for(const s of [-1,1])r.chair(...p(s*.33,.66),a+pi,M.maroon);const [x,z]=p(-.32,.02),[u,v]=p(.15,.1);r.monitor(x,.755,z,a+pi,.42);r.box(M.paper,u,.757,v,.22,.006,.3,a+.1)})
    inFrame(r,q.couch,(p,a)=>r.place(q.couch.x,q.couch.z,a,()=>{const {soft,box}=r;r.legs(M.teak,1.85,.62,.6,.06);box(M.teak,0,.2,0,1.78,.03,.54);box(M.teak,0,.55,0,1.85,.08,.62);soft(M.maroon,0,.63,0,1.85,.1,.62,0,0,.035);soft(M.cotton,0,.715,0,1.78,.03,.56,0,0,.012);soft(M.white,-.68,.74,0,.34,.11,.42);box(M.white,0,.23,0,.5,.14,.34);r.solid(0,0,1.9,.64)}))
    if(q.cup)r.cupboard(q.cup.x,q.cup.z,q.cup.a,1.0,2.0,.48);if(q.basin){const [x,z]=q.basin.p(0,-q.basin.d/2-.02);r.basin(x,z,q.basin.a,M.teak);r.roundMirror(x,1.5,z,q.basin.a,.5)}if(q.pot)r.urn(q.pot.x,q.pot.z,.95);mural(r,q.a,1.16,'mural_herbs',.8,1.2);mural(r,q.b,1.25,'mural_tree',.6,.9);sconce(r,q.s1);fan(r,L);drapes(r,L)}},
  doctor:{name:'Doctors Room',english:'Home of a resident doctor',plan:L=>{const o={};o.bed=L.fit({w:1.7,d:2.04,tall:true,at:.75})??L.fit({w:1.7,d:2.04,at:.75});o.sofa=L.fit({w:1.9,d:1.42,tall:true,at:.2})??L.fit({w:1.9,d:1.42,at:.2});o.cup=L.fit({w:1.24,d:.56,tall:true,at:1});o.desk=L.fit({w:1.32,d:1.12,at:.4});o.shelf=L.fit({w:1.24,d:.38,tall:true,at:.7});o.tea=L.fit({w:1.24,d:.42,at:.5});o.pot=L.fit({w:.46,d:.46,at:0});o.a=L.fit({w:.82,d:.06,hang:true,at:.6});o.s1=L.fit({w:.22,d:.2,hang:true,kind:'lamp',apart:1.5,at:.3});o.s2=L.fit({w:.22,d:.2,hang:true,kind:'lamp',apart:1.5,at:.8});o.rug=L.open([[1.0,1.7],[.75,1.5]]);return o},
   make:(r,L,q,n)=>{inFrame(r,q.bed,(p,a)=>{r.bed(...p(.24,0),a,1.2,2.0,M.sage);const c=p(-.61,-.79);r.table(...c,a,.42,.4,.5);lamp(r,c[0],.5,c[1])});inFrame(r,q.sofa,(p,a)=>{sofa(r,...p(0,-.31),a);r.table(...p(0,.44),a,.9,.46,.42);r.books(0,.42,0,0,0);const [x,z]=p(0,-q.sofa.d/2-.02);r.mural(x,1.30,z,a,'mural_pond',1.3,.87,.26,7)})
    if(q.cup)r.cupboard(q.cup.x,q.cup.z,q.cup.a,1.2,2.2,.52,M.teak,2);inFrame(r,q.desk,(p,a)=>{r.desk(...p(0,-.26),a+pi,1.3,.6);r.caneChair(...p(0,.30),a+pi,M.printM);const [x,z]=p(.48,-.32);lamp(r,x,.756,z)});if(q.shelf)r.shelf(q.shelf.x,q.shelf.z,q.shelf.a,1.2,2.0,.32,5,M.teak,(h,w,i)=>r.books(-w/2,h,0,w*(i%2?.75:.97),.26,i+11))
    if(q.tea){r.sideboard(q.tea.x,q.tea.z,q.tea.a,1.2,.86,.38,3,marbleB);const [x,z]=q.tea.p(-.3,0),[u,v]=q.tea.p(.3,0);r.lota(x,.86,z,M.steel,1.2);r.matka(u,.86,v,M.copper,.6)}if(q.pot)r.urn(q.pot.x,q.pot.z,1.1);mural(r,q.a,1.14,'mural_tree',.66,.99);sconce(r,q.s1);sconce(r,q.s2);rug(r,q.rug,'maroon');fan(r,L);drapes(r,L)}},
  dressing:{name:'Changing Room',english:'Green room for the stage',plan:L=>{const o={};o.t=[.1,.5,.9].map(at=>L.fit({w:1.08,d:1.02,tall:true,at})).filter(Boolean);o.rail=L.fit({w:1.34,d:.46,tall:true,at:.8});o.cup=L.fit({w:1.04,d:.56,tall:true,at:1});o.seat=L.fit({w:1.32,d:.46,at:.5});o.a=L.fit({w:.76,d:.06,hang:true});o.s1=L.fit({w:.22,d:.2,hang:true,kind:'lamp',apart:1.5,at:.2});o.rug=L.open([[1.9,2.4],[1.5,2.0],[1.1,1.7]]);return o},
   make:(r,L,q,n)=>{for(const t of q.t)r.place(...t.p(0,0),t.a,()=>{const v=-.51+.23;r.top(M.teak,0,.73,v,1.05,.04,.46,'lipped');for(const i of [-1,1])r.box(M.walnut,i*.48,0,v,.04,.73,.4);r.box(M.walnut,0,.58,v,.92,.15,.4);r.box(M.brassy,0,.645,v+.205,.16,.018,.012);r.box(M.brassy,0,.92,-.515,.68,.92,.025);r.box(M.mirror,0,.96,-.500,.6,.84,.008);r.sconce(0,1.98,-.529,0,.2);r.box(M.maroon,.22,.77,v,.2,.05,.14,.2);r.solid(0,v,1.05,.46);r.stool(0,.26,M.teak,.45);r.soft(M.printM,0,.45,.26,.34,.06,.34,0,0,.03)})
    inFrame(r,q.rail,(p,a)=>r.place(q.rail.x,q.rail.z,a,()=>{for(const i of [-1,1]){r.rod(M.brassy,i*.6,0,0,.03,1.72);r.box(M.brassy,i*.6,0,0,.05,.04,.42)}r.rod(M.brassy,-.62,1.71,0,.028,1.24,0,-pi/2);const c=[M.cream,M.maroon,M.printM,M.wine,M.printI,M.cotton,M.indigo];for(let i=0;i<11;i++)r.soft(c[i%7],-.52+i*.104,.60+(i%3)*.12,0,.07,1.10-(i%3)*.12,.4,0,0,.025);r.solid(0,0,1.3,.45)}))
    if(q.cup)r.cupboard(q.cup.x,q.cup.z,q.cup.a,1.0,2.05,.52);if(q.seat)r.settee(q.seat.x,q.seat.z,q.seat.a,1.3,M.printM,.42);mural(r,q.a,1.14,'mural_tree',.6,.9);sconce(r,q.s1);rug(r,q.rug,'cream');fan(r,L);drapes(r,L)}},
  office:{name:'Office',english:'Office on the first floor',plan:L=>{const o={};o.t=[.1,.5,.9].map(at=>L.fit({w:1.46,d:2.0,at,sides:[2,0,1,3]})).filter(Boolean);o.cup=[0,.3,.7,1].map(at=>L.fit({w:1.24,d:.5,tall:true,at,sides:[0,3,1,2]})).filter(Boolean);o.seat=L.fit({w:1.52,d:.48,at:.6});o.side=L.fit({w:1.24,d:.46,at:.4});o.pots=[0,1].map(at=>L.fit({w:.48,d:.48,at})).filter(Boolean);o.a=[.2,.8].map(at=>L.fit({w:.88,d:.06,hang:true,at})).filter(Boolean);o.s=[.1,.5,.9].map(at=>L.fit({w:.22,d:.2,hang:true,kind:'lamp',apart:1.5,at})).filter(Boolean);o.rug=L.open([[2.0,2.6],[1.5,2.2]]);return o},
   make:(r,L,q,n)=>{for(const t of q.t){r.officeChair(...t.p(0,-.70),t.a,M.maroon);r.desk(...t.p(0,0),t.a,1.4,.66);r.caneChair(...t.p(.3,.70),t.a+pi,M.maroon);const [x,z]=t.p(-.36,0);r.monitor(x,.755,z,t.a+pi,.46);const [u,v]=t.p(.2,.08);r.box(M.paper,u,.757,v,.22,.006,.3,t.a)}q.cup.forEach((k,i)=>i%2?r.arched(k.x,k.z,k.a,1.2,2.2,.36):r.cupboard(k.x,k.z,k.a,1.2,2.05,.45))
    if(q.seat)r.settee(q.seat.x,q.seat.z,q.seat.a,1.5);if(q.side){r.sideboard(q.side.x,q.side.z,q.side.a,1.2,.86,.42);r.matka(q.side.x,.86,q.side.z,M.brassy,.8)}for(const k of q.pots)r.urn(k.x,k.z,1.15);q.a.forEach((k,i)=>mural(r,k,1.14,i?'mural_herbs':'mural_tree',.74,1.11));for(const k of q.s)sconce(r,k);rug(r,q.rug,'campus');fan(r,L);drapes(r,L)}},
  store:{name:'Storage',english:'Store room',plan:L=>({s:[0,.5,1].map(at=>L.fit({w:1.36,d:.40,tall:true,at})).filter(Boolean),l:L.fit({w:.22,d:.2,hang:true,kind:'lamp',apart:1.5})}),make:(r,L,q)=>{for(const k of q.s)r.shelf(k.x,k.z,k.a,1.3,2.0,.36,4,M.teak,(h,w,i)=>{if(i%2)r.books(-w/2,h,0,w*.9,.25,i+4);else for(let j=0;j<4;j++)r.soft([M.cotton,M.maroon,M.wool,M.printM][(i+j)%4],-w/2+w*(j+.5)/4,h,0,.25,.16,.26,0,0,.03)});sconce(r,q.l)}},
  quiet:{name:'Meditation Room',english:'Hall for silent meditation',plan:L=>{const o={};o.arch=L.fit({w:2.7,d:.7,tall:true,sides:[0,2]});o.palms=[0,1].map(at=>L.fit({w:.5,d:.5,off:.38,at,sides:[0,2]})).filter(Boolean);o.shelf=[.3,.7].map(at=>L.fit({w:1.64,d:.34,at,sides:[1,3]})).filter(Boolean);o.a=[.1,.4,.6,.9].flatMap(at=>[1,3].map(s=>L.fit({w:1.05,d:.06,hang:true,at,sides:[s],far:2}))).filter(Boolean);o.s=[.2,.5,.8].flatMap(at=>[1,3].map(s=>L.fit({w:.22,d:.2,hang:true,kind:'lamp',apart:1.5,at,sides:[s],far:1.5}))).filter(Boolean);return o},
   make:(r,L,q,n)=>{const [x0,z0,x1,z1]=L.R,cx=q.arch?.x??L.mid[0],up=q.arch?.s===2?-1:1
    // Broad boards of teak from wall to wall, as in the hall beside it.
    {const boards=stuff(0x8d5c36,{grain:'wood',rough:.3,plank:.6}),m=Math.round((x1-x0-.04)/.4),w=(x1-x0-.04)/m;r.box(M.walnut,(x0+x1)/2,.001,(z0+z1)/2,x1-x0-.02,.005,z1-z0-.02);for(let i=0;i<m;i++){let z=z0+.02,k=0;while(z<z1-.03){const l=Math.min(z1-.02-z,k?2.6:.7+((i*7)%5)*.45);r.box(boards,x0+.02+w*(i+.5),.003,z+l/2,w-.003,.008,l-.003);z+=l;k++}}}
    inFrame(r,q.arch,(p,a)=>r.place(...p(0,-q.arch.d/2-.02),a,()=>{r.box(marbleB,0,0,.03,2.62,2.86,.06);r.portal(0,.06,0,1.96,2.36,.30,.42,.12,marbleB,.62);for(const s of [-1,1])r.box(M.cove,s*.955,.32,.072,.02,1.45,.02);r.wall(r.art('marble_lotus',.5),0,.46,.068,1.72,1.72);r.top(M.teak,0,.0,.42,2.2,.12,.5);r.lota(0,.12,.42,M.brassy,1.6);r.solid(0,.3,2.6,.62)}))
    for(let j=0;j<9;j++)for(const i of [-1,1])for(let k=0;k<3;k++){const x=cx+i*(1.0+k*1.15),z=(up>0?z0+2.6:z1-2.6)+up*j*1.35,R=[x-.4,z-.5,x+.4,z+.5];if(R[0]<x0+.3||R[2]>x1-.3||R[1]<z0+.3||R[3]>z1-1.3||L.taken.some(t=>meets(t.rect,R,.05))||L.doors.some(d=>meets(d.zone,R)))continue
     r.box(M.wool,x,.012,z,.72,.018,.82);r.turn([M.maroon,M.cream,M.indigo][(j*2+k+(i>0?1:0))%3],x,.03,z,[[.001,0],[.17,0],[.215,.04],[.22,.08],[.19,.125],[.1,.14],[.001,.13]]);r.solid(x,z,.44,.44)}
    for(const k of q.palms)r.palm(k.x,k.z,1.55);for(const k of q.shelf)r.shelf(k.x,k.z,k.a,1.6,.85,.3,2,M.teak,(h,w,i)=>r.books(-w/2,h,0,w*(i?.6:.95),.24,i+9));q.a.forEach((k,i)=>mural(r,k,1.14,i%2?'mural_herbs':'mural_tree',.86,1.29));for(const k of q.s)sconce(r,k);for(const z of [.3,.7])r.fan(cx+1.6,z0+(z1-z0)*z);drapes(r,L)}},
  // Lobbies and halls: benches, palms in brass pots, and in the large ones low day beds round a table.
  hall:{name:'Lobby',english:'Lobby',open:true,plan:L=>{const o={},wide=Math.min(L.W,L.D),big=wide>5,round=L.f===0&&wide>3.9
    o.day=big&&L.W>10?[.2].map(at=>L.fit({w:4.3,d:2.9,at,sides:[0,2,1,3]})).filter(Boolean):[];o.round=round?[0,1,2,3].map(s=>L.fit({w:2.3,d:.76,at:.5,sides:[s],kind:'seat',apart:2.6,clear:.5})).filter(Boolean).slice(0,2):[]
    o.seats=o.round.length?[]:[.25,.75,.5].map(at=>L.fit({w:1.76,d:.5,at,kind:'seat',apart:2})).filter(Boolean)
    // A palm at each side of the curved seats, else in the corners. A narrow lobby stays clear.
    o.palms=[];const palm=k=>{const q=o.palms.length<(wide<2.6?0:big?5:2+o.round.length)&&L.fit({w:.5,d:.5,off:.38,kind:'palm',apart:1.9,clear:.7,...k});if(q)o.palms.push(q)};for(const k of o.round)for(const i of [-1,1]){const lo=k.s%2?L.R[1]:L.R[0],l=k.s%2?L.D:L.W;palm({sides:[k.s],at:(k.u+i*1.45-lo-.28)/(l-.56),far:.5})}for(const at of [0,1])for(const s of [0,2,1,3])palm({at,sides:[s],far:1.6})
    o.shelf=o.day.length?L.fit({w:1.7,d:.38,at:.8}):null;return o},
   make:(r,L,q,n)=>{for(const t of q.day){const a=t.a;for(const s of [-1,1]){r.shelf(...t.p(s*1.06,-1.27),a,2.0,.78,.32,2,M.teak,(h,w,i)=>r.books(-w/2,h,0,w*(i?.9:.96),.22,i+s+7));r.diwan(...t.p(s*1.06,-.66),a,1.9,.78,s<0?M.printM:M.printI)}r.dhurrie(...t.p(0,.18),t.s%2?2.3:4.2,t.s%2?4.2:2.3,'campus');for(const s of [-1,1])r.table(...t.p(s*.75,.52),a,1.0,.56,.42);const [x,z]=t.p(.75,.52);for(let i=0;i<3;i++)r.box([M.maroon,M.cream,M.indigo][i],x,.42+i*.035,z,.2,.032,.27,a+i*.15)}
    for(const k of q.round)r.roundBench(...k.p(0,-.14),k.a);q.seats.forEach((k,i)=>L.b==='e'||n%2?r.marbleBench(k.x,k.z,k.a,1.7):r.settee(k.x,k.z,k.a,1.7,i%2?M.printI:M.printM));q.palms.forEach((k,i)=>r.palm(k.x,k.z,1.45+.1*(i%3)));if(q.shelf)r.shelf(q.shelf.x,q.shelf.z,q.shelf.a,1.6,.95,.34,2,M.teak,(h,w,i)=>r.books(-w/2,h,0,w*.94,.25,i+5));if(q.day.length)fan(r,L)}},
  // Passages and galleries: benches along the walls, and stone planters along an open rail. The narrow ones between the rooms have a bench here and there and nothing else.
  way:{name:'Passage',english:'Passage',open:true,plan:L=>{const o={seats:[],pots:[],box:[]},long=Math.max(L.W,L.D),wide=Math.min(L.W,L.D),n=Math.max(1,Math.round(long/(wide>2.2?8:10))),sides=long<wide*2?[0,1,2,3].sort((p,q)=>(q%2?L.D:L.W)-(p%2?L.D:L.W)):L.W>L.D?[0,2]:[1,3]
     for(let i=0;i<n;i++){const far=long/n/2.2;if(wide>1.75){const k=L.fit({w:1.66,d:.5,at:(i+.5)/n,far,sides:[...sides].reverse()});if(k)o.seats.push(k)}if(wide>2.2||wide<=1.75){const p=L.fit({w:.46,d:.46,at:(i+.12)/n,far,sides,clear:.45});if(p)o.pots.push(p)}}
     // The two garden passages of the clinic have the long stone troughs of the garden already.
     if(wide>2.2&&!(L.b==='e'&&!L.f&&L.D>20)){const m=Math.max(1,Math.round(long/4.4));for(let i=0;i<m;i++)for(const s of sides){const k=L.fit({w:.96,d:.42,low:true,at:(i+.5)/m,far:long/m/2.4,sides:[s]});if(k)o.box.push(k)}}return o},
   make:(r,L,q)=>{const garden=q.box.length;for(const k of q.seats)L.b==='e'&&L.f===0?r.marbleBench(k.x,k.z,k.a,1.6):garden?r.bench(k.x,k.z,k.a,1.6):r.settee(k.x,k.z,k.a,1.6,L.f?M.printI:M.printM);for(const k of q.pots)r.urn(k.x,k.z,1.05);for(const k of q.box)r.planter(k.x,k.z,k.a,.9,.42)}}
 }
 const kindOf=(key,name)=>/^gochari/i.test(name)?'gochari':/^vaiyavach/i.test(name)?'care':/wellness room/i.test(name)?'guest':/^opd/i.test(name)?'opd':/^doctors room/i.test(name)?'doctor':/^changing/i.test(name)?'dressing':/^meditation/i.test(name)?'quiet':key==='w1'&&/^office/i.test(name)?'office':key==='w1'&&/^storage/i.test(name)?'store'
  :/^lobby|north hall|north-west hall|room between|east lobby of the common/i.test(name)?'hall':/passage|pathway|private lobby|6'0" lobby|(north|south|upper|lower) lobby|^east lobby$|west lobby|^gallery (north|south)/i.test(name)&&!/basin/i.test(name)?'way':null
 const samples=roomList.filter(o=>!o.plain);let n=0
 // A zone with a step in its floor is two rooms. The very small ones stay empty.
 const cuts=(a,c,h)=>{const out=[a];for(let u=a+.1;u<c+.1;u+=.1){let p=u-.1,q=Math.min(u,c-.001);if(h(p)===h(q))continue;while(q-p>.002){const m=(p+q)/2;h(m)===h(u-.1)?p=m:q=m}out.push(+q.toFixed(2))}return [...out,c]}
 const flat=(b,f,[x0,z0,x1,z1])=>{if(!f||b!=='w')return [[x0,z0,x1,z1]];const at=(x,z)=>floorAt(b,f,x,z)>LEVELS[f],Z=cuts(z0,z1,z=>Array.from({length:Math.ceil((x1-x0)/.1)},(_,i)=>at(x0+i*.1,z)).join());return Z.slice(1).flatMap((q,i)=>{const X=cuts(x0,x1,x=>at(x,(Z[i]+q)/2));return X.slice(1).map((p,j)=>[X[j],Z[i],p,q])})}
 for(const [key,name,...whole] of zones)for(const R of flat(key[0],+key[1],whole)){
  if((R[2]-R[0])*(R[3]-R[1])<3)continue
  const b=key[0],f=+key[1],mid=[(R[0]+R[2])/2,(R[1]+R[3])/2],kind=kindOf(key,name);if(!kind)continue
  if(samples.some(o=>o.b===b&&o.f===f&&mid[0]>o.rect[0]&&mid[0]<o.rect[2]&&mid[1]>o.rect[1]&&mid[1]<o.rect[3]))continue
  const k=KINDS[kind],i=n++;let L=null,q=null;const seen=()=>{if(!L){L=planner(b,f,R);q=k.plan(L,i)}return L}
  room({id:`${kind}-${key}-${Math.round(mid[0])}-${Math.round(mid[1])}`,name:k.name,english:k.english,b,f,rect:R,stand:seen().stand,look:mid,about:'',repeat:kind,open:!!k.open,near:k.open?12:4.5,lazy:true},r=>k.make(r,L,q,i))
 }
}
