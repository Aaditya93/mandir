import {chromium} from 'playwright-core'
const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
try{
const p=await b.newPage({viewport:{width:1024,height:680}})
p.on('pageerror',e=>console.error(e.message))
await p.addInitScript(()=>{
 const proto=WebGL2RenderingContext.prototype
 let counts=window.counts={frames:0,tris:0,calls:0}
 for(const name of ['drawElements','drawElementsInstanced','drawArrays','drawArraysInstanced']){
 const old=proto[name];proto[name]=function(...a){counts.calls++;counts.tris+=a[name.startsWith('drawElements')?1:2]*(name.endsWith('Instanced')?a.at(-1):1)/3;return old.apply(this,a)}
 }
 const raf=requestAnimationFrame
 window.requestAnimationFrame=cb=>raf(t=>{counts.frames++;cb(t)})
})
const start=Date.now()
p.setDefaultTimeout(15000);await p.goto(new URL('../Paras Vatika Courtyard.html',import.meta.url).href)
console.log('load ms',Date.now()-start)
await p.waitForTimeout(900)
const sample=async()=>console.log(await p.evaluate(()=>{const c={...counts,heap:Math.round(performance.memory.usedJSHeapSize/1e6)};counts.frames=counts.tris=counts.calls=0;return c}))
console.log('Startup');await sample()
await p.waitForTimeout(1000);console.log('Idle');await sample()
console.log('First live view')
await p.click('#continue');await p.waitForTimeout(1800);await sample()
console.log('Walk for 2 seconds');await p.keyboard.down('w');await p.waitForTimeout(2000);await p.keyboard.up('w');await sample()
await p.waitForTimeout(600);await sample()
console.log('Idle after walking');await p.waitForTimeout(1000);await sample()
}finally{await b.close()}
