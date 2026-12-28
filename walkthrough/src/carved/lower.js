// ---- The lower mandir, inside the hull, in the layout the client chose. Behind the ship's door lies the mandir's own door, straight ahead between two pillars of the south side, and on the right the passage that leads along the hull to the staircase (stair.js). At the stern end, on the left as one walks in,
// five idols face east, the largest in the middle, and one shrine stands along each side wall, which follow the hull. The idols' end mirrors itself about the ship's own middle line; from the door on, the south wall stands further in, because the passage runs behind it.
// At the bow end are two equal rooms, each with a door from the hall. The stair cannot be reached from the hall, at the client's request. The idols follow the client's pictures (murtis.js). White marble carved like the mandir above, whose pieces it borrows.
// Outline, rooms and pillars are HOLD (carve.mjs); the walking rules are `inHold` in walk.js. Heights are the mandir's own: the floor is at FLOOR, lowered by `lift`.
{
 const G=DOOR.x,{room,cells,gate,axis:CZ,row,posts,niches,inner,outer,step}=HOLD,x0=room[1][0],z0=room[2][1],z1=HOLD.door,xe=HOLD.end,HEAD=FLOOR+(DOOR.head-.68)*deck/8.16,CEIL=5.3,BAY=posts[1]-posts[0],R=1.85,held=temple.solid.length
 lift=BOWSTAIR.low-FLOOR
 // LOW is the ceiling of the passage and the rooms, WAY the opening from the entrance into the passage, SILL the height of the rooms' doors.
 const LOW=BOWSTAIR.pass-lift,WAY=FLOOR+3,SILL=FLOOR+2.36,domes=posts.slice(1).map((x,i)=>(x+posts[i])/2)
 // Floors and ceilings in the outline of what they cover; the ceiling of the hall is open where the domes are.
 const sheetM=(l,y,h,m,holes=[])=>{const flat=l=>l.map(([x,z])=>new T.Vector2(x-22.7,-z)),s=new T.Shape(flat(l));for(const x of holes)s.holes.push(new T.Path(flat(Array.from({length:64},(_,i)=>[x+R*Math.cos(i*pi/32),CZ+R*Math.sin(i*pi/32)]))))
  const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(-pi/2);g.translate(22.7,y+lift,0);g.rotatedUp=g.shown=true;const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;scene.add(o)}
 // The passage from the entrance to the foot of the stair, which stands in the lane of the stair.
 const {foot,pad,half}=BOWSTAIR,way=[...inner,...outer.slice().reverse()]
 sheetM(HOLD.hall,FLOOR-.05,.05,courtP);sheetM([...inner,[foot,-half-.05],[pad,-half-.05],...outer.slice().reverse()],FLOOR-.05,.05,courtP);sheetM(room,CEIL,.1,mar,domes)
 for(const l of [...cells,way])sheetM(l,LOW,.1,mar)
 // Carved walls: plinth, tall panels of figures under small cornices, and two friezes. u runs along the wall, v into the room.
 const wall=(x,z,l,a,panels=true)=>{
  const co=Math.cos(a),si=Math.sin(a),at=(u,y,v,w,h,d,m)=>instance(cube,m,x+u*co+v*si,y,z-u*si+v*co,w,h,d,a)
  at(0,(FLOOR+CEIL)/2,.02,l,CEIL-FLOOR,.04,mar)
  for(const [y,h,d,m] of [[.86,.36,.1,eleM],[1.08,.08,.16,mar],[4.6,.36,.1,danceM],[4.82,.08,.2,mar],[5.08,.4,.08,vineM]])at(0,y,d/2,l,h,d,m)
  if(!panels)return
  const n=Math.max(1,Math.round(l/1.55)),p=l/n,w=Math.min(1.12,p-.2);for(let i=0;i<n;i++){const u=(i+.5)*p-l/2;at(u,2.76,.05,w,2.72,.1,mar);at(u,2.7,.09,w*.76,2.26,.08,figM);at(u,4.22,.09,w+.14,.1,.22,mar);at(u,1.36,.09,w+.14,.08,.22,mar)}
 }
 // Every side of the hall from corner to corner. The wall of the idols and the two walls with shrines have no panels; the south side holds the mandir's door, the east side the doors of the two rooms.
 const H=DOOR.half+.2
 room.forEach(([x,z],i)=>{
  const [X,Z]=room[(i+1)%room.length],l=Math.hypot(X-x,Z-z)
  const on=(p,q,panels)=>{const t=(p+q)/2/l;wall(x+(X-x)*t,z+(Z-z)*t,q-p,Math.atan2(z-Z,X-x),panels)}
  if(i===5){const c=x-G;on(0,c-H);on(c+H,l,false)}else if(i===4){const [a,b]=gate;on(0,-b-z);on(-a-z,a-z);on(b-z,l,false)}else on(0,l,i>2)
 })
 blockM(G-H,G+H,HEAD,CEIL,z1-.04,z1);for(const [y,h,d,m] of [[4.6,.36,.1,danceM],[4.82,.08,.2,mar],[5.08,.4,.08,vineM]]){box(G,y,z1-d/2,2*H,h,d,m)}
 for(const s of [-1,1]){const [p,q]=gate.map(v=>s*v).sort((a,b)=>a-b);blockM(xe-.04,xe,SILL,CEIL,p,q);for(const [y,h,d,m] of [[4.6,.36,.1,danceM],[4.82,.08,.2,mar],[5.08,.4,.08,vineM]])box(xe-d/2,y,(p+q)/2,d,h,q-p,m)}
 // Two rows of pillars with arches between them carry deep carved beams, from wall to wall.
 const side=x=>x>room[0][0]?HOLD.wall:room[1][1]+(HOLD.wall-room[1][1])*(x-x0)/(room[0][0]-x0),south=x=>x>step?z1:side(x)
 const beamM=(xa,xb,za,zb)=>{const along=xb-xa>zb-za;blockM(xa,xb,4.46,CEIL,za,zb);const e=.03;along?blockM(xa,xb,4.72,5.12,za-e,zb+e,vineM):blockM(xa-e,xb+e,4.72,5.12,za,zb,vineM)}
 for(const s of [-1,1]){const z=CZ+s*row;beamM(x0,xe-.05,z-.24,z+.24);for(const x of posts)column(x,z,.95);for(const x of domes)toran(x,z,BAY-.55,0,3.0)}
 for(const x of posts){const n=side(x),X=Math.min(x+.24,xe-.05);for(const [p,q] of [[-n,CZ-row-.24],[CZ-row+.24,CZ+row-.24],[CZ+row+.24,south(x)]])beamM(x-.24,X,p,q);toran(x,CZ,2*row-.55,pi/2,3.0)}
 // A corbelled dome over every bay between them.
 {
  const pts=[[0,6.62],[.28,6.6],[.3,6.48]];for(let i=6;i>=0;i--){const t=(i+1)/8,r=R*Math.cos(t*pi/2*.93),y=CEIL+.1+1.25*Math.sin(t*pi/2);pts.push([r-.03,y],[r,y-.06],[r+.05,y-.08],[r+.07,y-.02])}
  pts.push([R-.02,CEIL+.12],[R-.02,CEIL-.03],[R+.08,CEIL-.06],[R+.2,CEIL-.02],[R+.22,CEIL+.01]);const dome=lathe(pts,64)
  for(const x of domes){instance(dome,mar,x,0,CZ);for(const [t,n] of [[.2,26],[.55,18]]){const r=R*Math.cos(t*pi/2*.93),y=CEIL+.1+1.25*Math.sin(t*pi/2);for(let i=0;i<n;i++){const a=i*2*pi/n;instance(pearl,mar,x+r*Math.cos(a),y-.08,CZ-r*Math.sin(a),.09,.11,.09)}}
   box(x,5.4,CZ,.018,2.3,.018,brass);instance(bowl,brass,x,4.22,CZ,1.5,1.5,1.5);instance(smooth,flame,x,4.44,CZ,.035,.085,.035)}
 }
 // Lotus panels in the flat ceiling of the aisles and before the idols.
 for(const [x,z] of [[9.8+SHIP,0],[12+SHIP,0],...domes.flatMap(x=>[[x,-4.5],[x,x>step?3.9:4.5]])])box(x,CEIL-.015,z,1.6,.05,1.6,rosetteM)
 // ---- The wall of the idols. It is drawn against a wall that faces south and turned onto the left one. u runs along the wall from its middle.
 squeeze=new T.Matrix4().makeRotationY(pi/2).setPosition(x0-z0,0,CZ+G)
 // Everything is placed for both sides at once, so the left half mirrors the right one: white marble frames, sandstone backs, a thin gilt edge.
 // The altars are 4 ft (1.219 m) high, from the floor to their tops, at the client's request.
 const A=z0,top=FLOOR+1.219,low=top
 // One shrine: u its middle, w half its opening, from y up to h, d the depth of its posts, k the size of its gable.
 const frame=(u,w,y,h,d,k,g=1.5*(w+.19))=>{
  const t=.075,W=w+2*t+.04;blockM(G+u-w,G+u+w,y,h,A+.02,A+.1,pinkS);for(const s of [-1,1])box(G+u+s*(w-.05),(y+h)/2,A+.103,.014,h-y-.1,.012,brass);box(G+u,h-.05,A+.103,2*w-.1,.014,.012,brass)
  for(const s of [-1,1]){const p=G+u+s*(w+t);blockM(p-t,p+t,y,h,A,A+d);box(p,(y+h)/2+.02,A+d+.01,1.3*t,h-y-.6,.04,vineM);blockM(p-t-.02,p+t+.02,y,y+.16,A,A+d+.05);blockM(p-t-.03,p+t+.03,h-.14,h,A,A+d+.08)}
  blockM(G+u-W,G+u+W,h,h+.1,A,A+d+.1);blockM(G+u-W+.03,G+u+W-.03,h+.1,h+.28,A,A+d,vineM);blockM(G+u-W,G+u+W,h+.28,h+.34,A,A+d+.08)
  instance(gableG,mar,G+u,h+.34,A+.06,g,.5*k,1.6);instance(kalashG,brass,G+u,h+.34+.45*k,A+.16,.12*k,.12*k,.12*k)
 }
 // The altar behind runs from wall to wall, at the client's request, and widens with them: a step, one carved base and its top. `reach` is half its width, d from the back wall.
 const flare=(room[0][1]-room[1][1])/(room[0][0]-x0),reach=d=>room[1][1]+d*flare,shelf=(d,y,h)=>sheetM([[x0,-reach(0)],[x0,reach(0)],[x0+d,reach(d)],[x0+d,-reach(d)]],y,h,mar)
 shelf(1.75,FLOOR,.14);shelf(1.3,FLOOR+.14,top-.09-FLOOR-.14);altarFront(G-reach(1.3),G+reach(1.3),FLOOR+.14,top-.09,A+1.34,9);shelf(1.5,top-.09,.09)
 // Five murtis stand side by side on the back wall, at the client's request, the guru in the middle in a mandap of his own and two in a frame on either side: Nakoda Bhairav, the goddess, the guru under his painted arch, the murti with the dog, Saraswati.
 // The two in each frame stand about 1 ft apart, and the row takes the whole wall, at the client's request. The gables stay below the two beams that meet this wall. Nakoda Bhairav has a marble plinth, which brings him to the height of Saraswati.
 // Each murti stands on a gadi of its own, at the client's request, like those upstairs (murtiSlab in marble.js), SLAB high.
 const SLAB=.2,idol=(l,n,S,u,out=0,up=0)=>murtiFrom(l,n,S,x0+.12+out,top+SLAB+up+lift,CZ-u,pi/2)
 const diya=(u,y,v,k=.3)=>{instance(bowl,brass,u,y+.05,v,k,k,k);instance(smooth,flame,u,y+.05+.34*k,v,.014,.036,.014)}
 for(const s of [-1,1])frame(s*2.955,1.465,top,3.82,.36,.45)
 for(const [u0,u1,v,up=0] of [[-2.66,-1.64,.7],[1.52,2.8,.86],[-4.02,-2.88,.5,.14],[2.99,4.1,.52]])murtiSlab(G+u0,G+u1,top+up,SLAB,A+.1,A+v,false,true)
 // The mandap: a plinth on the altar, four carved pillars with cusped arches between them, and a stepped roof with a gable in front. Pillars and arches are those of the hall, drawn smaller.
 // ROOF is the underside of its roof: it follows the plinth, and what is on top is low, to stay under the ceiling.
 const seat=top+.03,ROOF=seat+3.01,PX=1.12,PZ=1.25;blockM(G-1.36,G+1.36,top,seat,A,A+1.44);murtiSlab(G-.7,G+.7,seat,SLAB,A+.1,A+.86,false,true);blockM(G-.95,G+.95,seat,seat+SLAB,A+.1,A+.26);blockM(G-1.1,G+1.1,seat,ROOF-.01,A+.02,A+.1,pinkS)
 {
  const wide=squeeze;squeeze=wide.clone().multiply(new T.Matrix4().makeScale(1,.78,1).setPosition(0,seat-FLOOR*.78,0))
  for(const s of [-1,1]){for(const v of [.27,PZ])column(G+s*PX,A+v,.44);toran(G+s*PX,A+(.27+PZ)/2,PZ-.27-.2,pi/2,3.6)}
  toran(G,A+PZ,2*PX-.2,0,3.2,5);squeeze=wide
  blockM(G-1.42,G+1.42,ROOF,ROOF+.07,A,A+1.54);blockM(G-1.3,G+1.3,ROOF+.07,ROOF+.2,A,A+1.42,vineM);blockM(G-1.36,G+1.36,ROOF+.2,ROOF+.25,A,A+1.48)
  blockM(G-1.05,G+1.05,ROOF+.25,ROOF+.31,A+.15,A+1.35)
  for(const s of [-1,1])instance(kalashG,brass,G+s*1.22,ROOF+.25,A+1.34,.08,.08,.08)
  instance(gableG,mar,G,ROOF+.07,A+1.46,1.5,.27,1.2)
 }
 idol(GURU,'guru',580,0,0,seat-top);idol(PADMAVATI,'padmavati',881.3,-2.15);idol(BHAIRAV,'bhairav',870,2.16,.14)
 idol(NAKODA,'nakoda',1370,-3.452,0,.14);idol(SARASWATI,'saraswati',1459,3.545);blockM(G-4.05,G-2.85,top,top+.14,A+.1,A+.53)
 for(const u of [-3.45,-2.15,0,2.18,3.55])diya(G+u,u?top:seat,A+1.3,u?.3:.4)
 for(const s of [-1,1]){const x=G+s*4.45,z=A+1.05,y=top;instance(kalashG,brass,x,y,z,.24,.2,.24);box(x,y+.3,z,.035,.2,.035,brass);instance(bowl,brass,x,y+.4,z,.5,.5,.5);instance(smooth,flame,x,y+.54,z,.026,.065,.026)}
 // Along each side wall stands one shrine, with open floor round it. They stand flat against the wall, as the client asked:
 // the gilded archer on the left as one faces the altar, the guru on his white throne on the right.
 for(const [i,[X,Z,a]] of niches.entries()){
  const c=Math.cos(a),n=Math.sin(a)
  squeeze=new T.Matrix4().makeRotationY(a).setPosition(X-G*c-A*n,0,Z+G*n-A*c)
  frame(0,.64,low,3.82,.24,.45)
  blockM(G-.93,G+.93,FLOOR,FLOOR+.14,A,A+.84);blockM(G-.83,G+.83,FLOOR+.14,low-.09,A,A+.64,platM);altarFront(G-.83,G+.83,FLOOR+.14,low-.09,A+.64,3);blockM(G-.87,G+.87,low-.09,low,A,A+.74)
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
 // The ship's door from inside: carved posts, a lintel and a gable. The doors of the two rooms wear the same, smaller and without the gable.
 for(const s of [-1,1]){
  blockM(...[G+s*(H-.03),G+s*(H+.33)].sort((a,b)=>a-b),FLOOR,HEAD+.02,z1-.14,z1,mar);box(G+s*(H+.15),FLOOR+1.7,z1-.16,.24,2.5,.06,vineM);box(G+s*(H+.15),FLOOR+.17,z1-.1,.44,.34,.24,mar)
  const [a,b]=gate,mid=s*(a+b)/2;for(const [v,e] of [[a,-1],[b,1]]){const z=s*(v+e*.12);blockM(xe-.12,xe,FLOOR,SILL,z-.12,z+.12,mar);box(xe-.13,FLOOR+1.25,z,.06,1.7,.14,vineM);box(xe-.1,FLOOR+.17,z,.24,.34,.28,mar)}
  blockM(xe-.14,xe,SILL-.02,SILL+.2,mid-(b-a)/2-.28,mid+(b-a)/2+.28);box(xe-.15,SILL+.09,mid,.04,.13,b-a+.4,vineM);blockM(xe-.2,xe,SILL+.2,SILL+.27,mid-(b-a)/2-.34,mid+(b-a)/2+.34)
 }
 blockM(G-H-.4,G+H+.4,HEAD+.02,HEAD+.22,z1-.16,z1);box(G,HEAD+.12,z1-.17,2*H+.6,.13,.04,vineM);blockM(G-H-.46,G+H+.46,HEAD+.22,HEAD+.29,z1-.24,z1);instance(gableG,mar,G,HEAD+.29,z1-.06,2.2,.42,1,pi)
 // Where the passage starts, in the side of the entrance: a carved lintel between the stone posts of the two doors.
 {const [p,q]=HOLD.mouth,x=inner[0][0];blockM(x-.33,x+.15,WAY-.02,HEAD,p,q);box(x-.34,(WAY+HEAD)/2-.01,(p+q)/2,.04,HEAD-WAY-.05,q-p-.1,vineM);blockM(x-.02,x+.15,HEAD,LOW,p,q)}
 // ---- Passage and the two rooms: white marble with a carved plinth and a band under the ceiling. What the rooms are for is not decided, so they stand empty.
 // One wall from p to q, the room on its left hand as `wall` has it; gap is the door in it, measured from p.
 const plain=([x,z],[X,Z],gap)=>{
  const l=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x),co=Math.cos(a),si=Math.sin(a),at=(u,y,v,w,h,d,m)=>instance(cube,m,x+u*co+v*si,y,z-u*si+v*co,w,h,d,a),bar=(p,q,y0,y1,d,m)=>at((p+q)/2,(y0+y1)/2,d/2,q-p,y1-y0,d,m)
  for(const [p,q] of gap?[[0,gap[0]],[gap[1],l]]:[[0,l]]){bar(p,q,FLOOR,LOW,.04,mar);bar(p,q,FLOOR,FLOOR+.3,.07,eleM);bar(p,q,FLOOR+.3,FLOOR+.36,.1,mar)}
  if(gap)bar(...gap,SILL,LOW,.04,mar);bar(0,l,LOW-.36,LOW-.08,.06,vineM);bar(0,l,LOW-.08,LOW,.12,mar)
  // The frame of the door.
  if(gap){for(const [u,s] of [[gap[0],-1],[gap[1],1]]){at(u+s*.09,FLOOR+1.18,.05,.2,2.36,.1,mar);at(u+s*.09,FLOOR+1.3,.1,.12,1.7,.03,vineM)}at((gap[0]+gap[1])/2,SILL+.08,.06,gap[1]-gap[0]+.46,.18,.12,mar);at((gap[0]+gap[1])/2,SILL+.2,.08,gap[1]-gap[0]+.56,.06,.17,mar)}
 }
 const lamp=(x,z,y,top,p,k=1.2)=>{box(x,(y+top)/2,z,.018,top-y,.018,brass);instance(bowl,brass,x,y,z,k,k,k);instance(smooth,flame,x,y+.16*k,z,.03,.075,.03);lanterns.push([x,y+lift-.25,z,p,1,.88,.74])}
 // The walls of the passage. Its inner wall carries a few panels of figures on the way.
 for(const l of [inner,outer.slice().reverse()])for(let k=1;k<l.length;k++)plain(l[k-1],l[k])
 {const [[x,z],[X,Z]]=inner,l=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x);for(const u of [1.1,3.1,5.1]){const p=x+(X-x)*u/l,q=z+(Z-z)*u/l;instance(cube,mar,p,FLOOR+1.6,q+.05,1.1,1.9,.03,a);instance(cube,figM,p,FLOOR+1.6,q+.065,.9,1.7,.03,a)}}
 for(const [x,z] of [[24.2+SHIP,6.13],[27.4+SHIP,6.09],[30.3+SHIP,5.52],[33.2+SHIP,4.7],[35.9+SHIP,3.55],[38.7+SHIP,1.65]])lamp(x,z,LOW-.6,LOW,24,1)
 const [g0,g1]=gate
 for(const [i,s] of [-1,1].entries()){
  const l=cells[i],n=l.length,z0=l[0][1];for(let k=0;k<n;k++)plain(l[k],l[(k+1)%n],k?null:s<0?[z0+g0,z0+g1]:[z0-g1,z0-g0])
  // Lining of the door, and its two leaves of pink stone, open against the wall of the room.
  for(const [v,d] of [[g0,1],[g1,-1]]){const z=s*v;blockM(xe-.02,28.42+SHIP,FLOOR,SILL,...[z-s*d*.05,z+s*d*.02].sort((a,b)=>a-b));box(28.86+SHIP,FLOOR+1.15,z,.7,2.2,.05,pinkS);for(let j=0;j<4;j++)for(const e of [-.03,.03])box(28.86+SHIP,FLOOR+.33+j*.55,z+e,.5,.44,.02,doorM)}
  blockM(xe-.02,28.42+SHIP,SILL,SILL+.1,...[s*g0,s*g1].sort((a,b)=>a-b))
  const c=(s<0?-3.4:1.8);box(31.2+SHIP,LOW-.02,c,1.6,.05,1.6,rosetteM);lamp(31.2+SHIP,c,LOW-.75,LOW,60);lamp(35.6+SHIP,s<0?-3.7:1.85,LOW-.75,LOW,26,1)
 }
 lift=0
 // Nothing drawn here may stand in the way on the deck above.
 temple.solid.length=held
 for(const x of domes)lanterns.push([x,3.9,CZ,92,1,.85,.66])
 for(const [x,z,p] of [...domes.flatMap(x=>[[x,-4.6,42],[x,x>step?4:4.6,42]]),[11.8+SHIP,0,46],[10.9+SHIP,-1.5,28],[10.9+SHIP,1.5,28],[12.2+SHIP,-3.9,26],[12.2+SHIP,3.9,26]])lanterns.push([x,3.7,z,p,1,.85,.66])
}
