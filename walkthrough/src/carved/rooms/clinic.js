// The clinic: waiting hall, consulting room, treatment room, medical shop and the open court.
{
 // A printed card or poster: coloured ground, a heading and a few lines, with an optional drawing below.
 const card=(bg,ink,title,lines=[],art)=>(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
  c.font=`600 ${Math.min(H*.13,W*.13)}px Georgia`;c.fillText(title,W/2,H*.13,W*.9);c.font=`${Math.min(H*.075,W*.08)}px Arial`;lines.forEach((t,i)=>c.fillText(t,W/2,H*(art?.76:.34)+i*H*(art?.09:.13),W*.9));art?.(c,W,H)}
 // A seated yoga posture drawn as plain lines, with no face.
 const yoga=(c,W,H)=>{c.strokeStyle='#8a3b22';c.fillStyle='#8a3b22';c.lineWidth=W*.035;c.lineCap='round';c.beginPath();c.arc(W/2,H*.29,W*.07,0,pi*2);c.fill()
  const line=p=>{c.beginPath();p.forEach(([u,v],i)=>i?c.lineTo(W*u,H*v):c.moveTo(W*u,H*v));c.stroke()}
  line([[.5,.37],[.5,.56]]);line([[.5,.41],[.34,.5],[.27,.6]]);line([[.5,.41],[.66,.5],[.73,.6]]);line([[.5,.56],[.22,.64],[.62,.66]]);line([[.5,.56],[.78,.64],[.38,.66]])}
 // A circle of wire or tyre. It stands in the x-h plane, or in the h-z plane when side is true.
 const ring=(r,m,x,h,z,rad,t,side)=>r.tube(m,Array.from({length:17},(_,i)=>{const q=i*pi/8,u=rad*Math.cos(q),v=rad*Math.sin(q);return side?[x,h+v,z+u]:[x+u,h+v,z]}),t)
 // A picture that several rooms show is drawn once, under its key.
 const drawn=new Map(),shared=(r,key,put)=>{const make=r.picture;r.picture=(...p)=>{if(!drawn.has(key))drawn.set(key,make(...p));return drawn.get(key)};put();r.picture=make}
 // The bath, basin, built-in wardrobe and WC at the south end of a room, from the room's west wall x0. On the first floor the walls stand
 // up to 1 cm elsewhere: w and e are the faces of the west and east walls, z the face of the bath's north wall.
 const suite=(r,x0,w=x0,e=x0+4.78,z=8.26)=>{
  const {M,box,rod}=r,tiles=(...a)=>shared(r,'tiles'+a[3],()=>r.tiles(...a,1.5,'#e4ece8'))
  tiles(w,9.3,pi/2,2.08);tiles(x0+.75,z,0,1.5);tiles(x0+.75,10.35,pi,1.5)
  r.shower(w,9.55,pi/2)
  r.stool(x0+.42,10.0,M.plastic,.34)
  r.towel(x0+1.5,1.55,9.62,-pi/2,M.saffron)
  box(M.white,x0+.09,1.1,8.75,.16,.025,.34);box(M.teal,x0+.08,1.125,8.66,.08,.15,.07);box(M.cream,x0+.08,1.125,8.82,.07,.11,.07)
  r.disc(M.iron,x0+.8,.008,9.4,.14)
  r.cupboard(x0+4.035,8.49,pi,1.47,2.4,.52,M.teak,3)
  tiles(e,9.6,-pi/2,1.48);tiles(x0+4.035,10.35,pi,1.49)
  r.wc(e,9.85,-pi/2)
  r.bucket(x0+3.55,10.08)
  rod(M.chrome,x0+3.55,.55,10.3,.03,.07,pi/2)
  r.basin(x0+2.72,10.35,pi,M.walnut)
  r.place(x0+3.19,9.98,-pi/2,()=>{box(M.teak,0,1.15,.01,.55,.7,.02);box(r.stuff(0xc4d8dc,{metal:.2,rough:.08}),0,1.175,.017,.5,.65,.012);box(M.pale,0,1.1,.05,.55,.025,.1)})
  box(M.white,x0+2.55,.842,10.22,.09,.03,.07);r.taper(M.sky,x0+2.93,.842,10.24,.06,.11)
  r.rug(x0+2.45,9.35,.7,.5,(c,W,H)=>{c.fillStyle='#8a6a42';c.fillRect(0,0,W,H);c.strokeStyle='#d9bf8c';c.lineWidth=W*.03;for(let i=1;i<6;i++){c.beginPath();c.moveTo(W*.06,H*i/6);c.lineTo(W*.94,H*i/6);c.stroke()}})
 }
 // A waste bin with a lid.
 const bin=(r,x,z,m)=>{r.flare(m,x,0,z,.3,.42);r.rod(r.M.dark,x,.42,z,.31,.04);r.solid(x,z,.3,.3)}

 room({id:'waiting',name:'Waiting Hall and Reception',english:'Where patients register and wait to see a doctor',b:'e',f:0,rect:[71.61,-33.3,82.67,-16.39],stand:[77.1,-17.5],look:[77.1,-27],
  about:'Patients register at one of the two counters, take a token and wait here for one of the consulting rooms on either side.'},r=>{
  const {M,box,rod,ball,soft,turn,stuff}=r
  // Linked waiting chairs on steel beams, facing the token board to the south.
  const bank=(x,z,n)=>r.place(x,z,0,()=>{const w=n*.56
   box(M.steel,0,.32,-.02,w,.06,.07)
   for(const u of [-w/2+.12,0,w/2-.12]){box(M.steel,u,0,-.02,.05,.33,.06);box(M.steel,u,0,0,.07,.025,.46)}
   for(let i=0;i<n;i++){const u=-w/2+(i+.5)*.56;box(M.plastic,u,.4,.02,.48,.045,.43);box(M.plastic,u,.55,-.23,.48,.34,.035,0,-.12);box(M.steel,u,.38,-.2,.05,.3,.025,0,-.12)}
   for(let i=0;i<=n;i++){const u=-w/2+i*.56;box(M.steel,u,.38,-.02,.025,.24,.03);box(M.dark,u,.62,.02,.05,.025,.3)}
   r.solid(0,0,w+.06,.52)})
  for(let i=0;i<8;i++){const z=-30.0+i*1.32;bank(75.0,z,5);bank(79.2,z,5)}
  // Door numbers, counted from the entrance end.
  for(const [i,z] of [-21.7,-25.35,-29.0,-32.65].entries()){r.sign(71.61,2.45,z,pi/2,`OPD ${i+1}`,'Doctor',.9);r.sign(82.67,2.45,z,-pi/2,`OPD ${i+5}`,'Doctor',.9)}
  // Health posters between the doors.
  const posters=[['#f7efd9','#7a2430','योग',['Stretch a little every day'],yoga],['#e3f0ee','#174d46','हाथ धोएँ',['Wash your hands','before meals and','after the toilet']],['#eaf2f8','#1f4e79','स्वच्छ जल पिएँ',['Drink boiled or','filtered water','through the day']],
   ['#f3efe0','#3f6b2f','Eat fresh',['Simple home food','Fruit and greens','Eat before sunset']],['#fbeee0','#9c3b1c','कृपया शांति रखें',['Please keep quiet','Silence your phone']],['#eef3e6','#2f5d3a','Walk daily',['Thirty minutes','in the morning air']]]
  ;[-30.8,-27.15,-23.5].forEach((z,i)=>{for(const [x,a,k] of [[71.61,pi/2,i*2],[82.67,-pi/2,i*2+1]]){const p=posters[k];r.frame(x,1.0,z,a,.75,1.0,card(...p))}})
  r.frame(71.61,1.1,-19.9,pi/2,.9,.7,card('#f7efd9','#7a2430','आरोग्यं परमं सुखम्',['Health is the','greatest happiness']))
  r.frame(82.67,1.1,-19.9,-pi/2,.9,.7,card('#e3f0ee','#174d46','OPD hours',['Morning 9 to 12','Evening 4 to 6','Sunday morning only']))
  // South wall: token board, clock and welcome.
  r.place(77.1,-16.39,pi,()=>{box(M.black,0,1.75,.04,1.7,.8,.07);r.wall(r.picture(1.6,.72,(c,W,H)=>{c.fillStyle='#08110f';c.fillRect(0,0,W,H);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#e8f4ee';c.font=`600 ${H*.14}px Arial`;c.fillText('NOW SERVING',W/2,H*.13);c.font=`600 ${H*.4}px Arial`;c.fillStyle='#ffb02e';c.fillText('17',W*.28,H*.55);c.fillStyle='#5fe08a';c.fillText('OPD 3',W*.69,H*.55,W*.5);c.fillStyle='#8fb8a8';c.font=`${H*.11}px Arial`;c.fillText('Token',W*.28,H*.88);c.fillText('Please go in',W*.69,H*.88)}),0,1.79,.08,1.6,.72)})
  r.clock(77.1,2.85,-16.39,pi)
  r.frame(74.8,1.3,-16.39,pi,1.3,.8,card('#174d46','#fbf3df','स्वागत',['Take a token at the counter','and wait to be called']))
  r.frame(79.4,1.3,-16.39,pi,1.3,.8,card('#f7efd9','#7a2430','धूम्रपान निषेध',['No smoking','Please remove footwear','before the examination couch']))
  // Reception counters in the two bays, with the staff behind them facing the hall.
  const counter=(x,a,wall)=>{
   r.place(x,-17.94,a,()=>{box(M.walnut,0,0,0,1.46,1.02,.34);for(const u of [-.48,0,.48])box(M.teak,u,.14,.175,.42,.74,.015);box(M.pale,0,1.02,.05,1.52,.045,.5);box(M.laminate,0,.74,-.38,1.46,.035,.42);box(M.walnut,-.7,0,-.38,.04,.74,.42)
    r.wall(r.picture(.9,.24,(c,W,H)=>{c.fillStyle='#f3e6c8';c.fillRect(0,0,W,H);c.fillStyle='#7a2430';c.textAlign='center';c.textBaseline='middle';c.font=`600 ${H*.42}px Georgia`;c.fillText('पंजीकरण',W/2,H*.34,W*.9);c.font=`${H*.3}px Arial`;c.fillText('Registration',W/2,H*.76,W*.9)}),0,.72,.19,.9,.24)
    r.monitor(.12,.775,-.36,pi,.46);box(M.paper,-.45,.775,-.38,.22,.012,.3);box(M.maroon,-.45,.787,-.36,.2,.02,.26)
    box(M.paper,.4,1.065,.05,.24,.015,.18);turn(M.brassy,-.5,1.065,.08,[[.001,0],[.07,0],[.02,.03],[.012,.05],[.05,.07],[.001,.1]]);r.solid(0,-.1,1.5,.98)})
   r.officeChair(x-(a>0?.92:-.92),-17.9,a,M.teal)
   const s=a>0?1:-1
   r.shelf(wall+s*.18,-17.55,a,1.6,1.9,.34,4,M.teak,(h,w,i)=>{for(let k=0;k<9;k++)if((k+i)%5!==3)box([M.blue,M.maroon,M.teal,M.saffron][(k*3+i)%4],-w/2+.08+k*.16,h,.02,.11,.3,.24)})
   r.sign(wall,2.35,-17.54,a,'Reception','स्वागत कक्ष',1.3)
   r.frame(wall+s*2.0,1.35,-18.69,0,.8,.55,card('#eaf2f8','#1f4e79','Records',['Bring your old papers','and reports with you']))
  }
  counter(70.55,pi/2,67.45);counter(83.73,-pi/2,86.82)
  // North wall: water, wheelchair, magazines and plants.
  r.place(79.5,-33.05,0,()=>{box(M.white,0,0,0,.4,1.0,.38);box(M.grey,0,.72,.195,.28,.2,.012);for(const [u,m] of [[-.07,M.blue],[.07,M.red]]){box(M.chrome,u,.84,.22,.035,.05,.06);ball(m,u,.89,.21,.03)}box(M.steel,0,.66,.24,.3,.02,.14);turn(M.water,0,1.0,0,[[.001,0],[.05,0],[.06,.05],[.16,.1],[.16,.4],[.1,.45],[.001,.45]]);r.solid(0,0,.42,.42)})
  r.table(80.25,-33.02,0,.5,.4,.75,M.laminate,M.steel);for(let i=0;i<3;i++)r.flare(M.steel,80.12+i*.12,.75,-33.02,.075,.1)
  r.wheelchair=(x,z,a)=>r.place(x,z,a,()=>{for(const i of [-1,1]){ring(r,M.black,i*.31,.3,-.08,.29,.02,true);ring(r,M.chrome,i*.34,.3,-.08,.24,.008,true);for(let k=0;k<4;k++)box(M.chrome,i*.31,.295,-.08,.008,.01,.54,0,k*pi/4);rod(M.black,i*.22,0,.33,.11,.05);box(M.chrome,i*.24,.08,.3,.025,.42,.025);box(M.chrome,i*.25,.3,-.2,.025,.68,.025);box(M.dark,i*.26,.68,-.01,.05,.03,.34);box(M.black,i*.25,.97,-.25,.035,.035,.12);box(M.steel,i*.11,.1,.42,.14,.02,.14)}soft(M.blue,0,.48,0,.46,.06,.44);soft(M.blue,0,.55,-.21,.46,.42,.04);r.solid(0,.06,.68,.82)})
  r.wheelchair(74.7,-32.75,0)
  r.table(77.1,-32.75,0,1.1,.55,.45,M.pale,M.walnut)
  for(let i=0;i<6;i++)box([M.saffron,M.teal,M.cream,M.maroon,M.blue,M.paper][i],76.72+i*.15,.45+i%3*.004,-32.78+(i%2)*.09,.2,.012,.27,(i%3-1)*.3)
  box(M.paper,76.75,.47,-32.68,.2,.03,.26,.2)
  r.frame(77.1,1.15,-33.3,0,1.5,.95,card('#f7efd9','#7a2430','अहिंसा परमो धर्मः',['Non violence is the highest duty','Care for every living being']))
  r.clock(75.2,2.35,-33.3,0)
  r.frame(78.9,1.45,-33.3,0,.7,.55,card('#e3f0ee','#174d46','Drinking water',['Boiled and filtered']))
  r.plant(73.8,-32.85,1.15);r.plant(80.35,-31.5,1.0);r.plant(75.9,-32.95,.9)
  // By the south doors: donation box, plants and a second wheelchair.
  r.place(78.6,-16.7,pi,()=>{box(M.walnut,0,0,0,.34,.85,.3);box(M.teak,0,.85,0,.46,.38,.36);box(M.brassy,0,1.23,0,.5,.03,.4);box(M.black,0,1.262,0,.18,.006,.025);r.wall(r.picture(.38,.2,card('#f3e6c8','#7a2430','दान पेटी',[],(c,W,H)=>{c.font=`${H*.24}px Arial`;c.fillText('Donation box',W/2,H*.66,W*.9)})),0,.95,.182,.38,.2);r.solid(0,0,.46,.36)})
  r.plant(73.95,-16.9,1.2);r.plant(80.2,-16.9,1.2)
  r.wheelchair(75.4,-16.85,pi)
  r.plant(72.05,-23.55,1.0);r.plant(82.3,-23.55,1.0);r.plant(72.05,-30.85,1.0);r.plant(82.3,-30.85,1.0)
  bin(r,82.35,-27.15,M.green);bin(r,71.95,-27.15,M.blue)
  r.rug(77.1,-24.9,1.05,11.2,(c,W,H)=>{c.fillStyle='#8c3b30';c.fillRect(0,0,W,H);c.strokeStyle='#e0b25a';c.lineWidth=W*.05;c.strokeRect(W*.08,W*.08,W*.84,H-W*.16)})
  for(const x of [74.6,79.6])for(const z of [-30.6,-25.4,-20.2])r.fan(x,z)
  r.tubeLight(75.0,2.75,-33.3,0);r.tubeLight(79.2,2.75,-33.3,0)
 })

 room({id:'opd',name:'OPD',english:"Doctor's consulting room",b:'e',f:0,rect:[67.45,-29.65,71.46,-26.15],stand:[70.55,-28.2],look:[68.3,-27.1],
  about:'A doctor sees one patient at a time here, with an examination couch behind a curtain.'},r=>{
  const {M,box,rod,ball,soft,turn,tube,stuff}=r
  // Desk by the west window, the doctor behind it and two seats for the patient and family.
  r.desk(68.5,-28.0,pi/2,1.25,.62)
  r.chair(67.85,-28.0,pi/2,M.black)
  r.chair(69.2,-28.35,-pi/2,M.teal);r.chair(69.2,-27.65,-pi/2,M.teal)
  r.monitor(68.45,.755,-28.3,-pi/2,.42)
  box(M.paper,68.55,.757,-27.82,.24,.006,.3,.1);box(M.blue,68.6,.765,-27.8,.012,.012,.15,.5)
  // Blood pressure monitor with its cuff, a stethoscope and a pen stand.
  box(M.white,68.6,.755,-27.55,.12,.075,.15);box(M.screen,68.662,.78,-27.55,.004,.04,.09);soft(M.dark,68.38,.755,-27.52,.12,.05,.18);tube(M.black,[[68.39,.8,-27.52],[68.48,.775,-27.42],[68.57,.79,-27.53]],.007)
  tube(M.dark,[[68.36,.765,-28.02],[68.5,.765,-27.93],[68.66,.765,-28.03],[68.72,.765,-27.92]],.008);rod(M.steel,68.72,.755,-27.92,.05,.02)
  r.taper(M.clayPot,68.3,.755,-28.56,.07,.1);rod(M.red,68.29,.82,-28.56,.01,.12,0,.2);rod(M.blue,68.31,.82,-28.55,.01,.13,.2,0)
  // Examination couch along the south wall, with a paper roll, pillow and step.
  r.place(69.15,-26.52,0,()=>{r.legs(M.steel,1.85,.62,.6,.05);box(M.steel,0,.2,0,1.78,.03,.54);box(M.steel,0,.58,0,1.85,.05,.62);soft(M.teal,0,.63,0,1.85,.1,.62,0,0,.035);box(M.paper,.1,.732,0,1.55,.003,.45);soft(M.white,-.68,.72,0,.34,.11,.42);rod(M.paper,1.0,.5,.26,.13,.52,-pi/2);box(M.steel,.96,.42,0,.03,.12,.06);box(M.white,0,.23,0,.5,.14,.34);r.solid(0,0,1.9,.64)})
  r.place(69.75,-27.03,0,()=>{r.legs(M.steel,.42,.26,.2,.03);box(M.dark,0,.2,0,.44,.035,.28);r.solid(0,0,.42,.26)})
  // Curtain on a ceiling rail, drawn back to the head end.
  r.curtain(68.2,-27.08,0,.7,.35,2.35,M.sky,false)
  box(M.steel,69.15,2.36,-27.02,2.7,.025,.03);for(const x of [67.85,69.2,70.45])rod(M.steel,x,2.38,-27.02,.015,1.07)
  // Instrument trolley.
  r.place(70.75,-26.42,0,()=>{r.legs(M.chrome,.55,.4,.82,.025);for(const h of [.3,.8])box(M.steel,0,h,0,.57,.02,.42);for(const i of [-1,1])for(const j of [-1,1])ball(M.black,i*.25,0,j*.17,.05)
   box(M.chrome,-.1,.82,0,.24,.035,.18);for(let i=0;i<4;i++)box(M.chrome,-.17+i*.045,.857,0,.012,.008,.14);rod(M.ceramic,.17,.82,-.08,.09,.11);rod(M.copper,.17,.82,.09,.07,.14);for(let i=0;i<3;i++)rod(M.white,-.16+i*.15,.32,0,.09,.16);r.solid(0,0,.57,.42)})
  // North wall: cupboard and wash basin.
  r.cupboard(68.05,-29.39,0,1.0,2.0,.48,M.laminate,2,M.cream)
  box(M.cream,67.85,2.04,-29.4,.36,.18,.3);box(M.maroon,68.3,2.04,-29.42,.28,.24,.28)
  r.basin(69.75,-29.65,0,M.laminate);r.mirror(69.75,1.2,-29.65,0,.45,.55);r.towel(69.15,1.4,-29.65,0)
  r.taper(M.teal,69.95,.845,-29.55,.07,.14)
  bin(r,70.3,-29.45,M.red)
  // X-ray view box and eye chart either side of the window.
  r.place(67.45,-29.12,pi/2,()=>{box(M.white,0,1.3,.04,.66,.52,.08);r.wall(r.picture(.58,.44,(c,W,H)=>{c.fillStyle='#cfe6f2';c.fillRect(0,0,W,H);c.fillStyle='#1b2a33';c.fillRect(W*.07,H*.06,W*.86,H*.88);c.strokeStyle='#b9d3df';c.lineCap='round';c.lineWidth=W*.05;c.beginPath();c.moveTo(W/2,H*.12);c.lineTo(W/2,H*.88);c.stroke();c.lineWidth=W*.022;for(let i=0;i<6;i++)for(const s of [-1,1]){c.beginPath();c.moveTo(W/2,H*(.2+i*.11));c.quadraticCurveTo(W/2+s*W*.3,H*(.17+i*.11),W/2+s*W*.3,H*(.3+i*.11));c.stroke()}}),0,1.34,.085,.58,.44)})
  r.frame(67.45,1.1,-26.62,pi/2,.4,.75,(c,W,H)=>{c.fillStyle='#fbfaf4';c.fillRect(0,0,W,H);c.fillStyle='#111';c.textAlign='center';c.textBaseline='middle';['E','F P','T O Z','L P E D','P E C F D','E D F C Z P'].forEach((t,i)=>{c.font=`700 ${H*(.19-i*.026)}px Arial`;c.fillText(t,W/2,H*[.13,.32,.48,.63,.76,.88][i],W*.9)})})
  r.frame(69.1,1.25,-26.15,pi,.6,.8,card('#f7efd9','#7a2430','योग आसन',['Sit straight','Breathe slowly'],yoga))
  r.frame(70.35,1.45,-26.15,pi,.65,.5,card('#eef3e6','#2f5d3a','आरोग्यं',['Sleep well','Eat on time','Move every day']))
  r.tubeLight(69.2,2.75,-26.15,pi)
  // East wall: height measure, weighing scale and a coat hook.
  r.place(71.46,-27.75,-pi/2,()=>{box(M.pale,0,0,.012,.12,2.05,.02);r.wall(r.picture(.1,1.95,(c,W,H)=>{c.fillStyle='#fbfaf4';c.fillRect(0,0,W,H);c.fillStyle='#222';for(let i=0;i<=190;i+=5){const y=H-i/195*H;c.fillRect(0,y,W*(i%10?.3:.55),H*.002+1);if(i%20===0){c.font=`${W*.25}px Arial`;c.fillText(String(i),W*.55,y)}}}),0,.05,.025,.1,1.95);box(M.dark,0,1.72,.11,.12,.03,.18)
   box(M.white,0,0,.34,.34,.07,.34);box(M.black,0,.071,.34,.28,.006,.24);box(M.screen,0,.072,.47,.1,.006,.05);r.solid(0,.34,.34,.34)})
  r.frame(71.46,1.35,-26.7,-pi/2,.5,.4,card('#e3f0ee','#174d46','कृपया',['Keep your turn','Switch off your phone']))
  r.clock(71.46,2.55,-27.3,-pi/2)
  r.plant(71.0,-27.05,.9)
  r.curtain(67.45,-28.7,pi/2,.3,.7,2.5,M.cream,false);r.curtain(67.45,-27.05,pi/2,.25,.7,2.5,M.cream,false)
  r.rug(69.9,-28.0,1.0,.8)
  r.fan(70.35,-27.5)
 })

 // A treatment room, set out from the women's room on the ground floor. w and e are the faces of its west and east walls. flip mirrors the
 // room for the one with its door at the west end. low is the height of the stove table.
 const treatment=({x0,w=x0,e=x0+4.78,z=8.26,flip=false,low=.72,cover=M.sky,drape=M.teal,trim=M.blue})=>r=>{
  // From a place in the women's room, 67.4 to 72.18 m, to the same distance from this room's wall.
  const X=x=>{const west=x<69.8,d=west?x-67.4:72.18-x;return west!==flip?w+d:e-d},A=a=>flip?-a:a
  const {M,box,rod,ball,soft,turn,tube,stuff}=r
  const oil=stuff(0xb98a22,{rough:.08,metal:.2}),herb=stuff(0x6e7f3a,{rough:.9})
  // The droni: a wooden oil table with a raised rim, a channel inside it and a drain at the foot.
  r.place(X(68.75),3.6,0,()=>{for(const i of [-1,1])for(const j of [-1,1]){turn(M.walnut,i*.27,0,j*.82,[[.001,0],[.085,0],[.085,.06],[.05,.14],[.075,.36],[.055,.55],[.08,.66],[.001,.66]])}
   box(M.walnut,0,.64,0,.72,.08,2.05);box(M.teak,0,.72,0,.62,.03,2.0)
   for(const i of [-1,1]){box(M.teak,i*.36,.72,0,.075,.11,2.15);box(M.walnut,i*.36,.83,0,.095,.025,2.17);box(M.walnut,i*.27,.75,0,.025,.008,1.92)}
   for(const j of [-1,1])box(M.teak,0,.72,j*1.04,.66,.11,.075)
   soft(M.pale,0,.75,-.82,.3,.09,.2,0,0,.04);box(M.cotton,0,.752,.2,.45,.012,.9);soft(M.cotton,0,.76,.65,.45,.07,.28)
   rod(M.iron,0,.752,.96,.06,.004);rod(M.brassy,0,.6,1.09,.035,.16,.7)
   turn(M.copper,0,0,1.16,[[.001,0],[.11,0],[.16,.09],[.15,.1],[.001,.05]]);r.solid(0,0,.82,2.2)})
  // Shirodhara stand: a brass pot hung over the head end, dripping on a fine thread.
  r.place(X(68.75),2.3,0,()=>{box(M.walnut,0,0,0,.6,.07,.34);r.taper(M.walnut,0,.07,0,.1,1.75);rod(M.brassy,0,1.8,0,.09,.05);box(M.walnut,0,1.72,.27,.06,.06,.6);ball(M.brassy,0,1.71,.57,.07)
   for(let i=0;i<3;i++){const t=i*2.09;tube(M.brassy,[[0,1.73,.54],[.11*Math.sin(t),1.34,.54+.11*Math.cos(t)]],.004)}
   turn(M.brassy,0,1.17,.54,[[.001,0],[.05,.01],[.11,.07],[.12,.14],[.1,.17],[.115,.19],[.095,.185],[.001,.1]]);r.disc(oil,0,1.33,.54,.18);tube(oil,[[0,1.17,.54],[0,.94,.54]],.003);r.solid(0,0,.6,.34)})
  r.stool(X(69.0),1.75,M.teak,.45);r.towel(X(67.4),1.5,2.0,A(pi/2),M.cotton)
  // Second bed for physiotherapy, behind a curtain.
  r.bed(X(67.93),6.6,0,.85,1.95,cover,M.teak,.4)
  box(M.steel,X(68.15),2.36,5.35,1.5,.025,.03);for(const x of [67.6,68.85])rod(M.steel,X(x),2.38,5.35,.015,1.07)
  r.curtain(X(67.75),5.35,0,.6,.35,2.35,drape,false)
  soft(M.teal,X(68.0),.625,7.35,.6,.09,.09);rod(M.blue,X(67.65),.685,6.8,.12,.45,pi/2)
  // Wall ladder, on the west wall in every room, so it stays clear of the wardrobe doors.
  r.place(w,7.75,pi/2,()=>{for(const i of [-1,1])box(M.teak,i*.28,0,.04,.05,2.2,.05);for(let h=.25;h<2.2;h+=.22)rod(M.pale,.3,h,.08,.035,.6,0,pi/2)})
  // Steam box: a wooden cabinet with a round opening for the head and a small boiler beside it.
  r.place(X(71.6),6.3,A(-pi/2),()=>{for(const i of [-1,1])for(const j of [-1,1])box(M.walnut,i*.38,0,j*.34,.07,.08,.07);box(M.pale,0,.08,0,.88,1.02,.8);for(let i=-3;i<=3;i++)box(M.teak,i*.125,.12,.402,.008,.94,.006);box(M.teak,0,1.1,0,.94,.045,.86);box(M.walnut,0,.14,.405,.56,.9,.012);box(M.pale,0,.2,.413,.44,.78,.008);ball(M.brassy,.17,.62,.43,.05)
   rod(M.walnut,0,1.146,-.05,.36,.012);rod(M.black,0,1.158,-.05,.25,.004);soft(M.cotton,.3,1.146,.22,.24,.06,.3);r.solid(0,0,.94,.86)})
  turn(M.steel,X(71.85),.24,7.15,[[.001,0],[.13,0],[.15,.04],[.15,.26],[.06,.32],[.001,.32]]);box(M.iron,X(71.85),0,7.15,.3,.24,.3);tube(M.copper,[[X(71.85),.55,7.15],[X(71.95),.72,7.0],[X(71.9),.7,6.75],[X(71.75),.6,6.68]],.02);r.solid(X(71.85),7.15,.32,.32)
  // Shelf of medicated oils, herb jars and powders.
  r.shelf(X(71.99),3.2,A(-pi/2),1.4,1.8,.34,4,M.teak,(h,w,i)=>{for(let k=0;k<7;k++){const u=-w/2+.1+k*(w-.2)/6
   if(i===0)turn(M.clayPot,u,h,.02,[[.001,0],[.05,0],[.085,.09],[.06,.17],[.04,.19],[.055,.21],[.001,.21]])
   else if(i===1){rod([M.copper,M.brassy][k%2],u,h,.02,.11,.19);ball(M.brassy,u,h+.18,.02,.07,.05)}
   else if(i===2){rod(k%3?oil:herb,u,h,.02,.09,.2);rod(M.walnut,u,h+.2,.02,.05,.05)}
   else if(k%2===0){rod(herb,u,h,.02,.13,.16);rod(M.pale,u,h+.16,.02,.135,.025)}else soft(M.cotton,u,h,.02,.15,.08,.24)}})
  // Oil warming stove: a brass brazier with a pan of oil, on a low stone topped table.
  r.table(X(71.8),4.55,A(-pi/2),.8,.55,low,M.grey,M.walnut)
  r.place(0,0,0,()=>{
  turn(M.brassy,X(71.8),.65,4.4,[[.001,0],[.09,0],[.05,.03],[.06,.06],[.13,.11],[.14,.15],[.001,.13]]);r.disc(stuff(0xff7a22,{glow:1.2}),X(71.8),.787,4.4,.2)
  for(let i=0;i<3;i++){const t=i*2.09;rod(M.iron,X(71.8)+.11*Math.sin(t),.79,4.4+.11*Math.cos(t),.018,.09)}
  turn(M.copper,X(71.8),.88,4.4,[[.001,0],[.09,0],[.13,.08],[.14,.09],[.12,.085],[.001,.02]]);r.disc(oil,X(71.8),.945,4.4,.22);box(M.iron,X(71.62),.955,4.4,.14,.015,.025)
  turn(M.copper,X(71.85),.65,4.75,[[.001,0],[.06,0],[.09,.08],[.05,.16],[.035,.2],[.05,.23],[.001,.23]])
  },low-.65)
  // Folding screen that hides the table from the door.
  for(const [x,z,a] of [[70.45,1.33,pi/2+.18],[70.45,1.95,pi/2-.18],[70.45,2.57,pi/2+.18]])r.place(X(x),z,A(a),()=>{for(const i of [-1,1])box(M.walnut,i*.29,0,0,.035,1.7,.035);for(const h of [.22,1.64])box(M.walnut,0,h,0,.6,.045,.03);box(M.cream,0,.26,0,.55,1.38,.012);box(trim,0,1.5,.008,.55,.06,.004);r.solid(0,0,.6,.16)})
  // Towels, robes and a basin stand.
  r.shelf(X(67.58),4.95,A(pi/2),.6,1.0,.34,3,M.pale,(h,w,i)=>{for(const u of [-.13,.13])for(let k=0;k<2+(i%2);k++)soft([M.cotton,M.sky,M.cotton][(k+i)%3],u,h+k*.065,0,.23,.062,.26,0,0,.025)})
  r.stool(X(71.75),1.95,M.teak,.45)
  r.towel(X(72.18),1.6,5.35,A(-pi/2),M.saffron)
  // Pictures, sign and clock.
  shared(r,'treatment1',()=>r.frame(X(67.4),1.35,3.6,A(pi/2),1.0,.7,card('#f7efd9','#7a2430','आरोग्यं परमं सुखम्',['Health is the','greatest happiness'])))
  shared(r,'treatment2',()=>r.frame(X(69.1),1.2,.99,0,.7,.9,card('#eef3e6','#2f5d3a','योग',['Breathe and rest'],yoga)))
  shared(r,'treatment3',()=>r.frame(X(72.18),1.9,5.0,A(-pi/2),.8,.5,card('#174d46','#fbf3df','पंचकर्म',['Please speak softly'])))
  r.clock(X(67.4),2.5,5.0,A(pi/2))
  shared(r,'rug1',()=>r.rug(X(69.85),3.6,.75,1.9));shared(r,'rug2',()=>r.rug(X(69.1),6.6,.7,1.3))
  r.plant(X(67.9),1.5,1.1);
  r.fan(X(70.1),5.5)
  r.tubeLight(X(67.4),2.75,6.4,A(pi/2));r.tubeLight(X(72.18),2.75,3.3,A(-pi/2))
  suite(r,x0,w,e,z)
 }
 room({id:'treatment',name:'Female Treatment Room',english:'Panchakarma and physiotherapy treatment for women',b:'e',f:0,rect:[67.4,.99,72.18,10.35],stand:[71.0,4.7],look:[68.4,2.6],
  about:'Ayurvedic oil treatment and physiotherapy are given here, with a bath attached. The four treatment rooms for men upstairs are set out in the same way.'},
  treatment({x0:67.4,low:.65,cover:M.sage,drape:M.rose,trim:M.maroon}))

 // The four rooms for men, side by side on the first floor.
 room({id:'treatment-men-1',name:'Male Treatment Room 1',english:'Panchakarma and physiotherapy treatment for men',b:'e',f:1,rect:[67.41,.99,72.18,10.35],stand:[71.0,4.7],look:[68.4,2.6],
  about:'Ayurvedic oil treatment, a steam bath and physiotherapy are given here, with a bath attached.'},treatment({x0:67.4,w:67.41,e:72.18,z:8.27}))
 room({id:'treatment-men-2',name:'Male Treatment Room 2',english:'Panchakarma and physiotherapy treatment for men',b:'e',f:1,rect:[72.28,.99,77.07,10.35],stand:[75.89,4.7],look:[73.28,2.6],
  about:'Ayurvedic oil treatment, a steam bath and physiotherapy are given here, with a bath attached.'},treatment({x0:72.28,e:77.07,z:8.27,cover:M.sage}))
 room({id:'treatment-men-3',name:'Male Treatment Room 3',english:'Panchakarma and physiotherapy treatment for men',b:'e',f:1,rect:[77.16,.99,81.94,10.35],stand:[80.76,4.7],look:[78.16,2.6],
  about:'Ayurvedic oil treatment, a steam bath and physiotherapy are given here, with a bath attached.'},treatment({x0:77.16,z:8.27}))
 room({id:'treatment-men-4',name:'Male Treatment Room 4',english:'Panchakarma and physiotherapy treatment for men',b:'e',f:1,rect:[82.04,.99,86.82,10.35],stand:[83.22,4.7],look:[85.82,2.6],
  about:'Ayurvedic oil treatment, a steam bath and physiotherapy are given here, with a bath attached.'},treatment({x0:82.04,z:8.27,flip:true,cover:M.sage}))

 room({id:'medical',name:'Medical Shop',english:'Pharmacy that gives out the medicines',b:'e',f:0,rect:[82.04,.99,86.82,10.35],stand:[85.9,2.75],look:[83.0,5.0],
  about:'Patients collect their medicines at the counter, with stock kept on the shelves behind.'},r=>{
  const {M,box,rod,ball,soft,turn,stuff}=r
  const glass=stuff(0xbfdde2,{rough:.05});glass.transparent=true;glass.opacity=.18;glass.depthWrite=false
  const green=stuff(0x25a455,{glow:1.0}),col=[M.white,M.cream,M.blue,M.red,M.green,M.saffron,M.paper,M.sky,M.teal,M.yellow]
  // Shelf stock: cartons, brown bottles and jars, varied by position.
  const stock=seed=>(h,w,i,gap)=>{let u=-w/2+.02,k=seed*7+i*11
   while(u<w/2-.12){const kind=(k*5+i)%7,c=col[(k*3+seed)%col.length]
    if(kind<4){const bw=.09+(k%4)*.025,t=Math.min(gap,.13+(k*3%5)*.028);box(c,u+bw/2,h,.02,bw,t,.2);box(M.paper,u+bw/2,h+t*.35,.122,bw*.7,t*.25,.003);u+=bw+.012}
    else if(kind<6){for(let q=0;q<2;q++){rod(M.walnut,u+.035+q*.075,h,.04,.062,.14);rod(M.white,u+.035+q*.075,h+.14,.04,.035,.035)}u+=.165}
    else{rod(M.white,u+.06,h,.03,.11,.17);rod(c,u+.06,h+.17,.03,.115,.03);u+=.135}
    k++}}
  // Counter across the room, with a glass display in its front and the staff way at the east end.
  r.place(83.75,4.1,pi,()=>{const w=3.4
   box(M.walnut,0,0,-.04,w,.14,.44);box(M.teak,0,.14,-.22,w,.8,.04);box(M.pale,0,.94,0,w+.04,.045,.6)
   for(const u of [-w/2+.02,-.56,.56,w/2-.02])box(M.walnut,u,.14,.02,.045,.8,.46)
   for(const h of [.14,.52])box(M.laminate,0,h,.02,w-.06,.025,.44)
   for(const h of [.165,.545])for(let i=0;i<20;i++){const u=-w/2+.16+i*.16;if(Math.abs(Math.abs(u)-.56)<.08)continue;const t=.09+(i*7%5)*.035;box(col[(i*3+(h>.3?4:0))%col.length],u,h,.06,.12,t,.2)}
   box(glass,0,.165,.255,w-.05,.77,.008)
   box(M.dark,1.1,.985,-.05,.36,.1,.34);box(M.black,1.1,1.085,-.12,.3,.14,.03,0,-.3);box(M.screen,1.1,1.1,-.135,.24,.1,.004,0,-.3);box(M.paper,.83,.985,.02,.12,.005,.2)
   r.monitor(.35,.985,-.12,pi,.42)
   for(let i=0;i<4;i++){turn(M.ceramic,-.55-i*.2,.985,.05,[[.001,0],[.07,0],[.075,.15],[.04,.18],[.001,.18]]);rod([M.teal,M.maroon][i%2],-.55-i*.2,1.16,.05,.085,.025)}
   for(let i=0;i<3;i++)box(col[i+2],-1.45,.985+i*.04,.02,.24,.038,.16)
   r.solid(0,-.02,w+.04,.6)})
  r.officeChair(83.9,4.8,pi,M.dark)
  // Stock shelves round the back of the shop.
  r.shelf(82.21,5.2,pi/2,1.5,2.4,.32,6,M.teak,stock(1));r.shelf(82.21,6.72,pi/2,1.5,2.4,.32,6,M.teak,stock(3))
  r.shelf(86.65,5.3,-pi/2,1.5,2.4,.32,6,M.teak,stock(5));r.shelf(86.65,6.82,-pi/2,1.5,2.4,.32,6,M.teak,stock(8))
  // Store cupboard and medicine refrigerator.
  r.cupboard(82.55,7.86,pi,.6,2.1,.55,M.laminate,1,M.cream)
  box(M.cream,82.55,2.14,7.86,.4,.3,.45)
  r.place(83.25,7.82,pi,()=>{box(M.white,0,.04,0,.68,1.7,.64);box(M.grey,0,0,0,.62,.04,.58);box(M.grey,0,1.18,.322,.66,.012,.006);for(const h of [.75,1.3])box(M.chrome,-.26,h,.35,.03,.32,.04);r.wall(r.picture(.4,.2,card('#eaf6ee','#17663a','Medicines',['Keep cold'])),.05,1.42,.323,.4,.2);box(green,.22,1.66,.323,.05,.03,.006);r.solid(0,0,.68,.66)})
  // Cartons waiting to be unpacked.
  for(const [x,z,h,w,a] of [[83.2,5.95,0,.5,.1],[83.18,5.96,.32,.4,-.2],[83.65,6.05,0,.36,.3]]){box(M.jute,x,h,z,w,h?.26:.32,w*.8,a);box(M.paper,x,h+(h?.262:.322),z,.07,.003,w*.8,a)}
  r.solid(83.4,5.98,.9,.5)
  r.stool(84.7,5.9,M.teak,.45)
  // Customer side: chairs, weighing scale, price board and the green cross.
  r.chair(82.34,2.35,pi/2,M.teal);r.chair(82.34,2.95,pi/2,M.teal)
  r.place(82.45,1.42,0,()=>{box(M.white,0,0,0,.4,.09,.46);box(M.black,0,.091,.03,.32,.006,.34);box(M.white,0,.09,-.19,.06,.95,.05);box(M.white,0,1.0,-.17,.22,.17,.07);box(M.screen,0,1.05,-.133,.14,.07,.004);r.solid(0,0,.4,.46)})
  r.place(83.35,.99,0,()=>{box(M.white,0,1.85,.015,.62,.62,.025);box(green,0,2.0,.035,.46,.32,.014);box(green,0,1.93,.036,.16,.46,.014)})
  r.frame(84.85,1.15,.99,0,1.4,1.0,card('#174d46','#fbf3df','औषधालय',['Ayurvedic churna     from 40','Herbal oil, 100 ml    from 90','Chyawanprash          from 180','Medicines at cost price']))
  r.clock(86.0,2.6,.99,0)
  r.sign(84.0,2.55,4.1,pi,'Medical Shop','औषधालय',1.5)
  for(const x of [83.4,84.6])rod(M.steel,x,2.84,4.1,.015,.61)
  r.frame(82.04,1.35,2.65,pi/2,.8,.55,card('#f7efd9','#7a2430','Please note',['Show your prescription','Keep the bill']))
  r.plant(86.4,3.3,1.0)
  r.rug(84.6,2.3,1.6,.9)
  bin(r,82.3,3.55,M.green)
  r.fan(83.1,2.2);r.fan(84.5,6.3)
  r.tubeLight(82.04,2.75,6.0,pi/2);r.tubeLight(86.82,2.75,6.1,-pi/2)
  suite(r,82.04)
 })

 room({id:'court',name:'Common Lobby',english:'Open entrance court of the clinic',b:'e',f:0,drop:-.45,rect:[67.5,-14.0,79.0,-1.7],stand:[69.5,-7.85],look:[74,-7.85],
  about:'The open court between the clinic wings, where visitors sit under the sky, behind a carved gate, round a tulsi planter.'},r=>{
  const {M,box,rod,ball,turn,tube,stuff}=r
  const pink=stuff(0xc98a6e,{rough:.8}),lime=stuff(0xe9ddc8,{rough:.85}),bark=stuff(0x6b4a30,{rough:1}),leaf2=stuff(0x5d8c3a)
  // The tulsi planter in the middle, on two low steps. The gate at the entrance is torana in gate.js.
  r.place(73.3,-7.85,0,()=>{box(pink,0,0,0,1.5,.12,1.5);box(lime,0,.12,0,1.1,.12,1.1);box(pink,0,.24,0,.66,.1,.66);box(lime,0,.34,0,.54,.5,.54);for(let i=0;i<4;i++)r.place(0,0,i*pi/2,()=>{box(pink,0,.44,.274,.34,.3,.012);box(M.brassy,0,.54,.283,.08,.1,.008)});box(pink,0,.84,0,.7,.09,.7);box(M.soil,0,.931,0,.56,.02,.56)
   for(let i=0;i<34;i++){const t=i*2.4,q=.05+.2*((i*7)%11)/11,h=.96+.5*((i*5)%17)/17;ball(i%3?M.leaf:leaf2,Math.sin(t)*q,h,Math.cos(t)*q,.13,.09,.13)}rod(bark,0,.93,0,.03,.4);r.solid(0,0,1.5,1.5)})
  // Four round planters, each with a small tree and benches round it.
  for(const [i,[x,z]] of [[70.5,-11.4],[70.5,-4.35],[76.4,-11.4],[76.4,-4.35]].entries())r.place(x,z,0,()=>{
   turn(pink,0,0,0,[[.001,0],[.66,0],[.66,.08],[.6,.1],[.6,.38],[.68,.4],[.68,.46],[.55,.46],[.55,.36],[.001,.36]]);r.disc(M.soil,0,.4,0,1.1);r.solid(0,0,1.25,1.25)
   rod(bark,0,.38,0,.13,1.5);for(let k=0;k<4;k++){const t=k*1.57+i;tube(bark,[[0,1.4,0],[.2*Math.sin(t),1.85,.2*Math.cos(t)],[.45*Math.sin(t),2.1,.45*Math.cos(t)]],.03)}
   for(let k=0;k<70;k++){const t=k*2.4+i,u=1-2*((k+.5)/70),q=Math.sqrt(1-u*u)*(.5+.42*((k*5)%11)/11);ball((k+i)%3?M.leaf:leaf2,Math.sin(t)*q,2.05+u*.55+((k*3)%5)*.03,Math.cos(t)*q,.3,.16,.3)}
   for(let k=0;k<18;k++){const t=k*2.4;ball([M.yellow,M.saffron,M.white,M.red][i],Math.sin(t)*(.2+.28*((k*5)%7)/7),.4,Math.cos(t)*(.2+.28*((k*3)%5)/5),.09,.07,.09)}
   for(let k=0;k<4;k++){const a=k*pi/2;r.bench(1.03*Math.sin(a),1.03*Math.cos(a),a,1.15)}})
  // Information board facing the road.
  r.place(72.6,-10.3,-pi/2,()=>{for(const u of [-.65,.65]){box(M.walnut,u,0,0,.08,2.05,.08);box(pink,u,0,0,.24,.1,.3)}box(M.walnut,0,.9,0,1.3,1.0,.06);r.wall(r.picture(1.2,.9,card('#f7efd9','#7a2430','Clinic',['स्वागत','Reception and waiting hall: ramp or steps','Treatment rooms and medical shop: south side','Please keep the court clean'])),0,.95,.035,1.2,.9);box(pink,0,1.92,0,1.55,.09,.2);r.solid(0,0,1.4,.3)})
  // Bicycle stand between the two ramps.
  const bike=(x,z,m)=>r.place(x,z,0,()=>{for(const u of [-.5,.5]){ring(r,M.black,u,.31,0,.29,.022);ring(r,M.chrome,u,.31,0,.26,.007);for(let k=0;k<4;k++)box(M.chrome,u,.306,0,.52,.008,.008,0,0,k*pi/4)}
   for(const [p,q] of [[[-.5,.31],[-.1,.32]],[[-.1,.32],[-.22,.74]],[[-.5,.31],[-.2,.68]],[[-.2,.68],[.33,.72]],[[-.1,.32],[.34,.64]],[[.5,.31],[.3,.85]]])tube(m,[[p[0],p[1],0],[q[0],q[1],0]],.017)
   box(M.black,-.24,.76,0,.22,.05,.09);tube(M.chrome,[[.3,.84,0],[.28,.95,0],[.3,.96,.24]],.012);tube(M.chrome,[[.28,.95,0],[.3,.96,-.24]],.012);ring(r,M.iron,-.1,.32,0,.09,.012);box(M.black,-.1,.22,.09,.1,.025,.06)})
  ;[M.green,M.maroon,M.blue].forEach((m,i)=>bike(78.15,-8.65+i*.6,m))
  for(let i=0;i<4;i++){const z=-8.95+i*.6;for(const u of [-.06,.06])box(M.steel,78.55,0,z+u,.035,.45,.02);box(M.steel,78.55,.43,z,.035,.035,.14)}
  box(M.steel,78.55,.05,-8.05,.05,.05,1.9);r.solid(78.2,-8.05,1.35,1.9)
  // Waste bins, a bird bath and potted plants at the corners.
  for(const [x,z] of [[71.4,-13.5],[71.4,-2.2],[78.4,-12.9]]){bin(r,x,z,M.green);bin(r,x+.4,z,M.blue)}
  r.place(73.3,-12.2,0,()=>{turn(lime,0,0,0,[[.001,0],[.26,0],[.24,.06],[.1,.14],[.08,.62],[.14,.7],[.42,.78],[.44,.84],[.36,.84],[.001,.78]]);r.disc(M.water,0,.815,0,.7);for(const [u,v] of [[.3,.2],[-.28,-.27]]){ball(M.grey,u,.84,v,.09,.07,.13);ball(M.grey,u,.89,v+.06,.055)}r.solid(0,0,.8,.8)})
  r.place(73.3,-3.4,0,()=>{turn(pink,0,0,0,[[.001,0],[.34,0],[.5,.32],[.55,.34],[.55,.4],[.45,.4],[.001,.34]]);r.disc(M.water,0,.385,0,.92);for(let k=0;k<6;k++){const t=k*2.4;r.disc(M.leaf,Math.sin(t)*.26,.39+k*.001,Math.cos(t)*.26,.2)}for(let k=0;k<8;k++){const t=k*pi/4;ball(M.rose,Math.sin(t)*.05,.39,Math.cos(t)*.05,.07,.06,.07)}ball(M.yellow,0,.41,0,.05);r.solid(0,0,1.0,1.0)})
  for(const [x,z] of [[69.4,-13.4],[69.4,-2.3],[78.6,-11.3],[78.6,-4.5]])r.plant(x,z,1.2)
 })
}
