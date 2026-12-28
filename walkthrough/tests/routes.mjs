// Walking routes, floor heights and labels on a built file. Exits 1 when a route is blocked or a height or label differs.
// Usage: node tests/routes.mjs [file.html]   (default: exports/Paras Vatika - preview.html)
import assert from 'node:assert/strict'
import {launch,openScene,resolveFile} from './helpers.mjs'
const b=await launch()
try{
 const {page:p,errors}=await openScene(b,resolveFile(process.argv[2]),{width:1000,height:640})
 const r=await p.evaluate(()=>{
  const ground={gate:[16.2,21],forecourt:[16.2,12],west:[-2,0],east:[46.9,0],sideArch:[58.9,21],secondGate:[63.77,21],corner:[-1.5,8],bowCorner:[45.2,8],rear:[22,-11.5],court:[103.98,-2],lobbyFront:[65.3,-7.85],lobbyArch:[67.386,-11.5],lobbyBack:[75.2,-7.85],arcade:[88,-10]},deck={foredeck:[36,0],sideN:[22,-7],sideS:[22,7],stern:[4,0],beside:[12.5,5.4],porch:[28.5,0],hall:[19.7,0],sanctum:[15.2,0]},out={}
  const test=(set,name,mode='walk')=>{const bad=[];for(const a in set)for(const c in set)if(a!==c){document.getElementById(mode).click();window.viewAt(...set[a]);if(!window.viewRoute(...set[c]))bad.push(a+'>'+c)}out[name]=bad}
  test(ground,'ground');test(deck,'deck');test({...deck,roofWalk:[-8,1.8],backRoof:[41,-12],smallShrine:[-13.7,-1.9]},'bridge','roof')
  // Every small shrine, the corners of the roof and the garden paths, starting from the lobby.
  const roof={start:[22,-16],s1:[-2.8,-19.2],s2:[5,-19.2],s3:[12.8,-19.2],s4:[20.6,-19.2],s5:[28.4,-19.2],s6:[36.2,-19.2],tree:[-20.55,-11.75],l1:[-13.7,-9.7],l2:[-13.7,-1.9],l3:[-13.7,5.9],edge:[22,-14],back:[10,-22.3],west:[-22.6,-1]},bad=[]
  for(const c in roof)for(const a of ['start','west']){if(a===c)continue;document.getElementById('roof').click();window.viewAt(...roof[a]);if(!window.viewRoute(...roof[c]))bad.push(a+'>'+c)}
  // The roof of the 15 ft block has no way up: the client had its steps removed.
  document.getElementById('roof').click();window.viewAt(41,-15);out.blockRoof=[[55.2,-5],[55.2,5.9],[59.1,0]].filter(q=>window.viewRoute(...q))
  out.roof=bad;document.getElementById('roof').click();out.roofLabel=document.getElementById('level').textContent+' '+window.viewState().y.toFixed(2)
  // The ship's staircase, up and down. Each leg starts where the last one ended, so the change of level is tested too.
  const climb=(name,legs)=>{const bad=[];legs.forEach(([x,z],i)=>{if(i&&!window.viewRoute(x,z))bad.push(legs[i-1]+'>'+[x,z]);window.viewAt(x,z)});out[name]=bad.concat(document.getElementById('level').textContent+' '+window.viewState().y.toFixed(2))}
  document.getElementById('walk').click();climb('up',[[16.2,12],[16.2,8.3],[16.2,3.7],[6.5,3.7],[6.5,5.3],[12.1,7.1],[36,0]])
  document.getElementById('walk').click();climb('down',[[36,0],[14,7.1],[9.9,6.7],[6.5,5.3],[6.5,3.7],[16.2,3.7],[16.2,9.3],[16.2,12]])
  document.getElementById('walk').click();climb('lower',[[16.2,12],[16.2,8.3],[16.2,3.7],[16.2,0],[10.8,-1.4],[12,-5.4],[27,-5.8],[35.8,0],[27,5.8],[19,5.8],[16.2,-3]])
  climb('lowerOut',[[16.2,-3],[16.2,3.7],[16.2,9.3],[16.2,12]])
  document.getElementById('walk').click();out.heights={};for(const [n,x,z] of [['forecourt',16.2,12],['landing',16.2,8.8],['deck',36,0],['hall',19.7,0]]){window.viewAt(x,z,0,0,0);out.heights[n]=+window.viewState().y.toFixed(3)}
  const labels={};for(const id of ['walk','gf','ff','garden']){document.getElementById(id).click();labels[id]=document.getElementById('level').textContent+' '+window.viewState().y.toFixed(2)}
  document.getElementById('walk').click();window.viewAt(36,0);labels.deck=document.getElementById('level').textContent;out.labels=labels
  return out})
 console.log(JSON.stringify(r,null,1),'errors',errors)
 // Labels are "name height". The name must match exactly; the height may move by a few centimetres.
 const TOL=.02
 const level=(s,name,y)=>{const m=/^(.*) (-?\d+\.\d+)$/.exec(s);assert(m,`not a "name height" label: ${s}`);assert.equal(m[1],name);assert(Math.abs(+m[2]-y)<=TOL,`${name}: height ${m[2]}, expected ${y}`)}
 // Every route list is empty. up and down end with the label and height of the level they reach, and nothing else.
 for(const k of ['ground','deck','bridge','roof','blockRoof'])assert.deepEqual(r[k],[],`${k}: blocked routes`)
 for(const k of ['up','down','lower','lowerOut'])assert.deepEqual(r[k].slice(0,-1),[],`${k}: blocked climb legs`)
 assert.equal(r.up.length,1,'up: expected only the label entry');assert.equal(r.down.length,1,'down: expected only the label entry')
 level(r.up[0],'Temple deck',9.3);level(r.down[0],'Ship and mountain',1.65);level(r.lower[0],'Lower mandir',2.29);level(r.lowerOut[0],'Ship and mountain',1.65)
 // Floor heights in metres. These are the current design's values; change them only with the design.
 const H={forecourt:0,landing:.638,deck:7.65,hall:8.31}
 assert.deepEqual(Object.keys(r.heights),Object.keys(H))
 for(const k in H)assert(Math.abs(r.heights[k]-H[k])<=TOL,`height ${k}: ${r.heights[k]}, expected ${H[k]}`)
 level(r.roofLabel,'Shrine terrace',9.31)
 level(r.labels.walk,'Garden approach',1.65);level(r.labels.gf,'First floor',5.7);level(r.labels.ff,'Mandapa',9.96);level(r.labels.garden,'Garden court',1.65)
 assert.equal(r.labels.deck,'Temple deck')
 assert.deepEqual(errors,[],'page or console errors')
 console.log('Routes passed')
}finally{await b.close()}
