// The measurements of the current model, floor by floor, for the measured plans (drawing.js) and the dimension lines in the 3D view (tape.js).
// Every size is measured in the finished model by tools/measure.mjs (measured.json). plan.json adds only the signs of the drawing: door leaves, lifts, shafts and stair treads.
// Metres. x runs east, z south, y up.
import {returnId} from './room-spans.mjs'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {HOLD,DOOR,BOWSTAIR,wellPoint,DECK,DECKTOP,ROAD_GATE,SHIP} from './carve.mjs'
const json=f=>JSON.parse(fs.readFileSync(new URL(f,import.meta.url)))
// Tells whether the buildings have changed since they were measured.
export const planStamp=()=>createHash('sha1').update(['plan.json','building.js','../../tests/architecture/rooms.json'].map(f=>fs.readFileSync(new URL(f,import.meta.url))).join('')).digest('hex').slice(0,12)
const r3=v=>Math.round(v*1000)/1000,rectOf=([ax,c0,c1,lo,hi])=>ax?[c0,lo,c1,hi]:[lo,c0,hi,c1]
const NAMES=[['w0','Building round the mandir, ground floor','Mandir side, ground'],['w1','Building round the mandir, first floor','Mandir side, first'],['e0','Garden building, ground floor','Garden side, ground'],['e1','Garden building, first floor','Garden side, first'],['e2','Garden building, second floor','Garden side, second']]
const room=(name,rect,h,y,poly,area)=>({name,rect:rect.map(r3),w:r3(rect[2]-rect[0]),d:r3(rect[3]-rect[1]),h:r3(h),area:r3(area??(rect[2]-rect[0])*(rect[3]-rect[1])),y:r3(y),...(poly&&{poly})})
const areaOf=l=>Math.abs(l.reduce((a,[x,z],i)=>{const [u,v]=l[(i+1)%l.length];return a+x*v-u*z},0)/2)
const box=l=>[Math.min(...l.map(q=>q[0])),Math.min(...l.map(q=>q[1])),Math.max(...l.map(q=>q.at(-2))),Math.max(...l.map(q=>q.at(-1)))]

// Covered area of a floor to the outside of its walls. Stairs and shafts are holes in the slab, closed in by walls, so a hole of less than 60 sq m counts. A courtyard does not.
function covered(list){
 const cut=k=>[...new Set(list.flatMap(q=>[q[k],q[k+2]]))].sort((a,b)=>a-b),X=cut(0),Z=cut(1),W=X.length-1,H=Z.length-1,on=new Uint8Array(W*H),size=k=>(X[k%W+1]-X[k%W])*(Z[(k/W|0)+1]-Z[k/W|0]);let area=0
 for(const [a,b,c,d] of list){const i0=X.indexOf(a),i1=X.indexOf(c),j0=Z.indexOf(b),j1=Z.indexOf(d);for(let j=j0;j<j1;j++)on.fill(1,j*W+i0,j*W+i1)}
 for(let k=0;k<W*H;k++){
  if(on[k]===1)area+=size(k);if(on[k])continue
  const todo=[k];on[k]=2;let hole=0,edge=false
  while(todo.length){const o=todo.pop(),i=o%W,j=o/W|0;hole+=size(o);if(!i||!j||i===W-1||j===H-1)edge=true;for(const [u,v] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]])if(u>=0&&v>=0&&u<W&&v<H&&!on[v*W+u]){on[v*W+u]=2;todo.push(v*W+u)}}
  if(!edge&&hole<60)area+=hole
 }
 return area
}
// Dimension chains round a building, from the inside out: the openings in its outer walls, where each side steps back, and over all.
function chains(list,view,openings=[]){
 const dims=[]
 for(const s of [0,1,2,3]){
  const along=s%2,far=s>1
  const cuts=[...new Set(list.flatMap(q=>[q[along],q[along+2]]).map(r3))].sort((a,b)=>a-b),edge=c=>{const v=list.filter(q=>q[along]<c&&q[along+2]>c).map(q=>q[far?3-along:1-along]);return v.length?(far?Math.max(...v):Math.min(...v)):null}
  const stops=[cuts[0]];for(let i=1;i<cuts.length-1;i++){const a=edge((cuts[i-1]+cuts[i])/2),b=edge((cuts[i]+cuts[i+1])/2);if(a!==b&&(a===null||b===null||Math.abs(a-b)>.35)&&cuts[i]-stops.at(-1)>1)stops.push(cuts[i])}
  if(cuts.at(-1)-stops.at(-1)<1)stops.pop();stops.push(cuts.at(-1))
  const line=view[far?3-along:1-along],sign=far?1:-1,at=v=>along?[line,v]:[v,line]
  const own=openings.filter(o=>o.ax===along).filter(o=>{const e=edge((o.u[0]+o.u[1])/2);return e!==null&&Math.abs((far?o.c[1]:o.c[0])-e)<.35}),marks=[...new Set([...stops,...own.flatMap(o=>o.u)].map(r3))].sort((a,b)=>a-b)
  if(own.length)for(let i=1;i<marks.length;i++)if(marks[i]-marks[i-1]>.02)dims.push({a:at(marks[i-1]),b:at(marks[i]),off:sign*1.3,chain:1})
  const o1=own.length?2.9:1.6,o2=stops.length>2?o1+1.8:o1
  if(stops.length>2)for(let i=1;i<stops.length;i++)dims.push({a:at(stops[i-1]),b:at(stops[i]),off:sign*o1})
  dims.push({a:at(cuts[0]),b:at(cuts.at(-1)),off:sign*o2,main:true})
 }
 return dims
}

