// ---- Main murti, made from the client's picture (murti.py): two carved layers with the picture's own colours, set over a marble altar.
// Picture pixels to metres: 242 px to the metre, px 337 on the axis, py 885 on the floor. Depth grows towards the hall from FACE.
{
 // The client asked for a bigger murti, BIG times the first size of 2.77 m, and for all three murtis in one line. WALL is the flat wall behind all of them. The main murti is deeper than the side ones,
 // so its picture stands in a recess of that wall, and the fronts of the three thrones are level. ALTAR is the height it stands at. A bigger one would be cut by the middle door in the view from the hall.
 // The carved slabs under the three murtis are cut from the height of their altars, SLAB for the main one and SIDE for the others. LOW is the top of the main altar beside its slab.
 const SLAB=.34,SIDE=.3,S=242,WALL=9.2+TRIO.fore,BIG=1.2,FACE=WALL+.16+.967*(.56-BIG),BACK=FACE-.16*BIG,ALTAR=FLOOR+.56,LOW=ALTAR-SLAB,X0=6,Y0=10,X1=656,Y1=680,bytes=Uint8Array.from(atob(files['murti-depth.bin']),c=>c.charCodeAt(0))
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
 // Solid sides behind the outline, darker towards the panel.
 for(const [r,ring] of JSON.parse(files['murti-sides.json']).entries()){
  const pos=[],uv=[],col=[],idx=[],n=ring.length,deep=[[1,.94],[.8,.8],[.5,.62],[0,.4]]
  ring.forEach(([x,y,u,v,d])=>{for(const [t,k] of deep){pos.push(...at(x,y,-12+(d+12)*t));uv.push((u-X0)/(X1-X0),1-(v-Y0)/(Y1-Y0));const q=r?k*.4:k;col.push(q,q*.98,q*.94)}})
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){const a=i*4+j,b=(i+1)%n*4+j;idx.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();show(g,{map:front,vertexColors:true,side:T.DoubleSide},true)
 }
 // The wall behind the murtis, with the recess of the main one, up to the ceiling.
 const TOPP=ALTAR+666/S*BIG-.04,HALF=1.57,NEAR=2*TRIO.murti-TRIO.room,CEIL=4.98
 blockM(9.2,BACK,FLOOR,CEIL,-TRIO.room,TRIO.room);blockM(BACK,WALL,TOPP,CEIL,-HALF,HALF);for(const s of [-1,1])blockM(BACK,WALL,FLOOR,CEIL,s>0?HALF:-TRIO.room,s>0?TRIO.room:-HALF)
 // Marble that frames the picture: pilasters at its edges, a cornice above, crowned by a row of gables.
 for(const s of [-1,1]){
  const b=(x0,x1,y0,y1,z0,z1,m=mar)=>blockM(WALL+x0,WALL+x1,y0,y1,s>0?z0:-z1,s>0?z1:-z0,m)
  b(0,.18,LOW,CEIL-.03,HALF,2.0);b(.14,.21,2.05,4.0,HALF+.07,1.93,vineM);b(.14,.22,1.36,1.76,HALF+.05,1.95,rosetteM);for(const [y,h,e] of [[LOW,.12+SLAB,.06],[1.86,.09,.05],[4.1,.1,.05],[4.72,.16,.08]])b(0,.18+e,y,y+h,HALF-.01,2.0+.03)
 }
 blockM(WALL,WALL+.26,TOPP-.02,TOPP+.05,-HALF,HALF);blockM(WALL,WALL+.2,TOPP+.05,TOPP+.21,-HALF,HALF,vineM);blockM(WALL,WALL+.26,TOPP+.21,TOPP+.27,-HALF,HALF)
 for(let i=0;i<7;i++)instance(gableG,mar,WALL+.06,TOPP+.27,(i-3)*.44,.43,.2,1,pi/2)
 // The altar is as deep as those on either side, so that the three make one line.
 blockM(BACK,WALL+1.2,FLOOR,FLOOR+.1,-2.03,2.03);blockM(BACK,WALL+1.12,FLOOR+.1,LOW,-2.03,2.03)
 blockM(BACK,WALL+.02,LOW,ALTAR,-HALF,HALF);murtiSlab(-1.36,1.36,LOW,SLAB,WALL,WALL+.8,true,true)
 for(const z of [-1.1,-.74,-.3,0,.3,.74,1.1]){const k=z?.26:.34;instance(bowl,brass,WALL+1.02,LOW+.045,z,k,k,k);instance(smooth,flame,WALL+1.02,LOW+.045+.34*k,z,.014,.036,.014)}
 // A low straight rail of pierced marble before it, with painted finials on the posts. It is low, so that it hides nothing of the murti.
 const enamel=surface(0x7a2320),crimson=surface(0x8a2f28),RAIL=WALL+1.27,posts=[-1.96,-1.18,-.4,.4,1.18,1.96]
 posts.forEach((z,i)=>{
  box(RAIL,FLOOR+.135,z,.09,.27,.09,mar);box(RAIL,FLOOR+.05,z,.13,.1,.13,mar);box(RAIL,FLOOR+.29,z,.12,.04,.12,brass);instance(smooth,enamel,RAIL,FLOOR+.355,z,.05,.055,.05);instance(smooth,crimson,RAIL,FLOOR+.41,z,.032,.03,.032);instance(smooth,brass,RAIL,FLOOR+.45,z,.014,.035,.014)
  if(!i)return
  const L=z-posts[i-1],Z=(z+posts[i-1])/2
  box(RAIL,FLOOR+.05,Z,.08,.1,L,mar);box(RAIL,FLOOR+.145,Z,.04,.13,L,laceM);box(RAIL,FLOOR+.23,Z,.09,.04,L,mar);box(RAIL,FLOOR+.262,Z,.05,.024,L,brass)
 })
 // Two standing lamps on the altar.
 for(const s of [-1,1]){const x=WALL+.8,z=s*1.62;instance(kalashG,brass,x,LOW,z,.24,.28,.24);box(x,LOW+.42,z,.03,.4,.03,brass);instance(bowl,brass,x,LOW+.63,z,.4,.4,.4);instance(smooth,flame,x,LOW+.77,z,.022,.055,.022)}
 // The murtis on either side: the same figure at .56 of its first size until the client sends their pictures, on an altar of its own in a marble frame. Each stands where it is seen from
 // the middle of the hall through its door (TRIO in marble.js).
 for(const s of [-1,1]){
  const k=.56,Z=s*TRIO.murti,H=FLOOR+.85,L=H-SIDE,W=TRIO.room-TRIO.murti,D=TRIO.fore,b=(x0,x1,y0,y1,u0,u1,m=mar)=>blockM(x0+D,x1+D,y0,y1,Z+u0,Z+u1,m)
  for(const m of figures){const o=m.clone();o.scale.setScalar(k/BIG);o.position.set(slimX(9.36+D)-k/BIG*FACE,deck+H-k/BIG*at(0,Y1,0)[1],slimZ(Z));o.userData={sideMurti:s};scene.add(o)}
  b(9.2,9.32,L,H+1.5,-W+.05,W-.05,pinkS);for(const e of [-1,1])box(9.33+D,H+.75,Z+e*(W-.09),.014,1.4,.014,brass);box(9.33+D,H+1.44,Z,.014,.014,2*W-.18,brass)
  for(const e of [-1,1]){const p=Z+e*(W-.03);box(9.3+D,H+.75-SIDE/2,p,.2,1.5+SIDE,.06,mar)}
  b(9.2,9.56,H+1.5,H+1.58,-W,W);b(9.2,9.52,H+1.58,H+1.76,-W+.02,W-.02,vineM);b(9.2,9.58,H+1.76,H+1.82,-W,W);instance(gableG,mar,9.36+D,H+1.82,Z,.9,.46,1.4,pi/2);instance(kalashG,brass,9.42+D,H+2.23,Z,.12,.12,.12)
  b(9.2,10.4,FLOOR,FLOOR+.08,-W,W);b(9.2,10.2,FLOOR+.08,L-.08,-W+.03,W-.03,platM);altarFront(Z-W+.03,Z+W-.03,FLOOR+.08,L-.08,10.2+D,3,true);b(9.2,10.32,L-.08,L,-W,W)
  // The slab reaches from the side wall of the room to just past the throne, over the edge of the altar.
  murtiSlab(...[Z+s*W,Z-s*.59].sort((a,b)=>a-b),L,SIDE,9.3+D,WALL+.8,true,true)
  for(const u of [-.34,-.17,0,.17,.34]){const q=u?.2:.28;instance(bowl,brass,10.22+D,L+.035,Z+u,q,q,q);instance(smooth,flame,10.22+D,L+.035+.34*q,Z+u,.012,.03,.012)}
  lanterns.push([slimX(13.2),deck+2.1,slimZ(Z),7,1,.8,.55])
 }
 keepOut(9.2,-TRIO.room,WALL+1.36,TRIO.room)
 lanterns.push([slimX(13.1),deck+2.5,0,13,1,.8,.55])
}
