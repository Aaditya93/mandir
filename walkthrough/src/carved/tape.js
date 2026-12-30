// Measurements: dimension lines and size labels drawn on the 3D model, by kind (KINDS in build.mjs): overall sizes, rooms, heights, walls, doors and windows.
// Plain script text that shares the navigation scope. The lines are in a scene of their own, drawn over the finished picture, so they never touch the model or its light.
// With a floor chosen, the view from outside is cut open just above the doors, like a plan. Only the drawing is cut. The model stays whole.
let tapeOn=false,tapeSheet='auto',tapeOpen=true
const tapeKinds={overall:true,rooms:true,heights:true,walls:false,doors:false,windows:false}
let tapeScene=null,tapeLines=null,tapeCaps=null,tapeBar=null,tapeLayer=null,tapeSel=null
let tapeRoom=null,tapeTaken=[]
let tapeKey='',tapeFramed='',tapeCapped='',tapeCands=[],tapePool=[]
const tapeV=new T.Vector3(),tapeW=new T.Vector3(),tapeColour=new T.Color(),tapePlane=new T.Plane(),tapeClip=new T.Vector4(),tapeFar=new T.Vector4(),tapeProjection=new T.Matrix4()
let tapeCutY=null
const tapeStyle=document.createElement('style')
tapeStyle.textContent=`
#tapebar{position:fixed;top:96px;left:50%;right:auto;bottom:auto;transform:translateX(-50%);z-index:9;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;box-sizing:border-box;width:max-content;max-width:min(calc(100vw - 20px),660px);padding:7px 9px;pointer-events:auto}
#tapebar select,#tapebar button{height:30px;font:600 12px/1 system-ui,-apple-system,"Segoe UI",sans-serif;color:#35231f;background:#f3ece1;border:0;border-radius:8px;padding:0 11px;white-space:nowrap}
#tapebar select{max-width:min(290px,62vw);padding-right:8px}
#tapebar button{cursor:pointer;gap:6px}
#tapebar button:hover{background:#e9dccb}
#tapebar button[aria-pressed="true"]{background:#7a2430;color:#fff}
#tapebar .tape-row{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;flex:1 1 100%}
#tapebar .tape-row button{--c:#35231f;background:none;box-shadow:inset 0 0 0 1px #35231f40;color:#6b5650}
#tapebar .tape-row button i{width:9px;height:9px;border-radius:50%;background:var(--c);opacity:.35}
#tapebar .tape-row button[aria-pressed="true"]{background:#fff;color:#35231f;box-shadow:inset 0 0 0 1.5px var(--c)}
#tapebar .tape-row button[aria-pressed="true"] i{opacity:1}
#tapebar button:focus-visible,#tapebar select:focus-visible{outline:2px solid #7a2430;outline-offset:2px}
#tapebar p:empty{display:none}
#tapebar p{flex:1 1 100%;margin:0;text-align:center;font:600 13px/18px system-ui,-apple-system,sans-serif}
#tapelabels{position:fixed;inset:0;z-index:4;overflow:hidden;pointer-events:none;font:600 12px/15px system-ui,-apple-system,"Segoe UI",sans-serif}
#tapelabels div{position:absolute;left:0;top:0;padding:3px 9px;background:#fff;font-variant-numeric:tabular-nums;white-space:pre;box-shadow:0 1px 3px #0004;will-change:transform}
body.tour #tapebar,body.tour #tapelabels{display:none!important}
@media (max-width:600px){#tapebar{width:calc(100vw - 20px);gap:5px}#tapebar select{flex:1 1 100%;max-width:none}#tapebar .tape-row button{padding:0 8px}}
`
document.head.append(tapeStyle)

