// The mountain under the ship, 10 ft high: natural weathered rock with four mandirs, a gateway, trees and a path with pilgrims. It was a sandstone carving until the client asked for it to look like a real mountain. Its shoreline and the seat of the hull are fixed.
const SHORE={x:22.86,a:21.9,b:8.2,n:2.6},inRock=(x,z,d=0)=>Math.pow(Math.abs(x-SHORE.x)/(SHORE.a+d),SHORE.n)+Math.pow(Math.abs(z)/(SHORE.b+d),SHORE.n)<1
{
 // PUSH: how far inside SHORE the line of the foot is drawn. The boulders stand out from it, at most this far.
 const PUSH=.42,DEEP=.72,k=hullK(.6*plank),LITE=typeof LOW!=='undefined'&&LOW,mixed=(a,b,t)=>a+(b-a)*t,ease=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
 const line=Array.from({length:721},(_,i)=>{const q=pi-i*2*pi/720,c=Math.cos(q),s=Math.sin(q),e=2/SHORE.n;return [SHORE.x+(SHORE.a-PUSH)*Math.sign(c)*Math.pow(Math.abs(c),e),(SHORE.b-PUSH)*Math.sign(s)*Math.pow(Math.abs(s),e)]}).filter(([x,z],i,l)=>i===0||Math.hypot(x-l[i-1][0],z-l[i-1][1])>1e-4)
 if(Math.hypot(line[0][0]-line.at(-1)[0],line[0][1]-line.at(-1)[1])>1e-4)line.push(line[0])
 const at=[0];for(let i=1;i<line.length;i++)at.push(at[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
 const L=at.at(-1),NU=LITE?1536:3072,NV=LITE?36:72,ring=[];for(let i=0,j=0;i<NU;i++){const d=L*i/NU;while(at[j+1]<d)j++;const t=(d-at[j])/(at[j+1]-at[j]);ring.push([0,1].map(c=>line[j][c]+(line[j+1][c]-line[j][c])*t))}
 const turn=ring.reduce((a,[x,z],i)=>{const [u,v]=ring[(i+1)%NU];return a+x*v-u*z},0)>0?1:-1,away=ring.map((_,i)=>{const n=Math.round(NU/200),[a,b]=ring[(i+NU-n)%NU],[c,d]=ring[(i+n)%NU],l=Math.hypot(c-a,d-b);return [turn*(d-b)/l,-turn*(c-a)/l]})
 // How far it is from the foot in to the ship's lowest plank, smoothed.
 const raw=ring.map(([x,z],i)=>{const [a,b]=away[i];for(let d=0;d<12;d+=.02){const u=MIDSHIP+(x-a*d-MIDSHIP)/k;if(Math.abs(ofHull(u))<1&&Math.abs(z-b*d)<beam(u)*k)return d}return 12}),inn=raw.map((_,i)=>{let n=0;for(let q=-4;q<=4;q++)n+=raw[(i+q+NU)%NU];return n/9+.04})
 const wrap=(s,s0)=>((s-s0)%L+L*1.5)%L-L/2,near=(x,front)=>ring.reduce((b,[u,v],i)=>v*front>0&&Math.abs(u-x)<Math.abs(ring[b][0]-x)?i:b,ring.findIndex(([,v])=>v*front>0)),doorAt=L*near(DOOR.x,1)/NU
 // Six complete journeys, so that people and mandirs keep their proportions (with four they were 1.7 times too wide). The one at the door is spread behind the staircase, which falls between the gateway and the first mandir.
 const height=new Uint8Array(bytes('pilgrimage.bin')),zAt=ring[near(DOOR.x,1)][1]
 const picture=s=>{
  const n=(s-doorAt)/L,t=(n-Math.round(n))*6,r=Math.abs(t)
  return n*6+470/4096-Math.sign(t)*.052*ease(0,.115,r)*(1-ease(.45,1.1,r))
 }
 const relief=(u,v)=>{
  const x=((u%1+1)%1)*512,y=(1-v)*95,i=Math.floor(x),j=Math.floor(y)
  const row=k=>mixed(height[k*512+i],height[k*512+(i+1)%512],x-i)
  return mixed(row(j),row(Math.min(95,j+1)),y-j)/255
 }
 const R=NV+2,pos=[],uv=[],skin=[],col=[],idx=[],dir=turn>0?1:-1
 for(let i=0;i<=NU;i++){
  const q=i%NU,s=L*i/NU,[x,z]=ring[q],[a,b]=away[q],u=picture(s),far=inn[q],door=1-ease(2.35,5.4,Math.abs(wrap(s,doorAt)))
  const P=[]
  for(let j=0;j<=NV;j++){
   const v=j/NV,y=v*(RISE-.004),r=relief(u,v)
   // The nearest boulders stand on the line of the shore and the deepest gullies DEEP metres behind them; the whole face leans back to the hull.
   const slope=mixed(Math.pow(v,1.7),1,ease(.90,1,v)),o=Math.max(-far,mixed(PUSH,-far,slope)-DEEP*(1-r)*(1-ease(.86,1,v)))
   const seat=door*ease(.34,.91,v)
   P.push([mixed(o,Math.max(o,DOOR.front-zAt-.25+r*.18),seat),y])
  }
  P.push([-far-.5,RISE-.004])
  const run=[0];for(let j=1;j<R;j++)run.push(run[j-1]+Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]))
  P.forEach(([o,y],j)=>{
   pos.push(x+a*o,y,z+b*o);uv.push(dir>0?1-i/NU:i/NU,run[j]/run[R-1]);skin.push(u,Math.min(1,j/NV))
   const c=mixed(.45,1,ease(.23,.55,y));col.push(c,c,c)
  })
 }
 for(let i=0;i<NU;i++)for(let j=0;j<R-1;j++){const a=i*R+j,b=a+R,c=a+1,d=b+1;if(dir>0)idx.push(a,c,b,b,c,d);else idx.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('uv1',new T.Float32BufferAttribute(skin,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals()
 const n=g.attributes.normal;for(let j=0;j<R;j++){const a=j,b=NU*R+j,v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();for(const i of [a,b])n.setXYZ(i,v.x,v.y,v.z)}
 g.type='LoftGeometry';g.metres=[L,RISE+1];g.userData.part='mountain'
 // The artwork and its normals share a separate UV set from the baked light.
 const m=finish('pilgrimage',1,1,0xe2dcd5,.95,.9)
 for(const t of [m.map,m.normalMap]){t.channel=1;t.wrapT=T.ClampToEdgeWrapping}
 m.vertexColors=true;m.userData.shipRock=true
 const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;scene.add(o)
}
