// Rooms for learning and gathering: Gyan Shala, computer class, weaving, playschool, the hall, its changing room and kitchen.
{
 // Lettering centred on a canvas. size is the letter height in pixels.
 const words=(c,text,x,y,size,color,max,font='Georgia')=>{c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font=`600 ${size}px ${font}`;c.fillText(text,x,y,max)}
 const fill=(c,color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 // A card with lines of writing.
 const chart=(lines,ink='#7a2430',ground='#f4ead0')=>(c,W,H)=>{fill(c,ground,0,0,W,H);c.strokeStyle='#b8862f';c.lineWidth=W*.02;c.strokeRect(W*.04,W*.04,W*.92,H-W*.08)
  const q=H*.82/lines.length;lines.forEach((t,i)=>words(c,t,W/2,H*.09+q*(i+.5),Math.min(q*.62,W*.11),ink,W*.84))}
 // The open palm with a wheel, for ahimsa.
 const palm=(c,W,H)=>{fill(c,'#f4ead0',0,0,W,H);const s=Math.min(W,H*.78)/100,x=W/2;c.strokeStyle='#9c3b1c';c.lineCap='round';c.lineWidth=13*s
  for(const [dx,top] of [[-21,24],[-7,14],[7,14],[21,24]]){c.beginPath();c.moveTo(x+dx*s,top*s);c.lineTo(x+dx*s,60*s);c.stroke()}
  c.beginPath();c.moveTo(x-38*s,44*s);c.lineTo(x-24*s,66*s);c.stroke();c.fillStyle='#9c3b1c';c.beginPath();c.ellipse(x,66*s,29*s,23*s,0,0,pi*2);c.fill()
  c.strokeStyle='#f4ead0';c.lineWidth=1.8*s;c.beginPath();c.arc(x,64*s,16*s,0,pi*2);c.stroke()
  for(let i=0;i<12;i++){c.beginPath();c.moveTo(x,64*s);c.lineTo(x+16*s*Math.cos(i*pi/6),64*s+16*s*Math.sin(i*pi/6));c.stroke()}
  words(c,'अहिंसा',x,H*.9,H*.11,'#7a2430',W*.8)}
 // Book cupboard with shelves of wrapped scriptures behind an open front.
 const bookcase=(r,x,z,a,w=1.1,seed=1)=>r.shelf(x,z,a,w,1.9,.34,4,r.M.teak,(h,in_,i)=>{const {M,box}=r
  if(i===1){for(let k=0;k<Math.floor(in_/.24);k++)for(let j=0;j<2+(k+seed)%3;j++)box([M.maroon,M.saffron,M.yellow,M.red][(k+j+seed)%4],-in_/2+.12+k*.24,h+j*.062,0,.21,.055,.24)}
  else r.books(-in_/2,h,0,in_,.26,seed+i)})

 // A framed mirror, with the glass set clearly in front of its frame.
 const glass=(r,x,h,z,a,w=.4,t=.55)=>r.place(x,z,a,()=>{r.box(r.M.walnut,0,h,.01,w+.05,t+.05,.02);r.box(r.M.mirror,0,h+.025,.024,w,t,.008)})

 // ---- Gyan Shala
 room({id:'gyanshala',name:'Gyan Shala',english:'School of Jain studies',b:'w',f:1,rect:[23.36,-26.88,39.18,-21.17],stand:[38.3,-24.3],look:[27,-24],
  about:'Children and adults sit on the floor here to learn the sutras, the script and the Jain way of life.'},r=>{
  const {M,box,rod,soft,ball,turn}=r
  // A low writing desk with a sloped top. The learner sits on its east side and faces the teacher.
  const lowDesk=(x,z,i)=>{for(const k of [-1,1])box(M.walnut,x,0,z+k*.25,.3,.25,.03);box(M.teak,x,.255,z,.36,.03,.6,0,0,-.16)
   if(i%3){const c=[M.maroon,M.saffron,M.teal][i%3];box(c,x,.29,z,.22,.012,.34,0,0,-.16);for(const k of [-1,1])box(M.paper,x,.303,z+k*.08,.19,.008,.15,0,0,-.16)}
   else{for(const k of [-1,1]){box(M.walnut,x,.29,z,.03,.17,.2,0,k*.7);box(M.paper,x,.42,z+k*.08,.22,.012,.17,0,-k*.34)}}
   soft([M.maroon,M.teal,M.saffron,M.blue][i%4],x+.5,.004,z,.48,.075,.52,0,0,.03);r.solid(x,z,.36,.6)}
  r.rug(32.7,-25.45,8.6,1.7);r.rug(32.7,-22.6,8.6,1.7)
  let i=0;for(const x of [29.3,30.65,32,33.35,34.7,36.05])for(const z of [-25.9,-25.05,-23.05,-22.2])lowDesk(x,z,i++)
  // Teacher's platform, desk and cushion, with the blackboard behind.
  box(M.walnut,26.55,0,-23.2,1.3,.2,2.1);box(M.pale,26.55,.2,-23.2,1.36,.03,2.16);r.solid(26.55,-23.2,1.36,2.16)
  soft(M.cotton,26.3,.23,-22.7,.7,.09,.8,0,0,.04);soft(M.saffron,25.97,.3,-22.7,.14,.45,.6,0,0,.06)
  for(const k of [-1,1])box(M.walnut,26.8,.23,-22.7+k*.28,.32,.24,.035);box(M.teak,26.8,.47,-22.7,.38,.035,.68)
  for(const k of [-1,1])box(M.paper,26.8,.51,-22.7+k*.1,.24,.012,.19,0,-k*.08)
  turn(M.brassy,26.75,.23,-23.75,[[.001,0],[.09,.01],[.03,.05],[.025,.3],[.08,.34],[.07,.38],[.001,.38]]);ball(M.lamp,26.75,.61,-23.75,.03,.06)
  r.frame(25.77,.95,-22.45,pi/2,2.1,1.25,(c,W,H)=>{fill(c,'#1f3a31',0,0,W,H);words(c,'वर्णमाला',W/2,H*.11,H*.12,'#f7f2df',W*.6)
   ;['अ आ इ ई उ ऊ ऋ','ए ऐ ओ औ अं अः','क ख ग घ ङ','च छ ज झ ञ','ट ठ ड ढ ण','त थ द ध न','प फ ब भ म'].forEach((t,k)=>words(c,t,W/2,H*(.25+k*.108),H*.082,'#f2efe0',W*.9))},M.teak)
  box(M.teak,25.82,.9,-22.45,.09,.025,1.6);for(let k=0;k<4;k++)box(k%2?M.paper:M.yellow,25.83,.925,-22.9+k*.13,.015,.015,.07)
  r.frame(25.77,2.5,-22.45,pi/2,1.9,.42,chart(['णमो अरिहंताणं']))
  // Library corner in the west nook.
  bookcase(r,23.56,-26.2,pi/2,1.1,2);bookcase(r,23.56,-25.0,pi/2,1.1,5)
  r.cupboard(24.85,-26.62,0,1.1,1.95,.5)
  // Cupboards and low shelves along the walls.
  bookcase(r,31.0,-26.68,0,1.1,3);bookcase(r,32.2,-26.68,0,1.1,7)
  bookcase(r,36.0,-21.35,pi,1.2,4);r.cupboard(37.4,-21.43,pi,1.1,1.95,.46)
  // Globe on a table near the door.
  r.table(38.55,-26.45,0,.8,.55,.72)
  turn(M.brassy,38.45,.72,-26.45,[[.001,0],[.11,.01],[.02,.04],[.015,.12],[.001,.12]]);ball(M.blue,38.45,.83,-26.45,.34)
  for(const [dx,dy,dz,w,t] of [[-.1,.19,.1,.14,.11],[.11,.23,.08,.1,.14],[.02,.09,.15,.12,.08],[-.15,.2,-.03,.07,.12],[.04,.28,.09,.12,.07]])ball(M.green,38.45+dx*.95,.83+dy-t/2,-26.45+dz*.95,w,t,w*.8)
  for(let k=0;k<4;k++)box([M.maroon,M.teal,M.saffron,M.blue][k],38.8,.72+k*.035,-26.45,.2,.032,.27,k*.12)
  // Wall charts.
  r.frame(26.5,1.0,-26.88,0,.9,1.2,palm);r.frame(27.8,1.1,-26.88,0,1.1,.95,chart(['रत्नत्रय','सम्यक् दर्शन','सम्यक् ज्ञान','सम्यक् चारित्र']))
  r.frame(35.85,1.05,-26.88,0,1.3,1.05,chart(['णमो अरिहंताणं','णमो सिद्धाणं','णमो आयरियाणं','णमो उवज्झायाणं','णमो लोए सव्व साहूणं'],'#173f6b'))
  r.frame(37.6,2.55,-26.88,0,1.4,.42,chart(['ज्ञान शाला']))
  r.frame(28.3,1.0,-21.17,pi,1.1,1.3,chart(['जीव दया','सत्य','अस्तेय','ब्रह्मचर्य','अपरिग्रह']))
  r.frame(31.6,1.05,-21.17,pi,3.0,1.2,(c,W,H)=>{fill(c,'#1d2f52',0,0,W,H);words(c,'१४ स्वप्न',W/2,H*.12,H*.14,'#f2d98a',W*.6)
   // The fourteen dreams as simple signs: elephant, bull, lion, goddess, garlands, moon, sun, flag, pot, lake, ocean, chariot, jewels, flame.
   const icons=['🐘','🐂','🦁','🪷','💐','🌙','☀️','🚩','🏺','🪷','🌊','🛕','💎','🔥']
   icons.forEach((t,k)=>{const x=W*(.085+(k%7)*.138),y=H*(.42+Math.floor(k/7)*.34);c.fillStyle='#f4ead0';c.beginPath();c.arc(x,y,H*.14,0,pi*2);c.fill();words(c,t,x,y+H*.008,H*.15,'#333',H*.24,'Arial')})})
  r.clock(39.18,2.6,-24.3,-pi/2)
  r.curtain(29.61,-26.88,0,1.75,.75,2.5,M.sage);r.curtain(33.94,-26.88,0,1.75,.75,2.5,M.sage)
  for(const x of [30.9,37.3])r.fan(x,-24.1);r.fan(26.8,-25.6)
  for(const x of [30.6,35.6]){r.tubeLight(x,2.95,-21.17,pi)}r.tubeLight(37.0,3.0,-26.88,0)
  r.plant(38.8,-23.4,1.1)
  // Small WC beside the room.
  r.wc(25.0,-21.17,pi);r.tiles(25.01,-21.17,pi,1.19,1.6);r.tiles(24.42,-22.2,pi/2,1.9,1.6);r.tiles(25.61,-22.2,-pi/2,1.9,1.6)
  r.basin(24.42,-22.55,pi/2);glass(r,25.61,1.15,-22.55,-pi/2);r.bucket(24.65,-21.5)
  r.tubeLight(25.0,2.6,-21.17,pi,.6)
 })

 // ---- Computer classroom
 room({id:'computer',name:'Computer Classroom',english:'Computer class',b:'w',f:1,rect:[23.36,-21.02,39.18,-15.3],stand:[38.3,-18.2],look:[27,-18.6],
  about:'Free computer lessons for students and adults, with one screen at the front for the teacher.'},r=>{
  const {M,box,rod,ball,tube}=r
  r.floor(r.picture(1.4,2.4,(c,W,H)=>{fill(c,'#2d4f6a',0,0,W,H)}),26.9,.01,-18.4,1.4,2.4)
  let i=0
  for(const x of [29.6,31.7,33.8,35.9])for(const z of [-20.1,-16.35]){
   r.table(x,z,pi/2,1.7,.6,.74,M.laminate,M.dark)
   for(const k of [-.42,.42]){r.monitor(x-.08,.74,z+k,pi/2,.48);r.chair(x+.62,z+k,-pi/2,i++%2?M.blue:M.teal,M.dark)
    box(M.black,x-.12,.08,z+k+.25,.4,.42,.18);ball(M.lamp,x+.085,.4,z+k+.25,.02)
    tube(M.black,[[x-.2,.75,z+k],[x-.27,.72,z+k],[x-.24,.3,z+k+.15]],.008)}
  }
  // Teacher's desk, projector and screen.
  r.desk(27.3,-18.2,pi/2,1.5,.7,M.pale);r.officeChair(26.55,-18.2,pi/2)
  r.monitor(27.3,.755,-18.55,-pi/2,.46);box(M.paper,27.35,.756,-17.85,.22,.015,.3,.2);r.flare(M.steel,27.45,.756,-17.65,.06,.11)
  box(M.dark,25.8,2.82,-19.75,.09,.09,2.5);box(M.white,25.83,1.0,-19.75,.012,1.82,2.36)
  r.wall(r.picture(2.2,1.6,(c,W,H)=>{fill(c,'#eef4fb',0,0,W,H);fill(c,'#1f4e79',0,0,W,H*.18);words(c,'Lesson 3: Writing a letter',W/2,H*.09,H*.085,'#fff',W*.92,'Arial')
   ;['Open a new document','Type your name and the date','Save the file in your folder','Print one copy'].forEach((t,k)=>words(c,`${k+1}.  ${t}`,W/2,H*(.32+k*.15),H*.07,'#22303c',W*.88,'Arial'))}),25.845,1.12,-19.75,2.2,1.6,pi/2)
  rod(M.iron,28.6,3.05,-19.75,.035,.4);r.soft(M.white,28.6,2.9,-19.75,.36,.15,.34,0,0,.03);rod(M.black,28.42,2.97,-19.75,.09,.03,0,pi/2)
  // Server cabinet, printer and shelves in the west corner.
  r.place(23.75,-16.9,pi/2,()=>{box(M.black,0,0,0,.6,1.75,.6);box(M.dark,0,.08,.305,.52,1.6,.012);for(let k=0;k<9;k++){box(M.iron,0,.2+k*.15,.316,.46,.1,.006);for(let j=0;j<4;j++)box(j%2?M.lamp:M.green,-.17+j*.045,.24+k*.15,.322,.012,.012,.004)}r.solid(0,0,.6,.6)})
  r.table(24.6,-15.65,pi,1.1,.6,.68)
  box(M.white,24.45,.68,-15.65,.48,.24,.4);box(M.dark,24.45,.92,-15.65,.44,.05,.34);box(M.paper,24.45,.75,-15.89,.3,.012,.14,0,-.15);box(M.paper,24.98,.68,-15.65,.22,.09,.3)
  r.shelf(23.54,-15.85,pi/2,.8,1.7,.32,4,M.pale,(h,w,k)=>{if(k%2)r.books(-w/2,h,0,w,.24,k+3);else for(let j=0;j<2;j++)box(j?M.black:M.cream,-.18+j*.36,h,0,.28,.18,.24)})
  r.cupboard(26.75,-15.56,pi,1.1,1.9,.45,M.laminate,2,M.grey)
  // Walls.
  r.frame(37.6,1.1,-15.3,pi,1.6,1.0,(c,W,H)=>{fill(c,'#b88a58',0,0,W,H);words(c,'NOTICE BOARD',W/2,H*.11,H*.1,'#3b2314',W*.8,'Arial')
   ;[['Morning batch','9 to 11'],['Evening batch','5 to 7'],['Keep bags','under the table'],['Shut down','before leaving']].forEach(([a,b],k)=>{const x=W*(.04+(k%2)*.49),y=H*(.22+Math.floor(k/2)*.38);fill(c,['#fdf6d8','#dff0f7','#fbe3dc','#e5f4dc'][k],x,y,W*.43,H*.32);words(c,a,x+W*.215,y+H*.11,H*.07,'#222',W*.4,'Arial');words(c,b,x+W*.215,y+H*.22,H*.07,'#222',W*.4,'Arial')})})
  r.frame(31.3,1.45,-15.3,pi,1.2,.8,chart(['ज्ञानं प्रकाशकम्','Learn with care']))
  r.frame(36.4,1.25,-21.02,0,1.3,.9,chart(['Ctrl + C   Copy','Ctrl + V   Paste','Ctrl + S   Save','Ctrl + Z   Undo'],'#173f6b','#eef3f8'))
  r.frame(32.2,1.25,-21.02,0,1.3,.9,chart(['Parts of a computer','Monitor  Keyboard','Mouse  CPU','Printer'],'#173f6b','#eef3f8'))
  r.clock(39.18,2.7,-18.2,-pi/2)
  r.curtain(29.09,-15.3,pi,1.75,.75,2.5,M.sky);r.curtain(33.49,-15.3,pi,1.75,.75,2.5,M.sky)
  for(const x of [30.7,37.1])r.fan(x,-18.2);r.fan(24.6,-17.0)
  for(const x of [30.5,35]){r.tubeLight(x,2.95,-21.02,0);r.tubeLight(x+1,2.95,-15.3,pi)}
  r.plant(38.75,-15.75,1.2);r.plant(38.75,-17.2,.8)
  // Small WC beside the room.
  r.wc(25.0,-21.02,0);r.tiles(25.01,-21.02,0,1.19,1.6);r.tiles(24.42,-20.0,pi/2,1.9,1.6);r.tiles(25.61,-20.0,-pi/2,1.9,1.6)
  r.basin(24.42,-19.75,pi/2);glass(r,25.61,1.15,-19.75,-pi/2);r.bucket(24.65,-20.7)
  r.tubeLight(25.0,2.6,-21.02,0,.6)
 })

 // Cloth in Kutch stripes with small diamonds and toothed bands. Stripes run across the canvas.
 const kutch=(seed,base)=>(c,W,H)=>{const col=['#f2e8cf','#e2a32b','#1f5c57','#2d2a55','#c9472f'];fill(c,base,0,0,W,H)
  const q=H/7;for(let k=0;k<7;k++){const y=k*q,one=col[(k+seed)%5];fill(c,one,0,y+q*.12,W,q*.09);fill(c,one,0,y+q*.8,W,q*.09)
   const n=14;for(let j=0;j<n;j++){const x=(j+.5)*W/n;c.fillStyle=col[(k*2+seed+1)%5];c.beginPath()
    if(k%2){c.moveTo(x,y+q*.25);c.lineTo(x+W/n*.4,y+q*.5);c.lineTo(x,y+q*.75);c.lineTo(x-W/n*.4,y+q*.5)}else{c.moveTo(x-W/n*.45,y+q*.65);c.lineTo(x,y+q*.34);c.lineTo(x+W/n*.45,y+q*.65)}c.fill()}}}

 // ---- Knitting and weaving
 room({id:'weaving',name:'Knitting and Weaving Teaching Room',english:'Craft training room',b:'w',f:1,rect:[-14.36,-6.79,-8.93,6.62],stand:[-12.4,-5.3],look:[-10.6,1.5],
  about:'Women learn Kutch weaving, spinning, stitching and knitting here to earn from their own craft.'},r=>{
  const {M,box,rod,soft,ball,tube,turn}=r
  const yarn=[M.red,M.saffron,M.yellow,M.teal,M.blue,M.maroon,M.green,M.rose,M.cream]
  const cone=(x,h,z,k)=>{rod(M.pale,x,h,z,.05,.17);r.taper(yarn[k%yarn.length],x,h+.015,z,.13,.14)}
  const cloths=[r.picture(.94,.66,kutch(0,'#7a2430')),r.picture(.94,.66,kutch(2,'#20384f')),r.picture(.94,.66,kutch(1,'#1c1c1e'))]
  // A frame loom. The weaver sits at its north end.
  const loom=(x,z,k)=>r.place(x,z,0,()=>{
   for(const i of [-1,1]){for(const j of [-1,1])box(M.teak,i*.62,0,j*.85,.08,j>0?1.6:1.15,.08);box(M.teak,i*.62,.5,0,.06,.08,1.7);box(M.walnut,i*.62,1.56,.45,.07,.08,.9)
    box(M.teak,i*.62,1.1,0,.06,.06,1.7)}
   box(M.teak,0,1.6,.85,1.36,.08,.1);box(M.teak,0,1.6,.05,1.36,.08,.1)
   rod(M.walnut,-.66,.74,.82,.13,1.32,0,-pi/2);rod(M.walnut,-.66,.74,-.82,.11,1.32,0,-pi/2)
   for(let i=0;i<48;i++)box(i%12<2?M.saffron:M.cotton,-.47+i*.02,.8,.3,.005,.004,1.05)
   box(M.maroon,0,.79,-.5,.96,.012,.66);r.floor(cloths[k],0,.804,-.5,.66,.94,pi/2)
   // Beater, heddles and treadles.
   for(const i of [-1,1])box(M.walnut,i*.54,.76,-.1,.04,.84,.04);box(M.walnut,0,.76,-.1,1.12,.05,.06);box(M.walnut,0,.92,-.1,1.12,.05,.06)
   for(const j of [.28,.46]){box(M.pale,0,.66,j,1.08,.025,.025);box(M.pale,0,1.02,j,1.08,.025,.025);for(let i=0;i<20;i++)box(M.cream,-.48+i*.05,.67,j,.004,.36,.004);for(const i of [-1,1])box(M.cream,i*.4,1.04,j,.008,.58,.008)}
   for(const i of [-1,1])box(M.teak,i*.18,.06,0,.09,.03,.9,0,i*.04)
   box(M.pale,.15,.815,-.12,.3,.04,.07,.25);box(yarn[(k+1)%9],.15,.855,-.12,.14,.012,.035,.25)
   r.solid(0,0,1.36,1.82)
   r.bench(0,-1.16,0,1.0);soft([M.maroon,M.teal,M.blue][k],0,.445,-1.16,.6,.06,.34,0,0,.02)})
  ;[-4.9,-1.85,1.2].forEach((z,k)=>loom(-9.85,z,k))
  // Sewing machines along the west wall.
  ;[-3.9,-2.3,-.7].forEach((z,k)=>{r.table(-14.02,z,pi/2,1.1,.6,.74,M.pale,M.iron)
   box(M.black,-14.04,.74,z,.18,.04,.44);box(M.black,-14.04,.78,z-.16,.1,.22,.09);box(M.black,-14.04,.96,z,.1,.09,.42);box(M.black,-14.04,.82,z+.17,.07,.14,.06);box(M.brassy,-13.985,.98,z,.004,.03,.24)
   put_wheel(-14.04,.95,z-.23);rod(M.chrome,-14.04,.78,z+.17,.008,.05);cone(-14.04,1.05,z-.05,k+2)
   box(yarn[(k*3)%9],-13.95,.745,z+.26,.3,.012,.32,.3);r.stool(-13.4,z,M.teak,.46)})
  function put_wheel(x,h,z){rod(M.iron,x,h,z,.13,.035,pi/2);rod(M.brassy,x,h,z-.002,.04,.04,pi/2)}
  // Spinning wheel on a mat.
  r.rug(-13.55,1.45,1.3,1.2,(c,W,H)=>{fill(c,'#b8935c',0,0,W,H);for(let k=0;k<H;k+=H/22)fill(c,'#a37c48',0,k,W,H/55)})
  r.place(-13.7,1.45,pi/2,()=>{box(M.teak,0,.06,0,.95,.07,.22);for(const i of [-1,1])box(M.walnut,i*.4,0,0,.07,.06,.3)
   for(const j of [-.07,.07]){box(M.walnut,.24,.13,j,.05,.36,.035);const ring=[];for(let i=0;i<=16;i++){const t=i*pi/8;ring.push([.24+.29*Math.sin(t),.48+.29*Math.cos(t),j])}tube(M.teak,ring,.014)
    for(let i=0;i<8;i++){const t=i*pi/8;box(M.pale,.24-.28*Math.sin(t)*-1,.48-.28*Math.cos(t),j,.016,.56,.012,0,0,t)}}
   rod(M.walnut,.24,.48,-.12,.05,.24,pi/2);box(M.walnut,-.36,.13,0,.05,.2,.12);rod(M.chrome,-.36,.31,-.13,.012,.26,pi/2);rod(M.wool,-.36,.31,-.05,.055,.11,pi/2)
   tube(M.cream,[[.24,.77,0],[-.36,.34,0],[.24,.19,0]],.004);r.solid(0,0,.95,.32)})
  soft(M.maroon,-13.15,.014,1.45,.5,.09,.5);ball(M.wool,-13.4,.02,2.05,.16,.12)
  // Yarn racks: west wall and the south bay.
  const rack=(x,z,a,w,seed)=>r.shelf(x,z,a,w,1.85,.34,4,M.pale,(h,in_,i)=>{const n=Math.floor(in_/.15);for(let k=0;k<n;k++)cone(-in_/2+.08+k*.15,h,.03,k+i*2+seed+(k>>2))})
  rack(-14.17,3.5,pi/2,1.7,0);rack(-13.55,8.84,pi,1.3,3);rack(-12.1,8.84,pi,1.3,6)
  // Cutting table with cloth, scissors and tape.
  r.table(-13.15,6.55,0,1.7,.85,.82,M.pale,M.teak)
  r.floor(r.picture(.9,.6,kutch(3,'#2d6e6a')),-13.4,.822,6.55,.9,.6,.08);box(M.cotton,-12.7,.82,6.4,.3,.05,.42,.2);box(M.rose,-12.68,.87,6.4,.28,.04,.4,-.1)
  for(const i of [-1,1]){box(M.steel,-12.75,.825,6.82,.22,.008,.018,i*.25);rod(M.black,-12.88,.822,6.82+i*.045,.06,.012)}box(M.yellow,-13.1,.825,6.84,.5,.004,.02,-.15)
  for(let k=0;k<6;k++){r.rod(yarn[(k+1)%9],-14.2,0,7.35+k*.17,.14,1.15+(k%3)*.12,0,.09)}r.solid(-14.2,7.8,.3,1.05)
  // Knitting circle.
  const cx=-11.55,cz=4.0
  r.floor(r.picture(2.5,2.5,(c,W,H)=>{fill(c,'#9a5a3c',0,0,W,H);['#7a2430','#e2a32b','#1f5c57','#f2e8cf','#7a2430'].forEach((q,k)=>{c.strokeStyle=q;c.lineWidth=W*.03;c.beginPath();c.arc(W/2,H/2,W*(.46-k*.075),0,pi*2);c.stroke()})}),cx,.012,cz,2.4,2.4)
  for(let i=0;i<6;i++){const t=i*pi/3+pi/6,x=cx+1.05*Math.sin(t),z=cz+1.05*Math.cos(t);r.chair(x,z,t+pi,i%2?M.teal:M.saffron)
   const bx=cx+.72*Math.sin(t+.42),bz=cz+.72*Math.cos(t+.42)
   r.flare(M.jute,bx,.012,bz,.3,.16);for(let k=0;k<3;k++)ball(yarn[(i+k*3)%9],bx+Math.sin(k*2.1)*.065,.11,bz+Math.cos(k*2.1)*.065,.11);r.solid(bx,bz,.28,.28,false)
   r.place(x,z,t+pi,()=>{box(yarn[(i+4)%9],0,.485,.1,.2,.012,.16,.2);for(const k of [-1,1])box(M.steel,k*.04,.502,.12,.006,.006,.28,k*.5)})}
  // Finished shawls on a rail along the east wall.
  rod(M.brassy,-9.08,2.05,2.6,.025,3.6,pi/2);for(const z of [2.65,4.4,6.15])box(M.brassy,-9.0,2.04,z,.14,.025,.025)
  ;[['#7a2430',0],['#1c1c1e',1],['#1f5c57',2],['#b5542c',3],['#2d2a55',4]].forEach(([base,s],k)=>{const z=2.95+k*.7,m=r.picture(.56,1.3,(c,W,H)=>{c.save();kutch(s,base)(c,W,H*.3);c.translate(0,H*.3);fill(c,base,0,0,W,H*.7);c.translate(0,H*.42);kutch(s+1,base)(c,W,H*.24);c.restore();for(let x=2;x<W;x+=W/16)fill(c,base,x,H*.965,W/40,H*.035);for(let x=W/32;x<W;x+=W/16)fill(c,'#efe6d2',x,H*.965,W/34,H*.035)})
   box(M.cream,-9.08,.76,z,.028,1.32,.56);r.wall(m,-9.098,.77,z,.56,1.3,-pi/2)})
  r.solid(-9.07,4.35,.14,3.5,false)
  // Walls.
  r.frame(-14.36,2.15,1.45,pi/2,1.5,.7,kutch(1,'#7a2430'),M.teak)
  r.frame(-14.36,1.45,-2.3,pi/2,2.4,.75,chart(['हस्तकला','कच्छ की बुनाई  •  सिलाई  •  कताई']))
  r.frame(-8.93,1.9,-3.4,-pi/2,1.2,.8,kutch(3,'#20384f'),M.teak);r.frame(-8.93,1.9,.0,-pi/2,1.2,.8,kutch(4,'#1c1c1e'),M.teak)
  r.frame(-11.6,1.0,-6.79,0,2.0,1.1,(c,W,H)=>{fill(c,'#7a2430',0,0,W,H);for(let j=0;j<4;j++)for(let k=0;k<8;k++){const x=W*(k+.5)/8,y=H*(j+.5)/4;['#e2a32b','#f2e8cf','#1f5c57'].forEach((q,n)=>{c.fillStyle=q;c.beginPath();const s=H*(.11-n*.035);c.moveTo(x,y-s);c.lineTo(x+s,y);c.lineTo(x,y+s);c.lineTo(x-s,y);c.fill()})}},M.teak)
  r.clock(-12.85,2.4,9.02,pi)
  for(const z of [-1.1,4.3])r.fan(-10.4,z);r.fan(-13.1,-.7)
  for(const z of [-3.6,.4,3.6]){r.tubeLight(-14.36,2.95,z,pi/2);r.tubeLight(-8.93,2.95,z-.4,-pi/2)}
  r.plant(-14.0,5.2,1.1);r.plant(-9.3,6.2,1.0)
  // WC at the south end.
  r.wc(-8.93,7.37,-pi/2);r.tiles(-8.93,7.37,-pi/2,1.2,1.6);r.tiles(-10.04,6.77,0,2.22,1.6);r.tiles(-10.04,7.97,pi,2.22,1.45)
  r.basin(-9.95,7.97,pi);r.bucket(-9.35,7.75);r.tubeLight(-8.93,2.6,7.37,-pi/2,.6)
 })

 // ---- Playschool
 room({id:'playschool',name:'Playschool',english:'Nursery for small children',b:'w',f:1,rect:[-8.78,-6.79,-3.35,6.62],stand:[-5.1,-5.55],look:[-6.6,1.0],
  about:'Small children play, draw and nap here while learning their first letters and numbers.'},r=>{
  const {M,box,rod,soft,ball,tube,put}=r
  const bright=[M.red,M.yellow,M.green,M.plastic,r.stuff(0xe87a2a),r.stuff(0x8e5bb5),r.stuff(0xe86f97)]
  const kidChair=(x,z,a,m)=>r.place(x,z,a,()=>{r.legs(m,.28,.28,.27,.035);r.soft(m,0,.26,0,.31,.04,.31,0,0,.015);for(const i of [-1,1])box(m,i*.12,.29,-.135,.035,.27,.03);r.soft(m,0,.44,-.14,.3,.13,.03,0,0,.012);r.solid(0,0,.28,.28)})
  ;[[-7.55,-4.55,0],[-7.55,-2.2,3],[-4.6,-2.1,1]].forEach(([x,z,k])=>{rod(bright[k],x,.46,z,.82,.045);rod(M.white,x,0,z,.09,.46);rod(M.white,x,0,z,.42,.025);r.solid(x,z,.72,.72)
   for(let i=0;i<4;i++){const t=i*pi/2+pi/4;kidChair(x+.6*Math.sin(t),z+.6*Math.cos(t),t+pi,bright[(k+i+1)%7])
    box(M.paper,x+.23*Math.sin(t),.506,z+.23*Math.cos(t),.21,.004,.16,t);box(bright[(i+k+3)%7],x+.23*Math.sin(t)+.06,.51,z+.23*Math.cos(t),.015,.012,.11,t+.6)}
   r.flare(bright[(k+2)%7],x,.505,z,.11,.11);for(let i=0;i<5;i++)rod(bright[i],x+Math.sin(i*1.3)*.02,.55,z+Math.cos(i*1.3)*.02,.012,.15,Math.sin(i)*.25,Math.cos(i)*.25)})
  // Alphabet play mat and building blocks.
  const letters='ABCDEFGHIJKLMNOPQRSTUVWX',hue=['#e4574a','#f2bd36','#54a35c','#3f86c4','#e8833a','#8e6bbd']
  r.floor(r.picture(2.4,3.6,(c,W,H)=>{const q=W/4,s=H/6;for(let j=0;j<6;j++)for(let i=0;i<4;i++){fill(c,hue[(i+j*2)%6],i*q,j*s,q+1,s+1);words(c,letters[j*4+i],i*q+q/2,j*s+s/2,s*.62,'#fff',q*.8,'Arial');c.strokeStyle='#fff7';c.lineWidth=3;c.strokeRect(i*q,j*s,q,s)}}),-6.2,.014,1.0,2.4,3.6)
  const blocks=(x,z,n,k)=>{for(let i=0;i<n;i++)box(bright[(k+i)%7],x+(i%2)*.02,.016+i*.13,z,.13,.128,.13,i*.3);r.solid(x,z,.16,.16,false)}
  blocks(-6.7,.2,4,0);blocks(-6.45,.35,2,3);blocks(-5.6,1.6,5,2);blocks(-6.8,2.1,1,5)
  for(let i=0;i<9;i++)box(bright[i%7],-6.1+Math.sin(i*2.3)*.45,.016,.9+Math.cos(i*1.7)*.35,.11,.11,.11,i*.7)
  ball(M.red,-5.5,.016,.25,.26);ball(M.plastic,-6.9,.016,1.25,.2)
  // Toy shelves on the west wall.
  const toys=(h,w,i)=>{const n=Math.floor(w/.3);for(let k=0;k<n;k++){const x=-w/2+.16+k*.3,c=bright[(k+i*3)%7]
    if((k+i)%3===0){box(c,x,h,0,.23,.17,.24);box(M.white,x,h+.17,0,.25,.025,.26)}else if((k+i)%3===1){ball(c,x,h,0,.17);ball(M.cream,x,h+.15,0,.11);for(const s of [-1,1])ball(c,x+s*.045,h+.23,0,.045)}else{for(let j=0;j<4;j++)rod(bright[(j+k)%7],x,h+j*.045,0,.17-j*.028,.04);ball(M.yellow,x,h+.18,0,.05)}}}
  r.shelf(-8.6,-.2,pi/2,1.5,1.05,.32,3,M.pale,toys);r.shelf(-8.6,1.45,pi/2,1.5,1.05,.32,3,M.pale,toys)
  // Low book rack on the east wall.
  r.place(-3.55,-.1,-pi/2,()=>{for(const i of [-1,1])box(M.pale,i*.68,0,0,.04,.85,.34);box(M.pale,0,0,-.15,1.36,.85,.02)
   for(let j=0;j<3;j++){box(M.pale,0,.12+j*.25,0,1.34,.025,.3);box(M.pale,0,.14+j*.25,.14,1.34,.05,.02);for(let k=0;k<5;k++)box(bright[(j*2+k)%7],-.53+k*.265,.145+j*.25,.04,.21,.22,.018,0,-.18)}r.solid(0,0,1.4,.34)})
  // Slide.
  r.place(-4.3,2.4,0,()=>{for(const i of [-1,1]){for(const j of [-.45,0])box(M.plastic,i*.22,0,j-.3,.05,j<-.2?1.15:.72,.05);box(M.red,i*.23,.72,-.53,.035,.4,.5)}
   box(M.yellow,0,.7,-.53,.5,.05,.5);for(let k=0;k<3;k++)box(M.green,0,.18+k*.18,-.86-(2-k)*.1,.44,.035,.12)
   for(const i of [-1,1])box(M.plastic,i*.2,0,-1.02,.035,.75,.04,0,.45)
   box(M.yellow,0,.4,.22,.4,.03,1.19,0,.55);box(M.yellow,0,.09,.83,.4,.03,.3);for(const i of [-1,1]){box(M.red,i*.21,.43,.22,.03,.09,1.19,0,.55);box(M.red,i*.21,.11,.83,.03,.08,.3)}
   r.solid(0,-.1,.52,2.2)})
  // Rocking horse.
  r.place(-7.7,4.0,.5,()=>{for(const i of [-1,1]){const arc=[];for(let k=0;k<=8;k++){const u=-.5+k/8;arc.push([i*.15,.04+u*u*.6,u])}tube(M.red,arc,.025)
    for(const j of [-1,1])box(M.pale,i*.11,.05,j*.22,.05,.4,.06,0,-j*.15)}
   r.soft(M.pale,0,.4,0,.24,.2,.6,0,0,.08);r.soft(M.pale,0,.52,.28,.14,.38,.17,0,.35,.05);r.soft(M.pale,0,.8,.45,.15,.16,.3,0,.25,.05);for(const i of [-1,1])r.taper(M.walnut,i*.05,.95,.38,.05,.1)
   box(M.maroon,0,.61,-.04,.26,.035,.24);for(let k=0;k<5;k++)box(M.walnut,0,.64+k*.07,.21+k*.04,.035,.09,.06);rod(M.walnut,-.16,.82,.38,.028,.32,0,-pi/2);box(M.walnut,0,.35,-.34,.05,.22,.07,0,.5)
   for(const i of [-1,1])ball(M.black,i*.08,.87,.52,.025);r.solid(0,0,.4,1.0)})
  // A basket of soft toys and a teacher's chair.
  r.flare(M.jute,-4.0,0,4.4,.6,.35);for(let i=0;i<6;i++)ball(bright[i],-4.0+Math.sin(i*1.1)*.15,.28+(i%2)*.06,4.4+Math.cos(i*1.1)*.15,.2);r.solid(-4.0,4.4,.6,.6)
  r.chair(-8.2,5.8,pi/2+.5,M.maroon);r.table(-7.3,6.25,0,.7,.45,.55,M.pale);for(let k=0;k<5;k++)box(bright[k],-7.4,.55+k*.022,6.25,.28,.02,.22,k*.1);r.flare(M.steel,-7.05,.55,6.25,.07,.12)
  // Sleeping mats in the south bay.
  for(let k=0;k<4;k++){const x=-5.95+k*.7;soft(bright[(k+2)%7],x,.008,8.17,.58,.055,1.25,0,0,.025);soft(M.cotton,x,.063,8.6,.4,.09,.24,0,0,.04);soft(M.cream,x,.063,7.97,.56,.025,.6,0,0,.01)}
  r.solid(-4.9,8.17,2.75,1.3,false)
  for(let k=0;k<5;k++){rod(bright[k],-3.95+(k%2)*.02,.09+(k>2?.17:0),8.78,.18,.01);rod(bright[(k+1)%7],-6.25+k*.36,.1,8.9,.18,.3,0,-pi/2)}
  // Coat hooks with little bags.
  box(M.pale,-3.38,1.05,-4.35,.035,.12,2.1)
  for(let k=0;k<7;k++){const z=-5.25+k*.3;rod(M.brassy,-3.4,1.11,z,.022,.08,0,pi/2);if(k!==4){soft(bright[k],-3.45,.62,z,.12,.34,.24,0,0,.05);box(bright[k],-3.45,.95,z,.015,.17,.11)}}
  r.solid(-3.45,-4.35,.2,2.1,false)
  for(let k=0;k<7;k++){const z=-5.25+k*.3;for(const s of [-1,1])soft(M.dark,-3.56+s*.0,.004,z+s*.05,.19,.055,.075,0,0,.025)}
  // Bunting.
  const tri=new T.BufferGeometry();tri.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,0,-1,0,.5,0,0,-.5,0,0,.5,0,0,0,-1,0],3));tri.computeVertexNormals()
  for(const z of [-3.3,.0,3.3,5.6]){const n=18,at=i=>[-8.76+5.39*i/n,3.3-.35*Math.sin(pi*i/n),z];tube(M.cream,[0,3,6,9,12,15,18].map(at),.006)
   for(let i=0;i<n;i++){const p=at(i+.5);put(tri,bright[(i+(z|0)+7)%7],p[0],p[1],p[2],.2,.22,1,0)}}
  // Wall drawings.
  const sun=(c,W,H)=>{fill(c,'#bfe3f2',0,0,W,H);fill(c,'#79b85a',0,H*.78,W,H);c.strokeStyle='#f2a51f';c.lineWidth=H*.03;for(let i=0;i<12;i++){const t=i*pi/6;c.beginPath();c.moveTo(W*.5+H*.24*Math.cos(t),H*.4+H*.24*Math.sin(t));c.lineTo(W*.5+H*.34*Math.cos(t),H*.4+H*.34*Math.sin(t));c.stroke()}c.fillStyle='#ffd23f';c.beginPath();c.arc(W*.5,H*.4,H*.2,0,pi*2);c.fill();c.fillStyle='#8a5a10';for(const s of [-1,1]){c.beginPath();c.arc(W*.5+s*H*.07,H*.36,H*.02,0,pi*2);c.fill()}c.strokeStyle='#8a5a10';c.lineWidth=H*.018;c.beginPath();c.arc(W*.5,H*.41,H*.09,.3,pi-.3);c.stroke()
   for(const [x,y] of [[.13,.2],[.83,.3]]){c.fillStyle='#fff';for(const [dx,s] of [[-.07,.07],[0,.1],[.08,.065]]){c.beginPath();c.arc(W*(x+dx),H*y,H*s,0,pi*2);c.fill()}}for(let i=0;i<14;i++)words(c,'🌼',W*(i+.5)/14,H*(.86+(i%2)*.06),H*.08,'#000',W*.07,'Arial')}
  const animals=(c,W,H)=>{fill(c,'#fdf3cf',0,0,W,H);['🐘','🦒','🐒','🦚','🐇','🐢'].forEach((t,i)=>words(c,t,W*(i+.5)/6,H*.45,H*.45,'#000',W*.15,'Arial'));['हाथी','जिराफ','बंदर','मोर','खरगोश','कछुआ'].forEach((t,i)=>words(c,t,W*(i+.5)/6,H*.83,H*.14,'#5b2a6b',W*.14))}
  const numbers=(c,W,H)=>{fill(c,'#fff',0,0,W,H);for(let i=0;i<10;i++){const x=W*(i%5+.5)/5,y=H*(Math.floor(i/5)+.5)/2;c.fillStyle=hue[i%6];c.beginPath();c.arc(x,y,H*.21,0,pi*2);c.fill();words(c,String(i+1),x,y,H*.24,'#fff',W*.15,'Arial')}}
  r.frame(-8.78,1.35,.6,pi/2,3.0,1.45,sun,M.yellow);r.frame(-3.35,1.25,1.9,-pi/2,3.2,.8,animals,M.green)
  r.frame(-8.78,1.2,-3.35,pi/2,1.8,.85,numbers,M.plastic)
  r.frame(-6.3,1.0,-6.79,0,2.2,1.1,(c,W,H)=>{fill(c,'#2a5f4a',0,0,W,H);words(c,'अ आ इ ई',W/2,H*.3,H*.24,'#fff6d8',W*.9);words(c,'ABC  123',W/2,H*.7,H*.24,'#ffd98a',W*.9,'Arial')},M.pale)
  r.frame(-4.9,1.0,9.02,pi,2.2,1.0,(c,W,H)=>{fill(c,'#1f2c55',0,0,W,H);c.fillStyle='#fdf0b0';c.beginPath();c.arc(W*.25,H*.4,H*.2,0,pi*2);c.fill();c.fillStyle='#1f2c55';c.beginPath();c.arc(W*.29,H*.36,H*.18,0,pi*2);c.fill();for(let i=0;i<30;i++)words(c,'★',W*((i*37)%97)/97,H*((i*53)%89)/89,H*(.05+i%3*.02),'#fdf0b0',20,'Arial')},M.pale)
  for(const z of [-1.0,4.6])r.fan(-4.6,z);r.fan(-7.4,3.2)
  for(const z of [-3.8,.2,4.2]){r.tubeLight(-8.78,2.9,z,pi/2);r.tubeLight(-3.35,2.9,z,-pi/2)}
  r.clock(-7.6,2.55,-6.79,0);r.plant(-8.4,-6.35,1.0)
  // WC at the south end, with a low basin.
  r.wc(-8.78,7.37,pi/2);r.tiles(-8.78,7.37,pi/2,1.2,1.6);r.tiles(-7.67,6.77,0,2.22,1.6,'#f4e3c8');r.tiles(-7.67,7.97,pi,2.22,1.45,'#f4e3c8')
  r.basin(-7.7,7.97,pi);r.bucket(-8.3,7.75,M.red);r.tubeLight(-8.78,2.6,7.37,pi/2,.6)
 })

 // ---- Vividhalakshi Hall
 room({id:'hall',name:'Vividhalakshi Hall',english:'Multipurpose hall with a stage',b:'w',f:1,rect:[49.07,-26.53,58.08,.96],stand:[53.575,-2.4],look:[53.575,-24],
  about:'Talks, festivals, children\'s programmes and community gatherings are held in this hall before a raised stage.'},r=>{
  const {M,box,rod,soft,ball,tube,turn}=r
  const gold=M.brassy,wine=r.stuff(0x6e1a28,{grain:'weave',rough:.9}),deep=r.stuff(0x55111f,{grain:'weave',rough:.95})
  // Stage platform with a panelled front and three steps at the west end.
  box(M.walnut,53.575,0,-24.28,9.0,.57,4.48);box(M.teak,53.575,.57,-24.26,9.01,.035,4.54);r.solid(53.575,-24.265,9.01,4.53,false)
  for(let k=0;k<7;k++){const x=50.85+k*1.14;box(M.teak,x,.08,-22.028,.98,.42,.02);box(M.walnut,x,.13,-22.015,.82,.32,.012);ball(gold,x,.25,-22.012,.09,.09,.03)}
  box(gold,54.1,.52,-21.995,7.9,.025,.018)
  for(let k=0;k<3;k++){const z=-21.29-k*.3;box(M.walnut,49.445,0,z-.0,.74,.15*(k+1)-.03,.3);box(M.teak,49.445,.15*(k+1)-.03,z+.005,.75,.03,.31)}
  r.solid(49.445,-21.55,.75,.92)
  // Proscenium: pelmet, side drapes and a scalloped valance.
  box(wine,53.575,2.92,-22.82,9.0,.52,.14);box(gold,53.575,2.92,-22.74,9.0,.04,.02);box(gold,53.575,3.36,-22.74,9.0,.04,.02)
  for(let k=0;k<12;k++){const x=49.45+k*.75;r.put(softShape(.76,.3,.09,.045),k%2?wine:deep,x,2.66,-22.76,1,1,1);ball(gold,x+.375,2.55,-22.72,.07,.12,.05)}
  for(const [x,w] of [[49.62,1.02],[57.53,1.02]]){r.curtain(x,-22.86,0,w,.61,2.92,wine,false);box(gold,x,1.45,-22.75,w+.04,.07,.04)}
  // Backdrop and back wings.
  r.curtain(50.3,-26.5,0,2.3,.61,3.3,deep);r.curtain(56.85,-26.5,0,2.3,.61,3.3,deep)
  r.wall(r.picture(4.2,2.6,(c,W,H)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#f6b64b');g.addColorStop(1,'#fdeac0');fill(c,g,0,0,W,H)
   c.strokeStyle='#9c3b1c';c.lineWidth=W*.012;c.strokeRect(W*.025,W*.025,W*.95,H-W*.05)
   c.fillStyle='#fff6e0';c.beginPath();c.arc(W/2,H*.5,H*.27,0,pi*2);c.fill();for(let i=0;i<24;i++){const t=i*pi/12;c.strokeStyle='#d9842a';c.lineWidth=W*.006;c.beginPath();c.moveTo(W/2+H*.29*Math.cos(t),H*.5+H*.29*Math.sin(t));c.lineTo(W/2+H*.36*Math.cos(t),H*.5+H*.36*Math.sin(t));c.stroke()}
   words(c,'जय जिनेन्द्र',W/2,H*.5,H*.11,'#7a2430',H*.5);words(c,'परस्परोपग्रहो जीवानाम्',W/2,H*.91,H*.085,'#7a2430',W*.8);words(c,'अहिंसा परमो धर्मः',W/2,H*.1,H*.085,'#7a2430',W*.8)}),53.575,.62,-26.515,4.2,2.6)
  r.solid(53.575,-26.4,.1,.1,false)
  // Lectern with microphone on the apron.
  r.place(51.0,-22.4,.2,()=>{box(M.walnut,0,.61,0,.46,.05,.36);box(M.teak,0,.66,0,.38,.98,.26);box(M.walnut,0,1.63,.01,.58,.045,.42,0,.22);box(gold,0,1.2,.135,.2,.2,.01);box(gold,0,1.0,.135,.3,.012,.008)
   tube(M.black,[[.14,1.66,-.05],[.16,1.88,-.1],[.06,1.97,-.16]],.008);ball(M.black,.05,1.94,-.17,.055,.07,.055)},0)
  // Brass samai lamp with five flames.
  turn(gold,55.9,.605,-22.45,[[.001,0],[.17,.01],[.19,.05],[.07,.1],[.035,.16],[.03,.45],[.06,.49],[.028,.53],[.026,.8],[.11,.84],[.13,.89],[.04,.9],[.035,.97],[.05,1.0],[.001,1.07]])
  for(let i=0;i<5;i++){const t=i*pi*.4;ball(M.lamp,55.9+.11*Math.sin(t),1.49,-22.45+.11*Math.cos(t),.03,.07,.03)}
  // Marigold pots and a low seat for a speaker.
  for(const x of [50.7,52.5,54.65,56.5]){r.flare(M.copper,x,.605,-22.2,.22,.18);for(let i=0;i<7;i++)ball(i%2?M.yellow:M.saffron,x+Math.sin(i*.9)*.06,.76+(i===0?.05:0),-22.2+(i?Math.cos(i*.9)*.06:0),.09)}
  box(M.walnut,53.575,.605,-24.9,2.4,.28,1.1);soft(M.cotton,53.575,.885,-24.9,2.3,.09,1.0);soft(M.saffron,53.575,.95,-25.35,1.9,.36,.16,0,0,.07);for(const i of [-1,1])soft(wine,53.575+i*.98,.975,-24.95,.22,.22,.62,0,0,.1)
  // Loudspeakers and spotlights.
  for(const s of [-1,1]){const x=s<0?49.3:57.85;r.place(x,-21.0,-s*.75,()=>{box(M.black,0,2.05,0,.34,.58,.3);rod(M.dark,0,2.2,.15,.24,.02,pi/2);rod(M.dark,0,2.45,.15,.09,.02,pi/2);box(M.iron,0,2.3,-.19,.06,.06,.12)})}
  rod(M.iron,49.07,3.2,-20.6,.045,9.01,0,-pi/2)
  for(const x of [50.4,51.9,55.25,56.75]){rod(M.iron,x,3.04,-20.6,.025,.18);r.place(x,-20.6,0,()=>{box(M.black,0,2.88,-.0,.17,.17,.22,0,.4);rod(M.lamp,0,2.93,-.11,.13,.012,-pi/2+.4)})}
  // Chairs: fourteen rows with a centre aisle and side aisles.
  const chair=(x,z)=>{for(const i of [-1,1]){box(M.chrome,x+i*.19,0,z-.17,.028,.46,.028);box(M.chrome,x+i*.19,0,z+.18,.028,.84,.028)}box(wine,x,.44,z,.44,.045,.42);box(wine,x,.62,z+.185,.43,.21,.028)}
  for(let j=0;j<14;j++){const z=-19.6+j*1.03;for(const x0 of [50.12,54.3]){for(let i=0;i<5;i++)chair(x0+.275+i*.55,z);r.solid(x0+1.375,z,2.72,.44)}}
  // Runner down the middle.
  r.floor(r.picture(1.0,14.6,(c,W,H)=>{fill(c,'#8c2f2a',0,0,W,H);fill(c,'#e0b25a',W*.08,0,W*.04,H);fill(c,'#e0b25a',W*.88,0,W*.04,H)}),53.575,.012,-13.1,1.15,15.2)
  // Wall panels, curtain strips and exit signs.
  const panel=(x,z,a)=>r.place(x,z,a,()=>{box(M.walnut,0,0,.012,1.5,1.05,.022);for(let k=0;k<3;k++)box(M.teak,-.48+k*.48,.12,.028,.4,.8,.012);box(gold,0,1.07,.02,1.54,.025,.03)})
  for(const z of [-19.2,-17.5,-13.0,-10.9,-8.8,-6.7]){panel(49.07,z,pi/2);panel(58.08,z,-pi/2)}
  for(const z of [-.9]){panel(49.07,z,pi/2);panel(58.08,z,-pi/2)}
  for(const z of [-13.0,-8.8]){r.curtain(49.07,z+1.05,pi/2,.45,.2,3.05,wine);r.curtain(58.08,z+1.05,-pi/2,.45,.2,3.05,wine)}
  const toran=(c,W,H)=>{fill(c,'#f7ecd2',0,0,W,H);for(let i=0;i<9;i++){const x=W*(i+.5)/9;c.fillStyle=i%2?'#e2861f':'#2f7d46';c.beginPath();c.moveTo(x-W/20,H*.05);c.lineTo(x+W/20,H*.05);c.lineTo(x,H*.3);c.fill()}c.strokeStyle='#9c3b1c';c.lineWidth=H*.02;c.strokeRect(H*.03,H*.03,W-H*.06,H*.94)}
  ;[['अहिंसा',49.07,-19.2,pi/2],['सत्य',58.08,-19.2,-pi/2],['अपरिग्रह',49.07,-10.9,pi/2],['अनेकान्त',58.08,-10.9,-pi/2],['क्षमा',49.07,-6.7,pi/2],['करुणा',58.08,-6.7,-pi/2]].forEach(([t,x,z,a])=>r.frame(x,1.55,z,a,1.1,.7,(c,W,H)=>{toran(c,W,H);words(c,t,W/2,H*.62,H*.27,'#7a2430',W*.85)},gold))
  for(const [x,z,a] of [[49.07,-15.34,pi/2],[58.08,-15.34,-pi/2],[49.07,-4.04,pi/2],[58.08,-4.04,-pi/2]])r.place(x,z,a,()=>{box(M.dark,0,2.3,.02,.56,.22,.03);r.wall(r.picture(.52,.18,(c,W,H)=>{fill(c,'#14703c',0,0,W,H);words(c,'EXIT',W/2,H*.54,H*.6,'#fff',W*.8,'Arial')}),0,2.32,.037,.52,.18)})
  // Back of the hall: welcome table, water, shoe shelf and a hall nameboard.
  r.table(50.6,.55,pi,1.6,.6,.76);r.floor(r.picture(1.5,.56,kutch(0,'#7a2430')),50.6,.778,.55,1.5,.56)
  r.flare(M.copper,50.2,.78,.55,.24,.22);for(let i=0;i<6;i++)ball(i%2?M.yellow:M.saffron,50.2+Math.sin(i)*.07,.97,.55+Math.cos(i)*.07,.1);box(M.paper,50.85,.782,.5,.3,.025,.22);for(let k=0;k<4;k++)r.flare(M.steel,51.1+(k%2)*.09,.78,.45+(k>>1)*.12,.065,.1)
  r.place(56.4,.6,pi,()=>{box(M.steel,0,0,0,.5,.95,.45);box(M.dark,0,.62,.23,.34,.2,.01);for(const i of [-1,1])rod(M.chrome,i*.08,.74,.26,.03,.06,pi/2);turn(M.steel,0,.95,0,[[.001,0],[.19,.01],[.19,.42],[.1,.47],[.001,.48]]);r.solid(0,0,.5,.45)})
  r.shelf(57.4,.73,pi,1.0,.8,.34,3,M.teak)
  r.frame(53.575,1.45,.96,pi,3.4,.9,chart(['विविधलक्षी सभागृह','आपका स्वागत है']),gold)
  for(const z of [-19.2,-13.1,-7.1,-1.1])for(const x of [50.75,56.4])r.fan(x,z)
  for(const z of [-17.6,-11.9,-6.0,-1.6]){r.tubeLight(49.07,3.0,z,pi/2);r.tubeLight(58.08,3.0,z,-pi/2)}
  r.plant(49.5,-20.1,1.2);r.plant(57.6,-20.3,1.3);r.plant(49.5,-2.2,1.2);r.plant(57.6,-2.2,1.2)
 })

 // ---- Changing room with its bath
 room({id:'changing',name:'Changing Room',english:'Green room for the stage',b:'w',f:1,rect:[49.07,-32.01,53.48,-26.68],stand:[50.35,-28.0],look:[52.9,-30.4],
  about:'Performers dress and get ready here before they go on stage.'},r=>{
  const {M,box,rod,soft,ball,tube,turn}=r
  r.rug(51.1,-29.35,1.9,2.1)
  // Dressing tables with lit mirrors along the east wall.
  ;[-31.35,-30.25,-29.15,-28.05].forEach((z,k)=>{r.place(53.25,z,-pi/2,()=>{box(M.pale,0,.73,0,1.02,.04,.44);for(const i of [-1,1])box(M.walnut,i*.48,0,0,.04,.73,.4);box(M.walnut,0,.58,.0,.92,.15,.4);box(M.brassy,0,.645,.21,.16,.018,.012)
    box(M.walnut,0,.92,-.215,.72,.92,.02);box(M.mirror,0,.96,-.202,.6,.84,.008)
    for(const i of [-1,1])for(let j=0;j<5;j++)ball(M.lamp,i*.33,1.02+j*.17,-.19,.055);for(let j=-1;j<2;j++)ball(M.lamp,j*.18,1.82,-.19,.055)
    for(let j=0;j<4;j++)rod([M.rose,M.teal,M.white,M.saffron][(j+k)%4],-.35+j*.09,.77,-.08+(j%2)*.05,.045,.09+(j%3)*.025);box(M.maroon,.22,.77,.02,.2,.05,.14,.2);box(M.walnut,.05,.77,.1,.18,.015,.035,-.3);r.solid(0,0,1.02,.44)})
   ;const sz=k?z:-30.95;r.stool(52.55,sz,M.teak,.46);soft([M.maroon,M.teal][k%2],52.55,.46,sz,.34,.05,.34,0,0,.02)})
  // Costume rail on the south wall.
  r.place(51.0,-26.98,pi,()=>{for(const i of [-1,1]){rod(M.chrome,i*.6,0,0,.03,1.72);box(M.chrome,i*.6,0,0,.05,.04,.42)}rod(M.chrome,-.62,1.71,0,.028,1.24,0,-pi/2)
   const c=[M.saffron,M.maroon,M.teal,M.rose,M.blue,M.yellow,M.sage,M.cream,M.red]
   for(let i=0;i<11;i++){const u=-.52+i*.104;box(M.walnut,u,1.63,0,.012,.02,.36);tube(M.chrome,[[u,1.65,0],[u,1.73,0],[u,1.75,.02]],.005);soft(c[i%9],u,.55+(i%3)*.12,0,.07,1.08-(i%3)*.12,.4,0,0,.025);box(M.brassy,u,1.0+(i%2)*.2,0,.076,.035,.405)}
   r.solid(0,0,1.3,.45)})
  r.cupboard(52.45,-26.96,pi,1.0,2.05,.52)
  // Bench, full-length mirror, screen and trunk on the west side.
  r.bench(49.3,-30.0,pi/2,1.3);soft(M.saffron,49.3,.445,-30.2,.34,.07,.5);box(M.maroon,49.3,.445,-29.65,.3,.1,.34,.2)
  glass(r,49.07,.25,-28.85,pi/2,.6,1.65)
  for(const [x,z,a] of [[49.35,-31.15,.9],[49.83,-31.33,-.2],[50.3,-31.5,.7]])r.place(x,z,a,()=>{for(const i of [-1,1])box(M.walnut,i*.27,0,0,.04,1.65,.04);box(M.walnut,0,1.6,0,.54,.05,.04);box(M.walnut,0,.15,0,.54,.05,.04);box(M.sage,0,.2,0,.5,1.4,.015);r.solid(0,0,.56,.1)})
  box(M.iron,51.2,0,-31.75,.8,.38,.45);box(M.brassy,51.2,.28,-31.52,.82,.03,.01);box(M.maroon,51.1,.38,-31.75,.4,.07,.3,.15);r.solid(51.2,-31.75,.8,.45)
  // A dandiya basket and drum.
  r.flare(M.jute,53.2,0,-31.78,.34,.3);for(let i=0;i<10;i++)rod([M.red,M.yellow,M.green,M.saffron][i%4],53.2+Math.sin(i*2.4)*.08,.1,-31.78+Math.cos(i*2.4)*.07,.022,.55,Math.cos(i)*.16,Math.sin(i)*.16);r.solid(53.2,-31.78,.34,.34)
  r.frame(49.07,2.15,-30.0,pi/2,1.1,.5,chart(['Changing Room','कृपया शांति रखें']))
  r.curtain(50.23,-32.01,0,1.7,.75,2.5,M.rose)
  r.clock(53.48,2.4,-29.7,-pi/2);r.fan(50.1,-28.0);r.fan(52.6,-31.0)
  r.tubeLight(50.2,2.9,-26.68,pi,.9);r.tubeLight(53.48,2.75,-31.0,-pi/2,.9)
  // Bath and WC to the north.
  r.wc(53.95,-35.01,0);r.basin(51.72,-34.0,pi/2);glass(r,51.72,1.15,-34.0,pi/2,.45,.6);r.towel(51.72,1.5,-34.55,pi/2)
  r.shower(54.84,-33.0,-pi/2)
  r.tiles(53.28,-35.01,0,3.12,1.55);r.tiles(51.72,-33.58,pi/2,2.85,1.55);r.tiles(54.84,-33.58,-pi/2,2.85,2.2);r.tiles(53.83,-32.16,pi,2.0,1.55)
  r.floor(r.picture(1.0,1.2,(c,W,H)=>{fill(c,'#9fb8b4',0,0,W,H);for(let i=0;i<W;i+=W/6)fill(c,'#8aa39f',i,0,3,H);for(let j=0;j<H;j+=H/7)fill(c,'#8aa39f',0,j,W,3)}),54.3,.008,-33.0,1.0,1.4)
  r.tubeLight(51.72,2.6,-33.6,pi/2,.6)
 })

 // ---- Kitchen for the hall
 room({id:'pantry',name:'Kitchen',english:'Pantry for tea and snacks at the hall',b:'w',f:1,rect:[45.03,-32.01,48.92,-27.94],stand:[48.0,-29.0],look:[46.0,-31.6],
  about:'Volunteers boil water and make tea and simple snacks here for programmes in the hall.'},r=>{
  const {M,box,rod,soft,ball,tube,turn}=r
  r.tiles(45.47,-32.01,0,.87,.9,'#e8efe0',.87);r.tiles(48.06,-32.01,0,.24,.9,'#e8efe0',.87)
  // Counter under the window with sink and two-burner stove.
  box(M.teak,46.55,.08,-31.74,3.0,.74,.5);box(M.walnut,46.55,0,-31.76,2.94,.08,.46);box(M.dark,46.55,.82,-31.71,3.04,.045,.6);r.solid(46.55,-31.71,3.04,.6)
  for(let k=0;k<6;k++){const x=45.3+k*.5;box(M.walnut,x,.12,-31.482,.46,.66,.015);rod(M.brassy,x+(k%2?-.17:.17),.55,-31.465,.016,.12)}
  box(M.steel,45.6,.866,-31.7,.62,.006,.44);box(M.iron,45.6,.873,-31.7,.5,.004,.34)
  rod(M.chrome,45.6,.866,-31.93,.035,.26);tube(M.chrome,[[45.6,1.11,-31.93],[45.6,1.17,-31.85],[45.6,1.08,-31.77]],.013)
  box(M.steel,46.95,.866,-31.7,.68,.09,.36)
  for(const i of [-1,1]){const x=46.95+i*.17;rod(M.black,x,.956,-31.7,.2,.012);rod(M.brassy,x,.968,-31.7,.08,.012);for(let k=0;k<4;k++)box(M.iron,x+Math.cos(k*pi/2)*.08,.968,-31.7+Math.sin(k*pi/2)*.08,.08,.014,.014,-k*pi/2);rod(M.black,x,.9,-31.52,.04,.025,pi/2)}
  turn(M.steel,46.78,.982,-31.7,[[.001,0],[.09,.005],[.11,.04],[.11,.11],[.115,.115],[.02,.14],[.02,.17],[.001,.17]]);box(M.black,46.93,1.07,-31.7,.12,.018,.03)
  turn(M.copper,47.65,.866,-31.75,[[.001,0],[.12,.01],[.15,.1],[.12,.2],[.06,.24],[.08,.28],[.001,.28]])
  for(let k=0;k<3;k++)r.flare(M.steel,47.95,.866+k*.085,-31.82,.2-k*.012,.08)
  // Tea urn and cups on a side table.
  r.table(45.33,-28.6,pi/2,1.0,.55,.76,M.steel,M.iron)
  turn(M.steel,45.3,.76,-28.85,[[.001,0],[.15,.01],[.15,.03],[.17,.05],[.17,.42],[.14,.46],[.03,.49],[.035,.53],[.001,.54]]);rod(M.black,45.47,.86,-28.85,.03,.07,0,-pi/2);box(M.black,45.53,.82,-28.85,.02,.07,.02)
  box(M.teak,45.35,.76,-28.38,.4,.02,.4);for(let i=0;i<3;i++)for(let j=0;j<3;j++){r.flare(M.ceramic,45.23+i*.12,.78,-28.5+j*.12,.075,.075)}
  // Shelves of steel vessels and jars on the west wall.
  r.shelf(45.2,-30.15,pi/2,1.6,1.9,.32,4,M.pale,(h,w,i)=>{for(let k=0;k<6;k++){const x=-w/2+.13+k*(w-.26)/5
    if(i===0)turn(M.steel,x,h,0,[[.001,0],[.09,.005],[.11,.14],[.12,.15],[.001,.17]]);else if(i===1){rod(M.steel,x,h,0,.17,.22);rod(M.brassy,x,h+.22,0,.18,.025)}else if(i===2){rod([M.yellow,M.cream,M.red,M.green,M.soil,M.paper][k],x,h,0,.13,.19);rod(M.steel,x,h+.19,0,.14,.03)}else for(let j=0;j<3+k%2;j++)rod(M.steel,x,h+j*.022,0,.2,.012)}})
  // Fridge in the north-east corner.
  r.place(48.55,-31.65,0,()=>{box(M.laminate,0,.04,0,.66,1.66,.66);box(M.grey,0,1.18,.335,.66,.012,.008);for(const y of [.75,1.28])box(M.chrome,-.25,y,.35,.03,.3,.03);box(M.black,0,0,0,.6,.04,.6);r.solid(0,0,.66,.66)})
  box(M.jute,48.55,1.7,-31.65,.42,.16,.34);r.bucket(46.25,-28.22)
  // A wall shelf, cloth and notices.
  box(M.pale,45.5,1.75,-31.9,.8,.03,.2);for(let k=0;k<5;k++){rod([M.yellow,M.red,M.cream,M.green,M.soil][k],45.2+k*.15,1.78,-31.9,.1,.15);rod(M.steel,45.2+k*.15,1.93,-31.9,.11,.02)}
  r.towel(45.03,1.5,-29.2,pi/2,M.saffron)
  r.frame(46.3,1.45,-27.94,pi,1.1,.65,chart(['भोजन शुद्धि','पानी छान कर पिएँ']))
  r.sign(48.42,2.5,-27.78,0,'रसोई','Kitchen',.9)
  r.curtain(46.92,-32.01,0,2.3,2.2,2.55,M.saffron)
  r.fan(45.9,-29.1);r.tubeLight(45.03,2.7,-30.1,pi/2)
 })
}
