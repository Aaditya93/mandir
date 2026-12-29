// Finds the rooms that look dim and prints DIM for src/carved/steady.js: the exposure that brings the walls of each to one brightness.
// Run it after a bake that changed the lamps. It starts from the values in the file it measures, so a second run only refines them.
// Usage: node tools/rooms-light.mjs file.html      Chrome must be installed.
import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
const file=process.argv[2];if(!file)throw Error('usage: node tools/rooms-light.mjs file.html')
const text=fs.readFileSync(new URL('../src/carved/steady.js',import.meta.url),'utf8'),base=+text.match(/INDOORS=\{room:([\d.]+)/)[1],now=JSON.parse(text.match(/DIM=(\{[^}]*\})/)[1])
const names=JSON.parse(fs.readFileSync(new URL('../src/carved/rooms/names.json',import.meta.url))),WALL=.36
const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
try{
 const p=await b.newPage({viewport:{width:960,height:600}});await p.goto(pathToFileURL(path.resolve(file)).href+'?debug');await p.waitForFunction(()=>window.viewState?.().ready,null,{polling:200})
 const rooms=await p.evaluate(()=>viewModel().rooms.filter(r=>r.group&&!r.plain).map(r=>({id:r.id,b:r.b,f:r.f,rect:r.rect}))),seen=new Map()
 for(const r of rooms){
  await p.evaluate(id=>viewRoom(id),r.id);await p.waitForTimeout(500)
  const png=(await p.screenshot()).toString('base64')
  // Walls and ceilings are the pale surfaces. The middle of their brightness, in light, says how the room reads.
  const y=await p.evaluate(async png=>{
   const i=await createImageBitmap(await (await fetch('data:image/png;base64,'+png)).blob()),c=new OffscreenCanvas(i.width,i.height).getContext('2d');c.drawImage(i,0,0);const d=c.getImageData(180,60,600,330).data,l=[]
   for(let k=0;k<d.length;k+=16){const m=Math.max(d[k],d[k+1],d[k+2]),n=Math.min(d[k],d[k+1],d[k+2]);if(m>50&&m-n<.22*m){const f=v=>((v/255+.055)/1.055)**2.4;l.push(.2126*f(d[k])+.7152*f(d[k+1])+.0722*f(d[k+2]))}}
   l.sort((a,b)=>a-b);return l.length>300?l[l.length>>1]:0},png)
  const [x0,z0,x1,z1]=r.rect,x=(x0+x1)/2,z=(z0+z1)/2,name=names.find(q=>q[0]===r.b&&q[1]===r.f&&x>q[2]&&x<q[4]&&z>q[3]&&z<q[5])?.[6]??r.id;if(!y)continue
  const e=Math.min(1.6,Math.max(base,(now[name]??base)*(WALL/y)**.75));console.log(r.id.padEnd(18),name.padEnd(28),'light',y.toFixed(3),'exposure',e.toFixed(2))
  seen.set(name,[...(seen.get(name)??[]),e])
 }
 const out={};for(const [k,v] of [...seen].sort((a,b)=>a[0]<b[0]?-1:1)){const e=Math.round(v.reduce((a,b)=>a+b)/v.length*20)/20;if(e>base+.04)out[k]=e}
 console.log('DIM='+JSON.stringify(out))
}finally{await b.close()}
