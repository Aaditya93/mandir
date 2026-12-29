import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {VIEWS,goTo} from './views.mjs'
const [file]=process.argv.slice(2),b=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
try{const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1.5});p.on('pageerror',e=>console.log('PAGE',e.message))
await p.goto(pathToFileURL(file).href+'?debug');await p.waitForFunction(()=>window.viewState?.().ready,null,{polling:200})
for(const name of ['hall','entrance','lake','lower','gallery']){await p.evaluate(goTo,VIEWS[name]);await p.waitForTimeout(500)
const r=await p.evaluate(()=>{const {scene,renderer,camera,draw}=window.dbg,G=renderer.getContext(),passes={};let cur;const T={};
const R=renderer.render.bind(renderer);const st=new Map();const undo=[];scene.traverse(o=>{if(!o.isMesh)return;const f=o.onBeforeRender;undo.push([o,f]);o.onBeforeRender=function(r,s,c,g,m,gr){f.call(this,r,s,c,g,m,gr);const n=(g.index?.count??g.attributes.position.count)/3,k=o.isInstancedMesh?o.count:1,rt=renderer.getRenderTarget(),w=rt?rt.width+'x'+rt.height:'screen',S=(T[w]??={tri:0,calls:0,by:{}});S.tri+=n*k;S.calls++
if(!g.boundingSphere)g.computeBoundingSphere();const sp=o.isInstancedMesh?o.boundingSphere:g.boundingSphere;const key=g.type+' '+n+'t R'+g.boundingSphere.radius.toFixed(2)+' #'+m.color?.getHexString?.()+' '+(m.map?'map':'');const e=(S.by[key]??={tri:0,k:0,meshes:0,spread:0,tot:0});e.tri+=n*k;e.k+=k;e.meshes++;e.spread=Math.max(e.spread,sp.radius)}})
draw();for(const [o,f] of undo)o.onBeforeRender=f
return Object.entries(T).map(([w,S])=>w+' '+(S.tri/1e6).toFixed(2)+'M '+S.calls+'\n'+Object.entries(S.by).sort((a,b)=>b[1].tri-a[1].tri).slice(0,w[0]>'1'||w.startsWith('2')?14:9).map(([k,e])=>'   '+(e.tri/1e3).toFixed(0).padStart(6)+'k  n='+e.k+' in '+e.meshes+' spread '+e.spread.toFixed(0)+'m  '+k).join('\n')).join('\n')})
console.log('== '+name+'\n'+r)}}finally{await b.close()}
