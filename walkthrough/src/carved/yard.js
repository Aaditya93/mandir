// ---- Things that stand on the finished ground: the seats under the trees of the public plot, and the name plates on the road wall.
// Places to sit and pray under the trees of the plot, after the client's picture: woven mats with a maroon border in rows, a low table with a maroon cloth before each, and stone lanterns along the grass.
// The trunks are painted maroon with a white band. Nobody is drawn on the mats.
{
 const mat=finish('woven_asana',1,1,0xe9cf98,.95,.8),clothM=surface(0x5a1420),whiteM=surface(0xf1ece2),band=lathe([[1,-.5],[1,-.2],[1,.2],[1,.5]],20)
 for(const [x,z,r] of PLOT_TREES){const q=.155*r;instance(band,clothM,x,.45,z,q,.9,q);instance(band,whiteM,x,1.12,z,q*.985,.44,q*.985)}
 const row=(x,z)=>{box(x,.03,z,2.3,.03,1.5,clothM);box(x,.045,z,2.14,.03,1.34,mat);for(const u of [-.55,.55])box(x+u,.075,z+.18,.62,.05,.6,clothM);box(x,.19,z-1.02,1.5,.30,.42,clothM);box(x,.35,z-1.02,1.56,.03,.48,clothM);box(x,.375,z-1.02,.5,.02,.32,whiteM);stop(x,z-1.02,1.5,.42)}
 const lamp=(x,z)=>{box(x,.05,z,.36,.1,.36,trim);box(x,.33,z,.24,.46,.24,trim);box(x,.58,z,.34,.05,.34,trim);box(x,.75,z,.22,.28,.22,jalaW);for(const p of [-1,1])for(const q of [-1,1])box(x+p*.115,.75,z+q*.115,.04,.3,.04,trim);box(x,.92,z,.38,.05,.38,trim);box(x,.98,z,.24,.07,.24,trim);instance(smooth,flame,x,.75,z,.04,.08,.04);stop(x,z,.36,.36)}
 // Two groups in the shade of the row by the road, on either side of the drive; all face the back of the plot, with a wide way between them.
 for(const [x0,n] of [[-60,3],[-43,4]])for(let i=0;i<n;i++)for(const z of [13.1,10.1,7.1])row(x0+i*2.9,z)
 for(const [x0,x1] of [[-61.6,-52.6],[-44.6,-32.7]])for(const z of [14.6,11.4,8.4,5.2])for(const x of [x0,x1])lamp(x,z)
}
// Name plates on the road wall, on the panel next to each side of both road gates, after the client's picture: a slab of pale marble with the name cut in and painted maroon, a brass bar over it and four brass studs, on two carved brackets.
{
 const W=2.7,H=.8,Y=1.1,Z=18.2,face=new T.MeshStandardMaterial({roughness:.5,map:texture(2160,640,c=>{
  c.fillStyle='#e9e0d0';c.fillRect(0,0,2160,640);let q=9;const r=()=>(q=q*16807%2147483647)/2147483647
  for(let i=0;i<2600;i++){c.fillStyle=`rgba(${r()<.5?'150,125,95':'255,252,244'},${.03+.07*r()})`;const s=2+r()*22;c.beginPath();c.ellipse(r()*2160,r()*640,s,s*(.2+.5*r()),r()*3,0,7);c.fill()}
  c.strokeStyle='#b9ab95';c.lineWidth=6;c.strokeRect(34,34,2092,572);c.strokeStyle='#fffaf0';c.lineWidth=5;c.strokeRect(40,40,2080,560)
  c.textAlign='center';c.textBaseline='middle';c.font='bold 300px Georgia';c.translate(1080,338);c.scale(1,1.22)
  c.fillStyle='#fffaf0';c.fillText('PARAS VATIKA',5,5,1880);c.fillStyle='#2c0406';c.fillText('PARAS VATIKA',-3,-3,1880);c.fillStyle='#5c0d14';c.fillText('PARAS VATIKA',1,1,1880)
 })});face.userData.sign='Paras Vatika'
 for(const x of WALL_PLATES){
  box(x,Y,Z+.05,W+.16,H+.16,.1,trim);box(x,Y,Z+.11,W,H,.05,trim);instance(panel,face,x,Y,Z+.139,W,H,1)
  box(x,Y+H/2+.10,Z+.13,W+.26,.05,.16,brass);box(x,Y+H/2+.135,Z+.09,W+.26,.03,.08,brass)
  for(const s of [-1,1]){for(const t of [-1,1])instance(smooth,brass,x+s*(W/2-.09),Y+t*(H/2-.09),Z+.142,.03,.03,.018)
   box(x+s*.85,Y-H/2-.14,Z+.06,.34,.12,.16,trim);box(x+s*.85,Y-H/2-.24,Z+.04,.26,.1,.12,padmaP)}
 }
}
