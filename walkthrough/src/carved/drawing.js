// The measured drawings: one dimensioned plan per floor sheet, drawn like an architect's CAD sheet.
// drBuild(S, on) returns the sheet as a standalone SVG string in metres (north up; SVG x is x, SVG y is z). on: the kinds of measurement to show.
// openMeasured(id) opens the dialog: sheet tabs, feet or metres, kinds of measurement, zoom and pan, schedules, download and print.
// Helpers start with dr or DR so they do not clash with the navigation code.

const DR_INK='#1c1c1c', DR_RED='#a3201d', DR_BLUE='#4f6d7a', DR_SLAB='#f3ece1', DR_FONT='Arial, Helvetica, sans-serif'
const DR_MAXFS=.62, DR_MINFS=.16
const DR_TONE={col:DR_INK,halo:'#fff'}

// Round a number for SVG output.
const drN=v=>+(+v).toFixed(3)

// Escape text for SVG and HTML.
function drEsc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}

// Rough width in metres of a line of text at font size f. Capitals count wide, so text that fits here fits on the sheet.
function drTw(s,f){
 let w=0
 for(const c of String(s)){
  w+=c==' '?.28:/[A-Z]/.test(c)?.7:/[0-9]/.test(c)?.56:c=='"'?.36:c=="'"?.2:/[.,:]/.test(c)?.28:c=='-'?.34:.56
 }
 return w*f*1.05
}

// A polyline in drawing ink, or any colour.
function drLine(pts,sw,col){
 return `<path d="M${pts.map(p=>drN(p[0])+' '+drN(p[1])).join('L')}" fill="none" stroke="${col}" stroke-width="${drN(sw)}"/>`
}

// A filled or outlined rectangle given as [x0,z0,x1,z1].
function drRect(r,fill,stroke,sw){
 const x=Math.min(r[0],r[2]),y=Math.min(r[1],r[3])
 return `<rect x="${drN(x)}" y="${drN(y)}" width="${drN(Math.abs(r[2]-r[0]))}" height="${drN(Math.abs(r[3]-r[1]))}" fill="${fill}" stroke="${stroke}" stroke-width="${drN(sw||0)}"/>`
}

// The two diagonals of a rectangle, the mark of a shaft or a lift.
function drCross(r,sw){return drLine([[r[0],r[1]],[r[2],r[3]]],sw,DR_INK)+drLine([[r[2],r[1]],[r[0],r[3]]],sw,DR_INK)}

// Text on the drawing: red or blue text gets a white halo so it reads over walls and hatching.
function drText(t,x,y,fs,col,rot,halo){
 return `<text x="${drN(x)}" y="${drN(y)}" font-size="${drN(fs)}" fill="${col}" stroke="${halo||'#fff'}" stroke-width="${drN(fs*.28)}" stroke-linejoin="round" paint-order="stroke" text-anchor="middle" dominant-baseline="central"${rot?` transform="rotate(${rot} ${drN(x)} ${drN(y)})"`:''}>${drEsc(t)}</text>`
}

// Plain text for the title block and key.
function drTxt(t,x,y,fs,anchor,bold){
 return `<text x="${drN(x)}" y="${drN(y)}" font-size="${drN(fs)}" fill="${DR_INK}" text-anchor="${anchor||'start'}" dominant-baseline="central"${bold?' font-weight="700"':''}>${drEsc(t)}</text>`
}

// True when a point is inside a polygon (ray casting).
function drInPoly(poly,x,y){
 let inside=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j]
  if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]) inside=!inside
 }
 return inside
}

// True when all four corners of a box are inside the polygon.
function drCornersIn(poly,q){return [[q.x0,q.y0],[q.x1,q.y0],[q.x0,q.y1],[q.x1,q.y1]].every(p=>drInPoly(poly,p[0],p[1]))}

// True when a box touches another placed label (with a small gap).
function drClash(q,placed,p){
 const m=p===undefined?.05:p
 return placed.some(o=>q.x0<o.x1+m&&q.x1>o.x0-m&&q.y0<o.y1+m&&q.y1>o.y0-m)
}

// The area to draw: the building, its rooms, walls and dimension lines, with a margin.
function drBounds(S){
 let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9
 const add=(x,z)=>{if(!isFinite(x)||!isFinite(z)) return;x0=Math.min(x0,x);z0=Math.min(z0,z);x1=Math.max(x1,x);z1=Math.max(z1,z)}
 const addR=r=>{add(Math.min(r[0],r[2]),Math.min(r[1],r[3]));add(Math.max(r[0],r[2]),Math.max(r[1],r[3]))}
 if(S.view) addR(S.view)
 for(const k of ['slabs','walls','low','windows','doors','ducts','leaves','lifts','treads']){for(const r of (S[k]||[])) addR(r)}
 for(const l of (S.lines||[])){for(const p of l.pts) add(p[0],p[1])}
 for(const p of (S.pillars||[])){add(p[0]-p[2]/2,p[1]-p[2]/2);add(p[0]+p[2]/2,p[1]+p[2]/2)}
 for(const r of (S.rooms||[])){
  if(r.rect) addR(r.rect)
  for(const p of (r.poly||[])) add(p[0],p[1])
 }
 for(const d of (S.dims||[])){
  // a dimension line and room for its text beyond it
  const s=(d.off||0)<0?-1:1, o=(d.off||0)+s*1.2
  if(drDimRun(d)=='x'){add(d.a[0],d.a[1]+o);add(d.b[0],d.a[1]+o)}
  else {add(d.a[0]+o,d.a[1]);add(d.a[0]+o,d.b[1])}
 }
 for(const h of (S.heights||[])) add(h.x,h.z)
 if(x0>x1){x0=0;z0=0;x1=10;z1=10}
 return [x0-1.4,z0-1.4,x1+1.4,z1+1.4]
}

// A dimension runs along x when it is wider than it is deep, else along z.
function drDimRun(d){return Math.abs(d.b[0]-d.a[0])>=Math.abs(d.b[1]-d.a[1])?'x':'z'}