// The sheet the tape reads: a sheet id, 'overall', or the floor under the visitor.
function tapeResolve(){
 if(tapeSheet==='auto')return mode==='walk'?tapeFloor()||'overall':'overall'
 if(tapeSheet==='floor')return tapeFloor()||'overall'
 return tapeSheet
}
// The floor the visitor stands on: the nearest level whose view holds the camera. 'site' only when nothing else does.
function tapeFloor(){
 const p=camera.position,want=p.y-1.65
 let best=null,gap=Infinity,site=null
 for(const s of SHEETS){
  if(!s.view)continue
  const [a,b,c,d]=tapeRect(s.view)
  if(p.x<a-1||p.x>c+1||p.z<b-1||p.z>d+1)continue
  if(s.id==='site'){site=s;continue}
  const g=Math.abs((s.y||0)-want)
  if(g<gap){gap=g;best=s}
 }
 return (best||site)?.id||null
}
function tapeShown(r){
 return r==='overall'?SHEETS.filter(s=>s.id==='site'||s.id==='deck'):SHEETS.filter(s=>s.id===r)
}
function tapeRect(q){return [Math.min(q[0],q[2]),Math.min(q[1],q[3]),Math.max(q[0],q[2]),Math.max(q[1],q[3])]}
function tapePoly(pts,x,z){
 let hit=false
 for(let i=0,j=pts.length-1;i<pts.length;j=i++){
  const [a,b]=pts[i],[e,f]=pts[j]
  if((b>z)!==(f>z)&&x<(e-a)*(z-b)/(f-b)+a)hit=!hit
 }
 return hit
}
function tapeIn(r,q,x,z){return x>=q[0]&&x<=q[2]&&z>=q[1]&&z<=q[3]&&(!r.poly||tapePoly(r.poly,x,z))}
function tapeApart(q,x,z){return Math.hypot(Math.max(q[0]-x,0,x-q[2]),Math.max(q[1]-z,0,z-q[3]))}
// The room corner (0 to 3) that lies closest to the way the camera faces.
function tapeCorner(q){
 const p=camera.position,f=camera.getWorldDirection(tapeW),fl=Math.hypot(f.x,f.z)||1
 const cs=[[q[0]+.2,q[1]+.2],[q[2]-.2,q[1]+.2],[q[0]+.2,q[3]-.2],[q[2]-.2,q[3]-.2]]
 let best=0,score=-Infinity
 cs.forEach(([x,z],i)=>{
  const dx=x-p.x,dz=z-p.z,l=Math.hypot(dx,dz)||1,v=(dx*f.x+dz*f.z)/(l*fl)
  if(v>score){score=v;best=i}
 })
 return best
}

// Where the view is cut open, or null: from outside, with one floor chosen.
function tapeCutAt(){
 if(!tapeOn||!tapeOpen||mode==='walk'||document.body.classList.contains('tour'))return null
 const y=SHEETS.find(s=>s.id===tapeResolve())?.cut??null
 return y!==null&&camera.position.y>y+.5?y:null
}
// Called before the scene is drawn. Turns the view to a floor when it is chosen, and sets the cut.
function tapeCut(){
 const at=tapeOn&&mode!=='walk'?mode+tapeResolve():''
 if(at&&at!==tapeFramed)tapeFrame(tapeResolve())
 tapeFramed=at
 tapeCutY=tapeCutAt()
}
// The cut: the near limit of the view is laid along a level plane, as a mirror does it, so that nothing above is drawn. Clipping planes would do the
// same, but Three.js prepares every material again for them, which takes many seconds.
scene.onBeforeRender=(_,__,c)=>{
 if(tapeCutY===null||c!==camera)return
 tapeProjection.copy(c.projectionMatrix)
 tapePlane.setComponents(0,-1,0,tapeCutY).applyMatrix4(c.matrixWorldInverse)
 const e=c.projectionMatrix.elements,q=tapeClip.set(tapePlane.normal.x,tapePlane.normal.y,tapePlane.normal.z,tapePlane.constant),f=tapeFar.set((Math.sign(q.x)+e[8])/e[0],(Math.sign(q.y)+e[9])/e[5],-1,(1+e[10])/e[14])
 q.multiplyScalar(2/q.dot(f));e[2]=q.x;e[6]=q.y;e[10]=q.z+1;e[14]=q.w
}
scene.onAfterRender=(_,__,c)=>{if(tapeCutY!==null&&c===camera)c.projectionMatrix.copy(tapeProjection)}
// Moves the camera so that the whole floor fits in the view.
function tapeFrame(id){
 const s=SHEETS.find(s=>s.id===id);if(!s?.cut)return
 const [a,b,c,d]=tapeRect(s.view),t=Math.tan(camera.fov*Math.PI/360),plan=mode==='plan',far=1.25*Math.max((d-b)/2/t,(c-a)/2/t/camera.aspect)+(plan?0:6)
 controls.target.set((a+c)/2,s.y,(b+d)/2)
 camera.position.copy(controls.target).addScaledVector(plan?tapeV.set(0,1,.00003):tapeV.set(0,.86,.51),Math.max(far,controls.minDistance));controls.update()
}

