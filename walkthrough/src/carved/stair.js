// ---- The way into the ship and up to its deck: steps and a landing, a carved door in the hull, and the staircase in the bow with its railed opening in the middle of the deck.
// Behind the ship's door the mandir's own door lies straight ahead (lower.js), and the passage to the stair turns off to the right, along the hull. Heights of the door are for a deck at 8.16 m with risers of 17 cm; K scales them to the real deck.
// 4 risers outside and 44 inside, all of 15.9 cm, join the ground and the deck. The stair in the bow is drawn in real metres; its sizes are BOWSTAIR (carve.mjs), shared with the hull and the walking rules.
let K=deck/8.16
// A round handrail through the given points, closed by a ball at both ends.
const handrail=(points,m,r=.024)=>{const line=points.map(([x,y,z])=>new T.Vector3(x,y*K,z)),c=new T.CatmullRomCurve3(line,false,'centripetal'),o=new T.Mesh(new T.TubeGeometry(c,Math.ceil(c.getLength()/.09),r,10),m);o.castShadow=o.receiveShadow=true;scene.add(o);for(const p of [line[0],line.at(-1)])instance(smooth,m,p.x,p.y,p.z,r*1.35,r*1.35,r*1.35)}
{
 const main={box,instance},deckLevel=deck
{
 const deck=8.16,box=(x,y,z,w,h,d,...k)=>main.box(x,y*K,z,w,h*K,d,...k),instance=(g,m,x,y,z,w=1,h=1,d=1,...k)=>main.instance(g,m,x,y*K,z,w,h*K,d,...k)
 const G=DOOR.x,H=DOOR.half,Q=DOOR.head,ZF=DOOR.front,PLATE1=Q+1.32,LINTEL=1.3,CROWN=1.5,d=HOLD.door,[M0,M1]=HOLD.mouth,F=.68,R=.17
 const slab=(x0,x1,y0,y1,z0,z1,m)=>box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,m)
 const tread=(x0,x1,y,z0,z1,m=trim)=>slab(x0,x1,y-.04,y,z0,z1,m)
 // Steps and landing before the door
 for(let i=1;i<4;i++){slab(G-H-.3,G+H+.3,0,i*R-.04,9.55,10.45-.3*(i-1),pinkS);slab(G-H-.33,G+H+.33,i*R-.04,i*R,9.55,10.47-.3*(i-1),trim)}
 slab(G-H-.3,G+H+.3,0,F-.05,7.3,9.55,pinkS);slab(G-H-.33,G+H+.33,F-.05,F,7.3,9.57,courtP);slab(G-H-.15,G+H+.15,F-.05,F,d,7.3,courtP)
 for(const s of [-1,1]){
  slab(G+s*(H+.32)-.03,G+s*(H+.32)+.03,.3,F-.08,7.6,9.5,velaP)
  const x=G+s*(H+.2),l=9.5-ZF,z=(9.5+ZF)/2
  box(x,F+.07,z,l,.14,.2,pinkS,pi/2);box(x,F+.4,z,l,.52,.07,jalaW,pi/2);box(x,F+.71,z,l,.1,.2,trim,pi/2)
  for(const e of [9.5]){box(x,F+.46,e,.24,.92,.24,trim);box(x,F+.95,e,.32,.07,.32,pinkS);instance(bowl,brass,x,F+1.1,e,.8,.8,.8);instance(smooth,flame,x,F+1.24,e,.026,.065,.026)}
 }
 // Carved doorway. The hull leans outward, so the frame stands upright in front of it, and in front of the scalloped ledge, which it crosses. It was raised at the client's request:
 // the passage is as high as the hull allows, and the plate over it (gate.js) needs the room above.
 for(const s of [-1,1]){
  const x=G+s*(H+.2)
  slab(x-.2,x+.2,F-.05,Q+.1,s<0?d:M1-.02,ZF,mar);if(s>0)slab(x-.2,x+.2,F-.05,Q+.1,d,M0+.02,mar);box(x,2.43,ZF+.02,.26,2.76,.06,vineM);box(x,.86,ZF-.02,.5,.36,.2,mar);box(x,Q+.02,ZF-.02,.5,.14,.2,mar)
  instance(colonG,mar,G+s*(H+.53),.7,ZF-.16,1.5,1.45*(Q-.6)/2.6,1.5);slab(G+s*(H+.53)-.15,G+s*(H+.53)+.15,.45,.72,7.3,ZF,mar);slab(G+s*(H+.53)-.15,G+s*(H+.53)+.15,Q+.1,Q+.2,7.3,ZF,mar)
  // An outer pillar under each end of the lintel, from the ground up, so that the sides of the gate run straight down from the block over it, as the client asked. The slender column stands between the two.
  const o=G+s*(H+.94);slab(o-.26,o+.26,0,Q+.1,7.4,ZF,mar);slab(G+s*(H+.54)-.15,G+s*(H+.54)+.15,0,Q+.1,7.4,ZF-.36,mar);box(o,2.43,ZF+.02,.32,2.76,.06,vineM);box(o,.86,ZF-.02,.6,.36,.2,mar);box(o,.16,ZF-.02,.62,.32,.24,mar);box(o,Q+.02,ZF-.02,.6,.14,.2,mar)
  // Pink doors stand open against the sides of the passage.
  box(G+s*(H-.04),F+1.58,7.55,.06,3.12,1.2,pinkS);for(let j=0;j<5;j++)for(const k of [-.29,.29])box(G+s*(H-.08),F+.36+j*.61,7.55+k,.04,.46,.5,doorM);instance(smooth,brass,G+s*(H-.11),F+1.15,8.09,.035,.035,.035)
 }
 slab(G-H-LINTEL,G+H+LINTEL,Q+.09,Q+.35,7.4,ZF+.08,mar);box(G,Q+.22,ZF+.09,2*(H+LINTEL)-.2,.17,.05,vineM);slab(G-H-LINTEL-.1,G+H+LINTEL+.1,Q+.35,Q+.42,7.4,ZF+.17,mar)
 // LINTEL and CROWN are how far the lintel and the cornice reach past the opening on each side; the client asked for both to be wider.
 // Over the lintel, the block that carries the name plate, then the cornice and the stepped gable.
 slab(G-H-1.2,G+H+1.2,Q+.42,PLATE1,7.6,ZF,mar);for(const s of [-1,1])box(G+s*(H+1.04),(Q+.42+PLATE1)/2,ZF+.02,.16,PLATE1-Q-.5,.06,vineM)
 slab(G-H-CROWN+.1,G+H+CROWN-.1,PLATE1,PLATE1+.08,7.6,ZF+.17,mar);slab(G-H-CROWN+.2,G+H+CROWN-.2,PLATE1+.08,PLATE1+.2,7.6,ZF+.06,velaP);slab(G-H-CROWN,G+H+CROWN,PLATE1+.2,PLATE1+.28,7.6,ZF+.2,mar)
 instance(gableG,mar,G,PLATE1+.26,ZF-.04,2.5,.56,1.2);box(G,PLATE1+.41,ZF+.14,.24,.24,.05,rosetteM)
 // White marble ceiling over the passage, under the layers of the hull, with a small cornice along both walls.
 slab(G-H-.15,G+H+.15,Q,Q+.1,d,ZF-.02,mar);for(const s of [-1,1])slab(G+s*(H+.11)-.04,G+s*(H+.11)+.04,Q-.068,Q,s<0?d:M1,7.6,mar)
 lanterns.push([G,2.05,6.9,14,1,.93,.85],[G,1.9,9.0,5])
}
// ---- The staircase in the bow, in real metres. The passage ends at its foot: up the middle towards the stern to a half landing, back along the north side, round a landing in the bow and over the first flight onto the deck in front of the temple.
// Between the two lower flights stands a wall that ends in a parapet, so that light from the opening in the deck reaches the foot of the stair.
{
 K=1
 const {box,instance}=main,{low:F,rise:R,foot:A,pad:Z,tread:G,first:N1,second:N2,third:N3,m0:M,m1:U,turn:B,end:E,out:O,half:H,side:Q,far:N,cut:V,land,open:P,top:C,pass:D}=BOWSTAIR,Y=F+N1*R,L=Y+N2*R,W=HOLD.inner.at(-1)[0]
 const slab=(x0,x1,y0,y1,z0,z1,m=mar)=>box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,m)
 const up=x=>F+R*((A-x)/G+1),on=x=>Y+R*((x-U)/G+1),back=x=>L+R*((B-x)/G+1),c=V*Math.SQRT2
 // Walls: the south side, open to the passage at the foot of the stair, the end of the half landing, the north side, and the landing in the bow with its cut corner.
 slab(M-.05,W,F-.04,C,H,H+.05);slab(W,Z,D,C,H,H+.05);slab(Z,E,L-.3,C,H,H+.05);slab(M-.05,M,Y-.1,C,-N-.05,H);slab(M,E-V,Y-.1,C,-N-.05,-N);slab(E,E+.05,L-.1,C,V-N,H+.05)
 box(E-V/2+.018,(L-.1+C)/2,V/2-N-.018,c+.04,C-L+.1,.05,mar,-pi/4)
 // The wall behind the foot of the stair, up to the underside of the last flight, with a panel of figures that faces whoever comes down.
 slab(Z-.04,Z,F-.04,back(Z)-.3,-H,H+.05);box(Z-.06,F+.17,0,.05,.34,2*H,eleM);box(Z-.06,F+1.75,0,.05,2.3,2*H-.3,mar);box(Z-.09,F+1.75,0,.05,2.08,2*H-.52,figM);box(Z-.05,D-.2,0,.04,.3,2*H,vineM)
 // The wall between the lower flights: a parapet along the side flight, and further on the side of the last flight, with a parapet of its own.
 {
  const tip=B-((C-1.02-L)/R-1)*G,u=B-((C+.28-L)/R-1)*G,w=(B+U-G*((1.3-(L-Y))/R))/2,z=-(H+Q)/2,s=new T.ExtrudeGeometry(new T.Shape([[U,F-.04],[B+.12,F-.04],[B+.12,back(B)+1.02],[tip,C],[u,C],[w,back(w)-.28],[U,on(U)+1.02]].map(p=>new T.Vector2(...p))),{depth:Q-H,bevelEnabled:false});instance(s,mar,0,0,-Q)
  const cap=(x0,y0,x1,y1)=>box((x0+x1)/2,(y0+y1)/2+.02,z,Math.hypot(x1-x0,y1-y0),.06,Q-H+.08,trim,0,Math.atan2(y1-y0,x1-x0))
  cap(tip,C,B+.12,back(B)+1.02);cap(U,on(U)+1.02,w,on(w)+1.02)
  slab(B-.08,B+.14,L-.1,L+1.24,z-.11,z+.11);slab(B-.11,B+.17,L+1.24,L+1.31,z-.14,z+.14,trim);instance(kalashG,brass,B+.03,L+1.31,z,.18,.2,.18)
  slab(U-.14,U+.08,Y-.04,Y+1.26,z-.11,z+.11);slab(U-.17,U+.11,Y+1.26,Y+1.33,z-.14,z+.14,trim);instance(kalashG,brass,U-.03,Y+1.33,z,.18,.2,.18)
 }
 // Steps. Each stands on the solid hull or on the one below it; those of the last flight carry themselves.
 for(let n=1;n<N1;n++){const x=A-n*G,y=F+n*R;slab(x,x+G,Math.max(F-.04,y-1),y-.04,-H,H);slab(x,x+G+.025,y-.04,y,-H,H,trim)}
 for(let n=1;n<N2;n++){const x=U+(n-1)*G,y=Y+n*R;slab(x,x+G,Math.max(Y-.04,y-1),y-.04,-N,-Q);slab(x-.025,x+G,y-.04,y,-N,-Q,trim)}
 for(let n=1;n<N3;n++){const x=B-n*G,y=L+n*R;slab(x,x+G,y-.28,y-.04,-H,H);slab(x,x+G+.025,y-.04,y,-H,H,trim)}
 slab(M,U,Y-.18,Y-.04,-N,H);slab(M,U+.025,Y-.04,Y,-H,H,courtP);slab(M,U,Y-.04,Y,-N,-H,courtP)
 slab(B,E,L-.2,L-.04,-N,H);slab(B-.025,E,L-.04,L,-N,-Q,courtP);slab(B,E,L-.04,L,-Q,H,courtP)
 slab(O-.02,O,C-.1,deck-.03,-H,H);slab(O-.26,O+.025,deck-.03,deck+.014,-H,H,trim)
 // Ceiling, and the marble edge of the opening in the deck.
 slab(M,O,C,C+.05,-H,H);slab(P,E,C,C+.05,-H,H);slab(M,E,C,C+.05,-N,-H);slab(P-.01,P+.03,C,deck+.012,-H,H,trim);for(const s of [-1,1])slab(O,P,C+(s<0?.05:0),deck+.012,s<0?-H-.05:H,s<0?-H:H+.05)
 // Carved bands: round the landing in the bow, and along the walls under the ceiling.
 for(const [y,h,m,e] of [[C-.23,.4,velaW,.05],[C-.46,.04,brass,.07],[C-.02,.04,brass,.07]]){box(E-e/2,y,(H+V-N)/2,e,h,H+N-V,m);box((B+E)/2,y,H-e/2,land,h,e,m);box((B+E-V)/2,y,-N+e/2,land-V,h,e,m);box(E-V/2-e*.35,y,V/2-N+e*.35,c,h,e,m,-pi/4)}
 box(E-.04,L+1.02,-.64,.06,1.2,1.2,mar);box(E-.08,L+1.02,-.64,.04,1.04,1.04,rosetteM)
 box((M+B)/2,C-.12,H-.05,B-M,.2,.1,vineM);box((M+B)/2,C-.12,-N+.05,B-M,.2,.1,vineM);box(M+.05,C-.12,(H-N)/2,.1,.2,H+N-.2,vineM)
 // The end wall of the half landing, which one sees all the way up the first flight.
 box(M+.03,Y+.17,(H-N)/2,.06,.34,H+N,eleM);box(M+.03,Y+1.9,(H-N)/2,.06,2.5,2.5,mar);box(M+.06,Y+1.9,(H-N)/2,.06,2.26,2.24,figM)
 // Brass handrails on both sides of every flight. The outer one runs on round the landings, the inner one round the newel.
 {
  const h=.92,a=H-.07,n=N-.07,q=Q+.07,run=(f,p,q,z)=>Array.from({length:8},(_,i)=>{const x=p+(q-p)*i/7;return [x,f(x)+h,z]}),m=Y+h+.04,y=L+h+.04
  handrail([...run(up,W-.02,U+.25,a),[U-.1,m,a],[M+.15,m,a]],brass);handrail([[A+.1,F+h+.03,-a],...run(up,A-.05,U+.25,-a),[U+.1,m,-a]],brass)
  handrail([[M+.15,m,-n],[U-.35,m,-n],...run(on,U+.05,B-.25,-n),[B+.1,y,-n],[E-V-.1,y,-n],[E-V+.03,y,-n+.06],[E-.13,y,V-n-.03],[E-.07,y,V-n+.1],[E-.07,y,a-.35],[E-.12,y,a-.08],[E-.4,y,a],[B+.1,y,a],...run(back,B-.2,O+.1,a)],brass)
  handrail([[U-.12,m,-q],...run(on,U+.05,B-.25,-q),[B+.04,y,-q-.02],[B+.18,y,-q+.03],[B+.21,y,-(H+Q)/2],[B+.18,y,-a-.03],[B+.04,y,-a+.02],...run(back,B-.2,O+.1,-a)],brass)
  for(let i=0;i<2;i++){const x=A-.5-i*1.04;for(const s of [-1,1])box(x,up(x)+h-.03,s*(a+.035),.018,.018,.07,brass)}
  for(let i=0;i<5;i++){const x=U+.4+i*1.05;for(const z of [-n-.035,-q+.035])box(x,on(x)+h-.03,z,.018,.018,.07,brass)}
  for(let i=0;i<4;i++){const x=O+.4+i*1.08;for(const s of [-1,1])box(x,back(x)+h-.03,s*(a+.035),.018,.018,.07,brass)}
 }
 // The rail round the opening on the deck: three sides, open towards the temple.
 lift=deck
 const guard=(x0,z0,x1,z1,n)=>{
  const l=Math.hypot(x1-x0,z1-z0),r=-Math.atan2(z1-z0,x1-x0),x=(x0+x1)/2,z=(z0+z1)/2;for(const [y,h,t,m] of [[.09,.18,.13,pinkS],[.46,.56,.06,jalaW],[.79,.1,.14,trim],[1.02,.05,.06,brass]])box(x,y,z,l,h,t,m,r)
  for(let i=0;i<=n;i++){const u=x0+(x1-x0)*i/n,v=z0+(z1-z0)*i/n;box(u,.46,v,.14,.92,.14,trim);instance(smooth,trim,u,.98,v,.08,.08,.08)}
  keepOut(Math.min(x0,x1)-.06,Math.min(z0,z1)-.06,Math.max(x0,x1)+.06,Math.max(z0,z1)+.06)
 }
 guard(O+.07,-H-.1,P+.1,-H-.1,3);guard(P+.1,-H-.1,P+.1,H+.1,2);guard(P+.1,H+.1,O+.07,H+.1,3)
 lift=0
 // Lamps
 for(const [x,y,z,p,k] of [[E-.16,L+1.84,0,44,.8],[(M+U)/2,5,(H-N)/2,40,1.35],[37.8+SHIP,6.5,-(N+Q)/2,26,.8]]){box(x,(y+C)/2,z,.018,C-y,.018,brass);instance(bowl,brass,x,y,z,k,k,k);instance(smooth,flame,x,y+.2,z,.035,.085,.035);lanterns.push([x,y-.25,z,p,1,.93,.85])}
 K=deckLevel/8.16
}
}
