import {chromium} from 'playwright-core'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:400,height:300}})
p.on('pageerror',e=>console.error(e.message))
await p.goto(new URL('trace.html',import.meta.url).href,{timeout:90000})
let data=await p.evaluate(async()=>{
 const {scene,T,texCache}=window.model
 await Promise.all(Object.values(texCache).map(t=>t.image?.decode?.()))
 const groups=[],maps={},lights=[]
 scene.updateMatrixWorld(true)
 function map(t){
 if(!t)return null
 for(let [name,obj] of Object.entries(texCache))if(t===obj)return name.split(':')[0]+'.jpg'
 if(t.image?.toDataURL){const id='map'+t.id+'.png';maps[id]=t.image.toDataURL().split(',')[1];return id}
 }
 scene.traverse(o=>{
 if(o.isPointLight)lights.push(o.getWorldPosition(new T.Vector3()).toArray())
 if(!o.isMesh||o.material.transparent)return
 const g=o.geometry,m=o.material,world=new T.Matrix4(),items=[]
 for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
 if(o.isInstancedMesh)o.getMatrixAt(i,world)
 world.premultiply(o.matrixWorld)
 items.push(world.toArray())
 }
 groups.push({pos:[...g.attributes.position.array],uv:[...g.attributes.uv.array],idx:g.index?[...g.index.array]:null,items,id:m.id,tex:map(m.map),alpha:map(m.alphaMap),cut:m.alphaTest,repeat:m.map?.repeat.toArray(),color:m.color.toArray(),rough:m.roughness,metal:m.metalness,emit:m.isMeshBasicMaterial,kind:g.type})
 })
 return {groups,maps,lights}
})
for(const [name,buf] of Object.entries(data.maps))fs.writeFileSync('/tmp/pvtrace/'+name,Buffer.from(buf,'base64'))
delete data.maps;fs.writeFileSync('/tmp/pvtrace/data.json',JSON.stringify(data))
console.log(data.groups.length,data.groups.reduce((s,g)=>s+g.items.length,0))
}finally{await b.close();fs.unlinkSync('trace.html')}
