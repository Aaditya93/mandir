// Measures the finished 3D model: every room, wall, door and window of the two buildings (measure-building.mjs, exact), and the main mandir on the deck,
// the ship, the mandir inside it, the shrines and the gates (in cuts on squares of 2 cm).
// Writes src/carved/measured.json, which the measured plans and the dimension lines in the 3D view read. Run after a change to the model, then build again.
// Usage: node tools/measure.mjs [file.html] [--check]   (default file: exports/Paras Vatika - preview.html)
// --check writes nothing. It measures again and fails when measured.json no longer matches the model.
import fs from 'node:fs'
import {launch,openScene} from '../tests/helpers.mjs'
import {installSection} from '../tests/architecture/section.mjs'
import {measureBuilding} from './measure-building.mjs'
import {planStamp} from '../src/carved/measures.mjs'
import {RISE,ROAD_GATE,DOOR,ENTRY,HOLD,BOWSTAIR} from '../src/carved/carve.mjs'
const read=f=>JSON.parse(fs.readFileSync(new URL(f,import.meta.url)))

// Runs in the page.
// `roof` is the terrace and `deck` the ship's deck, RISE higher since the ship stands on its rock.
function measure({RISE,ROAD_GATE,DOOR,ENTRY,HOLD,BOWSTAIR}){
 const roof=7.65,deck=roof+RISE,r3=v=>+v.toFixed(2)
 // What a cut passes through, as rectangles on a grid of `g` metres. Equal runs in neighbouring rows are joined.
 const rects=(c,[x0,z0,x1,z1],g,test=(x,z)=>c.solid(x,z))=>{
  const out=[];let open=new Map()
  for(let j=0;j<=Math.round((z1-z0)/g);j++){
   const z=z0+(j+.5)*g,next=new Map()
   if(z<z1)for(let i=0,from=-1,n=Math.round((x1-x0)/g);i<=n;i++){
    const on=i<n&&test(x0+(i+.5)*g,z)
    if(on&&from<0)from=i
    if(!on&&from>=0){const k=from+','+i,q=open.get(k)??{a:from,b:i,z:z0+j*g};open.delete(k);next.set(k,q);from=-1}
   }
   for(const q of open.values())out.push([x0+q.a*g,q.z,x0+q.b*g,z0+j*g].map(r3))
   open=next
  }
  return out
 }
 // Free distance from a point to the first solid.
 const go=(c,x,z,dx,dz,far=40)=>{let t=0;while(t<far&&!c.solid(x+dx*t,z+dz*t))t+=.01;return t}
 const span=(c,x,z,ax)=>ax?[z-go(c,x,z,0,-1),z+go(c,x,z,0,1)].map(r3):[x-go(c,x,z,-1,0),x+go(c,x,z,1,0)].map(r3)
 // An opening in a wall: `a` is a place in it, k the axis along the wall (0 x, 1 z). Its width, the faces of the wall beside it, its floor and its height.
 const opening=(c,x,z,k,y,floor,reach=1.2)=>{const u=span(c,x,z,k),at=v=>k?[x,v]:[v,z],[p,q]=at(u[1]+.06),t=[[-1],[1]].map(([s])=>{let d=0;while(d<reach&&c.solid(p+(k?s*d:0),q+(k?0:s*d)))d+=.01;return r3((k?p:q)+s*d)}),[mx,mz]=at((u[0]+u[1])/2);return {ax:k,c:t,u,y:floor,h:r3(section.cut([mx-.1,mz-.1,mx+.1,mz+.1],y,{up:true,reach:12}).level(mx,mz)-floor)}}
 const extent=list=>[Math.min(...list.map(q=>q[0])),Math.min(...list.map(q=>q[1])),Math.max(...list.map(q=>q[2])),Math.max(...list.map(q=>q[3]))]
 const peak=(rect,y)=>{const c=section.cut(rect,y,{reach:60});let m=-99;for(let x=rect[0]+.05;x<rect[2];x+=.02)for(let z=rect[1]+.05;z<rect[3];z+=.02){const v=c.level(x,z);if(v>m)m=v}return r3(m)}
 const out={}
 // The deck: the stone of the main mandir 2.3 m above its own floor, and its platform.
 const M=[4.78,-8.6,36.78,8.6],low=section.cut([5.78,-5.5,32.78,5.5],deck+.3,{reach:.1}),level=section.cut(M,deck+2)
 const floor=r3(level.level(18.78,.9)),walls=section.cut(M,floor+1.5),inside=[]
 // The line along the sanctum passes beside its three doors; both places stand before the murtis.
 for(const [name,x,z] of [['Sanctum',11.9,2.7],['Main hall',18.48,2.9]]){const a=span(walls,x,z,0),b=span(walls,x+.3,.1,1),up=section.cut([x,.9,x+.3,1.2],floor+1,{up:true,reach:40});inside.push({name,x:a,z:b,h:r3(up.level(x+.15,1.05)-floor)})}
 out.mandir={floor,walls:rects(walls,M,.04),inside,doors:[[13,.1],[13,-1.9],[13,1.9],[23.7,.1]].map(([x,z])=>opening(walls,x,z,1,floor+1.5,floor))}
 // Over the carved band of the platform, beside the front steps (seat) and with them. The width is taken beside the steps of the side gates.
 const seat=(x,z)=>{let t=0;while(low.solid(18.78+x*(t+.01),z)&&t<15)t+=.01;return r3(18.78+x*t)},side=s=>{let t=0;while(low.solid(16.28,s*(t+.01))&&t<9)t+=.01;return r3(s*t)}
 out.mandir.size=[seat(-1,.01),side(-1),seat(1,4.2),side(1)];out.mandir.steps=seat(1,.01)
 out.mandir.spire=peak([6.78,-6,14.78,6],60);out.mandir.hall=peak([15.28,-4,21.78,4],60);out.mandir.porch=peak([25.78,-3,28.78,3],60)
 // The mandir inside the ship, 1.5 m and 3.6 m above its floor.
 const H=[5.78,-7.4,37.78,7.4],hf=+(.64+RISE).toFixed(2),hold=section.cut(H,hf+1.6),at=(x,z,y=hf+1.8)=>r3(section.cut([x-.1,z-.1,x+.1,z+.1],y,{up:true,reach:20}).level(x,z)-hf)
 out.hold={floor:r3(hold.level(19.68,.5)),length:[span(hold,19.68,3.3,0)[0],span(hold,19.68,2.95,0)[1]] /* beside the pillars, and east of them clear of the door to the room */,width:span(hold,13,.05,1),
  hall:at(19.68,4.5),dome:at(19.68+.3,.3,5.4+RISE),passage:at(BOWSTAIR.foot-.03,5.6),door:{x:span(hold,DOOR.x,7.2,0),h:at(DOOR.x,6.6)},side:span(hold,ENTRY.x,HOLD.door+.1,0),way:span(hold,BOWSTAIR.foot-.1,5.9,1),
  room:[span(hold,31.28,-3.1,0),span(hold,28.1,-3,1)],room2:[span(hold,31.28,1.8,0),span(hold,29.4,1,1)],roomH:at(29.78,-4),gate:span(hold,27.08,.05,1),doors:[opening(hold,DOOR.x,7.2,0,hf+1.6,hf,2),opening(hold,ENTRY.x,HOLD.door+.1,0,hf+1.6,hf),opening(hold,27.08,.05,1,hf+1.6,hf),opening(hold,27.08,-3.9,1,hf+1.6,hf)],walls:rects(hold,H,.06)}
 // The ship itself, just below the deck and over all.
 const far=[-1,-9.5,47,9.5],hull=section.cut(far,deck-.6),h=[];for(let x=-.6;x<45;x+=.2){let z=9;while(z>0&&!hull.solid(x,-z))z-=.02;if(z>0)h.push([r3(x),r3(z)])}
 out.hull=h
 // Every shrine on the roof: its floor and its height. Then both road gates.
 {
  // A shrine is a raised floor of its own, 60 cm above the terrace.
  const R=[-25.15,-36.17,44.8,12.17],g=.08,c=section.cut(R,roof+1.05,{reach:.9,step:.04}),W=Math.round((R[2]-R[0])/g),D=Math.round((R[3]-R[1])/g),on=new Uint8Array(W*D)
  for(let j=0;j<D;j++)for(let i=0;i<W;i++){const x=R[0]+(i+.5)*g,z=R[1]+(j+.5)*g;on[j*W+i]=!(x>0&&x<45.72&&Math.abs(z)<9.2)&&(c.solid(x,z)||Math.abs(c.level(x,z)-roof-.6)<.02)}
  out.shrines=[]
  for(let k=0;k<W*D;k++)if(on[k]){
   const todo=[k];on[k]=0;let n=0,a=1e9,b=1e9,p=-1,q=-1
   while(todo.length){const o=todo.pop(),i=o%W,j=(o-i)/W;n++;a=Math.min(a,i);b=Math.min(b,j);p=Math.max(p,i);q=Math.max(q,j);for(const [u,v] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]])if(u>=0&&v>=0&&u<W&&v<D&&on[v*W+u]){on[v*W+u]=0;todo.push(v*W+u)}}
   const r=[R[0]+a*g,R[1]+b*g,R[0]+(p+1)*g,R[1]+(q+1)*g].map(r3);if(n*g*g>9&&r[2]-r[0]<8&&r[3]-r[1]<8){const f=section.cut([r[0]-.2,r[1]-.2,r[2]+.2,r[3]+.2],roof+1.05,{reach:.9}),is=(x,z)=>Math.abs(f.level(x,z)-roof-.6)<.02;// An edge counts when 80 cm of open floor is there, so the railing beside it does not.
   const line=(lo,hi,ok)=>{const l=[];for(let v=lo-.19;v<hi+.2;v+=.02)if(ok(v))l.push(v);return [l[0]-.01,l.at(-1)+.01]},row=(lo,hi,ok)=>{let n=0;for(let v=lo;v<hi;v+=.02)n+=ok(v);return n>40},[ex,fx]=line(r[0],r[2],x=>row(r[1],r[3],z=>is(x,z))),[ez,fz]=line(r[1],r[3],z=>row(r[0],r[2],x=>is(x,z))),e=[ex,ez,fx,fz];out.shrines.push({rect:e.map(r3),top:peak([(r[0]+r[2])/2-1.4,(r[1]+r[3])/2-1.4,(r[0]+r[2])/2+1.4,(r[1]+r[3])/2+1.4],40)})}
  }
 }
 // All shrines are one design, but the last one touches a ledge of the terrace at the height of its floor. A side longer than the usual one stops at the usual length.
 for(const [i,j] of [[0,2],[1,3]])for(const long of [true,false]){const l=out.shrines.filter(q=>(q.rect[2]-q.rect[0]>q.rect[3]-q.rect[1])===long),v=l.map(q=>q.rect[j]-q.rect[i]).sort((a,b)=>a-b)[l.length>>1];for(const q of l)if(q.rect[j]-q.rect[i]>v+.03)q.rect[j]=r3(q.rect[i]+v)}
 out.gates=[[ROAD_GATE,'Main gate',8],[63.77,'Second gate',10]].map(([x,name,w])=>{const q=[x-w,16.6,x+w,19.4],c=section.cut(q,1.6),up=section.cut([x-.1,17.9,x+.1,18.1],1.6,{up:true,reach:20});return {name,x,clear:span(c,x,18,0),height:r3(up.level(x,18)),piers:rects(c,q,.1),top:peak(q,40)}})
 return out
}
// The first differences between two results. Lengths may differ by `off` metres: 2 mm in the buildings, two squares of a cut elsewhere.
function differences(a,b,off,at='',out=[]){
 if(typeof a==='number'&&typeof b==='number'){if(Math.abs(a-b)>off)out.push(`${at}: ${a} in measured.json, ${b} in the model`)}
 else if(a&&b&&typeof a==='object'&&typeof b==='object'){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))differences(a[k],b[k],off,at?at+'.'+k:k,out)}
 else if(a!==b)out.push(`${at}: ${JSON.stringify(a)} in measured.json, ${JSON.stringify(b)} in the model`)
 return out
}
const args=process.argv.slice(2),check=args.includes('--check'),file=args.find(a=>!a.startsWith('--')),target=new URL('../src/carved/measured.json',import.meta.url)
const b=await launch()
try{
 const {page,errors}=await openScene(b,file,{width:600,height:400})
 await page.evaluate(()=>document.getElementById('walk').click())
 const {floors,problems}=await page.evaluate(measureBuilding,{plan:read('../src/carved/plan.json'),rooms:read('../tests/architecture/rooms.json').rooms,levels:read('../tests/architecture/rules.json').levels})
 await page.evaluate(installSection)
 const got=await page.evaluate(measure,{RISE,ROAD_GATE,DOOR,ENTRY,HOLD,BOWSTAIR});if(errors.length)throw Error(errors[0])
 if(problems.length)throw Error('Not found in the model:\n  '+problems.join('\n  '))
 const counts=Object.values(floors).reduce((n,F)=>{for(const k of ['rooms','runs','doors','windows'])n[k]=(n[k]??0)+F[k].length;return n},{}),text=`${counts.rooms} rooms, ${counts.runs} walls, ${counts.doors} doors, ${counts.windows} windows`
 if(check){
  const {floors:f0,stamp,...rest}=JSON.parse(fs.readFileSync(target)),bad=[...differences(f0,floors,.002),...differences(rest,got,.04)]
  if(bad.length){console.log(bad.slice(0,20).join('\n'));console.log(`\nMeasurements test failed: ${bad.length} sizes on the measured plans do not match the model. Run pnpm measure.`);process.exitCode=1}
  else console.log(`Measurements passed: ${text} match the model`)
 }else{
  fs.writeFileSync(target,JSON.stringify({stamp:planStamp(),...got,floors})+'\n');console.log(`Measured ${text}`)
 }
}finally{await b.close()}
