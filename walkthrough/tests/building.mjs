// The buildings against the architect's plan: storey heights, every staircase from the ground to the roof and back, and a way into every room.
// Usage: node tests/building.mjs [file.html]   (default: exports/Paras Vatika - preview.html)
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {launch,openScene,resolveFile} from './helpers.mjs'
const plan=JSON.parse(fs.readFileSync(new URL('../src/carved/plan.json',import.meta.url)))
const b=await launch()
try{
 const {page:p,errors}=await openScene(b,resolveFile(process.argv[2]),{width:900,height:600})
 const r=await p.evaluate(plan=>{
  // A lamp marks every room. Lamps inside a stairwell are left out: the climb itself is tested below.
  const $=i=>document.getElementById(i),well=(x,z)=>plan.stairs.some(({head:h})=>x>h[0]&&x<h[2]&&z>h[1]&&z<h[3]),lamps=n=>plan.floors[n].lamps.map(l=>l.slice(0,2)).filter(q=>!well(...q)),here=()=>[$('level').textContent,+(viewState().y-1.65).toFixed(2)],out={stairs:[],rooms:{}}
  $('walk').click();const ground=[...lamps('w0'),...lamps('e0')]
  // Furniture may stand under a lamp, so a room counts when the floor on some side of its lamp can be reached.
  const left=l=>{const near=([x,z])=>[[x,z],[x+.9,z],[x-.9,z],[x,z+.9],[x,z-.9]],shut=new Set(viewReach(l.flatMap(near)).map(String));return l.filter(q=>near(q).every(p=>shut.has(String(p))))}
  out.rooms.ground=left(ground)
  // Points along a staircase: before the first riser, on the first flight, on the landing, on the second flight, on the floor above.
  const legs=plan.stairs.map(s=>{const P=(l,t)=>s.ax?[l,t]:[t,l],a=(s.a[0]+s.a[1])/2,d=(s.d[0]+s.d[1])/2;return [P(a,s.a[2]-s.s*.6),P(a,s.a[2]+s.s),P(a,s.end-s.s*.5),P(d,s.end-s.s*.5),P(d,s.d[2]+s.s),P(d,s.d[2]-s.s*.6)]})
  plan.stairs.forEach((s,i)=>{
   const floors=s.b==='w'?2:3,blocked=[],levels=[],go=(from,[x,z])=>{if(from&&!viewRoute(x,z))blocked.push([from,[x,z]]);viewAt(x,z);return [x,z]}
   $('walk').click();let at=null;for(let k=0;k<floors;k++){for(const q of legs[i])at=go(at,q);levels.push(here())}
   for(let k=0;k<floors;k++)for(const q of legs[i].slice().reverse())at=go(at,q)
   levels.push(here())
   // The rooms of each upper floor, from this staircase.
   $('walk').click();at=null;for(let k=1;k<floors;k++){for(const q of legs[i])at=go(at,q);(out.rooms[s.b+k]??=[]).push(left(lamps(s.b+k)))}
   out.stairs.push({b:s.b,blocked,levels})})
  return out},plan)
 const near=(a,b)=>Math.abs(a-b)<=.02
 r.stairs.forEach((s,i)=>{
  assert.deepEqual(s.blocked,[],`staircase ${i}: blocked`)
  const want=s.b==='w'?[4.05,7.65,.45]:[4.05,7.65,11.25,.45]
  assert(s.levels.every(([,y],k)=>near(y,want[k])),`staircase ${i}: ${JSON.stringify(s.levels)}, expected ${want}`)
  console.log('staircase',i,s.levels.map(([n,y])=>n+' '+y).join(' > '))})
 // A room counts as reached when one of the building's staircases leads to it.
 for(const k in r.rooms){const left=k==='ground'?r.rooms.ground:r.rooms[k].reduce((a,b)=>a.filter(q=>b.some(w=>w+''===q+'')));assert.deepEqual(left,[],`${k}: rooms with no way in, by lamp position`)}
 assert.deepEqual(errors,[],'page or console errors')
 console.log('Building passed')
}finally{await b.close()}