// One dimension: extension lines, the dimension line with ticks, and its size as text.
// The line sits exactly at off from the run, on the side of off.
function drDim(d,fs,tk){
 const red=d.col||DR_RED, gp=.15, ov=.35
 const off=d.off||0, sg=off<0?-1:1, ax=d.a[0], az=d.a[1], bx=d.b[0], bz=d.b[1]
 const along=drDimRun(d)=='x'
 const len=along?Math.abs(bx-ax):Math.abs(bz-az)
 const txt=(d.label?d.label+' ':'')+size(len)
 // In the chain of openings a short stretch gets smaller figures, or none when they cannot fit.
 if(d.chain){fs=Math.min(.42,len*.92/drTw(txt,1));tk=.16}
 // A short stretch of a wall gets smaller figures, so that neighbours do not run into each other.
 else if(!d.label) fs=Math.min(fs,Math.max(.3,len*.92/drTw(txt,1)))
 const show=fs>=.13, tw=drTw(txt,fs)
 let svg='',boxes=[]
 if(along){
  const z=az+off, ty=z+sg*(gp+fs*.6), mx=(ax+bx)/2
  svg+=drLine([[ax,az+sg*gp],[ax,z+sg*ov]],.025,red)
  svg+=drLine([[bx,bz+sg*gp],[bx,z+sg*ov]],.025,red)
  svg+=drLine([[ax,z],[bx,z]],.03,red)
  svg+=drLine([[ax-tk/2,z+tk/2],[ax+tk/2,z-tk/2]],.05,red)+drLine([[bx-tk/2,z+tk/2],[bx+tk/2,z-tk/2]],.05,red)
  if(show) svg+=drText(txt,mx,ty,fs,red,0)
  boxes.push({x0:mx-tw/2,x1:mx+tw/2,y0:ty-fs*.6,y1:ty+fs*.6})
 } else {
  const x=ax+off, tx=x+sg*(gp+fs*.6), my=(az+bz)/2
  svg+=drLine([[ax+sg*gp,az],[x+sg*ov,az]],.025,red)
  svg+=drLine([[bx+sg*gp,bz],[x+sg*ov,bz]],.025,red)
  svg+=drLine([[x,az],[x,bz]],.03,red)
  svg+=drLine([[x-tk/2,az+tk/2],[x+tk/2,az-tk/2]],.05,red)+drLine([[x-tk/2,bz+tk/2],[x+tk/2,bz-tk/2]],.05,red)
  if(show) svg+=drText(txt,tx,my,fs,red,-90)
  boxes.push({x0:tx-fs*.6,x1:tx+fs*.6,y0:my-tw/2,y1:my+tw/2})
 }
 return {svg,boxes}
}

// An open door leaf: a line from its hinge, and the dashed quarter circle of its swing towards the opening.
function drLeaf(l,walls,doors){
 const x0=Math.min(l[0],l[2]),z0=Math.min(l[1],l[3]),x1=Math.max(l[0],l[2]),z1=Math.max(l[1],l[3])
 const vert=z1-z0>=x1-x0
 const L=vert?z1-z0:x1-x0, t=vert?x1-x0:z1-z0
 if(L<=0) return ''
 const e1=vert?[(x0+x1)/2,z0]:[x0,(z0+z1)/2], e2=vert?[(x0+x1)/2,z1]:[x1,(z0+z1)/2]
 const nearWall=p=>walls.some(w=>p[0]>=Math.min(w[0],w[2])-.12&&p[0]<=Math.max(w[0],w[2])+.12&&p[1]>=Math.min(w[1],w[3])-.12&&p[1]<=Math.max(w[1],w[3])+.12)
 // the hinge is the end that sits on a wall
 const hinge=nearWall(e2)&&!nearWall(e1)?e2:e1
 const free=hinge===e1?e2:e1
 const u=[(free[0]-hinge[0])/L,(free[1]-hinge[1])/L]
 const pp=[-u[1],u[0]]
 // the swing turns towards the nearest opening
 let s=1
 let best=null,bd=1e9
 for(const d of doors){
  const c=[(d[0]+d[2])/2,(d[1]+d[3])/2], dd=Math.hypot(c[0]-hinge[0],c[1]-hinge[1])
  if(dd<bd){bd=dd;best=c}
 }
 if(best) s=((best[0]-hinge[0])*pp[0]+(best[1]-hinge[1])*pp[1])>=0?1:-1
 const w=[pp[0]*s,pp[1]*s]
 const p2=[hinge[0]+w[0]*L,hinge[1]+w[1]*L]
 const sweep=u[0]*w[1]-u[1]*w[0]>0?1:0
 return drLine([hinge,free],Math.max(.05,t),DR_INK)+`<path d="M${drN(free[0])} ${drN(free[1])}A${drN(L)} ${drN(L)} 0 0 ${sweep} ${drN(p2[0])} ${drN(p2[1])}" fill="none" stroke="#6f625c" stroke-width=".025" stroke-dasharray=".15 .12"/>`
}

// A window: a thin double line, drawn as an outline with two glazing lines along its length.
function drWindow(r){
 const x0=Math.min(r[0],r[2]),z0=Math.min(r[1],r[3]),x1=Math.max(r[0],r[2]),z1=Math.max(r[1],r[3])
 let s=drRect(r,'#fff',DR_INK,.03)
 if(z1-z0>=x1-x0){
  const w=x1-x0
  s+=drLine([[x0+w/3,z0],[x0+w/3,z1]],.02,DR_INK)+drLine([[x0+2*w/3,z0],[x0+2*w/3,z1]],.02,DR_INK)
 } else {
  const h=z1-z0
  s+=drLine([[x0,z0+h/3],[x1,z0+h/3]],.02,DR_INK)+drLine([[x0,z0+2*h/3],[x1,z0+2*h/3]],.02,DR_INK)
 }
 return s
}

// A line that is not a rectangle: a solid wall, a heavy outline or a thin line.
function drPolyLine(l){
 const d='M'+l.pts.map(p=>drN(p[0])+' '+drN(p[1])).join('L')+(l.close?'Z':'')
 if(l.kind=='wall') return `<path d="${d}" fill="${l.close?'#fff':'none'}" stroke="${DR_INK}" stroke-width=".12"/>`
 if(l.kind=='hull') return `<path d="${d}" fill="none" stroke="${DR_INK}" stroke-width=".16" stroke-linejoin="round"/>`
 return `<path d="${d}" fill="none" stroke="${DR_INK}" stroke-width=".05"/>`
}

