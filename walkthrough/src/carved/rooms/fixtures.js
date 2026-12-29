// Small spaces behind a doorway, in every room of the plan, furnished or not. cells.json lists them (see tools/cells.mjs).
// A niche becomes a built-in cupboard and a pipe shaft gets service doors, as the plan marks them. An empty toilet or bath gets its fittings.
{
 const cells=CELLS,lots=new Map(),tiled=new Map()
 for(const c of cells){const k=[c[0],Math.floor(c[2]/9),Math.floor(c[3]/9)].join();if(!lots.has(k))lots.set(k,[]);lots.get(k).push(c)}
 // Two closed doors that fill a doorway, level with the wall the visitor sees.
 const closed=(r,[,,,,,,face,x0,z0,x1,z1])=>{
  const w=(face%2?z1-z0:x1-x0)-.1,x=face===1?x1:face===3?x0:(x0+x1)/2,z=face===0?z1:face===2?z0:(z0+z1)/2,{M,box,rod}=r
  r.place(x,z,[0,pi/2,pi,-pi/2][face],()=>{
   box(M.walnut,0,0,-.01,w,2.08,.05)
   for(const i of [-1,1]){const u=i*w/4,q=w/2-.02;box(M.teak,u,.06,.02,q,1.99,.022);for(const [h,t] of [[.16,.78],[1.06,.88]])box(M.walnut,u,h,.032,q-.16,t,.008);rod(M.brassy,i*.05,.98,.05,.018,.14)}
   r.solid(0,-.05,w+.1,.16,false)})}
 // Where a room file has already tiled a wall, that tiling stays in front.
 const tiles=(r,x,z,a,w)=>{const k=Math.round(w*10)/10;if(!tiled.has(k)){const m=r.picture(k,1.5,(c,W,H)=>{c.fillStyle='#f1ede3';c.fillRect(0,0,W,H);c.strokeStyle='#c9c1b0';c.lineWidth=Math.max(1.4,W/k*.004);const q=W/k*.3;for(let i=0;i<W;i+=q)for(let j=H;j>0;j-=q){c.fillStyle=`rgba(${(i*7+j*3|0)%2?'255,255,255':'60,80,80'},${((i*13+j*29|0)%7)*.007})`;c.fillRect(i,j-q,q,q)}for(let i=q;i<W;i+=q){c.beginPath();c.moveTo(i,0);c.lineTo(i,H);c.stroke()}for(let j=H-q;j>0;j-=q){c.beginPath();c.moveTo(0,j);c.lineTo(W,j);c.stroke()}trimTiles(c,W,H,W/k)},.2);m.polygonOffset=true;m.polygonOffsetFactor=-.5;m.polygonOffsetUnits=-2;tiled.set(k,m)}r.place(x,z,a,()=>r.wall(tiled.get(k),0,0,.008,w,1.5))}
 const washroom=(r,[,kind,x0,z0,x1,z1,face,a,b,c,d])=>{
  const {M,box}=r,X=(x0+x1)/2,Z=(z0+z1)/2,u=(a+c)/2,v=(b+d)/2
  // Walls by the side they face: 0 is the north wall, 1 the west, 2 the south, 3 the east. The doorway is in wall `gate`.
  const walls=[[X,z0,0,x1-x0,v-z0],[x0,Z,pi/2,z1-z0,u-x0],[X,z1,pi,x1-x0,z1-v],[x1,Z,-pi/2,z1-z0,x1-u]],gate=[2,3,0,1][face]
  const order=[0,1,2,3].filter(i=>i!==gate).sort((i,j)=>walls[j][4]-walls[i][4]),[x,z,t]=walls[order[0]]
  for(const i of order)tiles(r,...walls[i].slice(0,4))
  if(kind==='wc'){r.wc(x,z,t);r.place(x,z,t,()=>{r.flare(M.plastic,-.36,0,.2,.2,.2);box(M.paper,.44,.8,.03,.12,.12,.06)})}
  else{
   // Clear of the stone frame round the small window.
   const X1=x+.05*Math.sin(t),Z1=z+.05*Math.cos(t);r.shower(X1,Z1,t);r.place(X1,Z1,t,()=>r.stool(-.3,.25,M.pale,.3))}
 }
 for(const list of lots.values()){
  const f=+list[0][0][1],b=list[0][0][0],own=list.filter(([,kind,x0,z0,x1,z1])=>kind!=='wc'&&kind!=='bath'||!solids[f].some(([p,q,s,t])=>s-p<1.3&&t-q<1.3&&p>x0-.05&&s<x1+.05&&q>z0-.05&&t<z1+.05))
  if(!own.length)continue
  const all=i=>own.map(c=>c[i])
  room({id:'fixtures'+lots.size+list[0].slice(2,4),plain:true,near:7,b,f,rect:[Math.min(...all(2)),Math.min(...all(3)),Math.max(...all(4)),Math.max(...all(5))]},r=>{
   for(const c of own)if(c[1]==='niche'||c[1]==='shaft')closed(r,c)
    else if(c[1]==='gap')r.box(M.cream,(c[2]+c[4])/2,0,(c[3]+c[5])/2,c[4]-c[2]+.02,3.45,c[5]-c[3]-.01)
    else washroom(r,c)})
 }
}
