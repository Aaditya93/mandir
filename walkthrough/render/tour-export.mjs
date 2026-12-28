// Write the improved model, with its real finishes and relief coordinates, for tour.py.
import {chromium} from 'playwright-core'
import fs from 'node:fs'
const out='/tmp/carved-tour/';fs.mkdirSync(out,{recursive:true})
const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
try{
 const p=await b.newPage({viewport:{width:320,height:240}})
 p.on('pageerror',e=>console.error(e.message))
 await p.exposeFunction('save',(name,data)=>fs.writeFileSync(out+name,Buffer.from(data,'base64')))
 await p.goto(new URL('trace.html',import.meta.url).href);await p.evaluate(()=>document.getElementById('orbit').click());await p.waitForTimeout(2500)
 const meta=await p.evaluate(async()=>{
  const {scene,T,plantMaterials,lamps}=window.model;scene.updateMatrixWorld(true)
  const mats=new Map(),images=new Map()
  function picture(t){
   if(!t?.image)return null
   if(!images.has(t.source.uuid)){const c=document.createElement('canvas');c.width=t.image.width;c.height=t.image.height;c.getContext('2d').drawImage(t.image,0,0);images.set(t.source.uuid,{id:'tex'+images.size+'.png',data:c.toDataURL().split(',')[1]})}
   return {file:images.get(t.source.uuid).id,repeat:t.repeat.toArray(),flip:t.flipY}
  }
  function material(m){
   if(!mats.has(m)){
    const k=m.userData.kind
    mats.set(m,{id:mats.size,color:m.color.toArray(),rough:m.roughness??1,metal:m.metalness??0,glow:!!m.isMeshBasicMaterial,room:m.userData.room??null,water:!!m.userData.water,plant:plantMaterials.has(m)&&!m.userData.statue,cut:m.alphaTest,
     kind:k?{type:k.type,map:k.map,repeat:k.repeat,strength:k.strength,hue:k.hue,relief:k.relief,joint:k.joint}:null,
     map:k?null:picture(m.map),normal:picture(m.normalMap),normalScale:m.normalScale?.x,alpha:picture(m.alphaMap)})
   }
   return mats.get(m).id
  }
  const store=async(name,arr)=>{const url=await new Promise(done=>{const r=new FileReader();r.onload=()=>done(r.result);r.readAsDataURL(new Blob([arr.buffer]))});await window.save(name,url.split(',')[1])}
  const list=[],groups=[];scene.traverse(o=>{if(o.isMesh&&!o.isReflector&&o.geometry.type!=='RingGeometry'&&(!o.material.transparent||o.material.userData.water)&&o.material.type!=='ShaderMaterial')list.push(o)})
  for(const o of list){
   const g=o.geometry,P=g.attributes.position,N=g.attributes.normal,uv=g.attributes.uv,n=P.count,count=o.isInstancedMesh?o.count:1,k=o.material.userData.kind
   const pos=new Float32Array(n*count*3),nor=new Float32Array(n*count*3),tex=new Float32Array(n*count*2),rel=k?.relief?new Float32Array(n*count*2):null
   const idx=g.index?g.index.array:Uint32Array.from({length:n},(_,i)=>i),tri=new Uint32Array(idx.length*count)
   const m=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3(),w=new T.Vector3(),t=new T.Vector3(),c=new T.Vector3(),up=new T.Vector3(0,1,0),q=new T.Quaternion(),s=new T.Vector3()
   // Grass and petals carry upward normals for the live view. The renderer needs the true ones.
   let face=null;if(plantMaterials.has(o.material)&&!o.material.userData.statue&&!g.index&&g.type==='BufferGeometry'){const c=new T.BufferGeometry();c.setAttribute('position',P);c.computeVertexNormals();face=c.attributes.normal.array}
   const isBox=g.type==='BoxGeometry',lathe=/Lathe/.test(g.type)
   for(let j=0;j<count;j++){
    if(o.isInstancedMesh)o.getMatrixAt(j,m);else m.identity()
    m.premultiply(o.matrixWorld);nm.getNormalMatrix(m);m.decompose(c,q,s);s.set(Math.abs(s.x),Math.abs(s.y),Math.abs(s.z));const flip=m.determinant()<0
    for(let i=0;i<n;i++){
     const a=j*n+i;v.fromBufferAttribute(P,i).applyMatrix4(m).toArray(pos,a*3);w.fromBufferAttribute(N,i);if(face)w.fromArray(face,i*3);w.applyMatrix3(nm).normalize().toArray(nor,a*3)
     const U=uv?uv.getX(i):0,V=uv?uv.getY(i):0;tex[2*a]=U;tex[2*a+1]=V
     if(rel){
      // Same mapping as the viewer shader.
      let x,y;t.crossVectors(up,w);if(t.lengthSq()<.04)t.set(1,0,0);t.normalize()
      if(isBox){const face=i>>2,across=face<2?s.z:s.x,tile=s.y*k.aspect;x=v.clone().sub(c).dot(t)/(k.world?k.tile:tile)+.125;y=k.world?v.y/k.tile:V;if(k.relief==='vela'&&s.y>2*across){x=v.y/(across*k.aspect);y=U}}
      else if(lathe){x=U*(k.turns??6);y=V}
      else{x=v.dot(t)/k.tile;y=k.world?v.y/k.tile:V}
      rel[2*a]=x;rel[2*a+1]=y
     }
    }
    for(let i=0;i<idx.length;i+=3){const at=j*idx.length+i,z=j*n;tri[at]=z+idx[i];tri[at+1]=z+idx[i+(flip?2:1)];tri[at+2]=z+idx[i+(flip?1:2)]}
   }
   const id=groups.length;await store(id+'.pos',pos);await store(id+'.nor',nor);await store(id+'.uv',tex);if(rel)await store(id+'.rel',rel);const paint=o.material.vertexColors?g.attributes.color:null;if(paint){const col=new Float32Array(n*count*3);for(let a=0;a<n*count;a++)for(let e=0;e<3;e++)col[a*3+e]=paint.getComponent(a%n,e);await store(id+'.col',col)}await store(id+'.tri',tri)
   groups.push({id,mat:material(o.material),rel:!!rel,n,paint:!!paint})
  }
  for(const e of images.values())await window.save(e.id,e.data)
  return {groups,lamps,materials:[...mats.values()]}
 })
 fs.writeFileSync(out+'meta.json',JSON.stringify(meta));console.log('groups',meta.groups.length,'materials',meta.materials.length,'lamps',meta.lamps.length)
}finally{await b.close();fs.unlinkSync(new URL('trace.html',import.meta.url))}
