// No two box faces may share a plane: the graphics card cannot order them, and they flicker in patches.
// Faces are placed in order (carving first, then the larger one). A later face that would coincide steps back 6 mm.
{
 scene.updateMatrixWorld(true)
 const STEP=.006,carvedStone=new Set(temple.materials.reliefs.map(r=>r[0])),boxes=[],faces=new Map(),m=new T.Matrix4()
 scene.traverse(o=>{
  if(!o.isMesh||o.geometry.type!=='BoxGeometry')return
  for(let i=0;i<(o.isInstancedMesh?o.count:0);i++){
   o.getMatrixAt(i,m);m.premultiply(o.matrixWorld)
   const e=m.elements,ax=[0,4,8].map(k=>[e[k],e[k+1],e[k+2]]),h=ax.map(v=>Math.hypot(...v)/2)
   ax.forEach((v,k)=>{for(let j=0;j<3;j++)v[j]/=2*h[k]||1})
   const b={o,i,ax,h,c:[e[12],e[13],e[14]],m:m.clone(),in:[0,0,0,0,0,0]};boxes.push(b)
   for(let k=0;k<3;k++)for(const s of [1,-1]){
    const n=ax[k].map(v=>s*v),off=n[0]*b.c[0]+n[1]*b.c[1]+n[2]*b.c[2]+h[k];if(n[1]<-.99&&b.c[1]-h[k]<.05)continue
    const key=n.map(v=>Math.round(v*500)+0).join(),p=(k+1)%3,q=(k+2)%3
    if(!faces.has(key))faces.set(key,[]);faces.get(key).push({b,k,s,off,p:ax[p],q:ax[q],hp:h[p],hq:h[q],r:Math.hypot(h[p],h[q]),rank:(carvedStone.has(o.material)?1e6:0)+4*h[p]*h[q]})
   }
  }
 })
 // Two rectangles in one plane overlap unless one of their four side directions separates them.
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 const meet=(a,b)=>{
  const d=[a.b.c[0]-b.b.c[0],a.b.c[1]-b.b.c[1],a.b.c[2]-b.b.c[2]]
  for(const [f,g] of [[a,b],[b,a]])for(const [u,h] of [[f.p,f.hp],[f.q,f.hq]])if(Math.abs(dot(d,u))>h+g.hp*Math.abs(dot(g.p,u))+g.hq*Math.abs(dot(g.q,u))-.002)return false
  return true
 }
 let moved=0
 for(const list of faces.values()){
  list.sort((a,b)=>b.rank-a.rank);const placed=new Map(),slot=v=>Math.floor(v/.007)
  for(const f of list){
   let off=f.off
   for(let tries=0;tries<7;tries++){
    let hit=false
    for(let s=slot(off)-1;s<=slot(off)+1&&!hit;s++)for(const g of placed.get(s)??[])if(Math.abs(g.off-off)<STEP-.0004&&g.b!==f.b&&meet(f,g)){hit=true;break}
    if(!hit)break
    off-=STEP
   }
   const push=Math.min(f.off-off,f.b.h[f.k]*.7);if(push>0){f.b.in[f.k*2+(f.s>0?0:1)]=push;moved++}
   f.off-=push;const s=slot(f.off);if(!placed.has(s))placed.set(s,[]);placed.get(s).push(f)
  }
 }
 const back=new Map()
 for(const {o,i,ax,h,m,in:q} of boxes){
  if(!q.some(v=>v))continue
  // Measurements are taken to the faces as they were designed (tools/measure-building.mjs).
  if(location.search==='?debug')(o.userData.flush??=new Map()).set(i,m.clone())
  const e=m.elements
  for(let k=0;k<3;k++){const a=q[2*k],b=q[2*k+1],r=1-(a+b)/(2*h[k]);for(let j=0;j<3;j++){e[4*k+j]*=r;e[12+j]+=ax[k][j]*(b-a)/2}}
  if(!back.has(o))back.set(o,o.matrixWorld.clone().invert())
  o.setMatrixAt(i,m.premultiply(back.get(o)))
 }
 scene.userData.settled=moved
}
