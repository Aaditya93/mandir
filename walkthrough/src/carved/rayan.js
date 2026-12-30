// ---- The Rayan tree on the roof, left of the left lift and staircase, after the client's photographs: a gnarled old trunk with heavy limbs,
// a dense crown of blunt glossy leaves with yellow fruit, a round kerb, a bed strewn with red petals and a brass railing to walk round.
const RAYAN={x:-20.55,z:-14.45,r:1.95}
// The tree was first drawn 7.91 m high. The client asked for 3 ft more, then 5 ft more (2.438 m in all). GROW is the height; WIDE, the spread, grows less, so the crown stays clear of the shrine and the lift room. The kerb keeps its size.
const GROW=1+2.438/7.607,WIDE=1.22
{
 const {x:X,z:Z,r:R}=RAYAN;lift=TERRACE
 let seed=7351;const chance=()=>(seed=seed*16807%2147483647)/2147483647,{noise}=boulders,mixv=(a,b,t)=>a+(b-a)*t
 const own=(c,o={})=>{const m=new T.MeshStandardMaterial({color:c,roughness:.8,...o});blooms.push(m);return m}
 // Kerb: pink sandstone with a lotus in a square on every stone, after the client's picture.
 const kerbP=surface(0xf2c6b6);reliefs.push([kerbP,'padma',{aspect:1,tile:.4}])
 // The earth lies just below the cap.
 const N=32;for(let i=0;i<N;i++){const a=(i+.5)*2*pi/N,l=2*R*Math.tan(pi/N)+.012;box(X+R*Math.cos(a),.2,Z-R*Math.sin(a),.2,.4,l,kerbP,a);box(X+R*Math.cos(a),.425,Z-R*Math.sin(a),.34,.05,l+.03,pinkS,a);box(X+(R+.06)*Math.cos(a),.04,Z-(R+.06)*Math.sin(a),.2,.08,l+.03,pinkS,a)}
 const earth=own(0x4a3324,{roughness:1}),disc=new T.CylinderGeometry(R-.08,R-.08,.3,48);instance(disc,earth,X,.23,Z)
 const petalsR=[0xb3122c,0xd02a44,0x8e0f22].map(c=>own(c,{side:T.DoubleSide}))
 for(let i=0;i<900;i++){const a=chance()*6.283,r=.45+(R-.62)*Math.sqrt(chance()),keep=noise(3*r*Math.cos(a)+9,0,3*r*Math.sin(a));if(keep<-.25+.3*chance())continue;const s=.022+.02*chance();instance(bud,petalsR[i%3],X+r*Math.cos(a),.387,Z+r*Math.sin(a),s,s*.6,s,chance()*6)}
 // The railing on the kerb, after the client's picture: gilded vines with broad leaves climb between eight posts, under two rails.
 const gilt=own(0xe8b84e,{metalness:.42,roughness:.36,side:T.DoubleSide})
 {
  const parts=[],P=2*pi/8,bend=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)/R,q=R+p.getZ(i);p.setXYZ(i,q*Math.cos(a),p.getY(i),-q*Math.sin(a))}g.computeVertexNormals();parts.push(g)}
  // A stem through points [along, up] and a leaf at a place, turned by t, l long; leaves lean out of the plane by turns.
  const stem=(pts,r)=>{const c=new T.CatmullRomCurve3(pts.map(([u,y],i)=>new T.Vector3(u,y,.018*(i%2?1:-1))));bend(new T.TubeGeometry(c,pts.length*6,r,5));return c}
  let n=0;const leaf=(u,y,t,l)=>{const o=n++%2?.02:-.02,v=[],N=7,w=k=>l*.36*Math.sin(pi*Math.pow(k,.8))*(1-.25*k);const at=(k,s)=>{const a=k*l,b=s*w(k);return [u+a*Math.cos(t)-b*Math.sin(t),y+a*Math.sin(t)+b*Math.cos(t),o+Math.abs(s)*.022*Math.sin(pi*k)+(n%3-1)*.02*k]}
   for(let i=0;i<N;i++)for(const s of [-1,1]){const A=at(i/N,0),B=at((i+1)/N,0),C=at(i/N,s),D=at((i+1)/N,s);v.push(...A,...B,...D,...A,...D,...C)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));bend(g)}
  const L=P*R;for(let i=0;i<4;i++){
   const u=(i+.5)*L/4-L/2,s=i%2?-1:1,pts=[[u-s*.10,.47],[u+s*.02,.62],[u+s*.13,.76],[u+s*.03,.90],[u-s*.10,1.03]];stem(pts,.010)
   stem([[u+s*.02,.62],[u-s*.10,.70],[u-s*.17,.82]],.007);stem([[u+s*.03,.90],[u+s*.13,.97],[u+s*.17,1.04]],.007)
   for(const [a,y,t,l] of [[-.10,.52,2.5,.13],[.05,.60,-.1,.14],[-.17,.82,1.9,.16],[-.09,.70,-2.6,.12],[.13,.76,.5,.15],[.10,.83,2.3,.13],[.0,.92,3.4,.14],[.15,.98,-.6,.12],[-.10,1.02,2.7,.13],[-.04,.99,.9,.10]])leaf(u+s*a,y,s>0?t:pi-t,l*1.3)
  }
  const vine=joined(parts);vine.userData.part='leaf railing';for(let i=0;i<8;i++){const a=(i+.5)*P;instance(vine,gilt,X,0,Z,1,1,1,a);const b=i*P;instance(cube,brass,X+R*Math.cos(b),.88,Z-R*Math.sin(b),.045,.86,.045,b);instance(smooth,brass,X+R*Math.cos(b),1.33,Z-R*Math.sin(b),.045,.045,.045)}
  for(const [y,t] of [[.47,.018],[1.09,.016],[1.2,.030]])instance(new T.TorusGeometry(R,t,8,72).rotateX(pi/2),brass,X,y,Z)
  // Low green plants in the bed, behind the railing.
  for(let i=0;i<150;i++){const a=i*2.4,r=1.05+.68*Math.sqrt(((i*7)%150)/150);instance(tuft,lawnGreen,X+r*Math.cos(a),.36,Z+r*Math.sin(a),.17,.16+.10*((i*3)%5)/5,.17,a*3)}
 }
 // ---- Wood. A limb is a rough tube along a curve, grooved lengthwise, with swellings. Colour runs from dark grooves to pale lichen, with a few ochre patches.
 const bark2=own(0x9c8f82,{vertexColors:true,roughness:.95,envMapIntensity:2.4})
 const curveOf=pts=>new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),false,'centripetal')
 function limb(pts,r0,r1,{flare=0,rough=1,cap=false}={}){
  const c=curveOf(pts),L=c.getLength(),big=r0>.09,nu=big?30:7,nv=Math.max(4,Math.ceil(L/(big?.055:.22))),F=c.computeFrenetFrames(nv,false),pos=[],col=[],idx=[]
  for(let j=0;j<=nv;j++){
   const t=j/nv,p=c.getPointAt(t),n=F.normals[j],b=F.binormals[j],k=mixv(r0,r1,t**.85)*(1+flare*Math.exp(-t*L/.30))
   for(let i=0;i<=nu;i++){
    const a=i%nu/nu*6.283,ca=Math.cos(a),sa=Math.sin(a),dx=n.x*ca+b.x*sa,dy=n.y*ca+b.y*sa,dz=n.z*ca+b.z*sa,s=t*L
    const swell=big?.20*noise(dx*1.1+s*.9+r0*50,dy*1.1,dz*1.1+s*.6)+.12*flare*Math.exp(-s/.3)*Math.cos(a*5+1):0,groove=noise(ca*5+3,sa*5+r0*31,s*2.2),fine=noise(ca*13,sa*13+7,s*9)
    const r=k*(1+rough*(swell+(big?.07*groove+.035*fine:0)));pos.push(p.x+dx*r,p.y+dy*r,p.z+dz*r)
    const g=Math.min(1,Math.max(0,.45+.55*groove+.45*fine)),l=Math.max(0,noise(dx*2+s*1.3,dy*2+4,dz*2)-.22)*.8,o=Math.max(0,noise(dx*1.7+s*.8+20,dy*1.7,dz*1.7)-.38)*1.6*(big?1:0)
    let q=[mixv(.15,.46,g),mixv(.105,.345,g),mixv(.072,.235,g)];q=q.map((v,h)=>mixv(v,[.52,.45,.34][h],Math.min(.38,l)));q=q.map((v,h)=>mixv(v,[.66,.40,.09][h],Math.min(.6,o)));col.push(...q)
   }
  }
  const w=nu+1;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*w+i;idx.push(a,a+1,a+w,a+1,a+w+1,a+w)}
  if(cap){const m=pos.length/3,p=c.getPointAt(1);pos.push(p.x,p.y,p.z);col.push(.30,.22,.14);for(let i=0;i<nu;i++)idx.push(nv*w+i,nv*w+i+1,m)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setIndex(idx)
  // Outward faces, whichever way the frame turns.
  {const A=new T.Vector3(...pos.slice(0,3)),B=new T.Vector3(...pos.slice(3,6)),C=new T.Vector3(...pos.slice(w*3,w*3+3)),o=c.getPointAt(0);if(B.sub(A).cross(C.sub(A)).dot(A.clone().sub(o))<0)for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]];g.setIndex(idx)}
  g.computeVertexNormals();woods.push(g);return c
 }
 const woods=[]
 // The trunk leans and forks low; one old limb bends down to the side and out again, and a sawn stub is left on it.
 const trunk=limb([[0,.3,0],[.03,.7,.02],[.10,1.15,.05],[.06,1.6,.02]],.40,.36,{flare:.75})
 const limbs=[
  limb([[.06,1.35,.02],[-.18,2.0,-.10],[-.42,2.9,-.25],[-.70,3.9,-.30],[-.78,4.9,-.42]],.30,.10),
  limb([[.08,1.35,.02],[.22,2.1,.16],[.30,3.1,.34],[.55,4.2,.40],[.62,5.4,.30]],.27,.08),
  limb([[.08,1.3,0],[.55,1.85,-.22],[1.15,2.5,-.62],[1.75,3.2,-1.0],[2.1,4.0,-1.25]],.24,.08),
  limb([[-.05,.95,.10],[-.52,1.18,.42],[-.95,1.42,.62],[-1.38,1.95,.95],[-1.75,2.75,1.30],[-2.0,3.6,1.55]],.25,.08),
  limb([[.05,1.5,-.05],[-.05,2.2,-.55],[-.35,3.0,-1.15],[-.70,3.9,-1.65]],.19,.07)]
 limb([[-.50,1.15,.40],[-.55,1.42,.60],[-.58,1.56,.70]],.15,.135,{cap:true,rough:.5});limb([[.10,1.0,.10],[.30,1.22,.38],[.36,1.34,.47]],.13,.115,{cap:true,rough:.5})
 // ---- Crown: rounded heaps of leaves, each fed by a branch from the nearest limb.
 const heaps=[[-.9,5.9,-.5,1.35],[.7,6.4,.3,1.35],[-.1,6.9,-.2,1.1],[2.25,4.7,-1.3,1.25],[2.5,3.8,-.1,1.0],[1.6,5.4,.9,1.15],[-2.2,4.4,1.7,1.25],[-1.2,5.0,1.5,1.2],[-2.6,3.5,.6,1.0],[-.8,4.7,-2.0,1.25],[.7,5.0,-1.7,1.2],[-2.3,4.9,-.8,1.2],[.4,4.3,1.9,1.15],[1.6,3.7,1.7,.95],[-1.0,3.6,2.3,.9],[1.3,3.5,-2.1,.9],[-1.9,3.6,-1.7,.95],[.2,5.7,1.3,1.1],[-.4,5.8,-1.4,1.1],[1.6,5.8,-.5,1.1]]
 for(const [hx,hy,hz,hr] of heaps){
  let best=null,d=1e9;const h=new T.Vector3(hx,hy-.35*hr,hz);for(const c of limbs)for(let i=9;i<=20;i++){const p=c.getPointAt(i/20),q=p.distanceTo(h)+Math.max(0,p.y-h.y)*2;if(q<d){d=q;best=p}}
  const m=best.clone().lerp(h,.5);m.y-=.12;m.x+=.2*(chance()-.5);limb([best.toArray(),m.toArray(),h.toArray()],.06,.028)
  for(let i=0;i<6;i++){const a=i*1.05+chance(),e=.2+.9*chance();limb([h.toArray(),[hx+.5*hr*Math.cos(a)*Math.cos(e),hy+.35*hr*Math.sin(e)-.1,hz+.5*hr*Math.sin(a)*Math.cos(e)],[hx+.88*hr*Math.cos(a)*Math.cos(e),hy+.78*hr*Math.sin(e),hz+.88*hr*Math.sin(a)*Math.cos(e)]],.022,.007)}
 }
 {
  let n=0;for(const g of woods)n+=g.attributes.position.count;const P=new Float32Array(n*3),Q=new Float32Array(n*3),C=new Float32Array(n*3),U=new Float32Array(n*2),I=[];let o=0
  for(const g of woods){P.set(g.attributes.position.array,o*3);Q.set(g.attributes.normal.array,o*3);C.set(g.attributes.color.array,o*3);for(const i of g.index.array)I.push(i+o);o+=g.attributes.position.count}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Q,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(I)
  const w=new T.Mesh(g,bark2);w.position.set(X,TERRACE+.3*(1-GROW),Z);w.scale.set(WIDE,GROW,WIDE);w.castShadow=w.receiveShadow=true;scene.add(w)
 }
 // Leaves grow in whorls at the ends of the twigs: blunt, broadest near the tip, folded a little along the middle.
 const whorl=(()=>{const v=[],n=[];for(let i=0;i<9;i++){
  const a=i*2.4,t=.35+.8*(i/9),l=1-.25*(i%3)/3,co=Math.cos(a),si=Math.sin(a),at=(r,w,h)=>{const q=r*l,y=q*Math.cos(t)-.22*q*q+h,x=q*Math.sin(t);return [x*co-w*si,y,x*si+w*co]}
  const A=at(.08,0,0),B=at(.62,.165,.05),Bm=at(.62,0,0),B2=at(.62,-.165,.05),Cc=at(.9,.12,.03),C2=at(.9,-.12,.03),E=at(1,0,0)
  for(const q of [[A,B,Bm],[A,Bm,B2],[Bm,B,Cc],[Bm,Cc,E],[Bm,E,C2],[Bm,C2,B2]]){const U=new T.Vector3(...q[1]).sub(new T.Vector3(...q[0])),V=new T.Vector3(...q[2]).sub(new T.Vector3(...q[0])),m=U.cross(V).normalize();if(m.y<0)m.negate();for(const p of q){v.push(...p);n.push(m.x*.6,m.y*.6+.4,m.z*.6)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.normalizeNormals();g.isPlant=true;return g})()
 const greens=[0x5f8a45,0x739c55,0x4c7539,0x93b268].map(c=>own(c,{side:T.DoubleSide,roughness:.42})),dark=leafCards[0].clone();dark.color.setRGB(.46,.60,.27);leafCards.push(dark)
 const fruit=[0xf2b21c,0xf0a010,0x7d9a3c].map(c=>own(c,{roughness:.35}))
 // Leaves and fruit grow with the wood, from the earth up.
 const leaf=(g,m,x,y,z,w,h,d,...k)=>instance(g,m,X+(x-X)*WIDE,.3+(y-.3)*GROW,Z+(z-Z)*WIDE,w*WIDE,h*WIDE,d*WIDE,...k)
 for(const [hx,hy,hz,hr] of heaps){
  // Cards fill the shade inside; whorls make the surface.
  for(let i=0;i<26;i++){const y=1-1.7*(i+.5)/26,r=Math.sqrt(1-y*y),a=i*2.4;leaf(spray,dark,X+hx+.3*hr*r*Math.cos(a),hy+.3*hr*y,Z+hz+.3*hr*r*Math.sin(a),hr*.62,hr*.62,hr*.62,Math.atan2(-r*Math.sin(a),r*Math.cos(a)),-Math.acos(y))}
  const n=Math.round(230*hr*hr);for(let i=0;i<n;i++){
   const y=1-1.82*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.39996+.4*chance(),k=hr*(.80+.24*chance())*(1+.13*noise(3*r*Math.cos(a)+hx,3*y+hy,3*r*Math.sin(a))),px=hx+k*r*Math.cos(a),py=hy+k*y*.9,pz=hz+k*r*Math.sin(a),s=.165+.07*chance()
   leaf(whorl,greens[py>hy+.3*hr&&chance()<.4?3:Math.floor(chance()*3)],X+px,py,Z+pz,s,s,s,Math.atan2(-r*Math.sin(a),r*Math.cos(a)),-Math.acos(y)*.8+(chance()-.5)*.5)
   if(i%6===0)for(let j=0;j<3;j++)leaf(petal,fruit[Math.floor(chance()*3)],X+px+.07*(chance()-.5),py-.04-.05*chance(),Z+pz+.07*(chance()-.5),.021,.030,.021)
  }
 }
 roofStop(X,Z,2*R+.1,2*R*.72);roofStop(X,Z,2*R*.72,2*R+.1)
 lift=0
}
