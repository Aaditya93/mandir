// Screenshots of furnished rooms, and a check that people can move about in them. Chrome must be installed; run after building.
// Usage: node tools/room.mjs file.html outPrefix id[=x,z,lookX,lookZ[,up[,fov]]] ...    ('all' for every room)
// Without numbers the camera stands where the Rooms list puts a visitor. Prints how much of the floor near the entrance can be walked.
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
const [file,out,...views]=process.argv.slice(2),b=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
try{
 const p=await b.newPage({viewport:{width:1280,height:800}});p.setDefaultTimeout(40000)
 p.on('pageerror',e=>console.log('PAGE',e.message,e.stack?.slice(0,400)));let seen=0;p.on('console',m=>{if(m.type()==='error'&&seen++<4)console.log(m.text().slice(0,900))})
 await p.goto(pathToFileURL(path.resolve(file)).href+'?debug');await p.waitForFunction(()=>window.viewState?.().ready,null,{polling:200});await p.waitForTimeout(600)
 await p.addStyleTag({content:'#fade{display:none!important}header,footer,aside,#hint,#minimap,#pad{display:none!important}'})
 const ids=views[0]==='all'?await p.evaluate(()=>viewRooms().map(o=>o.id)):views;let n=0
 for(const v of ids){
  const [id,a]=v.split('='),info=await p.evaluate(([id,a])=>{viewRoom(id);const o=viewRooms().find(o=>o.id===id);const s=viewState()
   const [x0,z0,x1,z1]=o.rect,pts=[];for(let x=x0+.3;x<x1-.2;x+=.4)for(let z=z0+.3;z<z1-.2;z+=.4)pts.push([x,z])
   const shut=viewReach(pts,[x0-1,z0-1,x1+1,z1+1]).length,stuck=!viewFree(s.x,s.z)
   if(a){const [x,z,u,w,up=1.65,f=70]=a;viewAt(x,z,Math.atan2(x-u,z-w),-.12,up,f,o.f)}
   return {id,level:document.getElementById('level').textContent,free:Math.round(100-100*shut/pts.length)+'%',stuck}},[id,a?.split(',').map(Number)])
  await p.waitForTimeout(350);await p.screenshot({path:`${out}-${id}${a?'-'+ ++n:''}.jpg`,type:'jpeg',quality:86})
  const s=await p.evaluate(()=>viewState());console.log(JSON.stringify({...info,tris:s.tris,calls:s.calls}))
 }
}finally{await b.close()}
