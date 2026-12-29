// The 12 key views of the project, always from the same cameras, so pictures from two builds can be laid side by side.
// Usage: node tools/views.mjs file.html outPrefix [name,name]     Writes outPrefix-name.jpg. Chrome must be installed; run after building.
// SIZE=1600x1000 and DPR=1 set the picture. A view is [button, x, z, yaw, pitch, eye height, fov], or a room of the Rooms list.
// Lists after the button are places taken in turn: the lower mandir counts as entered only after a walk down the ship's stair.
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
const to=(x,z,u,w)=>Math.atan2(x-u,z-w)
export const VIEWS={
 entrance:['walk',21.08,27.2,0,.17,1.65,66],
 forecourt:['walk',34.2,14.6,to(34.2,14.6,30.2,6),.12,1.65,64],
 lake:['walk',46.75,12.1,Math.atan2(9.55,12.1),.13,1.65,70],
 deck:['walk',38.4,-2.9,to(38.4,-2.9,28,.4),.13,1.65,66],
 hall:['ff'],
 lower:['walk',[34.78,-3],[34.38,0],[39.38,0],[40.38,0],[39.6,2],[36.1,4.35],[31.4,5.9],[25.6,5.9],[19.68,5.9],[21,1,to(21,1,7,0),.02,1.65,68]],
 terrace:['roof',-7.2,1.6,to(-7.2,1.6,-20.2,-9.6),.08,1.65,66],
 garden:['garden'],
 gallery:['gf'],
 dining:'bhojnalay',
 clinic:'waiting',
 aerial:['orbit']
}
// Runs in the page.
export const goTo=v=>{if(typeof v==='string'){viewRoom(v);return}const [id,...a]=v;document.getElementById(id).click();if(Array.isArray(a[0]))for(const q of a)viewAt(...q);else if(a.length)viewAt(...a)}
if(process.argv[1]?.endsWith('views.mjs')){
 const [file,out,only]=process.argv.slice(2),[width,height]=(process.env.SIZE??'1600x1000').split('x').map(Number)
 const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
 try{
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:Number(process.env.DPR??1)});p.setDefaultTimeout(60000)
  let seen=0;p.on('pageerror',e=>{if(seen++<4)console.log('PAGE',e.message,e.stack?.slice(0,300))});p.on('console',m=>{if(m.type()==='error'&&seen++<4)console.log(m.text().slice(0,900))})
  await p.goto(pathToFileURL(path.resolve(file)).href+'?debug')
  if(await p.locator('body.tour').count())await p.click('#continue')
  await p.waitForFunction(()=>window.viewState?.().ready,null,{polling:200});await p.waitForTimeout(800)
  await p.addStyleTag({content:'#fade{display:none!important}header,footer,aside,#hint,#minimap,#pad{display:none!important}'})
  for(const [name,v] of Object.entries(VIEWS)){
   if(only&&!only.split(',').includes(name))continue
   await p.evaluate(goTo,v)
   await p.waitForTimeout(900);await p.screenshot({path:`${out}-${name}.jpg`,type:'jpeg',quality:90})
   const s=await p.evaluate(()=>viewState());console.log(name.padEnd(10),(s.tris/1e6).toFixed(2)+'M tri',s.calls+' calls')
  }
 }finally{await b.close()}
}
