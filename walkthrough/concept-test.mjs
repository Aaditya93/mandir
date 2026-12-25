import {chromium} from 'playwright-core'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1100,height:740}})
p.on('pageerror',e=>console.error(e.message));p.on('console',m=>console.log(m.text().slice(0,160)))
await p.goto(new URL('../Mandir Concept.html',import.meta.url).href)
for(const id of ['orbit','walk','ff','plan']){
 await p.click('#'+id,{timeout:5000})
 await p.waitForTimeout(400)
 await p.screenshot({path:'/tmp/mc'+id+'.jpg'})
}
}finally{await b.close()}
import assert from 'node:assert/strict'
import fs from 'node:fs'
const code=fs.readFileSync('temple.js','utf8')
const camera={position:{x:-2,z:9.144}}
const {free,height}=Function('camera',`
const W=45.72,C=9.144,site=false,solid=[],Z=[-6,-2,2,6],X=[5,9,13,17,21,25,29,33,37,41,44]
${code.slice(code.indexOf('function obstacle'),code.indexOf('for(let i=0;i<6;i++'))}
function pillar(x,z){obstacle(x,z,.85,.85)}
${code.match(/for\(const x of X\)for.*/)[0]}
function wall(x,z,w,d){obstacle(x,z,w,d)}
wall(40.5,0,.4,7.4)
for(const s of [-1,1]){
wall(37,s*3.5,7,.4);wall(33.5,s*2.38,.4,2.24)
pillar(32.96,s*1.59);obstacle(34.56,s*1.23,2.11,.13)
}
obstacle(38.6,0,2.1,3.7)
return {free,height}
`)(camera)
function go(x,z){
 const a=camera.position.x,b=camera.position.z
 const n=Math.ceil(Math.hypot(x-a,z-b)/.08)
 for(let i=1;i<=n;i++){
 const u=a+(x-a)*i/n,v=b+(z-b)*i/n
 assert(free(u,v),'Blocked at '+u+', '+v)
 camera.position={x:u,z:v}
 }
}
go(37,9.144);assert(!free(37.5,9.144))
go(31,9.144);go(31,14);go(42.5,14);go(42.5,4.3);go(31,4.3);go(31,9.144)
assert(!free(29,11.144))
go(21,9.144);go(21,20);go(21,0);assert.equal(height(21,0),.15)
console.log('Both approaches, central aisle, sanctum circuit and collision checks passed')
