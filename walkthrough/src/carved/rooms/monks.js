// Rooms for monks and nuns: Vaiyavach Kendra, Gochari Room, Upashray halls and their lobby.
{
 // The sample every other room follows: a care room where volunteers look after visiting and elderly monks.
 room({id:'vaiyavach',name:'Vaiyavach Kendra',english:'Care room for monks and nuns',b:'w',f:0,rect:[8.85,-18.7,13.68,-15.1],stand:[13.0,-15.75],look:[10.4,-17.6],
  about:'Volunteers serve visiting and elderly monks here: a simple cot, a seat, medicines and boiled water.'},r=>{
  const {M,box,rod,soft,turn}=r
  r.rug(11.3,-16.95,1.9,1.25)
  r.bed(9.45,-17.55,0,.95,1.95,M.saffron)
  r.table(10.25,-18.43,0,.45,.42,.5)
  turn(M.copper,10.2,.5,-18.45,[[.001,0],[.07,.01],[.1,.09],[.085,.17],[.045,.21],[.055,.25],[.001,.25]]);r.flare(M.steel,10.36,.5,-18.36,.065,.09)
  r.chair(10.9,-18.2,0,M.teal)
  r.cupboard(13.35,-16.9,-pi/2,1.1,1.95,.5)
  r.bench(9.15,-15.75,pi/2,1.0)
  box(M.white,8.93,1.35,-17.0,.16,.42,.4);box(M.red,9.015,1.5,-17.0,.01,.18,.06);box(M.red,9.015,1.56,-17.0,.01,.06,.18)
  r.frame(9.45,1.4,-18.7,0,.8,.55,(c,W,H)=>{c.fillStyle='#f3e6c8';c.fillRect(0,0,W,H);c.fillStyle='#9c3b1c';c.textAlign='center';c.font=`600 ${H*.2}px Georgia`;c.fillText('परस्परोपग्रहो',W/2,H*.42);c.fillText('जीवानाम्',W/2,H*.68)})
  r.fan(11.27,-17.9)
  r.tubeLight(9.6,2.6,-18.7,0)
  for(const x of [9.9,11.82])r.curtain(x,-15.1,pi,.36,.75,2.5,M.cream)
 })

 // Things monks and nuns use, shared by the rooms below. They live on and near the floor.
 const red=stuff(0x9e1f1a,{rough:.18}),ink=stuff(0x141212,{rough:.18}),cord=stuff(0xb9a98a,{rough:1})
 // White wool seat mat with a narrow red border line. It is flat, so people step over it.
 const asan=(r,x,z,a=0,w=.62)=>r.place(x,z,a,()=>{r.soft(M.wool,0,.004,0,w,.02,w,0,0,.008);for(const i of [-1,1]){r.box(M.maroon,0,.0245,i*(w/2-.06),w-.1,.002,.012);r.box(M.maroon,i*(w/2-.06),.0245,0,.012,.002,w-.13)}})
 // Red or black lacquered wooden alms bowl, with or without its lid.
 const patra=(r,x,h,z,m,s=1,lid=true)=>{r.turn(m,x,h,z,[[.001,0],[.045,.002],[.075,.025],[.086,.06],[.083,.078],[.074,.078],[.068,.045],[.001,.02]],s);if(lid){r.turn(m===red?ink:red,x,h+.079*s,z,[[.086,0],[.078,.018],[.045,.034],[.014,.04],[.014,.056],[.001,.058]],s)}}
 // Low wooden table. The one who sits is on the -z side.
 const bajoth=(r,x,z,a=0,w=.6,d=.4,h=.24,top=M.teak)=>r.place(x,z,a,()=>{r.legs(M.walnut,w-.04,d-.04,h-.025,.045);r.box(M.walnut,0,h-.075,0,w-.07,.05,d-.07);r.box(top,0,h-.025,0,w,.025,d);r.solid(0,0,w,d)})
 // One eating place: mat, table and bowls. The sitter faces +z before the turn.
 const eat=(r,x,z,a,n=0)=>r.place(x,z,a,()=>{asan(r,0,-.3);bajoth(r,0,.25);patra(r,-.15,.24,.25,n%2?ink:red,1.05,n===2);patra(r,.08,.24,.21,n%2?red:ink,.82,false);patra(r,.19,.24,.33,red,.62,false);r.box(M.cotton,-.19,.242,.37,.16,.012,.1,.2)})
 // Earthen or copper pot of boiled water on a low stand, with the straining cloth tied over its mouth.
 const water=(r,x,z,m=M.clayPot,s=1)=>r.place(x,z,0,()=>{r.legs(M.walnut,.36*s,.36*s,.14,.04);r.box(M.walnut,0,.13,0,.38*s,.035,.38*s);r.turn(m,0,.165,0,[[.001,0],[.09,.005],[.165,.09],[.17,.17],[.13,.26],[.07,.3],[.085,.34],[.001,.34]],s);r.turn(M.cotton,0,.165+.335*s,0,[[.098,-.03],[.093,.012],[.05,.026],[.001,.03]],s);r.rod(cord,0,.165+.318*s,0,.178*s,.012);r.solid(0,0,.4*s,.4*s)})
 // Woollen whisk broom: a short handle and a soft fringe.
 const rajoharan=(r,x,h,z,a=0)=>r.place(x,z,a,()=>{r.rod(M.pale,-.2,.025,0,.028,.3,0,-pi/2);r.rod(M.maroon,.04,.025,0,.05,.07,0,-pi/2);for(let i=0;i<9;i++){const t=(i-4)*.1;r.box(M.wool,.16,.004+(i%3)*.005,t*.14,.24,.014,.03,-t*.7)}},h)
 // Rack of wooden walking staffs with hanging whisks. Its back is at -z.
 const staffs=(r,x,z,a,n=6)=>r.place(x,z,a,()=>{const w=n*.17+.1;for(const i of [-1,1]){r.box(M.walnut,i*w/2,0,0,.05,1.25,.06);r.box(M.walnut,i*w/2,0,.04,.08,.05,.3)}r.box(M.walnut,0,.1,.04,w,.04,.2);r.box(M.walnut,0,1.12,0,w,.05,.05)
  for(let i=0;i<n;i++){const u=-w/2+.13+i*.17;r.rod(i%2?M.pale:M.teak,u,.14,.11,.03,1.5+(i%3)*.05,-.055);r.ball(M.walnut,u,1.62+(i%3)*.05,.02,.05);if(i%2===0){r.rod(M.pale,u+.08,.72,.05,.022,.34);for(let j=0;j<7;j++)r.box(M.wool,u+.08+(j-3)*.012,.48,.05+(j%2)*.012,.011,.25,.011,0,0,(j-3)*.04)}}
  r.solid(0,.05,w+.1,.32)})
 // Folding wooden book stand with an open scripture on it. The reader is on the -z side.
 const rehal=(r,x,z,a,h=0)=>r.place(x,z,a,()=>{for(const i of [-1,1]){r.box(M.teak,0,0,i*.09,.3,.3,.016,0,-i*.6);r.box(M.walnut,0,.29,i*.001,.3,.016,.016)}
  for(const i of [-1,1]){r.box(M.maroon,i*.085,.262,0,.175,.012,.25,0,0,i*.32);r.box(M.paper,i*.082,.275,0,.16,.01,.23,0,0,i*.32);for(let j=0;j<4;j++)r.box(M.dark,i*.082-i*.0035,.2855,-.07+j*.045,.11,.001,.007,0,0,i*.32)}
  if(!h)r.solid(0,0,.34,.26)},h)
 // Scripture wrapped in cloth and tied.
 const pothi=(r,x,h,z,m,w=.3,t=.07)=>{r.soft(m,x,h,z,w,t,.17,0,0,.015);r.box(M.yellow,x,h-.002,z,.022,t+.005,.174)}
 // Glazed scripture cupboard: shelves of wrapped books and bound volumes. Back at -z.
 const library=(r,x,z,a,w=1.3,h=1.9)=>r.place(x,z,a,()=>{r.shelf(0,0,0,w,h,.36,4,M.teak,(y,W,i)=>{if(i%2){r.books(-W/2+.02,y,.02,W-.04,.25,i+3)}else for(let k=0;k<3;k++){const u=-W/2+W/3*(k+.5),m=[M.maroon,M.saffron,M.teal,M.cream,M.rose][(k+i*2)%5];pothi(r,u,y,.02,m,W/3-.06);pothi(r,u,y+.072,.02,[M.cream,M.maroon,M.yellow][(k+i)%3],W/3-.1,.06)}})
  r.box(M.walnut,0,h,0,w+.06,.05,.42);for(const i of [-1,0,1])r.box(M.walnut,i*(w/2-.02),.06,.185,.035,h-.09,.012)})
 // Low wooden sleeping platform with a folded blanket, a thin mat and a rolled cloth. Long side along x.
 const bedPaat=(r,x,z,a,n=0)=>r.place(x,z,a,()=>{r.legs(M.walnut,1.86,.7,.17,.07);for(let i=0;i<4;i++)r.box(M.teak,0,.17,-.27+i*.18,1.9,.045,.17);r.soft(M.wool,.6,.215,0,.46,.09,.56,0,0,.025);r.soft([M.cream,M.saffron,M.rose,M.cream][n%4],.6,.303,0,.42,.05,.5,0,0,.02);r.soft(M.cotton,-.74,.215,0,.17,.12,.46,0,0,.055);if(n%2)rajoharan(r,-.2,.22,.08,.3);else{patra(r,-.3,.215,0,red,1);patra(r,-.1,.215,.05,ink,.75)}r.solid(0,0,1.9,.72)})
 // Sthapanacharya: four crossed sticks tied in the middle, holding the cloth-wrapped symbol of the teacher.
 const sthapana=(r,x,z,a=0)=>r.place(x,z,a,()=>{r.box(M.walnut,0,0,0,.46,.06,.46);r.box(M.maroon,0,.06,0,.4,.008,.4)
  for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]])r.rod(M.pale,i*.13,.065,j*.13,.028,.66,-j*.34,i*.34)
  r.ball(cord,0,.33,0,.09,.06);r.soft(M.cotton,0,.62,0,.27,.09,.2,0,0,.04);r.soft(M.saffron,0,.7,0,.2,.07,.15,0,0,.03);r.ball(M.maroon,0,.755,0,.07,.05);r.solid(0,0,.5,.5)})
 // Teaching seat: a raised wooden paat with a low back, white cloth and bolster. Front faces +z.
 const teach=(r,x,z,a,drape=M.maroon)=>r.place(x,z,a,()=>{r.legs(M.walnut,1.56,.86,.36,.1);r.box(M.walnut,0,.29,0,1.5,.09,.8);r.box(M.teak,0,.38,0,1.62,.07,.92)
  for(const i of [-1,1])r.box(M.walnut,i*.74,.45,-.41,.07,.62,.07),r.ball(M.brassy,i*.74,1.07,-.41,.09)
  r.box(M.teak,0,.62,-.42,1.42,.34,.04);r.box(M.walnut,0,.96,-.42,1.42,.06,.06);r.box(drape,0,.66,-.394,1.2,.26,.01);r.box(M.brassy,0,.78,-.386,1.2,.02,.006)
  r.soft(M.cotton,0,.45,.03,1.3,.07,.76,0,0,.03);asan(r,0,.04,0,.6);r.soft(drape,0,.07,.468,1.3,.3,.016,0,0,.006);r.box(M.brassy,0,.09,.48,1.3,.022,.006)
  r.soft(M.cotton,-.55,.515,-.22,.3,.17,.17,0,0,.08);rajoharan(r,.45,.52,.15,.5);pothi(r,.48,.52,-.18,M.saffron,.28);r.solid(0,0,1.62,.94)})
 const navkar=(c,W,H)=>{c.fillStyle='#fbf1d8';c.fillRect(0,0,W,H);c.strokeStyle='#8c2f1d';c.lineWidth=W*.012;c.strokeRect(W*.025,W*.025,W*.95,H-W*.05);c.textAlign='center';c.textBaseline='middle'
  const l=['णमो अरिहंताणं','णमो सिद्धाणं','णमो आयरियाणं','णमो उवज्झायाणं','णमो लोए सव्व साहूणं','एसो पंच णमोक्कारो, सव्व पावप्पणासणो','मंगलाणं च सव्वेसिं, पढमं हवइ मंगलं']
  l.forEach((t,i)=>{c.fillStyle=i<5?'#7a1f12':'#1f5a4e';c.font=`600 ${H*(i<5?.094:.074)}px serif`;c.fillText(t,W/2,H*(.13+i*.125),W*.9)})}
 // A short framed saying.
 const saying=(...lines)=>(c,W,H)=>{c.fillStyle='#f6ead0';c.fillRect(0,0,W,H);c.strokeStyle='#a9772f';c.lineWidth=W*.02;c.strokeRect(W*.04,W*.04,W*.92,H-W*.08);c.fillStyle='#8c2f1d';c.textAlign='center';c.textBaseline='middle';c.font=`600 ${Math.min(H*.5/lines.length,H*.26)}px serif`;lines.forEach((t,i)=>c.fillText(t,W/2,H*(i+1)/(lines.length+1),W*.86))}
 // Line with washed white cloths, along x, on two wall brackets. Its back is at -z.
 const clothLine=(r,x,z,a,w=1.8,h=1.95)=>r.place(x,z,a,()=>{for(const i of [-1,1])r.box(M.walnut,i*w/2,h-.02,.05,.035,.05,.12);r.box(cord,0,h,.1,w,.012,.012)
  const n=Math.floor(w/.45);for(let i=0;i<n;i++){const u=-w/2+w/n*(i+.5),t=.42+(i*7%3)*.1;r.soft(i%3===1?M.cream:M.cotton,u,h+.014-t,.116,.3,t,.012,0,0,.005);r.soft(i%3===1?M.cream:M.cotton,u,h+.014-t*.7,.084,.3,t*.7,.012,0,0,.005);r.box(M.cotton,u,h+.008,.1,.3,.016,.04)}})

 // Two narrow curtains at the sides of a window of width w, on one rail, so the window stays clear.
 const drapes=(r,x,z,a,w,m)=>r.place(x,z,a,()=>{for(const i of [-1,1])r.curtain(i*(w/2+.1),0,0,.32,.8,2.53,m,false),r.ball(M.brassy,i*(w/2+.34),2.55,.055,.045);r.rod(M.brassy,0,2.55,.055,.022,w+.68,0,pi/2)})

 room({id:'gochari',name:'Gochari Room',english:'Where monks eat the food collected as alms',b:'w',f:0,rect:[8.85,-22.8,11.9,-18.85],stand:[11.35,-19.45],look:[9.6,-21.6],tilt:-.34,
  about:'Monks eat quietly here, seated on wool mats, from wooden bowls, and drink boiled water strained through cloth.'},r=>{
  const {box,rod,soft}=r
  eat(r,9.45,-21.45,pi/2,0);eat(r,9.45,-20.35,pi/2,1);eat(r,10.55,-22.2,0,2)
  water(r,9.12,-22.52,M.clayPot);water(r,9.55,-22.55,M.copper,.8);r.flare(M.steel,9.87,0,-22.6,.09,.11)
  r.frame(8.85,1.35,-20.9,pi/2,.8,.45,saying('जयणा','धर्म की माता'))
  drapes(r,10.07,-22.8,0,1.19,M.cream)
  // Small cupboard with spare bowls on top.
  r.cupboard(9.6,-19.1,pi,1.1,1.05,.42)
  patra(r,9.22,1.085,-19.1,red,1.2);patra(r,9.5,1.085,-19.08,ink,1.2);patra(r,9.5,1.155,-19.08,red,.9);for(let i=0;i<3;i++)soft(M.cotton,9.92,1.085+i*.035,-19.1,.28,.033,.26,0,0,.012)
  clothLine(r,9.85,-18.85,pi,1.7)
  staffs(r,10.75,-19.02,pi,2)
  rajoharan(r,9.05,0,-19.75,1.6)
  r.frame(11.9,2.25,-20.1,-pi/2,.7,.28,saying('मौन'))
  r.fan(10.2,-19.8);r.tubeLight(8.85,2.6,-21.7,pi/2)
  // WC and bath strip on the east side.
  for(const [z,d] of [[-22.2,1.2],[-20.45,2]])r.tiles(13.25,z,-pi/2,d,1.55)
  r.tiles(12.65,-22.8,0,1.2,1.55);r.tiles(12.65,-19.45,pi,1.2,1.55)
  r.wc(13.25,-22.38,-pi/2);r.bucket(12.35,-22.55)
  r.basin(13.25,-21.1,-pi/2);r.mirror(13.25,1.05,-21.22,-pi/2,.34,.55);r.bucket(12.6,-19.75);r.tube(M.chrome,[[12.6,.75,-19.45],[12.6,.76,-19.55],[12.6,.68,-19.6]],.014);r.towel(12.05,1.45,-19.95,pi/2,M.cotton);r.stool(12.95,-20.3,M.teak,.3)
 })

 room({id:'sadhu',name:'Sadhu Bhagwant Upashray and Vihar Dham',english:'Hall where monks stay, study and teach',b:'w',f:0,rect:[-14.36,-2.63,-3.35,4.87],stand:[-13.35,1.1],look:[-4,1.1],tilt:-.16,
  about:'Travelling monks stay here, study the scriptures and give discourses to listeners seated on the floor.'},r=>{
  const {box,rod,soft}=r
  // The teaching seat on the east wall, under the Navkar mantra, with a small canopy.
  teach(r,-3.86,1.12,-pi/2)
  r.frame(-3.35,1.35,1.12,-pi/2,1.75,1.15,navkar,M.teak)
  box(M.maroon,-3.72,2.88,1.12,.72,.035,1.9);for(let i=0;i<12;i++)box(i%2?M.yellow:M.saffron,-4.085,2.74,.25+i*.158,.012,.14,.13);for(const i of [-1,1])rod(M.brassy,-4.05,2.9,1.12+i*.9,.012,.55)
  sthapana(r,-5.15,1.12)
  r.rug(-4.2,1.12,1.5,2.3)
  // Listeners: two blocks of mats with book stands, a clear aisle between them.
  let n=0;for(const x of [-6.6,-7.9,-9.2,-10.5])for(const z of [-.95,.1,2.15,3.2]){asan(r,x,z);if(n%5!==3)rehal(r,x+.48,z,pi/2);else bajoth(r,x+.48,z,pi/2,.45,.3,.2);if(n%7===2)rajoharan(r,x-.05,.028,z+.2,.4);n++}
  // Sleeping platforms along the north wall.
  bedPaat(r,-12.45,-2.22,0,0);bedPaat(r,-10.45,-2.22,0,1);bedPaat(r,-7.25,-2.22,0,2);bedPaat(r,-5.2,-2.22,0,3)
  // South wall: scriptures, staffs and water.
  library(r,-12.6,4.66,pi,1.4);library(r,-11.05,4.66,pi,1.4)
  staffs(r,-9.85,4.7,pi,4)
  water(r,-7.95,4.6,M.copper);water(r,-7.45,4.6,M.clayPot)
  library(r,-5.6,4.66,pi,1.3,1.2);pothi(r,-5.9,1.25,4.66,M.maroon);pothi(r,-5.4,1.25,4.66,M.saffron)
  r.frame(-6.75,1.45,4.87,pi,.8,.5,saying('अहिंसा परमो धर्मः'))
  r.frame(-5.6,1.65,4.87,pi,.8,.5,saying('जीओ और जीने दो'))
  r.frame(-14.36,1.45,3.0,pi/2,.9,.55,saying('क्षमा','वीरस्य भूषणम्'))
  clothLine(r,-11.5,-2.63,0,2.4,1.9);clothLine(r,-6.2,-2.63,0,2.4,1.9)
  r.sign(-14.36,2.5,1.15,pi/2,'उपाश्रय','Silence please',1.0)
  for(const z of [-.55,2.85])r.fan(-11.6,z),r.fan(-6.4,z)
  for(const x of [-11.5,-6]){r.tubeLight(x,2.6,-2.63,0);r.tubeLight(x,2.6,4.87,pi)}
  // One corner Gochari room, north west.
  eat(r,-11.55,-5.3,-pi/2,0);eat(r,-11.55,-4.1,-pi/2,1);eat(r,-13.75,-5.3,pi/2,2)
  water(r,-11.2,-6.5,M.clayPot);water(r,-11.65,-6.52,M.copper,.8)
  r.cupboard(-14.1,-6.45,pi/2,.6,1.05,.45);patra(r,-14.1,1.085,-6.55,red,1.2);patra(r,-14.1,1.085,-6.33,ink,1.2)
  clothLine(r,-10.94,-4.7,-pi/2,1.8);r.frame(-14.36,1.4,-4.6,pi/2,.6,.4,saying('जयणा'));r.tubeLight(-12.65,2.6,-2.78,pi)
  // One WC, south west of the hall, and the washing place at the end of the passage.
  r.tiles(-10.79,6.77,pi/2,2.4,1.55);r.tiles(-10.19,7.97,pi,1.2,1.55);r.wc(-10.22,7.97,pi);r.basin(-10.79,6.55,pi/2);r.bucket(-10.55,7.25)
  r.tiles(-8.9,7.97,pi,1.08,1.55);r.basin(-8.9,7.97,pi);r.mirror(-8.9,1.1,7.97,pi,.45,.6)
  // Doors of the built-in cupboards beside the WCs.
  for(const z of [-2.98,5.22])for(const [x,a] of [[-9.44,pi/2],[-8.36,-pi/2]])r.place(x,z,a,()=>{box(M.teak,0,.1,.008,.38,2.0,.016);for(const h of [.18,1.14])box(M.walnut,0,h,.019,.28,.86,.008);rod(M.brassy,.13,1.0,.035,.016,.14)})
 })

 room({id:'sadhvi',name:'Sadhvi Bhagwant Upashray and Vihar Dham',english:'Hall where nuns stay, study and teach',b:'w',f:0,rect:[27.52,-26.88,35.02,-15.38],stand:[31.25,-16.65],look:[31.6,-25.8],tilt:-.2,
  about:'Travelling nuns stay here, study together and teach listeners who sit in arcs around the teaching seat.'},r=>{
  const {box,rod,soft}=r
  // The teaching seat on the north wall, between the two windows.
  teach(r,31.67,-26.3,0,M.saffron)
  r.frame(31.67,1.4,-26.88,0,1.15,1.05,navkar,M.teak)
  sthapana(r,31.67,-25.1)
  r.rug(31.67,-25.9,2.5,1.6,(c,W,H)=>{c.fillStyle='#b4672a';c.fillRect(0,0,W,H);c.strokeStyle='#f3e4c4';for(const [q,w] of [[.05,.02],[.1,.008]]){c.lineWidth=W*w;c.strokeRect(W*q,W*q,W*(1-2*q),H-2*W*q)}})
  // Listeners sit in three arcs, facing the seat, with a way through the middle.
  let n=0;for(const [R,list] of [[1.9,[-1.22,-.68,.68,1.22]],[2.95,[-1.05,-.66,-.28,.28,.66,1.05]],[4.0,[-.8,-.48,-.17,.17,.48,.8]]])for(const t of list){const x=31.67+R*Math.sin(t),z=-26.2+R*Math.cos(t),a=t+pi;asan(r,x,z,a,.56);if(R<4)rehal(r,x-.42*Math.sin(t),z-.42*Math.cos(t),a);else if(n%3===1)rajoharan(r,x+.1,.028,z,a);n++}
  // Study corner in the south half: a low table with a lamp and books, and mats around it.
  r.rug(31.25,-18.6,2.4,1.9,(c,W,H)=>{c.fillStyle='#2d6e6a';c.fillRect(0,0,W,H);c.strokeStyle='#e8d3a0';c.lineWidth=W*.025;c.strokeRect(W*.06,W*.06,W*.88,H-W*.12)})
  bajoth(r,31.25,-18.6,0,1.0,.55,.28);pothi(r,31.0,.28,-18.65,M.maroon);pothi(r,31.0,.352,-18.65,M.cream,.26,.06);rehal(r,31.48,-18.6,0,.28)
  for(const [x,z,a] of [[30.35,-18.6,pi/2],[32.15,-18.6,-pi/2],[31.25,-19.45,0]])asan(r,x,z,a,.56)
  // Sleeping platforms along both side walls.
  bedPaat(r,27.93,-19.6,pi/2,0);bedPaat(r,27.93,-17.62,pi/2,1);bedPaat(r,34.61,-19.6,-pi/2,2);bedPaat(r,34.61,-17.62,-pi/2,3)
  // Scriptures on the north half of the side walls.
  library(r,27.73,-25.15,pi/2,1.3);library(r,27.73,-23.8,pi/2,1.2)
  library(r,34.81,-25.15,-pi/2,1.3,1.2);pothi(r,34.81,1.25,-25.4,M.maroon);pothi(r,34.81,1.25,-24.9,M.teal)
  water(r,34.72,-23.95,M.copper);water(r,34.72,-23.45,M.clayPot)
  staffs(r,29.75,-15.56,pi,6)
  clothLine(r,32.7,-15.38,pi,2.2,1.9)
  r.cupboard(32.85,-15.64,pi,1.2,1.0,.48);for(let i=0;i<4;i++)soft([M.cotton,M.wool][i%2],32.6,1.035+i*.04,-15.64,.34,.038,.28,0,0,.014);patra(r,33.05,1.035,-15.66,red,1.2);patra(r,33.3,1.035,-15.62,ink,1.1)
  r.frame(35.02,1.55,-24.2,-pi/2,.9,.55,saying('विनय','धर्म का मूल'))
  r.frame(27.52,2.15,-24.5,pi/2,.9,.45,saying('णमो लोए','सव्व साहूणं'))
  r.frame(35.02,1.45,-18.2,-pi/2,.9,.55,saying('मिच्छामि दुक्कडम्'))
  r.frame(27.52,1.45,-18.2,pi/2,.9,.55,saying('परस्परोपग्रहो','जीवानाम्'))
  drapes(r,30.02,-26.88,0,1.5,M.rose);drapes(r,33.32,-26.88,0,1.5,M.rose)
  r.sign(31.25,2.5,-15.38,pi,'उपाश्रय','Silence please',1.0)
  for(const x of [29.4,33.2])for(const z of [-23.6,-18.4])r.fan(x,z)
  for(const z of [-23.9,-17.9]){r.tubeLight(27.52,2.65,z,pi/2);r.tubeLight(35.02,2.65,z,-pi/2)}
  r.plant(28.75,-25.7,.9);r.plant(33.0,-16.9,.9)
 })

 room({id:'lobby',name:'Lobby and Common Area',english:'Shared sitting space at the entrance to the rooms',b:'w',f:0,rect:[-14.36,-14.8,-3.35,-6.93],stand:[-5.0,-13.5],look:[-10.6,-8.4],tilt:-.17,
  about:'Visitors leave their shoes, drink water, read the notices and wait here before going in to the monks and nuns.'},r=>{
  const {box,rod,soft,turn}=r
  // Seats under the windows and along the east wall.
  r.bench(-12.65,-7.2,pi,1.7);r.bench(-5.1,-7.2,pi,1.7);r.bench(-3.62,-10.8,-pi/2,1.8)
  soft(M.maroon,-12.65,.445,-7.2,1.6,.06,.38,0,0,.025);soft(M.maroon,-5.1,.445,-7.2,1.6,.06,.38,0,0,.025);soft(M.teal,-3.62,.445,-10.8,.38,.06,1.7,0,0,.025)
  // Shoe racks on the west wall, with pairs of cloth slippers.
  for(const [z,k] of [[-11.5,0],[-10.0,1]])r.shelf(-14.18,z,pi/2,1.35,.95,.34,3,M.teak,(y,W,i)=>{for(let j=0;j<4;j++){if((i+j+k)%5===4)continue;const u=-W/2+W/4*(j+.5),m=[M.dark,M.jute,M.blue,M.maroon,M.grey][(i*3+j+k)%5];for(const s of [-1,1]){soft(m,u+s*.065,y,.02,.1,.028,.25,0,0,.012);box(M.cream,u+s*.065,y+.03,.05,.09,.018,.05)}}})
  r.sign(-14.36,1.55,-10.75,pi/2,'पादत्राण','Shoes here',1.1)
  // Drinking water: earthen pots on a stone topped counter.
  box(M.walnut,-3.66,0,-8.35,.56,.68,1.5);box(M.tile,-3.68,.68,-8.35,.64,.045,1.58);for(const z of [-8.73,-7.97]){box(M.teak,-3.95,.08,z,.02,.52,.68);rod(M.brassy,-3.975,.34,z+(z<-8.35?.24:-.24),.018,.13)}r.solid(-3.68,-8.35,.64,1.58)
  for(const z of [-8.85,-8.35]){turn(M.clayPot,-3.63,.725,z,[[.001,0],[.09,.005],[.175,.1],[.18,.18],[.13,.28],[.075,.31],[.095,.36],[.001,.36]]);turn(M.steel,-3.63,1.08,z,[[.11,0],[.1,.012],[.03,.02],[.02,.04],[.001,.042]])}
  for(let i=0;i<4;i++)r.flare(M.steel,-3.82+(i%2)*.14,.725,-7.95+Math.floor(i/2)*.16,.075,.1)
  r.tiles(-3.35,-8.35,-pi/2,1.7,.75,'#dfe9e6',.72);r.sign(-3.35,1.75,-8.35,-pi/2,'जल','Drinking water',.95)
  // Guide map: a simple plan of this floor.
  r.frame(-10.0,1.0,-6.93,pi,1.5,1.15,(c,W,H)=>{c.fillStyle='#fbf5e4';c.fillRect(0,0,W,H);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#174d46';c.font=`600 ${H*.09}px Georgia`;c.fillText('Guide map, ground floor',W/2,H*.08,W*.92)
   const part=(x,y,w,h,col,t)=>{c.fillStyle=col;c.fillRect(W*x,H*y,W*w,H*h);c.strokeStyle='#5b4a34';c.lineWidth=2;c.strokeRect(W*x,H*y,W*w,H*h);c.fillStyle='#2b2118';c.font=`600 ${H*.047}px Arial`;t.split('|').forEach((s,i,l)=>c.fillText(s,W*(x+w/2),H*(y+h/2)+(i-(l.length-1)/2)*H*.058,W*w*.94))}
   part(.04,.17,.14,.55,'#e8d3b0','Care|rooms');part(.2,.17,.5,.2,'#e8d3b0','Vaiyavach Kendra');part(.72,.17,.24,.3,'#e9b9a8','Sadhvi|Upashray');part(.2,.42,.26,.22,'#cfe3d3','Lobby');part(.2,.69,.26,.26,'#f2cf8a','Sadhu|Upashray');part(.5,.55,.46,.4,'#dfe3ea','Derasar')
   c.fillStyle='#c0392b';c.beginPath();c.arc(W*.222,H*.46,H*.02,0,7);c.fill();c.font=`${H*.042}px Arial`;c.fillText('You are here',W*.35,H*.46)},M.teak)
  // Notice board.
  r.frame(-7.9,1.05,-6.93,pi,1.4,1.0,(c,W,H)=>{c.fillStyle='#b98d55';c.fillRect(0,0,W,H);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fbf3df';c.fillRect(W*.2,H*.04,W*.6,H*.14);c.fillStyle='#7a1f12';c.font=`600 ${H*.09}px serif`;c.fillText('सूचना  Notices',W/2,H*.11,W*.56)
   for(const [x,y,w,h,t,u] of [[.05,.24,.42,.33,'Pravachan','Morning, 9 to 10'],[.53,.22,.42,.36,'Navkarshi','After sunrise'],[.07,.62,.4,.32,'चौविहार','Before sunset'],[.54,.64,.39,.3,'Please','keep silence']]){c.fillStyle='#fdfaf0';c.fillRect(W*x,H*y,W*w,H*h);c.fillStyle='#c0392b';c.beginPath();c.arc(W*(x+w/2),H*(y+.035),H*.016,0,7);c.fill();c.fillStyle='#22303a';c.font=`600 ${H*.075}px serif`;c.fillText(t,W*(x+w/2),H*(y+h*.42),W*w*.9);c.font=`${H*.055}px Arial`;c.fillText(u,W*(x+w/2),H*(y+h*.72),W*w*.9)}},M.teak)
  // Donation box on a stand by the north window.
  r.place(-7.8,-14.68,0,()=>{box(M.walnut,0,0,0,.34,.75,.28);box(M.teak,0,.75,0,.46,.34,.36);box(M.brassy,0,1.09,0,.48,.03,.38);box(M.black,0,1.121,0,.18,.004,.025);r.wall(r.picture(.4,.2,saying('दान पेटी','Donation box')),0,.82,.182,.4,.2);r.solid(0,0,.46,.36)})
  r.frame(-10.55,1.4,-14.95,0,.6,.75,saying('अहिंसा','परमो','धर्मः'))
  r.sign(-6.17,2.5,-14.95,0,'वैयावच्च केन्द्र','Vaiyavach Kendra',1.6)
  r.frame(-3.35,1.55,-12.2,-pi/2,.7,.45,saying('जय जिनेन्द्र'))
  r.plant(-14.0,-12.75,1.2);r.plant(-13.95,-8.5,1.0);r.plant(-13.95,-7.3,1.3);r.plant(-10.95,-7.3,1.1);r.plant(-6.7,-7.3,1.1);r.plant(-10.75,-14.55,1.2);r.plant(-3.75,-7.25,1.0)
  r.rug(-8.9,-10.7,3.4,2.2)
  r.fan(-11.2,-9.6);r.fan(-5.5,-10.0);r.fan(-10.2,-13.2)
  r.tubeLight(-3.35,2.6,-9.4,-pi/2)
  drapes(r,-12.65,-6.93,pi,1.5,M.cream);drapes(r,-5.1,-6.93,pi,1.5,M.cream)
 })
}
