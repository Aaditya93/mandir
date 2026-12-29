// ---- The dress of the two buildings and the compound wall, after the exterior pictures in reference/exterior/concepts (the brief is beside them).
// The ship has come into harbour, and the buildings are the carved street of that harbour: a ground storey of pink stone, windows as jharokhas, cusped arches on the
// balconies, trees of life on the blank walls, the painted band of the hull along every floor, and a brass kalash on every post of the parapets.
// Nothing here is a wall. It all hangs on the outer faces that building.js drew (FACES), keeps clear of every opening, and takes no place in the light atlas, so it needs no bake.
const SLIGHT=typeof LOW!=='undefined'&&LOW
const dressM=(o={})=>{const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.7,...o});m.userData.joinery=m.userData.facade=true;blooms.push(m);return m}
const rosyM=dressM(),paleM=dressM(),ashlarM=dressM(),friezeM=dressM(),jaliM=dressM(),treeM=dressM(),lotusM=dressM(),budM=dressM(),redM=dressM(),pathM=dressM(),gildM=dressM({metalness:.9,roughness:.34}),lampM=new T.MeshBasicMaterial({color:0xffc070})
treeM.userData.facade='tree of life';lampM.userData.facade='wall lantern';friezeM.userData.facade='painted band'
lampM.color.multiplyScalar(1.5);blooms.push(lampM)
// The finials that a lantern takes the place of. They go when the page starts, so the light atlas keeps its layout.
const LAMPED=[]
const DRESS=(()=>{
 const cache=new Map(),keep=(k,f)=>{if(!cache.has(k)){const g=f();g.userData.part={o:'cusped arch',k:'parapet kalash',b:'facade bracket'}[k[0]]??'facade';cache.set(k,g)}return cache.get(k)},mm=v=>Math.round(v*50)/50
 // The line of a cusped arch from left to right: half its width, its rise, the number of lobes. The lobes bulge outward and the points between them look in.
 const line=(r,h,n,k=.13,e=0)=>{const N=n*(SLIGHT?5:8),q=[];for(let i=0;i<=N;i++){const t=pi*i/N,s=1-k*(1-Math.pow(Math.abs(Math.sin(n*t)),.62)),p=1+.10*Math.pow(Math.sin(t),6);q.push([-(r*s+e)*Math.cos(t),(h*s*p/1.10+e)*Math.sin(t)])}q[0]=[-r-e,0];q[N]=[r+e,0];return q}
 const extrude=(s,d,b=.008)=>new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:6})
 const shapeOf=q=>{const s=new T.Shape();q.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s}
 return {
  // A panel w wide and h high with a cusped arch cut out of it: the wall over an opening. The arch springs from its lower edge. The front is at 0, the depth goes back.
  over:(w,h,r,rise,n,d)=>keep(['o',mm(w),h,mm(r),rise,n,d].join(),()=>{w=mm(w);r=mm(r);const g=extrude(shapeOf([[-w/2,0],...line(r,rise,n),[w/2,0],[w/2,h],[-w/2,h]]),d);g.translate(0,0,-d+.008);return g}),
  // The raised line along the edge of that arch.
  rim:(r,rise,n,t,d)=>keep(['r',mm(r),rise,n,t,d].join(),()=>{r=mm(r);const g=extrude(shapeOf([...line(r,rise,n),...line(r,rise,n,.13,t).reverse()]),d,.005);return g}),
  // A sloping eave of stone w wide that stands out by d and falls by f, with a scalloped edge.
  eave:(w,d,f)=>keep(['e',mm(w),d,f].join(),()=>{w=mm(w);const s=new T.Shape();[[0,0],[d,-f],[d,-f+.035],[d*.52,-f*.38+.045],[.04,.075],[0,.075]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();const g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});g.rotateY(-pi/2);g.translate(w/2,0,0)
   const n=Math.max(2,Math.round(w/.14)),p=w/n,q=[[-w/2,.012]];for(let i=0;i<n;i++)for(const a of [.12,.3,.5,.7,.88])q.push([-w/2+p*(i+a),-.062*Math.sin(pi*a)]);q.push([w/2,.012]);const e=extrude(shapeOf(q),.022,0);e.translate(0,-f+.004,d-.024);return joined([g,e])}),
  // A bracket that carries an eave or a sill: a scroll with a hanging bud. 1 high and 1 deep, .16 wide.
  bracket:keep('b',()=>{const s=new T.Shape();s.moveTo(0,0);s.lineTo(1,0);s.lineTo(1,-.14);s.bezierCurveTo(.86,-.20,.80,-.34,.60,-.36);s.bezierCurveTo(.44,-.38,.46,-.60,.30,-.66);s.bezierCurveTo(.16,-.72,.20,-.90,0,-1);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.13,bevelEnabled:true,bevelSize:.012,bevelThickness:.015,bevelSegments:1,curveSegments:5});g.rotateY(-pi/2);g.translate(.065,0,0);return joined([g])}),
  // A turned colonnette, 1 high and as thick as it is drawn: a lotus foot, rings, a slim shaft, a bell and a square cap.
  colonnette:keep('c',()=>lathe([[0,0],[.074,0],[.074,.05],[.060,.06],[.070,.085],[.066,.11],[.048,.135],[.042,.16],[.040,.44],[.050,.455],[.050,.485],[.040,.50],[.037,.78],[.046,.80],[.040,.83],[.062,.88],[.066,.90],[.052,.92],[.072,.95],[.072,1],[0,1]],SLIGHT?8:14)),
  kalash:keep('k',()=>lathe([[0,0],[.085,0],[.09,.02],[.05,.04],[.045,.06],[.10,.11],[.115,.16],[.09,.21],[.045,.235],[.055,.25],[.028,.27],[.035,.30],[.018,.33],[0,.42]],SLIGHT?8:14)),
  flower:keep('f',()=>{const v=[];const n=12;for(const [r,z,t] of [[1,.10,0],[.62,.20,.5]])for(let i=0;i<n;i++){const a=(i+t)*2*pi/n,w=pi/n*.92,at=(k,b,h)=>[r*k*Math.cos(a+b),r*k*Math.sin(a+b),h],O=[0,0,z*.55],A=at(.72,-w,z*.35),B=at(1,0,z*.15),C=at(.72,w,z*.35),M=at(.66,0,z);v.push(...O,...A,...M,...A,...B,...M,...B,...C,...M,...C,...O,...M)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();return joined([g])}),
  line
 }
})()
{
 const {over,rim,eave:hood,bracket,colonnette,kalash,flower}=DRESS,cubeAt=cube
 // ---- One opening of the plan, dressed. u is its middle, y the floor, w its width.
 const jharokha=(at,u,y,w,sill,head)=>{
  const W=w+.46,s0=y+sill,h0=y+head,spring=h0-.44,V=.30
  at(u,s0-.045,V/2+.03,W+.26,.09,V+.10,rosyM);at(u,s0-.115,V/2+.01,W+.14,.05,V+.02,redM);at(u,s0-.20,V/2-.01,W+.04,.12,V-.02,rosyM)
  for(const s of [-1,1]){at(u+s*(W/2-.12),s0-.25,0,1,.34,.27,rosyM,bracket)
   at(u+s*(W/2-.06),s0,V-.075,1.15,spring-s0,1.15,paleM,colonnette);at(u+s*(W/2-.05),(s0+h0)/2,.055,.16,head-sill+.1,.12,rosyM)}
  at(u,s0+.215,V-.075,W-.20,.36,.045,jaliM);at(u,s0+.42,V-.075,W-.19,.055,.09,paleM);at(u,s0+.025,V-.075,W-.19,.05,.08,paleM)
  at(u,spring,V+.005,1,1,1,budM,over(W+.04,.54,W/2-.13,.36,7,.15));at(u,spring,V+.005,1,1,1,redM,rim(W/2-.13,.36,7,.024,.012))
  for(const s of [-1,1])at(u+s*(W/2-.12),spring+.40,V+.006,.058,.058,.12,rosyM,flower)
  at(u,h0+.14,V/2+.02,W+.10,.07,V+.08,rosyM)
  at(u,h0+.46,0,1,1,1,rosyM,hood(W+.52,.66,.28));for(const s of [-1,1])at(u+s*(W/2+.06),h0+.30,.02,1,.34,.44,rosyM,bracket)
 }
 const peephole=(at,u,y,w,sill,head)=>{
  const W=w+.34,s0=y+sill,h0=y+head;at(u,(s0+h0)/2,.075,w+.06,head-sill,.03,jaliM);for(const s of [-1,1])at(u+s*(W/2-.075),(s0+h0)/2,.07,.15,head-sill+.12,.13,rosyM)
  at(u,h0-.27,.145,1,1,1,rosyM,over(W,.40,w/2-.02,.22,5,.10));at(u,s0-.06,.10,W+.14,.08,.22,rosyM);at(u,s0-.13,.07,W,.06,.14,paleM);at(u,h0+.29,0,1,1,1,rosyM,hood(W+.24,.34,.13))
 }
 // A tree of life in pink stone under a cusped arch that fills the stretch between two pilasters, on a wall without openings.
 const niche=(at,u,y,w,y0,y1)=>{
  const h=y1-y0,r=w/2-.15,rise=Math.min(.62,r*.95),spring=y+y1-rise-.24;at(u,y+(y0+y1)/2,.028,w-.10,h,.035,treeM)
  for(const s of [-1,1]){at(u+s*(w/2-.035),y+(y0+spring-y)/2,.05,.07,spring-y-y0,.10,paleM);at(u+s*(w/2-.115),y+y0,.085,.95,spring-y-y0,.95,paleM,colonnette)}
  at(u,spring,.125,1,1,1,lotusM,over(w,rise+.24,r,rise,7,.10));at(u,spring,.125,1,1,1,redM,rim(r,rise,7,.022,.010))
  at(u,y+y0-.04,.08,w+.04,.08,.18,paleM);at(u,y+y0-.10,.06,w,.05,.13,rosyM)
 }
 // An open balcony: one wide cusped arch of pierced white stone between two slim columns, over the pierced front that is there.
 const balcony=(at,L,y)=>{
  const top=y+2.96,r=L/2-.23,rise=.80,spring=top-rise-.14,v=.06
  for(const s of [-1,1]){at(L/2+s*(L/2-.10),y+1.10,-.02,1.75,spring-y-1.06,1.75,paleM,colonnette);at(L/2+s*(L/2-.10),y+.55,-.02,.21,1.10,.21,paleM);at(L/2+s*(L/2-.10),spring+.05,-.02,.27,.10,.27,rosyM)}
  at(L/2,spring,v,1,1,1,jaliM,over(L-.02,rise+.15,r,rise,11,.14));at(L/2,spring,v,1,1,1,paleM,rim(r,rise,11,.075,.035));at(L/2,spring,v+.02,1,1,1,redM,rim(r+.075,rise+.075,11,.018,.018))
  at(L/2,top+.05,v-.04,L,.10,.16,rosyM)
  // A brass lamp hangs inside the point of the arch.
  at(L/2,top-.30,-.42,.012,.42,.012,gildM);at(L/2,top-.74,-.42,1.15,.62,1.15,gildM,kalash);at(L/2,top-.76,-.42,.15,.10,.15,lampM)
 }
 // A carved tree on a square slab of pink stone in a plain frame.
 const slab=(at,u,m,w,h)=>{at(u,m,.030,w,h,.04,treeM);for(const s of [-1,1]){at(u+s*(w/2+.04),m,.045,.08,h+.16,.09,rosyM);at(u,m+s*(h/2+.04),.045,w+.16,.08,.09,rosyM)}}
 // Facing of coursed stone on a wall from y0 to y1, cut round the openings: [from, to, sill, head].
 const facing=(at,p,q,y0,y1,holes)=>{
  const put=(a,b,c,d)=>{if(b-a>.02&&d-c>.02)at((a+b)/2,(c+d)/2,.012,b-a,d-c,.024,ashlarM)};let from=p
  for(const [a,b,c,d] of holes.filter(h=>h[1]>p&&h[0]<q).sort((x,z)=>x[0]-z[0])){put(from,Math.max(from,a),y0,y1);put(Math.max(a,from),b,y0,Math.max(y0,c));put(Math.max(a,from),b,Math.min(d,y1),y1);from=Math.max(from,b)}
  put(from,q,y0,y1)
 }
 for(const {b,f,e,posts,skip:ways} of FACES){
  const [x0,z0,x1,z1,n,open]=e,c=n%2?x0:z0,lo=n%2?z0:x0,hi=n%2?z1:x1,{at,L,U}=frameOf(n,c,lo,hi),mid=edgeMid(e),y=floorAt(b,f,...mid),E=clearAt(b,...mid)-CLEAR,F=sheetOf(b,f),last=f===floorsOf(b)-1
  const span=k=>[U(k[3]),U(k[4])].sort((p,q)=>p-q),skip=[...ways,...OPEN_ENDS.filter(k=>k[0]===b&&k[1]===f&&k[2]===n&&Math.abs(k[3]-c)<.3&&k[5]>lo&&k[4]<hi).map(k=>[U(k[4]),U(k[5])].sort((p,q)=>p-q))],near=k=>k[0]===(n%2?1:0)&&Math.abs((k[1]+k[2])/2-c)<.3&&k[4]>lo-.05&&k[3]<hi+.05
  // The band of the ship's hull runs along every floor.
  if(f){at(L/2,y-.20,.128,L+.256,.27,.016,friezeM);for(const h of [-.045,-.355])at(L/2,y+h,.135,L+.27,.018,.03,gildM)}
  // Under the parapet: a row of brackets below a deep cornice. Arcades have their own eave.
  if(last){
   const H=floorAt(b,f+1,...mid)-.16
   if(!open){at(L/2,H-.02,.25,L+.50,.13,.50,rosyM);at(L/2,H+.058,.26,L+.53,.026,.53,gildM);at(L/2,H-.44,.09,L+.18,.05,.18,rosyM)
    const m=Math.max(1,Math.round(L/.48));for(let i=0;i<=m;i++)at(Math.min(L-.07,Math.max(.07,L*i/m)),H-.085,.06,.95,.33,.36,rosyM,bracket)}
   // The parapet stops at the landing of the bridge, like the railing in crownOf().
   const rails=b==='w'&&n===1&&x0===-3.2?(([p,q])=>[[0,p],[q,L]])([U(-1.62),U(1.62)].sort((p,q)=>p-q)):[[0,L]]
   for(const [p,q] of rails){
   at((p+q)/2,H+.34,.098,q-p+(q-p===L?.19:0),.25,.016,friezeM)
   // On every post of the parapet a white lotus with a brass kalash.
   const k=Math.max(1,Math.round((q-p)/2));for(let i=0;i<=k;i++){const u=p+(i===0?.09:i===k?q-p-.09:(q-p)*i/k);at(u,H+1.56,-.1,1.9,.95,1.9,paleM,kalash);at(u,H+1.78,-.1,1.05,1.25,1.05,gildM,kalash)}}
  }
  if(open)continue
  const wins=F.win.filter(near),low=F.walls.filter(k=>near(k)&&k[5]),doors=F.doors.filter(near)
  const shafts=F.duct.map(q=>n%2?[1,n===1?q[2]:q[0],n===1?q[2]:q[0],q[1],q[3]]:[0,n===0?q[3]:q[1],n===0?q[3]:q[1],q[0],q[2]]).filter(near).map(span).filter(([p,q])=>!F.walls.some(w=>near(w)&&!w[5]&&span(w)[0]<p+.1&&span(w)[1]>q-.1)&&!low.some(w=>span(w)[0]<q-.1&&span(w)[1]>p+.1))
  const holes=[],taken=[...low,...doors].map(span).concat(shafts,skip)
  for(const k of wins){
   const [p,q]=span(k),u=(p+q)/2,w=q-p,m=(k[3]+k[4])/2,landing=STAIRS.some(s=>s.b===b&&s.ax!==k[0]&&Math.abs(c-s.end)<.5&&m>s.lo-.2&&m<s.hi+.2),sill=landing?2.45:w<1?1.65:SILL,head=landing?3.3:HEAD
   holes.push([p,q,y+sill,y+head]);taken.push([p-.3,q+.3])
   if(landing){for(const s of [-1,1])at(u+s*(w/2+.06),y+1.95,.06,.12,2.78,.11,rosyM);slab(at,u,y+1.50,Math.min(1.35,w-.1),1.35);at(u,y+sill-.03,.07,w+.3,.08,.2,rosyM);at(u,y+3.36,.07,w+.3,.09,.2,rosyM)}
   else(w<1?peephole:jharokha)(at,u,y,w,sill,head)
  }
  for(const k of low){const [p,q]=span(k),g=frameOf(n,c,Math.min(k[3],k[4]),Math.max(k[3],k[4]));balcony(g.at,q-p,y);holes.push([p,q,y,y+9])}
  for(const k of doors){const [p,q]=span(k);holes.push([p-.1,q+.1,y,y+DOOR_TOP+.12])}
  // The shafts for pipes: coursed stone on the ground floor, fine pierced panels with a lotus above.
  for(const [p,q] of shafts){if(!f)continue;holes.push([p,q,y,y+9]);const u=(p+q)/2,w=q-p
   for(const [h0,h1] of [[.14,1.28],[1.42,2.98]]){at(u,y+(h0+h1)/2,-.030,w-.10,h1-h0,.03,jaliM);if(h0>1)at(u,y+(h0+h1)/2,-.012,.24,.24,.6,paleM,flower)}
   for(const h of [.08,1.35,3.05])at(u,y+h,.012,w,.12,.10,paleM);for(const s of [-1,1])at(u+s*(w/2-.05),y+1.55,.012,.10,3.05,.09,paleM)}
  for(const [p,q] of skip)holes.push([p,q,y,y+9])
  // The wall at the back of a balcony on the ground floor is of the same stone.
  if(!f)for(const k of low){const back=F.walls.filter(w=>w[0]===k[0]&&!w[5]&&w[3]<k[4]-.2&&w[4]>k[3]+.2&&(n<2?c-w[2]:w[1]-c)>.8&&(n<2?c-w[2]:w[1]-c)<3);for(const w of back){const d=n<2?w[2]:w[1],a=Math.max(k[3],w[3]),z=Math.min(k[4],w[4]),g=frameOf(n,d,a,z),there=[...F.win,...F.doors].filter(q=>q[0]===w[0]&&Math.abs((q[1]+q[2])/2-(w[1]+w[2])/2)<.2&&q[4]>a&&q[3]<z)
   facing(g.at,0,z-a,y+.01,y+2.95,there.map(q=>{const [p,r]=[g.U(q[3]),g.U(q[4])].sort((p,q)=>p-q);return F.doors.includes(q)?[p-.09,r+.09,y,y+DOOR_TOP+.11]:[p-.08,r+.08,y+(r-p<1?1.65:SILL)-.08,y+HEAD+.08]}))}}
  if(!f)facing(at,-.024,L+.024,y+.02,y+3.35+E,holes)
  // Blank stretches between two pilasters carry a tree of life.
  const lines=[-.1,...posts,L+.1].sort((p,q)=>p-q);for(let i=1;i<lines.length;i++){let free=[[lines[i-1]+.30,lines[i]-.30]];for(const [p,q] of taken)free=free.flatMap(([a,d])=>[[a,Math.min(d,p-.22)],[Math.max(a,q+.22),d]].filter(([a,d])=>d-a>.9))
   for(const [a,d] of free){const k=Math.max(1,Math.round((d-a)/1.9)),w=(d-a)/k;for(let j=0;j<k;j++)niche(at,a+w*(j+.5),y,Math.min(1.75,w-.10),.36,2.98)}}
 }
 // The arches of the galleries wear the same lace of lotus vines, with a maroon line along the edge.
 for(const [at,m,y,w,tall,v] of BAYS){const r=w/2-.20,rise=.86*tall,spring=y+2.205*tall;at(m,spring,v+.20,1,1,1,lotusM,over(w-.10,1.13*tall,r,rise,11,.05));at(m,spring,v+.20,1,1,1,redM,rim(r,rise,11,.026,.012))}
 // ---- The compound wall: the band of the hull under the coping, and a brass lantern on every third post.
 const lantern=(x,y,z)=>{instance(cubeAt,rosyM,x,y+.03,z,.34,.06,.34);instance(cubeAt,gildM,x,y+.09,z,.20,.06,.20);instance(cubeAt,gildM,x,y+.14,z,.28,.04,.28);instance(cubeAt,lampM,x,y+.37,z,.11,.32,.11)
  for(const s of [-1,1])for(const t of [-1,1])instance(cubeAt,gildM,x+s*.115,y+.37,z+t*.115,.024,.44,.024);instance(cubeAt,gildM,x,y+.60,z,.34,.04,.34);instance(cubeAt,gildM,x,y+.64,z,.23,.05,.23);instance(kalash,gildM,x,y+.65,z,1.2,.85,1.2)}
 const gone=LAMPED
 for(const [x0,z0,L,a] of WALL_RUNS){
  const co=Math.cos(a),si=Math.sin(a),n=Math.round(L/4),p=L/n,place=(u,y,v,w,h,d,m,g=cubeAt,turn=0)=>instance(g,m,x0+u*co+v*si,y,z0-u*si+v*co,w,h,d,a+turn)
  for(const s of [-1,1]){place(L/2,1.735,s*.158,L,.13,.018,friezeM);for(const h of [1.665,1.805])place(L/2,h,s*.160,L,.014,.026,gildM);place(L/2,.40,s*.158,L,.09,.022,rosyM)}
  for(let i=0;i<=n;i++){
   if(i%3===1){const X=x0+i*p*co,Z=z0-i*p*si;gone.push([X,2.33,Z]);lantern(X,2.335,Z)}
  }
 }
 // ---- The footpath along the road, open at the gates. It lies over the old kerb, which is 9 cm high.
 for(const [x0,x1] of ROAD_WALL){box((x0+x1)/2,.048,19.415,x1-x0,.096,2.33,pathM);box((x0+x1)/2,.055,20.64,x1-x0,.11,.14,paleM)}
}
// The finish of all this. Called at the end of dvaraLight(), after baked.js has given everything in `blooms` the light of a leaf.
// The length of the picture of the band against its height.
const BAND='5.12'
function facadeFinish(){
 // Two axes on any upright face, whichever way the wall runs, and the stone or carving read along them in metres.
 const axes='vec3 q0=normalize(liveUp),t0=abs(q0.y)>.75?vec3(1.,0.,0.):normalize(vec3(q0.z,0.,-q0.x)),b0=abs(q0.y)>.75?vec3(0.,0.,1.):vec3(0.,1.,0.);vec2 p0=vec2(dot(liveAt,t0),dot(liveAt,b0));',turn=k=>`normal=normalize((viewMatrix*vec4(normalize(q0+${k}),0.)).xyz);`
 const light=OPEN_AIR+'reflectedLight.indirectDiffuse*=hollow;reflectedLight.directDiffuse*=mix(1.,hollow,.55);reflectedLight.indirectSpecular*=.55*hollow;',head='float hollow=1.;\n'
 const skin=(m,key,o)=>liveSkin(m,'facade'+key,{head,light,env:.9,rough:.72,...o,face:axes+'hollow=1.;'+(o.face??'')})
 const plain=(m,key,name,metres,tint,rough,k=.5)=>{const [r,g,b]=surfaceSet(name).mean;skin(m,key,{rough,maps:SLIGHT?{stoneMap:photo(name)}:{stoneMap:photo(name),stoneTilt:photo(name+'_n',1,1,true)},face:`
  vec2 at=(p0+each*7.3)/${metres.toFixed(2)};vec3 s1=texture2D(stoneMap,at).rgb/vec3(${[r,g,b].map(v=>v.toFixed(4))});diffuseColor.rgb=vec3(${tint})*mix(vec3(1.),s1,.85)*(.93+.14*each);
  ${SLIGHT?'':`{vec2 d=(texture2D(stoneTilt,at).xy*2.-1.)*${k};normal=normalize(normal+(viewMatrix*vec4(t0*d.x+b0*d.y,0.)).xyz);}`}`})}
 plain(rosyM,'rosy','dressed_stone',.9,'.480,.225,.155',.70);plain(paleM,'pale','white_marble',1.4,'.74,.70,.63',.48,.12);plain(redM,'red','dressed_stone',.9,'.170,.026,.030',.55,.25)
 // Coursed stone: 2.1 m to a picture, which holds six courses.
 skin(ashlarM,'ashlar',{rough:.82,maps:{wallMap:photo('facade_ashlar'),wallTilt:photo('facade_ashlar_n',1,1,true)},face:`vec2 at=p0/2.1;vec3 n1=texture2D(wallTilt,at).xyz;float far1=texture2D(grainMap,p0*.11).r;
  diffuseColor.rgb=texture2D(wallMap,at).rgb*vec3(1.03,.90,.80)*(.90+.18*far1);vec2 d=n1.xy*2.-1.;hollow=mix(.72,1.,n1.z);normal=normalize(normal+(viewMatrix*vec4(t0*d.x+b0*d.y,0.)).xyz*.8);`})
 // The painted band: six lotuses to a picture, as wide as the band is high.
 skin(friezeM,'frieze',{rough:.58,maps:{bandMap:photo('facade_frieze')},face:`vec3 c1=texture2D(bandMap,vec2(p0.x/(FRIEZE*own1),luv.y)).rgb;// The client wanted no blue round the common lobby of the garden building, so its band is maroon.
  if(liveAt.x>67.&&liveAt.x<80.9&&liveAt.z>-15.&&liveAt.z<-.7)c1=mix(c1,vec3(.19,.020,.026),smoothstep(1.15,2.2,c1.b/max(c1.r,.004)));diffuseColor.rgb=c1*.92;`.replace('FRIEZE*own1','(liveAt.y<2.?.13:.26)*'+BAND)})
 const carved=(m,key,map,at,tint,k,deep,o={})=>skin(m,key,{rough:.72,maps:{cutMap:map},...o,face:`vec3 n1=texture2D(cutMap,${at}).xyz;vec2 d=(n1.xy*2.-1.)*step(abs(q0.y),.75);float up1=abs(q0.y)>.75?1.:n1.z;hollow=mix(${deep},1.,up1);vec4 g1=grain(p0*1.3);diffuseColor.rgb=vec3(${tint})*mix(${deep},1.,smoothstep(0.,.55,up1))*(.88+.24*g1.r);normal=normalize(normal+(viewMatrix*vec4(t0*d.x+b0*d.y,0.)).xyz*${k});`})
 carved(jaliM,'jali',photo('facade_jali_n',1,1,true),'p0/.92','.76,.72,.65','1.','.30',{rough:.55})
 // The tree fills its panel. On a tall narrow one it grows to at most 1.8 times its width, and plain stone is left above it.
 carved(treeM,'tree',photo('facade_tree_n',1,1,true),'vec2(luv.x,min(luv.y*max(1.,wide.y/(wide.x*1.80))+.01,.985))','.520,.250,.180','1.7','.48',{head:'flat varying vec2 wide;\n'+head,vertex:'wide=sqrt(k.xy);'})
 carved(budM,'bud',photo('facade_vine_n',1,1,true),'vec2(p0.x/1.10,p0.y/.55)','.500,.235,.165','.9','.46')
 carved(lotusM,'vine',photo('facade_vine_n',1,1,true),'vec2(p0.x/1.10,p0.y/.55)','.76,.72,.65','.9','.42',{rough:.52})
 skin(pathM,'path',{rough:.80,maps:{pathMap:photo('facade_path')},face:`diffuseColor.rgb=texture2D(pathMap,p0/3.04).rgb*vec3(.80,.50,.42)*(.80+.20*grain(p0*.13).r)*.80;`})
 liveSkin(gildM,'facadegild',{head,rough:.36,metal:.9,env:1.3,face:'diffuseColor.rgb=vec3(.86,.55,.21)*(.9+.2*grain(liveAt.xy*.7+liveAt.zz*.3).r);',light:'reflectedLight.indirectSpecular=mix(vec3(dot(reflectedLight.indirectSpecular,L)),reflectedLight.indirectSpecular,.4)*vec3(1.25,.95,.55);'})
 {const m=new T.Matrix4(),none=new T.Matrix4().makeScale(0,0,0);let n=0
  for(const {o} of lightmapped)if(o.isInstancedMesh)for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);const [x,y,z]=m.elements.slice(12);if(Math.abs(y-2.33)<.01&&LAMPED.some(q=>Math.abs(x-q[0])<.02&&Math.abs(z-q[2])<.02)){o.setMatrixAt(i,none.setPosition(x,y,z));o.instanceMatrix.needsUpdate=true;n++}}
  if(n<LAMPED.length)console.error('Lanterns without a free post: '+(LAMPED.length-n))}
}