// Adds a dimension between a and b (x, z pairs), drawn off metres to the side, at height y, in the colour of its kind.
// Ticks sit at both ends; ext adds extension lines back to the measured points.
// Returns the middle of the line and its length, or null.
function tapeDim(seg,kind,a,b,off,y,ext){
 if(!a||!b)return null
 const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)
 if(len<.02)return null
 const ux=dx/len,uz=dz/len,across=Math.abs(ux)>=Math.abs(uz),k=Math.min(.1,len*.2)
 // A run along x is offset along z, and a run along z along x.
 const px=across?0:1,pz=across?1:0,o=off||0,s=o<0?-1:1
 const tx=(ux+px)*k,tz=(uz+pz)*k
 const A=[a[0]+px*o,a[1]+pz*o],B=[b[0]+px*o,b[1]+pz*o]
 const line=(p,q)=>tapeSeg(seg,kind,p[0],y,p[1],q[0],y,q[1])
 line(A,B)
 for(const P of [A,B])line([P[0]-tx,P[1]-tz],[P[0]+tx,P[1]+tz])
 if(ext){
  for(const P of [a,b])line([P[0]+px*s*.1,P[1]+pz*s*.1],[P[0]+px*(o+s*.3),P[1]+pz*(o+s*.3)])
 }
 return [(A[0]+B[0])/2,(A[1]+B[1])/2,len]
}
function tapeSeg(seg,kind,...p){seg.p.push(...p);const c=tapeColour.set(kindColour[kind]);seg.c.push(c.r,c.g,c.b,c.r,c.g,c.b)}
// A vertical dimension with ticks at both ends.
function tapeVert(seg,kind,x,z,y0,y1){
 tapeSeg(seg,kind,x,y0,z,x,y1,z)
 for(const y of [y0,y1]){tapeSeg(seg,kind,x-.09,y-.05,z,x+.09,y+.05,z);tapeSeg(seg,kind,x,y-.05,z-.09,x,y+.05,z+.09)}
}
// Which side of a wall the camera is on: 1 the far face (larger x or z), -1 the near one.
function tapeSide(o){return (o.ax?camera.position.x:camera.position.z)>(o.c[0]+o.c[1])/2?1:-1}
// A door or window: its width over the opening and its height beside it. On foot they stand on the face of the wall one looks at.
function tapeOpening(seg,cands,o,side){
 const kind=o.t==='W'?'windows':'doors',mid=(o.c[0]+o.c[1])/2,walk=side!==0,face=side>0?o.c[1]+.08:side<0?o.c[0]-.08:mid,at=u=>o.ax?[face,u]:[u,face]
 const y0=o.y+(o.sill||0),y1=y0+o.h,top=walk?y1+.2:Math.min(o.y+2,y1),[u0,u1]=o.u,um=(u0+u1)/2
 tapeDim(seg,kind,at(u0),at(u1),0,top,false)
 if(walk){
  for(const u of o.u){const [x,z]=at(u);tapeSeg(seg,kind,x,y1+.03,z,x,top+.1,z)}
  const [x,z]=at(u1+.18);tapeVert(seg,kind,x,z,y0,y1)
  for(const y of [y0,y1]){const p=at(u1+.02),q=at(u1+.27);tapeSeg(seg,kind,p[0],y,p[1],q[0],y,q[1])}
 }
 const [x,z]=at(um),name=(o.t==='W'?'Window ':'Door ')+(o.tag||'')
 cands.push({p:[x,top,z],t:`${name.trim()}\n${size(o.w)} × ${size(o.h)}${walk&&o.sill?'\nSill '+size(o.sill):''}`,k:kind,pr:2,far:Infinity,len:o.w,min:20})
}

