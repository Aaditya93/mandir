// Click-to-walk, drag with glide, zoom, the W key, routes, the minimap and idle rendering in Chrome. Exits 1 on any failure.
// Usage: node tests/navigation.mjs [file.html]   (default: exports/Paras Vatika - preview.html)
import assert from 'node:assert/strict'
import {launch,openScene,resolveFile} from './helpers.mjs'
const b=await launch()
try{
 // The preview opens in orbit. Page and console errors are collected by openScene.
 const {page:p,errors}=await openScene(b,resolveFile(process.argv[2]),{width:1100,height:720})
 const state=()=>p.evaluate(()=>window.viewState())
 // Walk starts at the garden approach, by the gate.
 await p.click('#walk');await p.waitForTimeout(600)
 let a=await state()
 // Click the floor ahead, in front of the rock that carries the ship.
 await p.mouse.click(550,560);await p.waitForTimeout(4200)
 let c=await state();console.log('click to walk',Math.hypot(c.x-a.x,c.z-a.z).toFixed(2),'m')
 assert(Math.hypot(c.x-a.x,c.z-a.z)>1);assert(!c.path)
 // Drag, then let go while moving. The view should follow the pointer and glide briefly.
 await p.mouse.move(500,300);await p.mouse.down();for(let i=1;i<=12;i++){await p.mouse.move(500+i*14,300+i*2)}await p.mouse.up()
 let d=await state();await p.waitForTimeout(900);let e=await state()
 console.log('drag turn',((e.yaw-c.yaw)*57.3).toFixed(1),'deg');assert(e.yaw-c.yaw>.15);assert.equal(d.x,e.x)
 await p.mouse.wheel(0,-400);await p.waitForTimeout(700);let z=await state();console.log('zoom fov',e.fov.toFixed(1),'to',z.fov.toFixed(1));assert(z.fov<e.fov-8)
 // W walks forward and returns a zoomed lens to its normal field of view.
 await p.keyboard.down('w');await p.waitForTimeout(900);await p.keyboard.up('w');await p.waitForTimeout(500);let w=await state()
 console.log('W walked',Math.hypot(w.x-z.x,w.z-z.z).toFixed(2),'m');assert(Math.hypot(w.x-z.x,w.z-z.z)>.5);assert(Math.abs(w.fov-70)<14)
 // Routes on the ground from the gate (21.08, 21): to the garden court (103.98, -2), and around the shrine to the rear (22, -11.5).
 await p.click('#walk');await p.waitForTimeout(300);await p.evaluate(()=>window.viewAt(21.08,21));await p.waitForTimeout(300)
 const t=await p.evaluate(()=>{const t=performance.now(),r=window.viewRoute(103.98,-2);return {n:r?.length,ms:performance.now()-t}});console.log('route to garden',t);assert(t.n)
 const u=await p.evaluate(()=>{const t=performance.now(),r=window.viewRoute(22,-11.5);return {n:r?.length,ms:performance.now()-t}});console.log('route around shrine',u);assert(u.n)
 // On the deck, from the foredeck (34.78, -3) to the mandapa (18.48, 0). A single route from the ground is not expected: the ship stair is climbed leg by leg (routes.mjs).
 await p.click('#walk');await p.waitForTimeout(300);await p.evaluate(()=>window.viewAt(34.78,-3));await p.waitForTimeout(300)
 const v=await p.evaluate(()=>{const t=performance.now(),r=window.viewRoute(18.48,0);return {n:r?.length,ms:performance.now()-t}});console.log('route on deck to mandapa',v);assert(v.n)
 // Minimap jump: click the garden court on the map. The map spans x -26..130 and z -38..34.
 const box=await p.locator('#chart').boundingBox();await p.mouse.click(box.x+(102+26)/156*box.width,box.y+(-2+38)/72*box.height);await p.waitForTimeout(400)
 z=await state();console.log('map jump',z.x.toFixed(1),z.z.toFixed(1));assert(z.x>90);assert.equal(await p.locator('#level').textContent(),'Garden court')
 // Nothing is drawn while the view is still.
 await p.waitForTimeout(1200);const f0=await state();await p.waitForTimeout(800);const f1=await state();console.log('frames drawn while idle',f1.frames-f0.frames);assert.equal(f0.frames,f1.frames)
 assert.deepEqual(errors,[],'page or console errors');console.log('Navigation passed')
}finally{await b.close()}
