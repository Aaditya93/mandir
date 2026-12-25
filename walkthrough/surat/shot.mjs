// Render named views to previews/. Usage: node shot.mjs file.html prefix view=x,z,yaw,pitch ...
import {chromium} from 'playwright-core'
import path from 'node:path'
const [file,prefix,...views]=process.argv.slice(2)
const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
try{
 const p=await b.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1.5});p.setDefaultTimeout(30000)
 p.on('pageerror',e=>{console.error('PAGE',e.message,e.stack?.slice(0,400));process.exit(1)});p.on('console',m=>{if(['error','warning'].includes(m.type()))console.error(m.text().slice(0,900))})
 await p.goto('file://'+path.resolve(file)+'?debug');await p.waitForFunction(()=>window.viewState?.().ready,null,{timeout:25000,polling:200});await p.waitForTimeout(1500)
 for(const v of views){
  const [name,at]=v.split('=');await p.click('#'+(at?'walk':name)).catch(e=>console.log(e.message.slice(0,200)))
  if(at)await p.evaluate(a=>window.viewAt(...a),at.split(',').map(Number))
  await p.waitForTimeout(900);await p.screenshot({path:`${prefix}-${name}.jpg`,type:'jpeg',quality:86});const s=await p.evaluate(()=>window.viewState?.());console.log(name,s&&JSON.stringify({x:s.x,y:s.y,z:s.z,tris:s.tris,calls:s.calls}))
 }
}finally{await b.close()}
