// Guest rooms, meditation, naturopathy and the doctors' room.
{
 // Small helpers shared by these four rooms.
 const glassLit=c=>stuff(c,{glow:.6}),stone=stuff(0xb9b2a4,{rough:.7}),mud=stuff(0x6d5138,{rough:1}),halo=stuff(0xffd9a0,{glow:1.0}),warmShade=stuff(0xffe7bd,{glow:1.0})
 // Lotus of petals on a canvas, centre x,y and size s.
 const lotus=(c,x,y,s,fill,edge)=>{for(const [n,len,wid] of [[-3,.8,.17],[3,.8,.17],[-2,.9,.2],[2,.9,.2],[-1,1,.22],[1,1,.22],[0,1.08,.23]]){c.save();c.translate(x,y);c.rotate(n*.42);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-s*wid*1.4,-s*len*.55,0,-s*len);c.quadraticCurveTo(s*wid*1.4,-s*len*.55,0,0);c.fillStyle=fill;c.fill();c.strokeStyle=edge;c.lineWidth=s*.02;c.stroke();c.restore()}}
 const words=(c,text,x,y,size,color,font='Georgia')=>{c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font=`600 ${size}px ${font}`;c.fillText(text,x,y)}
 // Framed picture of a lotus or a simple landscape.
 const lotusArt=(bg,fill)=>(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle='#4f7d5a';c.fillRect(0,H*.74,W,H*.04);lotus(c,W/2,H*.74,Math.min(W*.38,H*.55),fill,'#8a3b46')}
 const hills=(c,W,H)=>{c.fillStyle='#f3e3c0';c.fillRect(0,0,W,H);c.fillStyle='#e39a3c';c.beginPath();c.arc(W*.68,H*.36,H*.15,0,7);c.fill();for(const [y,col] of [[.62,'#9db59a'],[.74,'#62896c'],[.86,'#35604d']]){c.fillStyle=col;c.beginPath();c.moveTo(0,H);c.lineTo(0,H*y);c.quadraticCurveTo(W*.3,H*(y-.22),W*.55,H*y);c.quadraticCurveTo(W*.8,H*(y+.08),W,H*(y-.12));c.lineTo(W,H);c.fill()}}
 // Table lamp on a brass foot, standing at height h.
 const lamp=(r,x,h,z)=>{r.turn(r.M.brassy,x,h,z,[[.001,0],[.075,0],[.065,.02],[.018,.05],[.03,.12],[.014,.18],[.014,.25],[.001,.25]]);r.flare(warmShade,x,h+.24,z,.001,.001);r.taper(warmShade,x,h+.22,z,.22,.16);r.rod(r.M.brassy,x,h+.38,z,.04,.02)}
 // Water jug with two steel tumblers.
 const jug=(r,x,h,z)=>{r.turn(r.M.copper,x,h,z,[[.001,0],[.055,0],[.08,.06],[.072,.13],[.035,.18],[.045,.23],[.001,.23]]);r.flare(r.M.steel,x+.14,h,z,.065,.09);r.flare(r.M.steel,x+.14,h,z+.09,.065,.09)}
 const bowl=(r,m,x,h,z,d)=>r.turn(m,x,h,z,[[.001,0],[.25,0],[.42,.12],[.5,.42],[.47,.43],[.4,.14],[.001,.07]],d)
 // Cane chair facing +z before the turn.
 const cane=(r,x,z,a)=>r.place(x,z,a,()=>{const {M,box,rod,soft,tube}=r,c=M.jute;for(const i of [-1,1])for(const j of [-1,1])rod(M.pale,i*.19,0,j*.18,.035,.4);box(c,0,.39,0,.46,.05,.44);soft(M.cotton,0,.44,.01,.4,.05,.38,0,0,.02);tube(c,[[-.22,.44,.16],[-.23,.66,.02],[-.19,.82,-.2],[0,.86,-.23],[.19,.82,-.2],[.23,.66,.02],[.22,.44,.16]],.022);for(let i=-3;i<=3;i++)rod(M.pale,i*.052,.44,-.205,.016,.38);r.solid(0,0,.44,.44)})
 // Mirror that reads pale, with a sheen line across it.
 const silver=stuff(0xd5e4e8,{metal:.25,rough:.08}),gleam=stuff(0xf4fbfc,{glow:.8}),mirror=(r,x,h,z,a,w,t)=>r.place(x,z,a,()=>{r.box(r.M.walnut,0,h,.012,w+.05,t+.05,.024);r.box(silver,0,h+.025,.028,w,t,.012);r.box(gleam,-w*.18,h+t*.3,.036,.012,t*.5,.002,0,0,-.5)})
 // A low folding screen: posts and a cloth panel, w long, along x before the turn.
 const screen=(r,x,z,a,w,m=r.M.cream)=>r.place(x,z,a,()=>{const {M,box,rod,ball}=r,n=Math.max(1,Math.round(w/.9)),q=w/n;for(let i=0;i<=n;i++){const u=-w/2+i*q;rod(M.walnut,u,0,0,.045,1.72);ball(M.brassy,u,1.7,0,.065);box(M.walnut,u,0,0,.06,.035,.36)}for(let i=0;i<n;i++){const u=-w/2+q*(i+.5);box(M.teak,u,1.62,0,q,.035,.035);box(M.teak,u,.28,0,q,.035,.035);box(m,u,.33,0,q-.09,1.27,.014)}r.solid(0,0,w,.12)})

 // ---- Wellness Room: a guest room with its bath, WC and balcony.
 room({id:'wellness',name:'Wellness Room',english:'Guest room for a health stay',b:'e',f:0,rect:[110.99,-34.69,114.6,-29.68],stand:[113.95,-30.55],look:[111.9,-33.3],
  about:'Guests on a health stay sleep here, with their own bath, WC and a small balcony to the north.'},r=>{
  const {M,box,rod,soft,ball,turn,tube}=r
  r.rug(112.55,-32.35,2.3,2.5,(c,W,H)=>{c.fillStyle='#2d6e6a';c.fillRect(0,0,W,H);c.strokeStyle='#efe2bd';c.lineWidth=W*.025;c.strokeRect(W*.06,W*.06,W*.88,H-W*.12);c.lineWidth=W*.008;c.strokeRect(W*.11,W*.11,W*.78,H-W*.22);for(let i=0;i<6;i++)lotus(c,W*.88,H*(.17+i*.14),W*.05,'#e7b96a','#8a5a20')})
  // Double bed with its head on the west wall.
  r.bed(112.04,-32.3,pi/2,1.5,2.0,M.sage)
  soft(M.white,111.27,.52,-31.94,.36,.12,.55,0,0,.05)
  soft(M.saffron,112.5,.56,-32.3,.45,.03,1.53,0,0,.012)
  for(const [z,k] of [[-33.3,0],[-31.3,1]]){
   r.table(111.22,z,0,.42,.4,.5)
   lamp(r,111.16,.5,z-.05)
   if(k)jug(r,111.24,.5,z+.1);else{box(M.maroon,111.27,.5,z+.09,.17,.035,.12,.3);box(M.cream,111.27,.535,z+.09,.15,.025,.11,.1)}
  }
  r.frame(110.99,1.35,-32.3,pi/2,1.15,.65,lotusArt('#f2e7cc','#d9788a'))
  // Writing desk and chair under the south window.
  r.desk(112.1,-30.03,0,1.2,.6)
  r.chair(112.0,-30.6,0,M.saffron)
  lamp(r,111.68,.74,-29.92)
  r.books(112.25,.74,-29.9,.3,.2,3)
  box(M.paper,112.0,.756,-30.12,.22,.004,.3,.12);rod(M.blue,112.14,.758,-30.14,.012,.14,pi/2)
  // Wardrobe in the south west corner.
  r.cupboard(111.24,-30.3,pi/2,.95,2.1,.5)
  mirror(r,114.6,.55,-31.0,-pi/2,.45,1.25)
  // Luggage rack with a suitcase, below the mirror.
  r.place(114.37,-31.0,-pi/2,()=>{for(const i of [-1,1])for(const j of [-1,1])box(M.walnut,i*.3,0,j*.15,.035,.45,.035);for(let i=0;i<4;i++)box(M.pale,-.24+i*.16,.43,0,.08,.025,.36);soft(M.blue,0,.455,0,.62,.22,.34,0,0,.05);box(M.dark,0,.675,0,.16,.025,.035);r.solid(0,0,.66,.36)})
  // Coat pegs and a towel beside the balcony door.
  box(M.walnut,114.585,1.6,-33.55,.03,.09,.55);for(const z of [-33.75,-33.55,-33.35])ball(M.brassy,114.55,1.6,z,.05)
  soft(M.sky,114.54,1.02,-33.35,.05,.6,.24,0,0,.02)
  // Rolled yoga mat and a small stool by the wardrobe side of the room.
  rod(M.teal,111.0,.075,-34.45,.15,.62,0,-pi/2);rod(M.saffron,111.28,.07,-34.45,.163,.05,0,-pi/2)
  r.solid(111.31,-34.45,.62,.17)
  r.plant(111.25,-34.05,.9)
  r.curtain(111.45,-34.69,0,.3,.75,2.5,M.white,false);r.curtain(112.86,-34.69,0,.3,.75,2.5,M.white,false)
  rod(M.brassy,111.22,2.52,-34.635,.022,1.86,0,-pi/2)
  r.curtain(111.45,-29.68,pi,.3,.95,2.5,M.sage,false);r.curtain(112.86,-29.68,pi,.3,.95,2.5,M.sage,false)
  rod(M.brassy,111.22,2.52,-29.735,.022,1.86,0,-pi/2)
  r.fan(111.7,-31.2)
  r.tubeLight(110.99,2.75,-32.3,pi/2)
  r.clock(114.6,2.2,-31.0,-pi/2)

  // WC compartment: seat against the east wall, facing the door side.
  r.tiles(115.95,-33.97,-pi/2,1.45,1.5)
  r.tiles(115.35,-34.69,0,1.2,1.5)
  r.wc(115.95,-34.0,-pi/2)
  r.flare(M.plastic,115.0,0,-34.45,.22,.22);r.flare(M.plastic,115.25,0,-34.48,.1,.11)
  box(M.paper,115.45,.9,-34.665,.13,.13,.05)
  // Basin in the small lobby between them.
  r.basin(115.95,-32.65,-pi/2)
  mirror(r,115.95,1.15,-32.65,-pi/2,.45,.6)
  turn(M.teal,115.8,.84,-32.45,[[.001,0],[.032,0],[.032,.11],[.012,.13],[.012,.16],[.001,.16]])
  // Bath with shower, bucket and toiletries.
  r.tiles(115.95,-31.22,-pi/2,1.68,2.0,'#d8e6ea')
  r.tiles(115.35,-30.38,pi,1.2,.9,'#d8e6ea')
  r.shower(115.95,-31.3,-pi/2)
  r.towel(114.75,1.45,-30.85,pi/2)
  r.stool(115.6,-30.66,M.pale,.3)
  box(M.white,115.62,.3,-30.66,.16,.05,.11);box(M.rose,115.62,.35,-30.66,.09,.03,.06)
  box(M.steel,115.82,1.2,-30.85,.22,.02,.4);for(let i=0;i<3;i++)rod([M.green,M.yellow,M.blue][i],115.82,1.22,-30.97+i*.11,.06,.17)

  // Balcony: two cane chairs, a small table and plants.
  cane(r,111.75,-35.45,pi/2);cane(r,113.0,-35.45,-pi/2)
  r.table(112.37,-35.55,0,.46,.46,.55)
  jug(r,112.3,.55,-35.55)
  r.plant(111.2,-35.75,.95);r.plant(113.4,-35.8,.8)
  for(const [x,c] of [[111.2,M.rose],[113.4,M.yellow]])for(let i=0;i<5;i++)ball(c,x+Math.sin(i*2.4)*.1,.58+(i%3)*.08,-35.75+Math.cos(i*2.4)*.08,.06)
  r.sign(115.18,2.25,-32.06,pi,'Bath','',.45)
  r.sign(115.18,2.25,-33.09,0,'WC','',.4)
 })

 // ---- Meditation Room: a low platform in the north, rows of seats facing it.
 room({id:'meditation',name:'Meditation Room',english:'Hall for silent meditation',b:'e',f:1,rect:[67.45,-33.31,77.03,-16.39],stand:[72.24,-17.35],look:[72.24,-30],
  about:'Everyone sits on a wool mat facing the lamp and the word Arham, and keeps silence.'},r=>{
  const {M,box,rod,soft,ball,turn,put,unit,tube,disc}=r,cx=72.24
  const planks=(c,W,H)=>{const q=W/22;for(let i=0;i<22;i++){c.fillStyle=['#b98a58','#b08050','#c09462','#a9794a'][i%4];c.fillRect(i*q,0,q+1,H);c.fillStyle='#8d6238';c.fillRect(i*q,0,1.5,H);for(let j=(i*97)%180;j<H;j+=210)c.fillRect(i*q,j,q,1.5)}c.strokeStyle='#5d3a1e';c.lineWidth=q*.45;c.strokeRect(q*.2,q*.2,W-q*.4,H-q*.4)}
  r.floor(r.picture(9.1,11.6,planks),cx,.008,-24.1,9.1,11.6)
  // Low platform with a backlit panel behind it.
  box(M.walnut,cx,0,-31.5,3.1,.24,1.25);box(M.teak,cx,.24,-31.5,3.2,.05,1.35);r.solid(cx,-31.5,3.2,1.35)
  r.floor(r.picture(2.4,1.0,(c,W,H)=>{c.fillStyle='#e6dcc6';c.fillRect(0,0,W,H);c.strokeStyle='#8a5a20';c.lineWidth=H*.04;c.strokeRect(H*.08,H*.08,W-H*.16,H*.84)}),cx,.296,-31.45,2.4,1.0)
  for(const i of [-1,1]){box(M.walnut,cx+i*1.18,.29,-32.02,.09,2.4,.09);ball(M.brassy,cx+i*1.18,2.69,-32.02,.14)}
  box(M.walnut,cx,2.58,-32.02,2.45,.11,.11)
  box(halo,cx,.58,-32.07,1.98,1.93,.02)
  box(M.walnut,cx,.64,-32.04,1.84,1.81,.035)
  box(M.walnut,cx,.29,-32.07,1.98,.29,.06)
  r.wall(r.picture(1.76,1.73,(c,W,H)=>{const g=c.createRadialGradient(W/2,H*.45,0,W/2,H*.45,W*.72);g.addColorStop(0,'#fff6da');g.addColorStop(1,'#e8c583');c.fillStyle=g;c.fillRect(0,0,W,H);words(c,'अर्हं',W/2,H*.34,H*.24,'#7a2430','serif');lotus(c,W/2,H*.86,H*.3,'#d9788a','#8a3b46');c.strokeStyle='#a8742c';c.lineWidth=W*.012;c.strokeRect(W*.04,W*.04,W*.92,H-W*.08)}),cx,.68,-32.018,1.76,1.73)
  // Brass lamp in the middle of the platform, small lamps at its sides.
  turn(M.brassy,cx,.29,-31.3,[[.001,0],[.17,0],[.15,.03],[.04,.08],[.028,.3],[.05,.34],[.025,.4],[.025,.52],[.13,.56],[.14,.6],[.11,.59],[.001,.57]])
  ball(halo,cx,.87,-31.3,.05,.11,.05)
  for(const i of [-1,1]){
   bowl(r,M.brassy,cx+i*.45,.29,-31.15,.18);ball(halo,cx+i*.45,.33,-31.15,.035,.07,.035)
   turn(M.copper,cx+i*.85,.29,-31.45,[[.001,0],[.09,0],[.13,.09],[.1,.2],[.05,.25],[.07,.3],[.001,.3]])
   for(let k=0;k<9;k++){const t=k*2.4;ball(k%3?M.leaf:M.white,cx+i*.85+Math.sin(t)*.07,.6+(k%4)*.05,-31.45+Math.cos(t)*.07,.07,.05,.07)}
   // Singing bowls on cushions.
   for(const [dx,d] of [[1.25,.26],[1.32,.17]]){const z=d>.2?-30.95:-31.55;r.turn(M.maroon,cx+i*dx,.29,z,[[.001,0],[.5,0],[.56,.12],[.4,.2],[.001,.2]],d);bowl(r,M.copper,cx+i*dx,.29+d*.2,z,d);rod(M.pale,cx+i*dx+.02,.3+d*.64,z-d*.4,.025,d*.9,pi/2)}
   // Incense stand beside the platform.
   const x=cx+i*1.95;turn(M.brassy,x,0,-30.95,[[.001,0],[.16,0],[.13,.03],[.025,.08],[.02,.6],[.14,.64],[.15,.67],[.001,.65]])
   for(let k=0;k<5;k++){rod(M.walnut,x+(k-2)*.035,.66,-30.95+(k%2)*.03,.006,.24);ball(halo,x+(k-2)*.035,.9,-30.95+(k%2)*.03,.012)}
   r.solid(x,-30.95,.32,.32)
   r.plant(cx+i*2.6,-31.8,1.5,M.clayPot)
  }
  // Teacher's seat in front of the lamp.
  r.turn(M.wool,cx,.29,-30.98,[[.001,0],[.22,0],[.25,.03],[.22,.07],[.001,.07]])
  // Rows of round cushions on wool mats, with a middle aisle.
  const seat=[[.001,0],[.17,0],[.215,.04],[.22,.08],[.19,.125],[.1,.14],[.001,.13]]
  for(let row=0;row<8;row++){const z=-28.9+row*1.35;for(const i of [-1,1])for(let k=0;k<3;k++){const x=cx+i*(1.2+k*1.22),m=(row+k)%2?M.maroon:M.saffron
   box(M.wool,x,.012,z-.02,.72,.018,.82);box(M.jute,x,.03,z-.42,.66,.004,.025);box(M.jute,x,.03,z+.38,.66,.004,.025)
   turn(m,x,.03,z+.08,seat);disc(M.cream,x,.172,z+.08,.07)
   r.solid(x,z+.08,.44,.44)}}
  // Low bookshelves along the side walls.
  for(const [x,a] of [[67.62,pi/2],[76.86,-pi/2]])for(const z of [-27.4,-22.0]){
   r.shelf(x,z,a,1.6,.85,.3,2,M.teak,(h,w,i)=>{r.books(-w/2,h,0,w*(i?.6:.95),.24,i+Math.round(-z))})
   r.place(x,z,a,()=>{bowl(r,M.brassy,-.4,.85,0,.2);r.flare(M.clayPot,.45,.85,0,.16,.14);for(let k=0;k<7;k++){const t=k*2.4;ball(M.leaf,.45+Math.sin(t)*.06,1.0+(k%3)*.04,Math.cos(t)*.05,.09,.07,.09)}})
  }
  // Sheer curtains framing the west windows.
  for(const z of [-29.91,-24.84,-19.11]){for(const i of [-1,1])r.curtain(67.45,z+i*.92,pi/2,.36,.45,2.6,M.white,false);rod(M.brassy,67.505,2.62,z-1.18,.022,2.36,pi/2)}
  // Cloth hangings with a lotus on the plain east wall.
  const hanging=(c,W,H)=>{c.fillStyle='#d98a2b';c.fillRect(0,0,W,H);c.fillStyle='#f3e6c4';c.fillRect(W*.08,H*.05,W*.84,H*.9);for(let i=0;i<8;i++){c.save();c.translate(W/2,H*.5);c.rotate(i*pi/4);lotus(c,0,0,W*.3,i%2?'#d9788a':'#e7b96a','#8a3b46');c.restore()}c.fillStyle='#7a2430';c.beginPath();c.arc(W/2,H*.5,W*.07,0,7);c.fill()}
  for(const z of [-29.91,-24.84,-19.11]){r.wall(r.picture(1.1,1.8,hanging),76.995,.8,z,1.1,1.8,-pi/2);for(const h of [.77,2.6])rod(M.walnut,76.98,h,z-.62,.045,1.24,pi/2)}
  r.frame(67.45,1.45,-27.4,pi/2,1.0,.7,lotusArt('#f2e7cc','#e9a3b0'))
  r.frame(67.45,1.45,-22.0,pi/2,1.0,.7,hills)
  r.frame(77.03,1.45,-27.4,-pi/2,1.0,.7,hills)
  r.frame(77.03,1.45,-22.0,-pi/2,1.0,.7,lotusArt('#f2e7cc','#e9a3b0'))
  // Silence sign and timer clock on the back wall.
  r.clock(72.24,2.45,-16.39,pi)
  r.sign(72.24,1.75,-16.39,pi,'मौन','Please keep silence',1.3)
  r.bench(69.2,-16.65,0,2.2,M.teak)
  for(let i=0;i<5;i++)soft(i%2?M.maroon:M.saffron,68.4+i*.4,.445,-16.65,.34,.09,.34,0,0,.04)
  r.plant(67.85,-16.8,1.3);r.plant(74.6,-16.75,1.3)
  for(const x of [69.3,75.2])for(const z of [-28,-20.5])r.fan(x,z)
  for(const z of [-30,-24.8,-19.6]){r.tubeLight(67.45,2.95,z+2.6,pi/2);r.tubeLight(77.03,2.95,z+2.6,-pi/2)}

  // Ante room: shoe rack under the windows, mat store on the east wall.
  r.shelf(73.65,-37.72,0,3.4,.8,.34,2,M.pale,(h,w)=>{for(let i=0;i<9;i++){const x=-w/2+.2+i*(w-.4)/8;if((i*5+Math.round(h*7))%4){const m=[M.dark,M.maroon,M.blue,M.jute,M.walnut][(i+Math.round(h*10))%5];for(const s of [-1,1])soft(m,x+s*.065,h,0,.1,.05,.26,0,0,.025)}}})
  r.shelf(76.82,-35.3,-pi/2,2.2,1.8,.42,3,M.teak,(h,w,i)=>{for(let k=0;k<7;k++){const x=-w/2+.15+k*(w-.3)/6,m=[M.wool,M.teal,M.saffron,M.maroon][(k+i)%4];if(i<2){rod(m,x,h+.09,-.18,.18,.36,pi/2)}else r.turn(k%2?M.maroon:M.saffron,x,h,0,seat,.62)}})
  r.bench(74.9,-33.72,pi,1.6)
  r.sign(73.66,1.75,-37.93,0,'Footwear and mats','Please leave shoes here',1.1)
  r.rug(72.6,-35.6,2.4,1.5)
  r.fan(74.6,-35.7)
  r.tubeLight(76.0,2.7,-37.96,0)
  // Two small WC rooms off the ante room.
  for(const z of [-36.86,-34.45]){
   r.wc(67.45,z+(z<-36?.35:-.35),pi/2)
   r.basin(69.0,z<-36?-37.96:-33.46,z<-36?0:pi)
   r.tiles(67.45,z,pi/2,2.1,1.5)
   r.bucket(67.75,z<-36?-37.6:-33.8)
  }
 })

 // ---- Naturotherapy Room: a nature cure hall in zones.
 room({id:'naturotherapy',name:'Naturotherapy Room',english:'Nature cure hall',b:'e',f:2,rect:[67.45,-33.3,86.82,-16.38],stand:[73.6,-19.9],look:[78.2,-30],
  about:'Nature cure uses earth, water, sun, air and rest: mud packs, baths, massage, yoga and fresh juice each have a corner.'},r=>{
  const {M,box,rod,soft,ball,turn,tube,disc,put,unit,taper,flare}=r
  const pots=(x,h,z,n,step)=>{for(let i=0;i<n;i++){const u=x+i*step,m=[M.green,M.yellow,M.red,M.jute,M.saffron][i%5];rod(m,u,h,z,.11,.14);rod(M.brassy,u,h+.14,z,.085,.03)}}
  const trolley=(x,z)=>{for(const i of [-1,1])for(const j of [-1,1])rod(M.chrome,x+i*.2,0,z+j*.16,.025,.74);for(const h of [.25,.72])box(M.steel,x,h,z,.46,.02,.38);for(let i=0;i<4;i++){rod(i%2?M.copper:M.green,x-.15+i*.1,.74,z-.07,.06,.15);rod(M.black,x-.15+i*.1,.89,z-.07,.03,.03)}soft(M.cotton,x,.74,z+.09,.34,.09,.16,0,0,.02);soft(M.sky,x,.27,z,.36,.12,.28,0,0,.02);r.solid(x,z,.46,.38)}

  // Mud therapy: three slabs, heads to the west wall.
  for(const z of [-32.4,-29.9,-27.5]){
   r.table(68.6,z,0,1.95,.8,.6,M.pale,M.teak)
   soft(mud,68.65,.6,z,1.75,.07,.66,0,0,.03);soft(M.cotton,67.93,.66,z,.34,.09,.5,0,0,.04);soft(M.sage,69.25,.665,z,.5,.035,.7,0,0,.015)
   r.stool(69.95,z-.1,M.teak,.42);bowl(r,M.clayPot,69.95,.42,z-.1,.3);disc(mud,69.95,.515,z-.1,.24);rod(M.pale,69.98,.51,z-.1,.02,.24,0,-.7)
  }
  screen(r,68.75,-31.15,0,2.4);screen(r,68.75,-28.7,0,2.4)
  r.sign(67.45,1.95,-31.6,pi/2,'Mud therapy','Earth cools and draws out heat',1.3)
  screen(r,69.3,-26.2,0,3.3,M.sage)

  // Water therapy: stone hip baths and foot baths.
  const tub=[[.001,0],[.26,0],[.38,.34],[.42,.38],[.42,.42],[.37,.43],[.33,.36],[.24,.09],[.001,.08]]
  for(const z of [-25.3,-23.0]){
   turn(M.steel,68.25,0,z,tub);disc(M.water,68.25,.33,z,.64);r.solid(68.25,z,.82,.82)
   r.stool(68.2,z+.75,M.pale,.45);soft(M.sky,68.2,.45,z+.75,.3,.08,.26,0,0,.02)
  }
  screen(r,68.35,-24.15,0,1.6)
  for(const z of [-25.0,-23.8,-22.6]){
   turn(stone,71.3,0,z,[[.001,0],[.23,0],[.29,.18],[.3,.23],[.25,.23],[.22,.08],[.001,.06]]);disc(M.water,71.3,.17,z,.46);r.solid(71.3,z,.56,.56)
   for(let i=0;i<5;i++){const t=i*2.3+z;ball(M.rose,71.3+Math.sin(t)*.14,.165,z+Math.cos(t)*.14,.045,.02,.045)}
   cane(r,70.65,z,pi/2)
  }
  r.sign(67.45,1.95,-26.0,pi/2,'Water therapy','Hip baths and foot baths',1.3)
  screen(r,69.3,-21.3,0,3.3,M.sage)

  // Herb and juice counter in the south west.
  box(M.walnut,69.9,0,-17.95,3.0,.94,.55);box(M.pale,69.9,.94,-17.95,3.16,.05,.66);for(let i=0;i<5;i++)box(M.teak,68.7+i*.6,.12,-18.235,.5,.7,.02);r.solid(69.9,-17.95,3.16,.66)
  for(const [x,m] of [[68.7,M.green],[69.15,M.saffron],[69.6,M.rose]]){rod(m,x,.99,-17.95,.15,.22);rod(M.water,x,1.21,-17.95,.15,.03);rod(M.steel,x,1.24,-17.95,.17,.025)}
  bowl(r,M.clayPot,70.35,.99,-17.95,.42);for(let i=0;i<9;i++){const t=i*2.4;ball([M.yellow,M.green,M.red,M.saffron][i%4],70.35+Math.sin(t)*.1,1.05+(i%3)*.035,-17.95+Math.cos(t)*.09,.09)}
  for(let i=0;i<5;i++)flare(M.steel,70.8+i*.11,.99,-18.05,.065,.1)
  box(M.steel,71.15,.99,-17.85,.22,.1,.2);rod(M.chrome,71.15,1.09,-17.85,.14,.2);rod(M.black,71.15,1.29,-17.85,.15,.05)
  for(const x of [68.8,69.9,71.0]){flare(M.iron,x,0,-18.75,.3,.03);rod(M.chrome,x,0,-18.75,.045,.62);rod(M.teak,x,.62,-18.75,.34,.06);r.solid(x,-18.75,.32,.32)}
  r.shelf(69.9,-16.56,pi,3.2,2.1,.3,5,M.teak,(h,w,i)=>{if(i>1)pots(-w/2+.1,h,0,17,(w-.2)/16);else for(let k=0;k<7;k++)soft(k%2?M.jute:M.sage,-w/2+.25+k*(w-.5)/6,h,0,.3,.22,.2,0,0,.07)})
  r.sign(69.9,2.35,-16.38,pi,'Herbs and fresh juice','',1.7)

  // Five elements on the north wall, between the two doors.
  const element=(name,en,bg,fg,draw)=>(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=fg;c.lineWidth=W*.025;c.strokeRect(W*.05,W*.05,W*.9,H-W*.1);c.lineWidth=W*.04;c.lineCap='round';c.fillStyle=fg;draw(c,W,H);words(c,name,W/2,H*.7,H*.13,fg,'serif');words(c,en,W/2,H*.86,H*.085,fg)}
  const waves=(c,W,H,y0)=>{for(let j=0;j<3;j++){c.beginPath();for(let i=0;i<=20;i++){const x=W*(.22+i*.028),y=H*(y0+j*.1)+Math.sin(i*.9)*H*.03;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}}
  const elements=[
   element('पृथ्वी','Earth','#ead9b8','#6d4424',(c,W,H)=>{for(const [x,y,s] of [[.4,.45,.24],[.64,.45,.17]]){c.beginPath();c.moveTo(W*(x-s),H*y);c.lineTo(W*x,H*(y-s*1.3));c.lineTo(W*(x+s),H*y);c.fill()}}),
   element('जल','Water','#d5e9f0','#1f5d80',(c,W,H)=>waves(c,W,H,.2)),
   element('अग्नि','Fire','#f9e0c0','#b0461c',(c,W,H)=>{c.beginPath();c.moveTo(W*.5,H*.12);c.bezierCurveTo(W*.78,H*.3,W*.74,H*.52,W*.5,H*.54);c.bezierCurveTo(W*.24,H*.52,W*.28,H*.34,W*.4,H*.28);c.quadraticCurveTo(W*.5,H*.32,W*.5,H*.12);c.fill()}),
   element('वायु','Air','#e4efe6','#2f6f55',(c,W,H)=>{for(const [y,l,s] of [[.2,.66,1],[.33,.76,1],[.46,.6,-1]]){c.beginPath();c.moveTo(W*.2,H*y);c.lineTo(W*l,H*y);c.arc(W*l,H*(y-.04*s),H*.04,pi/2*s,-pi/2*s,s>0);c.stroke()}}),
   element('आकाश','Space','#26355e','#f4e6b6',(c,W,H)=>{for(let i=0;i<14;i++){c.beginPath();c.arc(W*(.18+(i*37%64)/100),H*(.12+(i*53%42)/100),W*(.012+i%3*.008),0,7);c.fill()}c.beginPath();c.arc(W*.5,H*.33,H*.1,0,7);c.stroke()})]
  elements.forEach((d,i)=>r.frame(73.3+i*1.55,1.05,-33.3,0,1.05,1.3,d))
  r.sign(76.4,2.65,-33.3,0,'प्राकृतिक चिकित्सा','Nature cure: the five elements',3.4)
  // Herb pots on low stands below the charts.
  for(let i=0;i<4;i++){const x=74.08+i*1.55;box(M.teak,x,.4,-33.05,.5,.04,.34);for(const s of [-1,1])box(M.walnut,x+s*.2,0,-33.05,.05,.4,.3);flare(M.clayPot,x,.44,-33.05,.26,.2);for(let k=0;k<11;k++){const t=k*2.4;ball(M.leaf,x+Math.sin(t)*.09,.64+(k%4)*.045,-33.05+Math.cos(t)*.08,.1,.07,.1)}r.solid(x,-33.05,.5,.34)}

  // Acupressure path of pebbles with a hand rail on each side.
  const px=76.4,z0=-31.4,z1=-27.0
  box(stone,px,0,(z0+z1)/2,1.0,.025,z1-z0);box(mud,px,.025,(z0+z1)/2,.82,.006,z1-z0-.18)
  const pebble=[stuff(0x8d8a84),stuff(0xc9bfae),stuff(0x6b6660),stuff(0xa87f62)]
  for(let j=0;j<34;j++)for(let i=0;i<6;i++){const k=j*7+i*3;put(unit.taper,pebble[k%4],px-.34+i*.136+((k%5)-2)*.008,.03,z0+.16+j*.123+(i%2)*.05,.085+(k%3)*.012,.028,.095+(k%4)*.008)}
  for(const s of [-1,1]){const x=px+s*.6;for(let z=z0+.1;z<=z1;z+=1.4)rod(M.steel,x,0,z,.04,.92);rod(M.teak,x,.92,z0,.06,z1-z0,pi/2);r.solid(x,(z0+z1)/2,.08,z1-z0)}
  r.floor(r.picture(1.3,.45,(c,W,H)=>{c.fillStyle='#174d46';c.fillRect(0,0,W,H);words(c,'Acupressure path',W/2,H/2,H*.36,'#fbf3df')}),px,.012,z1+.38,1.3,.45)

  // Relaxation loungers for breathing and rest.
  for(const z of [-30.9,-29.2,-27.5]){
   r.place(73.0,z,pi/2,()=>{for(const i of [-1,1]){box(M.teak,i*.33,0,.55,.05,.34,.05);box(M.teak,i*.33,0,-.45,.05,.34,.05);box(M.teak,i*.33,.34,.05,.05,.05,1.3)}soft(M.wool,0,.36,.2,.6,.08,.95,0,0,.03);soft(M.wool,0,.52,-.5,.6,.09,.72,0,.85,.03);soft(M.sage,0,.74,-.66,.4,.1,.2,0,.85,.04);soft(M.saffron,0,.45,.45,.62,.03,.3,0,0,.012);r.solid(0,-.05,.72,1.5)})
   if(z<-28){r.stool(73.0,z+.85,M.pale,.4);flare(M.steel,73.0,.4,z+.85,.07,.1)}
  }
  // The naturopath's consulting table, with a weighing scale.
  r.table(79.6,-29.3,0,1.3,.75)
  r.officeChair(79.6,-30.05,0);r.chair(79.25,-28.55,pi);r.chair(79.95,-28.55,pi)
  box(M.paper,79.5,.752,-29.45,.24,.004,.32,.1);rod(M.blue,79.68,.758,-29.42,.012,.14,pi/2);r.books(79.95,.75,-29.3,.25,.22,8);flare(M.clayPot,79.1,.75,-29.3,.14,.13);for(let k=0;k<7;k++){const t=k*2.4;ball(M.leaf,79.1+Math.sin(t)*.05,.88+(k%3)*.035,-29.3+Math.cos(t)*.05,.08,.06,.08)}
  box(M.white,81.0,0,-29.3,.34,.06,.42);rod(M.chrome,81.0,.06,-29.46,.035,1.05);box(M.white,81.0,1.1,-29.46,.22,.13,.07);r.solid(81.0,-29.3,.34,.42)

  // Rest and foot rollers in the middle of the hall.
  r.rug(76.4,-23.3,3.8,3.0,(c,W,H)=>{c.fillStyle='#dcc9a0';c.fillRect(0,0,W,H);c.strokeStyle='#2d6e6a';c.lineWidth=W*.03;c.strokeRect(W*.04,W*.04,W*.92,H-W*.08);for(let i=0;i<5;i++){c.beginPath();c.arc(W/2,H/2,W*(.05+i*.045),0,7);c.lineWidth=W*.008;c.stroke()}})
  for(const s of [-1,1]){const x=76.4+s*1.55,a=-s*pi/2
   r.bench(x,-23.3,a,2.0,M.teak)
   for(const z of [-23.95,-23.3,-22.65]){soft(M.sage,x,.445,z,.4,.07,.52,0,0,.03)
    const u=x-s*.55;box(M.walnut,u,0,z,.3,.05,.36);for(let k=0;k<4;k++){rod(M.pale,u-.09+k*.06,.075,z-.14,.05,.28,pi/2);for(const q of [-.08,0,.08])rod(M.walnut,u-.09+k*.06,.075,z+q,.062,.018,pi/2)}r.solid(u,z,.3,.36)}}
  r.table(76.4,-23.3,0,.8,.8,.45,M.pale,M.teak);jug(r,76.25,.45,-23.4);bowl(r,M.brassy,76.55,.45,-23.1,.26);for(let i=0;i<6;i++){const t=i*1.05;ball(M.rose,76.55+Math.sin(t)*.07,.53,-23.1+Math.cos(t)*.07,.05,.025,.05)}

  // Reception desk facing the doors, with waiting benches behind the visitor.
  r.desk(75.6,-18.75,0,1.8,.7)
  r.officeChair(75.55,-19.45,0)
  r.monitor(75.2,.74,-18.65,pi)
  r.books(75.85,.738,-18.7,.4,.28,5);box(M.paper,76.0,.738,-18.95,.22,.004,.3,-.2)
  r.floor(r.picture(.5,.14,(c,W,H)=>{c.fillStyle='#174d46';c.fillRect(0,0,W,H);words(c,'Reception',W/2,H/2,H*.55,'#fbf3df')}),75.55,.76,-18.5,.5,.14)
  r.bench(75.5,-16.66,pi,2.4)
  for(const x of [74.7,75.5,76.3])soft(M.teal,x,.445,-16.66,.66,.08,.38,0,0,.03)
  r.frame(75.5,1.2,-16.38,pi,1.5,.9,hills)
  r.plant(73.9,-16.75,1.3);r.plant(77.1,-16.75,1.3)

  // Massage tables, heads to the east wall.
  for(const z of [-32.3,-29.9,-27.5]){
   r.place(85.55,z,0,()=>{for(const i of [-1,1])for(const j of [-1,1])box(M.walnut,i*.82,0,j*.27,.07,.66,.07);box(M.walnut,0,.22,0,1.7,.04,.4);box(M.teak,0,.62,0,1.9,.07,.7);soft(M.teal,0,.69,0,1.88,.09,.68,0,0,.04);soft(M.cotton,.72,.775,0,.3,.09,.46,0,0,.04);soft(M.cotton,-.35,.77,0,.8,.035,.7,0,0,.015);r.solid(0,0,1.9,.7)})
   trolley(84.0,z-.62)
  }
  screen(r,85.6,-31.1,0,2.3);screen(r,85.57,-28.7,0,2.3);screen(r,84.9,-26.3,0,3.7,M.sage)
  r.sign(86.82,1.95,-29.9,-pi/2,'Massage','Oil massage by trained helpers',1.3)

  // Hydrotherapy tub with a step.
  r.place(85.9,-24.2,0,()=>{for(const i of [-1,1]){box(M.ceramic,i*.45,0,0,.1,.62,2.0);box(M.ceramic,0,0,i*.95,.8,.62,.1)}box(M.ceramic,0,0,0,.8,.14,1.8);box(M.water,0,.14,0,.79,.36,1.79);for(let i=0;i<8;i++)ball(M.cotton,Math.sin(i*2.4)*.25,.485,Math.cos(i*1.7)*.6,.08,.035,.08);rod(M.chrome,0,.62,-.95,.04,.18);tube(M.chrome,[[0,.8,-.95],[0,.83,-.86],[0,.76,-.8]],.02);box(M.pale,-.7,0,.2,.34,.2,.8);r.solid(0,0,1.0,2.0);r.solid(-.7,.2,.34,.8)})
  r.towel(86.82,1.55,-22.8,-pi/2)
  // Steam cabinets with a head opening.
  for(const [x,z] of [[84.3,-25.4],[85.9,-22.0]]){
   box(M.pale,x,0,z,.85,1.15,.85);for(const i of [-1,1])box(M.teak,x+i*.3,.08,z,.1,1.0,.87);box(M.teak,x,1.15,z,.91,.06,.91)
   rod(M.black,x,1.21,z,.28,.008);tube(M.cotton,[[x-.17,1.225,z],[x,1.23,z+.17],[x+.17,1.225,z],[x,1.23,z-.17],[x-.17,1.225,z]],.035)
   box(M.walnut,x-.44,.1,z,.02,.95,.6);ball(M.brassy,x-.465,.62,z+.2,.05);r.solid(x,z,.91,.91)
   r.stool(x-.85,z,M.teak,.45)
  }
  r.sign(86.82,1.95,-22.415,-pi/2,'Steam and tub bath','',1.1)

  // Sun and colour therapy: a couch behind a frame of coloured glass.
  r.place(80.9,-22.7,0,()=>{for(const i of [-1,1])for(const j of [-1,1])box(M.teak,i*.85,0,j*.3,.07,.4,.07);box(M.teak,0,.4,0,1.9,.07,.76);soft(M.wool,0,.47,0,1.86,.1,.72,0,0,.04);soft(M.cotton,-.7,.56,0,.34,.1,.5,0,0,.04);r.solid(0,0,1.9,.76)
   const glass=[0xe4574a,0xf0962e,0xf6d33c,0x59b25f,0x4c9fd8,0x5a63c0,0x9a62b8]
   for(const i of [-1,1])box(M.walnut,i*1.12,0,-.68,.07,2.1,.07);box(M.walnut,0,2.1,-.68,2.31,.07,.07);box(M.walnut,0,.9,-.68,2.2,.05,.05)
   glass.forEach((g,i)=>box(glassLit(g),-.93+i*.31,.95,-.68,.27,1.15,.012))
   r.sign(0,2.3,-.69,0,'Sun and colour therapy','',1.7);r.sign(0,2.3,-.71,pi,'Sun and colour therapy','',1.7)
   for(const i of [-1,1])box(M.walnut,i*1.12,0,-.68,.08,.05,.45);r.solid(0,-.68,2.3,.12)})

  // Yoga mats facing a teacher, wall bars on the south wall.
  const mats=[M.teal,M.saffron,M.blue,M.maroon,M.sage]
  for(let i=0;i<5;i++){const x=80.4+i*1.3;box(mats[i],x,.006,-18.5,.68,.014,1.75);soft(M.cotton,x,.022,-19.15,.36,.07,.22,0,0,.03)}
  box(M.wool,83.0,.006,-20.6,1.5,.016,.8);box(M.jute,83.0,.02,-20.6,.7,.02,.55)
  for(const x of [80.2,81.7,83.2,84.7]){for(const s of [-1,1])box(M.teak,x+s*.45,0,-16.46,.08,2.45,.14);for(let k=0;k<12;k++)rod(M.pale,x-.45,.22+k*.19,-16.49,.04,.9,0,-pi/2);r.solid(x,-16.47,1.0,.18)}
  for(let i=0;i<3;i++){const x=86.45,z=-18.6+i*.28;rod(mats[i],x,0,z,.17,.68);r.solid(x,z,.18,.18)}
  screen(r,85.0,-21.45,0,3.4)
  r.sign(86.82,1.95,-18.2,-pi/2,'योग','Yoga practice',1.1)

  r.plant(67.9,-18.8,1.5);r.plant(67.9,-33.0,1.5);r.plant(86.35,-33.0,1.5);r.plant(86.35,-16.85,1.5)
  for(const x of [72.5,79.6]){for(const z of [-32.0,-28.2,-20.9])r.fan(x,z)}
  r.fan(84.0,-28.6);r.fan(72.8,-23.4);r.fan(84.0,-19.0)
  for(const z of [-26.3,-21.0]){r.tubeLight(67.45,2.8,z,pi/2);r.tubeLight(86.82,2.8,z,-pi/2)}
  r.clock(69.0,2.3,-33.3,0)
  for(const z of [-29.57,-24.17,-18.77])for(const i of [-1,1])r.curtain(67.45,z+i*.93,pi/2,.36,.75,2.6,M.cream,false)
  for(const z of [-27.83,-24.24,-20.59])for(const i of [-1,1])r.curtain(86.82,z+i*.93,-pi/2,.36,.75,2.6,M.cream,false)
  for(const z of [-29.57,-24.17,-18.77])rod(M.brassy,67.505,2.62,z-1.18,.022,2.36,pi/2)
  for(const z of [-27.83,-24.24,-20.59])rod(M.brassy,86.765,2.62,z-1.18,.022,2.36,pi/2)
 })

 // ---- Doctors Room: a home for the resident doctor.
 room({id:'doctors',name:'Doctors Room',english:'Home of the resident doctor',b:'e',f:2,rect:[67.41,1.0,72.18,10.36],stand:[71.15,2.1],look:[68.9,5.9],
  about:'The resident doctor lives here, with a study desk, a small kitchen shelf and a bath and WC at the south end.'},r=>{
  const {M,box,rod,soft,ball,turn,tube,disc,flare}=r
  r.rug(69.45,3.15,2.0,2.2)
  // Sitting corner in the north west.
  r.place(67.82,3.15,pi/2,()=>{for(const i of [-1,1])for(const j of [-1,1])box(M.walnut,i*.82,0,j*.32,.07,.14,.07);box(M.walnut,0,.14,0,1.8,.14,.76);for(const i of [-1,1]){soft(M.teal,i*.39,.28,.04,.76,.16,.66,0,0,.06);soft(M.teal,i*.39,.42,-.27,.76,.46,.17,0,-.1,.07);soft(M.teal,i*.84,.28,0,.14,.33,.76,0,0,.05)}soft(M.saffron,-.52,.45,-.1,.34,.32,.12,.2,-.15,.05);soft(M.cream,.52,.45,-.1,.34,.32,.12,-.2,-.15,.05);r.solid(0,0,1.82,.78)})
  r.table(69.0,3.15,pi/2,.9,.5,.42)
  box(M.paper,68.98,.42,3.0,.24,.012,.32,.2);flare(M.ceramic,69.05,.42,3.4,.07,.08);flare(M.ceramic,68.92,.42,3.5,.07,.08);r.books(68.85,.42,2.82,.2,.04,9)
  r.frame(67.41,1.35,3.15,pi/2,1.2,.75,hills)
  // Bed with its head on the west wall.
  r.bed(68.43,5.7,pi/2,1.2,2.0,M.blue)
  r.table(67.63,4.72,0,.4,.4,.5);lamp(r,67.6,.5,4.68)
  r.table(67.63,6.68,0,.4,.4,.5);jug(r,67.56,.5,6.62)
  r.frame(67.41,1.4,5.7,pi/2,.8,.55,lotusArt('#f2e7cc','#d9788a'))
  r.rug(69.7,5.7,.7,1.6)
  // Study desk on the east wall.
  r.desk(71.85,4.9,pi/2,1.35,.65)
  r.chair(71.17,4.9,pi/2,M.maroon)
  lamp(r,71.95,.74,4.38)
  r.books(71.7,.738,5.3,.35,.25,4)
  box(M.black,71.75,.756,4.85,.26,.016,.36);box(M.screen,71.89,.75,4.85,.014,.24,.36,0,0,-.2)
  box(M.paper,71.67,.756,4.55,.2,.004,.28,.25)
  // Bookshelf of medical books.
  r.shelf(72.0,6.55,-pi/2,1.3,2.0,.32,5,M.walnut,(h,w,i)=>{if(i===4){bowl(r,M.brassy,-.3,h,0,.22);box(M.white,.25,h,0,.3,.2,.2);box(M.red,.25,h+.07,.103,.1,.03,.004);box(M.red,.25,h+.035,.103,.03,.1,.004)}else r.books(-w/2,h,0,w*(i%2?.75:.97),.26,i+11)})
  // Certificates above the desk.
  const cert=title=>(c,W,H)=>{c.fillStyle='#fbf6e6';c.fillRect(0,0,W,H);c.strokeStyle='#a8742c';c.lineWidth=W*.02;c.strokeRect(W*.05,W*.05,W*.9,H-W*.1);words(c,'CERTIFICATE',W/2,H*.24,H*.12,'#7a2430');words(c,title,W/2,H*.45,H*.1,'#222');c.fillStyle='#9a9388';for(let i=0;i<2;i++)c.fillRect(W*.2,H*(.6+i*.09),W*.6,H*.015);c.fillStyle='#c0392b';c.beginPath();c.arc(W*.78,H*.8,H*.08,0,7);c.fill()}
  ;['Naturopathy','Yoga therapy','Medicine'].forEach((t,i)=>r.frame(72.18,1.45,4.3+i*.55,-pi/2,.42,.32,cert(t)))
  r.clock(72.18,2.35,4.9,-pi/2)
  // Coat hooks with a white coat and a stethoscope.
  box(M.walnut,72.16,1.75,2.5,.04,.09,.8);for(const z of [2.2,2.5,2.8])ball(M.brassy,72.12,1.75,z,.05)
  soft(M.white,72.09,.8,2.3,.09,.92,.4,0,0,.04);for(const s of [-1,1])soft(M.white,72.07,.95,2.3+s*.22,.08,.72,.1,0,0,.035);box(M.grey,72.043,.85,2.3,.004,.8,.012);box(M.grey,72.042,1.12,2.19,.004,.12,.1)
  tube(M.black,[[72.07,1.77,2.76],[72.06,1.45,2.7],[72.07,1.16,2.8],[72.06,1.45,2.9],[72.07,1.77,2.84]],.009);ball(M.chrome,72.06,1.1,2.8,.055,.055,.03)
  // Kitchen shelf with a kettle on the south partition.
  r.place(68.2,7.97,pi,()=>{box(M.walnut,0,0,0,1.5,.84,.38);box(M.pale,0,.84,0,1.58,.035,.44);for(let i=0;i<3;i++){box(M.teak,-.5+i*.5,.08,.195,.46,.7,.015);ball(M.brassy,-.5+i*.5+.16,.45,.215,.03)}r.solid(0,0,1.58,.44)
   turn(M.steel,-.5,.875,0,[[.001,0],[.09,0],[.1,.02],[.085,.16],[.04,.2],[.02,.22],[.001,.22]]);tube(M.black,[[-.58,.94,0],[-.65,1.0,0],[-.6,1.07,0],[-.52,1.06,0]],.012)
   for(let i=0;i<3;i++){rod(M.steel,-.15+i*.16,.875,-.08,.12,.15);rod([M.green,M.red,M.yellow][i],-.15+i*.16,1.025,-.08,.125,.03)}
   for(let i=0;i<3;i++)flare(M.ceramic,.42+i*.1,.875,.06,.07,.085)
   bowl(r,M.clayPot,.55,.875,-.08,.22)
   box(M.teak,0,1.5,-.11,1.4,.028,.2);for(let i=0;i<6;i++)rod(i%2?M.jute:M.copper,-.55+i*.22,1.53,-.11,.13,.17)})
  // Wardrobe in its niche beside the washing lobby.
  r.cupboard(71.435,8.48,pi,1.46,2.3,.55,M.teak,3)
  r.plant(67.75,1.4,1.2)
  r.plant(71.85,7.6,1.0)
  r.fan(70.6,4.4)
  r.tubeLight(67.41,2.7,4.4,pi/2)
  r.tubeLight(72.18,2.7,3.0,-pi/2)

  // Basin in the washing lobby.
  r.basin(70.15,10.33,pi,M.walnut)
  mirror(r,69.0,1.15,9.44,pi/2,.5,.65)
  r.towel(70.59,1.45,9.95,-pi/2)
  turn(M.teal,70.36,.84,10.16,[[.001,0],[.032,0],[.032,.11],[.012,.13],[.012,.16],[.001,.16]])
  // Bath: shower, bucket, geyser and tiles.
  r.tiles(67.41,9.32,pi/2,2.08,2.0,'#d8e6ea')
  r.tiles(68.16,8.27,0,1.49,1.5,'#d8e6ea')
  r.tiles(68.16,10.36,pi,1.49,.9,'#d8e6ea')
  r.shower(67.41,9.55,pi/2)
  box(M.white,67.54,2.15,8.65,.24,.42,.4);box(M.red,67.665,2.25,8.65,.008,.03,.03)
  r.stool(68.6,10.05,M.pale,.3);box(M.white,68.6,.3,10.05,.15,.05,.11)
  // WC.
  r.tiles(71.43,10.36,pi,1.5,.9)
  r.tiles(72.18,9.61,-pi/2,1.5,1.5)
  r.wc(71.55,10.36,pi)
  r.bucket(70.95,10.05)
  box(M.paper,72.155,.9,9.7,.05,.13,.13)
  r.sign(68.93,2.25,8.64,pi/2,'Bath','',.5)
 })
}
