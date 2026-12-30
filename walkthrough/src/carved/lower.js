// ---- The lower mandir, inside the hull, in the layout the client chose. Behind the ship's door, in the middle of the ship, is the mandir's own door in its south side; between the two starts the staircase, which climbs along the hull (stair.js). At the stern end, on the left as one walks in,
// five idols face east, the largest in the middle, and one shrine stands close by on each side wall, which follow the hull. One altar carries all seven. The idols' end mirrors itself about the ship's own middle line; from the door on, the south wall stands further in, because the stair runs behind it.
// At the bow end are two rooms, each with a door from the hall; the south one is larger, because its gate stands on the middle line of the ship. The idols follow the client's pictures (murtis.js). White marble carved like the mandir above, whose pieces it borrows.
// Outline, rooms and pillars are HOLD (carve.mjs); the walking rules are `inHold` in walk.js. Heights are the mandir's own: the floor is at FLOOR, lowered by `lift`.
{
 const G=ENTRY.x,{room,cells,gates,axis:CZ,row,posts,niches,inner,step}=HOLD,x0=room[1][0],z0=room[2][1],z1=HOLD.door,xe=HOLD.end,HEAD=FLOOR+(DOOR.head-.68)*deck/8.16,CEIL=5.3,BAY=posts[1]-posts[0],R=1.85,held=temple.solid.length
 lift=BOWSTAIR.low-FLOOR
 Object.assign(LOWER,{ceiling:CEIL+lift+RISE+.05,first:(posts[0]+posts[1])/2,bay:BAY});
 // LOW is the ceiling of the rooms, WAY the opening from the entrance to the stair, SILL the height of the rooms' doors.
 const LOW=BOWSTAIR.pass-lift,WAY=FLOOR+3,SILL=FLOOR+2.36,domes=posts.slice(1).map((x,i)=>(x+posts[i])/2)
 // Floors and ceilings in the outline of what they cover; the ceiling of the hall is open where the domes are.
 const sheetM=(l,y,h,m,holes=[])=>{const flat=l=>l.map(([x,z])=>new T.Vector2(x-22.7,-z)),s=new T.Shape(flat(l));for(const x of holes)s.holes.push(new T.Path(flat(Array.from({length:64},(_,i)=>[x+R*Math.cos(i*pi/32),CZ+R*Math.sin(i*pi/32)]))))
  const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(-pi/2);g.translate(22.7,y+lift,0);g.rotatedUp=g.shown=true;const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;scene.add(o)}
 // The floor before the first step of the stair.
 const {foot}=BOWSTAIR,[m0,m1]=HOLD.mouth
 sheetM(HOLD.hall,FLOOR-.05,.05,courtP);sheetM([[inner[0][0],m0],[foot+.05,m0],[foot+.05,m1],[inner[0][0],m1]],FLOOR-.05,.05,courtP);sheetM(room,CEIL,.1,mar,domes)
 for(const l of cells)sheetM(l,LOW,.1,mar)
 // Thin gilt lines, the inlaid band under the frieze and over the elephants, and a hidden strip of warm light under the ceiling.
 const trimWall=(at,u,l,low=true)=>{for(const [y,h,d] of [...(low?[[.675,.022,.115],[1.043,.018,.13]]:[]),[4.412,.022,.115],[4.772,.018,.13],[4.872,.018,.13],[5.266,.022,.10]])at(u,y,d/2,l,h,d,giltM);if(low)at(u,1.165,.055,l,.09,.11,inlayM);at(u,4.345,.045,l,.09,.09,inlayM);at(u,CEIL-.012,.055,l,.016,.03,coveM)}
 // Carved walls: plinth, tall panels of figures under small cornices, and two friezes. u runs along the wall, v into the room.
 const wall=(x,z,l,a,panels=true)=>{
  const co=Math.cos(a),si=Math.sin(a),at=(u,y,v,w,h,d,m)=>instance(cube,m,x+u*co+v*si,y,z-u*si+v*co,w,h,d,a)
  at(0,(FLOOR+CEIL)/2,.02,l,CEIL-FLOOR,.04,mar)
  for(const [y,h,d,m] of [[.86,.36,.1,eleM],[1.08,.08,.16,mar],[4.6,.36,.1,scrollM],[4.82,.08,.2,mar],[5.08,.4,.08,scrollM]])at(0,y,d/2,l,h,d,m)
  trimWall(at,0,l)
  if(!panels)return
  const n=Math.max(1,Math.round(l/1.55)),p=l/n,w=Math.min(1.12,p-.2);for(let i=1;i<n;i+=2){const u=i*p-l/2,far=.36;wallLamp(x+u*co+.05*si,2.95,z-u*si+.05*co,a);lanterns.push([x+u*co+far*si,3.22+lift,z-u*si+far*co,4.5,1,.70,.40])}for(let i=0;i<n;i++){const u=(i+.5)*p-l/2;at(u,2.76,.05,w,2.72,.1,mar);at(u,2.7,.09,w*.76,2.26,.08,figM);gildPanel(at,u,2.7,.13,w*.76+.02,2.29);at(u,4.22,.09,w+.14,.1,.22,mar);at(u,1.36,.09,w+.14,.08,.22,mar)}
 }
 // Every side of the hall from corner to corner. The wall of the idols and the two walls with shrines have no panels; the south side holds the mandir's door, the east side the doors of the two rooms.
 const H=ENTRY.half+.2
 room.forEach(([x,z],i)=>{
  const [X,Z]=room[(i+1)%room.length],l=Math.hypot(X-x,Z-z)
  const on=(p,q,panels)=>{const t=(p+q)/2/l;wall(x+(X-x)*t,z+(Z-z)*t,q-p,Math.atan2(z-Z,X-x),panels)}
  if(i===5){const c=x-G;on(0,c-H);on(c+H,l,false)}else if(i===4){const [[p,q],[u,v]]=gates;on(0,p-z);on(q-z,u-z);on(v-z,l)}else on(0,l,i>2&&l>1)
 })
 blockM(G-H,G+H,HEAD,CEIL,z1-.04,z1);for(const [y,h,d,m] of [[4.6,.36,.1,scrollM],[4.82,.08,.2,mar],[5.08,.4,.08,scrollM]]){box(G,y,z1-d/2,2*H,h,d,m)}trimWall((u,y,v,w,h,d,m)=>box(G+u,y,z1-v,w,h,d,m),0,2*H,false)
 for(const [p,q] of gates){blockM(xe-.04,xe,SILL,CEIL,p,q);for(const [y,h,d,m] of [[4.6,.36,.1,scrollM],[4.82,.08,.2,mar],[5.08,.4,.08,scrollM]])box(xe-d/2,y,(p+q)/2,d,h,q-p,m);trimWall((u,y,v,w,h,d,m)=>box(xe-v,y,u,d,h,w,m),(p+q)/2,q-p,false)}
 // Two rows of pillars with arches between them carry deep carved beams, from wall to wall.
 const side=x=>x>room[0][0]?HOLD.wall:room[1][1]+(HOLD.wall-room[1][1])*(x-x0)/(room[0][0]-x0),south=x=>x>step?z1:side(x)
 const beamM=(xa,xb,za,zb)=>{const along=xb-xa>zb-za;blockM(xa,xb,4.46,CEIL,za,zb);const e=.03;along?blockM(xa,xb,4.72,5.12,za-e,zb+e,scrollM):blockM(xa-e,xb+e,4.72,5.12,za,zb,scrollM);for(const [y,h,o,m] of [[4.70,.022,.036,giltM],[5.14,.022,.036,giltM],[CEIL-.013,.016,.028,coveM]])along?blockM(xa,xb,y-h/2,y+h/2,za-o,zb+o,m):blockM(xa-o,xb+o,y-h/2,y+h/2,za,zb,m)}
 for(const s of [-1,1]){const z=CZ+s*row;beamM(x0,xe-.05,z-.24,z+.24);for(const x of posts){column(x,z,.95);gildColumn(x,z,.95)}for(const x of domes)toran(x,z,BAY-.55,0,3.0,0,archM)}
 for(const x of posts){const n=side(x),X=Math.min(x+.24,xe-.05);for(const [p,q] of [[-n,CZ-row-.24],[CZ-row+.24,CZ+row-.24],[CZ+row+.24,south(x)]])beamM(x-.24,X,p,q);toran(x,CZ,2*row-.55,pi/2,3.0,0,archM)}
 // A corbelled dome over every bay between them.
 {
  const pts=[[0,6.62],[.28,6.6],[.3,6.48]];for(let i=6;i>=0;i--){const t=(i+1)/8,r=R*Math.cos(t*pi/2*.93),y=CEIL+.1+1.25*Math.sin(t*pi/2);pts.push([r-.03,y],[r,y-.06],[r+.05,y-.08],[r+.07,y-.02])}
  pts.push([R-.02,CEIL+.12],[R-.02,CEIL-.03],[R+.08,CEIL-.06],[R+.2,CEIL-.02],[R+.22,CEIL+.01]);const dome=lathe(pts,64)
  for(const x of domes){instance(dome,mar,x,0,CZ);for(const [t,n] of [[.2,26],[.55,18]]){const r=R*Math.cos(t*pi/2*.93),y=CEIL+.1+1.25*Math.sin(t*pi/2);for(let i=0;i<n;i++){const a=i*2*pi/n;instance(pearl,giltM,x+r*Math.cos(a),y-.08,CZ-r*Math.sin(a),.09,.11,.09)}}
   hangLamp(x,4.12,CZ,.34,6.56,8)}
 }
 // Lotus panels in the flat ceiling of the aisles and before the idols.
 for(const [x,z] of [[9.8+SHIP,0],[12+SHIP,0],...domes.flatMap(x=>[[x,-4.5],[x,x>step?3.6:4.5]])])box(x,CEIL-.015,z,1.6,.05,1.6,rosetteM)
 // ---- The wall of the idols. It is drawn against a wall that faces south and turned onto the left one. u runs along the wall from its middle.
 squeeze=new T.Matrix4().makeRotationY(pi/2).setPosition(x0-z0,0,CZ+G)
 // Everything is placed for both sides at once, so the left half mirrors the right one: white marble niches, maroon backs, a thin gilt edge.
 // The altars are 4 ft (1.219 m) high, from the floor to their tops, at the client's request.
 const A=z0,top=FLOOR+1.219,low=top
 // One altar for all seven, at the client's request: it runs along the back wall from wall to wall, turns both corners and goes on along the side walls under the two shrines there. A step, one carved base and one top, each in a single piece. The base is 4 cm behind its fronts, so that no two faces share a plane.
 // P is a place `a` along a side wall from the back wall and `e` out from it, as its distance from the back wall and from the axis. `shelf` reaches o further out than the base on every side, and `between` is half the width between the arms, d from the back wall.
 const {arm}=HOLD,tilt=Math.atan2(room[0][1]-room[1][1],room[0][0]-x0),ct=Math.cos(tilt),st=Math.sin(tilt),P=(a,e)=>[a*ct+e*st,room[1][1]+a*st-e*ct],between=(d,o)=>room[1][1]+d*st/ct-(arm.deep+o)/ct
 const shelf=(o,y,h)=>{const half=[[0,room[1][1]],P(arm.end+o,0),P(arm.end+o,arm.deep+o),[1.3+o,between(1.3+o,o)]];sheetM([...half.map(([d,z])=>[x0+d,z]),...half.reverse().map(([d,z])=>[x0+d,-z])],y,h,mar)}
 shelf(.45,FLOOR,.14);shelf(-.04,FLOOR+.14,top-.09-FLOOR-.14);shelf(.2,top-.09,.09)
 // A front with its gilt lines, from p to q, v from the wall. The top stands out .2 and is o longer at its free end or ends.
 const face=(p,q,v,n,o0=0,o1=0)=>{const e0=+(o0>0),e1=+(o1>0),g0=e0*.073,g1=e1*.073;altarFront(G+p,G+q,FLOOR+.14,top-.09,v,n,false,false,e0,e1)
  for(const y of [FLOOR+.30,top-.09-.24*(top-.23-FLOOR)])box(G+(p+q+g1-g0)/2,y,v+.066,q-p+g0+g1,.014,.014,giltM);box(G+(p+q+o1-o0)/2,top-.045,v+.202,q-p+o0+o1,.018,.014,giltM)}
 face(-between(1.3,0),between(1.3,0),A+1.3,9,-.155,-.155)
 // The two arms: the front towards the hall's axis, and the end towards the hall. A lamp hangs on the free wall beyond each.
 const cornerAt=(1.3-arm.deep*st)/ct
 for(const s of [-1,1]){
  const turned=(d,z,a)=>new T.Matrix4().makeRotationY(a).setPosition(x0+d-G*Math.cos(a)-A*Math.sin(a),0,s*z+G*Math.sin(a)-A*Math.cos(a)),q=squeeze,a=s<0?tilt:pi-tilt
  squeeze=turned(...P(0,0),a);s<0?face(cornerAt,arm.end,A+arm.deep,3,-.155,.209):face(-arm.end,-cornerAt,A+arm.deep,3,.209,-.155)
  squeeze=turned(...P(arm.end,arm.deep/2),Math.atan2(ct,s*st));face(-arm.deep/2,arm.deep/2,A,1,s<0?.2:0,s<0?0:.2)
  squeeze=null;const [d,z]=P(4.43,0);wallLamp(x0+d,2.75,s*z,a);lanterns.push([x0+d+.36*Math.sin(a),3.02+lift,s*z+.36*Math.cos(a),4.5,1,.70,.40]);squeeze=q
 }
 // Five murtis stand side by side on the back wall, at the client's request, the guru in the middle in a mandap of his own and two niches of the carved wall (gokhla in marble.js) on either side, about 1 ft from murti to murti: Nakoda Bhairav, the goddess, the guru under his painted arch, the murti with the dog, Saraswati.
 // Each murti stands on a gadi of its own, at the client's request, like those upstairs (murtiSlab in marble.js), SLAB high.
 const SLAB=.2,idol=(l,n,S,u,out=0,up=0)=>murtiFrom(l,n,S,x0+.12+out,top+SLAB+up+lift,CZ-u,pi/2)
 const diya=(u,y,v,k=.3)=>{instance(bowl,brass,u,y+.05,v,k,k,k);instance(smooth,flame,u,y+.05+.34*k,v,.014,.036,.014)}
 // The carved wall goes on round both corners, over the two murtis on the side walls. Its cornice stays under the two beams that meet the back wall and under the inlaid band. FACE_ and TURN are how far it stands out here and there.
 const WALLS={y0:top,spring:3.58,rise:.38,top:4.02},FACE_=.36,TURN=.34
 for(const s of [-1,1])gokhla(G,A,0,{...WALLS,d:FACE_,bays:s<0?[[-3.62,.67],[-2.19,.65]]:[[2.19,.65],[3.62,.67]],from:s<0?-4.59:1.30,to:s<0?-1.30:4.59,c0:s<0?-4.59:1.34,c1:s<0?-1.34:4.59,bare:s<0?0:4})
 // One pillar stands across each corner, from the last niche of the back wall to the shrine on the side wall. There were two, one on each wall, until the client asked for one.
 for(const s of [-1,1]){
  const [v1,e1]=P(arm.at-.64,TURN),u0=4.29,du=e1-u0,dv=v1-FACE_,l=Math.hypot(du,dv),t=Math.atan2(dv,du),deep=.3
  gokhla(G+s*((u0+e1)/2+deep*Math.sin(t)),A+(FACE_+v1)/2-deep*Math.cos(t),-s*t,{...WALLS,top:WALLS.top+.012,d:deep,bays:[],from:-l/2,to:l/2})
 }
 for(const [u0,u1,v,up=0] of [[-2.70,-1.68,.76],[1.57,2.81,.86],[-4.05,-3.0,.64,.14],[3.03,4.12,.66]])murtiSlab(G+u0,G+u1,top+up,SLAB,A+.1,A+v,false,true)
 // The mandap: a plinth on the altar, four carved pillars with cusped arches between them, and a flat roof in steps. Pillars and arches are those of the hall, drawn smaller.
 // ROOF is the underside of its roof: it follows the plinth, and what is on top is low, to stay under the ceiling.
 const seat=top+.03,ROOF=seat+3.01,PX=1.12,PZ=1.25;blockM(G-1.36,G+1.36,top,seat,A,A+1.44);murtiSlab(G-.94,G+.94,seat,SLAB,A+.1,A+.86,false,true);blockM(G-.95,G+.95,seat,seat+SLAB,A+.1,A+.26);blockM(G-1.1,G+1.1,seat,ROOF-.01,A+.02,A+.1,altarM)
 {
  const wide=squeeze;squeeze=wide.clone().multiply(new T.Matrix4().makeScale(1,.78,1).setPosition(0,seat-FLOOR*.78,0))
  for(const s of [-1,1]){for(const v of [.27,PZ])column(G+s*PX,A+v,.44);toran(G+s*PX,A+(.27+PZ)/2,PZ-.27-.2,pi/2,3.6,0,archM)}
  toran(G,A+PZ,2*PX-.2,0,3.2,5,archM);squeeze=wide
  blockM(G-1.42,G+1.42,ROOF,ROOF+.07,A,A+1.54);blockM(G-1.3,G+1.3,ROOF+.07,ROOF+.2,A,A+1.42,vineM);blockM(G-1.36,G+1.36,ROOF+.2,ROOF+.25,A,A+1.48)
  blockM(G-1.05,G+1.05,ROOF+.25,ROOF+.31,A+.15,A+1.35)
  for(const [y,w,v] of [[ROOF+.035,1.42,1.54],[ROOF+.225,1.36,1.48]])box(G,y,A+v+.002,2*w,.016,.014,giltM)
 }
 idol(GURU,'guru',580,0,0,seat-top);idol(PADMAVATI,'padmavati',881.3,-2.19,.06);idol(BHAIRAV,'bhairav',870,2.19,.14)
 idol(NAKODA,'nakoda',1370,-3.48,.12,.14);idol(SARASWATI,'saraswati',1459,3.575,.12);blockM(G-4.08,G-2.97,top,top+.14,A+.1,A+.66)
 for(const u of [-3.48,-2.19,0,2.19,3.575])diya(G+u,u?top:seat,A+1.3,u?.3:.4)
 for(const s of [-1,1]){const [d,e]=P(arm.end-.1,.5),x=G+s*e,z=A+d,y=top;instance(kalashG,brass,x,y,z,.24,.2,.24);box(x,y+.3,z,.035,.2,.035,brass);instance(bowl,brass,x,y+.4,z,.5,.5,.5);instance(smooth,flame,x,y+.54,z,.026,.065,.026)}
 // On each arm of the altar stands one shrine, close to the five. They stand flat against the side walls, as the client asked:
 // the gilded archer on the left as one faces the altar, the guru on his white throne on the right.
 for(const [i,[X,Z,a]] of niches.entries()){
  const c=Math.cos(a),n=Math.sin(a)
  squeeze=new T.Matrix4().makeRotationY(a).setPosition(X-G*c-A*n,0,Z+G*n-A*c)
  gokhla(G,A,0,{...WALLS,d:TURN,bays:[[0,.64]],from:Z<0?-1.12:-1.01,to:Z<0?1.01:1.12,bare:Z<0?0:2})
  // The free wall beyond wears the panels of the hall's other walls, so that it is not bare. `on` counts from the back wall.
  {const w=1.12,at=(u,y,v,w,h,d,m)=>box(G+u,y,A+v,w,h,d,m);for(const on of [3.61,5.25]){const u=(Z<0?1:-1)*(on-arm.at);at(u,2.76,.05,w,2.72,.1,mar);at(u,2.7,.09,w*.76,2.26,.08,figM);gildPanel(at,u,2.7,.13,w*.76+.02,2.29);at(u,4.18,.09,w+.14,.1,.22,mar);at(u,1.36,.09,w+.14,.08,.22,mar)}}
  murtiSlab(G-.56,G+.56,low,SLAB,A+.1,A+.46,false,true)
  diya(G,low,A+.67,.26)
  const [l,name,S]=[[GURU_WHITE,'guru-white',839.1],[ARCHER,'archer',930]][i]
  murtiFrom(l,name,S,X+.12*n,low+SLAB+lift,Z+.12*c,a,.5)
  // The archer's picture stops at his crown, so its top is modelled: a gilt cap with a bead and a small spire.
  if(i===1){const u=G+.144,v=A+.22,y=low+SLAB+1.295;instance(smooth,brass,u,y,v,.13,.075,.1);instance(smooth,brass,u,y+.085,v,.045,.035,.045);instance(kalashG,brass,u,y+.1,v,.07,.07,.07)}
 }
 squeeze=null
 // An inlaid lotus on the floor before the altar. The first pillars and their beam are the mouth of the chancel.
 blockM(10.35+SHIP,12.25+SHIP,FLOOR,FLOOR+.006,CZ-.95,CZ+.95,pinkS);blockM(10.41+SHIP,12.19+SHIP,FLOOR,FLOOR+.009,CZ-.89,CZ+.89,mar);
 const rust=surface(0x9a5a46);for(const [n,r,l,w,h,m,o] of [[16,.6,.2,.085,.012,pinkS,0],[8,.36,.2,.1,.014,rust,.5],[8,.27,.15,.07,.017,pinkS,0]])for(let i=0;i<n;i++){const a=(i+o)*2*pi/n;instance(smooth,m,11.3+SHIP+r*Math.cos(a),FLOOR+.006,CZ-r*Math.sin(a),l,h,w,a)}
 instance(smooth,brass,11.3+SHIP,FLOOR+.006,CZ,.1,.02,.1)
 // A second bhandar on the lotus, facing the aisle. Share the enamel relief and chased lid with the deck chest.
 {
  const original=scene.children.find(o=>o.userData.bhandar),chest=original.clone(false)
  chest.userData={lowerBhandar:true};chest.position.set(11.3+SHIP,BOWSTAIR.low+.014,CZ)
  // The final two triangles of the photographic mesh are its flat cap (tools/bhandar.py).
  // Replace it with a lid cut through to a dark well, wide enough for folded notes and coins.
  const body=original.geometry,g=new T.BufferGeometry()
  for(const [key,a] of Object.entries(body.attributes))g.setAttribute(key,a)
  g.setIndex(new T.BufferAttribute(body.index.array.subarray(0,body.index.count-6),1));chest.geometry=g
  const lid=original.children.find(o=>o.geometry.type==='PlaneGeometry'),top=.55223
  const rect=(p,w,d)=>{p.moveTo(-w,-d);p.lineTo(w,-d);p.lineTo(w,d);p.lineTo(-w,d);p.closePath();return p}
  const ring=(w,d,a,b,y,mat)=>{
   const s=rect(new T.Shape(),w,d);s.holes.push(rect(new T.Path(),a,b))
   const geo=new T.ShapeGeometry(s),uv=geo.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/(2*w),.5+uv.getY(i)/(2*d))
   geo.rotateX(-pi/2);const o=new T.Mesh(geo,mat);o.position.y=top+y;chest.add(o)
  }
  const metal=color=>new T.MeshBasicMaterial({color,toneMapped:false,fog:false})
  const silver=metal(0xc2c4bf),lip=metal(0xe7e8e3),edge=metal(0x626460),inside=metal(0x211812)
  ring(.55,.185,.136,.021,0,lid.material);ring(.226,.078,.136,.021,.005,silver);ring(.15,.035,.136,.021,.015,lip)
  const bar=(x,y,z,w,h,d,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,top+y,z);chest.add(o);return o}
  for(const e of [-1,1]){
   bar(0,.002,e*.077,.452,.005,.002,edge);bar(e*.225,.002,0,.002,.005,.152,edge)
   bar(0,.01,e*.034,.30,.01,.002,edge);bar(e*.149,.01,0,.002,.01,.066,edge)
   bar(0,-.025,e*.022,.276,.08,.002,inside);bar(e*.137,-.025,0,.002,.08,.042,inside)
   for(const k of [-1,1]){const rivet=new T.Mesh(new T.SphereGeometry(.008,10,6),lip);rivet.position.set(e*.20,top+.005,k*.052);chest.add(rivet)}
  }
  bar(0,-.065,0,.276,.002,.046,metal(0x080503)).userData.lowerMoneySlot=true
  scene.add(chest)
 }
 // The side door from inside: carved posts, a lintel and a gable. The doors of the two rooms wear the same, smaller and without the gable.
 for(const s of [-1,1]){
  blockM(...[G+s*(H-.03),G+s*(H+.33)].sort((a,b)=>a-b),FLOOR,HEAD+.02,z1-.14,z1,mar);box(G+s*(H+.15),FLOOR+1.7,z1-.16,.24,2.5,.06,vineM);box(G+s*(H+.15),FLOOR+.17,z1-.1,.44,.34,.24,mar)
  const [a,b]=gates[s<0?0:1],mid=(a+b)/2;for(const [v,e] of [[a,-1],[b,1]]){const z=v+e*.12;blockM(xe-.12,xe,FLOOR,SILL,z-.12,z+.12,mar);box(xe-.13,FLOOR+1.25,z,.06,1.7,.14,vineM);box(xe-.1,FLOOR+.17,z,.24,.34,.28,mar)}
  blockM(xe-.14,xe,SILL-.02,SILL+.2,mid-(b-a)/2-.28,mid+(b-a)/2+.28);box(xe-.15,SILL+.09,mid,.04,.13,b-a+.4,vineM);blockM(xe-.2,xe,SILL+.2,SILL+.27,mid-(b-a)/2-.34,mid+(b-a)/2+.34)
 }
 // The gate of the south room stands on the middle line, before the main murti, at the client's request. It is wider than the door of the room and has a gable.
 instance(gableG,mar,xe-.08,SILL+.27,0,1.9,.44,1.2,-pi/2);instance(kalashG,brass,xe-.12,SILL+.68,0,.1,.1,.1)
 blockM(G-H-.4,G+H+.4,HEAD+.02,HEAD+.22,z1-.16,z1);box(G,HEAD+.12,z1-.17,2*H+.6,.13,.04,vineM);blockM(G-H-.46,G+H+.46,HEAD+.22,HEAD+.29,z1-.24,z1);instance(gableG,mar,G,HEAD+.29,z1-.06,2.2,.42,1,pi)
 // The gate of this mandir, at the client's request, in the design of the gates of the mandir on the deck (dvara.js) and as wide as they are, 5 ft: carved piers with guardians and dancers, a lintel with a seated figure and a crest of small shrines, on the side of the entrance and on that of the hall.
 // Its two leaves with the brass tree of life stand open into the hall. ENTRY.gate (carve.mjs) is half its width, shared with the walking rules.
 {
  const w=2*ENTRY.gate,h=2.25,zf=z1+.06,zb=z1-.04,o={vine:.10,lintel:.2,crest:.5,closed:false},W=DOOR_LEAF,k=2.2/2.35
  for(const s of [-1,1])blockM(...[G+s*ENTRY.gate,G+s*1.4].sort((a,b)=>a-b),FLOOR,HEAD,zb,zf);blockM(G-ENTRY.gate,G+ENTRY.gate,FLOOR+h,HEAD,zb,zf)
  dvara((u,y,v,w,h,d,m,g=cube)=>instance(g,m,G+u,y,zf+v,w,h,d,0),w,h,FLOOR,{...o,pier:.23})
  dvara((u,y,v,w,h,d,m,g=cube)=>instance(g,m,G-u,y,zb-v,w,h,d,pi),w,h,FLOOR,{...o,pier:.36})
  const zc=zb-.27-W/2
  for(const s of [-1,1]){
   const x=ENTRY.gate+.05;box(G+s*x,FLOOR+.02+1.1,zc,.05,2.2,W,pinkS)
   treeLeaf((u,y,v,w,h,d,m,g=cube)=>instance(g,m,G+s*(x-.025-v),y,zc+s*u,w,h*k,d,-s*pi/2),-s*W/2,FLOOR+.02,0,DVARA.trees.closed,s)
   treeLeaf((u,y,v,w,h,d,m,g=cube)=>instance(g,m,G+s*(x+.025+v),y,zc-s*u,w,h*k,d,s*pi/2),s*W/2,FLOOR+.02,0,DVARA.trees.closed,-s)
  }
 }
 // Where the stair starts, in the side of the entrance: a carved lintel between the stone posts of the two doors.
 {const [p,q]=HOLD.mouth,x=inner[0][0];blockM(x-.33,x+.15,WAY-.02,HEAD,p,q);box(x-.34,(WAY+HEAD)/2-.01,(p+q)/2,.04,HEAD-WAY-.05,q-p-.1,vineM);}
 // ---- The two rooms: white marble with a carved plinth and a band under the ceiling. What they are for is not decided, so both stand empty.
 // One wall from p to q, the room on its left hand as `wall` has it; gap is the door in it, measured from p.
 const plain=([x,z],[X,Z],gap)=>{
  const l=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x),co=Math.cos(a),si=Math.sin(a),at=(u,y,v,w,h,d,m)=>instance(cube,m,x+u*co+v*si,y,z-u*si+v*co,w,h,d,a),bar=(p,q,y0,y1,d,m)=>at((p+q)/2,(y0+y1)/2,d/2,q-p,y1-y0,d,m)
  for(const [p,q] of gap?[[0,gap[0]],[gap[1],l]]:[[0,l]]){bar(p,q,FLOOR,LOW,.04,mar);bar(p,q,FLOOR,FLOOR+.3,.07,eleM);bar(p,q,FLOOR+.3,FLOOR+.36,.1,mar)}
  if(gap)bar(...gap,SILL,LOW,.04,mar);bar(0,l,LOW-.36,LOW-.08,.06,vineM);bar(0,l,LOW-.08,LOW,.12,mar)
  // The frame of the door.
  if(gap){for(const [u,s] of [[gap[0],-1],[gap[1],1]]){at(u+s*.09,FLOOR+1.18,.05,.2,2.36,.1,mar);at(u+s*.09,FLOOR+1.3,.1,.12,1.7,.03,vineM)}at((gap[0]+gap[1])/2,SILL+.08,.06,gap[1]-gap[0]+.46,.18,.12,mar);at((gap[0]+gap[1])/2,SILL+.2,.08,gap[1]-gap[0]+.56,.06,.17,mar)}
 }
 const lamp=(x,z,y,top,p,k=1.2)=>{hangLamp(x,y,z,.2*k,top);lanterns.push([x,y+lift-.25,z,p,1,.88,.74])}
 for(const [i,s] of [-1,1].entries()){
  const l=cells[i],n=l.length,z0=l[0][1];for(let k=0;k<n;k++)plain(l[k],l[(k+1)%n],k?null:[z0-gates[i][1],z0-gates[i][0]])
  const [g0,g1]=gates[i],leaf=(g1-g0)/2-.03,lx=28.51+SHIP+leaf/2
  // Lining of the door, and its two leaves of pink stone, open against the wall of the room.
  for(const [v,d] of [[g0,1],[g1,-1]]){const z=v;blockM(xe-.02,28.42+SHIP,FLOOR,SILL,...[z-d*.05,z+d*.02].sort((a,b)=>a-b));box(lx,FLOOR+1.15,z,leaf,2.2,.05,pinkS);for(let j=0;j<4;j++)for(const e of [-.03,.03])box(lx,FLOOR+.33+j*.55,z+e,leaf-.2,.44,.02,doorM)}
  blockM(xe-.02,28.42+SHIP,SILL,SILL+.1,g0,g1)
  const c=s<0?-3.9:.6;box(31.2+SHIP,LOW-.02,c,1.6,.05,1.6,rosetteM);lamp(31.2+SHIP,c,LOW-.75,LOW,60);lamp(35.4+SHIP,s<0?-2.8:1.3,LOW-.75,LOW,44,1)
 }
 lift=0
 // Nothing drawn here may stand in the way on the deck above.
 temple.solid.length=held
 for(const x of domes)lanterns.push([x,3.55,CZ,92,1,.87,.70])
 for(const [x,z,p] of [...domes.flatMap(x=>[[x,-4.6,42],[x,x>step?3.7:4.6,42]]),[11.8+SHIP,0,52],[10.9+SHIP,-1.5,34],[10.9+SHIP,1.5,34],[12.2+SHIP,-3.9,26],[12.2+SHIP,3.9,26]])lanterns.push([x,3.7,z,p,1,.85,.66])
}