// A room's box as [x0,z0,x1,z1] with its outline if it is not a rectangle.
function drRoomBox(r){
 let pts=null
 if(r.poly&&r.poly.length>2) pts=r.poly
 else if(!r.rect) return null
 let x0,z0,x1,z1
 if(pts){
  x0=Math.min(...pts.map(p=>p[0]));x1=Math.max(...pts.map(p=>p[0]))
  z0=Math.min(...pts.map(p=>p[1]));z1=Math.max(...pts.map(p=>p[1]))
 } else {
  x0=Math.min(r.rect[0],r.rect[2]);x1=Math.max(r.rect[0],r.rect[2])
  z0=Math.min(r.rect[1],r.rect[3]);z1=Math.max(r.rect[1],r.rect[3])
 }
 return {x0,z0,x1,z1,poly:pts}
}

// Where a room's label may go: its centre, or for an odd shape a grid of points inside its box.
function drCentres(R){
 const cx=(R.x0+R.x1)/2, cy=(R.z0+R.z1)/2
 if(!R.poly) return [[cx,cy]]
 const out=[[cx,cy]]
 for(const fx of [.25,.5,.75]){for(const fz of [.25,.5,.75]) out.push([R.x0+(R.x1-R.x0)*fx,R.z0+(R.z1-R.z0)*fz])}
 return out
}

// The ways to write a room's label, most detail first: name (one or two lines), size (one or two lines), area, clear height.
function drRoomCands(r,on){
 const nm=String(r.name||'').toUpperCase(), ws=nm.split(' ').filter(Boolean)
 const names=[[[nm,1]]]
 if(ws.length>1){
  // split the name where the two halves are closest in length
  let best=1,diff=1e9
  for(let i=1;i<ws.length;i++){
   const d=Math.abs(ws.slice(0,i).join(' ').length-ws.slice(i).join(' ').length)
   if(d<diff){diff=d;best=i}
  }
  names.push([[ws.slice(0,best).join(' '),1],[ws.slice(best).join(' '),1]])
 }
 const dims=on.rooms&&r.w!=null&&r.d!=null?[[[`${size(r.w)} x ${size(r.d)}`,.78]],[[`${size(r.w)} x`,.78],[size(r.d),.78]]]:[[]]
 const high=on.heights&&r.h!=null?[[`${size(r.h)} high`,.78]]:[], area=on.rooms&&r.area!=null?[[sq(r.area),.78]]:[]
 const out=[],add=(extra,bonus)=>{for(const n of names){for(const dm of dims) out.push({ls:[...n,...dm,...extra],bonus})}}
 if(area.length&&high.length) add([...area,...high],.08)
 if(area.length) add(area,.06)
 if(!area.length&&high.length) add(high,.02)
 add([],0)
 return out
}

// Set text in a block centred on (cx,cy). Rotated text reads up the page. tone: the text and halo colours.
function drBlock(ls,cx,cy,rot,tone){
 const H=ls.reduce((s,l)=>s+1.2*l.f,0)
 let y=cy-H/2,s=''
 for(const l of ls){
  s+=drText(l.t,cx,y+.6*l.f,l.f,tone.col,0,tone.halo)
  y+=1.2*l.f
 }
 return rot?`<g transform="rotate(-90 ${drN(cx)} ${drN(cy)})">${s}</g>`:s
}

// Find the largest text from the candidates that fits in the room (rw by rd) and hits no other label.
// Each candidate tries sizes from the biggest down to the minimum, flat and turned 90 degrees.
function drPlace(cands,rw,rd,centres,poly,placed,tone){
 const opts=[]
 cands.forEach((c,ci)=>{
  for(let i=0;i<=23;i++){
   const fs=+(DR_MAXFS-i*.02).toFixed(2)
   for(const rot of [0,1]){
    const ls=c.ls.map(([t,k])=>({t:String(t),f:Math.max(DR_MINFS,fs*k)}))
    const W=Math.max(...ls.map(l=>drTw(l.t,l.f)))
    const H=ls.reduce((s,l)=>s+1.2*l.f,0)
    if(W<=(rot?rd:rw)-.16&&H<=(rot?rw:rd)-.16) opts.push({ls,W,H,rot,pri:fs+(c.bonus||0)-ci*1e-4-rot*1e-6})
   }
  }
 })
 opts.sort((p,q)=>q.pri-p.pri)
 for(const o of opts){
  for(const [cx,cy] of centres){
   const q=o.rot?{x0:cx-o.H/2,x1:cx+o.H/2,y0:cy-o.W/2,y1:cy+o.W/2}:{x0:cx-o.W/2,x1:cx+o.W/2,y0:cy-o.H/2,y1:cy+o.H/2}
   if(drClash(q,placed)||(poly&&!drCornersIn(poly,q))) continue
   placed.push(q)
   return {svg:drBlock(o.ls,cx,cy,o.rot,tone||DR_TONE),box:q}
  }
 }
 return null
}

// No text fits: a small number goes in the room, and the key lists it.
function drNumber(n,R,placed,tone){
 const txt=String(n), t=tone||DR_TONE
 for(const f of [.24,.2,DR_MINFS]){
  const W=drTw(txt,f), H=1.2*f
  for(const [cx,cy] of drCentres(R)){
   const q={x0:cx-W/2,x1:cx+W/2,y0:cy-H/2,y1:cy+H/2}
   if(drClash(q,placed)||(R.poly&&!drCornersIn(R.poly,q))) continue
   placed.push(q)
   return drText(txt,cx,cy,f,t.col,0,t.halo)
  }
 }
 return drText(txt,(R.x0+R.x1)/2,(R.z0+R.z1)/2,DR_MINFS,t.col,0,t.halo)
}

// The mark and clear width of a door or window opening, beside it, on the first side with room. The first text that fits is used.
function drOpenLabel(r,texts,col,placed){
 const x0=Math.min(r[0],r[2]),z0=Math.min(r[1],r[3]),x1=Math.max(r[0],r[2]),z1=Math.max(r[1],r[3])
 const alongX=x1-x0>=z1-z0
 for(const [txt,fs] of texts){
  const tw=drTw(txt,fs), th=fs*1.2
  for(let k=0;k<3;k++){
   for(const sd of [-1,1]){
    const g=.07+k*.3
    let q,cx,cy,rot=0
    if(alongX){
     cx=(x0+x1)/2;cy=sd<0?z0-g-th/2:z1+g+th/2
     q={x0:cx-tw/2,x1:cx+tw/2,y0:cy-th/2,y1:cy+th/2}
    } else {
     cy=(z0+z1)/2;cx=sd<0?x0-g-th/2:x1+g+th/2;rot=-90
     q={x0:cx-th/2,x1:cx+th/2,y0:cy-tw/2,y1:cy+tw/2}
    }
    if(drClash(q,placed)) continue
    placed.push(q)
    return drText(txt,cx,cy,fs,col,rot)
   }
  }
 }
 return ''
}

