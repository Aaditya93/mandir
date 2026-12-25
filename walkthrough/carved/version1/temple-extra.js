// ---- Hall ceilings: corbelled domes you look up into
const inward=(rows,n)=>{const k='in'+JSON.stringify(rows)+n;if(!cache.has(k))cache.set(k,new T.LatheGeometry(rows.map(p=>new T.Vector2(...p)),n));return cache.get(k)}
const shell=surface(0xefd3ba)
// One corbelled course: a ring of hollow lotus coffers whose cusps step in toward the crown.
function course8(r0,y0,r1,y1,n){
 const seg=n*8,rows=9,pos=[],uv=[],idx=[],w=seg+1
 for(let j=0;j<=rows;j++)for(let i=0;i<=seg;i++){
  const s=j/rows,a=i/seg*2*pi,q=Math.abs(Math.sin(a*n/2)),deep=(r0-r1)*.95*Math.sin(pi*Math.pow(s,.8))*Math.pow(q,.8)
  const r=r0+(r1-r0)*s+deep,y=y0+(y1-y0)*Math.pow(s,1.25)-(1-q)*(y1-y0)*.26*Math.sin(pi*s)
  pos.push(r*Math.cos(a),y,-r*Math.sin(a));uv.push(i/seg,s)
 }
 for(let j=0;j<rows;j++)for(let i=0;i<seg;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;idx.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 const N=g.attributes.normal;for(let j=0;j<=rows;j++){const a=j*w,b=a+seg;for(const k of ['X','Y','Z']){const v=(N['get'+k](a)+N['get'+k](b))/2;N['set'+k](a,v);N['set'+k](b,v)}}
 g.type='LoftGeometry';g.metres=[2*pi*r0,Math.hypot(r0-r1,y1-y0)*1.5];return g
}
function ceiling(x,R,H,lobes){
 const T_=lobes.length,at=t=>[R*Math.cos(t*pi/2*.90),5.98+H*Math.sin(t*pi/2*.90)]
 add(inward([[R-.06,5.488],[R*1.42,5.488]],64),clay,x,0,0)
 add(inward([[R-.012,5.98],[R-.012,5.47]],64),naraR,x,0,0)
 // Springing course: laps the frieze and the first coffers so no daylight shows between them.
 add(inward([[R-.05,6.16],[R-.05,5.94],[R+.12,5.94]],64),pinkS,x,0,0)
 lobes.forEach((n,i)=>{const [r0,y0]=at(i/T_),[r1,y1]=at((i+1)/T_)
  add(course8(r0,y0+.05,r1+.03,y1,n),i%2?shell:cream,x,0,0)
  // A fillet and a bead line separate the courses.
  add(inward([[r1-.05,y1+.05],[r1-.05,y1-.02],[r1+.06,y1-.02]],64),pinkS,x,0,0)
 })
 const [r,y]=at(1);add(inward([[0,y+.06],[r,y+.05]],48),cream,x,0,0);return [r,y]
}
{
 const [,top]=ceiling(21,4.55,2.75,[32,24,24,16,16,12]);ceiling(9,2.8,1.35,[24,16,12,8])
 // Padmashila: a carved lotus pendant hangs from the crown, three tiers deep.
 for(const [r,h,n,d] of [[1.35,.52,16,0],[.98,.62,12,.42],[.62,.66,8,.9]]){
  const g=(()=>{const seg=n*8,rows=10,pos=[],uv=[],idx=[],w=seg+1
   for(let j=0;j<=rows;j++)for(let i=0;i<=seg;i++){const s=j/rows,a=i/seg*2*pi,q=Math.pow(Math.abs(Math.cos(a*n/2)),.6),R=r*Math.sin(pi*(.06+.62*s))*(.80+.20*q);pos.push(R*Math.cos(a),h*s-(1-q)*-.05,-R*Math.sin(a));uv.push(i/seg,s)}
   for(let j=0;j<rows;j++)for(let i=0;i<seg;i++){const a=j*w+i,b=a+1,c=a+w,e=c+1;idx.push(a,b,c,b,e,c)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.type='LoftGeometry';g.metres=[2*pi*r,h*2];return g})()
  add(g,d===.42?shell:cream,21,top-h-d+.12,0)
 }
 turned(21,top-1.95,0,[[0,0],[.05,.05],[.12,.16],[.16,.3],[.1,.42],[.2,.52]],gold,24)
 turned(9,6.85,0,[[0,0],[.06,.08],[.2,.18],[.26,.32],[.18,.42],[.42,.56]],cream,28)
}
// Sixteen bracket figures lean out under the main dome, eight to a pair of pillars.
for(let i=0;i<16;i++){const a=(i+.5)*pi/8,r=4.2,x=21+r*Math.cos(a),z=-r*Math.sin(a)
 add(cube,janghaP,x,6.3,z,.13,.98,.46,a,-.3);add(cube,cream,x+.05*Math.cos(a),5.72,z-.05*Math.sin(a),.34,.09,.5,a);add(cube,cream,x-.2*Math.cos(a),6.82,z+.2*Math.sin(a),.34,.08,.5,a)}
// ---- Garbhagriha: Parshvanath seated beneath the seven-hooded canopy
const fineBall=new T.SphereGeometry(1,30,20).setAttribute('color',new T.Float32BufferAttribute(new Float32Array(31*21*3).fill(1),3)),fb=(x,y,z,w,h,d,m=murti,a=0,b=0)=>add(fineBall,m,x,y,z,w,h,d,a,b)
{
 const x=38.35,y=2.0
 block(x+.1,y+.06,0,1.25,.12,2.3,velaP);block(x+.1,y+.17,0,1.12,.1,2.1,cream)
 for(let i=-4;i<=4;i++)fb(x-.46,y+.26,i*.23,.1,.09,.13,cream)
 const Y=y+.3
 // Lotus seat, then the figure.
 for(let i=0;i<22;i++){const a=i*2*pi/22;fb(x+.02+.62*Math.cos(a),Y-.02,.98*Math.sin(a),.13,.075,.17,statue,-Math.atan2(.98*Math.sin(a),.62*Math.cos(a)))}
 for(const g of figure)add(g,statue,x,Y,0)
 for(const s of [-1,1]){fb(x-.0915/.59,Y+1.110/.73,s*.036/.59,.0072/.59,.0062/.73,.0165/.59,cream);fb(x-.0955/.59,Y+1.110/.73,s*.035/.59,.0050/.59,.0058/.73,.0062/.59,dark)}
 fb(x-.150/.59,Y+.70/.73,0,.012/.59,.026/.73,.022/.59,gold);fb(x-.098/.59,Y+1.148/.73,0,.004/.59,.012/.73,.005/.59,gold)
 // Seven hoods rise from one coiled stem behind the shoulders.
 fb(x+.42,Y+.95,0,.09,.95,.2,statue)
 for(let i=-3;i<=3;i++){const a=pi/2+i*.36,r=.58;fb(x+.3,Y+1.5+r*Math.sin(a),r*Math.cos(a),.36,.165,.075,statue,-pi/2,a);fb(x+.23,Y+1.5+(r+.14)*Math.sin(a),(r+.14)*Math.cos(a),.06,.05,.03,gold,-pi/2,a)}
 // Carved surround with a gilt halo.
 for(const s of [-1,1]){block(x+.95,3.2,s*1.32,.24,2.5,.34,janghaP);block(x+.9,4.5,s*1.32,.36,.12,.46,cream)}
 block(x+.92,4.66,0,.32,.2,3.1,velaP);block(x+.9,4.8,0,.4,.07,3.26,cream)
}

// Sanctum walls: a carved dado, a vine frieze and figure niches in place of bare plaster.
for(const s of [-1,1]){block(37,1.5,s*3.27,6.9,.42,.08,gajaP);block(37,1.76,s*3.25,6.9,.08,.12,cream);block(37,4.72,s*3.26,6.9,.3,.1,velaP)
 for(const x of [34.9,36.6]){block(x,3.1,s*3.26,1.05,1.9,.08,cream);block(x,3.1,s*3.21,.82,1.6,.08,janghaP);block(x,4.12,s*3.22,1.2,.1,.18,pinkS)}}
