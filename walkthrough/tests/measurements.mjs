// The measurements a visitor sees: the kinds and units in the 3D view and on the plans, the cut-open floors, and that both views show the same sizes.
// That the sizes match the model is checked by tools/measure.mjs --check. Exits 1 on any failure.
// Usage: node tests/measurements.mjs [file.html]   (default: exports/Paras Vatika - preview.html)
import assert from 'node:assert/strict'
import {launch,openScene,resolveFile} from './helpers.mjs'
import {sheets} from '../src/carved/measures.mjs'
const S=sheets(),floors=S.filter(s=>s.area)
// The data first: every room adds up, every opening lies in a wall, and the covered area holds the rooms.
for(const s of floors){
 assert(s.area.covered>s.area.rooms&&s.area.rooms>s.area.covered*.8,s.id+' areas')
 for(const r of s.rooms)assert(Math.abs(r.w*r.d-r.area)<.01&&r.h>2.5,`${s.id} ${r.name}`)
 for(const o of s.opens)assert(s.runs.some(w=>w.ax===o.ax&&(o.c[0]+o.c[1])/2>w.c[0]&&(o.c[0]+o.c[1])/2<w.c[1]&&o.u[0]>w.u[0]-.03&&o.u[1]<w.u[1]+.03),`${s.id} ${o.tag} at ${o.u} is in no wall`)
 // Each chain of openings, and each chain of steps, adds up to the size over all.
 for(const along of [0,1])for(const far of [0,1]){
  const of=t=>s.dims.filter(d=>(d.a[0]===d.b[0]?1:0)===along&&(d.off>0?1:0)===far&&t(d)).reduce((a,d)=>a+Math.hypot(d.b[0]-d.a[0],d.b[1]-d.a[1]),0),all=of(d=>d.main)
  for(const sum of [of(d=>d.chain),of(d=>!d.chain&&!d.main)])assert(!sum||Math.abs(sum-all)<.03,`${s.id} chain ${sum} of ${all}`)
 }
}
console.log('data',floors.length,'floors')
const b=await launch()
try{
 const {page:p,errors}=await openScene(b,resolveFile(process.argv[2]),{width:1440,height:900})
 const labels=kind=>p.evaluate(k=>[...document.querySelectorAll('#tapelabels div')].filter(e=>e.style.display!=='none'&&(!k||e.dataset.of===k)).map(e=>e.textContent),kind),wait=()=>p.waitForTimeout(350)
 const pick=async id=>{await p.selectOption('#tapebar select',id);await wait()},toggle=async k=>{await p.click(`#tapebar [data-kind=${k}]`);await wait()}
 await p.click('#tape');await wait();assert((await labels('overall')).length>5,'overall sizes')
 const t=Date.now();await pick('w0');console.log('floor opens in',Date.now()-t,'ms');assert((await labels('rooms')).length>5)
 // Each kind can be shown alone, and all can be off.
 for(const k of ['overall','rooms','heights'])await toggle(k);assert.equal((await labels()).length,0)
 for(const k of ['overall','rooms','heights','walls','doors','windows']){await toggle(k);const l=await p.evaluate(()=>[...new Set([...document.querySelectorAll('#tapelabels div')].filter(e=>e.style.display!=='none').map(e=>e.dataset.of))]);if(!['doors','windows'].includes(k)||l.length)assert.deepEqual(l,[k]);await toggle(k)}
 await toggle('all');assert(new Set(await p.evaluate(()=>[...document.querySelectorAll('#tapelabels div')].filter(e=>e.style.display!=='none').map(e=>e.dataset.of))).size>=3)
 // Labels stay upright, on the screen and clear of each other while the view turns.
 for(let i=0;i<3;i++){
  await p.mouse.move(600,500);await p.mouse.down();await p.mouse.move(800,460,{steps:5});await p.mouse.up();await p.waitForTimeout(700)
  const boxes=await p.evaluate(()=>[...document.querySelectorAll('#tapelabels div')].filter(e=>e.style.display!=='none').map(e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]}))
  assert(boxes.length>5);boxes.forEach((a,k)=>{assert(a[0]>=-1&&a[2]<=1441,'label off the screen');for(const c of boxes.slice(k+1))assert(!(a[0]<c[2]-1&&a[2]>c[0]+1&&a[1]<c[3]-1&&a[3]>c[1]+1),'labels overlap')})
 }
 // Nothing is drawn while the view is still.
 await p.waitForTimeout(1200);const f=()=>p.evaluate(()=>window.viewState().frames),f0=await f();await p.waitForTimeout(600);assert.equal(await f(),f0,'frames drawn while idle')
 // On foot in a room: its size, and its door.
 await p.click('#walk');await pick('floor');const R=S.find(s=>s.id==='w0').rooms.find(r=>r.name==='Gochari room'),M=[(R.rect[0]+R.rect[2])/2,(R.rect[1]+R.rect[3])/2]
 for(const a of [0,1.57,3.14,4.71]){await p.evaluate(([x,z,a])=>window.viewAt(x,z,a),[...M,a]);await wait();if((await labels('doors')).length)break}
 const inches=m=>{const n=Math.round(m/.0254);return n%12?Math.floor(n/12)+' ft '+n%12+' in':n/12+' ft'},sum=await p.textContent('#tapebar p')
 assert(sum.includes(`${inches(R.w)} × ${inches(R.d)}`),sum);assert((await labels('doors')).length)
 // The plans: the same room, the same size. Units are shared, and the plan of the floor one stands on opens.
 await p.click('#tapebar [data-act=plan]');await wait();assert.equal(await p.textContent('#measured h2'),S.find(s=>s.id==='w0').title)
 const row=()=>p.locator('#measured tr[data-room]').filter({hasText:'Gochari room'}).first().innerText();assert((await row()).includes(inches(R.w))&&(await row()).includes(`${Math.round(R.area/.09290304)} sq ft`),await row())
 const figures=()=>p.locator('#measured .ms-view svg text').count(),all=await figures();await p.click('#measured [data-kind=walls]');await p.click('#measured [data-kind=doors]');await wait();const some=await figures();assert(some<all-50,`${some} of ${all}`)
 await p.click('#measured [data-kind=walls]');await p.click('#measured [data-kind=doors]')
 await p.click('#measured .ms-seg [data-feet="0"]');await wait();assert((await row()).includes(R.w.toFixed(2)+' m'),await row());assert(!(await p.locator('#measured .ms-view svg').innerHTML()).match(/\d ft\b/),'feet on a metric plan')
 for(const s of S){await p.click(`#measured .ms-tab[data-id=${s.id}]`);await wait();assert(!(await p.locator('#measured').innerText()).match(/NaN|undefined|null/),s.id)}
 await p.click('#measured .ms-tab[data-id=e1]');await p.click('#measured .ms-3d');await p.waitForTimeout(600)
 assert.equal(await p.inputValue('#tapebar select'),'e1');assert((await labels('rooms')).every(t=>t.includes(' m')&&!t.includes(' ft')))
 await p.click('#tape');await wait();assert.equal((await labels()).length&&await p.locator('#tapelabels').isVisible(),false)
 assert.deepEqual(errors,[],'page or console errors');console.log('Measurement views passed')
}finally{await b.close()}
