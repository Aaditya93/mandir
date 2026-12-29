// Looks for faults in the shapes of the finished model, which no picture test finds: surfaces seen from behind (inside-out or open pieces),
// different pieces that share a plane and flicker, mirrored copies in a batch, and pieces that touch nothing.
// Usage: OUT_HTML=/tmp/p.html node build.mjs --profile; node tools/defects.mjs /tmp/p.html [areas] [out.json]
// areas: static,ground,first,second,roof,ship,rooms,outside, joined with commas. All of them when left out.
import fs from 'node:fs'
import {launch,openScene} from '../tests/helpers.mjs'
const [file,only,out]=process.argv.slice(2);if(!file)throw Error('usage: node tools/defects.mjs file.html [areas] [out.json]')
const areas=only&&only!=='all'?only.split(','):['static','ground','first','second','roof','ship','rooms','outside'],b=await launch()
try{
 const {page:p}=await openScene(b,file,{width:960,height:600});await p.waitForFunction(()=>window.dbg,null,{timeout:30000})
 const result=await p.evaluate(async areas=>{
  const {T,renderer,scene,camera,draw,controls}=window.dbg,W=960,H=600,meshes=[],m=new T.Matrix4(),v=new T.Vector3(),report={}
  scene.updateMatrixWorld(true)
  scene.traverse(o=>{if(o.isMesh)meshes.push(o)})
  const cut=o=>{const q=[o.material].flat()[0];return q.transparent||q.alphaTest>0||q.isShaderMaterial}
  const info=(o,i)=>{const g=o.geometry,q=[o.material].flat()[0];if(o.isInstancedMesh){o.getMatrixAt(i,m);m.premultiply(o.matrixWorld)}else m.copy(o.matrixWorld);const e=m.elements,s=[0,4,8].map(k=>+Math.hypot(e[k],e[k+1],e[k+2]).toFixed(3));return {type:g.type.replace('Geometry',''),n:g.attributes.position.count,color:q.color?.getHexString?.(),side:q.side,at:[e[12],e[13],e[14]].map(v=>+v.toFixed(2)),s,room:o.isInstancedMesh?undefined:o.parent?.name}}
  const kind=o=>{const q=[o.material].flat()[0];return o.geometry.type.replace('Geometry','')+o.geometry.attributes.position.count+'#'+q.color?.getHexString?.()}
  if(areas.includes('static')){
   const flips={};for(const o of meshes)if(o.isInstancedMesh)for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);if(m.determinant()<0){const e=flips[kind(o)]??={n:0,side:[o.material].flat()[0].side,see:[]};e.n++;if(e.see.length<3)e.see.push(info(o,i))}}
   report.mirrored=flips
   // Pieces that touch nothing: boxes round every piece, joined where they meet.
   const L=[],bb=new T.Box3();for(const o of meshes){if(cut(o)||o.isInstancedMesh&&o.geometry.type==='PlaneGeometry')continue;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){if(o.isInstancedMesh){o.getMatrixAt(i,m);m.premultiply(o.matrixWorld)}else m.copy(o.matrixWorld);bb.copy(o.geometry.boundingBox).applyMatrix4(m);L.push({o,i,a:[bb.min.x,bb.min.y,bb.min.z],b:[bb.max.x,bb.max.y,bb.max.z]})}}
   const big=l=>l.o.geometry.type!=='BoxGeometry'&&Math.max(...l.a.map((q,k)=>l.b[k]-q))>9,grid=new Map(),C=3,up=L.map((_,i)=>i),root=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i}
   L.forEach((l,i)=>{if(big(l))return;for(let x=Math.floor((l.a[0]-.02)/C);x<=Math.floor((l.b[0]+.02)/C);x++)for(let z=Math.floor((l.a[2]-.02)/C);z<=Math.floor((l.b[2]+.02)/C);z++){const k=x*10007+z,c=grid.get(k);if(!c)grid.set(k,[i]);else{for(const j of c){const q=L[j];if(l.a[0]<q.b[0]+.015&&l.b[0]>q.a[0]-.015&&l.a[1]<q.b[1]+.015&&l.b[1]>q.a[1]-.015&&l.a[2]<q.b[2]+.015&&l.b[2]>q.a[2]-.015){const r=root(i),t=root(j);if(r!==t)up[r]=t}}c.push(i)}}})
   const sets=new Map();L.forEach((l,i)=>{if(big(l))return;const r=root(i);if(!sets.has(r))sets.set(r,[]);sets.get(r).push(l)})
   const bigs=L.filter(big)
   report.floating=[...sets.values()].filter(s=>s.length<60&&Math.min(...s.map(l=>l.a[1]))>.12).map(s=>({pieces:s.length,first:info(s[0].o,s[0].i),low:+Math.min(...s.map(l=>l.a[1])).toFixed(2),within:[...new Set(bigs.filter(q=>s[0].a.every((c,k)=>c<q.b[k]&&s[0].b[k]>q.a[k])).map(q=>kind(q.o)))].slice(0,4)}))
  }
  // Every piece is drawn in a colour that says which one it is, how far away, and whether its back shows.
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{id:{value:0},two:{value:0}},vertexShader:`varying float d;flat varying float q;void main(){vec4 p=vec4(position,1.);q=0.;
   #ifdef USE_INSTANCING
   p=instanceMatrix*p;q=float(gl_InstanceID);
   #endif
   p=modelViewMatrix*p;d=length(p.xyz);gl_Position=projectionMatrix*p;}`,fragmentShader:`uniform float id,two;varying float d;flat varying float q;void main(){bool f=gl_FrontFacing;if(two==2.)f=true;if(two==1.)f=!f;gl_FragColor=vec4(id+1.,q,f?d:-d,1.);}`})
  const target=new T.WebGLRenderTarget(W,H,{type:T.FloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),black=new T.Color(0),A=new Float32Array(W*H*4),B=new Float32Array(W*H*4),hooks=new Map()
  const shoot=(k,into)=>{
   const near=camera.near,was=scene.background,env=scene.overrideMaterial,auto=renderer.shadowMap.autoUpdate,c=renderer.getClearColor(new T.Color()),al=renderer.getClearAlpha();camera.near=near*k;camera.updateProjectionMatrix();scene.background=null;scene.overrideMaterial=mat;renderer.setClearColor(black,0)
   const hid=[];meshes.forEach((o,i)=>{if(o.visible&&cut(o)){o.visible=false;hid.push(o)}hooks.set(o,Object.hasOwn(o,'onBeforeRender')?o.onBeforeRender:null);const s=[o.material].flat()[0].side;o.onBeforeRender=()=>{mat.uniforms.id.value=i;mat.uniforms.two.value=s;mat.uniformsNeedUpdate=true}})
   renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera);renderer.readRenderTargetPixels(target,0,0,W,H,into);renderer.setRenderTarget(null)
   for(const o of hid)o.visible=true;for(const [o,h] of hooks)h?o.onBeforeRender=h:delete o.onBeforeRender
   scene.background=was;scene.overrideMaterial=env;renderer.setClearColor(c,al);camera.near=near;camera.updateProjectionMatrix()
  }
  const backs=new Map(),fights=new Map();let views=0
  const point=(i,d)=>{v.set(((i%W)+.5)/W*2-1,((i/W|0)+.5)/H*2-1,.5).unproject(camera).sub(camera.position).normalize().multiplyScalar(Math.abs(d)).add(camera.position);return v.toArray().map(q=>+q.toFixed(2))}
  const look=(area)=>{
   draw();camera.updateMatrixWorld();shoot(1,A);shoot(1.13,B);views++
   const cam={area,p:camera.position.toArray().map(q=>+q.toFixed(2)),r:[+camera.rotation.y.toFixed(2),+camera.rotation.x.toFixed(2)]},bk=new Map(),fk=new Map()
   for(let i=0;i<W*H;i++){const a=A[4*i],j=4*i;if(!a)continue
    if(A[j+2]<0){const k=(a-1)+'/'+A[j+1],e=bk.get(k);if(e)e[0]++;else bk.set(k,[1,i,A[j+2]])}
    if(B[j]&&(B[j]!==a||B[j+1]!==A[j+1])&&Math.abs(Math.abs(B[j+2])-Math.abs(A[j+2]))<.02){const x=meshes[a-1],y=meshes[B[j]-1];const k=[kind(x),kind(y)].sort().join(' | '),e=fk.get(k);if(e)e[0]++;else fk.set(k,[1,i,A[j+2],x,A[j+1],y,B[j+1]])}
   }
   for(const [k,[n,i,d]] of bk){if(n<12)continue;const [a,q]=k.split('/').map(Number),o=meshes[a],K=kind(o),e=backs.get(K)??{px:0,views:0,see:[]};e.px+=n;e.views++;e.see.push({n,at:point(i,d),piece:info(o,q),cam});e.see.sort((a,b)=>b.n-a.n);e.see.length=Math.min(3,e.see.length);backs.set(K,e)}
   for(const [k,[n,i,d,x,p,y,q]] of fk){if(n<12)continue;const e=fights.get(k)??{px:0,views:0,see:[]};e.px+=n;e.views++;e.see.push({n,at:point(i,d),a:info(x,p),b:info(y,q),cam});e.see.sort((a,b)=>b.n-a.n);e.see.length=Math.min(3,e.see.length);fights.set(k,e)}
  }
  const round=(x,z,l,area,up=1.65)=>{for(let k=0;k<4;k++)for(const pitch of [-.45,.45]){viewAt(x,z,k*Math.PI/2+.4,pitch,up,85,l);look(area)}}
  const walk=(area,l,x0,x1,z0,z1,step)=>{for(let x=x0;x<=x1;x+=step)for(let z=z0;z<=z1;z+=step){viewAt(x,z,0,0,1.65,85,l);if(viewFree(x,z))round(x,z,l,area)}}
  const wait=ms=>new Promise(r=>setTimeout(r,ms)),press=async id=>{document.getElementById(id).click();await wait(200)}
  if(areas.includes('ground')){await press('walk');walk('ground',0,-22,126,-34,20,8)}
  if(areas.includes('first')){await press('gf');walk('first',1,-20,122,-34,10,5)}
  if(areas.includes('second')){await press('gf');walk('second',2,66,122,-28,2,5)}
  if(areas.includes('roof')){await press('roof');walk('roof',undefined,-20,122,-34,10,6)}
  if(areas.includes('ship')){
   await press('roof');for(let x=2;x<41;x+=4)for(const z of [-5.5,-1,3,6]){viewAt(x,z);if(viewFree(x,z))round(x,z,undefined,'deck')}
   await press('walk');for(const q of [[34.78,-3],[34.38,0],[39.38,0],[40.38,0],[39.6,2],[36.1,4.35],[31.4,5.9],[25.6,5.9],[19.68,5.9]])viewAt(...q);for(let x=8;x<40;x+=3)for(const z of [-4.5,-1,2.5,5.8]){viewAt(x,z);if(viewFree(x,z))round(x,z,undefined,'hold')}
  }
  if(areas.includes('rooms')){await press('walk');for(const r of viewRooms()){viewRoom(r.id);await wait(60);const {x,z}=viewState();round(x,z,undefined,r.id);const [a,,c]=r.rect;for(const q of [.25,.75]){const X=a+(c-a)*q;if(viewFree(X,z))round(X,z,undefined,r.id)}}}
  if(areas.includes('outside')){await press('orbit');const d=camera.position.distanceTo(controls.target);for(const h of [.18,.5,1.1])for(let k=0;k<8;k++)for(const f of [.35,.8]){camera.position.copy(controls.target).addScaledVector(new T.Vector3(Math.cos(k*.785),h,Math.sin(k*.785)).normalize(),d*f);controls.update();look('outside')}}
  const list=q=>[...q].sort((a,b)=>b[1].px-a[1].px).map(([k,e])=>({what:k,...e}))
  return {views,...report,backs:list(backs),fights:list(fights)}
 },areas)
 if(out)fs.writeFileSync(out,JSON.stringify(result,null,1))
 console.log(areas.join(),result.views,'views')
 if(result.mirrored)console.log('MIRRORED',Object.entries(result.mirrored).map(([k,e])=>`${k} x${e.n} side${e.side} ${JSON.stringify(e.see[0].at)}`).join('\n  '))
 if(result.floating)console.log('FLOATING',result.floating.length,'\n  '+result.floating.slice(0,60).map(f=>`${f.pieces}p ${f.first.type}${f.first.n}#${f.first.color} ${f.first.at} s${f.first.s} [${f.within}]`).join('\n  '))
 for(const [n,l] of [['BACKS',result.backs],['FIGHTS',result.fights]]){console.log(n,l.length);for(const e of l.slice(0,40))console.log(' ',e.px+'px',e.views+'v',e.what,'worst',e.see[0].n,'at',e.see[0].at.join(),'s',(e.see[0].piece??e.see[0].a).s.join(),'cam',e.see[0].cam.area,e.see[0].cam.p.join(),e.see[0].cam.r.join())}
}finally{await b.close()}
