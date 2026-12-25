// Split dense batches by location so Three.js can cull whole sections of the site.
const thin=[]
for(const g of plants)g.isPlant=true
for(const {g,m,items} of batches.values()){
 const groups=new Map()
 const dense=(g.index?.count??g.attributes.position.count)*items.length>9000
 for(const matrix of items){
  const e=matrix.elements
  const key=dense?Math.floor(e[12]/(g.isPlant?15:20))+','+Math.floor(e[14]/14):0
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(matrix)
 }
 for(const group of groups.values()){
  const mesh=new T.InstancedMesh(g,m,group.length)
  group.forEach((t,i)=>mesh.setMatrixAt(i,t))
  if(g.isPlant||g===bead||g===roundel)thin.push({mesh,all:group.length,x:0,z:0,plant:!!g.isPlant,limit:g===bead?60:48})
  mesh.receiveShadow=mesh.castShadow=true;scene.add(mesh)
 }
}
batches.clear()
for(const e of thin){e.mesh.computeBoundingSphere();const c=e.mesh.boundingSphere;e.x=c.center.x;e.z=c.center.z;e.r=c.radius}
