// Food wing: dining hall, kitchen, grain store, wash-up, alms table, toilets and trust office.
{
 // Vessels. All stand with their base at height h.
 // Steel plate with a turned rim, 30 cm across. With `a` it carries a meal: rotli, dal, a green vegetable and rice, turned by a.
 const PLATE=[[0,.004],[.112,.004],[.122,.007],[.134,.021],[.146,.024],[.150,.022],[.139,.016],[.128,0],[0,0]],BOWL=[[0,.005],[.026,.005],[.035,.014],[.0405,.036],[.0435,.0375],[.0425,.033],[.037,.010],[.028,0],[0,0]],CUP=[[0,.004],[.027,.004],[.0335,.106],[.0355,.110],[.0355,.107],[.029,0],[0,0]],JUG=[[0,0],[.070,0],[.076,.006],[.078,.05],[.070,.125],[.056,.180],[.055,.215],[.062,.236],[.059,.236],[.052,.214],[0,.2]]
 // Food is drawn once and kept: speckled discs and mounds.
 const speckled=(base,spots,n,lo,hi,rough)=>stuff(0xffffff,{rough,map:texture(128,128,c=>{let s=n*77+5;const next=()=>(s=s*16807%2147483647)/2147483647;c.fillStyle=base;c.fillRect(0,0,128,128);for(let i=0;i<n;i++){c.fillStyle=spots[i%spots.length];c.globalAlpha=.25+.6*next();c.beginPath();c.ellipse(next()*128,next()*128,lo+next()*(hi-lo),lo+next()*(hi-lo)*.6,next()*3.2,0,7);c.fill()}c.globalAlpha=1})})
 const FOOD={rotli:speckled('#d9b27c',['#8a5526','#b98246','#efd3a4','#6d3f1c'],70,1.5,7,.9),dal:speckled('#cf9420',['#e6b53c','#b5790f','#4f7a24'],60,1,3.5,.22),sabzi:speckled('#3f6a1f',['#6d9a35','#28480f','#8fb04a','#c9b03a'],150,2,6,.45),rice:speckled('#f1ead9',['#ffffff','#d8ccb0','#e6dcc4'],420,1,3,.7)}
 const meals=(s=>()=>(s=s*16807%2147483647)/2147483647)(90210)
 const thali=(r,x,h,z,a)=>{const {M}=r,o=a===undefined?0:a;r.rest(x,h,z,.40);r.rest(x+.19,h,z-.08,.13)
  r.place(x,z,o,()=>{
   r.turn(M.steel,0,0,0,PLATE);for(const u of [-.062,.03])r.turn(M.steel,u,.006,-.066,BOWL)
   if(a===undefined)return
   r.disc(FOOD.dal,-.062,.034,-.066,.078);r.dome(FOOD.sabzi,.03,.026,-.066,.076,.018)
   for(let i=0;i<2+(meals()>.5);i++)r.put(r.unit.rod,FOOD.rotli,-.035+meals()*.008,.0055+i*.0032,.048+meals()*.008,.125,.0028,.119,meals()*6)
   r.dome(FOOD.rice,.072,.005,.03,.08,.030);r.dome(FOOD.rice,.058,.005,.048,.055,.022)},h)
  r.turn(M.steel,x+.19,h,z-.08,CUP)}
 const pot=(r,x,h,z,d,t,m,lid=true)=>{const {M,flare,rod,dome,ball,disc}=r;flare(m,x,h,z,d*.96,t*.22);rod(m,x,h+t*.22,z,d*.96,t*.72);rod(m,x,h+t*.94,z,d*1.07,t*.06);for(const i of [-1,1])r.box(m,x+i*d*.56,h+t*.76,z,d*.1,.022,d*.26)
  if(lid){dome(m,x,h+t,z,d,d*.12);ball(M.dark,x,h+t+d*.11,z,d*.09)}else disc(M.dark,x,h+t+.003,z,d*.9)}
 const kadhai=(r,x,h,z,d,food)=>{const {M,flare,rod,disc}=r;flare(M.iron,x,h,z,d,d*.27);rod(M.iron,x,h+d*.27,z,d*1.05,.014);disc(food,x,h+d*.27+.016,z,d*.88);for(const i of [-1,1])r.box(M.iron,x+i*d*.57,h+d*.25,z,.09,.022,.09)}
 const ladle=(r,x,h,z,a)=>r.place(x,z,a,()=>{r.box(r.M.steel,0,0,.02,.022,.012,.36);r.flare(r.M.steel,0,0,-.2,.11,.045)},h)
 const jug=(r,x,h,z)=>{const {M}=r;r.rest(x+.01,h,z,.27,.25);r.turn(M.steel,x,h,z,JUG);r.tube(M.steel,HANDLE.map(([u,v])=>[x+u,h+v,z]),.0065)}
 const HANDLE=[[.055,.212],[.092,.214],[.108,.17],[.100,.105],[.073,.082]]
 const jar=(r,x,h,z,fill,t=.24,d=.15)=>{const {M,rod}=r;rod(fill,x,h,z,d,t*.82);rod(M.tile,x,h+t*.82,z,d*.96,t*.14);rod(M.steel,x,h+t*.96,z,d*.72,.03)}
 // Words on a painted board. Lines are [text, size as a share of the height, height on the board].
 const words=(bg,ink,lines,edge='#e0b25a')=>(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=edge;c.lineWidth=Math.max(3,H*.02);c.strokeRect(H*.04,H*.04,W-H*.08,H-H*.08);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';for(const [s,k,y] of lines){c.font=`600 ${H*k}px Georgia`;c.fillText(s,W/2,H*y,W*.9)}}
 // A lotus picture with a line of text under it.
 const lotus=(text,bg='#f3e6c8')=>(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.save();c.translate(W/2,H*.58);for(const [i,col] of [[-3,'#c2566e'],[3,'#c2566e'],[-2,'#d46c82'],[2,'#d46c82'],[-1,'#e38a9b'],[1,'#e38a9b'],[0,'#f0a7b4']]){c.save();c.rotate(i*.42);c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(H*.14,-H*.2,0,-H*.4);c.quadraticCurveTo(-H*.14,-H*.2,0,0);c.fill();c.restore()}c.fillStyle='#3f7433';c.fillRect(-W*.22,0,W*.44,H*.03);c.restore();c.fillStyle='#7a2430';c.textAlign='center';c.textBaseline='middle';c.font=`600 ${H*.14}px Georgia`;c.fillText(text,W/2,H*.82,W*.9)}
 // A looking glass in a steel frame. It stays pale indoors, where a true mirror turns brown.
 const glass=(r,x,h,z,a,w,t)=>r.place(x,z,a,()=>{r.box(r.M.chrome,0,h,.01,w+.04,t+.04,.02);r.wall(r.picture(w,t,(c,W,H)=>{const g=c.createLinearGradient(0,0,W,H);for(const [q,col] of [[0,'#8fa9b3'],[.38,'#a9c1c9'],[.46,'#dbe8ec'],[.54,'#a3bbc4'],[1,'#718c97']])g.addColorStop(q,col);c.fillStyle=g;c.fillRect(0,0,W,H)},.15),0,h+.02,.025,w,t)})
 // Curtains at both sides of a window, on a rod across it.
 const drapes=(r,x,z,a,w,m)=>r.place(x,z,a,()=>{for(const i of [-1,1])r.curtain(i*(w/2+.06),0,0,.34,.62,2.55,m,false);r.put(r.unit.thin,r.M.brassy,-w/2-.3,2.57,.055,.024,w+.6,.024,0,0,-pi/2);for(const i of [-1,1])r.ball(r.M.brassy,i*(w/2+.3),2.545,.055,.05)})

 room({id:'bhojnalay',name:'Bhojnalay',english:'Dining hall',b:'w',f:0,rect:[49.07,-26,58.07,-.69],stand:[54.96,-1.15],look:[52.9,-20],
  about:'Pilgrims and visitors sit together here for simple vegetarian meals served before sunset.'},r=>{
  const {M,box,rod,flare,disc}=r
  // Places laid on the 24 tables.
  for(let j=0;j<8;j++)for(const x of [50.56,53.42,56.5]){
   const z=-20.98+2.656*j
   for(const u of [-.36,.33])for(const s of [-1,1])thali(r,x+u,.766,z+s*.3,(s<0?pi:0)+(meals()-.5)*.5)
   jug(r,x-.04,.766,z);r.turn(M.steel,x+.25,.766,z,BOWL,1.6);disc(FOOD.dal,x+.25,.812,z,.115)
  }
  // The serving table: rice, dal, vegetables, rotli and spare thalis.
  const h=.766,z=-24.62
  pot(r,51.95,h,z,.4,.3,M.steel);pot(r,52.5,h,z,.36,.26,M.brassy,false);disc(M.yellow,52.5,h+.265,z,.31);ladle(r,52.52,h+.285,z+.1,.5)
  pot(r,53.02,h,z,.36,.24,M.steel,false);disc(M.green,53.02,h+.245,z,.31);ladle(r,53.02,h+.265,z+.1,-.4)
  box(M.steel,53.62,h,z,.56,.09,.4);box(M.white,53.62,h+.09,z,.5,.012,.34);ladle(r,53.68,h+.11,z+.06,.9)
  pot(r,54.22,h,z,.34,.14,M.steel);for(let i=0;i<9;i++)rod(M.steel,54.68,h+i*.016,z,.31,.012)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)rod(M.steel,55.02+i*.085,h,z-.1+j*.1,.065,.11)
  for(const x of [52.25,53.3])jug(r,x,h,z+.2)
  // Hand washing on the east wall beyond the tables.
  r.tiles(58.07,-23.85,-pi/2,2.5,1.45,'#dceae6')
  for(const q of [-24.55,-23.85,-23.15]){r.basin(58.07,q,-pi/2);glass(r,58.07,1.14,q,-pi/2,.44,.52);box(M.white,58.01,1.02,q+.3,.07,.14,.09)}
  r.sign(58.07,2.05,-23.85,-pi/2,'हाथ धोइए','Wash your hands',1.5)
  r.towel(58.07,1.3,-22.45,-pi/2,M.saffron)
  // Boiled drinking water on the west wall.
  r.table(49.42,-23.2,pi/2,1.5,.6,.78,M.laminate,M.teak)
  for(const q of [-23.62,-23.08]){rod(M.steel,49.36,.8,q,.38,.5);r.dome(M.steel,49.36,1.3,q,.38,.07);r.ball(M.dark,49.36,1.36,q,.05);box(M.brassy,49.57,.87,q,.08,.035,.035);rod(M.steel,49.62,.781,q,.075,.1)}
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)rod(M.steel,49.34+j*.11,.781,-22.72+i*.1,.065,.11)
  r.sign(49.07,1.75,-23.2,pi/2,'उबला हुआ पानी','Boiled drinking water',1.5)
  // Boards on the south wall between the two doors.
  r.frame(52.2,1.15,-.69,pi,1.5,1.05,words('#7a2320','#fbf3df',[['आज का भोजन',.14,.16],['Rotli, dal, rice',.09,.36],['Green vegetable, chaas',.09,.49],['Navkarsi  8:00 to 9:30',.08,.66],['Lunch  11:30 to 1:30',.08,.77],['Chauvihar  5:00 to sunset',.08,.88]]))
  r.frame(55.0,1.35,-.69,pi,1.5,.7,words('#f3e6c8','#7a2430',[['जय जिनेन्द्र',.27,.34],['Take only what you will eat',.12,.68],['Leave no food on the plate',.12,.84]],'#9c3b1c'))
  r.clock(53.6,2.75,-.69,pi)
  r.plant(51.0,-.98,1.0);r.plant(56.2,-.98,1.0)
  r.plant(57.7,-25.45,1.25);r.plant(57.7,-21.95,1.0)
  // Pictures along the long walls.
  const art=['अहिंसा परमो धर्मः','जय जिनेन्द्र','क्षमा वीरस्य भूषणम्','જીવદયા','અહિંસા']
  ;[-18.3,-14.3,-10.4,-6.4,-2.8].forEach((q,i)=>r.frame(49.07,1.45,q,pi/2,1.15,.8,lotus(art[i],i%2?'#e7efe4':'#f3e6c8')))
  ;[-19.6,-11.0].forEach((q,i)=>r.frame(58.07,1.45,q,-pi/2,1.15,.8,lotus(art[(i+2)%5])))
  for(const [q,w] of [[-13.58,1.8],[-6.61,1.5],[-3.2,1.5]])drapes(r,58.07,q,-pi/2,w-(w===1.5&&q>-4?.12:0),M.saffron)
  for(const q of [-21.4,-16.3,-11.4,-6.4,-1.9]){r.tubeLight(49.07,2.75,q,pi/2);r.tubeLight(58.07,2.75,q===-1.9?-1.6:q===-16.3?-15.6:q,-pi/2)}
  for(const q of [-23.2,-18.3,-13,-7.7,-3])for(const x of [51.15,55.9])r.fan(x,q)
 })

 room({id:'kitchen',name:'Kitchen',english:'Community kitchen',b:'w',f:0,rect:[49.07,-32,58.07,-26],stand:[54.7,-26.65],look:[50.5,-30.2],
  about:'Large burners, wide vessels and a steel work island let volunteers cook for the whole dining hall.'},r=>{
  const {M,box,rod,flare,disc,ball,tube}=r,granite=r.stuff(0x55514d,{rough:.25}),flame=r.stuff(0x4a9bff,{glow:1})
  // Tiled walls. Nothing is tiled above the sill where there is a window.
  const tile='#e4ece8'
  r.tiles(49.49,-32,0,.84,1.6,tile);r.tiles(52.07,-32,0,1.3,1.6,tile);r.tiles(54.22,-32,0,1.0,1.6,tile)
  r.tiles(50.66,-32,0,1.5,.88,tile);r.tiles(53.22,-32,0,1.0,.88,tile)
  r.tiles(49.07,-28.45,pi/2,4.9,1.9,tile)
  r.tiles(58.07,-28.0,-pi/2,2.1,1.6,tile);r.tiles(58.07,-30.0,-pi/2,1.82,.88,tile);r.tiles(58.07,-26.45,-pi/2,.9,1.6,tile)
  // Low stone platform with three large gas burners under a hood.
  for(const q of [-29.95,-28.93,-27.91,-26.89])box(granite,49.5,0,q,.82,.47,.1)
  box(granite,49.52,.47,-28.42,.9,.07,3.2)
  for(const [i,q] of [-29.4,-28.42,-27.44].entries()){
   rod(M.iron,49.55,.54,q,.42,.05);rod(M.iron,49.55,.59,q,.2,.05)
   for(let k=0;k<8;k++){const t=k*pi/4;box(flame,49.55+.13*Math.sin(t),.6,q+.13*Math.cos(t),.022,.05,.022)}
   for(let k=0;k<4;k++){const t=k*pi/2+pi/4;box(M.iron,49.55+.2*Math.sin(t),.54,q+.2*Math.cos(t),.05,.12,.05,t)}
   rod(M.chrome,49.985,.45,q,.045,.04,0,pi/2)
   if(i===1){kadhai(r,49.55,.66,q,.66,M.saffron);tube(M.steel,[[49.55,.86,q],[49.86,1.04,q+.1],[50.02,1.16,q+.16]],.014)}
   else pot(r,49.55,.66,q,i?.56:.62,i?.38:.46,M.steel,i>0)
  }
  // Hood, its rim and the duct to the ceiling.
  box(M.steel,49.55,2.0,-28.42,.96,.07,3.3);box(M.steel,49.45,2.07,-28.42,.76,.2,3.1);box(M.steel,49.35,2.27,-28.42,.54,.16,2.7)
  box(M.dark,49.55,1.995,-28.42,.84,.006,3.1);box(M.steel,49.33,2.43,-28.42,.42,1.02,.6)
  for(const q of [2.7,3.1])box(M.dark,49.33,q,-28.42,.44,.025,.62)
  // Spare gas cylinders in the corner.
  for(const x of [49.35,49.78,50.21]){r.place(x,-26.3,0,()=>{rod(M.red,0,.03,0,.34,.52);r.dome(M.red,0,.55,0,.34,.1);rod(M.red,0,0,0,.28,.04);rod(M.dark,0,.64,0,.2,.07);rod(M.brassy,0,.65,0,.06,.11);r.solid(0,0,.34,.34)})}
  tube(M.black,[[49.35,.76,-26.3],[49.15,.62,-26.55],[49.15,.4,-27.1],[49.3,.45,-27.45]],.012)
  // Counter on the north wall: sink, rolling boards and the rotli griddle.
  box(M.laminate,52.2,0,-31.72,4.6,.74,.5);box(granite,52.2,.76,-31.66,4.68,.05,.68)
  for(let i=0;i<6;i++){const x=50.32+i*.767;box(M.steel,x,.08,-31.46,.72,.62,.018);box(M.dark,x+.26,.45,-31.447,.025,.14,.012)}
  r.solid(52.2,-31.66,4.68,.68)
  box(M.steel,50.66,.81,-31.66,1.1,.018,.52);for(const x of [50.4,50.92]){box(M.dark,x,.829,-31.64,.42,.005,.36);box(M.water,x,.836,-31.64,.3,.003,.24);rod(M.chrome,x,.81,-31.92,.03,.24);tube(M.chrome,[[x,1.04,-31.92],[x,1.08,-31.84],[x,1.02,-31.74]],.012)}
  for(const x of [51.6,52.2,52.75]){flare(M.pale,x,.81,-31.62,.3,.04);put(x,.87,-31.62)}
  function put(x,h,z){r.put(r.unit.thin,M.teak,x-.21,h,z,.035,.42,.035,0,0,-pi/2);disc(M.cream,x,h-.012,z+.07,.17)}
  pot(r,52.47,.81,-31.83,.16,.1,M.steel)
  box(M.steel,53.85,.81,-31.66,1.3,.09,.56);box(M.iron,53.85,.9,-31.66,1.22,.03,.5)
  for(const [x,q] of [[53.45,-31.7],[53.85,-31.58],[54.22,-31.72]])disc(M.cream,x,.932,q,.22)
  for(const x of [53.4,53.85,54.3])rod(M.chrome,x,.84,-31.37,.045,.03,pi/2)
  for(const h of [1.35,1.85]){box(M.steel,52.07,h,-31.84,1.16,.025,.3);for(const i of [-1,1])box(M.steel,52.07+i*.52,h-.16,-31.95,.025,.16,.09)}
  for(let i=0;i<5;i++)pot(r,51.66+i*.205,1.375,-31.84,.17,.14+(i%2)*.04,i%2?M.brassy:M.steel)
  for(let i=0;i<6;i++)jar(r,51.64+i*.173,1.875,-31.84,[M.red,M.yellow,M.clayPot,M.walnut,M.green,M.cream][i])
  // Steel work island with dough and cut vegetables, vessels below.
  r.place(52.4,-29.3,0,()=>{r.legs(M.steel,1.9,.8,.82,.05);box(M.steel,0,.82,0,1.95,.04,.84);box(M.steel,0,.22,0,1.82,.025,.72);r.solid(0,0,1.95,.84)
   flare(M.steel,-.62,.86,0,.46,.12);r.dome(M.cream,-.62,.94,0,.34,.11)
   box(M.pale,.05,.86,.05,.48,.03,.32);for(let i=0;i<9;i++)ball(i%3?M.green:M.red,-.1+(i%5)*.075,.89,-.02+(i>4?.11:0),.07,.06,.07);box(M.steel,.18,.892,.14,.2,.008,.025)
   flare(M.steel,.62,.86,-.1,.34,.1);for(let i=0;i<8;i++)ball(M.red,.62+Math.sin(i*2.4)*.09,.93,-.1+Math.cos(i*2.4)*.09,.09)
   for(let i=0;i<3;i++)pot(r,-.55+i*.55,.245,0,.4,.3,M.steel)})
  // Cutting counter under the east window.
  r.table(57.72,-29.95,-pi/2,1.7,.65,.82,M.steel,M.steel)
  for(const [q,m] of [[-30.55,M.green],[-29.95,M.red],[-29.35,M.yellow]]){flare(M.jute,57.72,.821,q,.44,.16);for(let i=0;i<11;i++)ball(m,57.72+Math.sin(i*2.4)*(.03+i*.011),.95+(i<4?.04:0),q+Math.cos(i*2.4)*(.03+i*.011),.085)}
  // Refrigerator.
  r.place(57.72,-28.3,-pi/2,()=>{box(M.laminate,0,.05,0,.78,1.75,.66);box(M.dark,0,0,0,.72,.05,.6);box(M.dark,0,1.22,.332,.78,.015,.006);box(M.chrome,-.3,1.3,.35,.03,.32,.035);box(M.chrome,-.3,.72,.35,.03,.42,.035);r.solid(0,0,.78,.66)})
  // Rack of vessels beside the opening to the dining hall.
  r.shelf(56.86,-26.24,pi,1.9,1.95,.42,3,M.steel,(y,w,i)=>{for(let k=0;k<(i===0?3:5);k++){const u=-w/2+w*(k+.5)/(i===0?3:5);if(i===0)pot(r,u,y,0,.44,.36,M.steel);else if(i===1)pot(r,u,y,0,.28,.22,k%2?M.brassy:M.steel);else for(let n=0;n<6;n++)rod(M.steel,u,y+n*.022,0,.28,.012)}})
  for(let i=0;i<5;i++)pot(r,56.14+i*.36,1.955,-26.26,.3,.2,i%2?M.copper:M.steel)
  // Grinder and grain bins near the east side.
  r.place(57.75,-27.2,-pi/2,()=>{box(M.wine,0,0,0,.46,.5,.46);rod(M.steel,0,.5,0,.36,.32);rod(M.dark,0,.82,0,.12,.09);r.solid(0,0,.46,.46)})
  r.sign(58.07,2.5,-31.55,-pi/2,'W.C.','',.7)
  r.sign(56.86,2.2,-26,pi,'રસોડું','Please remove footwear',1.3)
  r.frame(58.07,1.75,-27.6,-pi/2,.8,.55,words('#f3e6c8','#7a2430',[['Jain kitchen',.17,.22],['Filter all water',.13,.47],['No root vegetables',.13,.66],['Finish before sunset',.13,.85]],'#9c3b1c'))
  r.tubeLight(52.07,2.75,-32,0);r.tubeLight(54.22,2.75,-32,0,.9);r.tubeLight(58.07,2.75,-28.2,-pi/2)
  r.fan(51.35,-27.6);r.fan(55.6,-29.2)
 })

 room({id:'storage',name:'Storage',english:'Grain and provisions store',b:'w',f:0,rect:[45.03,-32,48.92,-26],stand:[47.75,-27.15],look:[45.6,-30.3],
  about:'Grain, pulses, spices and oil are kept dry here, raised off the floor and in closed containers.'},r=>{
  const {M,box,rod,soft,disc,flare}=r
  const fills=[M.yellow,M.cream,M.red,M.clayPot,M.green,M.walnut,M.pale,M.saffron]
  const stock=(y,w,i)=>{const n=Math.floor(w/.21);for(let k=0;k<n;k++){const u=-w/2+w*(k+.5)/n
    if(i===0)pot(r,u,y,0,.18,.3,M.steel);else if(i===3){box(M.brassy,u,y,0,.17,.22+(k%2)*.05,.24);box(M.red,u,y+.06,.122,.13,.11,.004)}else jar(r,u,y,0,fills[(k*3+i*5)%8],.26+((k+i)%3)*.04,.16)}}
  r.shelf(45.27,-30.45,pi/2,1.7,2.3,.44,4,M.iron,stock)
  r.shelf(45.27,-28.6,pi/2,1.7,2.3,.44,4,M.iron,stock)
  r.shelf(48.69,-28.55,-pi/2,1.7,2.0,.42,3,M.teak,stock)
  // Sacks of grain and flour on wooden pallets.
  const pallet=(x,z,w,d)=>{for(const i of [-1,0,1])box(M.walnut,x+i*(w/2-.07),0,z,.12,.08,d);for(let i=0;i<5;i++)box(M.pale,x,.08,z-d/2+.07+i*(d-.14)/4,w,.025,.12);r.solid(x,z,w,d)}
  const sack=(x,h,z,a,m=M.jute)=>{soft(m,x,h,z,.64,.23,.44,a,0,.1);box(M.walnut,x,h+.232,z,.2,.006,.12,a)}
  pallet(46.6,-31.6,2.05,.66)
  for(let i=0;i<3;i++)for(let j=0;j<3-(i===2?1:0);j++)sack(45.93+i*.67,.105+j*.225,-31.6,(i+j)%2?.06:-.05,(i+j)%3?M.jute:M.wool)
  pallet(46.05,-26.42,1.4,.72)
  for(let i=0;i<2;i++)for(let j=0;j<4-i*2;j++)sack(45.72+i*.67,.105+j*.225,-26.42,j%2?.07:-.05,j%2?M.wool:M.jute)
  // Big drums with lids.
  for(const [x,m] of [[47.15,M.plastic],[47.68,M.plastic],[48.21,M.steel]]){rod(m,x,0,-26.33,.48,.8);for(const h of [.22,.56])rod(m,x,h,-26.33,.5,.025);rod(M.dark,x,.8,-26.33,.44,.045);r.solid(x,-26.33,.5,.5)}
  // Tins of oil and ghee.
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){const x=47.05+i*.3;box(M.brassy,x,j*.33,-26.74,.25,.33,.25);box(M.yellow,x,j*.33+.07,-26.868,.2,.18,.004);rod(M.dark,x+.06,j*.33+.33,-26.72,.06,.022)}
  r.solid(47.5,-26.74,1.16,.26)
  // Platform weighing scale with a part filled bag.
  r.place(48.45,-30.05,-pi/2,()=>{box(M.wine,0,0,0,.52,.11,.62);box(M.steel,0,.11,.02,.48,.02,.54);box(M.wine,0,.11,-.27,.07,.82,.06);box(M.laminate,0,.93,-.26,.32,.19,.09);box(M.screen,0,.98,-.212,.22,.09,.006);soft(M.jute,0,.13,.05,.34,.4,.28,0,0,.11);r.solid(0,0,.52,.62)})
  // A ladder leaning on the west shelves.
  for(const q of [-29.73,-29.31])box(M.pale,45.68,0,q,.04,2.3,.065,0,0,.16)
  for(let i=1;i<8;i++)box(M.pale,45.68-.161*(i*.28),i*.276,-29.52,.09,.025,.42)
  r.solid(45.66,-29.52,.42,.5,false)
  r.frame(47.55,1.35,-26,pi,.72,.95,words('#f6f1e1','#3b2a1a',[['Stock register',.09,.1],['Wheat flour  12 bags',.065,.28],['Rice  8 bags',.065,.4],['Tuvar dal  5 bags',.065,.52],['Moong  4 bags',.065,.64],['Oil  8 tins',.065,.76],['Keep lids closed',.065,.91]],'#7a2430'))
  r.sign(48.92,2.45,-31.35,-pi/2,'भंडार','Store',.8)
  r.tubeLight(46.0,2.75,-26,pi);r.tubeLight(45.03,2.75,-29.5,pi/2)
  r.fan(46.6,-28.4)
 })

 room({id:'mohri',name:'Kitchen Mohri',english:'Wash-up area',b:'w',f:0,rect:[51.72,-35,55.72,-32.15],stand:[54.75,-32.75],look:[52.3,-34.5],
  about:'Vessels are scrubbed on a low walled platform and left to drain, with a bath and toilet for kitchen staff alongside.'},r=>{
  const {M,box,rod,flare,disc,tube,ball}=r,stone=r.stuff(0x8d877d,{rough:.3}),tile='#dbe9ee'
  r.tiles(52.22,-35,0,1.0,1.6,tile);r.tiles(53.72,-35,0,2.0,.88,tile);r.tiles(55.22,-35,0,.98,1.6,tile)
  r.tiles(51.72,-33.57,pi/2,2.83,1.6,tile);r.tiles(55.72,-34.0,-pi/2,1.96,1.6,tile)
  // The wash platform: a stone floor with a low wall around it.
  box(stone,53.0,0,-34.57,2.54,.09,.84);box(stone,53.0,.09,-34.11,2.54,.13,.08);box(stone,54.31,0,-34.57,.08,.22,.84);box(stone,51.75,.09,-34.57,.04,.13,.84)
  r.solid(53.03,-34.54,2.66,.92)
  disc(M.dark,54.0,.093,-34.45,.16);for(let i=-2;i<3;i++)box(M.steel,54.0+i*.028,.094,-34.45,.008,.003,.13)
  for(const x of [52.2,53.2,54.05]){rod(M.chrome,x,.68,-34.96,.035,.08,pi/2);tube(M.chrome,[[x,.7,-34.9],[x,.7,-34.78],[x,.6,-34.74]],.016);box(M.red,x,.72,-34.91,.07,.015,.02)}
  pot(r,52.2,.09,-34.62,.5,.36,M.steel,false);kadhai(r,53.15,.09,-34.55,.56,M.iron)
  for(let i=0;i<5;i++)rod(M.steel,53.72,.09+i*.018,-34.72,.3,.012)
  rod(M.green,53.66,.09,-34.3,.1,.06);box(M.yellow,53.83,.09,-34.3,.11,.04,.07)
  // Draining rack on the west wall with thalis standing on edge.
  r.shelf(51.91,-33.1,pi/2,1.3,1.75,.36,3,M.steel,(y,w,i)=>{
   if(i===2)for(let k=0;k<14;k++)r.put(r.unit.rod,M.steel,-w/2+.08+k*.08,y+.15,0,.3,.012,.3,0,0,pi/2)
   else if(i===1)for(let k=0;k<6;k++){const u=-w/2+w*(k+.5)/6;flare(M.steel,u,y,0,.17,.09);flare(M.steel,u,y+.09,0,.17,.09)}
   else for(let k=0;k<3;k++)pot(r,-w/2+w*(k+.5)/3,y,0,.3,.24,k===1?M.brassy:M.steel,false)})
  r.bucket(54.62,-34.66,M.plastic);r.bucket(55.3,-34.3,M.steel);r.solid(54.62,-34.66,.32,.32);r.solid(55.3,-34.3,.32,.32)
  rod(M.plastic,55.45,0,-34.75,.3,.42);r.solid(55.45,-34.75,.3,.3)
  box(M.walnut,55.69,1.25,-33.7,.04,.06,.6);for(let i=0;i<3;i++){const q=-33.92+i*.22;rod(M.chrome,55.65,1.02,q,.015,.24);box(i===1?M.saffron:M.sky,55.65,.72,q,.04,.3,.17)}
  r.tubeLight(51.72,2.6,-33.55,pi/2,.9)
  // Bath and toilet next door.
  r.tiles(56.27,-35,0,.8,1.9,tile);r.tiles(57.67,-35,0,.8,1.9,tile);r.tiles(56.97,-35,0,.6,1.6,tile)
  r.tiles(55.87,-33.57,pi/2,2.85,1.9,tile);r.tiles(58.07,-33.57,-pi/2,2.85,1.9,tile)
  r.wc(57.62,-35,0)
  r.basin(55.87,-33.9,pi/2);glass(r,55.87,1.15,-33.9,pi/2,.42,.55)
  r.shower(58.07,-33.0,-pi/2)
  r.towel(55.87,1.6,-34.65,pi/2)
  box(M.steel,55.93,1.02,-33.45,.12,.02,.2);box(M.sage,55.93,1.04,-33.45,.08,.035,.12)
  disc(M.dark,57.45,.008,-33.3,.13)
  r.tubeLight(55.87,2.6,-33.4,pi/2,.6)
 })

 room({id:'gocharitable',name:'Sadhu Sant Gochari Table',english:'Where food is offered to visiting monks',b:'w',f:0,rect:[45.03,-25.85,48.92,-19.85],stand:[48.2,-21.0],look:[46.2,-24.2],
  about:'Food is kept covered and clean on this table for monks and nuns, who accept only what suits their vows.'},r=>{
  const {M,box,rod,soft,disc,flare,ball}=r,h=.766,z=-23.82
  // Covered vessels, ladles and folded white cloths on the table.
  pot(r,46.45,h,z-.08,.3,.24,M.copper);pot(r,46.86,h,z+.05,.27,.19,M.steel);pot(r,47.24,h,z-.1,.25,.17,M.brassy);pot(r,47.57,h,z+.1,.2,.14,M.steel)
  flare(M.steel,47.88,h,z-.12,.22,.07);disc(M.cotton,47.88,h+.073,z-.12,.23)
  for(let i=0;i<3;i++)soft(M.cotton,47.88,h+i*.028,z+.2,.23,.027,.18,i*.05,0,.01)
  ladle(r,46.5,h,z+.26,1.45);ladle(r,47.2,h,z+.27,1.7)
  // Low wooden seats and a mat.
  r.rug(46.6,-22.75,1.7,.9,(c,W,H)=>{c.fillStyle='#e8dfc9';c.fillRect(0,0,W,H);c.strokeStyle='#9c3b1c';c.lineWidth=H*.05;c.strokeRect(H*.08,H*.08,W-H*.16,H-H*.16)})
  for(const x of [46.25,47.0])r.place(x,-22.95,0,()=>{for(const i of [-1,1])box(M.walnut,i*.19,0,0,.06,.11,.34);box(M.teak,0,.11,0,.52,.04,.38);r.solid(0,0,.52,.38)})
  // Shelf of clean vessels and cloth.
  r.shelf(45.19,-24.6,pi/2,1.2,1.5,.32,3,M.teak,(y,w,i)=>{for(let k=0;k<4;k++){const u=-w/2+w*(k+.5)/4;if(i===0)pot(r,u,y,0,.22,.2,M.copper);else if(i===1)pot(r,u,y,0,.19,.14,M.steel);else for(let n=0;n<4;n++)soft(M.cotton,u,y+n*.032,0,.23,.03,.22,0,0,.012)}})
  // Boiled water in clay pots on a stand.
  r.place(45.33,-21.6,pi/2,()=>{r.legs(M.iron,1.1,.46,.5,.035);box(M.teak,0,.5,0,1.14,.035,.5);r.solid(0,0,1.14,.5)
   for(const u of [-.3,.26]){r.turn(M.clayPot,u,.535,0,[[.001,0],[.09,.01],[.18,.12],[.19,.2],[.13,.31],[.08,.34],[.095,.37],[.001,.37]]);flare(M.steel,u,.907,0,.12,.035)}
   rod(M.steel,.51,.535,.08,.07,.1)})
  r.frame(46.65,1.45,-25.85,0,1.3,.85,lotus('अहिंसा परमो धर्मः'))
  r.frame(45.03,1.7,-21.6,pi/2,.9,.5,words('#f3e6c8','#7a2430',[['उबला हुआ पानी',.25,.35],['Boiled water',.18,.7]],'#9c3b1c'))
  r.frame(48.92,1.35,-22.6,-pi/2,1.0,.75,words('#7a2320','#fbf3df',[['ગોચરી',.3,.3],['Please keep vessels covered',.1,.64],['Do not touch the food',.1,.8]]))
  r.sign(46.9,2.45,-19.85,pi,'साधु संत गोचरी','Food offered to monks and nuns',1.5)
  r.plant(45.36,-25.45,1.0);r.plant(48.55,-20.25,.95)
  r.tubeLight(48.0,2.7,-25.85,0,.9);r.tubeLight(45.03,2.7,-23.2,pi/2)
  r.fan(45.85,-22.9)
 })

 room({id:'toilets',name:'Toilets',english:'Washrooms with an accessible toilet',b:'w',f:0,rect:[49.07,1.11,57.17,5.11],stand:[53.55,1.8],look:[50.4,4.0],
  about:'Four wash basins, two toilets and one wide wheelchair friendly toilet serve the dining hall and office.'},r=>{
  const {M,box,rod,flare,disc,tube,ball}=r,tile='#d5e6e8'
  // Basins set on the counter, with a tiled splash panel and mirrors.
  box(M.tile,51.57,.9,4.045,5.0,1.05,.07);box(M.walnut,51.57,1.95,4.045,5.0,.035,.085)
  for(let i=1;i<10;i++)box(M.grey,49.07+i*.5,.9,4.009,.006,1.05,.003)
  for(const x of [49.85,51.0,52.15,53.3]){
   flare(M.ceramic,x,.9,3.8,.48,.11);disc(M.tile,x,1.013,3.8,.4);disc(M.dark,x,1.015,3.8,.035)
   rod(M.chrome,x,.9,4.0,.03,.22);tube(M.chrome,[[x,1.1,4.0],[x,1.14,3.95],[x,1.08,3.89]],.012)
   glass(r,x,1.24,4.008,pi,.62,.6)
   box(M.white,x+.36,.9,3.95,.07,.13,.07);rod(M.chrome,x+.36,1.03,3.95,.025,.05)
  }
  // Tiled walls.
  r.tiles(49.07,2.4,pi/2,2.6,1.7,tile);r.tiles(51.05,1.11,0,3.96,1.7,tile)
  r.sign(51.0,2.0,1.11,0,'स्वच्छता रखें','Please keep this place clean',1.7)
  // Hand dryer, towel roll and bins.
  box(M.laminate,49.16,1.1,2.3,.18,.3,.28);box(M.dark,49.17,1.08,2.3,.12,.02,.18)
  box(M.laminate,49.14,1.2,3.0,.13,.32,.3);box(M.paper,49.15,1.08,3.0,.02,.12,.22)
  for(const [q,m] of [[1.45,M.green],[1.82,M.blue]]){rod(m,49.32,0,q,.3,.56);r.dome(M.dark,49.32,.56,q,.31,.09);r.solid(49.32,q,.31,.31)}
  r.plant(52.6,1.36,1.0)
  r.tubeLight(49.07,2.6,2.4,pi/2);r.tubeLight(51.2,2.75,1.11,0)
  // Wide toilet with grab rails.
  r.tiles(57.17,1.86,-pi/2,1.5,1.55,tile);r.tiles(55.7,2.61,pi,2.94,1.55,tile);r.tiles(54.22,1.86,pi/2,1.5,1.55,tile);r.tiles(56.45,1.11,0,1.44,1.55,tile)
  r.wc(57.17,1.86,-pi/2)
  const rail=(a,b)=>{tube(M.chrome,[a,b],.022);for(const p of [a,b])ball(M.chrome,p[0],p[1]-.035,p[2],.075)}
  rail([56.3,.8,1.2],[57.08,.8,1.2]);rail([57.1,.95,2.22],[57.1,.95,2.55]);rail([57.1,.75,2.3],[57.1,1.45,2.3])
  r.basin(56.1,2.61,pi);glass(r,56.1,1.0,2.61,pi,.46,.75)
  r.bucket(56.65,1.3)
  r.sign(54.97,2.42,1.11,0,'Accessible WC','',1.1)
  r.tubeLight(55.2,2.6,2.61,pi,.8)
  // Two small toilets.
  for(const [q,n,w0,w1] of [[3.26,'WC 1',2.76,3.76],[4.55,'WC 2',3.91,5.11]]){
   const hx=q<4?56.2:56.6
   r.wc(57.17,q,-pi/2)
   r.tiles(56.42,w0,0,1.48,1.55,tile);r.tiles(56.42,w1,pi,1.48,1.55,tile);r.tiles(57.17,q<4?3.26:4.12,-pi/2,q<4?.96:.36,1.55,tile)
   const edge=q<4?w0+.2:w0+.22;r.bucket(56.89,edge)
   rod(M.chrome,hx,1.02,w0+.03,.02,.3,0,0);box(M.sky,hx,1.3,w0+.05,.3,.03,.08)
   r.tubeLight(56.4,2.6,w0,0,.6)
   r.sign(55.52,2.2,q<4?3.38:4.28,-pi/2,n,'',.6)
  }
 })

 room({id:'office',name:'Office',english:'Trust office',b:'w',f:0,rect:[49.07,5.27,58.07,9.27],stand:[57.1,6.75],look:[51.5,8.1],
  about:'The trust keeps its accounts here, receives donations against receipts and meets visitors.'},r=>{
  const {M,box,rod,flare,disc,soft,ball,tube}=r
  const papers=(x,h,z,a=0)=>{box(M.paper,x,h,z,.22,.012,.3,a);box(M.blue,x+.02,h+.012,z,.01,.01,.15,a+.5)}
  // Two desks with computers, each with a visitor chair.
  for(const x of [50.3,52.75]){
   r.desk(x,7.9,pi,1.4,.7)
   r.monitor(x,.755,7.82,0,.52)
   r.officeChair(x,8.6,pi)
   r.chair(x,7.15,0,M.wine)
   papers(x+.47,.756,7.95,.2);papers(x-.45,.756,7.75,-.1);rod(M.maroon,x-.45,.756,8.08,.08,.1)
  }
  // Donation receipt counter facing the door.
  r.place(55.45,6.0,pi/2,()=>{box(M.walnut,0,0,.12,1.34,1.02,.06);box(M.teak,0,1.02,.1,1.4,.04,.3);for(const i of [-1,1])box(M.walnut,i*.64,0,-.11,.06,.75,.4);box(M.teak,0,.73,-.11,1.24,.035,.42)
   for(let i=-2;i<=2;i++)box(M.teak,i*.25,.12,.155,.19,.74,.012)
   box(M.maroon,-.35,.766,-.1,.26,.05,.34);papers(0,.766,-.12,.1);box(M.laminate,.45,.766,-.1,.3,.16,.24);box(M.paper,.45,.9,.0,.18,.1,.006)
   box(M.brassy,.5,1.06,.1,.3,.24,.2);box(M.dark,.5,1.3,.1,.14,.008,.02);papers(-.4,1.062,.1,.3)
   r.wall(r.picture(1.2,.3,words('#7a2320','#fbf3df',[['दान रसीद',.42,.34],['Donation receipts',.26,.74]])),0,.52,.166,1.2,.3)
   r.solid(0,0,1.4,.55)})
  r.officeChair(54.75,6.0,pi/2,M.maroon)
  // Files, safe, printer and pantry along the north wall.
  for(const x of [49.4,49.92]){r.place(x,5.52,0,()=>{box(M.grey,0,0,0,.48,1.32,.46);for(let i=0;i<4;i++){box(M.laminate,0,.05+i*.32,.236,.43,.28,.012);box(M.dark,0,.24+i*.32,.248,.14,.022,.012)}r.solid(0,0,.48,.46)})}
  r.cupboard(51.0,5.53,0,1.3,2.05,.45,M.teak,3)
  r.place(52.25,5.57,0,()=>{box(M.dark,0,0,0,.62,.92,.56);box(M.iron,0,.06,.285,.52,.8,.012);rod(M.chrome,.08,.52,.3,.13,.035,0,pi/2);box(M.brassy,-.14,.52,.31,.035,.17,.03);r.solid(0,0,.62,.56)})
  flare(M.brassy,52.1,.921,5.55,.22,.12)
  r.table(53.35,5.6,0,1.0,.6,.74)
  box(M.laminate,53.35,.741,5.58,.52,.26,.4);box(M.dark,53.35,1.001,5.6,.5,.05,.36);box(M.paper,53.35,.85,5.86,.24,.008,.18);box(M.paper,53.35,1.05,5.48,.24,.2,.008,0,-.25)
  for(let i=0;i<3;i++)box(M.paper,53.05+i*.3,0,5.6,.24,.14+i*.04,.32)
  // Shelf of account books.
  r.shelf(54.45,5.44,0,.95,1.9,.32,4,M.teak,(y,w,i)=>{if(i<3)r.books(-w/2+.02,y,0,w-.04,.3,i+3);else{box(M.walnut,0,y,0,.2,.05,.14);r.turn(M.brassy,0,y+.05,0,[[.001,0],[.07,.01],[.03,.05],[.05,.12],[.09,.16],[.001,.17]])}})
  r.frame(50.0,1.55,5.27,0,.7,.45,words('#f3e6c8','#7a2430',[['Office hours',.2,.3],['9:00 to 12:30',.17,.57],['3:00 to 6:00',.17,.8]],'#9c3b1c'))
  r.frame(52.8,1.35,5.27,0,1.5,.95,(c,W,H)=>{c.fillStyle='#a67c4e';c.fillRect(0,0,W,H);c.fillStyle='#fbf3df';c.textAlign='center';c.font=`600 ${H*.09}px Georgia`;c.fillText('सूचना पट्ट  Notice board',W/2,H*.12);for(let i=0;i<8;i++){const x=W*(.05+(i%4)*.235),y=H*(.2+Math.floor(i/4)*.39),w=W*.19,h=H*.33;c.fillStyle=['#f6f1e1','#f7e3a1','#d8eadb','#f3d4cc'][(i*3)%4];c.fillRect(x,y,w,h);c.fillStyle='#4a3a2a';for(let k=0;k<6;k++)c.fillRect(x+w*.1,y+h*(.2+k*.11),w*(.5+((i+k)%4)*.1),h*.035);c.fillStyle='#c0392b';c.beginPath();c.arc(x+w/2,y+h*.07,H*.014,0,pi*2);c.fill()}})
  r.clock(55.9,2.4,5.27,0)
  r.frame(56.1,1.4,5.27,0,.7,.75,lotus('जय जिनेन्द्र'))
  // Meeting table with four chairs.
  r.table(56.45,8.35,0,1.5,.7,.75)
  for(const x of [56.05,56.85]){r.chair(x,7.78,0,M.maroon);r.chair(x,8.93,pi,M.maroon);papers(x,.751,8.2);rod(M.steel,x+.24,.751,8.5,.065,.11)}
  jug(r,56.45,.751,8.35)
  // Curtains, a rug, plants and lights.
  for(const x of [50.27,55.58])drapes(r,x,9.27,pi,1.5,M.cream)
  r.rug(56.45,8.3,2.1,1.6)
  r.plant(49.35,9.0,1.2);r.plant(54.3,8.98,1.1);r.plant(57.75,9.0,1.3)
  r.frame(49.07,1.45,7.2,pi/2,1.2,.8,words('#7a2320','#fbf3df',[['અહિંસા પરમો ધર્મ',.2,.34],['Every gift is recorded',.11,.66],['Please take a receipt',.11,.82]]))
  box(M.white,58.02,1.3,7.6,.08,.35,.28);box(M.red,57.975,1.42,7.6,.008,.13,.045);box(M.red,57.975,1.462,7.6,.008,.045,.13)
  r.sign(58.07,2.45,5.77,-pi/2,'कार्यालय','Office',.9)
  r.tubeLight(52.6,2.7,9.27,pi);r.tubeLight(54.0,2.7,5.27,0,.9);r.tubeLight(49.07,2.7,7.2,pi/2)
  r.fan(52.9,7.3);r.fan(55.2,7.9)
 })
}