// A dimension line inside a room, a little off the wall, with its size on the line. Only where the line and its text meet no other text.
function drInner(R,placed,col){
 const w=R.x1-R.x0, d=R.z1-R.z0, fs=Math.min(w,d)>2.6?.27:.2, tk=.12
 let svg=''
 if(R.poly||Math.min(w,d)<1.7) return svg
 for(const along of [true,false]){
  const len=along?w:d, a=along?R.x0:R.z0, b=a+len, lo=along?R.z0:R.x0, hi=along?R.z1:R.x1, txt=size(len), tw=drTw(txt,fs)
  for(const off of [.32,.55,.8]){
   let done=false
   for(const side of [lo+off,hi-off]){
    const line=along?{x0:a,x1:b,y0:side-.02,y1:side+.02}:{y0:a,y1:b,x0:side-.02,x1:side+.02}
    if(drClash(line,placed,.02)) continue
    for(const f of [.5,.32,.68]){
     const m=a+len*f, q=along?{x0:m-tw/2,x1:m+tw/2,y0:side-fs*.6,y1:side+fs*.6}:{y0:m-tw/2,y1:m+tw/2,x0:side-fs*.6,x1:side+fs*.6}
     if(drClash(q,placed)) continue
     placed.push(q)
     const P=(u,v)=>along?[u,v]:[v,u]
     svg+=drLine([P(a,side),P(b,side)],.02,col)
     for(const u of [a,b]) svg+=drLine([P(u-tk/2,side+tk/2),P(u+tk/2,side-tk/2)],.035,col)
     svg+=drText(txt,...P(m,side),fs,col,along?0:-90)
     done=true;break
    }
    if(done) break
   }
   if(done) break
  }
 }
 return svg
}

// The thickness of a wall: a short line across it with a tick on each face, and the size beside it, at the first free place along the wall.
function drThick(w,opens,placed,col){
 const [c0,c1]=w.c, txt=size(w.t), fs=.21, tw=drTw(txt,fs), P=(u,c)=>w.ax?[c,u]:[u,c]
 if(w.l<.9) return ''
 for(const f of [.5,.38,.62,.26,.74,.15,.85]){
  const u=w.u[0]+w.l*f
  if(opens.some(o=>o.ax===w.ax&&o.c[0]<c1&&o.c[1]>c0&&u>o.u[0]-.2&&u<o.u[1]+.2)) continue
  for(const s of [1,-1]){
   // The text reads across the wall, past the end of the line.
   const e0=c0-.16, e1=c1+.16, m=s>0?e1+.05+tw/2:e0-.05-tw/2
   const q=w.ax?{x0:m-tw/2,x1:m+tw/2,y0:u-fs*.6,y1:u+fs*.6}:{y0:m-tw/2,y1:m+tw/2,x0:u-fs*.6,x1:u+fs*.6}
   if(drClash(q,placed)) continue
   placed.push(q)
   let svg=drLine([P(u,e0),P(u,c0)],.02,col)+drLine([P(u,c1),P(u,e1)],.02,col)
   for(const c of [c0,c1]) svg+=drLine([P(u-.05,c-.05),P(u+.05,c+.05)],.03,col)
   return svg+drText(txt,...P(u,m),fs,col,w.ax?0:-90)
  }
 }
 return ''
}

// One line for each kind of door or window on a sheet: mark, width, height, sill, how many.
function drSchedule(S,t){
 const m=new Map()
 for(const o of (S.opens||[])){
  if(t==='W'?o.t!=='W':o.t==='W') continue
  const k=o.tag||`${size(o.w)} ${size(o.h)}`
  if(!m.has(k)) m.set(k,{tag:o.tag||'Door',w:o.w,h:o.h,sill:o.sill,way:o.way,n:0})
  m.get(k).n++
 }
 return [...m.values()].sort((p,q)=>parseInt(p.tag.slice(1)||0)-parseInt(q.tag.slice(1)||0))
}

// The wall thicknesses of a sheet as they are shown, with the number of walls and their length together.
function drWallKinds(S){
 const m=new Map()
 for(const w of (S.runs||[])){const k=size(w.t);if(!m.has(k)) m.set(k,{t:k,v:w.t,n:0,l:0});const o=m.get(k);o.n++;o.l+=w.l}
 return [...m.values()].sort((p,q)=>q.n-p.n)
}

