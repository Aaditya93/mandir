// ---- Staircase inside the ship: steps and a landing from the main gate, a carved door in the hull, two flights in a timber hall, a railed opening on the deck.
// Sizes shared with the hull and the walking rules are in WELL (carve.mjs). Heights here are for a deck at 8.16 m with risers of 17 cm; K scales them
// to the real deck, so 48 risers of 15.9 cm join the ground and the deck. Rails on the deck itself are not scaled.
let K=deck/8.16
// A flat plate of any outline, given on the ship's own x and z.
const plate=(line,y,h,m)=>{const g=new T.ExtrudeGeometry(new T.Shape(line.map(([x,z])=>new T.Vector2(x-22.7,-z))),{depth:h*K,bevelEnabled:false});g.rotateX(-pi/2);g.translate(22.7,y*K,0);g.rotatedUp=g.shown=true;const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;scene.add(o)}
// A smooth curved face between two lines of [x,y,z] points with the same count. It faces the way of `out`.
const sheet=(low,high,out,m)=>{
 [low,high]=[low,high].map(l=>l.map(([x,y,z])=>[x,y*K,z]))
 const n=low.length,at=[0];for(let i=1;i<n;i++)at.push(at[i-1]+Math.hypot(...low[i].map((v,k)=>v-low[i-1][k])))
 const L=at[n-1],g=new T.BufferGeometry(),face=[],a=new T.Vector3(...low[1]).sub(new T.Vector3(...low[0])),b=new T.Vector3(...high[1]).sub(new T.Vector3(...low[1])),turn=a.cross(b).dot(new T.Vector3(...out))<0
 for(let i=0;i<n-1;i++){const [p,q,r,t]=[i,i+1,n+i,n+i+1];face.push(...(turn?[p,r,q,q,r,t]:[p,q,r,q,t,r]))}
 g.setAttribute('position',new T.Float32BufferAttribute([...low,...high].flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute([...at.map(v=>[v/L,0]),...at.map(v=>[v/L,1])].flat(),2));g.setIndex(face);g.computeVertexNormals()
 g.type='LoftGeometry';g.metres=[L,Math.max(...low.map((p,i)=>Math.hypot(...p.map((v,k)=>v-high[i][k]))))];const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;scene.add(o)}
// A round handrail through the given points, closed by a ball at both ends.
const handrail=(points,m,r=.024)=>{const line=points.map(([x,y,z])=>new T.Vector3(x,y*K,z)),c=new T.CatmullRomCurve3(line,false,'centripetal'),o=new T.Mesh(new T.TubeGeometry(c,Math.ceil(c.getLength()/.09),r,10),m);o.castShadow=o.receiveShadow=true;scene.add(o);for(const p of [line[0],line.at(-1)])instance(smooth,m,p.x,p.y,p.z,r*1.35,r*1.35,r*1.35)}
{
 const main={box,instance},deckLevel=deck
{
 const deck=8.16,box=(x,y,z,w,h,d,...k)=>main.box(x,y*K,z,w,h*K,d,...k),instance=(g,m,x,y,z,w=1,h=1,d=1,...k)=>main.instance(g,m,x,y*K,z,w,h*K,d,...k)
 const G=DOOR.x,H=DOOR.half,Q=DOOR.head,ZF=DOOR.front,PLATE1=Q+1.32,LINTEL=1.3,CROWN=1.5,d=WELL.z1,F=.68,R=.17,T=.28,[X0,X1]=[19.3,25.18],MID=F+22*R,tilt=Math.atan(R/T)
 const slab=(x0,x1,y0,y1,z0,z1,m)=>box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,m)
 const tread=(x0,x1,y,z0,z1,m=trim)=>slab(x0,x1,y-.04,y,z0,z1,m)
 // Steps and landing before the door
 for(let i=1;i<4;i++){slab(G-H-.3,G+H+.3,0,i*R-.04,9.55,10.45-.3*(i-1),pinkS);slab(G-H-.33,G+H+.33,i*R-.04,i*R,9.55,10.47-.3*(i-1),trim)}
 slab(G-H-.3,G+H+.3,0,F-.05,d,9.55,pinkS);slab(G-H-.33,G+H+.33,F-.05,F,d,9.57,courtP)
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
  slab(x-.2,x+.2,F-.05,Q+.1,d,ZF,mar);box(x,2.43,ZF+.02,.26,2.76,.06,vineM);box(x,.86,ZF-.02,.5,.36,.2,mar);box(x,Q+.02,ZF-.02,.5,.14,.2,mar)
  instance(colonG,mar,G+s*(H+.53),.7,ZF-.16,1.5,1.45*(Q-.6)/2.6,1.5);slab(G+s*(H+.53)-.15,G+s*(H+.53)+.15,.45,.72,7.3,ZF,mar);slab(G+s*(H+.53)-.15,G+s*(H+.53)+.15,Q+.1,Q+.2,7.3,ZF,mar)
  // An outer pillar under each end of the lintel, from the ground up, so that the sides of the gate run straight down from the block over it, as the client asked. The slender column stands between the two.
  const o=G+s*(H+.94);slab(o-.26,o+.26,0,Q+.1,7.4,ZF,mar);slab(G+s*(H+.54)-.15,G+s*(H+.54)+.15,0,Q+.1,7.4,ZF-.36,mar);box(o,2.43,ZF+.02,.32,2.76,.06,vineM);box(o,.86,ZF-.02,.6,.36,.2,mar);box(o,.16,ZF-.02,.62,.32,.24,mar);box(o,Q+.02,ZF-.02,.6,.14,.2,mar)
  // Pink doors stand open against the sides of the passage.
  box(G+s*(H-.04),F+1.58,7.1,.06,3.12,1.2,pinkS);for(let j=0;j<5;j++)for(const k of [-.29,.29])box(G+s*(H-.08),F+.36+j*.61,7.1+k,.04,.46,.5,doorM);instance(smooth,brass,G+s*(H-.11),F+1.15,7.64,.035,.035,.035)
 }
 slab(G-H-LINTEL,G+H+LINTEL,Q+.09,Q+.35,7.4,ZF+.08,mar);box(G,Q+.22,ZF+.09,2*(H+LINTEL)-.2,.17,.05,vineM);slab(G-H-LINTEL-.1,G+H+LINTEL+.1,Q+.35,Q+.42,7.4,ZF+.17,mar)
 // LINTEL and CROWN are how far the lintel and the cornice reach past the opening on each side; the client asked for both to be wider.
 // Over the lintel, the block that carries the name plate, then the cornice and the stepped gable.
 slab(G-H-1.2,G+H+1.2,Q+.42,PLATE1,7.6,ZF,mar);for(const s of [-1,1])box(G+s*(H+1.04),(Q+.42+PLATE1)/2,ZF+.02,.16,PLATE1-Q-.5,.06,vineM)
 slab(G-H-CROWN+.1,G+H+CROWN-.1,PLATE1,PLATE1+.08,7.6,ZF+.17,mar);slab(G-H-CROWN+.2,G+H+CROWN-.2,PLATE1+.08,PLATE1+.2,7.6,ZF+.06,velaP);slab(G-H-CROWN,G+H+CROWN,PLATE1+.2,PLATE1+.28,7.6,ZF+.2,mar)
 instance(gableG,mar,G,PLATE1+.26,ZF-.04,2.5,.56,1.2);box(G,PLATE1+.41,ZF+.14,.24,.24,.05,rosetteM)
 // White marble ceiling over the passage, under the layers of the hull, with a small cornice along both walls.
 slab(G-H-.15,G+H+.15,Q,Q+.1,d-.06,ZF-.02,mar);for(const s of [-1,1])slab(G+s*(H+.11)-.04,G+s*(H+.11)+.04,Q-.068,Q,d-.06,6.45,mar)
 const raw={box,instance}
 // ---- Stair hall: white marble steps and walls with marble pilasters, under a timber ceiling
 // Measured towards the stern from the door, mirrored in x: the steps start at X0 here, which is WELL.foot on the ship.
 {
 const W=2*G,[a,b,o1]=[W-WELL.x1,W-WELL.x0,W-WELL.o1],c=WELL.z0,top=WELL.top,wall=mar
 const zo=x=>edge(W-x),zi=x=>zo(x)-WELL.wide,level=x=>MID+R*(X1-x)/T
 const box=(x,y,z,w,h,k,m,ry=0,rz=0)=>raw.box(W-x,y,z,w,h,k,m,-ry,-rz),instance=(g,m,x,...k)=>raw.instance(g,m,W-x,...k)
 const slab=(x0,x1,y0,y1,z0,z1,m)=>box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,m),tread=(x0,x1,y,z0,z1,m=trim)=>slab(x0,x1,y-.04,y,z0,z1,m)
 // A straight bar between two points, for walls and rails that follow the curve of the ship.
 const bar=([x,y,z],[X,Y,Z],h,t,m,more=.01)=>{const l=Math.hypot(X-x,Z-z);box((x+X)/2,(y+Y)/2,(z+Z)/2,Math.hypot(l,Y-y)+more,h,t,m,-Math.atan2(Z-z,X-x),Math.atan2(Y-y,l))}
 tread(a,X0,F,c,d,courtP);slab(a,X0+1,F-.09,F-.04,c,d,mar)
 // The wall opposite the door opens into the lower mandir (lower.js).
 slab(a,G-HOLD.door,.6,top,c,c+.06,wall);slab(G+HOLD.door,b,.6,top,c,c+.06,wall);slab(G-HOLD.door,G+HOLD.door,3.2,top,c,c+.06,wall);slab(a,a+.06,.6,top,c,d,wall);slab(b-.06,b,3.5,4.23,c,d,wall);slab(b-.06,b,4.23,top,c,zo(b),wall)
 slab(a,G-H,.6,top,d-.06,d,wall);slab(G-H,X0,Q+.05,top,d-.06,d,wall);slab(G+H,X0,.6,Q+.05,d-.06,d,wall);for(const [p,q,y] of [[X0,21.1,.6],[21.1,23.1,1.6],[23.1,b,2.9]])slab(p,q,y,4.23,d-.06,d,wall)
 slab(X0-.08,X0,4.23,top,d-.06,zi(X0)+.1,wall)
 // Walls beside the upper flight, on the ship's own x. The hull wall is one smooth face; a marble parapet guards the inner side and meets the ceiling.
 const foot=WELL.foot,rise=x=>MID+R*(x-(W-X1))/T,line=(p,q,f,y)=>[...new Set([...Array.from({length:Math.ceil((q-p)/.14)},(_,i)=>+(p+i*.14).toFixed(3)),q])].map(x=>[x,y(x),f(x)]),face=(p,q,f,y0,y1,out,m=wall)=>sheet(line(p,q,f,y0),line(p,q,f,y1),out,m)
 const hullSide=x=>edge(x),stepSide=x=>edge(x)-WELL.wide,hallSide=x=>Math.max(d-.06,stepSide(x)-.21),flat=y=>()=>y,cope=x=>Math.min(rise(x)+1.08,top),meet=W-X1+(top-1.08-MID)*T/R
 face(WELL.x0+.02,W-X1,hullSide,flat(4.24),flat(top),[0,0,-1]);face(W-X1,WELL.o1,hullSide,x=>rise(x)-.1,flat(top),[0,0,-1]);face(WELL.o1,foot,hullSide,x=>rise(x)-.1,flat(deck+.012),[0,0,-1])
 for(const [p,q] of [[W-X1,meet],[meet,foot]]){face(p,q,stepSide,x=>Math.min(rise(x)-.1,top-.02),cope,[0,0,1]);face(p,q,hallSide,flat(4.23),cope,[0,0,-1])}
 // Coping, newel and the marble ledge over the lower flight.
 {const p=W-X1,q=meet-.03,i=x=>stepSide(x)+.02,o=x=>hallSide(x)-.02,y=x=>cope(x)+.03,u=x=>cope(x)-.02;sheet(line(p,q,o,y),line(p,q,i,y),[0,1,0],trim);sheet(line(p,q,i,u),line(p,q,i,y),[0,0,1],trim);sheet(line(p,q,o,u),line(p,q,o,y),[0,0,-1],trim)}
 slab(X1-.02,X1+.16,4.2,MID+1.12,d-.09,d+.07,wall);slab(X1-.04,X1+.18,MID+1.12,MID+1.18,d-.11,d+.09,trim)
 plate([[W-X1,d-.08],[foot,d-.08],...line(W-X1,foot,x=>stepSide(x)-.02,flat(0)).map(([x,,z])=>[x,Math.max(z,d-.04)]).reverse()],4.23,.05,mar)
 plate([[WELL.x0,c],[WELL.x1,c],[WELL.x1,d],[WELL.foot,d],...along(WELL.o1,WELL.foot,WELL.wide+.012).reverse(),...along(WELL.x0,WELL.o1,-.03).reverse()],top-.05,.05,timber)
 for(const x of [a+.12,18.4,21.2,24,b-.12]){slab(x-.09,x+.09,.6,top,c+.05,c+.17,mar);slab(x-.09,x+.09,top-.24,top-.04,c,x>o1?zo(x):x>X0?zi(x):d,timber)}
 for(const [p,q] of [[a,G-HOLD.door-.3],[G+HOLD.door+.3,X0]]){slab(p,q,1.62,1.9,c+.06,c+.12,velaW);slab(p,q,1.56,1.62,c+.06,c+.16,brass);slab(p,q,1.9,1.96,c+.06,c+.16,brass)}
 for(const y of [6.95])for(const [p,q] of [[c+.05,c+.13]]){slab(a,b,y,y+.36,p,q,velaW);slab(a,b,y-.05,y,p,q+.05,brass);slab(a,b,y+.36,y+.41,p,q+.05,brass)}
 // First flight rises to the bow, the second returns above it along the hull.
 for(let n=1;n<22;n++){
  const x=X0+(n-1)*T,y=F+n*R;slab(x,x+T,Math.max(.6,y-1.1),y-.04,c+.05,d-.05,mar);tread(x-.025,x+T,y,c+.05,d-.05,mar)
  const u=X1-(n-1)*T,v=MID+n*R;const z0=Math.max(d,zi(u)-.02);slab(u-T,u,Math.max(4.23,v-.26),v-.04,z0,zo(u-T/2)+.03,mar);tread(u-T,u+.025,v,z0,zo(u-T/2)+.03,mar)
 }
 slab(X1,b-.05,3.6,4.23,c+.05,d-.05,mar);slab(X1,b-.05,4.23,MID-.04,c+.05,d,mar);plate([[WELL.x0+.03,d-.01],[W-X1+.025,d-.01],...along(WELL.x0+.03,W-X1+.025,-.03).reverse()],4.24,MID-4.241,courtP);tread(X1-.025,b-.05,MID,c+.05,d,courtP)
 // Round brass handrails, unbroken from the hall floor round the landing to the deck.
 {const y0=F+.98,y1=MID+.98,p=W-X1,ups=[...Array.from({length:9},(_,i)=>foot-.3-i*.62)].filter(x=>x>p+.3).reverse(),climb=f=>[...ups.map(x=>[x,rise(x)+.98,f(x)]),[foot-.05,rise(foot-.05)+.98,f(foot-.05)]],hall=(z)=>[[foot+.25,y0,z],[foot,y0+.01,z],...ups.slice().reverse().map(x=>[x,y0+(foot-x)*R/T,z])]
 handrail([...hall(d-.14),[p,y1,d-.14],[p-.2,y1,d-.1],[p-.25,y1,d],[p-.2,y1,stepSide(p)+.05],[p,y1,stepSide(p)+.07],...climb(x=>stepSide(x)+.07)],brass)
 const e=WELL.x0+.14;handrail([...hall(c+.2),[p,y1,c+.2],[e+.3,y1,c+.2],[e+.06,y1,c+.26],[e,y1,c+.5],[e,y1,(c+d)/2],[e,y1,hullSide(e)-.45],[e+.07,y1,hullSide(e)-.2],[e+.3,y1,hullSide(e+.3)-.09],[p,y1,hullSide(p)-.075],...climb(x=>hullSide(x)-.07)],brass)
 for(let i=0;i<6;i++){const x=foot-.5-i*1.05,y=y0+(foot-x)*R/T-.03;for(const [q,z,l] of [[y,c+.12,.16],[y,d-.1,.08]])if(q<4.2||z<d-.2)raw.box(x,q,z,.018,.018,l,brass);const v=rise(x)+.95;raw.box(x,v,hullSide(x)-.035,.018,.018,.07,brass);raw.box(x,v,stepSide(x)+.035,.018,.018,.07,brass)}}
 // ---- Opening on the deck: it leans on the ship's own rail, so only the mandir side and the stern end need one. Open towards the porch
 face(WELL.o1,foot,stepSide,flat(top),flat(deck+.012),[0,0,1],trim)
 slab(X0-.012,X0+.012,deck-.2,deck+.009,zi(X0)-.02,zo(X0)+.03,mar)
 slab(o1-.01,o1+.02,top-.058,deck+.01,zi(o1),zo(o1),trim)
 lift=deckLevel;K=1
 const guard=(x0,z0,x1,z1,n)=>{
  const at=i=>[x0+(x1-x0)*i/n,z0+(z1-z0)*i/n],post=(x,z)=>{box(x,.46,z,.14,.92,.14,trim);instance(smooth,trim,x,.98,z,.08,.08,.08)}
  bar([x0,.09,z0],[x1,.09,z1],.18,.13,pinkS);bar([x0,.46,z0],[x1,.46,z1],.56,.06,jalaW);bar([x0,.79,z0],[x1,.79,z1],.1,.14,trim);bar([x0,1.02,z0],[x1,1.02,z1],.05,.06,brass)
  for(let i=0;i<=n;i++)post(...at(i))
  for(let i=0;i<2*n;i++){const [p,q]=[at(i/2),at(i/2+.5)];keepOut(W-Math.max(p[0],q[0])-.06,Math.min(p[1],q[1])-.06,W-Math.min(p[0],q[0])+.06,Math.max(p[1],q[1])+.06)}
 }
 for(const [x,X] of [[X0+.05,X0+4.5*T],[X0+4.5*T,X0+9*T],[X0+9*T,o1+.08]])guard(x,zi(x)-.08,X,zi(X)-.08,1)
 guard(o1+.08,zi(o1)-.08,o1+.08,zo(o1),1)
 lift=0;K=deckLevel/8.16
 // Lamps
 for(const [x,y,z,p] of [[G,4.6,3.6,46],[22.1,5.9,3.6,46],[25.6,6.8,4.2,46]]){box(x,(y+top)/2,z,.018,top-y,.018,brass);instance(bowl,brass,x,y,z,1.35,1.35,1.35);instance(smooth,flame,x,y+.2,z,.035,.085,.035);lanterns.push([W-x,(y-.25)*K,z,p*1.15,1,.93,.85])}
 }
 lanterns.push([G,2.05,6.2,14,1,.93,.85],[G,1.9,9.0,5])
}
}
