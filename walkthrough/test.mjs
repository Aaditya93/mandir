import {chromium} from 'playwright-core'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1100,height:740}})
p.on('pageerror',e=>console.error(e.message));p.on('console',m=>console.log(m.text().slice(0,160)))
await p.goto(new URL('../Paras Vatika.html',import.meta.url).href)
for(const id of ['orbit','walk','ff','plan']){
 await p.click('#'+id,{timeout:5000})
 await p.waitForTimeout(400)
 await p.screenshot({path:'/tmp/pv'+id+'.jpg'})
}
}finally{await b.close()}
import fs from 'node:fs'
import assert from 'node:assert/strict'
const floors=JSON.parse(fs.readFileSync('walls.json','utf8'))
const free=Function('floors','return '+fs.readFileSync('main.js','utf8').match(/function free.*$/m)[0])(floors)
for(let z=25;z>=0;z-=.05)assert(free(22,z))
assert(!free(22,-.7))
assert(!free(45.6,8))
assert(free(45.4,8))
console.log('Approach and two wall collisions passed')
