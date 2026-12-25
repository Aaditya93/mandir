// Frame pacing while walking, turning and zooming at Retina resolution, plus load time, heap and idle draws.
// Usage: node tests/fps.mjs [file.html]   (default: exports/Paras Vatika - preview.html). Run with nothing else on the GPU.
import {launch,openScene,resolveFile} from './helpers.mjs'
const b=await launch()
try{
 const t=Date.now()
 const {page:p,errors}=await openScene(b,resolveFile(process.argv[2]),{width:1440,height:900,dpr:2,onError:m=>console.error('PAGE',m)})
 console.log('load to ready ms',Date.now()-t)
 await p.waitForTimeout(3500)
 console.log('heap MB',await p.evaluate(()=>Math.round(performance.memory.usedJSHeapSize/1e6)))
 // Still view: the scene should draw nothing.
 const frames=()=>p.evaluate(()=>window.viewState().frames)
 const f0=await frames();await p.waitForTimeout(1000);const f1=await frames();console.log('idle frames drawn in 1 s',f1-f0)
 // Read a pixel after each drawn frame so queued GPU work counts toward the time.
 const run=(name)=>p.evaluate(async name=>{
  const gl=document.querySelector('canvas').getContext('webgl2'),px=new Uint8Array(4),d=[];let last=performance.now(),end=last+2500
  while(performance.now()<end){await new Promise(requestAnimationFrame);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const n=performance.now();d.push(n-last);last=n}
  d.sort((a,b)=>a-b);const c=document.querySelector('canvas'),v=window.viewState?.()
  return name+': median '+d[d.length>>1].toFixed(1)+' ms, p95 '+d[Math.floor(d.length*.95)].toFixed(1)+' ms, canvas '+c.width+'x'+c.height+(v?', triangles '+(v.tris/1e6).toFixed(2)+'M, calls '+v.calls+', quality '+v.quality.toFixed(2):'')
 },name)
 for(const [id,name] of [['ff','hall'],['gf','gallery'],['walk','gate']]){
  await p.click('#'+id);await p.waitForTimeout(700)
  await p.keyboard.down('w');await p.keyboard.down('q');console.log(await run(name));await p.keyboard.up('q');await p.keyboard.up('w')
 }
 console.log('errors',errors)
}finally{await b.close()}