// The sheet as an SVG string, the box it was drawn in, and the part of it that holds the plan. on: the kinds of measurement to show.
function drBuild(S,on){
 let [x0,z0,x1,z1]=drBounds(S)
 // room for the title block and the key
 const titleW=drTw(S.title||'',.9)*1.08
 const W=Math.max(x1-x0,28,titleW+20)
 x1=x0+W
 const fs=Math.min(1.1,Math.max(.3,W*.0095)), tk=Math.min(.4,Math.max(.14,W*.0065))
 const placed=[]
 let dimsSvg=''
 for(const d of (S.dims||[])){
  // The outermost chains stay where they are, whatever is shown.
  if(d.chain?!(on.doors||on.windows):!on.overall) continue
  const o=drDim(d.chain?{...d,col:kindColour.doors}:d,fs,tk)
  dimsSvg+=o.svg
  for(const q of o.boxes) placed.push(q)
 }
 let pre='',walls='',post='',labels='',open=''
 for(const r of (S.slabs||[])) pre+=drRect(r,DR_SLAB,'none',0)
 if(on.rooms) for(const zone of S.zones||[]) post+=drRect(zone.rect,'none','#ad762a',.045)
 for(const r of (S.low||[])) pre+=drRect(r,'#e6dccf',DR_INK,.05)
 for(const l of (S.lines||[])){if(l.kind=='wall') walls+=drPolyLine(l); else if(l.kind=='thin') post+=drPolyLine(l); else pre+=drPolyLine(l)}
 for(const r of (S.treads||[])) post+=drRect(r,'none',DR_INK,.025)
 for(const r of (S.ducts||[])) pre+=drRect(r,'#fff',DR_INK,.05)+drCross(r,.04)
 for(const r of (S.windows||[])) pre+=drWindow(r)
 for(const r of (S.doors||[])) pre+=drRect(r,'#fff','none',0)
 for(const r of (S.walls||[])) walls+=drRect(r,DR_INK,'none',0)
 for(const p of (S.pillars||[])) walls+=drRect([p[0]-p[2]/2,p[1]-p[2]/2,p[0]+p[2]/2,p[1]+p[2]/2],DR_INK,'none',0)
 for(const r of (S.leaves||[])) post+=drLeaf(r,S.walls||[],S.doors||[])
 for(const r of (S.lifts||[])){
  post+=drRect(r,'#fff',DR_INK,.06)+drCross(r,.04)
  const x0r=Math.min(r[0],r[2]),z0r=Math.min(r[1],r[3]),x1r=Math.max(r[0],r[2]),z1r=Math.max(r[1],r[3])
  const got=drPlace([{ls:[['LIFT',1]]}],x1r-x0r,z1r-z0r,[[(x0r+x1r)/2,(z0r+z1r)/2]],null,placed)
  if(got) labels+=got.svg
 }
 // rooms, in reading order; a room that cannot hold its text gets a number and a key entry
 const rooms=(S.rooms||[]).map(r=>({r,R:drRoomBox(r)})).filter(o=>o.R)
 rooms.sort((p,q)=>(p.R.z0-q.R.z0)||(p.R.x0-q.R.x0))
 const key=[]
 for(const {r,R} of rooms){
  // a room inside solid mass (a shrine block, say) gets light text, so it still reads
  const cx=(R.x0+R.x1)/2, cy=(R.z0+R.z1)/2
  const solid=(S.walls||[]).some(w=>cx>Math.min(w[0],w[2])&&cx<Math.max(w[0],w[2])&&cy>Math.min(w[1],w[3])&&cy<Math.max(w[1],w[3]))
  const tone=solid?{col:'#fff',halo:DR_INK}:DR_TONE
  const got=drPlace(drRoomCands(r,on),R.x1-R.x0,R.z1-R.z0,drCentres(R),R.poly,placed,tone)
  if(got) labels+=got.svg
  else {
   const n=key.length+1
   labels+=drNumber(n,R,placed,tone)
   key.push({n,name:r.name||'',size:r.w!=null&&r.d!=null?`${size(r.w)} x ${size(r.d)}`:''})
  }
 }
 // doors and windows with their marks, then sizes inside the rooms, then the thickness of the walls
 for(const o of (S.opens||[])){
  const kind=o.t==='W'?'windows':'doors'
  if(!on[kind]) continue
  const [c0,c1]=o.c,[u0,u1]=o.u, tag=o.tag||''
  open+=drOpenLabel(o.ax?[c0,u0,c1,u1]:[u0,c0,u1,c1],[[`${tag} ${size(o.w)}`.trim(),.27],[`${tag} ${size(o.w)}`.trim(),.2],[`${tag} ${size(o.w)}`.trim(),.15],...(tag?[[tag,.15]]:[])],kindColour[kind],placed)
 }
 if(on.rooms) for(const {r,R} of rooms) if(!r.outside) open+=drInner(R,placed,kindColour.rooms)
 if(on.walls) for(const w of (S.runs||[])) open+=drThick(w,S.opens||[],placed,kindColour.walls)
 // title block under the drawing
 const T=z1-.6, L=x0+.9
 let tb=drLine([[x0+.4,T],[x1-.4,T]],.08,DR_INK)
 tb+=drTxt(S.title||'',L,T+1.2,.9,'start',1)
 const sub=[S.group,S.y!=null?`Finished floor level +${size(S.y)}`:''].filter(Boolean).join('. ')
 tb+=drTxt(sub,L,T+2.2,.45)
 if(S.area) tb+=drTxt(`Covered area ${sq(S.area.covered)}, to the outside of the walls. Rooms and passages ${sq(S.area.rooms)}.`,L,T+3.05,.55,'start',1)
 tb+=drTxt('Measured from the 3D model. Rooms: clear sizes, wall face to wall face. Doors and windows: the opening in the wall.',L,T+4,.42)
 tb+=drTxt('For discussion, not for construction.',L,T+4.65,.42)
 // scale bar in the active unit
 const seg=feet?3.048:2, per=feet?10:2, unit=feet?'ft':'m'
 const sx=x1-17.4, sy=T+1.7
 tb+=drTxt('Scale',sx,T+.9,.34,'start',1)
 for(let i=0;i<4;i++) tb+=drRect([sx+i*seg,sy,sx+(i+1)*seg,sy+.3],i%2?'#fff':DR_INK,DR_INK,.04)
 for(let i=0;i<=4;i++) tb+=drTxt(i<4?String(i*per):`${i*per} ${unit}`,sx+i*seg,sy+.8,.32,'middle')
 // north arrow
 const nx=x1-2.4
 tb+=`<path d="M${drN(nx)} ${drN(T+1.3)}L${drN(nx+.55)} ${drN(T+3.3)}L${drN(nx)} ${drN(T+2.9)}L${drN(nx-.55)} ${drN(T+3.3)}Z" fill="${DR_INK}" stroke="none"/>`
 tb+=drTxt('N',nx,T+.7,.7,'middle',1)
 // key of numbered rooms, then the heights
 let y=T+5.5
 const kl=key.map(k=>`${k.n}  ${k.name}, ${k.size}`)
 const kw=Math.max(.8,...kl.map(t=>drTw(t,.34)))+.8
 const cols=Math.max(1,Math.min(4,Math.floor((W-1.8)/kw)))
 if(kl.length){
  tb+=drTxt('Key',L,y,.45,'start',1)
  y+=1.1
  kl.forEach((t,i)=>{tb+=drTxt(t,L+(i%cols)*((W-1.8)/cols),y+Math.floor(i/cols)*.55,.34)})
  y+=Math.ceil(kl.length/cols)*.55+.5
 }
 // the schedule of openings and the wall thicknesses
 const wide=(W-1.8)/6
 for(const [t,title,kind] of [['D','Doors, width x height','doors'],['W','Windows, width x height','windows']]){
  const l=on[kind]?drSchedule(S,t):[]
  if(!l.length) continue
  tb+=drTxt(title,L,y,.45,'start',1);y+=1
  l.forEach((o,i)=>{tb+=drTxt(`${o.tag}  ${size(o.w)} x ${size(o.h)}${o.sill!=null?', sill '+size(o.sill):''} (${o.n})`,L+(i%6)*wide,y+Math.floor(i/6)*.55,.34)})
  y+=Math.ceil(l.length/6)*.55+.5
 }
 const wk=on.walls?drWallKinds(S):[]
 if(wk.length){
  tb+=drTxt('Wall thickness',L,y,.45,'start',1);y+=1
  tb+=drTxt(wk.map(k=>`${k.t} (${k.n})`).join(',  '),L,y,.34);y+=1.05
 }
 const hs=on.heights?S.heights||[]:[]
 if(hs.length){
  tb+=drTxt('Vertical sizes',L,y,.45,'start',1)
  y+=1.1
  for(const h of hs){
   tb+=drTxt(`${h.label||'Height'}: ${size(h.y1-h.y0)}`,L,y,.34)
   y+=.55
  }
 }
 const bottom=y+.8
 const frame=drRect([x0+.4,z0+.4,x1-.4,bottom-.4],'none',DR_INK,.1)
 const vb=[x0,z0,W,bottom-z0]
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" class="ms-sheet" viewBox="${vb.map(v=>drN(v)).join(' ')}" width="1600" height="${Math.round(1600*vb[3]/W)}" font-family="${DR_FONT}" fill="none" stroke="none" role="img"><title>${drEsc(S.title||'Floor plan')}</title>`+
  `<rect x="${drN(x0)}" y="${drN(z0)}" width="${drN(W)}" height="${drN(vb[3])}" fill="#fff" stroke="none"/>`+
  pre+walls+post+dimsSvg+labels+open+frame+tb+`</svg>`
 return {svg,vb,plan:[x0,z0,W,T-z0]}
}

