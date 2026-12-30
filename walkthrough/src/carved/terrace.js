// ---- Roof terrace: nine small shrines on the U-shaped roof, on one open marble floor (laid in building.js).
// Positions are the client's choice: six along the back, three on the left wing, and the right wing (x > 40) left empty. Both rows are spaced 7.8 m.
// The client had the rock under them taken out and gave a photograph for their design: a sanctum under a cluster of coursed spires, an open porch on the front
// and on either side with carved pillars, cusped arches and a deep flat eave, elephants on the corners of the eaves, pierced gables over them,
// and a miniature shrine in each front corner. The colours stay those of the main mandir: white marble, pink stone and brass.
// Everything here is drawn from the terrace floor up, so `lift` raises it as one piece.
const TERRACE=LEVELS[2],{figureS}=temple.materials,saffronGilt=surface(0xd9a552)
const seated=new T.MeshStandardMaterial({color:0xf6f2ea,roughness:.36,vertexColors:true});seated.userData.statue=true;figureS.near=26
// Smooth random numbers in space, shared by the Rayan tree and the mountain under the ship.
const boulders=(()=>{const hash=(i,j,k)=>{const v=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return v-Math.floor(v)};return {noise:(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-i),v=f(y-j),w=f(z-k);let r=0;for(const a of [0,1])for(const b of [0,1])for(const c of [0,1])r+=hash(i+a,j+b,k+c)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w);return 2*r-1}}})()
const porches=[],roofStops=[],roofStop=(x,z,w,d)=>roofStops.push([x-w/2,z-d/2,x+w/2,z+d/2])
// The floor of each shrine, its steps, and how far in front of its middle the porch ends.
const PLINTH=.6,STEPS=3,STEP=PLINTH/(STEPS+1),TREAD=.3,FRONT=2.8
// The row behind the ship's stern stands 9 ft further back than the rest: 8 ft at first, then 1 ft more at the client's request.
const SETBACK=2.5+.3048
const shrines=[...[-2.8,5,12.8,20.6,28.4,36.2].map(x=>[x,-12,0]),...[-9.7,-1.9,5.9].map(z=>[-4-SETBACK,z,pi/2])]
// Small sculpture is lit live and takes no place in the light atlas.
const carvedM=new T.MeshStandardMaterial({color:0xeee5d6,roughness:.6});blooms.push(carvedM)
const CARVED=(()=>{
 // Spire: a plan with three projections on each face, in courses with a shadow joint between them, curving in towards the top. Unit width and height.
 const coursed=n=>{
  const wide=t=>1-.62*Math.pow(t,1.9)-.03*t
  const side=[[-.4,.4],[-.3,.4],[-.3,.375],[-.28,.375],[-.28,.45],[-.17,.45],[-.17,.42],[-.15,.42],[-.15,.5],[.15,.5],[.15,.42],[.17,.42],[.17,.45],[.28,.45],[.28,.375],[.3,.375],[.3,.4]],plan=[0,1,2,3].flatMap(q=>side.map(([u,v])=>{const c=[1,0,-1,0][q],s=[0,1,0,-1][q];return [u*c+v*s,-u*s+v*c]}))
  const rows=[];for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,k=wide(a+.35/n);rows.push([k,a],[k*.98,a+.3/n],[k*.94,a+.34/n],[k*.94,a+.52/n],[k*.985,a+.56/n],[k*.975,a+.74/n],[k*.87,a+.8/n],[k*.87,b])}
  const pos=[],uv=[],N=plan.length;for(let j=1;j<rows.length;j++)for(let i=0;i<N;i++){const [p,q]=[plan[i],plan[(i+1)%N]],[k,y]=rows[j-1],[K,Y]=rows[j],c=[[p[0]*k,y,p[1]*k,i/N,y],[q[0]*k,y,q[1]*k,(i+1)/N,y],[q[0]*K,Y,q[1]*K,(i+1)/N,Y],[p[0]*K,Y,p[1]*K,i/N,Y]];for(const m of [0,1,2,0,2,3]){pos.push(...c[m].slice(0,3));uv.push(...c[m].slice(3))}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();g.type='LoftGeometry';g.metres=[4,1.1];return g}
 // Cusped arch in a slab 1.6 m wide and 1 m high.
 const curve=(o=0)=>Array.from({length:71},(_,i)=>{const t=pi*i/70,r=1-.13*(1-Math.abs(Math.sin(3.5*t)))+o;return [-.74*r*Math.cos(t),.84*r*Math.sin(t)]})
 const rim=(()=>{const s=new T.Shape();[...curve(-.005),...curve(.075).reverse()].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false});g.translate(0,0,-.1);return g})()
 const cusped=(()=>{const s=new T.Shape();s.moveTo(-.8,0);for(const [x,y] of curve())s.lineTo(x,y);s.lineTo(.8,0);s.lineTo(.8,1);s.lineTo(-.8,1);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.14,bevelEnabled:false});g.translate(0,0,-.07);return g})()
 // Eave: a slab whose top slopes in to the middle.
 const sloped=(()=>{const g=new T.BoxGeometry(1,1,1),p=g.attributes.position,t=g.attributes.uv;for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setX(i,p.getX(i)*.76);p.setZ(i,p.getZ(i)*.76)}g.computeVertexNormals();for(let i=0;i<t.count;i++)t.setX(i,(Math.floor(i/4)+.04+.92*t.getX(i))/6);g.type='LoftGeometry';g.metres=[4,1];return g})()
 // Pierced gable: rows of leafy scrolls that step up to a point, 2.2 m wide and about 1 m high. `half` is the flank of a porch, rising to the tower on its left.
 const gable=half=>{
  const parts=[],bar=(x,y,w,h,d=.13)=>{const g=new T.BoxGeometry(w,h,d);g.translate(x,y,0);parts.push(g)},C=.27
  const curl=(x,y,s,k=1)=>{const p=[];for(let i=0;i<=11;i++){const t=i/11,a=-1.9+7.2*t,r=.118*k*(1-.72*t);p.push(new T.Vector3(x+s*r*Math.cos(a),y+r*Math.sin(a),0))}const g=new T.TubeGeometry(new T.CatmullRomCurve3(p),14,.03,4);g.scale(1,1,1);parts.push(g)}
  for(let r=0;r<4;r++){const n=4-r,y=.05+r*.235;for(const s of half?[1]:[-1,1]){for(let i=0;i<n;i++){curl(s*(i+.5)*C,y+.12,s*(i%2?-1:1));if(i===n-1){const g=new T.SphereGeometry(.07,7,5);g.scale(.8,1.5,.7);g.translate(s*(n*C+.0),y+.13,0);parts.push(g)}}}
   bar(half?n*C/2:0,y,(half?1:2)*n*C+.06,.045)}
  if(half)bar(0,.5,.06,1);else{const g=new T.LatheGeometry([[.09,0],[.13,.05],[.07,.12],[.11,.2],[.05,.3],[0,.4]].map(q=>new T.Vector2(...q)),8);g.translate(0,.99,0);parts.push(g)}
  return joined(parts)}
 // Elephant with a raised trunk, about 60 cm long, facing +z, standing on y = 0.
 const elephant=(()=>{
  const parts=[],ball=(x,y,z,a,b,c)=>{const g=new T.SphereGeometry(1,10,8);g.scale(a,b,c);g.translate(x,y,z);parts.push(g)},rod=(x,y0,y1,z,r,q)=>{const g=new T.CylinderGeometry(r,q,y1-y0,7);g.translate(x,(y0+y1)/2,z);parts.push(g)}
  ball(0,.33,-.06,.145,.155,.23);ball(0,.44,.2,.105,.115,.115);ball(0,.53,.17,.075,.05,.07)
  for(const s of [-1,1]){ball(s*.12,.43,.14,.022,.095,.075);rod(s*.08,0,.28,.09,.05,.058);rod(s*.08,0,.28,-.2,.052,.06);const g=new T.ConeGeometry(.016,.13,5);g.rotateX(1.9);g.translate(s*.055,.37,.33);parts.push(g)}
  parts.push(new T.TubeGeometry(new T.CatmullRomCurve3([[0,.42,.28],[0,.3,.35],[0,.25,.42],[0,.34,.48],[0,.45,.46]].map(p=>new T.Vector3(...p))),12,.036,6));parts.push(new T.TubeGeometry(new T.CatmullRomCurve3([[0,.4,-.28],[0,.3,-.33],[0,.18,-.32]].map(p=>new T.Vector3(...p))),5,.012,4))
  const g=new T.BoxGeometry(.31,.03,.24);g.translate(0,.47,-.06);parts.push(g);const c=new T.BoxGeometry(.32,.16,.2);c.translate(0,.38,-.06);parts.push(c)
  const o=joined(parts);o.userData.part='elephant';return o})()
 const big=coursed(14),low=coursed(7),full=gable(false),half=gable(true);for(const g of [big,low])g.userData.part='spire';full.userData.part='gable'
 return {big,low,cusped,rim,sloped,full,half,elephant}
})()
lift=TERRACE
function smallShrine(x,z,a){
 const co=Math.cos(a),si=Math.sin(a),V=8.36,cx=x-V*si,cz=z-V*co,P=PLINTH,two=f=>{for(const s of [-1,1])f(s)}
 // Local frame at the middle of the sanctum, in metres above the terrace: positive v faces the open roof.
 const at=(u,y,v,w,h,d,m,g=cube,b=0,t=0)=>instance(g,m,cx+u*co+v*si,y,cz-u*si+v*co,w,h,d,a+t,b)
 const block=(u,v,w,d)=>roofStop(cx+u*co+v*si,cz-u*si+v*co,a?d:w,a?w:d)
 porches.push([cx,cz,co,si])
 block(0,-.85,1.3,1.3);two(s=>{block(s*1.83,-.1,2.3,2.7);block(s*.95,2.35,.5,.5);block(s*1.97,1.75,1.1,1.1);block(s*1.35,FRONT+.62,.42,.42)})
 // ---- Base: a cross on the plan, with a carved band all round.
 const base=(u,v,w,d,top)=>{at(u,.07,v,w+.14,.14,d+.14,trim);at(u,.17,v,w+.04,.06,d+.04,pinkS);at(u,.31,v,w,.24,d,velaP);at(u,.455,v,w+.06,.05,d+.06,pinkS);at(u,(top+.48)/2,v,w+.12,top-.48,d+.12,trim)}
 base(0,-.08,3.2,2.62,P);base(0,1.95,2.6,1.58,P-.002);two(s=>base(s*2.15,0,1.28,1.84,P-.004))
 for(let i=1;i<=STEPS;i++){const h=i*STEP,v=FRONT+(STEPS+.5-i)*TREAD;at(0,h/2-.02,v,1.8,h-.04,TREAD,pinkS);at(0,h-.02,v+.012,1.86,.04,TREAD+.025,trim)}
 // A stone lamp stands on each side of the steps.
 two(q=>{const u=q*1.35,v=FRONT+.62;at(u,.1,v,.38,.2,.38,trim);at(u,.31,v,.3,.24,.3,velaP);at(u,.46,v,.38,.06,.38,pinkS);at(u,.48,v,.6,.4,.6,trim,shaft);at(u,1.18,v,.16,.08,.16,pinkS,tier);at(u,1.31,v,.8,.8,.8,brass,bowl);at(u,1.48,v,.03,.075,.03,flame,smooth);lanterns.push([cx+u*co+v*si,TERRACE+1.65,cz-u*si+v*co,5])})
 // ---- Sanctum: walls with figures, open at the front.
 const H=2.7,m=P+H/2
 at(0,m,-1.17,2.9,H,.16,trim);two(s=>{at(s*1.37,m,0,.16,H,2.5,trim);at(s*1.035,m,1.16,.83,H,.18,trim)});at(0,P+2.5,1.16,1.24,.4,.18,trim)
 at(0,P+.015,0,2.7,.03,2.3,corridor);at(0,P+H-.04,0,2.7,.06,2.3,trim)
 two(s=>{for(const q of [-1,1])at(s*1.37,m,q*1.17,.26,H,.26,trim);at(s*1.46,m+.05,0,.05,1.7,1.1,janghaP);for(const y of [1.02,2.62])at(s*1.47,y,0,.1,.07,1.24,pinkS);at(s*.99,m+.05,1.26,.4,1.7,.05,janghaP);at(s*.68,m-.1,1.27,.13,2.3,.1,velaP)})
 at(0,m+.05,-1.27,1.9,1.7,.06,janghaP);for(const y of [1.02,2.62])at(0,y,-1.28,2.1,.07,.12,pinkS);two(s=>at(s*1.16,m,-1.27,.24,H,.07,velaP))
 at(0,P+1.55,1.3,.78,.95,.6,trim,CARVED.cusped);at(0,P+1.55,1.3,.78,.95,.6,pinkS,CARVED.rim);at(0,P+2.58,1.3,1.5,.12,.14,velaP)
 for(const [y,e,h,k] of [[3.36,.1,.12,pinkS],[3.47,.3,.1,trim],[3.6,.06,.16,velaP],[3.73,.24,.1,trim]])at(0,y,0,2.9+e,h,2.5+e,k)
 // The seated Jina on a lotus seat of carved white marble, as under every murti at the client's request, under a lamp, before a gilded halo.
 at(0,P+.2,-.55,1.7,.36,.85,velaW);at(0,P+.41,-.55,1.8,.07,.92,trim)
 for(let i=0;i<13;i++){const t=pi*i/12;at(.6*Math.cos(t),P+.5,-.5+.34*Math.sin(t),.14,.065,.1,trim,smooth,0,t)}
 at(0,P+1.4,-1.06,1.7,1.9,.05,pinkS);at(0,P+1.5,-1.02,.6,.6,.04,saffronGilt,smooth);at(0,P+1.5,-1.02,2.15,2.15,1.5,giltM,ring)
 instance(figureS,seated,cx-.52*si,P+.53,cz-.52*co,.64,.79,.64,a+pi/2)
 at(0,P+2.5,.2,.02,.28,.02,bronze);at(0,P+2.3,.2,.7,.7,.7,giltM,bowl);at(0,P+2.42,.2,.03,.06,.03,flame,smooth)
 lanterns.push([cx+.45*si,TERRACE+P+2.05,cz+.45*co,20,1,.92,.82])
 // ---- Porches: carved pillars, cusped arches, a deep eave with a pierced parapet, a gable and elephants.
 const pillar=(u,v)=>{at(u,P+.06,v,.52,.12,.52,trim);at(u,P+.28,v,.42,.32,.42,padmaP);at(u,P+.47,v,.5,.07,.5,pinkS);at(u,P+1.32,v,.3,1.64,.3,trim);at(u,P+1.32,v,.17,1.5,.33,velaP);at(u,P+1.32,v,.33,1.5,.17,velaP);at(u,P+2.17,v,.4,.07,.4,pinkS);at(u,P+2.27,v,.48,.13,.48,trim)}
 const archAt=(u,v,w,t)=>{at(u,P+1.5,v,w/1.6,.95,1,trim,CARVED.cusped,0,t);at(u,P+1.5,v,w/1.6,.95,1,pinkS,CARVED.rim,0,t)}
 // One porch: its middle, size and the way it faces, as a turn t from the front.
 const roofOf=(u,v,w,d,t)=>{
  const c=Math.cos(t),s=Math.sin(t),on=(p,y,q,...k)=>{const [W,h,D,m2,g=cube,b=0,r=0]=k;at(u+p*c+q*s,y,v-p*s+q*c,W,h,D,m2,g,b,t+r)}
  on(0,3.19,0,w-.62,.24,d-.5,velaP);on(0,3.33,0,w-.1,.05,d-.1,pinkS);on(0,3.38,0,w,.06,d,trim);on(0,3.5,0,w-.04,.18,d-.04,trim,CARVED.sloped)
  on(0,3.62,0,w-1.0,.07,d-.5,trim);on(0,3.8,0,w-1.1,.3,d-.6,jalaW);on(0,3.98,0,w-1.0,.07,d-.5,trim);on(0,4.05,0,w-1.3,.08,d-.8,pinkS)
  const k=(w-1.0)/2.3;on(0,4.06,d/2-.42,k,k*1.3,1.2,carvedM,CARVED.full);two(q=>{on(q*(w/2-.62),4.06,-d/2+.2,.95*Math.min(1,(d-.6)/1.12),1.15,1.2,carvedM,CARVED.half,0,-pi/2)
   on(q*(w/2-.3),3.52,d/2-.42,1,1,1,carvedM,CARVED.elephant,0,q*.35)})}
 two(s=>{pillar(s*.95,2.35);pillar(s*2.45,.62);pillar(s*2.45,-.62);archAt(s*.95,1.72,1.0,pi/2);archAt(s*2.45,0,.98,pi/2);for(const q of [-1,1]){archAt(s*1.92,q*.62,.84,0);at(s*1.5,P+1.2,q*.62,.12,2.4,.26,trim)}at(s*.95,P+1.2,1.32,.26,2.4,.14,velaP)})
 archAt(0,2.35,1.66,0);at(0,P+2.5,2.45,1.7,.12,.06,velaP)
 roofOf(0,2.08,3.3,2.05,0);two(s=>roofOf(s*2.17,0,2.55,1.75,s*pi/2))
 // ---- Spires: the ribbed stone, the pot and its base on each.
 const tower=(u,y,v,w,h,d=w,gold=true)=>{at(u,y,v,w,h,d,trim,w>2?CARVED.big:CARVED.low);const r=Math.min(w,d)*.21,Y=y+h;at(u,Y-.01,v,.8*r,.26*r,.8*r,pinkS,tier);at(u,Y+.5*r,v,r*1.12,r*.46,r*1.12,trim,amalakaG);at(u,Y+.84*r,v,.66*r,.2*r,.66*r,trim,tier);at(u,Y+1.0*r,v,r*.85,r*1.0,r*.85,gold?brass:trim,kalash)}
 const Y=3.78;tower(0,Y,-.05,2.6,4.9,2.45);tower(0,Y,.8,1.6,3.2,1.3);tower(0,Y,1.3,1.05,2.0,.8);tower(0,Y,-.85,1.5,3.0,.95)
 two(s=>{tower(s*.98,Y,-.05,1.15,2.9,1.45);tower(s*1.42,Y-.02,-.05,.8,1.75,1.0);for(const q of [-1,1])tower(s*1.08,Y-.02,q*.92,.72,1.75,.72,false)
  // The miniature shrine in the corner between two porches.
  const u=s*1.97,v=1.75;at(u,.08,v,1.1,.16,1.1,trim);at(u,.29,v,.98,.26,.98,velaP);at(u,.45,v,1.06,.06,1.06,pinkS);at(u,.93,v,.76,.9,.76,trim);at(u,.93,v,.46,.7,.8,janghaP);at(u,.93,v,.8,.7,.46,janghaP);at(u,1.42,v,.88,.08,.88,pinkS);at(u,1.51,v,1.0,.1,1.0,trim)
  tower(u,1.56,v,.86,1.25,.86,false);tower(u,1.56,v+.27,.44,.66,.36,false);tower(u+s*.27,1.56,v,.36,.66,.44,false)})
 // The same flag and staff as the main temple, at the scale of this spire.
 banner((u,y,v,w,h,d,m2,g)=>at(u-.3,y,v-.1,w,h,d,m2,g),Y+4.56,.7)
}
for(const s of shrines)smallShrine(...s)
// Stone benches. The whole terrace is one open marble floor, patterned like the courtyard.
function bench(x,z,a){for(const s of [-1,1])box(x+s*.62*Math.cos(a),.2,z-s*.62*Math.sin(a),.18,.4,.4,pinkS,a);box(x,.43,z,1.7,.07,.48,trim,a);roofStop(x,z,a?.5:1.7,a?1.7:.5)}
for(const x of [1.1,8.9,24.5,32.3])bench(x,-17.1,0)
for(const z of [-5.8,2])bench(-7.2,z,pi/2)
// Beside the river floor (festival.js), after the client's picture: white marble eggs on the railing by the ship, and brass bowls with an egg on marble pedestals.
{
 const egg=new T.SphereGeometry(1,16,12),p=egg.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),k=1-.16*y;p.setXYZ(i,p.getX(i)*k,y,p.getZ(i)*k)}egg.computeVertexNormals()
 for(let i=0;i<37;i++){const x=-2.4+i*1.27;box(x,1.325,-10.1,.2,.04,.2,trim);instance(egg,trim,x,1.475,-10.1,.095,.145,.095)}
 for(const x of [-7.6,16.7,41.2]){
  const z=-17.1;for(const [y,h,w] of [[.07,.14,.62],[.2,.12,.52],[.5,.5,.40],[.82,.1,.50],[.92,.1,.56]])box(x,y,z,w,h,w,trim);box(x,.5,z,.42,.36,.28,velaW);box(x,.5,z,.28,.36,.42,velaW)
  box(x,1.0,z,.2,.06,.2,brass);instance(bowl,brass,x,1.10,z,1.9,1.9,1.9);instance(egg,trim,x,1.34,z,.13,.2,.13);roofStop(x,z,.62,.62)
 }
}
// The client asked for a roof over every lift and staircase, first a pyramid, then a house roof that does not look like the mandir:
// two slopes of clay tiles in the rust and sandstone of the floors, a ridge along the longer side, deep eaves and plain marble gable ends with a wooden vent.
const clayM=surface(0xc4775a);clayM.vertexColors=true
const PITCH=.62
// A narrow scalloped edge of terracotta hangs from the eaves and the gables of these roofs, after the client's picture. `lace` is a strip of it along the eaves, `gableLace` follows both slopes of a gable.
const edgeM=surface(0xb4573d),scallops=(line,x0,x1)=>{const n=Math.max(2,Math.round(Math.abs(x1-x0)/.2)),l=[];for(let i=0;i<n;i++)for(let j=i?1:0;j<=8;j++){const x=x0+(x1-x0)*(i+j/8)/n;l.push([x,line(x)-.05-.105*Math.pow(Math.sin(pi*j/8),.6)])}return l}
const edging=points=>{const s=new T.Shape(points.map(q=>new T.Vector2(...q))),g=new T.ExtrudeGeometry(s,{depth:.035,bevelEnabled:false});g.translate(0,0,-.0175);return g}
const lace=run=>edging([[-run/2,.015],...scallops(()=>0,-run/2,run/2),[run/2,.015]]),gableLace=(half,h)=>{const y=x=>h*(1-Math.abs(x)/half),g=edging([[-half,.03],...scallops(y,-half,0),...scallops(y,0,half).slice(1),[half,.03],[0,h+.03]]);g.userData.part='roofEdge';return g}
// One slope of the profile runs from the eave (0) over the ridge to the other eave (1). Tiles are 22 cm wide and lap every 30 cm.
function tiledRoof(half,len){
 const S=Math.hypot(1,PITCH),run=half*S,n=Math.round(run/.3),N=Math.round(len/.22),rows=[],pos=[],uv=[],col=[]
 for(let i=0;i<n;i++)rows.push([i/n,.035,i],[(i+1)/n,.005,i])
 const both=[...rows.map(([t,o,k])=>[t/2,o,k]),...rows.map(([t,o,k])=>[1-t/2,o,k+n]).reverse()]
 const at=([t,o],q)=>{const side=t<.5||(t===.5&&o<0)?-1:1,a=1-Math.abs(2*t-1),e=o+.04*Math.abs(Math.sin(pi*q*N));return [side*(half*(1-a)+e*PITCH/S),half*PITCH*a+e/S,(q-.5)*len]}
 const Q=N*4;for(let j=1;j<both.length;j++)for(let i=0;i<Q;i++){
  const a=both[j-1],b=both[j],k=a[2],v=Math.sin((Math.floor(i/4)+1)*127.1+k*311.7)*43758.5453,c=.86+.26*(v-Math.floor(v))
  const quad=[[a,i],[b,i],[b,i+1],[a,i+1]]
  for(const m of [0,2,1,0,3,2]){const [w,q]=quad[m];pos.push(...at(w,q/Q));uv.push(q/Q,w[0]);col.push(c,c*(.96+.04*c),c*.96)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();g.type='LoftGeometry';g.metres=[len,2*run];g.userData.part='houseRoof';return g
}
// Round tiles that cover the ridge, each a little wider at its open end.
function ridgeTiles(len){
 const n=Math.round(len/.36),pos=[],uv=[],col=[],at=(t,z,r)=>[-r*Math.cos(t*pi),r*Math.sin(t*pi)-.03,z]
 for(let k=0;k<n;k++)for(let i=0;i<8;i++){const z0=(k/n-.5)*len,z1=((k+1)/n-.5)*len,a=i/8,b=(i+1)/8,c=.9+.12*((k*7)%5)/5,quad=[[a,z0,.13],[a,z1,.105],[b,z1,.105],[b,z0,.13]]
  for(const m of [0,1,2,0,2,3]){const [t,z,q]=quad[m];pos.push(...at(t,z,q));uv.push(z/len+.5,t);col.push(c,c,c)}}
 for(const [z,q,f] of [[-len/2,.13,1],[len/2,.105,-1]])for(let i=0;i<8;i++){const a=at(i/8,z,q),b=at((i+1)/8,z,q),o=[0,-.03,z];for(const v of f>0?[o,a,b]:[o,b,a]){pos.push(...v);uv.push(z/len+.5,.5);col.push(.8,.8,.8)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();g.type='LoftGeometry';g.metres=[len,.5];return g
}
// y is the top of the room, w its size along x and d along z.
function houseRoof(x,z,w,d,y){
 const turned=w>d,W=turned?d:w,L=turned?w:d,a=turned?pi/2:0,EAVE=.34,VERGE=.24,half=W/2+EAVE,len=L+2*VERGE,Y=y+.14-EAVE*PITCH
 const solid=(points,depth)=>{const s=new T.Shape();points.forEach(([u,v],i)=>i?s.lineTo(u,v):s.moveTo(u,v));s.closePath();const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false});g.translate(0,0,-depth/2);return g}
 const put=(g,m,Y)=>instance(g,m,x,Y,z,1,1,1,a),h=half*PITCH,t=.1
 put(solid([[-W/2,0],[W/2,0],[W/2,.06],[0,.06+W/2*PITCH],[-W/2,.06]],L),lime,y)
 // The boards under the tiles show as a white edge at the eaves and the gables.
 put(solid([[-half,-t],[0,h-t],[half,-t],[half,0],[0,h],[-half,0]],len-.03),trim,Y)
 put(tiledRoof(half+.03,len),clayM,Y-.02+.03);put(ridgeTiles(len+.04),clayM,Y+h+.05)
 for(const s of [-1,1]){const o=s*(half+.045),v=s*(len/2+.022);instance(lace(len+.06),edgeM,turned?x:x+o,Y+.01,turned?z+o:z,1,1,1,a+pi/2);instance(gableLace(half+.04,h+.02),edgeM,turned?x+v:x,Y-.01,turned?z:z+v,1,1,1,a)}
 for(const s of [-1,1]){const o=s*L/2,at=(u,v,q,A,B,C,m)=>instance(cube,m,turned?x+o+s*q:x+u,y+v,turned?z+u:z+o+s*q,A,B,C,a),v=.12+W*PITCH*.17,k=W*.17
  at(0,v,.02,k+.12,k*.8+.12,.06,pinkS);at(0,v,.035,k,k*.8,.06,bronze);for(let i=0;i<4;i++)at(0,v+k*.8*((i+.5)/4-.5),.06,k,k*.8/4*.6,.05,oak)}
}
// Name plates over the doors of the lift and of the staircase beside it, near the Rayan tree. The client asked for LIFT ROOM on both.
const liftSign=new T.MeshStandardMaterial({roughness:.5,map:texture(1040,280,c=>{
 c.fillStyle='#e9e0d0';c.fillRect(0,0,1040,280);c.strokeStyle='#b88a3c';c.lineWidth=12;c.strokeRect(16,16,1008,248)
 c.textAlign='center';c.textBaseline='middle';c.font='bold 150px Georgia';c.fillStyle='#fffaf0';c.fillText('LIFT ROOM',523,150,940);c.fillStyle='#5c0d14';c.fillText('LIFT ROOM',520,147,940)
})});liftSign.userData.sign='Lift room'
const liftPlate=(at,u,y,v)=>{at(u,y,v,1.36,.40,.05,trim);at(u,y,v+.029,1.3,.35,1,liftSign,panel);at(u,y+.215,v+.01,1.44,.035,.10,brass)}
// Lift rooms stand over their shafts, and every staircase ends in a room with an open door onto the roof.
function roofRoom(x0,z0,x1,z1,a,hoist){
 const x=(x0+x1)/2,z=(z0+z1)/2,turned=Math.abs(Math.sin(a))>.5,w=turned?z1-z0:x1-x0,d=turned?x1-x0:z1-z0,h=hoist?3.3:2.7,co=Math.cos(a),si=Math.sin(a)
 const at=(u,y,v,W,H,D,m,g=cube)=>instance(g,m,x+u*co+v*si,y,z-u*si+v*co,W,H,D,a)
 at(0,h/2,0,w,h,d,lime);at(0,.07,0,w+.22,.14,d+.22,trim);at(0,.33,0,w+.1,.36,d+.1,gajaP);at(0,.55,0,w+.2,.07,d+.2,pinkS)
 at(0,h-.3,0,w+.08,.3,d+.08,velaP);at(0,h-.08,0,w+.36,.1,d+.36,pinkS);at(0,h+.02,0,w+.5,.1,d+.5,trim);at(0,h+.13,0,w+.16,.14,d+.16,pinkS);at(0,h+.23,0,w+.26,.06,d+.26,trim)
 for(const p of [-1,1])for(const q of [-1,1]){at(p*(w/2-.1),h/2+.1,q*(d/2-.1),.3,h-1,.3,trim)}
 houseRoof(x,z,x1-x0,z1-z0,h+.26)
 if(hoist&&x0===-16.59)liftPlate(at,0,2.62,d/2+.04)
 const D=hoist?1.1:1.3,f=d/2
 at(0,1.1,f+.02,D+.3,2.2,.1,pinkS);at(0,1.06,f+.05,D,2.1,.1,hoist?bronze:oak);if(!hoist)at(0,1.06,f+.095,.03,2.08,.03,bronze);at(0,2.26,f+.12,D+.6,.1,.36,pinkS);at(0,2.33,f+.1,D+.5,.06,.3,trim)
 // The two leaves of a lift door: brass panels in a bronze frame, with a call plate beside them and a sill.
 if(hoist){for(const s of [-1,1])for(const [y,H] of [[.55,.86],[1.52,.98]])at(s*D/4,y,f+.1,D/2-.09,H,.03,brass);at(D/2+.27,1.15,f+.03,.12,.24,.04,bronze);at(D/2+.27,1.18,f+.055,.04,.04,.02,brass);at(0,.02,f+.2,D+.3,.04,.3,trim)}
 if(!hoist)for(const s of [-1,1]){for(const y of [.6,1.55])at(s*.32,y,f+.11,.46,.78,.04,oak);at(s*.09,1.05,f+.14,.03,.2,.03,brass)}
 for(const s of [-1,1])if(d>3){at(s*(w/2+.02),1.5,0,.08,.9,1.5,jalaW);at(s*(w/2+.05),2.0,0,.16,.08,1.7,pinkS);at(s*(w/2+.05),1.0,0,.16,.08,1.7,trim)}
}
// The doorway of a staircase room, where the middle of the side that plan.json names is no use: [staircase, side, from, to]. The drawing has no sheet of the roof, so these places are a design choice.
// Each doorway lies beside the top step and opens onto the free roof: the first three clear of the lift room that stands before the middle, the last beside the lift, because its other side faces the railing 34 cm away.
const ROOF_DOORS=[[2,0,102.48,103.78],[3,2,104.24,105.54],[4,3,-14.02,-12.72],[5,0,81.2,82.32]]
// Walls 20 cm thick round the stairwell, with a doorway 1.3 m wide in the middle of side n, or the one of ROOF_DOORS, and a canopy over it.
function headRoom(b,[x0,z0,x1,z1],n,own){
 if(own)n=own[1]
 const H=2.7,t=.2,x=(x0+x1)/2,z=(z0+z1)/2,{at,L,U}=frameOf(n,n===0?z1:n===2?z0:n===1?x1:x0,n%2?z0:x0,n%2?z1:x1),D=n%2?x1-x0:z1-z0,list=roofSolids[b]
 const mid=own?(own[2]+own[3])/2:n%2?z:x,W=own?own[3]-own[2]:1.3,m=U(mid),leaf=W/2,over=own?.3:.7
 for(const s of [0,1])at(s?L-t/2:t/2,H/2,-D/2,t,H,D,lime);at(L/2,H/2,-D+t/2,L-.02,H,t,lime)
 for(const [p,q] of [[0,m-W/2],[m+W/2,L]])if(q-p>t+.01)at((p+q)/2,H/2,-t/2,q-p,H,t,lime);at(m,(DOOR_TOP+H)/2,-t/2,W,H-DOOR_TOP,t,lime)
 // Two oak leaves stand open, square to the wall, with panels and brass handles.
 for(const s of [-1,1]){const u=m+s*(W/2-.025),v=.08+leaf/2;at(m+s*(W/2-.03),DOOR_TOP/2,-.08,.07,DOOR_TOP,.3,pinkS);at(u,DOOR_TOP/2,v,.05,DOOR_TOP-.06,leaf,oak);for(const [h,k] of [[.55,.7],[1.5,.86]])at(u,h,v,.07,k,leaf-.2,honey);at(u-s*.05,1.05,v+leaf/2-.05,.05,.2,.025,brass)}
 at(m,.02,-.02,W-.1,.04,.44,trim);at(m,DOOR_TOP+.05,-.02,W+over-.1,.12,.4,pinkS);at(m,DOOR_TOP+.14,.25,W+over,.07,.8,trim)
 box(x,H+.06,z,x1-x0+.4,.12,z1-z0+.4,trim);box(x,H-.1,z,x1-x0+.14,.22,z1-z0+.14,velaP);box(x,H+.17,z,x1-x0+.24,.1,z1-z0+.24,pinkS)
 // It stands on the front edge of the canopy, which leaves no room on the wall.
 if(x0===-14.49)liftPlate((u,y,v,W,H,D,m,g=cube)=>g===cube?at(u,y,v,W,H,D,m):instance(g,m,x0+u,y,z1+v,W,H,1),m,DOOR_TOP+.385,.58)
 // A pierced opening on each long side gives the landing daylight and air.
 for(const s of [0,1]){const u=s?L-t/2:t/2;at(u,1.7,-D*.55,t+.06,.8,1.4,jalaW);at(u,2.14,-D*.55,t+.12,.08,1.6,pinkS);at(u,1.26,-D*.55,t+.12,.08,1.6,trim)}
 houseRoof(x,z,x1-x0-.1,z1-z0-.1,H+.22)
 instance(bowl,brass,x,H-.6,z);instance(smooth,flame,x,H-.44,z,.03,.075,.03);lanterns.push([x,lift+H-.7,z,8])
 // Walls for walking, with the doorway left out.
 list.push([x0,z0,x0+t,z1],[x1-t,z0,x1,z1],[x0,z0,x1,z0+t],[x0,z1-t,x1,z1])
 const k=list.length-(n===0?1:n===2?2:n===3?4:3),[a,c,d,e]=list[k];list.splice(k,1,...(n%2?[[a,c,d,mid-W/2],[a,mid+W/2,d,e]]:[[a,c,mid-W/2,e],[mid+W/2,c,d,e]]))
}
for(const b of ['w','e']){
 lift=LEVELS[floorsOf(b)]
 STAIRS.forEach((s,i)=>{if(s.b!==b)return;headRoom(b,s.head,s.door,ROOF_DOORS.find(d=>d[0]===i))
  // A railing before the drop beside the top step, over the lower flight.
  const {at,L}=frameOf(s.ax?1-s.s:2-s.s,s.a[2],s.a[0],s.a[1]);guardRail(at,.02,L-.02,0,-.12)})
 for(const [q,x0,z0,x1,z1,n] of PLAN.lifts)if(q===b){roofRoom(x0,z0,x1,z1,[0,pi/2,pi,-pi/2][n],1);roofSolids[b].push([x0-.1,z0-.1,x1+.1,z1+.1])}
}
lift=0
// Height above the terrace: the steps of each shrine, then its floor.
const rise=(x,z)=>{for(const [cx,cz,co,si] of porches){const dx=x-cx,dz=z-cz,u=Math.abs(dx*co-dz*si),v=dx*si+dz*co;if(v>-.3&&v<FRONT&&u<1.3)return PLINTH;if(u<.9&&v>=FRONT&&v<FRONT+STEPS*TREAD)return STEP*(STEPS-Math.floor((v-FRONT)/TREAD))}return .01}
// The railing keeps people 45 cm from the roof's edge.
const onRoof=(b,x,z,m=.5)=>[-m,m].every(p=>[-m,m].every(q=>within(PLAN[b].plan,x+p,z+q)))
const terrace={y:TERRACE+.01,height:(x,z)=>raisedAt('w',x,z)?floorAt('w',2,x,z)+.01:TERRACE+rise(x,z),free(x,z,fx=x,fz=z,p=.28){
 if(Math.abs(rise(x,z)-rise(fx,fz))>.21)return false
 return onRoof('w',x,z)&&!roofStops.some(([a,b,c,d])=>x>a-p&&x<c+p&&z>b-p&&z<d+p)&&!roofSolids.w.some(([a,b,c,d])=>x>a-.2&&x<c+.2&&z>b-.2&&z<d+.2)
}}
