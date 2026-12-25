// Screenshots of a built file, one JPEG per view as outPrefix-name.jpg. Chrome must be installed; run after building.
// Usage: node tools/shot.mjs file.html outPrefix orbit name=x,z,yaw,pitch,up,fov ...
// A view is a button id (orbit, walk, gf, ff, garden, roof, plan, campus) or name=x,z,yaw,pitch,up,fov for a walk view.
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const [file,out,...views]=process.argv.slice(2),b=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
try{
 const p=await b.newPage({viewport:{width:1280,height:800},deviceScaleFactor:Number(process.env.DPR??1)});p.setDefaultTimeout(40000)
 let seen=0;p.on('pageerror',e=>{if(seen++<3)console.log('PAGE',e.message,e.stack?.slice(0,300))});p.on('console',m=>{if(m.type()==='error'&&seen++<4)console.log(m.text().slice(0,900))})
 await p.goto(pathToFileURL(file).href+'?debug')
 if(await p.locator('body.tour').count())await p.click('#continue')
 await p.waitForFunction(()=>window.viewState?.().ready,null,{polling:200});await p.waitForTimeout(800)
 if(process.env.CLEAN!=='0')await p.addStyleTag({content:'header,footer,aside,#hint,#minimap,#pad{display:none!important}'})
 for(const v of views){
  const [n,a]=v.split('=')
  if(a)await p.evaluate(a=>{document.getElementById('walk').click();window.viewAt(...a)},a.split(',').map(Number));else await p.evaluate(n=>document.getElementById(n).click(),n)
  await p.waitForTimeout(450);await p.screenshot({path:`${out}-${n}.jpg`,type:'jpeg',quality:85})
 }
 console.log(JSON.stringify(await p.evaluate(()=>{const s=window.viewState();return {tris:s.tris,calls:s.calls}})))
}finally{await b.close()}
