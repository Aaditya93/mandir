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
 slab(G-H-CROWN+.1,G+H+CROWN-.1,PLATE1,PLATE1+.08,7.6,ZF+.17,mar);slab(G-H-CROWN+.2,G+H+CROWN-.2,PLATE1+.08,PLATE1+.2,7.6,ZF+.06,velaP);slab(G-H-CROWN,G+H+CROWN,PLATE1+.2,PLATE1+.28,7.6,ZF+.2,mar)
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
// ---- The staircase, in real metres, 6 ft wide. It starts beside the ship's door and is folded, so that it comes out where the client wants it, beside the porch of the main mandir: along the hull to a landing, on in the lane beside it to a second landing, and back along the hull to the deck.
{
 K=1
 const {box,instance}=main,{low:F,rise:R,tread:G,first:N1,second:N2,third:N3,foot:A,land0:B0,cross:CX,land1:B1,top1:U,far:E,side:[W0,W1],mid:Y,high:L,turn:B,out:O,half:H,axis:ZM,open:P,top:C}=BOWSTAIR,{inner,outer,mouth:[Z0,Z1]}=HOLD,S=H+.05,X0=inner[0][0]
 const slab=(x0,x1,y0,y1,z0,z1,m=mar)=>box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,m)
 const sheet=(l,y,h,m)=>{const g=new T.ExtrudeGeometry(new T.Shape(l.map(([x,z])=>new T.Vector2(x-22.7,-z))),{depth:h,bevelEnabled:false});g.rotateX(-pi/2);g.translate(22.7,y,0);g.rotatedUp=g.shown=true;const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;scene.add(o)}
 // Height of the line of the steps at x on each flight.
 const up=x=>x<B0?F+R*Math.max(0,(x-A)/G+1):Y,up2=x=>x<B1?Y:x<U?Y+R*((x-B1)/G+1):L,up3=x=>x>B?L:L+R*((B-x)/G+1)
 // Walls of white marble. n is the side of the open stair: 1 for +z on a wall that runs along x.
 const wall=(x,z,X,Z,n,y0,flat)=>{
  const l=Math.hypot(X-x,Z-z),a=-Math.atan2(Z-z,X-x),co=(X-x)/l,si=(Z-z)/l,at=(y0,y1,d,m)=>box((x+X)/2-si*n*d/2,(y0+y1)/2,(z+Z)/2+co*n*d/2,l,y1-y0,d,m,a)
  at(y0,C,.04,mar);at(C-.43,C-.07,.06,vineM);at(C-.07,C,.12,mar);if(flat!==undefined){at(flat,flat+.3,.05,eleM);at(flat+.3,flat+.36,.07,mar)}
 }
 const [,[K1,],[,K2]]=outer
 wall(X0,Z1,B0,Z1,-1,F-.04);wall(B0,Z1,B1,Z1,-1,Y-.65,Y);wall(X0,Z0,B0,Z0,1,F-.04);wall(B0,Z0,CX,Z0,1,Y-.65,Y);wall(B1,W1,B1,Z1,1,Y-.65,Y);wall(CX,W0,CX,Z0,-1,Y-.65,Y)
 wall(CX,W0,B1,W0,1,Y-.65,Y);wall(B1,W0,U,W0,1,Y-.65);wall(B1,W1,U,W1,-1,Y-.65);wall(U,W0,E,W0,1,L-.35,L);wall(E,W0,E,K2,1,L-.35,L);wall(K1,Z1,E,K2,-1,L-.35,L);wall(B,Z1,K1,Z1,-1,L-.35,L);wall(B1,Z0,B,Z0,1,L-.35);wall(O,Z1,B,Z1,-1,L-.35)
 // The wall between the second and the last flight.
 slab(B1,U,Y-.65,C,W1,Z0);slab(U-.02,U+.05,L-.35,C,W1-.04,Z0+.04)
 // The end wall over the way in, seen by whoever comes down.
 slab(X0,X0+.04,DOOR.head*deck/8.16-.05,C,Z0,Z1);slab(X0+.04,X0+.08,4.3,C-.55,Z0+.3,Z1-.3);slab(X0+.08,X0+.11,4.42,C-.67,Z0+.42,Z1-.42,figM);slab(X0+.04,X0+.1,C-.43,C-.07,Z0,Z1,vineM);slab(X0+.04,X0+.16,C-.07,C,Z0,Z1)
 // Panels of figures beside the flights, at eye level, and a row above them where the wall is tallest.
 const panel=(x,y,z,n,h=1.9)=>{box(x,y,z+n*.045,1.1,h,.02,mar);box(x,y,z+n*.055,.9,h-.2,.02,figM)}
 for(const x of [A+.75,A+2.43])panel(x,up(x)+1.95,Z0,1);for(const x of [B1+.8,B1+2.2])for(const [z,n] of [[W0,1],[W1,-1]])panel(x,up2(x)+1.55,z,n,1.4)
 for(const x of [A+.75,A+2.43])for(const [z,n] of [[Z0,1],[Z1,-1]])panel(x,5.65,z,n,1.7)
 box(B1-.05,Y+2,(W1+Z1)/2,.02,2,1.4,mar);box(B1-.06,Y+2,(W1+Z1)/2,.02,1.8,1.2,figM)
 // The wall along the hull has round windows instead, after the client's picture: the brass ring of the ship's windows in a pale splayed rim of marble, at eye level of whoever climbs. The sun through them leaves pools of light under them and on the wall across.
 {
  const splay=new T.LatheGeometry([[.46,.075],[.475,.085],[.60,.030],[.625,.030],[.64,.015],[.64,-.05]].reverse().map(q=>new T.Vector2(...q)),56);splay.rotateX(pi/2);splay.userData.part='stair window'
  const k=.85;for(let i=0;i<5;i++){
   const x=A+.3+1.22*i,y=up(x)+1.72,z=Z1+.01 // Sunk into the wall, so that the way stays 6 ft wide.
   instance(splay,mar,x,y,z,k,k,1,pi);instance(windowRingG,windowRingM,x,y,z-.045,k,k,1,pi);instance(windowLotusG,windowInkM,x,y,z-.045,k,k,1,pi);instance(windowPaneG,windowViewM,x,y,z-.085,k,k,1,pi)
   instance(poolG,sunPoolM,x+.24,y-.92,Z1-.075,.5,.9,1,pi,-.32);instance(poolG,sunPoolM,Math.min(x+.4,CX-.45),y-.35,Z0+.075,.7,1.3,1,0,-.32)
  }
 }
 // Steps. Each stands on the solid hull.
 for(const [n1,x1,y1,a,b] of [[N1,A,F,Z0,Z1],[N2,B1,Y,W0,W1]])for(let n=1;n<n1;n++){const x=x1+(n-1)*G,y=y1+n*R;slab(x,x+G,Math.max(F-.04,y-.6),y-.04,a,b);slab(x-.025,x+G,y-.04,y,a,b,trim)}
 // The last steps stand in the opening of the deck, over the first landing, whose ceiling they keep clear of.
 for(let n=1;n<N3;n++){const x=B-n*G,y=L+n*R,[a,b]=y>C-.05?[ZM-H,ZM+H]:[Z0,Z1];slab(x,x+G,x<B1?C:y-.6,y-.04,a,b);slab(x,x+G+.025,y-.04,y,a,b,trim)}
 // A skirting that follows each flight, on both walls.
 const skirt=(x0,y0,x1,y1,z,d)=>box((x0+x1)/2,(y0+y1)/2,z,Math.hypot(x1-x0,y1-y0),.2,d,eleM,0,Math.atan2(y1-y0,x1-x0))
 for(const [z,n] of [[Z0,1],[Z1,-1]]){skirt(A,F+R+.12,B0,Y+.12,z+n*.025,.05);skirt(O+1.1,up3(O+1.1)+.12,B,L+R+.12,z+n*.025,.05)}
 for(const [z,n] of [[W0,1],[W1,-1]])skirt(B1,Y+R+.12,U,L+.12,z+n*.025,.05)
 // The two landings.
 slab(B0-.015,B1,Y-.6,Y-.04,Z0,Z1);slab(CX,B1,Y-.6,Y-.04,W0,Z0);slab(B0-.025,CX,Y-.04,Y,Z0,Z1,courtP);slab(CX,B1,Y-.04,Y,W0,Z1,courtP)
 {const l=[[U,W0],[E,W0],[E,K2],[K1,Z1],[U,Z1]];sheet(l,L-.35,.31,mar);sheet(l,L-.04,.04,courtP);sheet([[P,Z0],[P,Z1],[K1,Z1],[E,K2],[E,Z0]].reverse(),C,.05,mar);slab(U-.025,U,L-.04,L,W0,W1,trim)}
 slab(O-.02,O+.015,C-.1,deck-.03,ZM-H,ZM+H);slab(O-.26,O+.025,deck-.03,deck+.014,ZM-H,ZM+H,trim)
 // Ceiling, and the marble edge of the opening in the deck.
 slab(X0,O+G,C,C+.05,Z0,Z1);slab(O+G,B1,C-.05,C,Z0,Z1);slab(CX,E,C,C+.05,W0,Z0);slab(O,P,C-.03,C+.01,Z0,ZM-H);slab(P-.01,P+.03,C,deck+.012,ZM-H,ZM+H,trim);for(const s of [-1,1])slab(O,P,C,deck+.012,ZM+(s<0?-S:H),ZM+(s<0?-H:S))
 // Brass handrails on both sides of every flight.
 {
  const h=.92,q=.11,run=(x0,x1,z,n,f,k=q)=>{handrail([[x0-Math.sign(x1-x0)*.25,f(x0)+h-.08,z+n*k],...Array.from({length:9},(_,i)=>{const x=x0+(x1-x0)*i/8;return [x,f(x)+h,z+n*k]}),[x1+Math.sign(x1-x0)*.2,f(x1)+h+.02,z+n*k]],brass);for(let i=0;i<4;i++){const x=x0+(x1-x0)*(i+.3)/4;box(x,f(x)+h-.03,z+n*k/2,.018,.018,k,brass)}}
  for(const [z,n] of [[Z0,1],[Z1,-1]])run(A,B0-.1,z,n,up);for(const [z,n] of [[W0,1],[W1,-1]])run(B1,U-.1,z,n,up2)
  run(B-.1,O+.25,Z0,1,up3,.30);run(B-.1,O+.25,Z1,-1,up3,.07)
 }
 // The rail round the opening on the deck: three sides, open towards the stern, beside the porch. After the client's picture it is a lantern: pierced marble screens with soft light inside, between posts with a finial. The light stays inside the screens, so nobody on the steps looks into it.
 lift=deck
 const screenOf=glow=>{const t=texture(512,512,c=>{
  const g=c.createRadialGradient(256,256,40,256,256,380);g.addColorStop(0,glow?'#ffd79a':'#e9c48c');g.addColorStop(1,glow?'#e8a557':'#c9975a');c.fillStyle=g;c.fillRect(0,0,512,512)
  const k=512/3,draw=()=>{c.beginPath();for(let i=-1;i<4;i++)for(let j=-1;j<4;j++){const x=(i+.5)*k,y=(j+.5)*k;for(const q of [0,pi/4]){for(let e=0;e<=4;e++){const a=q+pi/4+e*pi/2,r=k*.40;e?c.lineTo(x+r*Math.cos(a),y+r*Math.sin(a)):c.moveTo(x+r*Math.cos(a),y+r*Math.sin(a))}}for(let e=0;e<4;e++){const a=e*pi/2;c.moveTo(x+k*.4*Math.cos(a),y+k*.4*Math.sin(a));c.lineTo(x+k*.5*Math.cos(a),y+k*.5*Math.sin(a));const b=a+pi/4;c.moveTo(x+k*.4*Math.cos(b),y+k*.4*Math.sin(b));c.lineTo(x+k*.71*Math.cos(b),y+k*.71*Math.sin(b))}}c.stroke()}
  c.lineJoin='round';c.lineWidth=22;c.strokeStyle=glow?'#3a2310':'#8d7350';draw();c.lineWidth=15;c.strokeStyle=glow?'#1c130a':'#f1eadf';draw()
 });t.wrapS=t.wrapT=T.RepeatWrapping;return t}
 const screenM=liveM(0xffffff,{map:screenOf(false),emissive:0xffffff,emissiveMap:screenOf(true),emissiveIntensity:.62,roughness:.6})
 const guard=(x0,z0,x1,z1,n)=>{
  const l=Math.hypot(x1-x0,z1-z0),r=-Math.atan2(z1-z0,x1-x0),x=(x0+x1)/2,z=(z0+z1)/2;for(const [y,h,t] of [[.11,.22,.2],[.25,.06,.16],[.53,.5,.05],[.80,.06,.15],[.875,.09,.17],[.955,.07,.2]])box(x,y,z,l,h,t,trim,r)
  for(let i=0;i<=n;i++){const u=x0+(x1-x0)*i/n,v=z0+(z1-z0)*i/n;box(u,.52,v,.19,1.04,.19,trim);box(u,.12,v,.23,.24,.23,trim);box(u,1.07,v,.25,.07,.25,trim);instance(kalashG,trim,u,1.105,v,.24,.2,.24)}
  // The screens: one face to the steps and one to the deck, with the pattern at its true size.
  const L=l/n-.19,g=new T.PlaneGeometry(L,.49),w=g.attributes.uv;for(let i=0;i<w.count;i++)w.setX(i,(w.getX(i)-.5)*L/.49);g.userData.part='stair screen'
  for(let i=0;i<n;i++){const u=x0+(x1-x0)*(i+.5)/n,v=z0+(z1-z0)*(i+.5)/n;for(const s of [0,1]){const a=r+s*pi;instance(g,screenM,u+.031*Math.sin(a),.525,v+.031*Math.cos(a),1,1,1,a)}}
  keepOut(Math.min(x0,x1)-.06,Math.min(z0,z1)-.06,Math.max(x0,x1)+.06,Math.max(z0,z1)+.06)
 }
 guard(O+.07,ZM-H-.1,P+.1,ZM-H-.1,2);guard(P+.1,ZM-H-.1,P+.1,ZM+H+.1,1);guard(P+.1,ZM+H+.1,O+.07,ZM+H+.1,2)
 lift=0
 // Lamps: bowls that hang high over the flights and along the outer wall of the gallery.
 for(const [x,y,z,p,k] of [[A+1.2,4.7,(Z0+Z1)/2,40,1.35],[(CX+B1)/2,5.7,(Z0+Z1)/2,34,1.2]]){box(x,(y+C)/2,z,.018,C-y,.018,brass);instance(bowl,brass,x,y,z,k,k,k);instance(smooth,flame,x,y+.2,z,.035,.085,.035);lanterns.push([x,y-.25,z,p,1,.93,.85])}
 // Over the upper landing the ceiling is low, so its lamp is on the wall.
 wallLamp((U+E)/2,L+1.6,W0+.04,0);lanterns.push([(U+E)/2,L+1.75,W0+.4,20,1,.93,.85])
 K=deckLevel/8.16
}
}
