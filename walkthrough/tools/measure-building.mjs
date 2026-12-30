// Measures the two buildings in the finished 3D model, to the face of the walls: rooms, walls, doors, windows, floors and roofs.
// measureBuilding runs inside the page. The walls, slabs and frames of the buildings are plain boxes, so it reads each box from the scene and
// casts rays against them. That is exact, where the picture cuts of tests/architecture/section.mjs work on squares of 2 cm.
// Faces that touch are drawn 6 mm apart so that they do not flicker (settle.js). The sizes are taken before that step, as designed.
// The plan (plan.json, rooms.json) only says what to look for and where. Every number returned is read from the model. A side of a room that has
// no wall, such as the open side of a passage, has nothing to measure. It is named in `open` and keeps the line of the plan.
export function measureBuilding({plan,rooms,levels}){
 const {T,scene,rooms:furnished}=viewModel(),furniture=new Set(furnished.map(r=>r.group)),r4=v=>Math.round(v*1e4)/1e4
 scene.updateMatrixWorld(true)
 const boxes=[],m=new T.Matrix4(),lo=new T.Vector3(),hi=new T.Vector3(),v=new T.Vector3()
 const add=(o,matrix)=>{
  const e=matrix.elements;for(let k=0;k<3;k++){let big=0;for(let j=0;j<3;j++)if(Math.abs(e[4*k+j])>1e-6)big++;if(big>1)return} // a tilted box is never a wall
  lo.setScalar(Infinity);hi.setScalar(-Infinity);const b=o.geometry.boundingBox
  for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){v.set(x,y,z).applyMatrix4(matrix);lo.min(v);hi.max(v)}
  boxes.push({a:lo.toArray(),b:hi.toArray(),wall:!!o.material.userData.masonry,wood:!!o.material.userData.joinery})
 }
 const walk=o=>{
  if(furniture.has(o))return
  if(o.isMesh&&o.geometry.type==='BoxGeometry'){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();if(o.isInstancedMesh)for(let i=0;i<o.count;i++){const was=o.userData.flush?.get(i);if(was)add(o,was);else{o.getMatrixAt(i,m);add(o,m.premultiply(o.matrixWorld))}}else add(o,o.matrixWorld)}
  for(const c of o.children)walk(c)
 }
 walk(scene)
 // Boxes by squares of 2 m.
 const G=2,cells=new Map(),key=(i,j)=>i*4096+j
 for(const b of boxes)for(let i=Math.floor(b.a[0]/G);i<=Math.floor(b.b[0]/G);i++)for(let j=Math.floor(b.a[2]/G);j<=Math.floor(b.b[2]/G);j++){const k=key(i,j);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(b)}
 const near=(x0,z0,x1,z1)=>{const s=new Set();for(let i=Math.floor(x0/G);i<=Math.floor(x1/G);i++)for(let j=Math.floor(z0/G);j<=Math.floor(z1/G);j++)for(const b of cells.get(key(i,j))??[])s.add(b);return s}
 // A wall, or the wall of a shaft: anything that stands the full height of a storey.
 const slab=b=>!b.wood&&!b.wall&&b.b[0]-b.a[0]>.6&&b.b[2]-b.a[2]>.6
 const wall=b=>b.wall||!b.wood&&b.b[1]-b.a[1]>3,any=b=>!b.wood
 // Free way from p along axis k (0 x, 1 y, 2 z) in direction s, to the first box that passes the test. Null when there is none.
 const ray=(p,k,s,far,test)=>{
  const q=p.slice();q[k]+=s*far;let best=null;const u=(k+1)%3,w=(k+2)%3
  for(const b of near(Math.min(p[0],q[0]),Math.min(p[2],q[2]),Math.max(p[0],q[0]),Math.max(p[2],q[2]))){
   if(!test(b)||p[u]<=b.a[u]||p[u]>=b.b[u]||p[w]<=b.a[w]||p[w]>=b.b[w]||(s>0?b.b[k]<=p[k]:b.a[k]>=p[k]))continue
   const d=Math.max(0,s>0?b.a[k]-p[k]:p[k]-b.b[k]);if(d<=far&&(best===null||d<best))best=d
  }
  return best===null?null:p[k]+s*best
 }
 // What the line through p along axis k passes through between from and to, as joined stretches.
 const solid=(p,k,from,to,test)=>{
  const u=(k+1)%3,w=(k+2)%3,a=p.slice(),c=p.slice();a[k]=from;c[k]=to
  const l=[...near(Math.min(a[0],c[0]),Math.min(a[2],c[2]),Math.max(a[0],c[0]),Math.max(a[2],c[2]))].filter(b=>test(b)&&p[u]>b.a[u]&&p[u]<b.b[u]&&p[w]>b.a[w]&&p[w]<b.b[w]&&b.b[k]>from&&b.a[k]<to).map(b=>[b.a[k],b.b[k]]).sort((x,y)=>x[0]-y[0]),out=[]
  for(const [x,y] of l){const q=out.at(-1);if(q&&x<=q[1]+.004)q[1]=Math.max(q[1],y);else out.push([x,y])}
  return out
 }
 const mid=l=>{const s=l.filter(q=>q!==null).sort((a,b)=>a-b);return s.length?s[s.length>>1]:null},problems=[]
 const floors={}
 for(const [id,F] of Object.entries(plan.floors)){
  const f=+id[1],seed=levels[f],lost=(what,q)=>problems.push(`${id} ${what} at ${q.map(n=>n.toFixed(2)).join(' ')}`)
  // Floor under a point, and what is over it.
  const ground=(x,z)=>ray([x,seed+(f?1.9:1),z],1,-1,3,b=>!b.wood&&b.b[0]-b.a[0]>.3&&b.b[2]-b.a[2]>.3)
  const line=(ax,c,u,y)=>ax?[c,y,u]:[u,y,c],along=ax=>ax?2:0,over=ax=>ax?0:2
  const list=rooms.filter(r=>r.floor===id).map(r=>{
   const [x0,z0,x1,z1]=r.clear,at=[],tops=[],open=[];for(let i=1;i<8;i++)for(let j=1;j<8;j++){const x=x0+(x1-x0)*i/8,z=z0+(z1-z0)*j/8,g=ground(x,z);at.push(g);if(g!==null)tops.push(ray([x,g+1.3,z],1,1,6,slab))}
   const y=r.stairs?seed:mid(at),top=mid(tops);if(!r.stairs&&(y===null||top===null))lost('room '+r.id+' floor or ceiling',r.clear)
   const got=[x0,z0,x1,z1].map((want,i)=>{
    const k=i%2?2:0,s=i<2?-1:1,[a,b]=i%2?[x0,x1]:[z0,z1],size=i%2?z1-z0:x1-x0,back=Math.min(.35,size*.45),hits=[]
    for(let n=0;n<25;n++){const o=a+(b-a)*(n+.5)/25,from=want-s*back;hits.push(ray(k?[o,y+1.3,from]:[from,y+1.3,o],k,s,back+.25,wall))}
    const h=hits.filter(q=>q!==null&&Math.abs(q-want)<.2);if(h.length<3){open.push(['w','n','e','s'][i]);return want}
    return mid(h)
   })
   return {name:r.name,rect:got.map(r4),y:r4(y??seed),h:r.stairs||top===null?null:r4(top-y),...(r.stairs&&{stairs:1}),...(open.length&&{open:open.join('')})}
  })
  // The floor of the room beside a wall. Over a stair it is the level of the storey.
  const floorBy=(x,z)=>list.find(({rect:q,stairs,h})=>!stairs&&h!==null&&x>q[0]-.3&&x<q[2]+.3&&z>q[1]-.3&&z<q[3]+.3)?.y??seed
  // Doors: from wall to wall, under the lintel. `way` is the free width and height inside the stone frame.
  const doors=F.doors.map(([ax,c0,c1,l,h])=>{
   const c=(c0+c1)/2,u=(l+h)/2,p=ax?[c,0,u]:[u,0,c],y=ground(p[0],p[2]);if(y===null){lost('door floor',[c,u]);return null}
   p[1]=y+1;const k=along(ax),span=t=>[ray(p,k,-1,3,t),ray(p,k,1,3,t)],[a,b]=span(wall),[i,j]=span(any),top=ray(p,1,1,6,q=>q.wall),head=ray(p,1,1,6,any)
   if([a,b,i,j,top,head].includes(null)){lost('door',[c,u]);return null}
   const t=[.1,.3,.5,.7,.9].map(f=>solid(line(ax,c,a+(b-a)*f,top+.2),over(ax),c-1,c+1,q=>q.wall).find(q=>q[0]<c&&q[1]>c)).filter(Boolean).sort((p,q)=>p[1]-p[0]-q[1]+q[0])[0];if(!t){lost('door wall',[c,u]);return null}
   return {ax,c:t.map(r4),u:[r4(a),r4(b)],y:r4(y),h:r4(top-y),way:[r4(j-i),r4(head-y)]}
  }).filter(Boolean)
  const windows=F.win.map(([ax,c0,c1,l,h])=>{
   const c=(c0+c1)/2,u=(l+h)/2;const y=floorBy(ax?c:u,ax?u:c)
   for(const e of [2,3]){ // over a stair landing the window sits higher
    const p=line(ax,c,u,y+e),k=along(ax),s=ray(p,1,-1,4,q=>q.wall),t=ray(p,1,1,3,q=>q.wall),a=ray(p,k,-1,4,wall),b=ray(p,k,1,4,wall)
    if([s,t,a,b].includes(null)||t-s<.2||b-a<.1)continue
    const w=solid(line(ax,c,u,s-.1),over(ax),c-1,c+1,q=>q.wall).find(q=>q[0]<c&&q[1]>c);if(!w)continue
    return {ax,c:w.map(r4),u:[r4(a),r4(b)],y:r4(y),sill:r4(s-y),h:r4(t-s)}
   }
   lost('window',[c,u]);return null
  }).filter(Boolean)
  // Walls, cut just under the ceiling, above every door and window, so that a wall with openings in it is one length.
  const runs=[],low=[]
  for(const [ax,c0,c1,l,h,parapet] of F.walls){
   const c=(c0+c1)/2,u=(l+h)/2,k=along(ax)
   if(parapet){const y=seed,p=line(ax,c,u,y+.2),s=solid(p,k,l-1,h+1,q=>q.wall).find(q=>q[0]<=u&&q[1]>=u),t=solid(p,over(ax),c-1,c+1,q=>q.wall).find(q=>q[0]<c&&q[1]>c);if(s&&t)low.push((ax?[t[0],s[0],t[1],s[1]]:[s[0],t[0],s[1],t[1]]).map(r4));else lost('low wall',[c,u]);continue}
   if(runs.some(q=>q.ax===ax&&c>q.c[0]&&c<q.c[1]&&u>q.u[0]&&u<q.u[1]))continue
   const y=floorBy(ax?c:u,ax?u:c),at=Array.from({length:15},(_,i)=>l+(h-l)*(i+.5)/15);let done=false
   for(const e of [3.4,2.75,.6]){
    const p=line(ax,c,u,y+e),s=solid(p,k,-60,140,q=>q.wall).find(q=>q[0]<u&&q[1]>u);if(!s)continue
    // The thickness where no other wall crosses, and the clear height beside it.
    const t=at.map(v=>solid(line(ax,c,v,y+e),over(ax),c-1.5,c+1.5,q=>q.wall).find(q=>q[0]<c&&q[1]>c)).filter(Boolean).sort((a,b)=>a[1]-a[0]-b[1]+b[0])[0];if(!t)continue
    if(t[1]-t[0]>2*(c1-c0)+.05){done=true;break} // a short piece inside a wall that crosses it
    if(e===.6){low.push((ax?[t[0],s[0],t[1],s[1]]:[s[0],t[0],s[1],t[1]]).map(r4));done=true;break} // a counter
    const top=mid(at.flatMap(v=>[-.35,.35].map(d=>ray(line(ax,c+d,v,y+1.3),1,1,4,slab))))
    runs.push({ax,c:t.map(r4),u:s.map(r4),y:r4(y),h:top===null?null:r4(top-y)});done=true;break
   }
   if(!done&&h-l>.06)lost('wall',[c,u])
  }
  // The floor slabs, and the top of the slab over every room.
  const levelsHere=[...new Set(list.map(r=>r.y))],slabs=boxes.filter(b=>slab(b)&&b.b[1]-b.a[1]>.1&&b.b[1]-b.a[1]<.2&&levelsHere.some(y=>Math.abs(b.b[1]-y)<.013)).map(b=>[b.a[0],b.a[2],b.b[0],b.b[2]].map(r4))
  for(const r of list)if(r.h!==null){const x=(r.rect[0]+r.rect[2])/2,z=(r.rect[1]+r.rect[3])/2,y=r.y+r.h+.05,over=[...near(x,z,x,z)].filter(b=>slab(b)&&b.a[1]<y&&b.b[1]>y&&b.b[1]-b.a[1]<.3&&x>b.a[0]&&x<b.b[0]&&z>b.a[2]&&z<b.b[2]);if(over.length)r.top=r4(Math.max(...over.map(b=>b.b[1])))}
  // Locate all four sides of each inlay in the actual geometry.
  const zones=[]
  for(const {id:key,name,rect:[x,z,X,Z]} of plan.floors[id].zones||[]){
   const strips=[...near(x,z,X,Z)].filter(({a,b})=>Math.abs(a[1]-seed)<.001&&Math.abs(b[1]-seed-.004)<.001).map(({a,b})=>[a[0],a[2],b[0],b[2]])
   const w=.024,parts=[[x,z,X,z+w],[x,Z-w,X,Z],[x,z+w,x+w,Z-w],[X-w,z+w,X,Z-w]].map(q=>strips.find(s=>s.every((v,i)=>Math.abs(v-q[i])<.001)))
   if(parts.every(Boolean))zones.push({id:key,name,rect:[parts[2][0],parts[0][1],parts[3][2],parts[1][3]].map(r4)})
   else lost('missing floor marking',[x,z])
  }
  floors[id]={zones,y:mid(list.map(r=>r.y)),rooms:list,doors,windows,runs,low,slabs}
 }
 return {floors,problems,boxes:boxes.length}
}
