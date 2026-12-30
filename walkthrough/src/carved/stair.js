// ---- The way into the ship and up to its deck: a carved door in the hull, and the staircase that climbs along the hull to its railed opening in the middle of the deck.
// Behind the ship's door lie the foot of the stair, on the side towards the bow, and the door of the lower mandir (ENTRY, lower.js). Heights of the door are for a deck at 8.16 m with risers of 17 cm; K scales them to the real deck.
// 44 risers of 15.9 cm join the floor behind the door and the deck. All heights are over the foot of the ship, which stands on the rock (onShip in carve.mjs). The stair is drawn in real metres; its sizes are BOWSTAIR (carve.mjs), shared with the hull and the walking rules.
let K=deck/8.16
// A round handrail through the given points, closed by a ball at both ends.
const handrail=(points,m,r=.024)=>{const line=points.map(([x,y,z])=>new T.Vector3(x,y*K,z)),c=new T.CatmullRomCurve3(line,false,'centripetal'),o=new T.Mesh(new T.TubeGeometry(c,Math.ceil(c.getLength()/.09),r,10),m);o.castShadow=o.receiveShadow=true;scene.add(o);for(const p of [line[0],line.at(-1)])instance(smooth,m,p.x,p.y,p.z,r*1.35,r*1.35,r*1.35)}
{
 const main={box,instance},deckLevel=deck
{
 const deck=8.16,box=(x,y,z,w,h,d,...k)=>main.box(x,y*K,z,w,h*K,d,...k),instance=(g,m,x,y,z,w=1,h=1,d=1,...k)=>main.instance(g,m,x,y*K,z,w,h*K,d,...k)
 const G=DOOR.x,H=DOOR.half,Q=DOOR.head,ZF=DOOR.front,PLATE1=Q+1.32,LINTEL=1.3,CROWN=1.5,d=DOOR.back,[M0,M1]=HOLD.mouth,F=.68,R=.17
 const slab=(x0,x1,y0,y1,z0,z1,m)=>box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,m)
 const tread=(x0,x1,y,z0,z1,m=trim)=>slab(x0,x1,y-.04,y,z0,z1,m)
 // The floor in the doorway, with its sill. The client left the steps up to it out for now, so it ends at the face of the frame, 3.7 m over the forecourt.
 slab(G-H-.15,G+H+.15,0,F-.05,7.3,ZF-.05,pinkS);slab(G-H-.15,G+H+.15,F-.05,F,d,ZF,courtP)
 // Carved doorway. The hull leans outward, so the frame stands upright in front of it, and in front of the scalloped ledge, which it crosses. It was raised at the client's request:
 // the passage is as high as the hull allows, and the plate over it (gate.js) needs the room above.
 for(const s of [-1,1]){
  const x=G+s*(H+.2)
  // The second slab is inside the first: it stops the sun, whose shadow would start too late right beside a single wall.
  slab(x-.2,x+.2,F-.05,Q+.1,d-.02,ZF,mar);slab(x-.08,x+.08,F-.3,Q+.05,d+.02,ZF-.1,mar);box(x,2.43,ZF+.02,.26,2.76,.06,vineM);box(x,.86,ZF-.02,.5,.36,.2,mar);box(x,Q+.02,ZF-.02,.5,.14,.2,mar)
  instance(colonG,mar,G+s*(H+.53),.7,ZF-.16,1.5,1.45*(Q-.6)/2.6,1.5);slab(G+s*(H+.53)-.15,G+s*(H+.53)+.15,.45,.72,7.3,ZF,mar);slab(G+s*(H+.53)-.15,G+s*(H+.53)+.15,Q+.1,Q+.2,7.3,ZF,mar)
  // An outer pillar under each end of the lintel, from the foot of the ship up, so that the sides of the gate run straight down from the block over it, as the client asked. The slender column stands between the two.
  const o=G+s*(H+.94);slab(o-.26,o+.26,0,Q+.1,7.4,ZF,mar);slab(G+s*(H+.54)-.15,G+s*(H+.54)+.15,0,Q+.1,7.4,ZF-.36,mar);box(o,2.43,ZF+.02,.32,2.76,.06,vineM);box(o,.86,ZF-.02,.6,.36,.2,mar);box(o,.16,ZF-.02,.62,.32,.24,mar);box(o,Q+.02,ZF-.02,.6,.14,.2,mar)
  // Pink doors stand open against the sides of the passage.
  box(G+s*(H-.04),F+1.58,7.55,.06,3.12,1.2,pinkS);for(let j=0;j<5;j++)for(const k of [-.29,.29])box(G+s*(H-.08),F+.36+j*.61,7.55+k,.04,.46,.5,doorM);instance(smooth,brass,G+s*(H-.11),F+1.15,8.09,.035,.035,.035)
 }
 slab(G-H-LINTEL,G+H+LINTEL,Q+.09,Q+.35,7.4,ZF+.08,mar);box(G,Q+.22,ZF+.09,2*(H+LINTEL)-.2,.17,.05,vineM);slab(G-H-LINTEL-.1,G+H+LINTEL+.1,Q+.35,Q+.42,7.4,ZF+.17,mar)
 // LINTEL and CROWN are how far the lintel and the cornice reach past the opening on each side; the client asked for both to be wider.
 // Over the lintel, the block that carries the name plate, then the cornice and the stepped gable.
 slab(G-H-1.2,G+H+1.2,Q+.42,PLATE1,7.6,ZF,mar);for(const s of [-1,1])box(G+s*(H+1.04),(Q+.42+PLATE1)/2,ZF+.02,.16,PLATE1-Q-.5,.06,vineM)
 slab(G-H-CROWN+.1,G+H+CROWN-.1,PLATE1,PLATE1+.08,8.29,ZF+.17,mar);slab(G-H-CROWN+.2,G+H+CROWN-.2,PLATE1+.08,PLATE1+.2,8.29,ZF+.06,velaP);slab(G-H-CROWN,G+H+CROWN,PLATE1+.2,PLATE1+.28,8.29,ZF+.2,mar)
 instance(gableG,mar,G,PLATE1+.26,ZF-.04,2.5,.56,1.2);box(G,PLATE1+.41,ZF+.14,.24,.24,.05,rosetteM)
 // White marble ceiling over the passage, under the layers of the hull, with a small cornice along both walls.
 slab(G-H-.15,G+H+.15,Q,Q+.1,d,ZF-.02,mar);for(const s of [-1,1])slab(G+s*(H+.11)-.04,G+s*(H+.11)+.04,Q-.068,Q,d,7.6,mar)
 lanterns.push([G,2.05,6.4,14,1,.93,.85],[G,1.9,8.9,5])
 // The foot of the stair, behind the mandir's side door: its floor, walls and ceiling. It lies between the ship's door and that one.
 {
  const G=ENTRY.x,H=ENTRY.half,e=HOLD.door,x0=G-H-.15,x1=G+H+.15
  slab(x0,x1,F-.05,F,e,M1,courtP);slab(x0,x1,Q,Q+.1,e,M1,mar)
  slab(x0-.04,x0+.15,F-.05,Q+.1,e,M1+.02,mar);slab(x1-.15,x1+.04,F-.05,Q+.1,e,M0+.02,mar)
  slab(x0-.25,x0,F-.05,Q+.1,e-.02,M0-.02,mar);slab(x1,x1+.25,F-.05,Q+.1,e-.02,M0-.02,mar)
  slab(x0+.14,x0+.2,Q-.068,Q,e,M1,mar)
  lanterns.push([G,2.05,5.8,14,1,.93,.85])
 }
}
// ---- The staircase, in real metres, 6 ft wide. It climbs along the hull, goes on the level and climbs again, turns round and climbs back beside the second room; a passage over the first flight leads to the last one, which goes up along the ship's railing to the deck close to the ship's door, where one comes out facing the bow.
{
 K=1
 const {box,instance}=main,{low:F,rise:R,tread:G,first:N1,second:N2,back:NB,third:N3,foot:A,land0:B0,land1:B1,top1:U,far:E,end:EZ,cross:CX,west:XL,slab:TH,side:[W0,W1],turnY:V,mid:Y,high:L,well,top:C}=BOWSTAIR,{mouth:[Z0,Z1]}=HOLD,{half:H,length:END,run:GO,lap:LAP,inner:I,outer:J,dir:TO}=well,S=H+.05,X0=HOLD.inner[0][0]
 const slab=(x0,x1,y0,y1,z0,z1,m=mar)=>box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,m)
 const sheet=(l,y,h,m)=>{const g=new T.ExtrudeGeometry(new T.Shape(l.map(([x,z])=>new T.Vector2(x-22.7,-z))),{depth:h,bevelEnabled:false});g.rotateX(-pi/2);g.translate(22.7,y,0);g.rotatedUp=g.shown=true;const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;scene.add(o)}
 // Height of the line of the steps on each flight.
 const up=x=>x<B0?F+R*Math.max(0,(x-A)/G+1):x<B1?Y:x<U?Y+R*((x-B1)/G+1):V,up2=x=>x>U?V:x>B1?V+R*((U-x)/G+1):L,up3=s=>L+R*(s/GO+1)
 // The last flight is curved and lies against the ship's railing (well in carve.mjs). on gives a place by the metres s up along its middle line and o to the side of the railing; bent draws a block between two of each, in n straight pieces. rise tilts it with the steps.
 const on=wellPoint,at3=s=>well.a0+TO*s/well.r,bent=(s0,s1,o0,o1,y0,y1,m,n=8,rise=0)=>{
  for(let i=0;i<n;i++){const s=s0+(s1-s0)*(i+.5)/n,[x,z]=on(s,(o0+o1)/2),l=(s1-s0)/n*(1+Math.max(o0,o1)/well.r)+.002,y=rise*(s-s0);box(x,(y0+y1)/2+y,z,Math.hypot(l,rise*l),y1-y0,o1-o0,m,at3(s),TO*Math.atan(rise))}
 }
 const [NE,NW,NN]=BOWSTAIR.niches
 // Walls of white marble, up to `top`; a slim one has a flat cornice, a plain one none. n is the side of the open stair: 1 for +z on a wall that runs along x.
 const wall=(x,z,X,Z,n,y0,flat,{slim,top=C,plain=top<C,hole}={})=>{
  const l=Math.hypot(X-x,Z-z),a=-Math.atan2(Z-z,X-x),co=(X-x)/l,si=(Z-z)/l
  const at=(y0,y1,d,m)=>box((x+X)/2-si*n*d/2,(y0+y1)/2,(z+Z)/2+co*n*d/2,l,y1-y0,d,m,a)
  // Round the opening of a shrine (BOWSTAIR.niches) the wall is drawn in four pieces: beside it on both sides, under it and over it. The cornice runs on over it where there is room.
  if(hole){
   const c=(hole.x-x)*co+(hole.z-z)*si,p=c-hole.half,q=c+hole.half,P=u=>[x+co*u,z+si*u],h=hole.y+hole.tall,over=h>C-.43
   for(const [u,v] of [[0,p],[q,l]])wall(...P(u),...P(v),n,y0,flat,{plain:!over})
   wall(...P(p),...P(q),n,y0,flat,{top:hole.y});wall(...P(p),...P(q),n,h,undefined,{plain:true});if(over)return
  }else at(y0,top,.04,mar)
  if(!plain){at(C-.43,C-.07,slim?.045:.06,vineM);at(C-.07,C,slim?.05:.12,mar)}if(flat!==undefined&&!hole){at(flat,flat+.3,.05,eleM);at(flat+.3,flat+.36,.07,mar)}
 }
 // Q is the ceiling under the passage, SB and SC where the last flight's lines reach the ends of the passage.
 const Q=L-TH,arcAt=(x,o)=>(Math.asin((x-well.cx)/(well.r+o))-well.a0)*well.r,SB=arcAt(XL,J),BW=B1-.1,SC=arcAt(BW,-I),zJ=on(SB,J)[1],low={top:Q}
 // The passage ends at the wall BW, a little before the second flight, so that its first step has the full height over it.
 // The first flight and the level stretch, all under the passage.
 for(const [z,n] of [[Z0,1],[Z1,-1]]){wall(X0,z,B0,z,n,F-.04,undefined,low);wall(B0,z,BW,z,n,Y-.2,Y,low)}
 slab(X0,BW+.04,Q,L-.05,Z0,Z1);slab(X0,XL,Q,C,Z0,NW.z-NW.half);slab(X0,XL,Q,NW.y,NW.z-NW.half,Z1);slab(X0,XL,NW.y+NW.tall,C,NW.z-NW.half,Z1)
 // The second flight, and the landing where one turns round.
 for(const [z,n] of [[Z0,1],[Z1,-1]])wall(BW,z,U,z,n,Y-.1);wall(U,Z1,E,EZ,-1,V-.1,V);wall(E,W0,E,EZ,1,V-.1,V,{hole:NE});wall(U,W0,E,W0,1,V-.1,V)
 slab(U-.04,U+.01,V-.1,C,W1-.04,Z0+.04);slab(U-.02,U+.05,C-.07,C,W1-.1,Z0+.1);slab(U-.02,U+.03,C-.43,C-.07,W1-.06,Z0+.06,vineM)
 // Back beside the second room.
 wall(B1,W0,U,W0,1,V-.1);wall(BW,W1,U,W1,-1,V-.1)
 // The passage: past the end wall of the mandir's hall, along that hall, and the landing before the last flight.
 wall(CX,W0,B1,W0,1,L-.1,L,{hole:NN});wall(CX,W0,CX,Z0,-1,L-.1,L);wall(XL,Z0,CX,Z0,1,L-.1,L);wall(XL,Z0,XL,zJ,-1,L-.1,L,{hole:NW})
 for(let i=0;i<4;i++){const a=SB+(-LAP-SB)*i/4,b=SB+(-LAP-SB)*(i+1)/4;wall(...on(a,J+.006),...on(b,J+.006),-1,L-.1,L)}
 // The wall between the passage and the last flight, which goes on past the deck end of the flight to the wall across the end of the passage.
 bent(0,SC,-I,-H-.01,L-.1,C,mar,8);bent(0,SC,-I-.02,-I,C-.43,C-.07,vineM,8);bent(0,SC,-I-.08,-I,C-.07,C,mar,8);bent(0,SC,-I-.03,-I,L,L+.3,eleM,8);bent(0,SC,-I-.045,-I,L+.3,L+.36,mar,8)
 {const z=on(SC,-I)[1]+.05;slab(BW-.04,BW+.04,Q,C,W1-.04,Z1+.04);slab(BW-.06,BW+.06,C-.43,C-.07,W1-.06,Z1,vineM);slab(BW-.12,BW+.12,C-.07,C,W1-.1,Z1);slab(BW-.07,BW-.04,L,L+.3,W1,z,eleM)}
 // The end wall over the way in, seen by whoever comes down.
 slab(X0,X0+.04,DOOR.head*deck/8.16-.05,Q,Z0,Z1);slab(X0+.04,X0+.10,Q-.2,Q-.05,Z0,Z1,vineM);slab(X0+.04,X0+.14,Q-.05,Q,Z0,Z1)
 // Panels of figures beside the flights, at eye level, and a row above them where the wall is tallest.
 const panel=(x,y,z,n,h=1.9)=>{box(x,y,z+n*.045,1.1,h,.02,mar);box(x,y,z+n*.055,.9,h-.2,.02,figM)}
 for(const x of [A+.75,A+2.3])panel(x,up(x)+1.7,Z0,1,1.5);panel(27.4,Y+1.1,Z0,1,1.4);panel(30.0,up2(30)+1.4,W0,1,1.3);panel(31.6,V+1.6,W0,1);for(const x of [24.0,25.9])panel(x,L+1.15,Z0,1,1.4)
 // The end walls where one turns round and at the foot of the last flight, and the wall at the top of the third flight, hold shrines (stair-shrine.js).
 // The wall along the hull has round windows instead, after the client's picture: the brass ring of the ship's windows in a pale splayed rim of marble, at eye level of whoever climbs. The sun through them leaves pools of light under them and on the wall across.
 {
  const splay=new T.LatheGeometry([[.46,.075],[.475,.085],[.60,.030],[.625,.030],[.64,.015],[.64,-.05]].reverse().map(q=>new T.Vector2(...q)),56);splay.rotateX(pi/2);splay.userData.part='stair window'
  const k=.85;for(let i=0;i<5;i++){
   const x=A+.3+1.22*i,y=Math.min(up(x)+1.72,Q-.63),z=Z1+.01 // Sunk into the wall, so that the way stays 6 ft wide.
   instance(splay,mar,x,y,z,k,k,1,pi);instance(windowRingG,ringInsideM,x,y,z-.045,k,k,1,pi);instance(windowLotusG,inkInsideM,x,y,z-.045,k,k,1,pi);instance(windowPaneG,windowViewM,x,y,z-.085,k,k,1,pi)
   instance(poolG,sunPoolM,x+.24,y-.92,Z1-.075,.5,.9,1,pi,-.32);instance(poolG,sunPoolM,Math.min(x+.4,B1-.45),y-.35,Z0+.075,.7,1.3,1,0,-.32)
  }
 }
 // Steps. Each stands on the solid hull. The riser is a block of its own, no higher than what one sees of it: the light of a taller one was measured half inside the step below and left black smears.
 for(let n=1;n<NB;n++){const x=U-n*G,y=V+n*R;slab(x,x+G,y-R,y-.04,W0,W1);slab(x,x+G-.02,y-.4,y-R,W0,W1);slab(x,x+G+.025,y-.04,y,W0,W1,trim)}
 for(const [n1,x1,y1,a,b] of [[N1,A,F,Z0,Z1],[N2,B1,Y,Z0,Z1]])for(let n=1;n<n1;n++){const x=x1+(n-1)*G,y=y1+n*R;slab(x,x+G,y-R,y-.04,a,b);slab(x+.02,x+G,Math.max(F-.04,y-.4),y-R,a,b);slab(x-.025,x+G,y-.04,y,a,b,trim)}
 // The last steps point to the middle of the curve.
 for(let n=1;n<N3;n++){
  const s=(n-1)*GO,y=L+n*R,t=at3(s)
  const step=(s0,l,y0,y1,m)=>{const [x,z]=on(s0,0);box(x+TO*Math.cos(t)*l/2,(y0+y1)/2,z-TO*Math.sin(t)*l/2,l,y1-y0,2*H+.004,m,t)}
  step(s,GO*1.05,y-R,y-.04,mar);step(s-.025,GO*1.05+.025,y-.04,y,trim)
 }
 // A skirting that follows each flight, on both walls.
 const skirt=(x0,y0,x1,y1,z,d)=>box((x0+x1)/2,(y0+y1)/2,z,Math.hypot(x1-x0,y1-y0),.2,d,eleM,0,Math.atan2(y1-y0,x1-x0))
 for(const [z,n] of [[Z0,1],[Z1,-1]])skirt(A,F+R+.12,B0,Y+.12,z+n*.025,.05);for(const [z,n] of [[Z0,1],[Z1,-1]])skirt(B1,Y+R+.12,U,V+.12,z+n*.025,.05);for(const [z,n] of [[W0,1],[W1,-1]])skirt(B1,L+.12,U,V+R+.12,z+n*.025,.05)
 for(const o of [-H,H-.025])bent(0,END-1.1,o,o+.025,L+R+.02,L+R+.22,eleM,6,R/GO)
 // The level stretch, the two landings, and the ceiling over all but the opening.
 slab(B0-.015,B1,Y-.2,Y-.04,Z0,Z1);slab(B0-.025,B1,Y-.04,Y,Z0,Z1,courtP)
 {
  const l=x=>[[x,W0],[E,W0],[E,EZ],[U,Z1],[x,Z1]];sheet(l(U-.015),V-.2,.16,mar);sheet(l(U-.025),V-.04,.04,courtP)
  const rim=[0,1,2,3,4].map(i=>on(SB*i/4,J)),edge=[4,3,2,1,0].map(i=>on(SC*i/4,-I)),f=[[XL,Z0],[CX,Z0],[CX,W0],[B1,W0],[B1,W1],[BW,W1],...edge,on(.02,-I),on(.02,J),...rim];sheet(f,L-.1,.06,mar);sheet(f,L-.04,.04,courtP);slab(B1,B1+.025,L-.04,L,W0,W1,trim);slab(B1-.03,B1+.02,L-.2,L-.04,W0,W1)
  sheet([[X0,Z0],[CX,Z0],[CX,W0],[E,W0],[E,EZ],[U,Z1],[B1,Z1],...edge,on(-LAP,-I),on(-LAP,J),...rim.slice(1),[XL,Z1],[X0,Z1]],C,.05,mar)
 }
 bent(END-.02,END+.015,-H,H,C+.01,deck-.03,mar,1);bent(END-.025,END+.26,-H,H,deck-.03,deck+.014,trim,1)
 // Under the open sky the short blocks of both side walls showed as patches with dark slots between them. One smooth curved face of marble lines each wall, from just under the steps to the edge of the deck. It stands exactly on the 5 ft line, and the blocks stand up to 1 cm behind it. n is the side it looks to.
 const lining=(o,s0,n)=>{
  const N=48,s1=END+.01,P=[],U=[],V=[],I=[],top=deck+.011,foot=s=>s<0?L-.1:L+R*s/GO-.15;let l=0
  for(let i=0;i<=N;i++){const s=s0+(s1-s0)*i/N,[x,z]=on(s,o),a=at3(s);for(const v of [0,1]){P.push(x,v?top:foot(s),z);U.push(n*Math.sin(a),0,n*Math.cos(a));V.push(i/N,v)}}
  for(let i=0;i<N;i++){const a=2*i;n*TO>0?I.push(a,a+2,a+3,a,a+3,a+1):I.push(a,a+3,a+2,a,a+1,a+3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(U,3));g.setAttribute('uv',new T.Float32BufferAttribute(V,2));g.setIndex(I);g.type='LoftGeometry';g.metres=[s1-s0,top-L+.1];g.userData.part='stair lining'
  const m=new T.Mesh(g,mar);m.castShadow=m.receiveShadow=true;scene.add(m)
 }
 // The marble edge of the opening in the deck.
 bent(-LAP-.03,-LAP+.01,-H,H,C,deck+.012,trim,1);for(const o of [-S-.01,H+.006])bent(-LAP,END,o,o+S-H,C,deck+.012,trim)
 lining(H,-LAP,-1);lining(-H,0,1)
 // Handrails on both sides of every flight, gilt as the lamps: plain brass has nothing bright to mirror in here and turned olive.
 {
  const h=.92,q=.11,run=(x0,x1,z,n,f,k=q)=>{handrail([[x0-Math.sign(x1-x0)*.25,f(x0)+h-.08,z+n*k],...Array.from({length:9},(_,i)=>{const x=x0+(x1-x0)*i/8;return [x,f(x)+h,z+n*k]}),[x1+Math.sign(x1-x0)*.2,f(x1)+h+.02,z+n*k]],giltM);for(let i=0;i<4;i++){const x=x0+(x1-x0)*(i+.3)/4;box(x,f(x)+h-.03,z+n*k/2,.018,.018,k,giltM)}}
  for(const [z,n] of [[Z0,1],[Z1,-1]])run(A,B0-.1,z,n,up);for(const [z,n] of [[Z0,1],[Z1,-1]])run(B1,U-.1,z,n,up);for(const [z,n] of [[W0,1],[W1,-1]])run(U,B1+.1,z,n,up2)
  for(const [o,w] of [[-H+.07,-H],[H-.07,H+.05]]){
   const s0=.1,s1=END-.25,y=s=>up3(s)+h;handrail([[s0-.25,y(s0)-.08],...Array.from({length:13},(_,i)=>{const s=s0+(s1-s0)*i/12;return [s,y(s)]}),[s1+.2,y(s1)+.02]].map(([s,y])=>{const [x,z]=on(s,o);return [x,y,z]}),giltM)
   for(let i=0;i<4;i++){const s=s0+(s1-s0)*(i+.3)/4;bent(s-.009,s+.009,Math.min(o,w),Math.max(o,w),y(s)-.039,y(s)-.021,giltM,1)}
  }
 }
 // The rail round the opening on the deck, which is open towards the bow. The client had the heavy sides with pillars and lit screens taken away: the ship's own railing guards the side along the hull, and a slim brass railing the other side and the end, so that both take little room.
 lift=deck
 {
  const o=H+.025,s0=-LAP-.02,s1=END-.03,TOP=1.02,c0=on(s0,-o),c1=on(s0,H+.02),part=(g,n)=>{g.userData.part=n;return g},rod=(a,b,n)=>new T.LatheGeometry([new T.Vector2(b,-.5),new T.Vector2(a,.5)],n),bar=part(rod(.009,.009,8),'stair baluster'),newel=part(rod(.021,.024,14),'stair newel')
  const line=(at,l,n)=>{
   handrail(Array.from({length:13},(_,i)=>{const [x,z]=at(i/12);return [x,deck+TOP,z]}),brass)
   for(let i=0;i<8;i++){const [x,z,r]=at((i+.5)/8);box(x,.10,z,l/8+.002,.022,.022,brass,r);box(x,.86,z,l/8+.002,.016,.016,brass,r)}
   for(let i=1;i<n;i++){const [x,z]=at(i/n);instance(bar,brass,x,TOP/2,z,1,TOP,1)}
   for(let i=0;i<24;i++){const [x0,z0]=at(i/24),[x1,z1]=at((i+1)/24);keepOut(Math.min(x0,x1)-.02,Math.min(z0,z1)-.02,Math.max(x0,x1)+.02,Math.max(z0,z1)+.02)}
  }
  line(u=>{const s=s0+(s1-s0)*u;return [...on(s,-o),at3(s)]},(s1-s0)*(1-o/well.r),40)
  line(u=>[c0[0]+(c1[0]-c0[0])*u,c0[1]+(c1[1]-c0[1])*u,at3(s0)+pi/2],o+H+.02,14)
  for(const [x,z] of [c0,on((s0+s1)/2,-o),on(s1,-o),c1]){instance(newel,brass,x,TOP/2,z,1,TOP,1);instance(smooth,brass,x,TOP+.02,z,.036,.036,.036);box(x,.012,z,.08,.024,.08,brass)}
 }
 lift=0
 // Lamps: bowls that hang high over the first flight and its landing, and on the walls where the ceiling is low.
 for(const [x,y,z,p,k] of [[A+.55,4.35,(Z0+Z1)/2,40,1.1]]){box(x,(y+Q)/2,z,.018,Q-y,.018,brass);instance(bowl,giltM,x,y,z,k,k,k);instance(smooth,flame,x,y+.2,z,.035,.085,.035);lanterns.push([x,y-.25,z,p,1,.93,.85])}
 for(const [x,y,z,p] of [[26.6,Y+1.5,Z0,22],[28.4,Y+1.5,Z0,22],[30.2,up(30.2)+1.75,Z0,26],[29.35,up2(29.35)+1.6,W0,20],[30.65,up2(30.65)+1.75,W0,22],[32.25,V+1.85,W0,22],[23.15,L+1.55,Z0,18]]){wallLamp(x,y,z+.04,0);lanterns.push([x,y+.15,z+.4,p,1,.93,.85])}
 // Beside the last flight the passage is 4 ft wide, so its lamp is a flat one on the ceiling, out of the way of the shoulders.
 {const x=25.2,z=5.45;instance(bowl,giltM,x,C-.01,z,.5,.16,.5);instance(globeG,glassM,x,C-.035,z,.11,.03,.11);lanterns.push([x,C-.25,z,20,1,.93,.85])}
 K=deckLevel/8.16
}
}
