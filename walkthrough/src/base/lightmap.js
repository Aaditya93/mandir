// Lightmap layout shared by the viewer and the Cycles bake. Every opaque surface owns a rectangle in one atlas.
// Boxes get six faces sized to the instance. Other shapes reuse one unwrap per geometry with an offset per instance.
const LM_SIZE=4096,LM_TEXEL=.1,lightmapped=[]
const plantMaterials=new Set([foliage,...leafCards])
function texels(metres,min,max){return Math.min(max,Math.max(min,Math.ceil(metres/(metres>30?.16:LM_TEXEL))))}
function boxCells([w,h,d]){
 // X faces are d by h, Y faces w by d, Z faces w by h. The wider side leads so long slabs stay compact.
 return w>=d?[[w,0,d,h],[w,h,d,h],[0,2*h,w,d],[0,2*h+d,w,d],[0,0,w,h],[0,h,w,h]]
 :[[0,0,d,h],[0,h,d,h],[0,2*h,w,d],[w,2*h,w,d],[d,0,w,h],[d,h,w,h]]
}
function boxRect([w,h,d]){return w>=d?[w+d,2*h+2*d]:[Math.max(d+w,2*w),2*h+d]}
function shellOf(g){
 const c=new T.BufferGeometry();c.setIndex(g.index)
 for(const k in g.attributes)c.setAttribute(k,g.attributes[k])
 c.type=g.type;c.metres=g.metres;c.groups=g.groups;c.rotatedUp=g.rotatedUp;c.parameters=g.parameters;c.boundingSphere=g.boundingSphere;c.boundingBox=g.boundingBox;c.userData=g.userData;return c
}
function unwrap(g,scale){
 const p=g.attributes.position,uv=g.attributes.uv,n=p.count,luv=new Float32Array(n*2),cell=new Float32Array(n*4)
 g.computeBoundingBox()
 const size=g.boundingBox.getSize(new T.Vector3()).multiply(scale),low=g.boundingBox.min
 const put=(i,x,y,w,h,u,v)=>{const a=i*2,b=i*4;luv[a]=x+u*w;luv[a+1]=y+v*h;cell[b]=x;cell[b+1]=y;cell[b+2]=x+w;cell[b+3]=y+h}
 if(g.type==='ExtrudeGeometry'){
  const o=g.parameters.options,layers=(o.steps??1)+(o.bevelEnabled===false?0:2*(o.bevelSegments??3))
  const lids=g.groups[0].count,quads=(n-lids)/6,edges=quads/layers
  // Courses are extruded upward after rotation, so choose the two cap axes from the thin direction.
  const flat=g.rotatedUp,axisV=flat?'z':'y',depth=flat?size.y:size.z
  // Only the finished deck shows its cap. The planks below it are stacked.
  const hidden=flat&&depth>.01,W=hidden?6:texels(size.x,4,640),H=hidden?4:texels(size[axisV],4,300)
  const len=[0],q=new T.Vector3(),r=new T.Vector3()
  for(let e=0;e<edges;e++){
   const i=lids+e*layers*6
   q.fromBufferAttribute(p,i).multiply(scale);r.fromBufferAttribute(p,i+1).multiply(scale);len.push(len[e]+q.distanceTo(r))
  }
  const S=hidden?620:2*W,D=texels(depth,2,40),total=len.at(-1)
  const up=g.attributes.normal
  for(let i=0;i<lids;i++){
   const front=(flat?up.getY(i):up.getZ(i))>0
   put(i,front?0:W,0,W,H,(p.getX(i)-low.x)*scale.x/size.x,((flat?p.getZ(i):p.getY(i))-low[axisV])*scale[axisV]/size[axisV])
  }
  for(let i=lids;i<n;i++){
   const k=i-lids,e=Math.floor(k/6/layers),s=Math.floor(k/6)%layers,c=k%6
   const next=c===1||c===3||c===4,far=c===2||c===4||c===5
   put(i,0,H,S,D,len[e+(next?1:0)]/total,(s+(far?1:0))/layers)
  }
  return {luv,cell,w:S,h:H+D}
 }
 let W,H
 if(g.type==='PlaneGeometry'||g.type==='CircleGeometry'){W=texels(size.x,2,1024);H=texels(size.y,2,512)}
 // Lofted walls and spires run round the plan and up the profile. Offsets widen the ring slightly at the base.
 else if(g.type==='LoftGeometry'){W=texels(g.metres[0]*Math.max(scale.x,scale.z),8,2400);H=texels(g.metres[1]*scale.y,3,240)}
 else if(g.type==='TorusGeometry'){const {radius,tube}=g.parameters;W=texels(2*pi*radius*scale.x,8,40);H=texels(2*pi*tube*scale.x,4,8)}
 else if(g.type==='TubeGeometry'){W=48;H=4}
 else if(g.type==='SphereGeometry'){W=texels(pi*Math.max(size.x,size.z)*.6,8,30);H=texels(pi/2*size.y*.8,5,16)}
 else{let l=0;const pts=g.parameters.points;for(let i=1;i<pts.length;i++)l+=pts[i].distanceTo(pts[i-1])*scale.y
  W=texels(pi*size.x,10,220);H=texels(l,Math.min(24,pts.length*2),64)}
 const swap=g.type==='TubeGeometry'||g.type==='TorusGeometry'
 for(let i=0;i<n;i++)put(i,0,0,W,H,uv.getX(i),uv.getY(i))
 return {luv,cell,w:W,h:H}
}
{
 scene.updateMatrixWorld(true)
 const jobs=[],m4=new T.Matrix4(),pos=new T.Vector3(),rot=new T.Quaternion(),s=new T.Vector3()
 scene.traverse(o=>{
  if(!o.isMesh||o.material.transparent||o.material.isMeshBasicMaterial||plantMaterials.has(o.material)||o.geometry===branches)return
  const n=o.isInstancedMesh?o.count:1,scales=[]
  for(let i=0;i<n;i++){
   if(o.isInstancedMesh)o.getMatrixAt(i,m4);else m4.identity()
   m4.premultiply(o.matrixWorld);m4.decompose(pos,rot,s);scales.push(s.clone().set(Math.abs(s.x),Math.abs(s.y),Math.abs(s.z)))
  }
  const box=o.geometry.type==='BoxGeometry'
  o.geometry=shellOf(o.geometry)
  const dims=new Float32Array(n*3),origin=new Float32Array(n*2)
  const shape=box?null:unwrap(o.geometry,scales.reduce((a,b)=>a.max(b),new T.Vector3()))
  scales.forEach((v,i)=>{
   if(box)dims.set([texels(v.x,2,900),texels(v.y,2,240),texels(v.z,2,900)],i*3)
   const [w,h]=box?boxRect(dims.subarray(i*3,i*3+3)):[shape.w,shape.h]
   jobs.push({w,h,origin,i})
  })
  const count=o.geometry.attributes.position.count
  if(box){
   const face=new Float32Array(count);for(let i=0;i<count;i++)face[i]=Math.floor(i/4)
   o.geometry.setAttribute('lmFace',new T.BufferAttribute(face,1))
  }else{
   o.geometry.setAttribute('luv',new T.BufferAttribute(shape.luv,2));o.geometry.setAttribute('lcell',new T.BufferAttribute(shape.cell,4))
  }
  lightmapped.push({o,box,shape,dims,origin,scales,n})
 })
 // Shelf packing, tallest first. Array sort is stable, so the layout is identical on every load.
 let x=0,y=0,shelf=0,area=0
 for(const j of jobs.sort((a,b)=>b.h-a.h||b.w-a.w)){
  if(x+j.w>LM_SIZE){x=0;y+=shelf;shelf=0}
  shelf=Math.max(shelf,j.h);j.origin[j.i*2]=x;j.origin[j.i*2+1]=y;x+=j.w;area+=j.w*j.h
 }
 lightmapped.used=y+shelf;lightmapped.area=area
 // The mark of this layout. A light picture baked for another one would put light on the wrong walls, so the bake keeps its mark beside it (lightmap.mark).
 let mark=2166136261;for(const e of lightmapped)for(const v of e.origin)mark=Math.imul(mark^v,16777619);lightmapped.mark=(mark>>>0).toString(16)
 for(const {o,box,dims,origin,scales,n} of lightmapped){
  const g=o.geometry
  if(o.isInstancedMesh){
   g.setAttribute('lmOrigin',new T.InstancedBufferAttribute(origin,2))
   if(box){
    g.setAttribute('lmDims',new T.InstancedBufferAttribute(dims,3))
    const m=new Float32Array(n*3);scales.forEach((v,i)=>v.toArray(m,i*3));g.setAttribute('metres',new T.InstancedBufferAttribute(m,3))
   }
  }else{
   const {luv,lcell}=g.attributes
   for(let i=0;i<luv.count;i++){
    luv.setXY(i,luv.getX(i)+origin[0],luv.getY(i)+origin[1])
    lcell.setXYZW(i,lcell.getX(i)+origin[0],lcell.getY(i)+origin[1],lcell.getZ(i)+origin[0],lcell.getW(i)+origin[1])
   }
  }
 }
}
