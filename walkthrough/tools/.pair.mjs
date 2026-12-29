import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {VIEWS,goTo} from './views.mjs'
const files=process.argv.slice(2),b=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
try{
 const ps=[];for(const f of files){const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1.5});p.on('pageerror',e=>console.log('PAGE',e.message));await p.goto(pathToFileURL(f).href+'?debug');await p.waitForFunction(()=>window.viewState?.().ready,null,{polling:200,timeout:90000});await p.waitForTimeout(12000);ps.push(p)}
 const tot=files.map(()=>[0,0])
 for(const [name,v] of Object.entries(VIEWS)){
  const all=files.map(()=>[])
  for(const p of ps){await p.bringToFront();await p.evaluate(goTo,v);await p.waitForTimeout(700)}
  for(let k=0;k<8;k++)for(const i of k%2?[1,0]:[0,1]){await ps[i].bringToFront();all[i].push(...await ps[i].evaluate(()=>{const {renderer,camera,draw}=window.dbg,gl=renderer.getContext(),px=new Uint8Array(4),t=[];renderer.setPixelRatio(1.5);for(let i=0;i<9;i++){camera.rotation.y+=1e-4;camera.updateMatrixWorld();const s=performance.now();draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(i>2)t.push(performance.now()-s)}return t}))}
  const q=(a,f)=>a.sort((x,y)=>x-y)[Math.floor(a.length*f)];all.forEach((a,i)=>{tot[i][0]+=q(a,.5);tot[i][1]+=q(a,.1)})
  console.log(name.padEnd(10),all.map(a=>`median ${q(a,.5).toFixed(1).padStart(5)} low ${q(a,.1).toFixed(1).padStart(5)}`).join('  |  '))
 }
 console.log('sum',tot.map(t=>t.map(x=>x.toFixed(0)).join(' / ')).join('  |  '))
}finally{await b.close()}
