// ---- Furnished rooms. kit.js holds the parts every room is made of; the other files in rooms/ furnish one room of each kind on the plan.
// Furniture takes no place in the light atlas (as in festival.js), so a room can change without a new bake.
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const roomList=[],roomMaterials=[],roomStuff=new Map()
// A material lit like the inside of a room. `grain` is 'wood' (photographed timber), 'weave' (cloth) or nothing. `metal` 0 to 1. `glow` is a light source.
function stuff(color,o={}){
 const key=JSON.stringify([color,o.rough,o.metal,o.grain,o.glow])
 if(!o.map&&roomStuff.has(key))return roomStuff.get(key)
 const m=o.glow?new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(o.glow)}):new T.MeshStandardMaterial({color,map:o.map??null,side:o.two?T.DoubleSide:T.FrontSide})
 if(!o.glow){m.userData.room={rough:o.rough??.6,metal:o.metal??0,grain:o.grain??''};roomMaterials.push(m)}
 if(!o.map)roomStuff.set(key,m)
 return m
}
// Shared palette, so all rooms belong to one building.
const M={
 teak:stuff(0x8a4f2b,{grain:'wood',rough:.45}),walnut:stuff(0x54301c,{grain:'wood',rough:.45}),pale:stuff(0xc79a66,{grain:'wood',rough:.55}),
 white:stuff(0xf2eee4),cream:stuff(0xe9dcc0),laminate:stuff(0xeeeae0,{rough:.35}),black:stuff(0x1d1d1f,{rough:.4}),grey:stuff(0x8b8d8e),dark:stuff(0x3b3f43),
 steel:stuff(0xc9ccce,{metal:.85,rough:.28}),chrome:stuff(0xe2e5e8,{metal:.95,rough:.12}),brassy:stuff(0xc9973f,{metal:.8,rough:.3}),copper:stuff(0xb4683a,{metal:.8,rough:.32}),iron:stuff(0x33363a,{metal:.4,rough:.5}),
 ceramic:stuff(0xf7f7f4,{rough:.14}),tile:stuff(0xdfe8e6,{rough:.2}),mirror:stuff(0xe4eef0,{metal:1,rough:.04}),water:stuff(0x5fa9b8,{rough:.05}),
 cotton:stuff(0xf4f0e6,{grain:'weave',rough:.95}),saffron:stuff(0xe08a1e,{grain:'weave',rough:.95}),maroon:stuff(0x7a2430,{grain:'weave',rough:.95}),wine:stuff(0x7a2320,{grain:'weave',rough:.95}),sage:stuff(0x8fa888,{grain:'weave',rough:.95}),blue:stuff(0x3f6ea5,{grain:'weave',rough:.95}),sky:stuff(0xa9c8d8,{grain:'weave',rough:.95}),rose:stuff(0xc9786a,{grain:'weave',rough:.95}),wool:stuff(0xe6dcc6,{grain:'weave',rough:1}),jute:stuff(0xb8935c,{grain:'weave',rough:1}),
 red:stuff(0xc0392b),yellow:stuff(0xf0b429),green:stuff(0x3f8f4f),leaf:stuff(0x3f7433),soil:stuff(0x4a3324),clayPot:stuff(0xb5623c,{rough:.85}),paper:stuff(0xf6f1e1,{rough:.9}),plastic:stuff(0x3b7fb5,{rough:.35}),
 lamp:stuff(0xfff4dc,{glow:1.35}),screen:stuff(0x9cc4dc,{glow:.55})
}
// Shapes of unit size with the base at y = 0, so a height is always the height of the underside.
const unit=(()=>{
 const up=g=>{g.translate(0,.5,0);return g},cone=(a,b,n=20)=>up(new T.CylinderGeometry(a,b,1,n))
 const ball=new T.SphereGeometry(.5,20,14),dome=new T.SphereGeometry(.5,20,10,0,pi*2,0,pi/2);dome.scale(1,2,1)
 return {cube:up(new T.BoxGeometry()),rod:cone(.5,.5,28),thin:cone(.5,.5,8),taper:cone(.36,.5),flare:cone(.5,.34),ball:up(ball),dome,face:up(new T.PlaneGeometry()),flat:new T.PlaneGeometry().rotateX(-pi/2),disc:new T.CircleGeometry(.5,32).rotateX(-pi/2)}
})()
// Light that reaches a room: each window in its walls is a bright rectangle, and lamps add theirs with r.light. Every piece of furniture gets the sum of it where
// it stands: a direction with a strength (xyz) and the total (w). light.js shades with that, so furniture is brighter towards the window and darker away from it.
function windowsOf({b,f,rect:[x0,z0,x1,z1]}){
 const all=[];for(const [ax,c0,c1,lo,hi] of sheetOf(b,f).win){
  const c=(c0+c1)/2,w=hi-lo,m=(lo+hi)/2,[p,q,r0,r1]=ax?[x0,x1,z0,z1]:[z0,z1,x0,x1];if(m<r0||m>r1)continue
  const s=Math.abs(c-p)<.3?1:Math.abs(c-q)<.3?-1:0;if(!s)continue
  const small=w<1,h=small?.75:HEAD-SILL,y=small?2.02:(HEAD+SILL)/2;all.push({x:ax?c:m,y,z:ax?m:c,nx:ax?s:0,nz:ax?0:s,area:w*h})
 }
 return all}