// Builds the lines and the label list. rooms: {i, r, q, cur} for a single sheet, already filtered; opens and runs: {o, side}.
function tapeBuild(shown,rooms,corner,opens,runs){
 const seg={p:[],c:[]},cands=[],walk=mode==='walk',far=walk?14:Infinity,on=tapeKinds
 for(const s of shown){
  const y=(s.y||0)+.06
  if(on.rooms&&shown.length===1)for(const {name,rect:[x,z,X,Z]} of s.zones||[]){
   for(const [a,b,c,d] of [[x,z,X,z],[X,z,X,Z],[X,Z,x,Z],[x,Z,x,z]])tapeSeg(seg,'rooms',a,y,b,c,y,d)
   cands.push({p:[(x+X)/2,y,z+(Z-z)*.25],t:name+'\n'+size(X-x)+' x '+size(Z-z),k:'rooms',pr:0,far,len:Math.max(X-x,Z-z),min:44})
  }
  if(on.overall)for(const d of s.dims||[]){
   if(d.chain)continue // The openings have their own lines here.
   const m=tapeDim(seg,'overall',d.a,d.b,d.off,y,true)
   if(m)cands.push({p:[m[0],y,m[1]],t:(d.label?d.label+' ':'')+size(m[2]),k:'overall',pr:0,far,len:m[2],min:14})
  }
  if(on.heights)for(const h of s.heights||[]){
   // On foot each room shows its own height.
   if(h.y0==null||h.y1==null||walk&&/ceiling|dome/.test(h.label))continue
   tapeVert(seg,'heights',h.x,h.z,h.y0,h.y1)
   cands.push({p:[h.x,(h.y0+h.y1)/2,h.z],t:(h.label?h.label+' ':'')+size(h.y1-h.y0),k:'heights',pr:0,far})
  }
 }
 if(shown.length===1){
  for(const {r,q,cur} of rooms){
   const sy=r.y??shown[0].y??0,fy=sy+.06
   const w=r.w??q[2]-q[0],d=r.d??q[3]-q[1],h=r.h||0
   if(cur&&corner>=0&&h){
    // On foot: along the two walls one looks at, and up the corner between them.
    const x=corner%2?q[2]-.14:q[0]+.14,z=corner>1?q[3]-.14:q[1]+.14,wy=sy+Math.min(2.45,h-.5)
    if(on.rooms){
     const m=tapeDim(seg,'rooms',[q[0],z],[q[2],z],0,wy,false),n=tapeDim(seg,'rooms',[x,q[1]],[x,q[3]],0,wy,false)
     if(m)cands.push({p:[m[0],wy,m[1]],t:size(m[2]),k:'rooms',pr:0,far:Infinity})
     if(n)cands.push({p:[n[0],wy,n[1]],t:size(n[2]),k:'rooms',pr:0,far:Infinity})
    }
    if(on.heights){tapeVert(seg,'heights',x,z,fy,sy+h);cands.push({p:[x,sy+1.2,z],t:'Ceiling '+size(h),k:'heights',pr:0,far:Infinity})}
    continue
   }
   if(!walk){
    if(on.rooms){tapeDim(seg,'rooms',[q[0],q[3]-.35],[q[2],q[3]-.35],0,fy,false);tapeDim(seg,'rooms',[q[0]+.35,q[1]],[q[0]+.35,q[3]],0,fy,false)}
    if(on.heights&&!on.rooms&&h){cands.push({p:[(q[0]+q[2])/2,sy+.3,(q[1]+q[3])/2],t:(r.outside?'Height ':'Ceiling ')+size(h),k:'heights',pr:2,far:Infinity,len:Math.sqrt(w*d),min:44});continue}
   }
   if(on.rooms)cands.push({
    p:[(q[0]+q[2])/2,sy+(walk?1.3:.3),(q[1]+q[3])/2],
    t:`${r.name||'Room'}\n${size(w)} × ${size(d)}\n${sq(r.area??w*d)}${on.heights&&h?(r.outside?', height ':', ceiling ')+size(h):''}`,
    k:'rooms',pr:cur?1:2,far:Infinity,len:Math.sqrt(w*d),min:44
   })
  }
  for(const {o,side} of opens){
   if(on[o.t==='W'?'windows':'doors'])tapeOpening(seg,cands,o,side)
   // The thickness of the wall shows in the side of a doorway.
   if(walk&&on.walls&&o.t!=='W'){const u=o.u[0]+.1,m=tapeDim(seg,'walls',o.ax?[o.c[0],u]:[u,o.c[0]],o.ax?[o.c[1],u]:[u,o.c[1]],0,o.y+1,false);if(m)cands.push({p:[m[0],o.y+1,m[1]],t:size(m[2])+' thick',k:'walls',pr:3,far:6})}
  }
  const here=rooms.find(o=>o.cur)?.q
  for(const {o,side} of runs){
   const face=side>0?o.c[1]+.1:side<0?o.c[0]-.1:(o.c[0]+o.c[1])/2,y=side?o.y+Math.min(2.75,(o.h||3)-.3):shown[0].cut??o.y+2,at=(u,v)=>o.ax?[v,u]:[u,v]
   tapeDim(seg,'walls',at(o.u[0],face),at(o.u[1],face),0,y,false)
   let u=(o.u[0]+o.u[1])/2
   if(side&&here){const k=o.ax?1:0,p=Math.max(o.u[0],here[k]),q=Math.min(o.u[1],here[k+2]);if(q>p)u=(p+q)/2} // on the part one sees
   else if(!side){const e=.3;for(const c of o.c){const v=c+(c===o.c[0]?-e:e),p=at(u,c),q=at(u,v);tapeSeg(seg,'walls',p[0],y,p[1],q[0],y,q[1])}}
   const [x,z]=at(u,face);cands.push({p:[x,y,z],t:`Wall ${size(o.l)} long\n${size(o.t)} thick${o.h&&side?', '+size(o.h)+' high':''}`,k:'walls',pr:2,far:Infinity,len:o.l,min:60})
  }
 }
 return {seg,cands}
}
function tapeSet(seg){
 tapeLines.geometry.dispose()
 const g=new LineSegmentsGeometry()
 if(seg.p.length){g.setPositions(seg.p);g.setColors(seg.c)}
 tapeLines.geometry=g;tapeLines.visible=seg.p.length>0
}
// The cut faces of the walls, filled in, as on a plan.
function tapeFill(id){
 if(id===tapeCapped)return
 tapeCapped=id
 if(tapeCaps){tapeScene.remove(tapeCaps);tapeCaps.dispose()}
 tapeCaps=null
 const s=SHEETS.find(s=>s.id===id),list=s?.caps??s?.walls;if(!list?.length)return
 const g=tapeFill.g??=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),m=tapeFill.m??=new T.MeshBasicMaterial({color:0x34504a,toneMapped:false,fog:false,depthTest:false,depthWrite:false}),t=new T.Matrix4()
 tapeCaps=new T.InstancedMesh(g,m,list.length);tapeCaps.frustumCulled=false
 list.forEach(([a,b,c,d],i)=>tapeCaps.setMatrixAt(i,t.makeScale(c-a,1,d-b).setPosition((a+c)/2,s.cut-.004,(b+d)/2)))
 tapeScene.add(tapeCaps)
}
function tapeEnsure(){
 if(tapeScene)return
 tapeScene=new T.Scene()
 tapeLines=new LineSegments2(new LineSegmentsGeometry(),new LineMaterial({vertexColors:true,linewidth:1.7,toneMapped:false,fog:false}))
 tapeLines.renderOrder=20
 tapeLines.frustumCulled=false
 tapeScene.add(tapeLines)
}
// Draws the lines over the picture of the model, which leaves its depth behind.
function tapeRender(){
 const auto=renderer.autoClear;renderer.autoClear=false
 renderer.render(tapeScene,camera);renderer.autoClear=auto
}

