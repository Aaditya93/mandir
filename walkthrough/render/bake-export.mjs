// Export the live model with its atlas coordinates for bake.py.
import {chromium} from 'playwright-core'
import fs from 'node:fs'
const out=(process.env.BAKE_DIR??'/tmp/carved-bake')+'/';fs.mkdirSync(out,{recursive:true})
const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
try{
 const p=await b.newPage({viewport:{width:320,height:240}})
 p.on('pageerror',e=>console.error(e.message));p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,1500))})
 await p.exposeFunction('save',(name,data)=>fs.writeFileSync(out+name,Buffer.from(data,'base64')))
 await p.goto(new URL('trace.html',import.meta.url).href)
 await p.evaluate(()=>document.getElementById('orbit').click())
 await p.waitForTimeout(1500)
 const meta=await p.evaluate(async()=>{
  const {scene,T,lightmapped,boxCells,plantMaterials,branches,lamps,kinds,LM_SIZE}=window.model
  await save('mark',btoa(lightmapped.mark)) // Which layout this light is for; bake.sh keeps it beside the picture.
  scene.updateMatrixWorld(true)
  const mats=new Map(),means=new Map()
  function mean(t){
   if(!t?.image)return [1,1,1]
   if(!means.has(t.source.uuid)){
    const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.drawImage(t.image,0,0,64,64)
    const d=x.getImageData(0,0,64,64).data,s=[0,0,0];let w=0
    for(let i=0;i<d.length;i+=4){const a=d[i+3]/255;w+=a;for(let k=0;k<3;k++)s[k]+=a*((d[i+k]/255+.055)/1.055)**2.4}
    means.set(t.source.uuid,s.map(v=>v/Math.max(w,1)))
   }
   return means.get(t.source.uuid)
  }
  function material(m,solid){
   if(!mats.has(m)){
    const t=solid?[1,1,1]:mean(m.map),e={id:mats.size,color:m.color.toArray().map((v,i)=>v*t[i]),plant:plantMaterials.has(m)&&!m.userData.statue,cut:m.alphaTest,jali:m.name==='jali'}
    if(m.alphaTest&&(m.alphaMap??m.map)?.image){
     const c=document.createElement('canvas'),src=m.alphaMap??m.map;c.width=src.image.width;c.height=src.image.height
     const x=c.getContext('2d');x.drawImage(src.image,0,0);const d=x.getImageData(0,0,c.width,c.height)
     for(let i=0;i<d.data.length;i+=4){const v=m.alphaMap?d.data[i+1]:d.data[i+3];d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}
     x.putImageData(d,0,0);e.alpha=c.toDataURL().split(',')[1];e.flip=src.flipY;e.repeat=src.repeat.toArray()
    }
    mats.set(m,e)
   }
   return mats.get(m).id
  }
  const known=new Map(lightmapped.map(e=>[e.o,e])),groups=[]
  async function store(name,arr){
   const bytes=new Uint8Array(arr.buffer)
   const url=await new Promise(done=>{const r=new FileReader();r.onload=()=>done(r.result);r.readAsDataURL(new Blob([bytes]))})
   await window.save(name,url.split(',')[1])
  }
  const list=[];scene.traverse(o=>{if(o.isMesh&&!o.isReflector&&!o.material.transparent&&!o.material.isMeshBasicMaterial&&o.material.type!=='ShaderMaterial')list.push(o)})
  for(const o of list){
   const g=o.geometry,P=g.attributes.position,uv=g.attributes.uv,n=P.count,count=o.isInstancedMesh?o.count:1
   const lm=known.get(o),pos=new Float32Array(n*count*3),tex=new Float32Array(n*count*2)
   const idx=g.index?g.index.array:Uint32Array.from({length:n},(_,i)=>i),tri=new Uint32Array(idx.length*count)
   const m=new T.Matrix4(),v=new T.Vector3()
   for(let j=0;j<count;j++){
    if(o.isInstancedMesh)o.getMatrixAt(j,m);else m.identity()
    m.premultiply(o.matrixWorld);const flip=m.determinant()<0
    let cells,ox,oy,dims;if(lm?.box){dims=[...lm.dims.subarray(j*3,j*3+3)];cells=boxCells(dims)}
    if(lm&&o.isInstancedMesh){ox=lm.origin[2*j];oy=lm.origin[2*j+1]}else ox=oy=0
    for(let i=0;i<n;i++){
     const k=j*n+i;v.fromBufferAttribute(P,i).applyMatrix4(m).toArray(pos,k*3)
     if(lm?.box){const c=cells[i>>2];tex[2*k]=ox+c[0]+uv.getX(i)*c[2];tex[2*k+1]=oy+c[1]+uv.getY(i)*c[3]}
     else if(lm){tex[2*k]=ox+g.attributes.luv.getX(i);tex[2*k+1]=oy+g.attributes.luv.getY(i)}
     else{tex[2*k]=uv.getX(i);tex[2*k+1]=uv.getY(i)}
    }
    for(let i=0;i<idx.length;i+=3){
     const at=j*idx.length+i,q=j*n;tri[at]=q+idx[i];tri[at+1]=q+idx[i+(flip?2:1)];tri[at+2]=q+idx[i+(flip?1:2)]
    }
   }
   const id=groups.length
   await store(id+'.pos',pos);await store(id+'.uv',tex);await store(id+'.tri',tri)
   const solid=o.material.defines&&'SOLID' in o.material.defines
   groups.push({id,kind:g.type,mat:material(o.material,solid),baked:!!lm,smooth:/Lathe|Sphere|Torus|Tube|Cylinder/.test(g.type)})
  }
  // Every atlas rectangle, so the cleaner never mixes two surfaces.
  const cells=[]
  for(const e of lightmapped)for(let j=0;j<e.n;j++){
   const ox=e.o.isInstancedMesh?e.origin[2*j]:0,oy=e.o.isInstancedMesh?e.origin[2*j+1]:0
   if(e.box)for(const c of boxCells([...e.dims.subarray(j*3,j*3+3)]))cells.push(ox+c[0],oy+c[1],c[2],c[3])
   else{const l=e.o.geometry.attributes.lcell,seen=new Set();for(let i=0;i<l.count;i++){const q=[l.getX(i),l.getY(i),l.getZ(i),l.getW(i)],k=q.join();if(!seen.has(k)){seen.add(k);cells.push(ox+q[0],oy+q[1],q[2]-q[0],q[3]-q[1])}}}
  }
  await store('cells.bin',Float32Array.from(cells))
  return {groups,lamps,size:LM_SIZE,used:lightmapped.used,area:lightmapped.area,materials:[...mats.values()]}
 })
 fs.writeFileSync(out+'meta.json',JSON.stringify(meta))
 console.log('groups',meta.groups.length,'atlas rows',meta.used,'texels',(meta.area/1e6).toFixed(1)+'M','lamps',meta.lamps.length)
 if(meta.used>meta.size)throw Error('ATLAS OVERFLOW: raise LM_TEXEL in build.mjs, or some surfaces get no light');for(const m of meta.materials)console.log(m.id,m.plant?'plant':'',m.color.map(v=>v.toFixed(2)).join(' '))
}finally{await b.close();fs.unlinkSync(new URL('trace.html',import.meta.url))}