// The dialog's styles. They override the page's global button, dialog and svg rules.
const DR_CSS=`
#measured{box-sizing:border-box;width:96vw;max-width:96vw;height:94vh;max-height:94vh;margin:auto;padding:0;border:0;border-radius:14px;background:#fdfaf5;color:#35231f;font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 12px 40px #2e1a1740}
#measured::backdrop{background:#2e1a1766}
#measured .ms-wrap{box-sizing:border-box;display:flex;flex-direction:column;gap:10px;height:100%;padding:16px 18px;min-height:0}
#measured .ms-head{display:flex;align-items:center;gap:12px;flex:none}
#measured h2{flex:1;min-width:0;margin:0;font-size:19px;font-weight:650;color:#35231f;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#measured h3{margin:12px 0 4px;font-size:14px;color:#7a2430}
#measured button{float:none;box-sizing:border-box;margin:0;padding:9px 13px;border:0;border-radius:9px;background:#f3ece1;color:#35231f;font:inherit;line-height:1.2;cursor:pointer}
#measured button:hover{background:#e9dccb}
#measured button[aria-pressed="true"]{background:#7a2430;color:#fff}
#measured .ms-close{padding:6px 12px;font-size:18px}
#measured .ms-tabs{display:flex;gap:6px;flex:none;overflow-x:auto;padding:2px 0 4px;white-space:nowrap}
#measured .ms-sep{flex:none;width:1px;margin:6px 4px;background:#d8c8b8}
#measured .ms-tools{display:flex;flex-wrap:wrap;align-items:center;gap:8px;flex:none}
#measured .ms-seg{display:inline-flex;gap:4px}
#measured .ms-kinds{display:inline-flex;flex-wrap:wrap;gap:4px}
#measured .ms-kinds button{display:inline-flex;gap:7px;background:none;box-shadow:inset 0 0 0 1px #35231f40;color:#6b5650}
#measured .ms-kinds button i{width:9px;height:9px;border-radius:50%;background:var(--c);opacity:.35}
#measured .ms-kinds button[aria-pressed="true"]{background:#fff;color:#35231f;box-shadow:inset 0 0 0 1.5px var(--c)}
#measured .ms-kinds button[aria-pressed="true"] i{opacity:1}
#measured button:focus-visible{outline:2px solid #7a2430;outline-offset:2px}
#measured .ms-side dl{display:grid;grid-template-columns:1fr auto;gap:5px 10px;margin:0 0 6px;padding:11px 13px;border-radius:9px;background:#f3ece1}
#measured .ms-side dd{margin:0;text-align:right;font-weight:650;font-variant-numeric:tabular-nums}
#measured tr[data-room]{cursor:pointer}
#measured tr[data-room]:hover{background:#f3ece1}
#measured tr[data-room] button{all:unset;cursor:pointer}
#measured tr[data-room] button:focus-visible{outline:2px solid #7a2430;outline-offset:2px}
#measured tr[aria-selected="true"]{background:#e9dccb}
#measured .ms-body{flex:1 1 auto;display:flex;gap:14px;min-height:0}
#measured .ms-view{position:relative;flex:1 1 auto;min-width:0;min-height:160px;overflow:hidden;background:#fff;border-radius:10px;touch-action:none;cursor:grab;user-select:none}
#measured .ms-view.ms-drag{cursor:grabbing}
#measured .ms-view svg{display:block;width:100%;height:100%;fill:none;stroke:none;stroke-width:0}
#measured .ms-side{flex:0 0 390px;min-height:0;overflow:auto;font-size:14px}
#measured table{width:100%;border-collapse:collapse}
#measured th,#measured td{padding:6px;text-align:left;vertical-align:top;border-bottom:1px solid #e8ddd0}
#measured th{position:sticky;top:0;background:#fdfaf5;color:#7a2430;font-weight:600}
#measured td:nth-child(n+2){white-space:nowrap}
#measured ul{margin:6px 0;padding-left:18px}
#measured .ms-note{flex:none;margin:0;font-size:13px;color:#6b5650}
@media (max-width:700px){
#measured .ms-body{flex-direction:column}
#measured .ms-view{flex:1 1 58%}
#measured .ms-side{flex:0 0 auto;max-height:24vh}
}`

// The sheet shown in the dialog, and the state of its view.
let drDlg=null, drSheetId=null, drBaseVB=null, drVB=null, drShown=null
const drOn=Object.fromEntries(KINDS.map(([k])=>[k,true]))
const drPts=new Map()

// The sheet selected in the dialog, or the first one.
function drSheetNow(){return SHEETS.find(s=>s.id===drSheetId)||SHEETS[0]}

// Build the tabs: one row, with a divider between groups.
function drTabs(){
 let g=null,html=''
 for(const S of SHEETS){
  if(g!==null&&S.group!==g) html+='<span class="ms-sep" aria-hidden="true"></span>'
  g=S.group
  html+=`<button type="button" class="ms-tab" data-id="${drEsc(S.id)}" title="${drEsc(S.title)}">${drEsc(S.short||S.id)}</button>`
 }
 drDlg.querySelector('.ms-tabs').innerHTML=html
}