// The panel and the label layer, made when the tape first turns on.
function tapeUI(){
 if(tapeBar)return
 tapeLayer=document.createElement('div')
 tapeLayer.id='tapelabels'
 document.body.append(tapeLayer)
 tapeBar=document.createElement('div')
 tapeBar.id='tapebar'
 tapeBar.className='panel'
 tapeBar.setAttribute('role','group');tapeBar.setAttribute('aria-label','Measurements')
 tapeSel=document.createElement('select')
 tapeSel.setAttribute('aria-label','What to measure')
 tapeSel.append(new Option('Overall sizes','overall'),new Option('This floor','floor'),...SHEETS.map(s=>new Option(s.title,s.id)))
 tapeSel.onchange=()=>{tapeSheet=tapeSel.value;invalidate()}
 const button=(text,run,data)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=run;Object.assign(b.dataset,data);return b}
 const unit=on=>()=>{feet=on;tapeUIText();invalidate()}
 const plan=button('2D plan',()=>{const r=tapeResolve();openMeasured(r==='overall'?'site':r)},{act:'plan'})
 const row=document.createElement('div');row.className='tape-row'
 row.append(button('All',()=>{const on=!KINDS.every(([k])=>tapeKinds[k]);for(const [k] of KINDS)tapeKinds[k]=on;tapeUIText();invalidate()},{kind:'all'}),
  ...KINDS.map(([id,name,c])=>{const b=button(name,()=>{tapeKinds[id]=!tapeKinds[id];tapeUIText();invalidate()},{kind:id});b.style.setProperty('--c',c);b.prepend(document.createElement('i'));return b}))
 tapeRoom=document.createElement('p');tapeRoom.setAttribute('aria-live','polite')
 tapeBar.append(tapeSel,button('Feet',unit(true),{feet:1}),button('Metres',unit(false),{feet:0}),button('Cut open',()=>{tapeOpen=!tapeOpen;tapeUIText();invalidate()},{act:'cut'}),plan,row,tapeRoom)
 document.body.append(tapeBar)
}
function tapeUIText(){
 if(!tapeBar)return
 const press=(q,on)=>{for(const b of tapeBar.querySelectorAll(q))b.setAttribute('aria-pressed',String(!!on(b)))}
 press('[data-feet]',b=>(b.dataset.feet==='1')===feet)
 press('[data-kind]',b=>b.dataset.kind==='all'?KINDS.every(([k])=>tapeKinds[k]):tapeKinds[b.dataset.kind])
 press('[data-act=cut]',()=>tapeOpen)
 const r=tapeResolve(),s=SHEETS.find(s=>s.id===r)
 tapeBar.querySelector('[data-act=cut]').hidden=mode==='walk'||!s?.cut
 tapeBar.querySelector('[data-act=cut]').style.display=mode==='walk'||!s?.cut?'none':''
 tapeSel.value=tapeSheet==='auto'?r:tapeSheet
}

