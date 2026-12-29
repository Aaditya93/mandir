// Finds flicker and measures drawing time. It needs a --profile build:
// OUT_HTML=/tmp/p.html node build.mjs --profile
// node tests/flicker.mjs /tmp/p.html list      ([list] prints the worst pixels, [view,view] picks views)
// 'fighting' counts pixels where two surfaces fight for the same place. 'flicker' also counts thin edges that shimmer when the camera moves a hair.
import fs from 'node:fs'
import {launch,openScene} from './helpers.mjs'
const [file,out,only]=process.argv.slice(2)
if(!file)throw new Error('usage: node tests/flicker.mjs file.html [list] [view,view]  (build it with OUT_HTML=... node build.mjs --profile)')
const b=await launch()
const walk={gate:['walk',21.08,30,0,.1],court:['walk',21.08,12,.3,.05],side:['walk',-6,16,-.9,.12],garden:['garden'],gallery:['gf'],roof:['roof',30,-18,3.14,0],roof2:['roof',-13,4,-1.2,0],deck:['roof',34.78,-3,1.57,.1],deckside:['roof',13.38,6.9,1.5,-.2],hall:['roof',18.48,0,1.57,.03],idol:['roof',11.98,0,1.57,.05],stair:['stair',25.6,5.9,-1.57,.1],door:['stair',31.28,7.5,0,0],lower:['stair',22.78,4,1.3,0],passage:['stair',20.9,5.9,-1.57,.2]}
try{
 const {page:p}=await openScene(b,file,{width:1280,height:800,dpr:2,onError:m=>{console.log('PAGE',m);process.exit(1)}})
 await p.waitForFunction(()=>window.dbg,null,{polling:200,timeout:30000}).catch(()=>{throw new Error('no window.dbg: build the file with --profile')});await p.waitForTimeout(600)
 const rows=await p.evaluate(async ([walk,only])=>{
  const {T,renderer,scene,camera,draw,controls}=window.dbg,gl=renderer.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight,rows=[]
  const shot=()=>{camera.updateMatrixWorld();draw();const a=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,a);return a}
  const ray=new T.Raycaster();ray.layers.enableAll()
  const test=name=>{
   renderer.info.autoReset=false;renderer.info.reset();const a=shot(),{calls,triangles}=renderer.info.render
   // Same view with a slightly different depth range: only surfaces fighting for the same place can change.
   const fights=new Map();let fight=0;for(const k of [1.13]){camera.userData.depth=k;const c=shot();for(let i=0;i<W*H;i++)if(Math.max(Math.abs(a[4*i]-c[4*i]),Math.abs(a[4*i+1]-c[4*i+1]),Math.abs(a[4*i+2]-c[4*i+2]))>10){fight++;const X=i%W,Y=i/W|0,q=(X/64|0)+','+(Y/64|0),e=fights.get(q)??[0,X,Y];e[0]++;fights.set(q,e)}}
   camera.userData.depth=1
   const x=new T.Vector3(1,0,0).applyQuaternion(camera.quaternion),k=camera.position.distanceTo(controls.target)>40&&!document.body.classList.contains('walk')?.004:.0003
   camera.position.addScaledVector(x,k);const c=shot();camera.position.addScaledVector(x,-k)
   const cells=new Map(),map=new Uint8Array(W*H);let bad=0
   for(let i=0;i<W*H;i++){const d=Math.max(Math.abs(a[4*i]-c[4*i]),Math.abs(a[4*i+1]-c[4*i+1]),Math.abs(a[4*i+2]-c[4*i+2]));if(d>22){bad++;map[i]=255;const X=i%W,Y=i/W|0,q=(X/48|0)+','+(Y/48|0);const e=cells.get(q)??[0,X,Y];e[0]++;cells.set(q,e)}}
   const worst=[...fights.values()].sort((a,b)=>b[0]-a[0]).slice(0,6).map(([n,X,Y])=>{
    ray.setFromCamera(new T.Vector2(X/W*2-1,Y/H*2-1),camera);const hits=ray.intersectObjects(scene.children,true).filter(h=>h.object.visible).slice(0,3)
    return n+'px '+hits.map(h=>`${h.distance.toFixed(3)}m ${h.object.geometry.type.replace('Geometry','')}#${h.object.material.color?.getHexString?.()}${h.object.material.transparent?'T':''} @${h.point.toArray().map(v=>v.toFixed(2))}`).join(' | ')})
   // Drawing time, waiting for the graphics chip each frame.
   const px=new Uint8Array(4),t=[];for(let i=0;i<9;i++){camera.rotation.y+=1e-4;const s=performance.now();draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);t.push(performance.now()-s)}
   t.sort((a,b)=>a-b);renderer.info.autoReset=true
   rows.push({name,bad,fight,ms:+t[4].toFixed(1),calls,mtri:+(triangles/1e6).toFixed(2),worst})
  }
  const wait=ms=>new Promise(r=>setTimeout(r,ms))
  for(const [n,[mode,...v]] of Object.entries(walk)){if(only&&!only.split(',').includes(n))continue
   document.getElementById(mode==='stair'?'walk':mode).click();if(mode==='stair')window.viewAt(39.4,0);if(v.length)window.viewAt(...v);await wait(350);test(n)}
  for(const [n,m,dir] of [['orbit','orbit'],['orbitlow','orbit',[.8,.18,.6]],['orbitback','orbit',[-.5,.35,-.8]],['campus','campus'],['plan','plan']]){if(only&&!only.split(',').includes(n))continue
   document.getElementById(m).click();await wait(300);if(dir){const d=camera.position.distanceTo(controls.target);camera.position.copy(controls.target).addScaledVector(new T.Vector3(...dir).normalize(),d*.8);controls.update()}await wait(300);test(n)}
  return {rows,mem:renderer.info.memory,size:[W,H]}
 },[walk,only])
 console.log(rows.size.join('x'),JSON.stringify(rows.mem));let sum=0,fought=0
 for(const r of rows.rows){sum+=r.bad;fought+=r.fight;console.log(r.name.padEnd(10),String(r.fight).padStart(7),'fighting',String(r.bad).padStart(7),'flicker px',String(r.ms).padStart(6),'ms',String(r.calls).padStart(5),'calls',r.mtri,'M tri');if(out)for(const w of r.worst)if(parseInt(w)>7)console.log('     ',w)}
 console.log('total fighting',fought,'flicker',sum)
}finally{await b.close()}
