// ---- Main murti, made from the client's picture (murti.py): two carved layers with the picture's own colours, set over a marble altar.
// Picture pixels to metres: 242 px to the metre, px 337 on the axis, py 885 on the floor. Depth grows towards the hall from FACE.
{
 // The client had the altar wall drawn again as one design: one altar from wall to wall, the main murti between two pillars under a stepped crest, and a small shrine with pillars, a cusped arch and a flat eave
 // for each side murti, clear of the middle. All sizes hang on the lines below. WALL is the face of the wall behind all three. BIG and SMALL are the sizes of the murtis against the first one of 2.77 m:
 // the client allowed a slightly smaller middle one for this (it was 1.2). The murtis sit back in the wall, the main one in a recess, so that little of their plain sides shows and the fronts of the thrones are level.
 // LOW is the top of the altar, ALTAR the seat of the main murti and HIGH that of the side ones, SLAB and SIDE the heights of the gadis under them, OPEN half the width of the recess.
 const SLAB=.34,SIDE=.3,S=242,WALL=9.2+TRIO.fore,BIG=1.1,SMALL=.52,SET=WALL-.1,FACE=SET+.967*(SMALL-BIG),BACK=FACE-.16*BIG,ALTAR=FLOOR+.56,LOW=ALTAR-SLAB,HIGH=FLOOR+.85,OPEN=1.2,X0=6,Y0=10,X1=656,Y1=680,bytes=Uint8Array.from(atob(files['murti-depth.bin']),c=>c.charCodeAt(0))
 // The figure is sampled every 2 px, the surround more coarsely. Row 676 is its foot.
 const at=(px,py,d)=>[FACE+d/S*BIG,ALTAR+(676-py)/S*BIG,(337-px)/S*BIG]
 const picture=(name,type,color)=>{const t=loader.load('data:image/'+type+';base64,'+files[name]);if(color)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
 const layer=(from,lift,o,GX,GY,figure)=>{
  const nx=Math.ceil((X1+1-X0)/GX-1e-6),ny=Math.ceil((Y1+1-Y0)/GY-1e-6)
  const pos=[],uv=[],idx=[]
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const px=X0+i*GX,py=Y0+j*GY;pos.push(...at(px,py,bytes[from+j*nx+i]-lift));uv.push((px-X0)/(X1-X0),1-(py-Y0)/(Y1-Y0))}
  for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,q=[a,a+1,a+nx,a+nx+1];if(q.some(k=>!bytes[from+k])&&!lift)continue;idx.push(q[0],q[2],q[1],q[1],q[2],q[3])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
  // The picture already holds its own light.
  show(g,o,figure)
 },show=(g,o,figure)=>{const m=new T.Mesh(g,polished(new T.MeshBasicMaterial({toneMapped:false,fog:false,...o}),slimX(FACE)+2.2,deck+3.4,0));m.position.set(slimX(FACE)-FACE,deck,0);m.castShadow=false;scene.add(m);if(figure)figures.push(m)},figures=[]
 layer(326*336,60,{map:picture('murti-back.jpg','jpeg',true)},3.25,3.35)
 const front=picture('murti-front.jpg','jpeg',true)
 layer(0,0,{map:front,alphaMap:picture('murti-outline.png','png'),alphaTest:.5,alphaToCoverage:true},2,2,true)
 // The bhandar, the donation chest from the client's picture (tools/bhandar.py), on the middle line of the hall just outside the circle in the floor, facing the people who come in. It carries its picture's own light, so the bake leaves it out.
 {
  const chest='bhandar.bin',raw=Uint8Array.from(atob(files[chest]),c=>c.charCodeAt(0)).buffer,[n,t]=new Uint32Array(raw,0,2),p=new Uint16Array(raw,8,3*n),w=new Uint16Array(raw,8+6*n,2*n),c=new Uint8Array(raw,8+10*n,n),g=new T.BufferGeometry(),pos=new Float32Array(3*n),uv=new Float32Array(2*n),col=new Float32Array(3*n)
  for(let i=0;i<n;i++){for(let k=0;k<3;k++){pos[3*i+k]=(p[3*i+k]-32768)/3e4;col[3*i+k]=c[i]/200}uv[2*i]=w[2*i]/65535;uv[2*i+1]=1-w[2*i+1]/65535}
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(new T.BufferAttribute(new Uint16Array(raw,8+11*n+(4-n%4)%4,3*t),1));g.computeVertexNormals()
  const X=BHANDAR_X,o=new T.Mesh(g,new T.MeshBasicMaterial({map:picture('bhandar.jpg','jpeg',true),vertexColors:true,side:T.DoubleSide,toneMapped:false,fog:false}))
  o.position.set(X,deck+FLOOR,0);o.rotation.y=pi/2;o.castShadow=false;o.userData.bhandar=true;scene.add(o)
  // The place for the money, at the client's request: a lid of chased silver with a raised plate of the same silver in the middle, and in it a slit of 20 x 1.6 cm for notes and coins.
  const lidM=new T.MeshBasicMaterial({toneMapped:false,fog:false,map:texture(1536,512,c=>{
   const W=1536,H=512,f=c.createLinearGradient(0,0,W,H);for(const [k,v] of [[0,'#aeb0aa'],[.3,'#d6d7d0'],[.5,'#b9bbb4'],[.72,'#dcdcd5'],[1,'#a5a7a1']])f.addColorStop(k,v);c.fillStyle=f;c.fillRect(0,0,W,H)
   // Every line of the chasing is a dark cut with a bright edge beside it.
   const cut=(draw,w,gilt)=>{for(const [d,col] of [[2.5,'rgba(255,255,250,.75)'],[0,gilt?'#a8781f':'rgba(74,76,72,.8)']]){c.save();c.translate(d,d);c.lineWidth=w;c.strokeStyle=col;c.beginPath();draw();c.stroke();c.restore()}}
   cut(()=>c.rect(22,22,W-44,H-44),9,true);cut(()=>c.rect(74,74,W-148,H-148),4)
   for(let i=0;i<46;i++)for(const y of [48,H-48])cut(()=>c.arc(58+i*31.55,y,9,0,7),3,i%2);for(let i=1;i<13;i++)for(const x of [48,W-48])cut(()=>c.arc(x,48+i*32,9,0,7),3,i%2)
   // A lotus on either side, and vines from it to the corners.
   for(const s of [-1,1]){const x=W/2+s*490,y=H/2;for(const [n,r,w] of [[16,128,20],[8,84,22]])for(let i=0;i<n;i++){const a=i*2*pi/n,X=Math.cos(a),Y=Math.sin(a);cut(()=>{c.moveTo(x+X*26,y+Y*26);c.quadraticCurveTo(x+X*r*.6-Y*w,y+Y*r*.6+X*w,x+X*r,y+Y*r);c.quadraticCurveTo(x+X*r*.6+Y*w,y+Y*r*.6-X*w,x+X*26,y+Y*26)},3.5,n===8)}cut(()=>c.arc(x,y,22,0,7),5,true)}
  })}),HIGH=.5523,TONES=[0x9a9c97,0x7c7e7a,0xd9dad4,0x4c4e4b,0x7f817d,0x6c6e6a].map(v=>new T.Color(v)),plateM=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false}),darkM=new T.MeshBasicMaterial({color:0x0b0806,toneMapped:false,fog:false})
  // The plate carries its light in the colour of each face, as the chest does.
  const part=(m,x,y,z,w,h,d,g=new T.BoxGeometry(w,h,d))=>{const n=g.attributes.position.count,c=new Float32Array(3*n);for(let i=0;i<n;i++)TONES[n===24?i>>2:g.attributes.normal.getY(i)>.3?2:4].toArray(c,3*i);g.setAttribute('color',new T.BufferAttribute(c,3));const q=new T.Mesh(g,m);q.position.set(x,HIGH+y,z);q.castShadow=false;o.add(q);return q}
  part(lidM,0,.003,0,0,0,0,new T.PlaneGeometry(1.094,.366).rotateX(-pi/2))
  part(plateM,0,.007,0,.40,.010,.17);part(darkM,0,.0125,0,.20,.002,.016).userData.moneySlot=true
  // The raised lip round the slit. It hides the edge of the dark, so the slit reads as an opening.
  for(const s of [-1,1]){part(plateM,0,.0165,s*.0175,.236,.011,.019);part(plateM,s*.109,.0165,0,.018,.011,.016);for(const z of [-1,1])part(plateM,s*.176,.013,z*.062,0,0,0,new T.SphereGeometry(.0085,12,8))}
  // Its soft shade on the floor is part of the floor's light (BHANDAR in carve.mjs).
  temple.solid.push([(34-X-.36)/.59,9.144-.74/.59,(34-X+.36)/.59,9.144+.74/.59])
 }
 // Solid sides behind the outline. The throne runs back as the picture has it at its edge, like a moulding. The body and the hair take one plain spot of the picture's marble and hair instead,
 // because its edge drawn out backwards looked like smeared wood. They are shaded by the way they face, darker towards the wall.
 for(const [r,ring] of JSON.parse(files['murti-sides.json']).entries()){
  const pos=[],uv=[],col=[],idx=[],n=ring.length,deep=[[1,1],[.8,.93],[.5,.8],[0,.55]]
  for(let i=0;i<n;i++){
   const ends=[ring[i],ring[(i+1)%n]],[p,q]=ends,mid=(p[1]+q[1])/2,spot=mid<218?[336,191]:mid<556?[303,406]:null,up=(q[0]-p[0])/(Math.hypot(q[0]-p[0],q[1]-p[1])||1),k0=pos.length/3
   for(const [x,y,u,v,d] of ends)for(const [t,k] of deep){
    const [U,V]=spot??[u,v];pos.push(...at(x,y,t===1?d:-12+(Math.max(d,20)+12)*t));uv.push((U-X0)/(X1-X0),1-(V-Y0)/(Y1-Y0));const c=(r?.45:1)*k*(spot?.9-.1*up:1);col.push(c,c*.985,c*.95)}
   for(let j=0;j<3;j++){const a=k0+j,b=k0+4+j;idx.push(a,b,a+1,b,b+1,a+1)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();show(g,{map:front,vertexColors:true,side:T.DoubleSide},true)
 }
 // In the frame of the wall: v out of it, y up, z along it.
 const at3=(v0,v1,y0,y1,z0,z1,m=mar)=>blockM(WALL+v0,WALL+v1,y0,y1,z0,z1,m),both=f=>{for(const s of [-1,1])f(s)},TOPP=ALTAR+646/S*BIG,CEIL=4.98
 const diya=(z,k)=>{const x=WALL+.76;instance(bowl,brass,x,LOW+.13*k,z,k,k,k);instance(smooth,flame,x,LOW+.47*k,z,.014,.036,.014)}
 // The wall, with the recess of the main murti.
 blockM(9.2,BACK,FLOOR,CEIL,-TRIO.room,TRIO.room);blockM(BACK,WALL,TOPP,CEIL,-OPEN,OPEN);blockM(BACK,WALL,FLOOR,ALTAR,-OPEN,OPEN);both(s=>blockM(BACK,WALL,FLOOR,CEIL,s>0?OPEN:-TRIO.room,s>0?TRIO.room:-OPEN))
 // One altar from wall to wall: a step, a plain body and a top that stands out over it.
 at3(0,1.04,FLOOR,FLOOR+.07,-TRIO.room,TRIO.room);at3(0,.9,FLOOR+.07,LOW-.05,-TRIO.room,TRIO.room,platM);at3(0,.96,LOW-.05,LOW,-TRIO.room,TRIO.room,platM)
 // The main shrine: a gadi, a gilt line round the recess, a pillar on either side and a cornice with a crest of gables that steps down to both sides.
 murtiSlab(-1.19,1.19,LOW,SLAB,WALL,WALL+.5,true,true)
 both(s=>{
  const z=s*1.5,x=WALL+.2,cube3=(w,y0,y1,m=mar)=>box(x,(y0+y1)/2,z,w,y1-y0,w,m)
  at3(-.01,.03,ALTAR,TOPP,s>0?OPEN-.02:-OPEN-.02,s>0?OPEN+.02:-OPEN+.02,brass)
  cube3(.42,LOW,LOW+.1);cube3(.35,LOW+.1,LOW+.4,rosetteM);cube3(.41,LOW+.4,LOW+.47)
  const foot=LOW+.47,head=TOPP-.36;instance(shaftM,mar,x,foot,z,.55,(head-foot)/2.3,.55);instance(fluteM,mar,x,foot+.47*(head-foot)/2.3,z,.55,(head-foot)/2.3,.55);for(const t of [.47,.93])instance(smooth,brass,x,foot+t*(head-foot)/2.3,z,.135,.014,.135)
  cube3(.37,head,head+.08);cube3(.29,head+.08,head+.26,rosetteM);cube3(.41,head+.26,TOPP)
 })
 at3(-.01,.03,TOPP-.02,TOPP+.02,-OPEN-.02,OPEN+.02,brass);at3(0,.44,TOPP,TOPP+.07,-1.74,1.74);at3(0,.38,TOPP+.07,TOPP+.23,-1.69,1.69,vineM);at3(0,.48,TOPP+.23,TOPP+.29,-1.78,1.78)
 for(const [z,w,h] of [[0,.86,.5],[.62,.6,.38],[1.09,.5,.3],[1.5,.42,.23]])for(const q of z?[-z,z]:[0])instance(gableG,mar,WALL+.2,TOPP+.29,q,w,h/.92,1.2,pi/2)
 // A shrine for each side murti: a pedestal on the altar, its gadi, two small pillars with a cusped arch before a pink wall and an eave. The client had the spires over them taken off. As the client asked, a white Parshvanath under a hood of
 // nine serpents stands on the visitor's left (+z) and a black Jina with a gold crown on the right. Both are sculpted by tools/side-murtis.py, with their own light in the colours. Each stands where it is seen from the front door of the hall through its own door (TRIO in marble.js).
 const cusps=(()=>{const s=new T.Shape(),A=.45,B=.25,n=5,p=i=>[-A*Math.cos(pi*i/n),B*Math.sin(pi*i/n)];s.moveTo(-.54,0);s.lineTo(-A,0);for(let i=0;i<n;i++){const [a,b]=p(i),[c,d]=p(i+1),l=Math.hypot(c-a,d-b);for(let j=1;j<=8;j++){const t=j/8,h=.26*l*Math.sin(pi*t);s.lineTo(a+(c-a)*t-(d-b)/l*h,b+(d-b)*t+(c-a)/l*h)}}s.lineTo(.54,0);s.lineTo(.54,.4);s.lineTo(-.54,.4);s.closePath();return new T.ExtrudeGeometry(s,{depth:.13,bevelEnabled:false})})()
 // The sculpture of a side murti. The white one stands on the side walls too. There the visitor stands straight before it, so with `straight` its seated figure, the first 22480 points of the file, turns back by the 28 degrees of tools/side-murtis.py.
 const shapes=new Map(),sculpture=(carving,straight=false)=>{
  if(shapes.has(carving+straight))return shapes.get(carving+straight)
  const raw=Uint8Array.from(atob(files[carving]),c=>c.charCodeAt(0)).buffer,[n,t]=new Uint32Array(raw,0,2),p=new Uint16Array(raw,8,3*n),c=new Uint8Array(raw,8+6*n,3*n),pos=new Float32Array(3*n),col=new Float32Array(3*n),tone=new T.Color()
  for(let i=0;i<n;i++){pos[3*i]=p[3*i+2]/4e4-.1;pos[3*i+1]=p[3*i+1]/4e4-.01;pos[3*i+2]=.5-p[3*i]/4e4;tone.setRGB(c[3*i]/255,c[3*i+1]/255,c[3*i+2]/255,T.SRGBColorSpace).toArray(col,3*i)}
  if(straight)for(let i=0;i<22480;i++){const a=28*pi/180,u=-pos[3*i+2],v=pos[3*i]-.2;pos[3*i+2]=v*Math.sin(a)-u*Math.cos(a);pos[3*i]=.2+u*Math.sin(a)+v*Math.cos(a)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(new T.BufferAttribute(new Uint32Array(raw.slice(-12*t)),1));g.computeVertexNormals()
  shapes.set(carving+straight,g);return g
 }
 both(s=>{
  const Z=s*TRIO.murti,seat=HIGH-SIDE,b=(v0,v1,y0,y1,w,m)=>at3(v0,v1,y0,y1,Z-w,Z+w,m),spring=HIGH+1.1,eave=spring+.4
  {
   const g=sculpture(['side-shyam.bin','side-parshva.bin'][s>0?1:0])
   const m=new T.Mesh(g,polished(new T.MeshBasicMaterial({toneMapped:false,fog:false,vertexColors:true}),slimX(SET)+2.2,deck+3.4,slimZ(Z)));m.position.set(slimX(SET)+.097,deck+HIGH,slimZ(Z));m.castShadow=false;m.userData.sideMurti=s;scene.add(m)
  }
  b(0,.54,LOW,seat-.06,.52,platM);altarFront(Z-.52,Z+.52,LOW,seat-.06,WALL+.54,3,true);b(0,.6,seat-.06,seat,.54,platM)
  murtiSlab(Z-.5,Z+.5,seat,SIDE,WALL-.2,WALL+.48,true,true)
  b(0,.03,HIGH,eave,.5,pinkS)
  for(const e of [-1,1])instance(colonG,mar,WALL+.08,HIGH,Z+e*.485,.55,(spring-HIGH)/1.8,.55)
  instance(cusps,mar,WALL+.02,spring,Z,1,1,1,pi/2)
  b(0,.32,eave,eave+.05,.54);b(0,.25,eave+.05,eave+.17,.5,vineM);b(0,.34,eave+.17,eave+.22,.54)
  for(const u of [-.36,-.18,0,.18,.36])diya(Z+u,u?.2:.28)
  // A standing lamp between the main shrine and this one.
  {const x=WALL+.7,z=s*1.72;instance(kalashG,brass,x,LOW,z,.2,.24,.2);box(x,LOW+.4,z,.028,.42,.028,brass);instance(bowl,brass,x,LOW+.65,z,.36,.36,.36);instance(smooth,flame,x,LOW+.77,z,.02,.05,.02)}
  lanterns.push([slimX(WALL+1.8),deck+2.1,slimZ(Z),7,1,.8,.55])
 })
 // A fourth and a fifth murti, at the client's request: the shrine of the white Parshvanath once more in the middle of the free part of each side wall, where two carved panels hung.
 // u runs along the wall from its middle X, v out of it. The altar is as high as the long one but less deep, so that the way through the side doors stays free.
 // The figure looks straight into the room. Its far flank has no back, so the one on the visitor's right is mirrored: both show their full side to the doors.
 both(s=>{
  const X=12.5,W=TRIO.room,a=s>0?pi:0,z=v=>s*(W-v),b=(v0,v1,y0,y1,w,m=mar)=>blockM(X-w,X+w,y0,y1,Math.min(z(v0),z(v1)),Math.max(z(v0),z(v1)),m),seat=HIGH-SIDE,spring=HIGH+1.1,eave=spring+.4,put=(g,m,u,y,v,...k)=>instance(g,m,X+u,y,z(v),...k)
  const m=new T.Mesh(sculpture('side-parshva.bin',true),polished(new T.MeshBasicMaterial({side:T.DoubleSide,toneMapped:false,fog:false,vertexColors:true}),slimX(X),deck+3.4,slimZ(z(2.2))));m.position.set(slimX(X),deck+HIGH,slimZ(z(.01)));m.rotation.y=s*pi/2;m.scale.z=s;m.castShadow=false;m.userData.wallMurti=s;scene.add(m)
  b(0,.86,FLOOR,FLOOR+.07,.9);b(0,.75,FLOOR+.07,LOW-.05,.82,platM);b(0,.81,LOW-.05,LOW,.86,platM)
  b(0,.54,LOW,seat-.06,.52,platM);altarFront(X-.52,X+.52,LOW,seat-.06,.54-W,3,false,s>0);b(0,.6,seat-.06,seat,.54,platM)
  murtiSlab(X-.5,X+.5,seat,SIDE,-W,.48-W,false,true,s>0)
  b(0,.03,HIGH,eave,.5,pinkS)
  for(const e of [-1,1])put(colonG,mar,e*.485,HIGH,.08,.55,(spring-HIGH)/1.8,.55)
  put(cusps,mar,0,spring,.02,1,1,1,a)
  b(0,.32,eave,eave+.05,.54);b(0,.25,eave+.05,eave+.17,.5,vineM);b(0,.34,eave+.17,eave+.22,.54)
  for(const u of [-.36,-.18,0,.18,.36]){const k=u?.2:.28;put(bowl,brass,u,LOW+.13*k,.7,k,k,k);put(smooth,flame,u,LOW+.47*k,.7,.014,.036,.014)}
  for(const e of [-1,1]){const u=e*.7;put(kalashG,brass,u,LOW,.5,.2,.24,.2);box(X+u,LOW+.4,z(.5),.028,.42,.028,brass);put(bowl,brass,u,LOW+.65,.5,.36,.36,.36);put(smooth,flame,u,LOW+.77,.5,.02,.05,.02)}
  keepOut(X-.9,s>0?W-.86:-W,X+.9,s>0?W:.86-W)
  lanterns.push([slimX(X),deck+2.1,slimZ(z(1.8)),6,1,.8,.55])
 })
 for(const z of [-1.05,-.7,-.35,0,.35,.7,1.05])diya(z,z?.24:.32)
 // A low straight rail of pierced marble before the altar, from wall to wall, with small brass pots on the posts. It is low, so that it hides nothing of the murtis.
 const RAIL=WALL+1.12,posts=[-2.93,-2.1,-1.26,-.42,.42,1.26,2.1,2.93]
 posts.forEach((z,i)=>{
  box(RAIL,FLOOR+.135,z,.09,.27,.09,mar);box(RAIL,FLOOR+.05,z,.13,.1,.13,mar);box(RAIL,FLOOR+.285,z,.12,.03,.12,mar);instance(kalashG,brass,RAIL,FLOOR+.3,z,.1,.1,.1)
  if(!i)return
  const L=z-posts[i-1],Z=(z+posts[i-1])/2
  box(RAIL,FLOOR+.05,Z,.08,.1,L,mar);box(RAIL,FLOOR+.145,Z,.04,.13,L,laceM);box(RAIL,FLOOR+.23,Z,.09,.04,L,mar)
 })
 keepOut(9.2,-TRIO.room,WALL+1.2,TRIO.room)
 lanterns.push([slimX(WALL+1.7),deck+2.5,0,13,1,.8,.55])
}