// Moves the labels to their projected points. Hides labels behind the camera, off screen, over a label already placed, or too large for the thing they measure.
function tapePlace(){
 camera.updateMatrixWorld()
 const p=camera.position,pl=[],sight=innerHeight/2/Math.tan(camera.fov*Math.PI/360)
 for(const c of tapeCands){
  tapeV.set(c.p[0],c.p[1],c.p[2])
  const d=tapeV.distanceTo(p)
  if(d>c.far||c.min&&c.len*sight/d<c.min)continue
  tapeW.copy(tapeV).applyMatrix4(camera.matrixWorldInverse)
  if(tapeW.z>=-camera.near)continue
  tapeV.project(camera)
  const sx=(tapeV.x+1)/2*innerWidth,sy=(1-tapeV.y)/2*innerHeight
  if(sx<0||sx>innerWidth||sy<0||sy>innerHeight)continue
  const lines=c.t.split('\n')
  const w=Math.max(...lines.map(l=>l.length))*7.4+20,half=Math.min(w/2+6,innerWidth/2)
  // A label at the edge of the screen moves in, so it is never cut off.
  pl.push({c,sx:clamp(sx,half,innerWidth-half),sy,d,w,h:lines.length*15+8})
 }
 pl.sort((a,b)=>a.c.pr-b.c.pr||a.d-b.d)
 const boxes=[...tapeTaken],keep=[]
 for(const o of pl){
  if(keep.length>=70)break
  const b=[o.sx-o.w/2-3,o.sy-o.h/2-3,o.sx+o.w/2+3,o.sy+o.h/2+3]
  if(boxes.some(k=>b[0]<k[2]&&b[2]>k[0]&&b[1]<k[3]&&b[3]>k[1]))continue
  boxes.push(b)
  keep.push(o)
 }
 keep.forEach((o,i)=>{
  let el=tapePool[i]
  if(!el){
   el=document.createElement('div')
   tapeLayer.append(el)
   tapePool.push(el)
  }
  if(el.tt!==o.c.t){
   el.tt=o.c.t
   el.textContent=o.c.t
   el.style.color=kindColour[o.c.k];el.dataset.of=o.c.k
   el.style.borderRadius=o.c.t.includes('\n')?'9px':'999px'
  }
  el.style.transform=`translate(${o.sx.toFixed(1)}px,${o.sy.toFixed(1)}px) translate(-50%,-50%)`
  el.style.display=''
 })
 for(let i=keep.length;i<tapePool.length;i++)tapePool[i].style.display='none'
}

