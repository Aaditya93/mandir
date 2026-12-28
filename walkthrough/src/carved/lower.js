// ---- The lower mandir, inside the hull, at the client's request. It fills the hull from the stern to the bow and follows its curve; only the stair hall is kept out of it.
// It opens off the stair hall on the line of the main gate. Three idols stand side by side on the left-hand wall as one walks in, the largest, Adinath, in the middle, as the client asked,
// and face east down the hall. One smaller one stands on each of the side walls next to them. White marble carved like the mandir above, whose pieces it borrows.
// Its outline and pillars are HOLD (carve.mjs); the walking rules are `inHold` in walk.js. Heights are the mandir's own: the floor is at FLOOR, lowered by `lift`.
{
 const G=DOOR.x,{room,door,axis:CZ,row,posts,niches}=HOLD,x0=room[0][0],z0=room[1][1],z1=room[0][1],xe=room[6][0],W=z1+.4,HEAD=FLOOR+2.36,CEIL=5.3,BAY=posts[1]-posts[0],R=1.85,held=temple.solid.length
 lift=.68*deck/8.16-FLOOR
 const domes=posts.slice(1).map((x,i)=>(x+posts[i])/2)
 // Floor and ceiling in the outline of the hall; the ceiling is open where the domes are.
 const sheetM=(y,h,m,holes=[])=>{const flat=l=>l.map(([x,z])=>new T.Vector2(x-22.7,-z)),s=new T.Shape(flat(room));for(const x of holes)s.holes.push(new T.Path(flat(Array.from({length:64},(_,i)=>[x+R*Math.cos(i*pi/32),CZ+R*Math.sin(i*pi/32)]))))
  const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(-pi/2);g.translate(22.7,y+lift,0);g.rotatedUp=g.shown=true;const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;scene.add(o)}
 sheetM(FLOOR-.05,.05,courtP);blockM(G-door,G+door,FLOOR-.05,FLOOR,z1,W+.1,courtP);sheetM(CEIL,.1,mar,domes)
 // Carved walls: plinth, tall panels of figures under small cornices, and two friezes. u runs along the wall, v into the room.
 const wall=(x,z,l,a,panels=true)=>{
  const co=Math.cos(a),si=Math.sin(a),at=(u,y,v,w,h,d,m)=>instance(cube,m,x+u*co+v*si,y,z-u*si+v*co,w,h,d,a)
  at(0,(FLOOR+CEIL)/2,.02,l,CEIL-FLOOR,.04,mar)
  for(const [y,h,d,m] of [[.86,.36,.1,eleM],[1.08,.08,.16,mar],[4.6,.36,.1,danceM],[4.82,.08,.2,mar],[5.08,.4,.08,vineM]])at(0,y,d/2,l,h,d,m)
  if(!panels)return
  const n=Math.max(1,Math.round(l/1.55)),p=l/n,w=Math.min(1.12,p-.2);for(let i=0;i<n;i++){const u=(i+.5)*p-l/2;if(x+u*co<(z<0?10.2:11.6))continue;at(u,2.76,.05,w,2.72,.1,mar);at(u,2.7,.09,w*.76,2.26,.08,figM);at(u,4.22,.09,w+.14,.1,.22,mar);at(u,1.36,.09,w+.14,.08,.22,mar)}
 }
 // Every side of the outline from corner to corner. The first one is the wall of the idols; the last one holds the doorway.
 room.forEach(([x,z],i)=>{
  const [X,Z]=room[(i+1)%room.length],l=Math.hypot(X-x,Z-z)
  const on=(p,q,panels)=>{const t=(p+q)/2/l;wall(x+(X-x)*t,z+(Z-z)*t,q-p,Math.atan2(z-Z,X-x),panels)}
  if(i===room.length-1){const c=x-G;on(0,c-door-.2);on(c+door+.2,l)}else on(0,l,i>0)
 })
 blockM(G-door-.2,G+door+.2,HEAD,CEIL,z1-.04,z1);for(const [y,h,d,m] of [[4.6,.36,.1,danceM],[4.82,.08,.2,mar],[5.08,.4,.08,vineM]])box(G,y,z1-d/2,2*door+.4,h,d,m)
 // Two rows of pillars with arches between them carry deep carved beams, from wall to wall.
 const side=(x,s)=>{const l=s<0?room.slice(1,7):[[xe,room[7][1]],...room.slice(8,11)].reverse(),i=Math.max(0,l.findIndex((p,i)=>l[i+1]&&p[0]<=x&&l[i+1][0]>=x)),[a,b]=[l[i],l[i+1]];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}
 const beamM=(xa,xb,za,zb)=>{const along=xb-xa>zb-za;blockM(xa,xb,4.46,CEIL,za,zb);const e=.03;along?blockM(xa,xb,4.72,5.12,za-e,zb+e,vineM):blockM(xa-e,xb+e,4.72,5.12,za,zb,vineM)}
 for(const s of [-1,1]){const z=CZ+s*row;beamM(x0,xe-.05,z-.24,z+.24);for(const x of posts)column(x,z,.95);for(const x of domes)toran(x,z,BAY-.55,0,3.0)}
 for(const x of posts){const n=side(x,-1),f=x<room[10][0]+.3?z1:side(x,1);for(const [p,q] of [[n,CZ-row-.24],[CZ-row+.24,CZ+row-.24],[CZ+row+.24,f]])beamM(x-.24,x+.24,p,q);toran(x,CZ,2*row-.55,pi/2,3.0)}
 // A corbelled dome over every bay between them.
 {
  const pts=[[0,6.62],[.28,6.6],[.3,6.48]];for(let i=6;i>=0;i--){const t=(i+1)/8,r=R*Math.cos(t*pi/2*.93),y=CEIL+.1+1.25*Math.sin(t*pi/2);pts.push([r-.03,y],[r,y-.06],[r+.05,y-.08],[r+.07,y-.02])}
  pts.push([R-.02,CEIL+.12],[R-.02,CEIL-.03],[R+.08,CEIL-.06],[R+.2,CEIL-.02],[R+.22,CEIL+.01]);const dome=lathe(pts,64)
  for(const x of domes){instance(dome,mar,x,0,CZ);for(const [t,n] of [[.2,26],[.55,18]]){const r=R*Math.cos(t*pi/2*.93),y=CEIL+.1+1.25*Math.sin(t*pi/2);for(let i=0;i<n;i++){const a=i*2*pi/n;instance(pearl,mar,x+r*Math.cos(a),y-.08,CZ-r*Math.sin(a),.09,.11,.09)}}
   box(x,5.4,CZ,.018,2.3,.018,brass);instance(bowl,brass,x,4.22,CZ,1.5,1.5,1.5);instance(smooth,flame,x,4.44,CZ,.035,.085,.035)}
 }
 // Lotus panels in the flat ceiling of the aisles and at both ends.
 for(const x of [posts[0]-2.3,...domes,xe-1.9])for(const z of [CZ-row-1.35,CZ,CZ+row+1.6,CZ+row+3.7]){if(z===CZ&&domes.includes(x))continue;if(z>CZ+row&&x<room[10][0]||z>z1&&x>xe-2&&z>3||z<CZ-row&&(x<12||x>xe-2))continue;box(x,CEIL-.015,z,1.6,.05,1.6,rosetteM)}
 // ---- The wall of the idols. It is drawn against a wall that faces south and turned onto the left one. u runs along the wall from its middle.
 squeeze=new T.Matrix4().makeRotationY(pi/2).setPosition(x0-z0,0,CZ+G)
 const A=z0,top=FLOOR+.72,low=FLOOR+.6,idolG=new T.BufferGeometry().copy(figureS);idolG.type=figureS.type;idolG.near=70
 // They sit in deeper shade than the shrines on the roof, so their marble is drawn lighter.
 {const c=figureS.attributes.color.clone();for(let i=0;i<c.array.length;i++)c.array[i]*=1.5;idolG.setAttribute('color',c)}
 blockM(G-3.3,G+3.3,FLOOR,FLOOR+.14,A,A+1.95)
 blockM(G-1.55,G+1.55,FLOOR+.14,top-.09,A,A+1.6,danceM);blockM(G-1.63,G+1.63,top-.09,top,A,A+1.7)
 for(const s of [-1,1]){const [p,q]=s>0?[G+1.55,G+3.18]:[G-3.18,G-1.55];blockM(p,q,FLOOR+.14,low-.09,A,A+1.36,danceM);blockM(p-(s<0?.06:0),q+(s>0?.06:0),low-.09,low,A,A+1.45)}
 // One seat: lotus base, petals, a pink stone panel, a gilded halo and a triple parasol. k is its size, y the height it stands on, head the top of the panel.
 const shrineAt=(u,k,y,w,head)=>{
  const x=G+u,seat=y+.3*k;blockM(x-.95*k,x+.95*k,y,y+.2*k,A+.1,A+1.35*k,vineM);blockM(x-1.02*k,x+1.02*k,y+.2*k,y+.26*k,A+.1,A+1.42*k)
  for(let i=0;i<15;i++){const t=pi*i/14;box(x+.84*k*Math.cos(t),y+.31*k,A+(.72+.52*Math.sin(t))*k,.17*k,.1*k,.1*k,pinkS,pi/2-t)}
  blockM(x-w,x+w,y,head,A+.02,A+.1,pinkS);instance(idolG,seated,x,seat,A+.74*k,.82*k,k,.82*k,pi/2)
  instance(smooth,saffronGilt,x,seat+1.55*k,A+.13,.56*k,.56*k,.03);instance(ring,brass,x,seat+1.55*k,A+.15,1.9*k,1.9*k,1.3*k)
  for(const [h,r] of [[2.06,.46],[2.18,.34],[2.29,.22]]){box(x,seat+h*k,A+.62*k,1.44*r*k,.03,1.44*r*k,brass,pi/4);instance(bowl,saffronGilt,x,seat+h*k+.03,A+.62*k,r*2.2*k,-.55*k,r*2.2*k)}
 }
 // The main one is Adinath, after the client's picture (adinath.js): a carved seat under its cushion, a disc of marble behind the ring of light, and one parasol over the crown.
 blockM(G-1.2,G+1.2,top,4.02,A+.02,A+.1,pinkS);blockM(G-.94,G+.94,top,top+.04,A+.1,A+.96);blockM(G-.9,G+.9,top+.04,top+.12,A+.1,A+.92,vineM);blockM(G-.94,G+.94,top+.12,top+.15,A+.1,A+.96)
 adinath(x0+.12,top+.15+lift,CZ)
 instance(smooth,mar,G,top+.15+1232/700,A+.1,.6,.6,.03);for(let i=0;i<40;i++){const a=i*pi/20;instance(pearl,mar,G+.63*Math.cos(a),top+.15+1232/700+.63*Math.sin(a),A+.11,.034,.034,.03)}
 instance(bowl,saffronGilt,G,3.79,A+.34,.8,-.42,.8);for(let i=0;i<16;i++){const a=i*pi/8;instance(pearl,brass,G+.27*Math.cos(a),3.7,A+.34+.27*Math.sin(a),.016,.03,.016)}
 for(const s of [-1,1])shrineAt(s*2.3,.76,low,.72,3.34)
 // Carved posts, lintels and gables frame each of them.
 const post=(u,w,y,h,d)=>{blockM(G+u-w,G+u+w,y,h,A,A+d);box(G+u,(y+h)/2+.03,A+d+.01,1.4*w,h-y-1.2,.05,vineM);for(const v of [y+.12,h-.02])box(G+u,v,A+d*.66,2.7*w,.12,d+.18,mar)}
 for(const s of [-1,1]){post(s*1.36,.17,low,3.86,.3);post(s*3.1,.12,low,3.22,.24);const [p,q]=s>0?[G+1.53,G+3.32]:[G-3.32,G-1.53];blockM(p,q,3.26,3.4,A,A+.44);blockM(p,q-(s>0?.08:0),3.4,3.58,A,A+.34,vineM);instance(gableG,mar,G+s*2.3,3.3,A+.42,.7,.42,1)}
 blockM(G-1.72,G+1.72,3.9,4.06,A,A+.52);blockM(G-1.6,G+1.6,4.06,4.26,A,A+.4,vineM);instance(gableG,mar,G,3.94,A+.5,.9,.52,1)
 // Lamps: two standing ones and a row of small flames before the idols.
 for(const s of [-1,1]){const x=G+s*1.72,z=A+1.78,y=FLOOR+.14;instance(kalashG,brass,x,y,z,.24,.2,.24);box(x,y+.3,z,.035,.2,.035,brass);instance(bowl,brass,x,y+.4,z,.5,.5,.5);instance(smooth,flame,x,y+.54,z,.026,.065,.026)}
 for(const u of [-2.3,-1.9,-1.3,-.9,-.5,0,.5,.9,1.3,1.9,2.3]){const k=u?.3:.4,w=Math.abs(u)>1.6,y=w?low:top,z=A+(w?1.32:1.55);instance(bowl,brass,G+u,y+.05,z,k,k,k);instance(smooth,flame,G+u,y+.05+.34*k,z,.014,.036,.014)}
 // The two on the side walls: the same shrine, a little smaller again, each on its own pedestal. h turns heights above the pedestal into the mandir's.
 for(const [X,Z,a] of niches){
  const c=Math.cos(a),n=Math.sin(a),y=FLOOR+.7,h=v=>y+v;squeeze=new T.Matrix4().makeRotationY(a).setPosition(X-G*c-A*n,0,Z+G*n-A*c)
  blockM(G-.66,G+.66,FLOOR,FLOOR+.12,A,A+1.19);blockM(G-.6,G+.6,FLOOR+.12,y-.08,A,A+1.09,danceM);blockM(G-.66,G+.66,y-.08,y,A,A+1.15)
  shrineAt(0,.68,y,.52,h(1.85))
  for(const s of [-1,1]){blockM(G+s*.58-.07,G+s*.58+.07,y,h(1.85),A,A+.25);box(G+s*.58,h(.95),A+.255,.095,1.35,.03,vineM);for(const v of [.06,1.8])box(G+s*.58,h(v),A+.16,.2,.1,.35,mar)}
  blockM(G-.74,G+.74,h(1.85),h(1.97),A,A+.44);blockM(G-.68,G+.68,h(1.97),h(2.21),A,A+.35,vineM);blockM(G-.74,G+.74,h(2.21),h(2.28),A,A+.42);instance(gableG,mar,G,h(2.28),A+.1,1.25,.76,1.7)
  for(const u of [-.4,0,.4]){instance(bowl,brass,G+u,y+.05,A+1.06,.3,.3,.3);instance(smooth,flame,G+u,y+.152,A+1.06,.014,.036,.014)}
 }
 squeeze=null
 // The doorway from the stair hall: marble lining, carved posts, a lintel with a gable, and pink stone doors standing open.
 blockM(G-door-.1,G+door+.1,HEAD,HEAD+.2,z1,W)
 for(const s of [-1,1]){
  blockM(G+s*(door+.05)-.05,G+s*(door+.05)+.05,FLOOR-.05,HEAD,z1,W)
  box(G+s*(door+.13),FLOOR+1.2,W+.08,.24,2.4,.14,vineM);box(G+s*(door+.13),FLOOR+.17,W+.1,.32,.34,.2,mar)
  box(G+s*(door+.03),FLOOR+1.15,z1-.5,.07,2.26,.98,pinkS);for(let j=0;j<4;j++)for(const k of [-.24,.24])for(const e of [-.015,.075])box(G+s*(door+e),FLOOR+.33+j*.55,z1-.5+k,.04,.44,.42,doorM)
 }
 box(G,HEAD+.1,W+.09,2*door+.6,.2,.2,vineM);box(G,HEAD+.24,W+.1,2*door+.74,.08,.24,mar);instance(gableG,mar,G,HEAD+.27,W+.02,1.5,.46,1)
 lift=0
 // Nothing drawn here may stand in the way on the deck above.
 temple.solid.length=held
 for(const x of domes)lanterns.push([x,3.9,CZ,92,1,.85,.66])
 for(const [x,z,p] of [[domes[0],-5.1,30],[domes[1],-5.1,40],[domes[2],-5.1,40],[domes[3],-4.8,34],[domes[1]+.4,3.9,56],[domes[2],3.9,56],[domes[3],3.6,46],[xe-1.9,0,46],[11.2,CZ,46],[10.8,CZ-2.5,28],[11,CZ+2.1,28]])lanterns.push([x,3.7,z,p,1,.85,.66])
}
