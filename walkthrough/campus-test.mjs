import {chromium} from 'playwright-core'
const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
try{
const p=await b.newPage({viewport:{width:1100,height:740}})
p.on('pageerror',e=>{console.error(e.message);process.exitCode=1});p.on('console',m=>console.log(m.text().slice(0,160)))
await p.goto(new URL('../Paras Vatika Courtyard.html',import.meta.url).href)
if(await p.locator('body.tour').count()) await p.click('#continue')
for(const id of ['orbit','walk','ff','gf','garden','campus','plan']){
 await p.click('#'+id,{timeout:25000})
 await p.waitForTimeout(400)
 await p.screenshot({path:'/tmp/pvc'+id+'.jpg'})
}
}finally{await b.close()}
import fs from 'node:fs'
import assert from 'node:assert/strict'
const t=fs.readFileSync('temple.js','utf8'),c=fs.readFileSync('campus.js','utf8')
const camera={position:{x:30,z:21.4}}
const {free,height}=Function('camera',`
const gallery=false,deck=3.4,obstacles=[],temple=(()=>{
 const W=45.72,C=9.144,solid=[]
 ${t.slice(t.indexOf('function obstacle'),t.indexOf('function free'))}
 ${t.match(/const X=.*\nfor\(const x of X.*\n/)[0].replace('for(const x of X)','function pillar(x,z){obstacle(x,z,.85,.85)};for(const x of X)')}
 function wall(x,z,w,d){obstacle(x,z,w,d)}
 ${t.slice(t.indexOf('wall(40.5'),t.indexOf('block(33.5,4.97')).replaceAll('block(','noop(').replaceAll('orb(','noop(')}
 function noop(){};var cream,rose,dark,wood,gold,clay
 obstacle(38.6,0,2.1,3.7)
 return {solid,height}
})()
${c.match(/function beam.*/)[0]}
${c.slice(c.indexOf('function height('),c.indexOf('function locationLabel'))}
return {free,height}
`)(camera)
function go(x,z){
 const a=camera.position.x,b=camera.position.z,n=Math.ceil(Math.hypot(x-a,z-b)/.07)
 for(let i=1;i<=n;i++){
 const u=a+(x-a)*i/n,v=b+(z-b)*i/n
 assert(free(u,v),'Blocked at '+u+', '+v)
 camera.position={x:u,z:v}
 }
}
go(30,0);go(12.4,0);go(15.71,0);go(15.71,2.85);go(8.92,2.85);go(8.92,-2.85);go(15.71,-2.85);go(15.71,0);go(30,0);go(30,16.3);go(102,16.3);go(102,-12)
console.log('Stairs, hall, sanctum circuit and second garden passed')