// Called from frame() right after draw(). Returns at once when off. Rebuilds the lines only when the
// shown sheet, unit, mode, current room, nearby rooms or the room corner change; otherwise only labels move.
function drawTape(){
 if(!tapeOn)return
 tapeEnsure()
 if(document.body.classList.contains('tour'))return
 const r=tapeResolve(),shown=tapeShown(r),p=camera.position,walk=mode==='walk'
 // Rooms of a single sheet. In walk: the room the visitor is in, and the rooms within 5 m when standing in a passage.
 const rooms=shown.length===1?(shown[0].rooms||[]).filter(r=>!r.label):[]
 // On foot the walls hide the lines behind them. From outside the lines show through the roofs.
 tapeLines.material.depthTest=walk
 const boxes=rooms.map(rm=>rm.rect?tapeRect(rm.rect):null)
 let cur=-1
 if(walk)rooms.forEach((rm,i)=>{if(cur<0&&boxes[i]&&tapeIn(rm,boxes[i],p.x,p.z))cur=i})
 const list=[]
 rooms.forEach((rm,i)=>{
  if(boxes[i]&&(!walk||i===cur||cur<0&&tapeApart(boxes[i],p.x,p.z)<=5))list.push({i,r:rm,q:boxes[i],cur:i===cur})
 })
 // On foot: the openings and walls of the room one stands in. Otherwise those close by. From outside: all of them.
 const opens=[],runs=[],one=shown.length===1?shown[0]:null,q=cur>=0?boxes[cur]:null,by=o=>{const a=o.ax?[o.c[0],o.u[0],o.c[1],o.u[1]]:[o.u[0],o.c[0],o.u[1],o.c[1]];return tapeApart(a,p.x,p.z)<9&&(!q||a[0]<q[2]+.3&&a[2]>q[0]-.3&&a[1]<q[3]+.3&&a[3]>q[1]-.3)}
 if(one&&(tapeKinds.doors||tapeKinds.windows||walk&&tapeKinds.walls))(one.opens||[]).forEach((o,i)=>{if(!walk||by(o))opens.push({i,o,side:walk?tapeSide(o):0})})
 if(one&&tapeKinds.walls)(one.runs||[]).forEach((o,i)=>{if(!walk||by(o)&&(!q||Math.min(o.u[1],q[o.ax?3:2])-Math.max(o.u[0],q[o.ax?1:0])>.4))runs.push({i,o,side:walk?tapeSide(o):0})})
 const corner=walk&&cur>=0?tapeCorner(boxes[cur]):-1
 const key=[r,feet,mode,innerWidth,innerHeight,cur,corner,list.map(o=>o.i).join(),KINDS.map(([k])=>+tapeKinds[k]).join(''),walk?[...opens,...runs].map(o=>o.i*o.side).join():''].join('|')
 if(key!==tapeKey){
  tapeKey=key
  const {seg,cands}=tapeBuild(shown,list,corner,opens,runs)
  tapeSet(seg)
  tapeCands=cands
  const c=list.find(o=>o.cur)?.r
  tapeRoom.textContent=c?`${c.name}: ${size(c.w)} × ${size(c.d)}, ${sq(c.area)}${c.h?(c.outside?', height ':', ceiling ')+size(c.h):''}`:''
  tapeUIText()
  // Labels keep clear of the panels.
  tapeTaken=[...document.querySelectorAll('header>*,footer>*,footer nav,aside,#pad,#minimap,#tapebar')].map(e=>e.getBoundingClientRect()).filter(b=>b.width).map(b=>[b.left,b.top,b.right,b.bottom])
 }
 tapeFill(tapeCutY===null?'':r)
 if(tapeLines.visible||tapeCaps)tapeRender()
 tapePlace()
}

