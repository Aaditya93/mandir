// The client asked for colour on it, in the theme of the project: maroon, the ship's indigo and brass, laid as bands in the white mouldings, on the canopies and on the crest.
// Entrance gate in pink stone. `more` adds whole carved panels to the piers, `plate` and `wide` are the height and width of the name plate in metres.
// The client had it made narrower: 22 ft (`total`) from outside to outside, columns and cornice included. It was 28 ft 6 in, and 16 ft for a short time. The height of the arch stayed.
// GATE_PIER is the middle of each pier, counted from the middle of the gate, and w its width and depth: the client asked for pillars of 2 x 2 ft and then 2.5 x 2.5 ft (.762 m). They grew outwards. The way between them stays 16 ft. The client then wanted the top wider: it is 25 ft (`total`) with a plate of 19 ft, and its pavilions stand further out than the piers (`top`).
const GATE_PIER={u:2.88,w:.762,top:3.3372}
function gate(x,more,plate,wide,total){
 const P=1.53,E=more*P,N=plate+.09,D=N-.96,Y=6.01+E,{u:U,w:W,top:TOP}=GATE_PIER
 for(const s of [-1,1]){
  const u=x+s*U,o=x+s*TOP
  box(u,(6+E)/2,18,W,6+E,W,pinkS);stop(u,18,W,W)
  for(const y of [.22,.58,1.38,4.66+E])box(u,y,18,W+.14,.18,W+.14,trim)
  for(const [y,m] of [[.58,indigoM],[1.38,bandM],[4.66+E,bandM]])box(u,y,18,W+.17,.08,W+.17,m)
  // One whole elephant on each side: the panel is as wide as one of them.
  box(u,.98,18,.69,.56,W+.02,gajaP);box(u,.98,18,W+.02,.56,.69,gajaP)
  // The cornice, the plate and the elephants keep their depth, so brackets step out from the slim pillar to the front, the back and the outer side.
  for(let k=0;k<4;k++){const y=4.75+E+.183*k,d=W+.30+.30*k,e=.11*(k+1),c=u+s*e/2;box(c,y+.075,18,W+.03*k+e,.15,d,pinkS);box(c,y+.1665,18,W+.05+.03*k+e,.033,d+.06,trim)}
  box(u+s*.22,5.57+E,18,W+.58,.18,1.7,trim);for(const y of [5.94+E,6.22+E])box(o,y,18,W+.14,.18,1.7,trim);box(u+s*.22,5.57+E,18,W+.61,.08,1.73,indigoM)
  // Two small panels in the place of each square one, so that the carving is not squeezed. All four sides are alike.
  for(let k=0;k<2*(2+more);k++){
   const y=1.8775+P/2*k,e=W/2+.02
   for(const q of [-1,1]){box(u,y,18+q*e,W-.06,.62,.1,janghaP);box(u+q*e,y,18,.1,.62,W-.06,janghaP)}
   box(u,y+.3475,18,W+.13,.075,W+.13,trim)
  }
  // Small canopy on each pier, as tall as the name plate beside it.
  for(const v of [.04-W/2,W/2-.04])for(const t of [-.52,.52]){box(o+v,6.84+E+D/2,18+t,.1,1.24+D,.16,pinkS);for(const y of [6.4+E,7.3+E+D])box(o+v,y,18+t,.14,.07,.2,brass)}
  for(let j=0;j<5;j++)box(o,7.45+E+D+.14*j,18,W+.04-j*.10,.15,1.7-j*.28,j%2?bandM:trim)
  instance(smooth,brass,o,8.29+E+D,18,.15,.31,.15)
 }
 instance(arch,pinkS,x,3.58+E,18-.95*.145,(U-W/2+.3)/2,1.52,1.9)
 for(const y of [5.68,5.97])box(x,y+E,18,total-.03,.18,1.85,trim)
 box(x,5.825+E,18,2*TOP-.4,.11,1.9,velaP);box(x,5.97+E,18,total,.08,1.88,bandM)
 for(const s of [-1,1])flower(x+1.95*s,5.17+E,18.36,.32,brass)
 box(x,Y+N/2,18.42,wide+.06,N,.67,pinkS)
 // A brass edge round the plate.
 box(x,Y+N/2,18.757,wide+.08,plate+.08,.012,brass)
 for(let j=0;j<3;j++)box(x,7.05+E+D+.2*j,18,wide-.98-.92*j,.2,.9-.16*j,j%2?bandM:pinkS)
 // The sign stands forward, so the cornice does not hide the lettering from the road.
 instance(panel,new T.MeshStandardMaterial({map:tallplate}),x,Y+N/2,18.77,wide,plate,1)
 instance(finialG,brass,x,7.55+E+D,18,1.7,1.7,1.7);for(const q of [-1.7,1.7])instance(finialG,brass,x+q,7.15+E+D,18,.8,.8,.8)
}
// Main gate's plate: the trust's name above, the place's name below. Drawn at 1.5 times size, so the small lettering stays sharp.
// `wide` is its width when it is 400 high: a wider plate has wider letters and a longer vine, in the same design.
// With `line`, the trust's name stands in one line, as the client asked for both road gates: tall letters across the whole plate. When it is a text (`own`), that text stands below in place of PARAS VATIKA. Neither road gate has the `vine` between the two; the client had it taken out.
const trustPlate=(wide,letters=.79,line=false,vine=true,place=false,own=typeof line==='string')=>texture(wide*1.5,600,c=>{
 c.scale(1.5,1.5);c.fillStyle='#74543d';c.fillRect(0,0,wide,400);c.strokeStyle='#efce92'
 for(const [e,w] of [[14,7],[31,3]]){c.lineWidth=w;c.strokeRect(e,e,wide-2*e,400-2*e)}
 c.fillStyle='#fff2d1';c.textAlign='center';c.textBaseline='middle'
 // The long name is set tall and slightly narrow, so it fills the plate's width.
 // `place` puts PARAS VATIKA in the middle in the smallest letters, between the trust's name and a larger line of the client's own. It can give the letters of the other two lines (`name`, `own`, `tall`) for a wider plate.
 if(place){for(const [t,y,f,tall,w] of [['Shree Akhil Bhartiya Parshvachandra Jain Charitable Trust',103,place.name||'bold 45px',1.4,wide-300],['PARAS  VATIKA',190,'bold 50px',1,wide-300],[line,place.low||287,place.own||'bold 70px',place.tall||1.6,wide-96]]){c.save();c.translate(wide/2,y);c.scale(1,tall);c.font=f+' Georgia';c.fillText(t,0,0,w);c.restore()}return}
 if(line){c.save();c.translate(wide/2,vine?112:142);c.scale(1,1.75);c.font=`bold ${wide>2000?70:57}px Georgia`;c.fillText('Shree Akhil Bhartiya Parshvachandra Jain Charitable Trust',0,0,wide-130);c.restore()}
 else c.font='bold 94px Georgia';if(!line)for(const [t,y] of [['Shree Akhil Bhartiya Parshvachandra',83],['Jain Charitable Trust',172]]){c.save();c.translate(wide/2,y);c.scale(letters,1);c.fillText(t,0,0);c.restore()}
 // Divider: a lotus between two leafy vines that end in a bud.
 if(vine){c.save();c.translate(wide/2,line?204:238);c.scale(wide/1600,1);c.fillStyle=c.strokeStyle='#efce92';c.lineCap='round'
 const leaf=(x,y,a,l,w)=>{c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.45,-w,l,0);c.quadraticCurveTo(l*.45,w,0,0);c.fill();c.restore()}
 for(const [a,l,w] of [[0,30,11],[.5,29,10],[-.5,29,10],[1,30,9],[-1,30,9],[1.42,34,7],[-1.42,34,7]])leaf(0,15,a-Math.PI/2,l,w)
 c.fillRect(-20,17,40,3.5)
 for(const s of [-1,1]){
  c.save();c.scale(s,1);const wave=x=>7*Math.sin((x-48)/62*Math.PI)
  c.lineWidth=3.6;c.beginPath();for(let x=48;x<=544;x+=4)x===48?c.moveTo(x,wave(x)):c.lineTo(x,wave(x));c.stroke()
  // Each bend carries a curl on its inside and a pair of leaves on its crest.
  for(let k=0;k<8;k++){
   const x=79+62*k,d=k%2?-1:1,y=7*d
   leaf(x-6,y,d*.75,24,7);leaf(x-2,y,d*2.3,20,6)
   c.lineWidth=3;c.beginPath();for(let i=0;i<=26;i++){const t=i/26,a=-d*(Math.PI*.5-t*5.2),r=11*(1-.72*t),X=x+4+r*Math.cos(a),Y=-d*7+r*Math.sin(a);i?c.lineTo(X,Y):c.moveTo(X,Y)}c.stroke()
  }
  for(const a of [0,.6,-.6])leaf(544,0,a,24,7)
  c.restore()
 }
 c.restore()}
 c.fillStyle='#fff2d1';c.translate(wide/2,!vine?272:line?300:321);c.scale(Math.min(1.12,letters/.79),1);c.font=own?'bold 70px Georgia':(line?112:98)+'px Georgia';if(own)c.scale(1/Math.min(1.12,letters/.79),1.2);c.fillText(own?line:'PARAS  VATIKA',0,0,wide-150)
}),tallplate=trustPlate(1900,.79,'Vaiyavach Kendra, Upashray Ane Vihar Dham Sankul Na Mukhya Data',false,{name:'bold 54px',own:'bold 78px'})
// The trust's name in one line across the top of a plate 1640 wide, its middle at y, and the place's name below it at y2, between two rules, as on the main gate.
const trustLine=(c,y,tall,y2,size)=>{
 c.save();c.translate(820,y);c.scale(1,tall);c.fillStyle='#fff2d1';c.textAlign='center';c.textBaseline='middle';c.font='bold 50px Georgia';c.fillText('Shree Akhil Bhartiya Parshvachandra Jain Charitable Trust',0,0,1490);c.restore()
 c.save();c.translate(820,y2);c.scale(1,1.15);c.fillStyle='#fff2d1';c.textAlign='center';c.textBaseline='middle';c.font=size+'px Georgia';c.fillText('PARAS  VATIKA',0,0);const half=c.measureText('PARAS  VATIKA').width/2+44;c.restore()
 c.fillStyle='#efce92';for(const s of [-1,1]){c.fillRect(s<0?170:820+half,y2-2,650-half,4);c.save();c.translate(820+s*half,y2);c.rotate(Math.PI/4);c.fillRect(-9,-9,18,18);c.restore()}
}
// The second road gate: three arches, a tall one between two lower ones. It first followed a reference picture of the client's, with eight-sided pillars and sloping eaves.
// The client then asked for the design of the main gate on it, so its parts are those of `gate`: pink piers with carved panels over a band of elephants, white mouldings,
// a flat cornice, cusped arches, a small stepped canopy on every pier, a stepped crest with a kalash, and marigolds. The three ways through stay.
// With `at`, the same gate stands somewhere else: its middle at (x,z), turned by a and k times its size. `squeeze` moves every piece.
const LOBBY_GATE={x:67.386,z:-7.85,k:.75,a:-Math.PI/2}
let toranaSign=null,lobbySign=null
function torana(X,at=null){
 // The gate at the lobby is maroon where the road gate is indigo too: the client wanted no blue there.
 const roofM=at?maroonM:bandM,discM=at?maroonM:indigoM
 const C=18,placed=at&&new T.Matrix4().makeTranslation(at.x,0,at.z).multiply(new T.Matrix4().makeRotationY(at.a)).multiply(new T.Matrix4().makeScale(at.k,at.k,at.k)).multiply(new T.Matrix4().makeTranslation(-X,0,-C))
 const INNER=3.36,OUTER=6.95,LOW=.68,mirror=f=>{for(const s of [-1,1])f(s)}
 squeeze=placed
 // A pier of the main gate, w x d in plan and h times its height; `bands` are the painted bands in its mouldings.
 const pier=(x,w,d,h,o,bands)=>{
  const foot=new T.Vector3(x,0,C),k=at?.k??1;if(placed)foot.applyMatrix4(placed);stop(foot.x,foot.z,(at?d:w)*k,(at?w:d)*k)
  box(x,3.765*h,C,w,7.53*h,d,pinkS)
  for(const y of [.22,.58,1.38,6.19,7.1,7.47,7.75])box(x,y*h,C,w+o,.18*h,d+o,trim)
  for(const [y,m] of bands)box(x,y*h,C,w+o+.03,.08*h,d+o+.03,m)
  box(x,.98*h,C,w+.08,.56*h,d+.08,gajaP);box(x,6.65*h,C,w+.08,.6*h,d+.08,velaP)
  for(let j=0;j<3;j++){const y=(2.26+1.53*j)*h;mirror(q=>{
   box(x,y,C+q*(d/2+.02),w-.1,1.35*h,.1,janghaP);box(x,y+.73*h,C+q*(d/2+.05),w+.05,.09*h,.2,trim)
   box(x+q*(w/2+.015),y,C,.1,1.35*h,d-.3,janghaP);box(x+q*(w/2+.02),y+.73*h,C,.18,.09*h,d-.12,trim)})}
 }
 // The canopy on a pier: four posts with brass rings, then five steps in white and maroon.
 const canopy=(x,y,h,r,post,w,step,k)=>{
  mirror(q=>mirror(v=>{box(x+q*r,y+h/2,C+v*r,post,h,post,pinkS);for(const u of [y+.2*k,y+h-.12*k])box(x+q*r,u,C+v*r,post+.04,.07*k,post+.04,brass)}))
  for(let j=0;j<5;j++)box(x,y+h+step*(j+.42),C,w*(1-.165*j),step*1.07,w*(1-.165*j),j%2?roofM:trim)
  instance(smooth,brass,x,y+h+step*5+.2*k,C,.18*k,.31*k,.18*k)
 }
 // A cusped arch from pier to pier, with a lotus panel in each corner, front and back.
 const span=(x,y,kx,ky,depth,off,up,r)=>{instance(arch,pinkS,x,y,C-.13*depth,kx,ky,depth);mirror(q=>mirror(v=>flower(x+q*off,up,C+v*(.165*depth+.01),r,brass)))}
 mirror(s=>{
  pier(X+s*INNER,1.3,1.38,1,.25,[[.58,discM],[1.38,roofM],[6.19,roofM],[7.1,discM]]);canopy(X+s*3.52,7.75,1.55,.47,.15,1.72,.14,1)
  pier(X+s*OUTER,.92,1,LOW,.23,[[1.38,roofM],[6.19,discM]]);canopy(X+s*OUTER,7.75*LOW,.86,.36,.11,1.3,.1,.7)
  // The lower arch, its cornice, and over it a carved board in the place of a name plate, with its own crest and kalash.
  const cx=X+s*5.25,y=7.21*LOW;span(cx,3.72,.69,.84,2.1,.98,4.5,.19)
  for(const u of [y,y+.2])box(X+s*5.8,u,C,3.62,.12,1.4,trim);box(X+s*5.7,y+.1,C,3.4,.09,1.44,velaP);box(X+s*5.8,y+.2,C,3.64,.055,1.43,roofM)
  const Y=y+.26;box(cx,Y+.38,C,1.96,.76,.56,pinkS);mirror(q=>{box(cx,Y+.38,C+q*.285,1.78,.58,.02,brass);box(cx,Y+.38,C+q*.3,1.7,.5,.03,velaP)})
  for(let j=0;j<3;j++)box(cx,Y+.82+.13*j,C,1.8-.45*j,.13,.7-.12*j,j%2?roofM:pinkS)
  instance(finialG,brass,cx,Y+1.14,C,.95,.95,.95)
 })
 // ---- The middle, as on the main gate: the tall arch, the cornice and the name plate
 span(X,5.11,1.51,1.52,2.9,2.2,6.68,.36)
 // The client had asked for the roof in the middle and the name plate to be 2 ft wider (MORE).
 const MORE=.6096,W=4.8768+MORE,H=1.2192,N=H+.09,Y=7.54,top=Y+N,wide=8.44+MORE
 for(const y of [7.21,7.5])box(X,y,C,wide-.03,.18,1.85,trim);box(X,7.355,C,7.4,.11,1.9,velaP);box(X,7.5,C,wide,.08,1.88,roofM)
 // The plate stands forward, so the cornice does not hide the lettering from the road. A carved panel is on its back.
 box(X,Y+N/2,C+.2,W+.2,N,1.09,pinkS);for(const z of [.752,-.352])box(X,Y+N/2,C+z,W+.08,H+.08,.02,brass);box(X,Y+N/2,C-.36,W-.1,H-.14,.03,velaP)
 // The gate at the lobby has its own words, given by the client: the centre's name in the largest letters.
 if(at)lobbySign=new T.MeshStandardMaterial({map:trustPlate(1800,1,'Ayurvedic Welfare Center',false,{name:'bold 60px',own:'bold 122px',tall:1.1,low:297})}),lobbySign.userData.sign='Lobby gate'
 instance(panel,at?lobbySign:toranaSign??=new T.MeshStandardMaterial({map:trustPlate(1800,.89,'Paras Vatika Na Sankul Na Sampurna Mukhya Data',false)}),X,Y+N/2,C+.77,W,H,1)
 for(let j=0;j<3;j++)box(X,top+.1+.2*j,C,5.2-1.2*j,.2,1-.17*j,j%2?roofM:pinkS)
 instance(finialG,brass,X,top+.6,C,1.7,1.7,1.7);mirror(q=>instance(finialG,brass,X+q*1.8,top+.2,C,.8,.8,.8))
 squeeze=null
 // Marigolds, front and back, as on the main gate. They take no place in the light atlas.
 const o=fabric();mirror(v=>{
  const z=C+v,l=C+v*.76;festoon(o,[X-2.55,7.06,z],[X+2.55,7.06,z],5,.5,.75,.085)
  mirror(s=>{for(const k of [-.45,0,.45])tassel(o,[X+s*INNER+k,7.4,z+v*.02],1.9-Math.abs(k)*1.4,.075)
   festoon(o,[X+s*4.3,4.8,l],[X+s*6.2,4.8,l],3,.24,.3,.055);for(const k of [-.3,0,.3])tassel(o,[X+s*OUTER+k,5,l],1.2-Math.abs(k)*1.4,.055)})
 });o.done(placed)
}
// Name plate of the trust office: one large board from carved column to carved column. It covers the whole curve of the arch over the passage to the office's door and
// leaves the way under it free. Same colours as the gate's plate. The heights follow the 15 ft storeys of this block.
{
 const sign=new T.MeshStandardMaterial({map:texture(2460,1068,c=>{
  c.scale(1.5,1.5);  c.fillStyle='#74543d';c.fillRect(0,0,1640,712);c.strokeStyle='#efce92';for(const [e,w] of [[20,10],[44,4]]){c.lineWidth=w;c.strokeRect(e,e,1640-2*e,712-2*e)}
  // The letters are drawn taller than wide, to fill the board.
  c.save();c.translate(820,446);c.scale(1,1.5);c.fillStyle='#fff2d1';c.textAlign='center';c.textBaseline='middle';c.font='bold 190px Georgia';c.fillText('TRUST OFFICE',0,0,1420);c.restore()
  trustLine(c,122,1.65,232,92);c.fillStyle='#efce92';for(const x of [250,910])c.fillRect(x,614,480,4);for(const [x,q] of [[780,9],[820,16],[860,9]]){c.save();c.translate(x,616);c.rotate(Math.PI/4);c.fillRect(-q,-q,2*q,2*q);c.restore()}
 })}),x=58.485,y=3.98,z=9.62,W=2.61,H=1.16;sign.userData.sign='Trust office'
 box(x,y,z-.08,W,H,.2,trim);for(const s of [-1,1])box(x,y+s*(H/2+.02),z-.05,W+.02,.06,.28,pinkS)
 instance(panel,sign,x,y,z+.026,W-.06,H-.05,1)
}
// Name plate of the Vividhalakshi Hall, at the client's request, on the front of the same block: over the pair of windows on the first floor, under the brackets of the eaves, in the colours of the trust office's plate.
{
 const sign=new T.MeshStandardMaterial({map:texture(2460,444,c=>{
  c.fillStyle='#74543d';c.fillRect(0,0,2460,444);c.strokeStyle='#efce92';for(const [e,w] of [[22,11],[48,4]]){c.lineWidth=w;c.strokeRect(e,e,2460-2*e,444-2*e)}
  c.save();c.translate(1230,232);c.scale(1,1.15);c.fillStyle='#fff2d1';c.textAlign='center';c.textBaseline='middle';c.font='bold 226px Georgia';c.fillText('Vividhalakshi Hall',0,0,1980);c.restore()
  c.fillStyle='#efce92';for(const s of [-1,1])for(const [d,q] of [[0,16],[-30,8],[30,8]]){c.save();c.translate(1230+s*1100,222+d);c.rotate(Math.PI/4);c.fillRect(-q,-q,2*q,2*q);c.restore()}
 })}),x=50.0,y=8.47,z=9.60,W=4.2,H=.78;sign.userData.sign='Vividhalakshi Hall'
 box(x,y,z-.08,W,H,.2,trim);for(const s of [-1,1])box(x,y+s*(H/2+.02),z-.05,W+.02,.05,.26,pinkS)
 instance(panel,sign,x,y,z+.026,W-.06,H-.05,1)
}
// Gate of the dining hall, in the design of the outer gates at .55 of their size: pink piers with carved panels over a band of elephants, white mouldings, a scalloped arch,
// the name plate on the cornice, a small canopy on each pier and a kalash on top. It faces the garden building. The opening keeps the size it had (DINING in building.js).
{
 const {z:C,half,pier:W,x0,x1}=DINING,D=x1-x0,X=(x0+x1)/2,S=.55,top=4.72,first=1.38*S,last=top-1.35*S,N=4,P=(last-first)/N
 for(const s of [-1,1]){
  const z=C+s*(half+W/2);box(X,top/2,z,D,top,W,pinkS)
  for(const y of [.22*S,.58*S,1.38*S,last,top-.44*S,top-.07*S])box(X,y,z,D+.14,.1,W+.14,trim)
  box(X,.98*S,z,D+.05,.56*S,W+.05,gajaP);box(X,(last+top-.44*S)/2,z,D+.05,.36,W+.05,velaP)
  for(let k=0;k<N;k++){
   const y=first+P*(k+.5)+.01,h=P-.12
   for(const q of [-1,1]){box(X+q*(D/2+.02),y,z,.06,h,W-.08,janghaP);box(X+q*(D/2+.03),y+P/2-.03,z,.11,.05,W+.03,trim);box(X,y,z+q*(W/2+.012),D-.2,h,.05,janghaP);box(X,y+P/2-.03,z+q*(W/2+.02),D-.08,.05,.1,trim)}
  }
  // Canopy, in front of the first floor's face.
  for(const v of [-.18,.18])for(const t of [-.26,.26])box(60.68+v,5.4,z+t,.09,.72,.09,trim)
  for(let j=0;j<5;j++)box(60.68,5.8+.075*j,z,.56-j*.09,.08,.7-j*.12,trim)
  instance(smooth,brass,60.68,6.24,z,.09,.16,.09)
 }
 const k9=.9*4.422/3.45
 instance(arch,pinkS,x0+.06,.45+2.45*k9,C,.87,k9,3.35,pi/2)
 const wide=2*(half+W);for(const y of [top+.05,top+.27])box(X+.03,y,C,D+.24,.1,wide+.24,trim);box(X+.03,top+.16,C,D+.22,.12,wide-.3,velaP)
 for(const s of [-1,1])instance(roundel,trim,x1-.06,4.28,C+s*1.18,1,1,1,pi/2)
 // The plate, on a pink board, with the stepped crest behind it.
 const sign=new T.MeshStandardMaterial({map:texture(2460,615,c=>{
  c.scale(1.5,1.5);  c.fillStyle='#74543d';c.fillRect(0,0,1640,410);c.strokeStyle='#efce92';for(const [e,w] of [[14,7],[31,3]]){c.lineWidth=w;c.strokeRect(e,e,1640-2*e,410-2*e)}
  c.save();c.translate(820,290);c.scale(1,1);c.fillStyle='#fff2d1';c.textAlign='center';c.textBaseline='middle';c.font='bold 166px Georgia';c.fillText('BHOJANSHALA',0,0,1400);c.restore()
  c.fillStyle='#efce92';for(const x of [110,1530]){c.save();c.translate(x,287);c.rotate(Math.PI/4);c.fillRect(-13,-13,26,26);c.restore()}
  trustLine(c,78,1.3,156,66)
 })}),H=.76,L=3.04,y=top+.42+H/2;sign.userData.sign='Bhojanshala'
 box(60.74,y-.04,C,.3,H+.14,L+.12,pinkS);instance(panel,sign,60.9,y,C,L,H,1,pi/2)
 for(let j=0;j<3;j++)box(60.68,y+H/2+.08+.11*j,C,.46-.08*j,.11,2.5-.6*j,j%2?trim:pinkS)
 instance(finialG,brass,60.68,y+H/2+.35,C,.93,.93,.93);for(const q of [-.85,.85])instance(finialG,trim,60.68,y+H/2+.13,C+q,.44,.44,.44)
}
// The main gate's plate again, over the way in to the ship and its mandir (the frame is in stair.js). It is longer than that one, 5.4 : 1, at the client's request.
onShip(true,lanterns)
{
 const k=deck/8.16,W=4,H=.74,y=(DOOR.head+.42+DOOR.head+1.32)/2*k,z=DOOR.front,name='Adinath Jinalay Mandir Na Mukhya Data',sign=new T.MeshStandardMaterial({map:trustPlate(2160,1,name,false,{name:'bold 52px',own:'bold 96px',tall:1.26})});sign.userData.sign='Mandir';sign.userData.text=name
 box(DOOR.x,y,z+.02,W+.1,H+.08,.08,pinkS);instance(panel,sign,DOOR.x,y,z+.066,W,H,1)
}
onShip(false,lanterns)
const PLOT=[-48.5,1.5,.7]
// Name plate of the public plot, on a pole on the lawn at the west end, as the client asked. It is turned towards the road and the ship and can be read from both sides.
{
 const X=PLOT[0],Z=PLOT[1],A=PLOT[2],W=2.6,H=.95,y=2.75,sx=Math.sin(A),sz=Math.cos(A),sign=new T.MeshStandardMaterial({map:texture(2460,900,c=>{
  c.scale(1.5,1.5);c.fillStyle='#74543d';c.fillRect(0,0,1640,600);c.strokeStyle='#efce92';for(const [e,w] of [[20,10],[44,4]]){c.lineWidth=w;c.strokeRect(e,e,1640-2*e,600-2*e)}
  c.fillStyle='#fff2d1';c.textAlign='center';c.textBaseline='middle';c.font='bold 205px Georgia';c.fillText('SARVAJANIK',820,215,1400);c.fillText('PLOT',820,415)
  c.fillStyle='#efce92';for(const x of [340,1300]){c.fillRect(x-130,407,260,4);c.save();c.translate(x,409);c.rotate(Math.PI/4);c.fillRect(-13,-13,26,26);c.restore()}
 })});sign.userData.sign='Public plot'
 box(X,.1,Z,.8,.2,.8,trim,A);box(X,.29,Z,.56,.18,.56,pinkS,A);box(X,1.33,Z,.15,1.9,.15,trim,A)
 box(X,y,Z,W,H,.16,trim,A);for(const s of [-1,1]){box(X,y+s*(H/2+.03),Z,W+.1,.08,.26,pinkS,A);instance(panel,sign,X+s*sx*.086,y,Z+s*sz*.086,W-.06,H-.05,1,A+(s<0?Math.PI:0))}
 instance(finialG,brass,X,y+H/2+.07,Z,.5,.5,.5);stop(X,Z,.8,.8)
}
// Car gate of the public plot, in the road wall in front of its name plate, at the client's request: two plain metal leaves, shut, between the end posts of the wall (the opening is in carve.mjs). A short paved drive leads in from the road.
{
 const X=PLOT[0],Z=18,W=2.36
 box(X,-.01,16.62,4.86,.05,4.2,pinkS)
 for(const s of [-1,1]){
  const c=X+s*(W/2+.02)
  for(const y of [.2,1.05,1.85])box(c,y,Z,W,.08,.06,bandM)
  for(const e of [-1,1])box(c+e*(W/2-.04),1.025,Z,.08,1.73,.07,bandM)
  for(let i=1;i<14;i++)box(c-W/2+.04+i*(W-.08)/14,1.025,Z,.03,1.6,.03,bandM)
  box(X+s*.12,1.05,Z+.06,.05,.3,.05,brass)
 }
}
