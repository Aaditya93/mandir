// What one frame costs in each of the 12 key views, at a fixed picture size. fps.mjs lowers the picture size when frames are slow, so it can hide a costly effect; this cannot.
// Needs a profiled build: OUT_HTML=/tmp/profile.html node build.mjs --profile. Run with nothing else on the GPU.
// Usage: node tools/cost.mjs profile.html [name,name]     Prints the median and the slowest of 15 draws per view, in milliseconds.
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import {VIEWS,goTo} from './views.mjs'
const [file,only]=process.argv.slice(2),b=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
try{
 const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1.5});p.setDefaultTimeout(60000);p.on('pageerror',e=>console.log('PAGE',e.message))
 await p.goto(pathToFileURL(path.resolve(file)).href+'?debug');await p.waitForFunction(()=>window.viewState?.().ready,null,{polling:200});await p.waitForTimeout(800)
 const all=[]
 for(const [name,v] of Object.entries(VIEWS)){
  if(only&&!only.split(',').includes(name))continue
  await p.evaluate(goTo,v);await p.waitForTimeout(700)
  const r=await p.evaluate(()=>{
   const {renderer,camera,draw}=window.dbg,gl=renderer.getContext(),px=new Uint8Array(4),t=[];renderer.setPixelRatio(1.5)
   for(let i=0;i<18;i++){camera.rotation.y+=1e-4;camera.updateMatrixWorld();const s=performance.now();draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(i>2)t.push(performance.now()-s)}
   t.sort((a,b)=>a-b);return [t[7],t[14]]})
  all.push(r[0]);console.log(name.padEnd(10),r[0].toFixed(1).padStart(6),'ms median',r[1].toFixed(1).padStart(6),'ms slowest')
 }
 console.log('sum of medians',all.reduce((a,b)=>a+b,0).toFixed(1),'ms')
}finally{await b.close()}
