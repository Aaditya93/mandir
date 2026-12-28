// ---- The main murti of the lower mandir: Adinath in crown and ornaments, made from the client's picture (tools/adinath.py) in the same way as the one upstairs:
// one carved layer with the picture's own colours and light, solid sides behind its outline, and a ring of light behind the crown.
// Picture pixels to metres: 700 px to the metre, px 587 on the axis, py 1522 at the foot of the cushion. (x,y,z) is that foot, on the panel; the murti faces +x.
function adinath(x,y,z){
 const S=700,o=JSON.parse(files['adinath-sides.json']),depth=Uint8Array.from(atob(files['adinath-depth.bin']),c=>c.charCodeAt(0)),{w,h,step,nx,ny}=o
 const at=(px,py,d)=>[x+d/S,y+(1522-py)/S,z+(587-px)/S],uvAt=(px,py)=>[px/w,1-py/h]
 const map=loader.load('data:image/jpeg;base64,'+files['adinath-front.jpg']),mask=loader.load('data:image/png;base64,'+files['adinath-outline.png']);map.colorSpace=T.SRGBColorSpace;map.anisotropy=mask.anisotropy=8
 const tone=new T.Color(),show=(pos,uv,idx,k,col)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(col)g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshBasicMaterial({map,toneMapped:false,fog:false,...k}));m.castShadow=false;scene.add(m);return m}
 {
  const pos=[],uv=[],idx=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){pos.push(...at(i*step,j*step,depth[j*nx+i]*2));uv.push(...uvAt(i*step,j*step))}
  for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,q=[a,a+1,a+nx,a+nx+1];if(q.every(k=>depth[k]))idx.push(q[0],q[2],q[1],q[1],q[2],q[3])}
  show(pos,uv,idx,{alphaMap:mask,alphaTest:.5,alphaToCoverage:true}).userData.murti='adinath'
 }
 for(const [r,ring] of o.rings.entries()){
  const pos=[],uv=[],col=[],idx=[],n=ring.length;ring.forEach(([X,Y,d,R,G,B])=>{tone.setRGB(R/255,G/255,B/255,T.SRGBColorSpace);for(const [t,k] of [[1,.92],[.8,.78],[.5,.6],[0,.42]]){pos.push(...at(X,Y,d*t));uv.push(0,0);const q=r?k*.4:k;col.push(tone.r*q,tone.g*q*.98,tone.b*q*.94)}})
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){const a=i*4+j,b=(i+1)%n*4+j;idx.push(a,b,a+1,b,b+1,a+1)}
  show(pos,uv,idx,{map:null,vertexColors:true,side:T.DoubleSide},col)
 }
 // The ring of light: a bright thin hoop and a soft glow on both sides of it.
 const [,cy]=at(0,290,0),R=.52,N=128,px=new Uint8Array(N*N*4);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const d=Math.hypot(i-63.5,j-63.5)/64*.8,g=Math.exp(-(((d-R)/.045)**2))*.6+Math.exp(-(((d-R)/.13)**2))*.34;px.set([255,214,120,255*g*Math.min(1,Math.max(0,(.8-d)/.08))],(j*N+i)*4)}
 const soft=new T.DataTexture(px,N,N);soft.colorSpace=T.SRGBColorSpace;soft.magFilter=soft.minFilter=T.LinearFilter;soft.needsUpdate=true
 const hoop=new T.Mesh(new T.TorusGeometry(R,.011,8,96),new T.MeshBasicMaterial({color:0xfff0b8,toneMapped:false,fog:false})),halo=new T.Mesh(new T.PlaneGeometry(1.6,1.6),new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,toneMapped:false,fog:false}))
 for(const [m,d] of [[halo,.075],[hoop,.09]]){m.rotation.y=pi/2;m.position.set(x+d,cy,z);m.castShadow=false;scene.add(m)}
}