export function sheets(){
 const plan=json('plan.json'),got=json('measured.json'),R=json('../../tests/architecture/rules.json')
 if(got.stamp!==planStamp())console.warn('The buildings have changed since they were measured. Run pnpm measure, or the measured plans show the old sizes.')
 // Doors and windows of one size share a mark, the same on every floor: D1 is the most common door. The size is rounded as it is shown, to the inch.
 const inch=v=>Math.round(v/.0254),kinds={D:new Map(),W:new Map()},kindOf=(t,o)=>[inch(o.u[1]-o.u[0]),inch(o.h),t==='W'?inch(o.sill):0].join()
 for(const F of Object.values(got.floors))for(const [t,l] of [['D',F.doors],['W',F.windows]])for(const o of l){const k=kindOf(t,o);kinds[t].set(k,(kinds[t].get(k)??0)+1)}
 for(const t of ['D','W'])kinds[t]=new Map([...kinds[t]].sort((p,q)=>q[1]-p[1]||(p[0]<q[0]?-1:1)).map(([k],i)=>[k,t+(i+1)]))
 const opening=(t,o,y0)=>({t,tag:kinds[t]?.get(kindOf(t,o))??'',ax:o.ax,c:o.c.map(r3),u:o.u.map(r3),y:r3(o.y),w:r3(o.u[1]-o.u[0]),h:r3(o.h),...(o.sill!=null&&{sill:r3(o.sill)}),...(o.way&&{way:o.way.map(r3)})}),rectOfRun=o=>o.ax?[o.c[0],o.u[0],o.c[1],o.u[1]]:[o.u[0],o.c[0],o.u[1],o.c[1]]
 const floors=NAMES.map(([id,title,short])=>{
  const F=plan.floors[id],G=got.floors[id],b=id[0],f=+id[1],y=r3(G.y),runs=G.runs.map(o=>({ax:o.ax,c:o.c.map(r3),u:o.u.map(r3),y:r3(o.y),l:r3(o.u[1]-o.u[0]),t:r3(o.c[1]-o.c[0]),...(o.h>2&&{h:r3(o.h)})})),opens=[...G.doors.map(o=>opening('D',o)),...G.windows.map(o=>opening('W',o))]
  // The walls as they are cut on a plan: every wall less its doors and windows.
  const walls=[]
  for(const w of runs){
   let from=w.u[0];const piece=(p,q)=>{if(q-p>.004)walls.push(rectOfRun({ax:w.ax,c:w.c,u:[p,q]}).map(r3))}
   for(const o of opens.filter(o=>o.ax===w.ax&&(o.c[0]+o.c[1])/2>w.c[0]&&(o.c[0]+o.c[1])/2<w.c[1]&&o.u[1]>w.u[0]&&o.u[0]<w.u[1]).sort((p,q)=>p.u[0]-q.u[0])){piece(from,o.u[0]);from=Math.max(from,o.u[1])}
   piece(from,w.u[1])
  }
  const treads=[];for(const s of plan.stairs.filter(s=>s.b===b))for(const [l0,l1,t] of [s.a,s.d])for(let i=0;i<11;i++){const p=t+s.s*i*R.tread,q=p+s.s*R.tread,[u,v]=p<q?[p,q]:[q,p];treads.push((s.ax?[l0,u,l1,v]:[u,l0,v,l1]).map(r3))}
  const records=json('../../tests/architecture/rooms.json').rooms.filter(r=>r.floor===id)
  const parts=new Map(records.map((r,i)=>[r.id,G.rooms[i]])),spans=[]
  for(const r of records){
   const other=parts.get(returnId(r.id))
   if(other)spans.push({name:r.name,rect:box([parts.get(r.id).rect,other.rect])})
  }
  const list=G.rooms.filter(r=>!r.stairs).map(r=>({...room(r.name,r.rect,r.h,r.y),...(r.open&&{open:r.open})}))
  // The outline of this floor: its slabs and its walls.
  const solid=[...runs.map(rectOfRun),...G.low],ext=box(solid),outline=[...solid,...G.slabs.filter(q=>q[0]>ext[0]-.5&&q[2]<ext[2]+.5&&q[1]>ext[1]-.5&&q[3]<ext[3]+.5)].map(q=>q.map(r3)),view=box(outline).map(r3)
  const heights=[],byLevel=new Map();for(const r of G.rooms)if(r.h!=null){const k=r3(r.h).toFixed(1)+r3(r.y).toFixed(1);if(!byLevel.has(k))byLevel.set(k,[]);byLevel.get(k).push(r)}
  for(const l of [...byLevel.values()].filter(l=>l.length>2).sort((p,q)=>q.length-p.length).slice(0,2)){const high=l[0].h>4,q=l[0];heights.push({x:high?view[2]:view[0],z:high?Math.max(...l.map(r=>r.rect[3])):view[3],y0:r3(q.y),y1:r3(q.y+q.h),label:'Floor to ceiling'+(high?', dining hall block':''),room:1})}
  heights.push({x:view[0],z:view[3],y0:0,y1:y,label:f?'Ground to this floor':'Ground to floor'})
  return {id,title,short,group:b==='w'?'Mandir side':'Garden side',y,cut:y+2,view,slabs:F.plan,walls,low:G.low.map(q=>q.map(r3)),windows:opens.filter(o=>o.t==='W').map(rectOfRun),doors:opens.filter(o=>o.t==='D').map(rectOfRun),ducts:F.duct,leaves:F.leaves,lifts:plan.lifts.filter(l=>l[0]===b).map(l=>l.slice(1,5)),treads,zones:G.zones,spans,rooms:list,runs,opens,area:{covered:r3(covered(outline)),rooms:r3(list.reduce((a,r)=>a+r.area,0))},dims:chains(outline,view,opens),heights}
 })
 // The top of the roof over a building, or over the part of it that stands higher.
 const roofTop=(id,high)=>Math.max(...got.floors[id].rooms.filter(r=>r.top&&(r.h>4)===high).map(r=>r.top)),view=id=>floors.find(s=>s.id===id).view
 const {mandir:M,hold:H,hull,shrines,gates}=got,ring=[...hull.map(([x,z])=>[x,-z]),...hull.slice().reverse()],bow=hull.at(-1)[0],stern=hull[0][0],beam=Math.max(...hull.map(q=>q[1])),mid=(a,b)=>(a+b)/2
 // The whole site: both buildings, the ship and the gates. Its doors are left as gaps.
 const vw=view('w0'),ve=view('e0'),road=Math.min(...gates[0].piers.map(q=>q[1]))
 const site={id:'site',title:'Whole site',short:'Whole site',group:'Whole site',y:0,view:[vw[0],Math.min(vw[1],ve[1]),ve[2],18.5],slabs:[...plan.w.plan,...plan.e.plan],walls:[...floors.filter(s=>s.id==='w0'||s.id==='e0').flatMap(s=>s.walls),...gates.flatMap(g=>g.piers)],windows:floors.filter(s=>s.id==='w0'||s.id==='e0').flatMap(s=>s.windows),
  lines:[{pts:ring,close:true,kind:'hull'},{pts:[[0,-9.144],[45.72,-9.144],[45.72,9.144],[0,9.144]],close:true,kind:'thin'}],
  rooms:[{...room('Building round the mandir',[vw[0],vw[1],45.72,-9.99],7.2,.45),label:true},{...room('Garden building',ve,10.8,.45),label:true},{...room('Ship',[stern,-beam,bow,beam],DECK,0),label:true}].filter(q=>q.name==='Garden building').slice(1),
  dims:[...chains([vw],vw).filter(d=>d.main&&d.off<0).map(d=>({...d,label:'Building round the mandir'})),...chains([ve],ve).filter(d=>d.main&&(d.a[1]===d.b[1]?d.off<0:d.off>0)).map(d=>({...d,label:'Garden building'}))].map(d=>({...d,off:Math.sign(d.off)*2})).concat([
   {a:[vw[2],vw[3]],b:[ve[0],vw[3]],off:0,label:'Inner road'},{a:[R.reservation[0],R.reservation[3]],b:[R.reservation[2],R.reservation[3]],off:3.4,label:'Place for the mandir'},{a:[R.reservation[2],R.reservation[1]],b:[R.reservation[2],R.reservation[3]],off:-1.2,label:'Place for the mandir'},
   {a:[stern,0],b:[bow,0],off:0,label:'Ship'},{a:[13+SHIP,-beam],b:[13+SHIP,beam],off:0,label:'Ship'},{a:[ROAD_GATE,beam],b:[ROAD_GATE,road],off:-6,label:'Ship to gate'},...gates.map(g=>({a:[g.clear[0],18],b:[g.clear[1],18],off:3,label:g.name})),{a:[gates[0].x,18],b:[gates[1].x,18],off:5.5,label:'Gate to gate'}]),
  floors:floors.map(s=>({id:s.id,title:s.title,...s.area})),opens:[],runs:[],
  heights:[{x:vw[0],z:vw[3],y0:0,y1:roofTop('w1',false),label:'Building round the mandir, to the roof'},{x:vw[2],z:9.43,y0:0,y1:roofTop('w1',true),label:'Dining hall block, to the roof'},{x:ve[2],z:ve[3],y0:0,y1:roofTop('e2',false),label:'Garden building, to the roof'},{x:bow,z:0,y0:0,y1:DECKTOP,label:'Ground to deck'},{x:12+SHIP,z:0,y0:0,y1:M.spire,label:'Ground to top of the main mandir'},...gates.map(g=>({x:g.clear[0]-3,z:18.8,y0:0,y1:g.top,label:g.name+', height'}))]}
 // The mandir inside the ship, with the rooms and the stair.
 const B=BOWSTAIR,arc=o=>Array.from({length:13},(_,i)=>wellPoint(-B.well.lap+(B.well.length+B.well.lap)*i/12,o).map(r3)),treads=[],[Z0,Z1]=HOLD.mouth
 for(const [x,n,a,b] of [[B.foot,B.first,Z0,Z1],[B.land1,B.second,Z0,Z1],[B.land1,B.back,...B.side]])for(let i=0;i<n-1;i++)treads.push([x+i*B.tread,a,x+(i+1)*B.tread,b])
 const hf=H.floor,side=(H.width[1]-H.width[0])/2,[hx0,hx1]=H.length,idols=HOLD.room[1][1]-.04,door=HOLD.door-.04,in4=[[14.4+SHIP,side],[hx0,idols],[hx0,-idols],[14.4+SHIP,-side],[hx1,-side],[hx1,door],[HOLD.step-.04,door],[HOLD.step-.04,side]],stair=HOLD.lane,[dx0,dx1]=H.door.x,[ex0,ex1]=H.side,cells=HOLD.cells,walls=[...HOLD.hall.slice(-2),...HOLD.hall.slice(0,-2)]
 const hold={id:'hold',title:'Ship, mandir inside the hull',short:'Mandir inside the ship',group:'Ship',y:hf,cut:hf+1.6,caps:H.walls,opens:H.doors.map(o=>opening('door',o)),runs:[],view:[stern,-beam,bow,beam],lines:[{pts:ring,close:true,kind:'hull'},{pts:[[dx0,7.9],[ex0,HOLD.door],...walls,[ex1,HOLD.door],[ex1,Z0],[B.top1,Z0],[B.top1,B.side[1]],[B.land1,B.side[1]],[B.land1,B.side[0]],[B.far,B.side[0]],[B.far,B.end],[B.top1,Z1],[dx1,Z1],[dx1,7.9]],close:false,kind:'wall'}],
  treads:treads.map(q=>q.map(r3)),doors:[],pillars:HOLD.posts.flatMap(x=>[-1,1].map(s=>[x,s*HOLD.row,.6])),
  rooms:[room('Mandir hall',[hx0,-side,hx1,side],H.hall,hf,in4,areaOf(in4)),room('Room 1',[H.room[0][0],H.room[1][0],H.room[0][1],H.room[1][1]],H.roomH,hf,cells[0],areaOf(cells[0])),room('Room 2',[H.room2[0][0],H.room2[1][0],H.room2[0][1],H.room2[1][1]],H.roomH,hf,cells[1],areaOf(cells[1])),{...room('Staircase to the deck',[HOLD.inner[0][0],Z0,B.top1,Z1],H.passage,hf,stair,areaOf(stair)),d:r3(H.way[1]-H.way[0])}],
  dims:[{a:[hx0,-beam],b:[hx1,-beam],off:-1.4,label:'Hall'},{a:[stern,beam],b:[bow,beam],off:3.2,label:'Ship'},{a:[stern,-beam],b:[stern,beam],off:-1.4,label:'Ship'},{a:[14.22+SHIP,-side],b:[14.22+SHIP,side],off:0,label:'Hall'},{a:[hx0,-idols],b:[hx0,idols],off:1.3,label:'Wall of the idols'},{a:[HOLD.posts[0],-HOLD.row],b:[HOLD.posts[1],-HOLD.row],off:-.9,label:'Pillars'},{a:[HOLD.posts[1],-HOLD.row],b:[HOLD.posts[1],HOLD.row],off:1,label:'Pillars'},{a:[H.door.x[0],beam],b:[H.door.x[1],beam],off:1.4,label:'Door'},{a:[25.6+SHIP,-side],b:[25.6+SHIP,door],off:0,label:'Hall'},{a:[HOLD.end,H.gate[0]],b:[HOLD.end,H.gate[1]],off:-.8,label:'Door'},{a:[26.8+SHIP,H.way[0]],b:[26.8+SHIP,H.way[1]],off:0,label:'Stair'}],
  heights:[{x:20.9+SHIP,z:4.5,y0:hf,y1:hf+H.hall,label:'Floor to ceiling'},{x:20.9+SHIP,z:0,y0:hf,y1:hf+H.dome,label:'Floor to dome'},{x:H.door.x[0],z:6.6,y0:hf,y1:hf+H.door.h,label:'Door of the ship'},{x:31+SHIP,z:-4,y0:hf,y1:hf+H.roomH,label:'Rooms, floor to ceiling'},{x:B.foot-.1,z:5.9,y0:hf,y1:hf+H.passage,label:'Foot of the stair, floor to ceiling'},{x:9+SHIP,z:-4,y0:0,y1:hf,label:'Ground to floor'}]}
 // The deck, and the roof terrace 15 ft below it.
 const [mx0,mz0,mx1,mz1]=M.size,rv=box(plan.w.roof),deck={id:'deck',title:'Main mandir on the deck, and roof terrace',short:'Main mandir and terrace',group:'Ship',y:DECKTOP,cut:M.floor+1.5,opens:M.doors.map(o=>opening('door',o)),runs:[],view:[rv[0],rv[1],Math.max(bow,45.72),Math.max(beam,rv[3])],slabs:plan.w.roof.map(q=>[q[0],q[1],Math.min(q[2],45.72),q[3]]).filter(q=>q[2]>q[0]),walls:M.walls,
  low:[],lines:[{pts:ring,close:true,kind:'hull'},{pts:[[mx1,-3],[M.steps,-3],[M.steps,3],[mx1,3]],close:false,kind:'thin'},{pts:[[mx0,mz0],[mx1,mz0],[mx1,mz1],[mx0,mz1]],close:true,kind:'thin'},{pts:[...arc(-B.well.half),...arc(B.well.half).reverse()],close:true,kind:'thin'},...Array.from({length:B.third-1},(_,i)=>({pts:[-1,1].map(k=>wellPoint(i*B.well.run,k*B.well.half).map(r3)),close:false,kind:'thin'})),...shrines.map(({rect:[a,b,c,d]})=>({pts:[[a,b],[c,b],[c,d],[a,d]],close:true,kind:'wall'}))],
  treads:[],
  rooms:[...M.inside.map(q=>room(q.name,[q.x[0],q.z[0],q.x[1],q.z[1]],q.h,M.floor)),...shrines.map((s,i)=>({...room('Shrine '+(i+1),s.rect,s.top-DECK,DECK),outside:1}))],
  dims:[{a:[mx0,mz0],b:[mx1,mz0],off:-1.5,label:'Main mandir'},{a:[mx0,mz0],b:[mx0,mz1],off:-1.4,label:'Main mandir'},{a:[mx0,mz1],b:[M.steps,mz1],off:1.1,label:'With the front steps'},{a:[stern,beam],b:[bow,beam],off:1.4,label:'Ship'},{a:[bow,-beam],b:[bow,beam],off:1.2,label:'Ship'},{a:wellPoint(-B.well.lap,-B.well.half),b:wellPoint(B.well.length,-B.well.half),off:-.8,label:'Stair opening'}],
  heights:[{x:12+SHIP,z:0,y0:DECKTOP,y1:M.spire,label:'Deck to top of the spire'},{x:19.7+SHIP,z:mz1,y0:DECKTOP,y1:M.hall,label:'Deck to top of the hall roof'},{x:28.45+SHIP,z:mz1,y0:DECKTOP,y1:M.porch,label:'Deck to top of the porch roof'},{x:mx1,z:mz1,y0:DECKTOP,y1:M.floor,label:'Deck to floor of the mandir'},...M.inside.map(q=>({x:mid(...q.x),z:1,y0:M.floor,y1:M.floor+q.h,label:q.name+', floor to ceiling'})),...(shrines[0]?[{x:shrines[0].rect[0],z:shrines[0].rect[3],y0:DECK,y1:shrines[0].top,label:'Small shrine, height'}]:[])]}
 return [site,deck,hold,...floors]
}
