// Views, routes, collisions, controls and idle cost of the Surat walkthrough, in Chrome.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
try{
 const p=await b.newPage({viewport:{width:1100,height:720}}),errors=[];p.setDefaultTimeout(15000)
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
 await p.goto(new URL('../../Surat Mandir.html?debug',import.meta.url).href);await p.waitForFunction(()=>window.viewState?.().ready,null,{polling:200})
 const state=()=>p.evaluate(()=>window.viewState()),at=(...a)=>p.evaluate(a=>window.viewAt(...a),a)
 const label=()=>p.locator('#level').textContent()
 for(const [id,name] of [['orbit','Temple complex'],['plan','Roofless plan'],['kund','Kund'],['jagatiView','Jagati'],['hall','Sabhamandapa'],['sanctum','Gudhamandapa'],['approach','Sacred precinct']]){await p.click('#'+id);await p.waitForTimeout(250);assert.equal(await label(),name)}
 const go=async(x,z)=>p.evaluate(([x,z])=>{const t=performance.now(),r=window.viewRoute(x,z);return {points:r?.length??0,ms:Math.round(performance.now()-t)}},[x,z])
 for(const [name,x,z] of [['west ramp foot',-27.2,16],['sanctum threshold',0,-29],['behind the temple',0,-46],['kund step',-8.4,43],['garden chhatri side',36,42]]){const r=await go(x,z);console.log('route to',name,r);assert(r.points,name)}
 for(const [name,x,z] of [['water',0,43.5],['inside the sanctum',0,-33],['inside a wall',8,-26]]){const r=await go(x,z);assert.equal(r.points,0,name+' should be unreachable')}
 // The step-free path: ramp foot to the closed hall without using a stair.
 await at(-27.2,16);const step=await p.evaluate(()=>{const r=[{x:-27.2,z:16},{x:-27.2,z:-15.2},{x:-20,z:-15.2},{x:-20,z:9},{x:-12.9,z:9},{x:-12.9,z:-15.5},{x:-10.9,z:-15.5}];let m=0,ok=true;for(let i=1;i<r.length;i++){const a=r[i-1],c=r[i],n=Math.ceil(Math.hypot(c.x-a.x,c.z-a.z)/.05);let q=a;for(let k=1;k<=n;k++){const s={x:a.x+(c.x-a.x)*k/n,z:a.z+(c.z-a.z)*k/n};m=Math.max(m,Math.abs(viewHeight(s.x,s.z)-viewHeight(q.x,q.z)));if(!viewFree(s.x,s.z,q.x,q.z)&&ok){ok=false;console.log('blocked',JSON.stringify(s))}q=s}}return {ok,m}})
 console.log('step-free path',step);assert(step.ok&&step.m<.02)
 // Walk straight from the torana to the sanctum threshold on foot.
 await at(0,30);await p.keyboard.down('Shift');await p.keyboard.down('w');await p.waitForTimeout(16000);await p.keyboard.up('w');await p.keyboard.up('Shift')
 let s=await state();console.log('walked to',s.x.toFixed(1),s.y.toFixed(2),s.z.toFixed(1),await label());assert(s.z<-27&&s.z>-32&&Math.abs(s.y-5.85)<.05)
 // Pushing against edges never leaves the terrace or enters the water.
 for(const [x,z,yaw,test] of [[23,0,-Math.PI/2,q=>q.x<26&&q.y>4],[0,56,0,q=>q.y>.2&&q.z>46],[0,-46,0,q=>q.y>4]]){await at(x,z,yaw);await p.keyboard.down('w');await p.waitForTimeout(2600);await p.keyboard.up('w');s=await state();assert(test(s),JSON.stringify(s))}
 await p.click('#hall');await p.waitForTimeout(400);let a=await state();await p.mouse.click(550,500);await p.waitForTimeout(4200);let c=await state();console.log('click to walk',Math.hypot(c.x-a.x,c.z-a.z).toFixed(1),'m');assert(Math.hypot(c.x-a.x,c.z-a.z)>1)
 await p.mouse.move(500,300);await p.mouse.down();for(let i=1;i<=12;i++)await p.mouse.move(500+i*14,300);await p.mouse.up();await p.waitForTimeout(900);let d=await state();assert(d.yaw-c.yaw>.15)
 await p.mouse.wheel(0,-400);await p.waitForTimeout(700);assert((await state()).fov<d.fov-8)
 const box=await p.locator('#chart').boundingBox();await p.mouse.click(box.x+(20+60)/120*box.width,box.y+(-30+68)/148*box.height);await p.waitForTimeout(500);assert.equal(await label(),'Jagati')
 await p.waitForTimeout(1300);const f0=(await state()).frames;await p.waitForTimeout(700);assert.equal((await state()).frames,f0);console.log('idle frames 0')
 assert.deepEqual(errors,[]);console.log('Surat passed')
}finally{await b.close()}