function lightAt(suns,bulbs,x,y,z){
 let X=0,Y=0,Z=0,W=0;const add=(dx,dy,dz,d,e)=>{X+=dx/d*e;Y+=dy/d*e;Z+=dz/d*e;W+=e}
 for(const s of suns){const dx=s.x-x,dy=s.y+.25-y,dz=s.z-z,q=dx*dx+dy*dy+dz*dz,d=Math.sqrt(q)+1e-4,cos=Math.max(.04,-(dx*s.nx+dz*s.nz)/d);add(dx,dy,dz,d,1.5*s.area*cos/(q+.8*s.area+.5))}
 for(const [u,v,w,e] of bulbs){const dx=u-x,dy=v-y,dz=w-z,q=dx*dx+dy*dy+dz*dz,d=Math.sqrt(q)+1e-4;add(dx,dy,dz,d,e/(q+.6))}
 return [X,Y,Z,W]}
const softShapes=new Map()
// A soft block (mattress, cushion, seat) with corners of radius r.
function softShape(w,h,d,r){const k=[w,h,d,r].map(v=>Math.round(v*100)).join();if(!softShapes.has(k)){const g=new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.01,h/2.01,d/2.01));g.translate(0,h/2,0);softShapes.set(k,g)}return softShapes.get(k)}
const blotMaterial=new T.MeshBasicMaterial({map:texture(128,128,c=>{const g=c.getImageData(0,0,128,128);for(let i=0;i<128;i++)for(let j=0;j<128;j++){const u=Math.max(0,Math.abs(i-63.5)/64-.62)/.38,v=Math.max(0,Math.abs(j-63.5)/64-.62)/.38,a=Math.max(0,1-Math.hypot(u,v));g.data.set([24,14,6,255*.5*a*a*(3-2*a)],(j*128+i)*4)}c.putImageData(g,0,0)}),transparent:true,depthWrite:false,toneMapped:false})
// The light a tube throws on the wall behind it.
const haloMaterial=new T.MeshBasicMaterial({color:new T.Color(.46,.49,.52),map:texture(128,64,c=>{const g=c.getImageData(0,0,128,64);for(let j=0;j<64;j++)for(let i=0;i<128;i++){const u=Math.max(0,Math.abs(i-63.5)/64-.40)/.60,v=Math.abs(j-31.5)/32,e=Math.max(0,1-Math.hypot(u,v));g.data.set([255,255,255,255*e*e*(.35+.65*e)],(j*128+i)*4)}c.putImageData(g,0,0)}),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
// Seen from inside, the day beyond a window is brighter than the room.
const dayMaterial=new T.MeshBasicMaterial({color:new T.Color(.62,.66,.68),transparent:true,opacity:.36,depthWrite:false,blending:T.AdditiveBlending})
// One room. b,f: building and storey on the plan ('e',0). rect: the room in metres [x0,z0,x1,z1]. stand and look: where a visitor arrives and what they face.
// Everything drawn by `build(r)` is in the model's metres, heights are from the room's floor.
function room(o,build){
 const mid=[(o.rect[0]+o.rect[2])/2,(o.rect[1]+o.rect[3])/2],y=floorAt(o.b,o.f,...mid)+(o.drop??0),hang=clearAt(o.b,...mid)-.03,group=new T.Group(),lots=new Map(),frames=[new T.Matrix4()],tmp=new T.Object3D(),bulbs=[]
 roomList.push(Object.assign(o,{y,group}))
 if(BAKING_ROOMS)return
 const put=(g,m,x,h,z,w,t,d,a=0,b=0,c=0)=>{
  const k=g.uuid+m.uuid;if(!lots.has(k))lots.set(k,{g,m,all:[]})
  tmp.position.set(x,h,z);tmp.scale.set(w,t,d);tmp.rotation.set(b,a,c,'YXZ');tmp.updateMatrix();lots.get(k).all.push(frames.at(-1).clone().multiply(tmp.matrix))}
 const r={o,y,hang,M,unit,stuff,put,
  light:(x,h,z,e)=>bulbs.push([...new T.Vector3(x,h,z).applyMatrix4(frames.at(-1)).toArray(),e]),
  // x,z is the centre, h the height of the underside, w (x) t (height) d (z) the size, a the turn about the vertical, b a tilt about x, c a tilt about z.
  box:(m,x,h,z,w,t,d,a,b,c)=>put(unit.cube,m,x,h,z,w,t,d,a,b,c),
  rod:(m,x,h,z,dia,t,b,c)=>put(dia<.05?unit.thin:unit.rod,m,x,h,z,dia,t,dia,0,b,c),
  taper:(m,x,h,z,dia,t)=>put(unit.taper,m,x,h,z,dia,t,dia),flare:(m,x,h,z,dia,t)=>put(unit.flare,m,x,h,z,dia,t,dia),
  ball:(m,x,h,z,w,t=w,d=w)=>put(unit.ball,m,x,h,z,w,t,d),dome:(m,x,h,z,dia,t)=>put(unit.dome,m,x,h,z,dia,t,dia),
  soft:(m,x,h,z,w,t,d,a=0,b=0,q=.05)=>put(softShape(w,t,d,q),m,x,h,z,1,1,1,a,b),
  disc:(m,x,h,z,dia)=>put(unit.disc,m,x,h,z,dia,1,dia),
  // A smooth pipe or rope through points [x,h,z].
  tube:(m,line,rad=.015)=>put(new T.TubeGeometry(new T.CatmullRomCurve3(line.map(p=>new T.Vector3(...p))),Math.max(8,line.length*6),rad,8),m,0,0,0,1,1,1),
  // A turned shape (vessel, lamp, vase) from an outline of [radius,height] pairs.
  turn:(m,x,h,z,outline,s=1)=>put(r.lathe(outline),m,x,h,z,s,s,s),lathes:new Map(),
  lathe(p){const k=p.join();if(!r.lathes.has(k))r.lathes.set(k,new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),24));return r.lathes.get(k)},
  // Picture drawn on a canvas: draw(c,w,h). `wall` hangs it upright facing +z before the turn a; `floor` lays it flat (rugs, floor patterns).
  picture:(w,h,draw,rough=.8)=>{const q=Math.min(1024,Math.max(64,Math.round(320*Math.max(w,h)))),W=Math.round(q*w/Math.max(w,h)),H=Math.round(q*h/Math.max(w,h));return stuff(0xffffff,{map:texture(W,H,c=>draw(c,W,H)),rough})},
  wall:(m,x,h,z,w,t,a=0)=>put(unit.face,m,x,h,z,w,t,1,a),
  floor:(m,x,h,z,w,d,a=0)=>put(unit.flat,m,x,h,z,w,1,d,a),
  // A local frame: inside fn, x,z are measured from this point and turned by a, h from height h0. Frames nest.
  place(x,z,a,fn,h0=0){tmp.position.set(x,h0,z);tmp.scale.set(1,1,1);tmp.rotation.set(0,a,0);tmp.updateMatrix();frames.push(frames.at(-1).clone().multiply(tmp.matrix));fn(r);frames.pop()},
  // Something people walk round: w by d at x,z in the current frame. Also lays a soft shadow on the floor. shade:false leaves that out.
  solid(x,z,w,d,shade=true){
   const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>new T.Vector3(x+i*w/2,0,z+j*d/2).applyMatrix4(frames.at(-1))),X=p.map(q=>q.x),Z=p.map(q=>q.z)
   solids[o.f].push([Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z),1]);if(shade)r.shade(x,z,w,d)},
  // The small shadow under a plate or a vessel that stands on a table.
  rest:(x,h,z,w,d=w)=>put(unit.flat,blotMaterial,x,h+.0012,z,w,1,d),
  shade:(x,z,w,d,h=.006)=>put(unit.flat,blotMaterial,x,h,z,w+.34,1,d+.34)}
 Object.assign(r,furniture(r));build(r)
 const suns=windowsOf(o),at=new T.Vector3();for(const s of suns)if(s.area>1.2)put(unit.face,dayMaterial,s.x-s.nx*.12,SILL,s.z-s.nz*.12,s.area/(HEAD-SILL)-.02,HEAD-SILL,1,Math.atan2(s.nx,s.nz))
 for(const {g:shape,m,all} of lots.values()){
  const g=m.userData.room?shellOf(shape):shape;if(!shape.boundingSphere)shape.computeBoundingSphere();if(m.userData.room)g.setAttribute('daylight',new T.InstancedBufferAttribute(new Float32Array(all.flatMap(t=>lightAt(suns,bulbs,...at.copy(shape.boundingSphere.center).applyMatrix4(t).toArray()))),4))
  const q=new T.InstancedMesh(g,m,all.length);all.forEach((t,i)=>q.setMatrixAt(i,t));q.receiveShadow=!m.isMeshBasicMaterial;q.castShadow=false;if(m===blotMaterial||m===haloMaterial)q.renderOrder=1;group.add(q)}
 group.position.y=y;scene.add(group)
}
// Common furniture. Each piece stands at x,z and is turned by a; with a = 0 its front faces +z, and its back is at -z.
function furniture(r){
 const {box,rod,soft,ball,tube,put}=r,legs=(m,w,d,h,t=.045)=>{for(const i of [-1,1])for(const j of [-1,1])box(m,i*(w/2-t),0,j*(d/2-t),t,h,t)}
 return {
  legs,
  chair:(x,z,a=0,seat=M.maroon,frame=M.teak)=>r.place(x,z,a,()=>{legs(frame,.45,.45,.43);box(frame,0,.4,0,.45,.04,.45);soft(seat,0,.43,.01,.42,.05,.42,0,0,.02);for(const i of [-1,1])box(frame,i*.2,.43,-.2,.04,.48,.04,0,-.08);box(frame,0,.62,-.225,.38,.26,.025,0,-.08);r.solid(0,0,.4,.4)}),
  officeChair:(x,z,a=0,seat=M.black)=>r.place(x,z,a,()=>{for(let i=0;i<5;i++){const t=i*pi*.4;box(M.dark,.14*Math.sin(t),.05,.14*Math.cos(t),.045,.03,.29,t);ball(M.black,.27*Math.sin(t),0,.27*Math.cos(t),.055)}rod(M.chrome,0,.07,0,.05,.3);soft(seat,0,.37,.02,.48,.09,.47);soft(seat,0,.52,-.23,.45,.52,.08,0,-.1);for(const i of [-1,1]){box(M.dark,i*.26,.58,.02,.05,.03,.26);box(M.dark,i*.26,.39,-.05,.03,.2,.03)}r.solid(0,0,.46,.46)}),
  stool:(x,z,m=M.teak,h=.45)=>{r.place(x,z,0,()=>{legs(m,.34,.34,h-.03,.035);rod(m,0,h-.03,0,.36,.035);r.solid(0,0,.3,.3)})},
  bench:(x,z,a,w=1.5,m=M.teak)=>r.place(x,z,a,()=>{legs(m,w,.42,.41,.055);for(let i=0;i<4;i++)box(m,0,.41,-.155+i*.103,w,.035,.09);r.solid(0,0,w,.42)}),
  table:(x,z,a,w=1.4,d=.75,h=.75,top=M.teak,leg=top)=>r.place(x,z,a,()=>{legs(leg,w-.08,d-.08,h-.03,.055);box(leg,0,h-.11,0,w-.14,.08,d-.14);box(top,0,h-.035,0,w,.035,d);r.solid(0,0,w,d)}),
  // Desk with drawers on the right; the user sits on the -z side.
  desk:(x,z,a,w=1.4,d=.7,top=M.teak,body=M.walnut)=>r.place(x,z,a,()=>{box(top,0,.72,0,w,.035,d);box(body,-w/2+.03,0,0,.04,.72,d-.06);box(body,w/2-.22,.06,0,.4,.66,d-.06);box(body,0,.3,d/2-.06,w-.1,.42,.025);for(let i=0;i<3;i++){box(top,w/2-.22,.1+i*.205,-d/2+.02,.36,.185,.02);box(M.brassy,w/2-.22,.19+i*.205,-d/2,.1,.015,.02)}r.solid(0,0,w,d)}),
  // Bed with its head at -z.
  bed:(x,z,a,w=.95,l=1.95,cover=M.sage,frame=M.teak,h=.32)=>r.place(x,z,a,()=>{legs(frame,w,l,h,.07);box(frame,0,h-.06,0,w,.1,l);box(frame,0,h,-l/2+.02,w,.55,.045);box(frame,0,h,l/2-.02,w,.16,.045);soft(M.cotton,0,h+.03,0,w-.05,.17,l-.1,0,0,.05);soft(cover,0,h+.075,l*.13,w-.01,.145,l*.68,0,0,.05);soft(M.cotton,0,h+.2,-l*.13-.09,w+.004,.032,.24,0,0,.014);soft(M.white,0,h+.19,-l/2+.29,w*.72,.12,.36,0,-.08,.055);r.solid(0,0,w,l)}),
  // Cupboard with n doors.
  cupboard:(x,z,a,w=1,h=2,d=.5,m=M.teak,n=2,panel=M.walnut)=>r.place(x,z,a,()=>{box(m,0,.07,0,w,h-.07,d);box(panel,0,0,-.02,w-.06,.07,d-.06);box(m,0,h,0,w+.05,.035,d+.05);for(let i=0;i<n;i++){const q=w/n,u=-w/2+q*(i+.5);box(panel,u,.11,d/2,q-.02,h-.15,.018);box(m,u,.18,d/2+.008,q-.16,h-.3,.015);rod(M.brassy,u+(i%2?-1:1)*(q/2-.05),h*.48,d/2+.03,.018,.13)}r.solid(0,0,w,d)}),
  // Open shelves; fill(level height, inner width) puts things on each board.
  shelf:(x,z,a,w=1,h=1.8,d=.32,n=4,m=M.teak,fill)=>r.place(x,z,a,()=>{for(const i of [-1,1])box(m,i*(w/2-.015),0,0,.03,h,d);box(m,0,0,-d/2+.008,w,h,.015);for(let i=0;i<=n;i++){const y=.06+(h-.09)*i/n;box(m,0,y,0,w-.04,.028,d);if(i<n)fill?.(y+.028,w-.08,i,(h-.09)/n-.04)}r.solid(0,0,w,d)}),
  // A row of books on a board at height h, from x0, over a width.
  books:(x0,h,z,w,tall=.24,seed=1)=>{let x=x0,s=seed*7919+13;const c=[M.maroon,M.wine,M.saffron,M.blue,M.cream,M.red,M.green,M.dark];while(x<x0+w-.03){s=s*16807%2147483647;const t=.022+s%7*.005,q=tall*(.78+s%5*.05);box(c[s%8],x+t/2,h,z,t-.002,q,.17);x+=t+(s%11===0?.06:0)}},
  rug:(x,z,w,d,draw,a=0)=>r.floor(r.picture(w,d,draw??((c,W,H)=>{c.fillStyle='#7a2430';c.fillRect(0,0,W,H);c.strokeStyle='#e0b25a';c.lineWidth=W*.02;c.strokeRect(W*.05,W*.05,W*.9,H-W*.1);c.strokeStyle='#f3e4c4';c.lineWidth=W*.008;c.strokeRect(W*.085,W*.085,W*.83,H-W*.17)}),1),x,.012,z,w,d,a),
  // Pleated curtain hung on a wall facing +z before the turn, w wide, from height h0 to h1.
  curtain:(x,z,a,w,h0,h1,m=M.cream,rail=true)=>r.place(x,z,a,()=>{const n=Math.max(3,Math.round(w/.075));for(let i=0;i<n;i++)put(unit.rod,m,-w/2+(i+.5)*w/n,h0,.05+(i%2?.018:0),w/n*1.25,h1-h0,.055);if(rail){put(unit.thin,M.brassy,-w/2-.08,h1+.02,.055,.022,w+.16,.022,0,0,-pi/2);for(const i of [-1,1])ball(M.brassy,i*(w/2+.08),h1,.055,.045)}}),
  fan:(x,z,h=2.75)=>r.place(x,z,.4,()=>{rod(M.white,0,h+.1,0,.03,r.hang-h-.1);rod(M.white,0,h,0,.24,.11);for(let i=0;i<3;i++){const t=i*pi*2/3;box(M.cream,.36*Math.sin(t),h+.04,.36*Math.cos(t),.13,.012,.52,t)}}),
  tubeLight:(x,h,z,a,w=1.2)=>r.place(x,z,a,()=>{box(M.white,0,h,.03,w,.06,.05);put(unit.thin,M.lamp,-w/2+.03,h+.03,.07,.035,w-.06,.035,0,0,-pi/2);put(unit.face,haloMaterial,0,h-.82,.012,w+1.5,1.75,1);r.light(0,h,.12,.32)}),
  frame:(x,h,z,a,w,t,draw,edge=M.walnut)=>r.place(x,z,a,()=>{box(edge,0,h,.012,w+.09,t+.09,.024);r.wall(r.picture(w,t,draw),0,h+.045,.026,w,t)}),
  clock:(x,h,z,a)=>r.place(x,z,a,()=>{put(unit.rod,M.dark,0,h,0,.32,.035,.32,0,pi/2);put(unit.rod,M.paper,0,h,.03,.28,.008,.28,0,pi/2);box(M.black,0,h,.043,.014,.1,.004);box(M.black,.04,h-.006,.043,.09,.012,.004)}),
  // Potted plant, about h tall.
  plant:(x,z,h=1.1,pot=M.clayPot)=>r.place(x,z,0,()=>{r.flare(pot,0,0,0,.36,.32);rod(M.soil,0,.29,0,.33,.02);for(let i=0;i<13;i++){const t=i*2.4,q=.25+.5*((i*7)%13)/13,l=h*(.45+.4*((i*5)%13)/13);put(unit.ball,M.leaf,Math.sin(t)*q*h*.2,.3+(h-.3)*((i+1)/14)*.75,Math.cos(t)*q*h*.2,.1,l*.55,.03,t,.35+q*.5)}r.solid(0,0,.32,.32)}),
  // Bathroom pieces. All stand with their back to the wall at -z: x,z is the point on the wall line.
  wc:(x,z,a)=>r.place(x,z,a,()=>{box(M.ceramic,0,.36,.09,.38,.36,.17);box(M.ceramic,0,.72,.09,.4,.03,.19);r.taper(M.ceramic,0,0,.36,.3,.2);put(unit.flare,M.ceramic,0,.14,.42,.38,.26,.5);put(unit.rod,M.white,0,.4,.42,.4,.035,.52);rod(M.chrome,0,.75,.09,.04,.012);tube(M.chrome,[[.28,.55,.02],[.29,.4,.07],[.27,.32,.03]],.008);r.solid(0,.33,.4,.62)}),
  basin:(x,z,a,cabinet)=>r.place(x,z,a,()=>{if(cabinet)box(cabinet,0,.1,.22,.6,.66,.4);else r.taper(M.ceramic,0,0,.17,.2,.72);put(unit.flare,M.ceramic,0,.68,.24,.54,.16,.42);put(unit.disc,M.tile,0,.842,.24,.44,1,.33);rod(M.chrome,0,.84,.06,.03,.14);tube(M.chrome,[[0,.97,.06],[0,1.0,.12],[0,.95,.18]],.011);r.solid(0,.22,.54,.42)}),
  mirror:(x,h,z,a,w=.5,t=.7)=>r.place(x,z,a,()=>{box(M.walnut,0,h,.01,w+.05,t+.05,.02);box(M.mirror,0,h+.025,.02,w,t,.016)}),
  shower:(x,z,a)=>r.place(x,z,a,()=>{box(M.chrome,0,1.0,.02,.22,.06,.04);for(const i of [-1,1])rod(M.chrome,i*.08,1.03,.05,.04,.03,pi/2);rod(M.chrome,0,1.06,.03,.02,1.0);tube(M.chrome,[[0,2.05,.03],[0,2.12,.12],[0,2.08,.26]],.01);put(unit.taper,M.chrome,0,2.02,.28,.17,.05,.17);r.bucket(.3,.35)}),
  bucket:(x,z,m=M.plastic)=>{r.flare(m,x,0,z,.3,.29);r.disc(M.water,x,.25,z,.26);r.flare(m,x+.24,0,z+.08,.11,.12)},
  towel:(x,h,z,a,m=M.sky)=>r.place(x,z,a,()=>{put(unit.thin,M.chrome,-.28,h,.07,.018,.56,.018,0,0,-pi/2);soft(m,0,h-.55,.075,.42,.57,.035,0,0,.015)}),
  // Glazed tiles on a wall, w wide and t high, facing +z before the turn. The joints are drawn.
  tiles:(x,z,a,w,t=1.5,color='#dfe9e6',h=0)=>r.place(x,z,a,()=>r.wall(r.picture(w,t,(c,W,H)=>{c.fillStyle=color;c.fillRect(0,0,W,H);c.strokeStyle='#a9b8b4';c.lineWidth=1.5;const q=W/w*.3;for(let i=q;i<W;i+=q){c.beginPath();c.moveTo(i,0);c.lineTo(i,H);c.stroke()}for(let j=H-q;j>0;j-=q){c.beginPath();c.moveTo(0,j);c.lineTo(W,j);c.stroke()}},.2),0,h,.008,w,t)),
  monitor:(x,h,z,a,w=.52)=>r.place(x,z,a,()=>{box(M.black,0,0,0,.2,.015,.16);box(M.black,0,.01,-.02,.04,.14,.03);box(M.black,0,.12,0,w,w*.6,.03);box(M.screen,0,.135,.012,w-.03,w*.6-.03,.006);box(M.dark,0,0,.24,.42,.02,.14);r.soft(M.dark,.29,0,.24,.06,.03,.1,0,0,.012)},h),
  // A nameboard over or beside a door, facing +z before the turn.
  sign:(x,h,z,a,text,sub='',w=1.1)=>r.place(x,z,a,()=>{box(M.walnut,0,h,.01,w+.04,.3,.02);r.wall(r.picture(w,.26,(c,W,H)=>{c.fillStyle='#7a2320';c.fillRect(0,0,W,H);c.fillStyle='#fbf3df';c.textAlign='center';c.textBaseline='middle';c.font=`600 ${H*.36}px Georgia`;c.fillText(text,W/2,H*(sub?.38:.5),W*.92);c.font=`${H*.22}px Arial`;c.fillText(sub,W/2,H*.74,W*.92)}),0,h+.02,.022,w,.26)})
 }
}
