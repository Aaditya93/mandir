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
   let n=0,seen=[],mode=-1,flag='';const flat=new T.MeshBasicMaterial({color:0x888888})
   renderer.render=function(s,c){const k=n++;const rt=renderer.getRenderTarget();if(mode===-2)seen.push((rt?rt.width+'x'+rt.height+(rt.samples?' x'+rt.samples:''):'screen')+(s===scene?' SCENE':' pass'));if(k===mode)return
    if(s===scene&&k===flag.k){const was=s.overrideMaterial;s.overrideMaterial=flat;R.call(renderer,s,c);s.overrideMaterial=was;return}
    return R.call(renderer,s,c)}
   const one=()=>{n=0;camera.rotation.y+=1e-4;camera.updateMatrixWorld();const t=performance.now();draw();const cpu=performance.now()-t;gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return [performance.now()-t,cpu]}
   one();mode=-2;one();mode=-1;const names=[...seen],tests=[['all',-1],...names.map((x,i)=>['no '+i+' '+x,i])],t=tests.map(()=>[]),c=[]
   for(let r=0;r<10;r++)tests.forEach(([,m],i)=>{mode=m;one();for(let j=0;j<2;j++){const [a,cpu]=one();t[i].push(a);if(!i)c.push(cpu)}})
   const med=a=>a.sort((x,y)=>x-y)[a.length>>1],base=med(t[0]);renderer.render=R
   return 'frame '+base.toFixed(1)+' cpu '+med(c).toFixed(1)+'\n'+tests.slice(1).map(([x],i)=>'  saves '+(base-med(t[i+1])).toFixed(1).padStart(5)+'  '+x).join('\n')}))
 }
}finally{await b.close()}