// Set the viewBox of the drawing. Zoom and pan change only this, so the lines stay sharp.
function drApplyVB(){
 const svg=drDlg.querySelector('.ms-view svg')
 if(svg) svg.setAttribute('viewBox',drVB.map(v=>drN(v)).join(' '))
}

// The drawing point under a screen point, and the size of one screen pixel in metres.
function drMap(view,cx,cy){
 const r=view.getBoundingClientRect(), s=Math.max(drVB[2]/r.width,drVB[3]/r.height)
 return {x:drVB[0]+drVB[2]/2+(cx-(r.left+r.width/2))*s,y:drVB[1]+drVB[3]/2+(cy-(r.top+r.height/2))*s,s}
}

// Zoom by f, keeping the drawing point under the screen point (cx,cy) still.
function drZoom(view,f,cx,cy){
 const m=drMap(view,cx,cy), base=drBaseVB, vb=drVB
 const nw=Math.min(base[2]*2,Math.max(base[2]/60,vb[2]*f))
 f=nw/vb[2]
 vb[0]=m.x-(m.x-vb[0])*f;vb[1]=m.y-(m.y-vb[1])*f;vb[2]*=f;vb[3]*=f
 drApplyVB()
}

// Pan by a movement in screen pixels.
function drPan(view,dx,dy){
 const r=view.getBoundingClientRect(), s=Math.max(drVB[2]/r.width,drVB[3]/r.height)
 drVB[0]-=dx*s;drVB[1]-=dy*s
 drApplyVB()
}

// Rows of a table in the side panel, under a heading. Nothing when there are no rows.
function drTable(title,heads,rows){return rows.length?`<h3>${title}</h3><table><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`:''}

// The side panel: areas, then every room, door, window, wall thickness and height of the sheet.
function drSide(S){
 const td=l=>l.map(v=>`<td>${v}</td>`).join(''), rooms=S.rooms||[]
 let h=''
 if(S.area) h+=`<dl><dt>Covered area, to the outside of the walls</dt><dd>${sq(S.area.covered)}</dd><dt>Rooms and passages (${rooms.length})</dt><dd>${sq(S.area.rooms)}</dd></dl>`
 if(S.floors){const sum=k=>S.floors.reduce((a,f)=>a+f[k],0);h+=drTable('Floor areas',['Floor','Covered','Rooms'],[...S.floors.map(f=>`<tr>${td([drEsc(f.title),sq(f.covered),sq(f.rooms)])}</tr>`),`<tr>${td(['<b>All floors</b>',`<b>${sq(sum('covered'))}</b>`,`<b>${sq(sum('rooms'))}</b>`])}</tr>`])}
 for(const [heading,list] of [['Marked areas within rooms and passages',S.zones],['L-shaped rooms including both parts',S.spans]]) h+=drTable(heading,['Name','Overall width','Overall depth'],(list||[]).map(({name,rect:[x,z,X,Z]})=>`<tr>${td([drEsc(name),size(X-x),size(Z-z)])}</tr>`))
 h+=drTable('Rooms',['Room','Width','Depth','Height','Area'],rooms.map((r,i)=>`<tr data-room="${i}"><td><button type="button" title="Show on the plan">${drEsc(r.name||'')}</button></td>${td([r.w==null?'-':size(r.w),r.d==null?'-':size(r.d),r.h==null?'-':size(r.h),r.area==null?'-':sq(r.area)])}</tr>`))
 h+=drTable('Doors',['Mark','Opening','Free way','No.'],drSchedule(S,'D').map(o=>`<tr>${td([o.tag,`${size(o.w)} x ${size(o.h)}`,o.way?`${size(o.way[0])} x ${size(o.way[1])}`:'-',o.n])}</tr>`))
 h+=drTable('Windows',['Mark','Opening','Sill','No.'],drSchedule(S,'W').map(o=>`<tr>${td([o.tag,`${size(o.w)} x ${size(o.h)}`,size(o.sill),o.n])}</tr>`))
 h+=drTable('Walls',['Thickness','Walls','Length together'],drWallKinds(S).map(k=>`<tr>${td([k.t,k.n,size(k.l)])}</tr>`))
 h+=drTable('Heights',['From, to','Height'],(S.heights||[]).map(o=>`<tr>${td([drEsc(o.label||'Height'),size(o.y1-o.y0)])}</tr>`))
 return h
}

// Zoom to a room and mark it.
function drFind(i){
 const R=drRoomBox(drSheetNow().rooms[i]), svg=drDlg.querySelector('.ms-view svg'), view=drDlg.querySelector('.ms-view').getBoundingClientRect()
 if(!R) return
 drDlg.querySelectorAll('[data-room]').forEach(t=>t.setAttribute('aria-selected',String(+t.dataset.room===i)))
 svg.querySelector('.ms-mark')?.remove()
 svg.insertAdjacentHTML('beforeend',`<rect class="ms-mark" x="${R.x0}" y="${R.z0}" width="${R.x1-R.x0}" height="${R.z1-R.z0}" fill="#7a2430" fill-opacity=".14" stroke="#7a2430" stroke-width=".07"/>`)
 const w=Math.max(R.x1-R.x0,(R.z1-R.z0)*view.width/view.height,3)*1.9, h=w*drBaseVB[3]/drBaseVB[2]
 drVB=[(R.x0+R.x1)/2-w/2,(R.z0+R.z1)/2-h/2,w,h]
 drApplyVB()
}

// Draw the selected sheet into the dialog, fitted to the plan; the title block and schedules are below it. The view stays where it is when only the units or the kinds change.
function drShow(){
 const S=drSheetNow(), B=drBuild(S,drOn), same=drShown===S.id&&drVB
 const moved=same&&drVB.some((v,i)=>Math.abs(v-drBaseVB[i])>1e-6)
 drBaseVB=B.plan.slice();if(!moved) drVB=B.plan.slice()
 const view=drDlg.querySelector('.ms-view')
 view.innerHTML=B.svg
 const svg=view.querySelector('svg')
 svg.removeAttribute('width');svg.removeAttribute('height')
 svg.setAttribute('preserveAspectRatio','xMidYMid meet')
 drApplyVB()
 drDlg.querySelector('h2').textContent=S.title||''
 drDlg.querySelectorAll('.ms-tab').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===S.id)))
 drDlg.querySelectorAll('.ms-seg button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.feet==='1')===!!feet)))
 drDlg.querySelectorAll('.ms-kinds button').forEach(b=>b.setAttribute('aria-pressed',String(drOn[b.dataset.kind])))
 const side=drDlg.querySelector('.ms-side'), top=drShown===S.id?side.scrollTop:0
 side.innerHTML=drSide(S);side.scrollTop=top
 drShown=S.id
}

