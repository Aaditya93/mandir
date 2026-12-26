// Finds every doorway that ends in a small closed space, and writes src/carved/rooms/cells.json for fixtures.js.
// Usage: node tools/cells.mjs   Run it again after plan.json changes.
// Each entry: [storey, kind, x0, z0, x1, z1, side of the doorway the visitor stands on (0 +z, 1 +x, 2 -z, 3 -x), doorway x0, z0, x1, z1].
// Kinds: niche (too shallow to enter), shaft (a door frame on a pipe shaft), wc, bath, gap (a slot missing from a toilet's back wall).
import fs from 'node:fs'
const at=p=>new URL('../src/carved/'+p,import.meta.url),{floors}=JSON.parse(fs.readFileSync(at('plan.json'))),G=.05,g=v=>Math.round(v/G),out=[],n2=v=>+v.toFixed(2)
const rect=([ax,c0,c1,lo,hi])=>ax?[c0,lo,c1,hi]:[lo,c0,hi,c1]
for(const [k,F] of Object.entries(floors)){
 const shut=new Set(),doors=F.doors.map(rect),doorAt=new Map(),fill=([a,b,c,d],f)=>{for(let i=g(a);i<g(c);i++)for(let j=g(b);j<g(d);j++)f(i+','+j)}
 // The toilets on the west side have a slot between the window and the outer wall.
 const gaps=k[0]==='w'?F.walls.map(rect).filter(q=>Math.abs(q[0]+23.7)<.02&&q[2]>-21).map(q=>[-24,q[1],-23.7,q[3]]):[]
 for(const q of gaps)out.push([k,'gap',...q.map(n2)])
 for(const q of [...F.walls.map(rect),...F.win.map(rect),...F.duct,...gaps])fill(q,c=>shut.add(c))
 doors.forEach((q,i)=>fill(q,c=>doorAt.set(c,i)))
 F.doors.forEach((d,i)=>{const [a,b,c,e]=doors[i],D=doors[i].map(n2);for(const s of [1,-1]){
  const x=d[0]?(s>0?g(c)+1:g(a)-2):g((a+c)/2),z=d[0]?g((b+e)/2):(s>0?g(e)+1:g(b)-2),face=d[0]?(s>0?3:1):(s>0?2:0)
  if(F.duct.some(q=>(x+.5)*G>q[0]&&(x+.5)*G<q[2]&&(z+.5)*G>q[1]&&(z+.5)*G<q[3])){out.push([k,'shaft',...D,face,...D]);continue}
  if(shut.has(x+','+z))continue
  const seen=new Set([x+','+z]),todo=[[x,z]];let through=false
  while(todo.length&&seen.size<1400&&!through){const [p,q]=todo.pop();for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const t=(p+u)+','+(q+v);if(seen.has(t)||shut.has(t))continue;if(doorAt.has(t)){if(doorAt.get(t)!==i)through=true;continue}seen.add(t);todo.push([p+u,q+v])}}
  if(through||seen.size>=1400)continue
  const P=[...seen].map(t=>t.split(',').map(Number)),X=P.map(p=>p[0]),Z=P.map(p=>p[1]),q=[Math.min(...X)*G,Math.min(...Z)*G,(Math.max(...X)+1)*G,(Math.max(...Z)+1)*G].map(n2)
  // The grid is 5 cm. Move each side onto the wall face it stands for.
  for(const i of [0,1,2,3]){const a=i%2,m=(q[a^1]+q[(a^1)+2])/2,f=[...F.walls.map(rect),...F.win.map(rect),...F.duct,...doors].filter(r=>r[a^1]<m&&r[(a^1)+2]>m).map(r=>r[i<2?a+2:a]).filter(v=>Math.abs(v-q[i])<.08);if(f.length)q[i]=n2(f.sort((u,v)=>i<2?v-u:u-v)[0])}
  const w=q[2]-q[0],h=q[3]-q[1],long=Math.max(w,h)
  out.push([k,Math.min(w,h)<.65?'niche':long<1.55||long>2.15?'wc':'bath',...q,face,...D])
 }})
}
fs.writeFileSync(at('rooms/cells.json'),'['+out.map(q=>JSON.stringify(q)).join(',\n')+']\n')
const n={};for(const q of out)n[q[0]+' '+q[1]]=(n[q[0]+' '+q[1]]??0)+1;console.log(n)
