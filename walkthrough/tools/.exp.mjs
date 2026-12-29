import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {VIEWS,goTo} from './views.mjs'
const [file,only]=process.argv.slice(2),b=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
try{const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1.5});p.on('pageerror',e=>console.log('PAGE',e.message))
await p.goto(pathToFileURL(file).href+'?debug');await p.waitForFunction(()=>window.viewState?.().ready,null,{polling:200});await p.waitForTimeout(600)
console.log('view'.padEnd(11),['cpu','full','tiny','noshade','nobloom','noneither','noshadow'].map(x=>x.padStart(9)).join(''),'  Mtris calls')
for(const [name,v] of Object.entries(VIEWS)){if(only&&!only.split(',').includes(name))continue
await p.evaluate(goTo,v);await p.waitForTimeout(400)
const r=await p.evaluate(()=>{const {renderer,camera,draw}=window.dbg,gl=renderer.getContext(),px=new Uint8Array(4),med=t=>t.sort((a,b)=>a-b)[t.length>>1]
const run=(n=9)=>{const t=[],c=[];for(let i=0;i<n+2;i++){camera.rotation.y+=1e-4;camera.updateMatrixWorld();const s=performance.now();draw();const e=performance.now();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(i>1){t.push(performance.now()-s);c.push(e-s)}}return [med(t),med(c)]}
renderer.setPixelRatio(1.5);const [full,cpu]=run(),st=viewState(),o=[cpu,full];renderer.setPixelRatio(.15);o.push(run()[0]);renderer.setPixelRatio(1.5)
for(const g of [{shade:0},{shade:1,bloom:0},{shade:0,bloom:0}]){viewLook(g);o.push(run()[0])}viewLook({shade:1,bloom:1});o.push(NaN);return [o,st.tris/1e6,st.calls]})
console.log(name.padEnd(11),r[0].map(x=>x.toFixed(1).padStart(9)).join(''),r[1].toFixed(2).padStart(7),r[2])}}finally{await b.close()}
