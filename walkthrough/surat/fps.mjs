// Measure real frame pacing while walking, turning and zooming at Retina resolution. Pass a file to compare builds.
import {chromium} from 'playwright-core'
const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
try{
 const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2})
 p.on('pageerror',e=>console.error(e.message))
 await p.goto(process.argv[2]??new URL('../../Surat Mandir.html?debug',import.meta.url).href)
 p.setDefaultTimeout(9000);let t=Date.now();await p.waitForFunction(()=>window.viewState?.().ready,null,{polling:100});console.log('scene build ms',Date.now()-t)
 await p.waitForTimeout(3500)
 // Read a pixel after each drawn frame so queued GPU work counts toward the time.
 const run=(name)=>p.evaluate(async name=>{
  const gl=document.querySelector('canvas').getContext('webgl2'),px=new Uint8Array(4),d=[];let last=performance.now(),end=last+2500
  while(performance.now()<end){await new Promise(requestAnimationFrame);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const n=performance.now();d.push(n-last);last=n}
  d.sort((a,b)=>a-b);const c=document.querySelector('canvas'),v=window.viewState?.()
  return name+': median '+d[d.length>>1].toFixed(1)+' ms, p95 '+d[Math.floor(d.length*.95)].toFixed(1)+' ms, canvas '+c.width+'x'+c.height+(v?', triangles '+(v.tris/1e6).toFixed(2)+'M, calls '+v.calls+', quality '+v.quality.toFixed(2):'')
 },name)
 for(const [id,name] of [['hall','hall'],['jagatiView','terrace'],['kund','kund'],['approach','approach']]){
  await p.click('#'+id);await p.waitForTimeout(700)
  await p.keyboard.down('w');await p.keyboard.down('q');console.log(await run(name));await p.keyboard.up('q');await p.keyboard.up('w')
 }
}finally{await b.close()}
