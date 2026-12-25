// Exercise click-to-walk, drag with glide, zoom, the map and touch pinch in Chrome.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
try{
 const p=await b.newPage({viewport:{width:1100,height:720}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
 await p.goto(new URL('../Paras Vatika Courtyard.html?debug',import.meta.url).href)
 const state=()=>p.evaluate(()=>window.viewState())
 p.setDefaultTimeout(9000);await p.click('#continue');await p.click('#ff');await p.waitForFunction(()=>window.viewState().ready);await p.waitForTimeout(600)
 let a=await state()
 // Click the floor ahead.
 await p.mouse.click(550,470);await p.waitForTimeout(4200)
 let c=await state();console.log('click to walk',Math.hypot(c.x-a.x,c.z-a.z).toFixed(2),'m')
 assert(Math.hypot(c.x-a.x,c.z-a.z)>1);assert(!c.path)
 // Drag, then let go while moving. The view should follow the pointer and glide briefly.
 await p.mouse.move(500,300);await p.mouse.down();for(let i=1;i<=12;i++){await p.mouse.move(500+i*14,300+i*2)}await p.mouse.up()
 let d=await state();await p.waitForTimeout(900);let e=await state()
 console.log('drag turn',((e.yaw-c.yaw)*57.3).toFixed(1),'deg');assert(e.yaw-c.yaw>.15);assert.equal(d.x,e.x)
 await p.mouse.wheel(0,-400);await p.waitForTimeout(700);let z=await state();console.log('zoom fov',e.fov.toFixed(1),'to',z.fov.toFixed(1));assert(z.fov<e.fov-8)
 await p.keyboard.down('w');await p.waitForTimeout(900);await p.keyboard.up('w');await p.waitForTimeout(500);z=await state();assert(Math.abs(z.fov-70)<14)
 // Route around the shrine from the gate to the second garden.
 await p.click('#walk');await p.waitForTimeout(300)
 const t=await p.evaluate(()=>{const t=performance.now(),r=window.viewRoute(102,-3);return {n:r?.length,ms:performance.now()-t}});console.log('route to garden',t);assert(t.n)
 const u=await p.evaluate(()=>{const t=performance.now(),r=window.viewRoute(12.4,0);return {n:r?.length,ms:performance.now()-t}});console.log('route to sanctum',u);assert(u.n)
 // Map jump.
 const box=await p.locator('#chart').boundingBox();await p.mouse.click(box.x+(102+26)/156*box.width,box.y+(-12+38)/72*box.height);await p.waitForTimeout(400)
 z=await state();console.log('map jump',z.x.toFixed(1),z.z.toFixed(1));assert(z.x>90);assert.equal(await p.locator('#level').textContent(),'Garden court')
 await p.waitForTimeout(1200);const f0=await state();await p.waitForTimeout(800);const f1=await state();assert.equal(f0.frames,f1.frames);console.log('idle frames 0')
 assert.deepEqual(errors,[]);console.log('Navigation passed')
}finally{await b.close()}
