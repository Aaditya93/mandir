// No two box faces may share a plane: the graphics card cannot order them, and they flicker in patches.
// Faces are placed in order (carving first, then the larger one, furniture and the dress of facade.js last: the bake leaves them out, so they must never move the building). A later face that would coincide steps back 6 mm.
// A room that is furnished later (rooms/kit.js) is settled by itself.
function settle(root){
 root.updateMatrixWorld(true)
 const STEP=.006,furniture=new Set([...roomMaterials,...blooms.filter(m=>m.userData.facade)]),carvedStone=new Set(temple.materials.reliefs.map(r=>r[0])),boxes=[],faces=new Map(),m=new T.Matrix4()
 root.traverse(o=>{
  if(!o.isMesh||o.geometry.type!=='BoxGeometry')return
  const top=carvedStone.has(o.material)?1e6:furniture.has(o.material)?-1e6:0,e=m.elements
  for(let i=0;i<(o.isInstancedMesh?o.count:0);i++){
   o.getMatrixAt(i,m);m.premultiply(o.matrixWorld)
   const h=[0,0,0],ax=[0,0,0],c=[e[12],e[13],e[14]],b={o,i,ax,h,c,in:[0,0,0,0,0,0]};boxes.push(b)
   for(let k=0;k<3;k++){const x=e[4*k],y=e[4*k+1],z=e[4*k+2],l=h[k]=Math.hypot(x,y,z)/2,d=2*l||1;ax[k]=[x/d,y/d,z/d]}
   for(let k=0;k<3;k++){
    const v=ax[k],p=(k+1)%3,q=(k+2)%3,r=Math.hypot(h[p],h[q]),rank=top+4*h[p]*h[q]
    for(let s=1;s>-2;s-=2){
     const x=s*v[0],y=s*v[1],z=s*v[2],off=x*c[0]+y*c[1]+z*c[2]+h[k];if(y<-.99&&c[1]-h[k]<.05)continue
     // One number for the direction, in steps of 1/500.
     const key=((Math.round(x*500)+600)*1201+Math.round(y*500)+600)*1201+Math.round(z*500);let list=faces.get(key);if(!list)faces.set(key,list=[])
     list.push({b,k,s,off,p:ax[p],q:ax[q],hp:h[p],hq:h[q],r,rank,u:0,v:0})
    }
   }
  }
 })
 // Two rectangles in one plane overlap unless one of their four side directions separates them.
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 const meet=(a,b)=>{
  // Most pairs are far apart. The circles round the two rectangles settle that at once.
  const A=a.b.c,B=b.b.c,x=A[0]-B[0],y=A[1]-B[1],z=A[2]-B[2],u=x*a.p[0]+y*a.p[1]+z*a.p[2],v=x*a.q[0]+y*a.q[1]+z*a.q[2],far=a.r+b.r+.01
  if(u*u+v*v>far*far)return false
  const apart=(u,h,g)=>Math.abs(x*u[0]+y*u[1]+z*u[2])>h+g.hp*Math.abs(dot(g.p,u))+g.hq*Math.abs(dot(g.q,u))-.002
  return !(apart(a.p,a.hp,b)||apart(a.q,a.hq,b)||apart(b.p,b.hp,a)||apart(b.q,b.hq,a))
 }
 let moved=0
 for(const list of faces.values()){
  list.sort((a,b)=>b.rank-a.rank);const slot=v=>Math.floor(v/.007)
  // Placed faces are kept by plane and by squares of 6 m in it. A small face can only meet what is large or in the nine squares round it.
  const placed=new Map(),{p,q}=list[0],square=v=>Math.floor(v/6),small=f=>f.r<2.9
  for(const f of list){const c=f.b.c;f.u=square(c[0]*p[0]+c[1]*p[1]+c[2]*p[2]);f.v=square(c[0]*q[0]+c[1]*q[1]+c[2]*q[2])}
  const hits=(f,off,g)=>Math.abs(g.off-off)<STEP-.0004&&g.b!==f.b&&meet(f,g)
  const any=(list,f,off)=>{for(let i=0;i<list.length;i++)if(hits(f,off,list[i]))return true;return false}
  const taken=(f,off,at)=>{
   if(!at)return false
   if(!small(f))return any(at.all,f,off)
   if(any(at.large,f,off))return true
   for(let u=f.u-1;u<=f.u+1;u++)for(let v=f.v-1;v<=f.v+1;v++){const near=at.squares.get(u*4096+v);if(near&&any(near,f,off))return true}
   return false
  }
  for(const f of list){
   let off=f.off
   for(let tries=0;tries<7;tries++){
    let hit=false
    for(let s=slot(off)-1;s<=slot(off)+1&&!hit;s++)hit=taken(f,off,placed.get(s))
    if(!hit)break
    off-=STEP
   }
   const push=Math.min(f.off-off,f.b.h[f.k]*.7);if(push>0){f.b.in[f.k*2+(f.s>0?0:1)]=push;moved++}
   f.off-=push;const s=slot(f.off);if(!placed.has(s))placed.set(s,{all:[],large:[],squares:new Map()});const at=placed.get(s);at.all.push(f)
   if(small(f)){const k=f.u*4096+f.v;if(!at.squares.has(k))at.squares.set(k,[]);at.squares.get(k).push(f)}else at.large.push(f)
  }
 }
 const back=new Map()
 for(const {o,i,ax,h,in:q} of boxes){
  if(!q.some(v=>v))continue
  // Measurements are taken to the faces as they were designed (tools/measure-building.mjs).
  o.getMatrixAt(i,m);m.premultiply(o.matrixWorld)
  if(location.search==='?debug')(o.userData.flush??=new Map()).set(i,m.clone())
  const e=m.elements
  for(let k=0;k<3;k++){const a=q[2*k],b=q[2*k+1],r=1-(a+b)/(2*h[k]);for(let j=0;j<3;j++){e[4*k+j]*=r;e[12+j]+=ax[k][j]*(b-a)/2}}
  if(!back.has(o))back.set(o,o.matrixWorld.clone().invert())
  o.setMatrixAt(i,m.premultiply(back.get(o)))
 }
 return moved
}
scene.userData.settled=settle(scene)
