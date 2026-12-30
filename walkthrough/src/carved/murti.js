// ---- Main murti, made from the client's picture (murti.py): two carved layers with the picture's own colours, set over a marble altar.
// Picture pixels to metres: 242 px to the metre, px 337 on the axis, py 885 on the floor. Depth grows towards the hall from FACE.
const DECK_SIDES=[]
{
 // The client had the altar wall drawn again as one design: one altar from wall to wall, the main murti between two pillars under a stepped crest, and a small shrine with pillars, a cusped arch and a flat eave
 // for each side murti, clear of the middle. All sizes hang on the lines below. WALL is the face of the wall behind all three. BIG and SMALL are the sizes of the murtis against the first one of 2.77 m:
 // the client allowed a slightly smaller middle one for this (it was 1.2). The murtis sit back in the wall, the main one in a recess, so that little of their plain sides shows and the fronts of the thrones are level.
 // The client then asked for one marble counter for all five, 30 inches (.762 m) high: it runs along the back wall and turns both corners. LOW is its top. The main murti stands right on it, so that the middle door still shows it whole from the hall,
 // with its gadi let into the front of the counter. HIGH is the seat of the other four, on gadis on the counter. SLAB and SIDE are the heights of the gadis, LIP the thickness of the counter's top, OPEN half the width of the recess.
 const SLAB=.34,SIDE=.3,S=242,WALL=9.2+TRIO.fore,BIG=1.1,SMALL=.52,SET=WALL-.1,FACE=SET+.967*(SMALL-BIG),BACK=FACE-.16*BIG,ALTAR=FLOOR+.762,LOW=ALTAR,HIGH=LOW+SIDE,LIP=.05,OPEN=1.2,X0=6,Y0=10,X1=656,Y1=680,bytes=Uint8Array.from(atob(files['murti-depth.bin']),c=>c.charCodeAt(0))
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
 // The counter: a step, a body with flat slabs and a top that stands out over it, along the back wall and on along both side walls under the shrines there. [out from the back wall, out from a side wall, past the middle X of the side shrine, heights]
 const X=12.5,W=TRIO.room
 for(const [v,w,e,y0,y1,m] of [[1.04,.86,.9,FLOOR,FLOOR+.07,mar],[.86,.72,.79,FLOOR+.07,LOW-LIP,platM],[1,.81,.88,LOW-LIP,LOW,platM]]){at3(0,v,y0,y1,-W,W,m);both(s=>blockM(WALL+v,X+e,y0,y1,s>0?W-w:-W,s>0?W:w-W,m))}
 altarFront(.72-W,W-.72,FLOOR+.07,LOW-LIP,WALL+.86,5,true)
 both(s=>{altarFront(WALL+.86,X+.79,FLOOR+.07,LOW-LIP,.72-W,3,false,s>0,0,1);altarFront(s>0?W-.72:-W,s>0?W:.72-W,FLOOR+.07,LOW-LIP,X+.79,1,true)})
 // The main shrine: a gadi in the front of the counter, a gilt line round the recess, a pilaster on either side and a flat cornice in steps.
 murtiSlab(-1.19,1.19,LOW-SLAB,SLAB-LIP,WALL,WALL+.94,true,true)
 both(s=>{
  // A carved pilaster on either side of the recess, from the counter to the cornice.
  const p=(v,y0,y1,w,m)=>at3(0,v,y0,y1,s*1.43-w,s*1.43+w,m),mid=(LOW+TOPP)/2
  at3(-.01,.03,ALTAR,TOPP,s>0?OPEN-.02:-OPEN-.02,s>0?OPEN+.02:-OPEN+.02,brass)
  p(.26,LOW,TOPP,.18);p(.32,LOW,LOW+.16,.205);p(.29,LOW+.16,LOW+.2,.19,giltM);p(.31,mid-.21,mid+.21,.2);p(.32,mid-.15,mid+.15,.15,rosetteM);p(.29,TOPP-.24,TOPP-.2,.19,giltM);p(.32,TOPP-.2,TOPP,.205)
  for(const [y0,y1] of [[LOW+.3,mid-.3],[mid+.3,TOPP-.34]])p(.278,y0,y1,.1,vineM)
 })
 at3(-.01,.03,TOPP-.02,TOPP+.02,-OPEN-.02,OPEN+.02,brass);at3(0,.44,TOPP,TOPP+.07,-1.74,1.74);at3(0,.38,TOPP+.07,TOPP+.23,-1.69,1.69,vineM);at3(0,.48,TOPP+.23,TOPP+.29,-1.78,1.78)
 at3(0,.36,TOPP+.29,TOPP+.42,-1.6,1.6,vineM);at3(0,.42,TOPP+.42,TOPP+.47,-1.66,1.66);for(const [y,v,w] of [[TOPP+.035,.44,1.74],[TOPP+.26,.48,1.78]])at3(v-.004,v+.008,y-.008,y+.008,-w,w,giltM)
 // A shrine for each side murti: its gadi on the counter in a niche of the carved wall (gokhla in marble.js), whose cornice turns both corners. The client had the spires over them taken off. As the client asked, a white Parshvanath under a hood of
 // nine serpents stands on the visitor's left (+z) and a black Jina with a gold crown on the right. Both are sculpted by tools/side-murtis.py, with their own light in the colours. Each stands where it is seen from the front door of the hall through its own door (TRIO in marble.js).
 // The sculpture of a side murti.
 const shapes=new Map(),sculpture=carving=>{
  if(shapes.has(carving))return shapes.get(carving)
  const raw=Uint8Array.from(atob(files[carving]),c=>c.charCodeAt(0)).buffer,[n,t]=new Uint32Array(raw,0,2),p=new Uint16Array(raw,8,3*n),c=new Uint8Array(raw,8+6*n,3*n),pos=new Float32Array(3*n),col=new Float32Array(3*n),tone=new T.Color()
  for(let i=0;i<n;i++){pos[3*i]=p[3*i+2]/4e4-.1;pos[3*i+1]=p[3*i+1]/4e4-.01;pos[3*i+2]=.5-p[3*i]/4e4;tone.setRGB(c[3*i]/255,c[3*i+1]/255,c[3*i+2]/255,T.SRGBColorSpace).toArray(col,3*i)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(new T.BufferAttribute(new Uint32Array(raw.slice(-12*t)),1));g.computeVertexNormals()
  shapes.set(carving,g);return g
 }
 const WALLS={y0:LOW,spring:HIGH+1.14,rise:.36,top:HIGH+1.56,d:.16,back:.05}
 both(s=>{
  const Z=s*TRIO.murti,seat=HIGH-SIDE,at=[[-2.46*s,.48]]
  {
   const g=sculpture(['side-shyam.bin','side-parshva.bin'][s>0?1:0])
   const m=new T.Mesh(g,polished(new T.MeshBasicMaterial({toneMapped:false,fog:false,vertexColors:true}),slimX(SET)+2.2,deck+3.4,slimZ(Z)));m.position.set(slimX(SET)+.097,deck+HIGH,slimZ(Z));m.castShadow=false;m.userData.sideMurti=s;scene.add(m)
  }
  murtiSlab(Z-.5,Z+.5,seat,SIDE,WALL-.2,WALL+.48,true,true)
  gokhla(WALL,0,pi/2,{...WALLS,bays:at,from:s>0?-W:1.62,to:s>0?-1.62:W})
  // The band of vines of the side walls runs on over it.
  at3(0,.08,3.62,3.88,s>0?1.79:-W,s>0?W:-1.79,vineM)
  for(const u of [-.36,-.18,0,.18,.36])diya(Z+u,u?.2:.28)
  lanterns.push([slimX(WALL+1.8),deck+2.1,slimZ(Z),7,1,.8,.55])
 })
 // A fourth and a fifth murti, at the client's request, one in a niche in the middle of the free part of each side wall. They were the white Parshvanath once more until the client sent a picture for each; murtis.js draws them in these places.
 // u runs along the wall from its middle X, v out of it. The counter is less deep here than at the back, so that the way through the side doors stays free.
 both(s=>{
  const a=s>0?pi:0,z=v=>s*(W-v),seat=HIGH-SIDE,put=(g,m,u,y,v,...k)=>instance(g,m,X+u,y,z(v),...k)
  DECK_SIDES.push({s,x:slimX(X),y:deck+HIGH,z:slimZ(z(.05)),yaw:a})
  murtiSlab(X-.5,X+.5,seat,SIDE,-W,.48-W,false,true,s>0)
  {const l=WALL+.2-X,r=.94;gokhla(X,s*W,a,{...WALLS,bays:[[0,.48]],from:-.78,to:.78,c0:s>0?-r:l,c1:s>0?-l:r})}
  // A carved panel fills the wall between the corner and the niche.
  {const at=(x,y,v,w,h,d,m)=>box(x,y,z(v),w,h,d,m),x=11.0,y=(LOW+WALLS.top)/2+.04;at(x,y,.04,.80,1.62,.08,mar);at(x,y,.07,.55,1.46,.06,figM);gildPanel(at,x,y,.1,.59,1.5)}
  for(const u of [-.36,-.18,0,.18,.36]){const k=u?.2:.28;put(bowl,brass,u,LOW+.13*k,.7,k,k,k);put(smooth,flame,u,LOW+.47*k,.7,.014,.036,.014)}
  keepOut(WALL,s>0?W-.86:-W,X+.9,s>0?W:.86-W)
  lanterns.push([slimX(X),deck+2.1,slimZ(z(1.8)),6,1,.8,.55])
 })
 for(const z of [-1.05,-.7,-.35,0,.35,.7,1.05])diya(z,z?.24:.32)
 // A low straight rail of pierced marble before the altar, between the two arms of the counter, with small brass pots on the posts. It is low, so that it hides nothing of the murtis.
 const RAIL=WALL+1.12,posts=[-2.08,-1.26,-.42,.42,1.26,2.08]
 posts.forEach((z,i)=>{
  box(RAIL,FLOOR+.135,z,.09,.27,.09,mar);box(RAIL,FLOOR+.05,z,.13,.1,.13,mar);box(RAIL,FLOOR+.285,z,.12,.03,.12,mar);instance(kalashG,brass,RAIL,FLOOR+.3,z,.1,.1,.1)
  if(!i)return
  const L=z-posts[i-1],Z=(z+posts[i-1])/2
  box(RAIL,FLOOR+.05,Z,.08,.1,L,mar);box(RAIL,FLOOR+.145,Z,.04,.13,L,laceM);box(RAIL,FLOOR+.23,Z,.09,.04,L,mar)
 })
 keepOut(9.2,-TRIO.room,WALL+1.2,TRIO.room)
 lanterns.push([slimX(WALL+1.7),deck+2.5,0,13,1,.8,.55])
}
