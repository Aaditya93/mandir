import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
try{
const p=await browser.newPage({viewport:{width:1180,height:760}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',msg=>{if(msg.type()==='error') errors.push(msg.text().slice(0,420))})
await p.goto(new URL('../Paras Vatika Courtyard.html',import.meta.url).href,{timeout:90000})
const count=await p.locator('#spots button').count()
console.log('Panorama count',count)
assert.equal(count,5)
for(let i=0;i<count;i++){
 await p.click('#spot'+i);await p.waitForTimeout(470)
 await p.screenshot({path:'/tmp/pvtrace/test'+i+'.jpg'})
 const label=await p.locator('#level').textContent()
 await p.click('#continue')
 assert.equal(await p.locator('#level').textContent(),i===4?'Mandir courtyard':label)
 assert.equal(await p.locator('body.tour').count(),0)
 await p.click('#tour')
}
await p.click('#spot0')
await p.mouse.move(500,330);await p.mouse.down();await p.mouse.move(608,370);await p.mouse.up()
await p.click('#continue')
await p.waitForTimeout(750)
await p.screenshot({path:'/tmp/pvtrace/live.jpg'})
await p.click('#tour')
await p.keyboard.press('ArrowRight')
await p.waitForTimeout(300)
await p.setViewportSize({width:390,height:844})
await p.screenshot({path:'/tmp/pvtrace/mobile.jpg'})
assert.deepEqual(errors,[])
}finally{await browser.close()}
