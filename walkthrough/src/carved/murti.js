// ---- Main murti, made from the client's picture (murti.py): two carved layers with the picture's own colours, set over a marble altar.
// Picture pixels to metres: 242 px to the metre, px 337 on the axis, py 885 on the floor. Depth grows towards the hall from FACE.
{
 const S=242,FACE=9.36,DROP=.5,X0=6,Y0=10,X1=656,Y1=680,bytes=Uint8Array.from(atob(files['murti-depth.bin']),c=>c.charCodeAt(0))
 // The figure is sampled every 2 px, the surround more coarsely. DROP lowers the whole picture, so the face meets the visitor's eyes.
 const at=(px,py,d)=>[FACE+d/S,FLOOR+(885-py)/S-DROP,(337-px)/S]
 const picture=(name,type,color)=>{const t=loader.load('data:image/'+type+';base64,'+files[name]);if(color)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
 const layer=(from,lift,o,GX,GY)=>{
  const nx=Math.ceil((X1+1-X0)/GX-1e-6),ny=Math.ceil((Y1+1-Y0)/GY-1e-6)
  const pos=[],uv=[],idx=[]
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const px=X0+i*GX,py=Y0+j*GY;pos.push(...at(px,py,bytes[from+j*nx+i]-lift));uv.push((px-X0)/(X1-X0),1-(py-Y0)/(Y1-Y0))}
  for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,q=[a,a+1,a+nx,a+nx+1];if(q.some(k=>!bytes[from+k])&&!lift)continue;idx.push(q[0],q[2],q[1],q[1],q[2],q[3])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
  // The picture already holds its own light.
  show(g,o)
 },show=(g,o)=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({toneMapped:false,fog:false,...o}));m.position.set(slimX(FACE)-FACE,deck,0);m.castShadow=false;scene.add(m)}
 layer(326*336,60,{map:picture('murti-back.jpg','jpeg',true)},3.25,3.35)
 const front=picture('murti-front.jpg','jpeg',true)
 layer(0,0,{map:front,alphaMap:picture('murti-outline.png','png'),alphaTest:.5,alphaToCoverage:true},2,2)
 // Solid sides behind the outline, darker towards the panel.
 for(const [r,ring] of JSON.parse(files['murti-sides.json']).entries()){
  const pos=[],uv=[],col=[],idx=[],n=ring.length,deep=[[1,.94],[.8,.8],[.5,.62],[0,.4]]
  ring.forEach(([x,y,u,v,d])=>{for(const [t,k] of deep){pos.push(...at(x,y,-12+(d+12)*t));uv.push((u-X0)/(X1-X0),1-(v-Y0)/(Y1-Y0));const q=r?k*.4:k;col.push(q,q*.98,q*.94)}})
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){const a=i*4+j,b=(i+1)%n*4+j;idx.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();show(g,{map:front,vertexColors:true,side:T.DoubleSide})
 }
 // Marble that carries the picture: pilasters at its edges, a cornice above, the altar below.
 const TOPY=FLOOR+(885-676)/S-DROP
 for(const s of [-1,1]){
  const b=(x0,x1,y0,y1,z0,z1,m=mar)=>blockM(x0,x1,y0,y1,s>0?z0:-z1,s>0?z1:-z0,m)
  b(9.2,9.66,FLOOR,4.3,1.3,1.74);b(9.6,9.7,1.7,3.7,1.37,1.67,vineM);for(const [y,h,e] of [[FLOOR,.22,.08],[1.5,.09,.06],[3.8,.1,.06],[4.1,.2,.09]])b(9.2,9.66+e,y,y+h,1.3-.01,1.74+e)
  b(9.62,9.72,.98,1.42,1.36,1.68,rosetteM);b(9.2,9.4,1.5,3.9,1.86,2.4,figM);b(9.2,9.44,1.4,1.5,1.8,2.46);b(9.2,9.44,3.9,4.0,1.8,2.46)
 }
 // Carved lintel over the picture, crowned by a row of gables.
 blockM(9.2,9.6,3.75,3.84,-1.32,1.32);blockM(9.2,9.52,3.84,4.02,-1.3,1.3,vineM);blockM(9.2,9.6,4.02,4.08,-1.32,1.32);blockM(9.2,9.46,4.08,4.3,-1.3,1.3)
 for(let i=0;i<7;i++)instance(gableG,mar,9.44,4.08,(i-3)*.37,.36,.23,1,pi/2)
 blockM(9.2,9.7,FLOOR,TOPY,-1.32,1.32);blockM(9.2,10.62,FLOOR,FLOOR+.07,-1.16,1.16);blockM(9.2,10.5,FLOOR+.07,TOPY-.08,-1.06,1.06,danceM);blockM(9.2,10.66,TOPY-.08,TOPY,-1.18,1.18)
 blockM(10.5,10.6,FLOOR+.07,TOPY-.08,-.34,.34,vineM);blockM(10.6,10.74,TOPY-.08,TOPY,-.4,.4)
 for(const z of [-.92,-.62,-.24,0,.24,.62,.92]){const k=z?.26:.34;instance(bowl,brass,10.56,TOPY+.045,z,k,k,k);instance(smooth,flame,10.56,TOPY+.045+.34*k,z,.014,.036,.014)}
 // Pierced marble rail: a bay of three panels between two straight ones, painted finials on the posts.
 const enamel=surface(0x1c5a48),crimson=surface(0x8a2f28),line=[[10.68,1.26],[11.0,1.26],[11.0,.76],[11.24,.38],[11.24,-.38],[11.0,-.76],[11.0,-1.26],[10.68,-1.26]]
 line.forEach(([x,z],i)=>{
  if(i&&i<line.length-1){box(x,FLOOR+.26,z,.09,.52,.09,mar);box(x,FLOOR+.05,z,.13,.1,.13,mar);box(x,FLOOR+.54,z,.12,.04,.12,brass);instance(smooth,enamel,x,FLOOR+.605,z,.05,.055,.05);instance(smooth,crimson,x,FLOOR+.66,z,.032,.03,.032);instance(smooth,brass,x,FLOOR+.70,z,.014,.035,.014)}
  if(!i)return
  const [u,w]=line[i-1],L=Math.hypot(x-u,z-w),a=Math.atan2(-(z-w),x-u),X=(x+u)/2,Z=(z+w)/2
  box(X,FLOOR+.05,Z,L,.1,.08,mar,a);box(X,FLOOR+.25,Z,L,.3,.04,laceM,a);box(X,FLOOR+.43,Z,L,.06,.09,mar,a);box(X,FLOOR+.472,Z,L,.024,.05,brass,a)
 })
 // Two standing lamps inside the rail.
 for(const s of [-1,1]){instance(kalashG,brass,10.84,FLOOR,s*1.0,.3,.34,.3);box(10.84,FLOOR+.5,s*1.0,.03,.5,.03,brass);instance(bowl,brass,10.84,FLOOR+.76,s*1.0,.4,.4,.4);instance(smooth,flame,10.84,FLOOR+.9,s*1.0,.022,.055,.022)}
 keepOut(9.2,-2.5,11.05,2.5);keepOut(11,-.8,11.32,.8)
 lanterns.push([slimX(11),deck+1.9,0,9,1,.8,.55])
}
