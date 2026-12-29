import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {VIEWS,goTo} from './views.mjs'
const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
try{
 const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1.5});p.on('pageerror',e=>console.log('PAGE',e.message));await p.goto(pathToFileURL(process.argv[2]).href+'?debug');await p.waitForFunction(()=>window.viewState?.().ready,null,{polling:200,timeout:90000});await p.waitForTimeout(12000)
 for(const name of process.argv[3].split(',')){
  await p.evaluate(goTo,VIEWS[name]);await p.waitForTimeout(700)
  console.log('== '+name+'\n'+await p.evaluate(()=>{
   const {T,scene,renderer,camera,draw}=window.dbg,gl=renderer.getContext(),px=new Uint8Array(4),R=renderer.render;renderer.setPixelRatio(1.5)
   const flat=new T.MeshBasicMaterial({color:0x888888}),all=[];scene.traverse(o=>{if(o.isMesh)all.push(o)})
   const hide=f=>()=>{const h=all.filter(o=>o.visible&&f(o));h.forEach(o=>o.visible=false);return ()=>h.forEach(o=>o.visible=true)}
   const tri=o=>(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1)
   const tests={all:null,
    'nothing drawn':hide(()=>true),
    'flat colour for everything':()=>{scene.overrideMaterial=flat;return ()=>scene.overrideMaterial=null},
    'real materials, 8x8 pixel window':()=>{const t=renderer.getRenderTarget();t.scissorTest=true;t.scissor.set(0,0,8,8);renderer.setRenderTarget(t);return ()=>{t.scissorTest=false;t.scissor.set(0,0,t.width,t.height)}},
    'without cut-out (leaves, jali)':hide(o=>o.material.alphaTest>0),
    'without see-through':hide(o=>o.material.transparent),
    'without boxes':hide(o=>o.geometry.type==='BoxGeometry'),
    'without shapes over 100k tri':hide(o=>tri(o)>1e5),
    'without small meshes <2k tri':hide(o=>tri(o)<2000),
    'opaque drawn front to back only by material':()=>{const w=renderer.sortObjects;renderer.sortObjects=!w;return ()=>renderer.sortObjects=w}}
   let cur=null,info='';renderer.render=function(s,c){if(s===scene&&c===camera&&cur){const u=cur();R.call(renderer,s,c);u?.();return}return R.call(renderer,s,c)}
   const one=()=>{camera.rotation.y+=1e-4;camera.updateMatrixWorld();const t=performance.now();draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return performance.now()-t}
   const k=Object.entries(tests),t=k.map(()=>[])
   for(let r=0;r<9;r++)k.forEach(([,f],i)=>{cur=f;one();for(let j=0;j<2;j++)t[i].push(one())})
   renderer.render=R;const med=a=>a.sort((x,y)=>x-y)[a.length>>1]
   return k.map(([n],i)=>med(t[i]).toFixed(1).padStart(6)+'  '+n).join('\n')+'\n materials '+new Set(all.map(o=>o.material)).size+' discard '+[...renderer.info.programs].filter(q=>{try{return /discard/.test(gl.getShaderSource(q.fragmentShader).replace(/#include[^\n]*/g,''))}catch{return 0}}).length+' of '+renderer.info.programs.length}))
 }
}finally{await b.close()}