// Download the sheet as an SVG file.
function drDownload(){
 const S=drSheetNow(), svg=drBuild(S,drOn).svg
 const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}))
 const a=document.createElement('a')
 a.href=url
 a.download=`drawing-${String(S.id).replace(/[^\w-]/g,'-')}.svg`
 document.body.appendChild(a)
 a.click()
 a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),2000)
}

// Print only the drawing, on A3 landscape, from a hidden frame.
function drPrint(){
 const S=drSheetNow(), svg=drBuild(S,drOn).svg
 const f=document.createElement('iframe')
 f.setAttribute('aria-hidden','true')
 f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden'
 f.onload=()=>{
  const w=f.contentWindow
  w.focus()
  w.print()
  setTimeout(()=>f.remove(),2000)
 }
 f.srcdoc=`<!doctype html><html><head><meta charset="utf-8"><title>${drEsc(S.title||'Drawing')}</title><style>@page{size:A3 landscape;margin:10mm}html,body{margin:0;background:#fff}svg{display:block;width:100%;height:auto}</style></head><body>${svg}</body></html>`
 document.body.appendChild(f)
}

// Build the dialog once: its markup, its styles and its controls.
function drFill(dlg){
 dlg.dataset.ready='1'
 drDlg=dlg
 dlg.setAttribute('aria-label','Measured drawings')
 if(!document.getElementById('ms-style')){
  const st=document.createElement('style')
  st.id='ms-style'
  st.textContent=DR_CSS
  document.head.appendChild(st)
 }
 dlg.innerHTML=`<div class="ms-wrap">
 <div class="ms-head"><h2>Measured drawings</h2><button type="button" class="ms-close" aria-label="Close">✕</button></div>
 <div class="ms-tabs" role="group" aria-label="Sheets"></div>
 <div class="ms-tools">
  <div class="ms-seg" role="group" aria-label="Units"><button type="button" data-feet="1" aria-pressed="false">Feet</button><button type="button" data-feet="0" aria-pressed="false">Metres</button></div>
  <div class="ms-kinds" role="group" aria-label="Measurements to show">${KINDS.map(([k,name,c])=>`<button type="button" data-kind="${k}" style="--c:${c}"><i></i>${name}</button>`).join('')}</div>
  <button type="button" class="ms-reset">Fit plan</button>
  <button type="button" class="ms-3d">Show in 3D</button>
  <button type="button" class="ms-dl">Download</button>
  <button type="button" class="ms-print">Print</button>
 </div>
 <div class="ms-body">
  <div class="ms-view" role="region" aria-label="Drawing. Scroll to zoom, drag to pan, double click to fit the plan."></div>
  <div class="ms-side"></div>
 </div>
 <p class="ms-note">Measured from the 3D model. Rooms: clear sizes, wall face to wall face. Doors and windows: the opening in the wall. For discussion, not for construction.</p>
</div>`
 const q=s=>dlg.querySelector(s)
 q('.ms-close').onclick=()=>dlg.close()
 q('.ms-tabs').onclick=e=>{
  const b=e.target.closest('button[data-id]')
  if(b){drSheetId=b.dataset.id;drShow()}
 }
 q('.ms-seg').onclick=e=>{
  const b=e.target.closest('button[data-feet]')
  if(!b) return
  feet=b.dataset.feet==='1'
  drShow()
  window.onFeet?.()
 }
 q('.ms-kinds').onclick=e=>{
  const b=e.target.closest('button[data-kind]')
  if(b){drOn[b.dataset.kind]=!drOn[b.dataset.kind];drShow()}
 }
 q('.ms-side').onclick=e=>{
  const t=e.target.closest('[data-room]')
  if(t) drFind(+t.dataset.room)
 }
 q('.ms-3d').onclick=()=>{dlg.close();showTape(drSheetId)}
 q('.ms-reset').onclick=()=>{drVB=drBaseVB.slice();drApplyVB()}
 q('.ms-dl').onclick=drDownload
 q('.ms-print').onclick=drPrint
 const view=q('.ms-view')
 view.addEventListener('pointerdown',e=>{
  drPts.set(e.pointerId,[e.clientX,e.clientY])
  view.setPointerCapture(e.pointerId)
  view.classList.add('ms-drag')
 })
 view.addEventListener('pointermove',e=>{
  const prev=drPts.get(e.pointerId)
  if(!prev) return
  const cur=[e.clientX,e.clientY]
  const other=[...drPts].find(([k])=>k!==e.pointerId)
  if(other){
   // two fingers: pinch to zoom and move the middle to pan
   const o=other[1]
   const dp=Math.hypot(prev[0]-o[0],prev[1]-o[1]), dc=Math.hypot(cur[0]-o[0],cur[1]-o[1])
   const mp=[(prev[0]+o[0])/2,(prev[1]+o[1])/2], mc=[(cur[0]+o[0])/2,(cur[1]+o[1])/2]
   if(dp>0&&dc>0) drZoom(view,dp/dc,mc[0],mc[1])
   drPan(view,mc[0]-mp[0],mc[1]-mp[1])
  } else drPan(view,cur[0]-prev[0],cur[1]-prev[1])
  drPts.set(e.pointerId,cur)
 })
 const up=e=>{
  drPts.delete(e.pointerId)
  if(!drPts.size) view.classList.remove('ms-drag')
 }
 view.addEventListener('pointerup',up)
 view.addEventListener('pointercancel',up)
 view.addEventListener('wheel',e=>{
  e.preventDefault()
  drZoom(view,Math.exp(Math.max(-200,Math.min(200,e.deltaY))*.0015),e.clientX,e.clientY)
 },{passive:false})
 view.addEventListener('dblclick',()=>{drVB=drBaseVB.slice();drApplyVB()})
 drTabs()
}

// Open the measured drawings at sheet id, or at the last sheet shown.
function openMeasured(id){
 let dlg=$('measured')
 if(!dlg){
  dlg=document.createElement('dialog')
  dlg.id='measured'
  document.body.appendChild(dlg)
 }
 if(!dlg.dataset.ready) drFill(dlg)
 if(id) drSheetId=id
 if(!drSheetId) drSheetId=SHEETS[0].id
 drShow()
 if(!dlg.open) dlg.showModal()
}
