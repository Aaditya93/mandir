// ---- The elephant on the bow, after the client's photograph: its head thrown back and its trunk curled up over the brow, with a crown, a gilt cloth on the forehead,
// low ears and a carved breastplate that tapers down over the tip of the hull. The skin is sculpted by tools/figurehead.mjs into one flowing surface; its colours and the shade in its folds are in the points.
// It took the place of the plain bow. It reaches no further than 43.7, so the open space between the boat and the block behind it stays open.
// Lit live, so it takes no place in the light atlas.
onShip(true,lanterns)
{
 const F0=43.52+SHIP,live=(color,o={})=>{const m=new T.MeshStandardMaterial({color,roughness:.5,...o});m.userData.figurehead=true;blooms.push(m);return m}
 const hide=live(0xffffff,{vertexColors:true,roughness:.62}),gold=live(0xd49a38,{metalness:.6,roughness:.33}),indigo=live(0x27336f),red=live(0x8e2a23),ivory=live(0xf3ead8,{roughness:.35}),dark=live(0x1a0f0a,{roughness:.12,side:T.DoubleSide}),lash=live(0x4a4358,{roughness:.6}),white=live(0xf1ece6,{roughness:.25,side:T.DoubleSide}),iris=live(0x6a3d18,{roughness:.15,side:T.DoubleSide}),lidM=live(0x8d88a8,{roughness:.6})
 // Which finish each one gets (liveFinish in festival.js).
 for(const [m,k] of [[hide,'hide'],[gold,'gilt'],[indigo,'paint'],[red,'paint'],[ivory,'ivory']])m.userData.skin=k
 // The client asked for it a little bigger: 1.2 times its first size.
 const group=new T.Group(),small=[],dress=[];group.position.set(F0-.10,deck,0);group.scale.setScalar(1.2);scene.add(group)
 const add=(g,m)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;group.add(o);return o},piece=(g,m)=>{g.m=m;small.push(g)}
 const along=rows=>{const n=rows.length-1;return t=>{const q=Math.min(n-1e-6,Math.max(0,t*n)),i=Math.floor(q),f=q-i,at=k=>rows[Math.min(n,Math.max(0,k))];return rows[0].map((_,c)=>{const [a,b,d,e]=[at(i-1)[c],at(i)[c],at(i+1)[c],at(i+2)[c]];return b+.5*f*(d-a+f*(2*a-5*b+4*d-e+f*(3*(b-d)+e-a)))})}}
 const grid=(f,nu,nv)=>{const p=[],uv=[],idx=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){p.push(...f(i/nu,j/nv));uv.push(i/nu,j/nv)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1;idx.push(a,b,c,b,c+1,c)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
  // Close the seam of round shapes.
  const n=g.attributes.normal,q=g.attributes.position;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu;if(Math.hypot(q.getX(a)-q.getX(b),q.getY(a)-q.getY(b),q.getZ(a)-q.getZ(b))<1e-4){const v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,...v.toArray());n.setXYZ(b,...v.toArray())}}
  return g}
 // A tube along [f,y,z,radius], with rounded ends.
 const limb=(rows,m,n=60,seg=16)=>{const c=along(rows),P=t=>new T.Vector3(...c(t)),frames=[];let up=new T.Vector3(.3,.2,1).normalize()
  for(let j=0;j<=n;j++){const t=j/n,d=P(Math.min(1,t+.01)).sub(P(Math.max(0,t-.01))).normalize();up=up.clone().addScaledVector(d,-up.dot(d)).normalize();frames.push([P(t),up,d.clone().cross(up),c(t)[3]])}
  piece(grid((a,b)=>{const j=Math.round(b*n),[p,u,v,r]=frames[j],k=r*(j===0||j===n?.02:1),q=a*2*pi;return p.clone().addScaledVector(u,k*Math.cos(q)).addScaledVector(v,k*Math.sin(q)).toArray()},seg,n),m)}
 const ball=(f,y,z,a,b,c,m,seg=12)=>{const g=new T.SphereGeometry(1,seg,Math.ceil(seg*.7));g.scale(a,b,c);g.translate(f,y,z);piece(g,m)}
 // The skin: the stored half and its mirror image.
 const data=JSON.parse(files['figurehead.json'])
 const skinOf=data=>{const raw=(k,A)=>new A(unpacked(data[k]).buffer)
  const P=raw('pos',Uint16Array),N=raw('nor',Int8Array),C=raw('col',Uint8Array),I=raw('idx',Uint16Array),n=P.length/3,pos=new Float32Array(6*n),nor=new Float32Array(6*n),col=new Float32Array(6*n),idx=new Uint32Array(2*I.length),c=new T.Color()
  for(let i=0;i<n;i++)for(const s of [0,1]){const o=3*(i+s*n),q=s?-1:1;for(let k=0;k<3;k++)pos[o+k]=(k===2?q:1)*(data.lo[k]+P[3*i+k]/65535*data.span[k]);for(let k=0;k<3;k++)nor[o+k]=N[3*i+k]/127*(k===2?q:1);c.setRGB(C[3*i]/255,C[3*i+1]/255,C[3*i+2]/255,T.SRGBColorSpace);c.toArray(col,o)}
  for(let i=0;i<I.length;i+=3){idx.set([I[i],I[i+1],I[i+2]],i);idx.set([I[i]+n,I[i+2]+n,I[i+1]+n],I.length+i)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(4*n),2));g.setIndex(new T.BufferAttribute(idx,1));return g}
 add(skinOf(data),hide).geometry.userData.part='figurehead'
 for(const s of [-1,1]){
  // Eye: a dark almond with lids, set in the hollow the sculpture leaves for it.
  const [ex,ey,ez,nx,ny,nz]=data.eye,n=new T.Vector3(nx+.12,ny-.05,s*nz).normalize(),a=new T.Vector3(.95,-.10,0);a.addScaledVector(n,-a.dot(n)).normalize();const b=n.clone().cross(a).multiplyScalar(s>0?1:-1);if(b.y<0)b.negate()
  const at=(u,v,w)=>new T.Vector3(ex,ey,s*ez).addScaledVector(a,u).addScaledVector(b,v).addScaledVector(n,w).toArray(),dome=(u,v,r=.115)=>Math.sqrt(Math.max(0,r*r-u*u-v*v))-r+.018
  const edge=(t,k=1)=>{const u=.098*Math.cos(t),v=Math.sin(t)*(Math.sin(t)>0?.052:.038)*k;return [u,v-.014*u/.098]}
  const disc=(R,m,lift,cu=0,cv=0,flat=false)=>piece(grid((x,y)=>{const t=x*2*pi,[u,v]=flat?[cu+R*y*Math.cos(t),cv+R*y*Math.sin(t)]:edge(t).map(q=>q*y);return at(u,v,dome(u,v)+lift)},28,6),m)
  disc(0,white,0);disc(.041,iris,.0025,.010,.004,true);disc(.023,dark,.004,.010,.004,true);disc(.008,white,.006,.022,.018,true)
  for(const [t0,t1,r,lift,m] of [[-.12,pi+.12,.017,.004,hideTone()],[pi-.1,2*pi+.1,.012,.0,hideTone()],[-.05,pi+.05,.006,.016,dark],[pi,2*pi,.0035,.010,lash]])limb(Array.from({length:13},(_,i)=>{const t=t0+(t1-t0)*i/12,[u,v]=edge(t,1.12);return [...at(u*1.04,v,dome(u,v)+lift),r*(.45+.55*Math.sin(pi*i/12))]}),m,36,8)
  // Folds above and below the eye.
  for(const [h,w,r] of [[.092,.135,.010],[-.075,.105,.007]])limb(Array.from({length:9},(_,i)=>{const u=(i/4-1)*w,v=h*Math.sqrt(Math.max(0,1-(u/w/1.15)**2));return [...at(u,v,dome(u*.8,v*.8,.16)-.006),r*Math.sin(pi*(.08+.84*i/8))]}),hideTone(),30,7)
  // Tusk, with a gilt ring where it leaves the skin.
  limb([[.44,1.835,s*.275,.075],[.62,1.80,s*.335,.070],[.80,1.85,s*.39,.058],[.94,1.99,s*.415,.043],[1.02,2.17,s*.405,.026],[1.045,2.31,s*.385,.008]],ivory,50,16)
  for(const [t,r,k] of [[.17,.079,.016],[.60,.049,.011]]){const c=along([[.44,1.835,s*.275],[.62,1.80,s*.335],[.80,1.85,s*.39],[.94,1.99,s*.415],[1.02,2.17,s*.405],[1.045,2.31,s*.385]]),g=new T.TorusGeometry(r,k,8,24),p=c(t),q=c(t+.02);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize()));g.translate(...p);piece(g,gold)}
 }
 function hideTone(){return lidM}
 // Canvas work for the gilding: the same drawing gives colour and relief.
 const art=(W,H,draw)=>{const make=relief=>{const c=document.createElement('canvas');c.width=W;c.height=H;draw(c.getContext('2d'),relief);const t=new T.CanvasTexture(c);t.anisotropy=8;if(!relief)t.colorSpace=T.SRGBColorSpace;return t};return {map:make(false),bumpMap:make(true),bumpScale:3}}
 // Cloth on the forehead: gilt, with a lattice and a beaded edge.
 {
  const rows=data.cloth,at=(i,j,o)=>{const p=rows[i][j];return [p[0]+p[3]*o,p[1]+p[4]*o,p[2]+p[5]*o]},N=rows.length-1,M=rows[0].length-1
  const m=live(0xffffff,{side:T.DoubleSide,metalness:.45,roughness:.4,...art(1024,256,(g,r)=>{g.fillStyle=r?'#777':'#c98f34';g.fillRect(0,0,1024,256);g.lineWidth=5;g.strokeStyle=r?'#fff':'#f0cf7c';for(let x=-256;x<1024;x+=32)for(const s of [1,-1]){g.beginPath();g.moveTo(s>0?x:x+256,0);g.lineTo(s>0?x+256:x,256);g.stroke()}for(let x=0;x<1024;x+=32)for(let y=0;y<=256;y+=32){g.fillStyle=r?'#333':(x+y)%64?'#8e2a23':'#27336f';g.beginPath();g.arc(x+16,y+16,5,0,7);g.fill()}})})
  m.userData.skin='gilt'
  dress.push([grid((a,b)=>at(Math.round(a*N),Math.round(b*M),.012+.012*Math.sin(b*pi)),N,M),m]);add(...dress[0])
  for(let i=0;i<N;i++)for(const k of [0,.5]){const p=at(i,M,.02),q=at(i+1,M,.02);ball(...p.map((v,c)=>v+(q[c]-v)*k),.019,.019,.019,gold,8)}
  const p=at(N/2,M-3,.03);ball(...p,.03,.055,.04,red);for(let i=0;i<10;i++){const a=i*pi/5;ball(p[0]-.01+.02*Math.cos(a),p[1]+.07*Math.cos(a),p[2]+.055*Math.sin(a),.014,.014,.014,gold,7)}
 }
 // Crown: a dark band of leaves, a wide ribbed bowl, rings, a smaller ribbed tier and a lotus bud. It leans back with the head.
 {
  const place=g=>{g.rotateZ(.30);g.translate(-.405,2.115,0);return g},ribbed=(rows,n,depth)=>{const c=along(rows.map(q=>[q[0],q[1],q[2]??0]));return place(grid((a,b)=>{const [r,y,k]=c(b),q=a*2*pi,R=r*(1+depth*k*(Math.pow(Math.abs(Math.sin(q*n/2)),.7)-.6));return [R*Math.cos(q),y,-R*Math.sin(q)]},n*8,rows.length*5))},ring=(r,y,t,m)=>{const g=new T.TorusGeometry(r,t,8,40);g.rotateX(pi/2);g.translate(0,y,0);piece(place(g),m)},beads=(r,y,n,k,m)=>{for(let i=0;i<n;i++){const g=new T.SphereGeometry(k,8,6);g.translate(r*Math.cos(i*2*pi/n),y,r*Math.sin(i*2*pi/n));piece(place(g),m)}}
  piece(ribbed([[.30,-.05],[.315,.02],[.32,.08],[.315,.13]],24,0),indigo);ring(.322,.0,.022,gold);ring(.322,.135,.020,gold);beads(.328,.068,28,.022,gold)
  piece(ribbed([[.315,.13,0],[.36,.18,.7],[.415,.27,1],[.445,.37,1],[.445,.44,.9],[.415,.49,.3],[.36,.51,0]],30,.075),gold)
  ring(.425,.485,.026,gold);beads(.44,.485,36,.017,red);piece(ribbed([[.40,.50],[.33,.54],[.27,.58],[.25,.60]],24,0),red);ring(.27,.585,.022,gold)
  piece(ribbed([[.23,.59,0],[.275,.64,.8],[.285,.70,1],[.26,.75,.8],[.20,.78,0]],22,.08),gold);ring(.215,.785,.02,gold);beads(.225,.785,22,.013,indigo)
  for(const [n,r,y,tilt,l] of [[9,.115,.80,.62,.15],[7,.07,.83,.32,.18]])for(let i=0;i<n;i++){const g=new T.SphereGeometry(1,8,8);g.scale(.022,l/2,.048);g.translate(0,l/2,0);g.rotateZ(-tilt);g.translate(r,y,0);g.rotateY(i*2*pi/n+(n>8?0:.4));piece(place(g),indigo)}
  piece(ribbed([[.05,.80],[.075,.90],[.06,.98],[.02,1.06],[.002,1.10]],16,0),gold)
 }
 for(const g of small)dress.push([g,g.m])
 // Neck and chest: a rounded body that narrows to a point on the hull, below the deck.
 const body=along([[-1.75,.2,.05,.07],[-1.5,.2,.20,.30],[-1.1,.17,.36,.55],[-.6,.12,.49,.74],[-.1,.05,.58,.82],[.3,.0,.585,.76],[.62,-.03,.55,.66],[.85,-.05,.52,.60]]),Y0=-1.75,TOP=.80
 const tOf=y=>{let a=0,b=1;for(let i=0;i<24;i++){const m=(a+b)/2;if(body(m)[0]<y)a=m;else b=m}return a},chest=(q,y,out=0)=>{const [h,f,rf,rz]=body(tOf(y));return [f-(rf+out)*Math.cos(q),h,(rz+out)*Math.sin(q)]}
 {
  const W=4096,H=2048,Y=y=>H*(1-(y-Y0)/(TOP-Y0))
  const draw=(g,r)=>{
   const c=(a,b)=>r?b:a,G=c('#cf9a3a','#d8d8d8'),L=c('#f4d88f','#ffffff'),D=c('#8a5a1c','#9a9a9a')
   g.fillStyle=c('#dad7ea','#555');g.fillRect(0,0,W,H);g.lineCap=g.lineJoin='round'
   const band=(a,b,color)=>{g.fillStyle=color;g.fillRect(0,Y(b),W,Y(a)-Y(b))}
   const leaf=(x,y,a,l,w,color)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=color;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.2,-w,l*.75,-w*.9,l,0);g.bezierCurveTo(l*.75,w*.5,l*.3,w*.6,0,0);g.fill();g.restore()}
   // An acanthus scroll: a tapering stem that winds in, with leaves along its outer side.
   const scroll=(x,y,R,turn,start)=>{const p=t=>{const a=start+turn*t,q=R*(1-.86*t);return [x+q*Math.cos(a),y+q*Math.sin(a),a]};
    for(let i=0;i<13;i++){const t=.02+i*.055,[u,v,a]=p(t),s=Math.sign(turn);leaf(u,v,a+s*.75,R*.80*(1-.7*t),R*.30*(1-.6*t),D);leaf(u,v-3,a+s*.80,R*.70*(1-.7*t),R*.22*(1-.6*t),G)}
    for(const [color,w] of [[D,.26],[G,.20],[L,.06]]){g.strokeStyle=color;for(let i=0;i<70;i++){const a=p(i/70),b=p((i+1)/70);g.lineWidth=R*w*(1-.5*i/70);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}}
    g.fillStyle=G;g.beginPath();g.arc(x,y,R*.17,0,7);g.fill();g.fillStyle=c('#8e2a23','#fff');g.beginPath();g.arc(x,y,R*.08,0,7);g.fill()}
   // Large scrolls branch out from the middle of the chest and grow smaller towards the point.
   const mid=W/2;for(const s of [-1,1])for(const [u,y,R,t,a] of [[330,-.62,205,8.6,2.4],[820,-.60,200,-8.6,.8],[1300,-.62,200,8.6,2.4],[1770,-.60,195,-8.6,.8],[215,-1.12,165,-8.4,-2.2],[640,-1.12,170,8.4,-.8],[1080,-1.12,165,-8.4,-2.2],[1500,-1.12,165,8.4,-.8],[1880,-1.12,150,-8.4,-2.2],[330,-1.50,130,8,2.2],[900,-1.50,140,-8,.8],[1500,-1.50,140,8,2.2]])scroll(mid+s*u,Y(y),R,s*t,s>0?a:pi-a)
   for(const y of [-.42,-.86,-1.32])for(const [a,l] of [[-pi/2,120],[-pi/2-.6,96],[-pi/2+.6,96],[-pi/2-1.2,74],[-pi/2+1.2,74]])leaf(mid,Y(y),a,l,l*.24,G)
   // Collar, from the photograph: gilt leaves, a red band of beads, a scalloped gilt hem, and a band of pink brickwork below it.
   band(-.36,.02,c('#cf8a70','#666'));for(let j=0;j<5;j++)for(let i=0;i<72;i++){g.fillStyle=c((i+j)%2?'#b9644c':'#e2a78f','#aaa');g.fillRect((i+(j%2)*.5)*W/72+4,Y(.0-j*.072)+4,W/72-8,46)}
   band(-.40,-.35,G);band(.0,.05,G);band(.05,.80,c('#a9752a','#888'))
   for(let i=0;i<56;i++){const x=(i+.5)*W/56;g.fillStyle=G;g.beginPath();g.arc(x,Y(.17),W/112-3,0,pi);g.fill();g.fillStyle=L;g.beginPath();g.arc(x,Y(.165),W/200,0,pi);g.fill();g.fillStyle=c('#7a2a20','#333');g.beginPath();g.arc(x,Y(.15),5,0,7);g.fill()}
   band(.18,.25,G);band(.25,.41,c('#7e261f','#555'));band(.41,.47,G)
   for(let i=0;i<64;i++){const x=(i+.5)*W/64;g.fillStyle=G;g.beginPath();g.ellipse(x,Y(.33),20,42,0,0,7);g.fill();g.fillStyle=c(i%2?'#27336f':'#f3ece0','#fff');g.beginPath();g.arc(x,Y(.33),9,0,7);g.fill()}
   for(let i=0;i<96;i++){const x=(i+.5)*W/96;leaf(x,Y(.47),-pi/2,Y(.47)-Y(.72),24,G);leaf(x,Y(.48),-pi/2,Y(.47)-Y(.66),9,L)}band(.735,.80,G)}
  add(grid((a,b)=>chest(a*2*pi,Y0+b*(TOP-Y0),.02),96,72),(m=>{m.userData.skin='gilt';return m})(live(0xffffff,{roughness:.42,metalness:.18,...art(W,H,draw)})))
  add(grid((a,b)=>{const k=1-b*.35;const p=chest(a*2*pi,TOP,.02);return [(p[0]+.05)*k-.05,TOP+.0*b,p[2]*k]},64,1),gold)
  const roll=(y,r)=>piece(grid((a,b)=>chest(a*2*pi,Math.min(TOP,y+r*Math.sin(b*2*pi)),.02+r*Math.cos(b*2*pi)),80,8),gold);for(const [y,r] of [[.775,.028],[.44,.02],[.215,.022],[.025,.024],[-.375,.026]])roll(y,r)
  for(let i=0;i<66;i++)ball(...chest(2*pi*(i+.5)/66,.79,.045),.022,.022,.022,gold,7);for(let i=0;i<44;i++)ball(...chest(2*pi*(i+.5)/44,.33,.03),.026,.026,.026,gold,8)
  ball(...chest(pi,-1.72,.02),.1,.17,.1,gold)
 }
 deckStop(43.05+SHIP,0,1.4,2.2)
 // Small parts go into one mesh for each material.
 for(const m of new Set(small.map(g=>g.m)))add(joined(small.filter(g=>g.m===m)),m)

 // ---- Two standing elephants on the posts of the bridge where it meets the roof, one on either side, at the client's request. They have the head and the crown of the one on the bow and greet those who come across the roof to the ship.
 // f forward, y up from the plinth, z to the side, in metres.
 {
  const body=JSON.parse(files['elephant.json']),k=body.scale,fit=g=>{g.scale(k,k,k);g.translate(body.at[0],body.at[1],0);return g},parts=[],put=(g,m)=>{g.m=m;parts.push(g)},own=[[fit(skinOf(body)),hide]],pt=(p,o)=>[(p[0]+p[3]*o)*k+body.at[0],(p[1]+p[4]*o)*k+body.at[1],(p[2]+p[5]*o)*k],dot=(p,r,m)=>{const g=new T.SphereGeometry(r,8,6);g.translate(...p);put(g,m)}
  for(const [g,m] of dress){const c=fit(g.clone());m.map?own.push([c,m]):put(c,m)}
  // Cloth on the back: red with a gilt border, a lotus on each flank and a row of bells along its lower edges.
  const S=body.saddle,n=S.length-1,q=S[0].length-1,clothM=live(0xffffff,{side:T.DoubleSide,roughness:.55,metalness:.08,...art(1024,2048,(g,r)=>{
   const c=(a,b)=>r?b:a,G=c('#d9a441','#fff');g.fillStyle=c('#8c1f22','#666');g.fillRect(0,0,1024,2048);g.fillStyle=c('#27336f','#777');g.fillRect(0,0,1024,130);g.fillRect(0,1918,1024,130);g.fillRect(0,0,120,2048);g.fillRect(904,0,120,2048)
   g.fillStyle=G;for(const [x,y,w,h] of [[0,0,1024,18],[0,2030,1024,18],[0,0,18,2048],[1006,0,18,2048],[110,118,804,16],[110,1914,804,16],[110,118,16,1812],[898,118,16,1812]])g.fillRect(x,y,w,h)
   const lotus=(x,y,R,n)=>{for(let i=0;i<n;i++){g.save();g.translate(x,y);g.rotate(i*2*pi/n);g.fillStyle=G;g.beginPath();g.moveTo(0,-R*.25);g.quadraticCurveTo(R*.34,-R*.65,0,-R);g.quadraticCurveTo(-R*.34,-R*.65,0,-R*.25);g.fill();g.restore()}g.fillStyle=c('#f3ece0','#ccc');g.beginPath();g.arc(x,y,R*.2,0,7);g.fill()}
   for(const y of [470,1578]){lotus(512,y,210,12);g.strokeStyle=G;g.lineWidth=12;g.beginPath();g.arc(512,y,250,0,7);g.stroke();for(const u of [-1,1])for(const v of [-1,1])lotus(512+u*300,y+v*250,60,8)}
   lotus(512,1024,120,8);for(let i=0;i<16;i++){for(const x of [64,960])lotus(x,64+i*128,40,6)}for(let i=1;i<8;i++)for(const y of [64,1984])lotus(i*128,y,40,6)})})
  clothM.userData.skin='cloth'
  own.push([grid((a,b)=>pt(S[Math.round(a*n)][Math.round(b*q)],.03+.02*Math.sin(a*pi)),n,q),clothM])
  for(const j of [0,q])for(let i=0;i<=n;i++){const p=pt(S[i][j],.05);dot(p,.011,gold);if(i%2){const g=new T.SphereGeometry(1,8,6);g.scale(.017,.026,.017);g.translate(p[0],p[1]-.035,p[2]);put(g,gold);dot([p[0],p[1]-.066,p[2]],.009,red)}}
  for(const i of [0,n])for(let j=0;j<q;j++)for(const h of [0,.5]){const a=pt(S[i][j],.045),b=pt(S[i][j+1],.045);dot(a.map((v,c)=>v+(b[c]-v)*h),.010,gold)}
  // Anklets: two gilt rings with a row of beads between them.
  for(const s of [-1,1])for(const [f,r] of [[.364,.130],[-.588,.130]]){for(const y of [.17,.235]){const g=new T.TorusGeometry(r,.011,8,28);g.rotateX(pi/2);g.translate(f,y,s*.219);put(g,gold)}for(let i=0;i<20;i++){const a=i*pi/10;dot([f+(r+.004)*Math.cos(a),.2025,s*.219+(r+.004)*Math.sin(a)],.014,i%2?red:gold)}}
  for(const m of new Set(parts.map(g=>g.m)))own.push([joined(parts.filter(g=>g.m===m)),m])
  // Two more welcome the people at the front steps of the main mandir, one on either side, at the client's request. They look towards the bow, where people come up onto the deck.
  // Each stands beside the low side wall of the steps, on a plinth of the mandir's white marble. The client then asked for them to be 3 ft taller, 10 ft in all (BIG 1.57 on a plinth of 2.7 x 1.46 x .5 m; it was 1.1), and later for the elephants and their plinths to be a little smaller again: about one eighth, 8 ft 9 in high.
  {
   const X=33.65+SHIP,Z=4.1,L=2.36,W=1.28,H=.44,BIG=1.37
   for(const s of [-1,1]){
    const e=new T.Group();e.position.set(X-.02+.112*BIG,deck+H,s*Z);e.scale.setScalar(BIG);scene.add(e);for(const [g,m] of own){const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;o.userData.welcome=true;e.add(o)}
    lift=deck;for(const [y,h,g] of [[.05,.1,.16],[.125,.05,.08],[.26,.26,0],[.405,.05,.06],[.465,.07,.14]])box(X,y*H/.5,s*Z,L+g,h*H/.5,W+g,mar)
    for(const q of [-1,1]){box(X,.265*H/.5,s*Z+q*W/2,L-.16,.176,.03,vineM);for(const v of [-.39,-.13,.13,.39])box(X+q*L/2,.265*H/.5,s*Z+v,.03,.176,.176,rosetteM)}lift=0
    deckStop(X+.08,s*Z,L+.32,W+.16)
   }
  }
  onShip(false,lanterns)
  // Two small ones stand on top of the main gate, one in the pavilion on each pier, at the client's request, and look out to the road. The client then had them moved forward, so that half of each stands out in front of the pavilion's posts; the feet stay on the pier. FLOOR_Y is the top of the pier (gate.js). They became smaller with the piers, when the client had the gate made narrower.
  {
   const FLOOR_Y=7.84,TINY=.62
   for(const s of [-1,1]){const e=new T.Group();e.position.set(ROAD_GATE+s*GATE_PIER.top,FLOOR_Y,18.472);e.rotation.y=-pi/2;e.scale.setScalar(TINY);scene.add(e);for(const [g,m] of own){const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;o.userData.onGate=true;e.add(o)}}
  }
  // The client wanted them up on the posts of the bridge, so each stands on a carved pier as high as the rail, in the place of the lamp there, at SMALL of the sculpted size.
  const X=-3.80,Z=1.69,TOP=1.27,SMALL=.62,L=1.12,W=.56
  for(const s of [-1,1]){
   const e=new T.Group();e.position.set(X+.13,TERRACE+TOP,s*Z);e.rotation.y=pi;e.scale.setScalar(SMALL);scene.add(e);for(const [g,m] of own){const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;e.add(o)}own[0][0].userData.part='standing elephant'
   // The pier: a base, a body with carved panels, and a cap like those of the rail.
   lift=TERRACE;for(const [y,h,g,m] of [[.07,.14,.12,trim],[.165,.05,.06,pinkS],[.62,.86,0,trim],[1.075,.05,.06,pinkS],[1.13,.06,.02,trim],[1.18,.04,.10,pinkS],[1.235,.07,.14,trim]])box(X,y,s*Z,L+g,h,W+g,m)
   for(const q of [-1,1]){box(X,.62,s*Z+q*W/2,.92,.66,.03,velaP);box(X+q*L/2,.62,s*Z,.03,.66,.38,janghaP)}lift=0
   roofStop(X,s*Z,L+.16,W+.14)
  }
 }
}