// Turns the measurements on or off. The button, body class, panel, labels and lines follow.
function toggleTape(on=!tapeOn){
 tapeOn=!!on
 const b=$('tape')
 if(b)b.classList.toggle('active',tapeOn)
 document.body.classList.toggle('tape',tapeOn)
 if(tapeOn)tapeUI()
 if(tapeBar)tapeBar.style.display=tapeOn?'':'none'
 if(tapeLayer)tapeLayer.style.display=tapeOn?'':'none'
 tapeKey=''
 invalidate()
}
// Opens a sheet of the plans in the 3D view, from outside.
function showTape(id){tapeSheet=id==='site'?'overall':id;if(mode==='walk'||document.body.classList.contains('tour'))change('orbit');tapeFramed='';toggleTape(true);tapeUIText()}
const tapeButton=$('tape')
if(tapeButton)tapeButton.onclick=()=>toggleTape()
addEventListener('keydown',e=>{
 if(e.code!=='KeyT'||e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
 if(document.querySelector('dialog[open]')||e.target.closest?.('input,select,textarea'))return
 toggleTape()
})
// Unit changes made elsewhere refresh the panel and the labels.
window.onFeet=()=>{if(tapeOn){tapeUIText();invalidate()}}
$('measuredplans').onclick=()=>openMeasured(mode==='walk'?tapeFloor()??'site':'site')
