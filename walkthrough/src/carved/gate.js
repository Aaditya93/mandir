// The client asked for colour on it, in the theme of the project: the ship's peacock green and indigo and brass, laid as bands in the white mouldings, on the canopies and on the crest.
// Entrance gate in pink stone. `more` adds whole carved panels to the piers, `plate` and `wide` are the height and width of the name plate in metres.
function gate(x,more=0,plate=.87,wide=4.73){
 const P=1.53,E=more*P,N=plate+.09,D=N-.96,Y=6.01+E
 for(const s of [-1,1]){
  const u=x+s*3.44
  box(u,(6+E)/2,18,1.45,6+E,1.38,pinkS);stop(u,18,1.45,1.38)
  for(const y of [.22,.58,1.38,4.66+E,5.57+E,5.94+E,6.22+E])box(u,y,18,1.78,.18,1.7,trim)
  for(const [y,m] of [[.58,indigoM],[1.38,seaM],[4.66+E,seaM],[5.57+E,indigoM]])box(u,y,18,1.81,.08,1.73,m)
  box(u,.98,18,1.53,.56,1.46,gajaP);box(u,5.12+E,18,1.53,.6,1.46,velaP)
  for(let k=0;k<2+more;k++){
   const y=2.26+P*k
   for(const q of [-1,1]){box(u,y,18+q*.71,1.35,1.35,.1,janghaP);box(u,y+.73,18+q*.74,1.5,.09,.2,trim);box(u+q*.74,y,18,.1,1.35,.9,janghaP);box(u+q*.76,y+.73,18,.2,.09,1.1,trim)}
  }
  // Small canopy on each pier, as tall as the name plate beside it.
  for(const v of [-.52,.52])for(const t of [-.52,.52]){box(u+v,6.84+E+D/2,18+t,.16,1.24+D,.16,pinkS);for(const y of [6.4+E,7.3+E+D])box(u+v,y,18+t,.2,.07,.2,brass)}
  for(let j=0;j<5;j++)box(u,7.45+E+D+.14*j,18,1.95-j*.32,.15,1.95-j*.32,j%2?seaM:trim)
  instance(smooth,brass,u,8.29+E+D,18,.18,.31,.18)
 }
 instance(arch,pinkS,x,3.58+E,17.56,1.51,1.52,2.9)
 for(const y of [5.68,5.97])box(x,y+E,18,9.25,.18,1.85,trim)
 box(x,5.825+E,18,7.4,.11,1.9,velaP);box(x,5.97+E,18,9.28,.08,1.88,seaM)
 for(const s of [-1,1])flower(x+2.2*s,5.15+E,18.48,.36,brass)
 box(x,Y+N/2,18.42,wide+(wide>4.8?.2:.27),N,.67,pinkS)
 // A brass edge round the plate.
 box(x,Y+N/2,18.757,wide+.08,plate+.08,.012,brass)
 for(let j=0;j<3;j++)box(x,7.05+E+D+.2*j,18,4.6-1.1*j,.2,.9-.16*j,j%2?seaM:pinkS)
 // The sign stands forward, so the cornice does not hide the lettering from the road.
 instance(panel,new T.MeshStandardMaterial({map:plate>1?tallplate:nameplate}),x,Y+N/2,18.77,wide,plate,1)
 instance(finialG,brass,x,7.55+E+D,18,1.7,1.7,1.7);for(const q of [-1.55,1.55])instance(finialG,brass,x+q,7.15+E+D,18,.8,.8,.8)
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
 if(place){for(const [t,y,f,tall,w] of [['Shree Akhil Bhartiya Parshvachandra Jain Charitable Trust',103,place.name||'bold 45px',1.4,wide-300],['PARAS  VATIKA',190,'bold 50px',1,wide-300],[line,287,place.own||'bold 70px',place.tall||1.6,wide-96]]){c.save();c.translate(wide/2,y);c.scale(1,tall);c.font=f+' Georgia';c.fillText(t,0,0,w);c.restore()}return}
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
}),tallplate=trustPlate(1600,.79,'Vaiyavach Kendra, Upashray Ane Vihar Dham Sankul Na Mukhya Data',false,true)
// The trust's name in one line across the top of a plate 1640 wide, its middle at y, and the place's name below it at y2, between two rules, as on the main gate.
const trustLine=(c,y,tall,y2,size)=>{
 c.save();c.translate(820,y);c.scale(1,tall);c.fillStyle='#fff2d1';c.textAlign='center';c.textBaseline='middle';c.font='bold 50px Georgia';c.fillText('Shree Akhil Bhartiya Parshvachandra Jain Charitable Trust',0,0,1490);c.restore()
 c.save();c.translate(820,y2);c.scale(1,1.15);c.fillStyle='#fff2d1';c.textAlign='center';c.textBaseline='middle';c.font=size+'px Georgia';c.fillText('PARAS  VATIKA',0,0);const half=c.measureText('PARAS  VATIKA').width/2+44;c.restore()
 c.fillStyle='#efce92';for(const s of [-1,1]){c.fillRect(s<0?170:820+half,y2-2,650-half,4);c.save();c.translate(820+s*half,y2);c.rotate(Math.PI/4);c.fillRect(-9,-9,18,18);c.restore()}
}
// The second road gate, after the client's reference picture: a torana of four carved pillars with a tall scalloped arch between two lower ones, sloping eaves,
// carved parapets, a round medallion over each side arch and a lotus under a scalloped crest in the middle. The way through keeps the width and height it had.
// White marble and pink stone, with the ship's peacock green on the eaves, indigo and brass.
// With `at`, the same gate stands somewhere else: its middle at (x,z), turned by a and k times its size. `squeeze` moves every piece.
const LOBBY_GATE={x:67.386,z:-7.85,k:.75,a:-Math.PI/2}
let toranaSign=null
function torana(X,at=null){
 const C=18,placed=at&&new T.Matrix4().makeTranslation(at.x,0,at.z).multiply(new T.Matrix4().makeRotationY(at.a)).multiply(new T.Matrix4().makeScale(at.k,at.k,at.k)).multiply(new T.Matrix4().makeTranslation(-X,0,-C))
 const INNER=3.15,OUTER=6.6,mirror=f=>{for(const s of [-1,1])f(s)}
 squeeze=placed
 // One lobe of a scalloped arch: a band bent over a chord of length 1, lying along x and rounded upwards.
 const lobeOf=(t,i0=0)=>{const S=.36,R=(.25+S*S)/(2*S),y=S-R,a=Math.asin(.5/R),s=new T.Shape(),n=14;for(let i=0;i<=n;i++){const q=-a+2*a*i/n;i?s.lineTo((R-i0)*Math.sin(q),y+(R-i0)*Math.cos(q)):s.moveTo((R-i0)*Math.sin(q),y+(R-i0)*Math.cos(q))}for(let i=n;i>=0;i--){const q=-a+2*a*i/n;s.lineTo((R+t)*Math.sin(q),y+(R+t)*Math.cos(q))}s.closePath();const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g}
 const lobe=lobeOf(.36),rim=lobeOf(.1,.025),hoop=new T.TorusGeometry(.4,.07,10,44)
 // An arch through the given points of its right half, from the springing up; the two halves are joined by the lobe or the point at the crown.
 const scallops=(cx,half,g,m,d,z=C)=>{const pts=[...half.map(([x,y])=>[-x,y]),...half.slice().reverse().filter(([x])=>x>0)];for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[c,e]=pts[i],l=Math.hypot(c-a,e-b);instance(g,m,cx+(a+c)/2,(b+e)/2,z,l,l,d,0,Math.atan2(e-b,c-a))}return pts}
 // A block with its upper face drawn in, for the sloping eaves.
 const slope=(cx,y,w,d,h,w1,d1,m)=>{const g=new T.BoxGeometry(w,h,d),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setX(i,p.getX(i)*w1/w);p.setZ(i,p.getZ(i)*d1/d)}g.computeVertexNormals();const t=g.attributes.uv;for(let i=0;i<t.count;i++)t.setX(i,(Math.floor(i/4)+.04+.92*t.getX(i))/6);g.type='LoftGeometry';g.metres=[4*w,1.2];const o=new T.Mesh(g,m);o.position.set(cx,y+h/2,C);if(placed)o.applyMatrix4(placed);o.castShadow=o.receiveShadow=true;scene.add(o)}
 // Eaves: a white edge, a green slope with white ribs, turned-up corners, then the mouldings of the parapet. Returns the height reached.
 const eaves=(cx,y,w,d,h,w1,d1)=>{
  box(cx,y+.06,C,w,.12,d,trim);box(cx,y-.03,C,w-.16,.08,d-.16,pinkS);slope(cx,y+.12,w-.06,d-.06,h,w1,d1,seaM)
  const n=Math.round(w1/.34),run=(d-d1)/2,L=Math.hypot(run,h),t=Math.atan2(h,run);mirror(q=>{for(let i=0;i<=n;i++)box(cx+(i/n-.5)*(w1-.06),y+.12+h/2+.012,C+q*(d1+run-.03)/2,L-.02,.05,.055,trim,q*pi/2,t)})
  mirror(q=>mirror(v=>instance(smooth,brass,cx+q*(w/2-.07),y+.2,C+v*(d/2-.07),.07,.15,.07)))
  const Y=y+.12+h;box(cx,Y+.05,C,w1+.1,.1,d1+.1,trim);box(cx,Y+.17,C,w1,.16,d1,velaP);box(cx,Y+.29,C,w1+.1,.08,d1+.1,trim);return Y+.33}
 // ---- Pillars: a square base, three mouldings, a storey of figures, then an eight-sided shaft with rings and a spreading capital.
 const shaft8=facet([[.5,0],[.5,.1],[.44,.16],[.42,.62],[.48,.68],[.48,.8],[.41,.86],[.4,1.38],[.46,1.44],[.46,1.52],[.42,1.56],[.52,1.68],[.62,1.86],[.62,1.94]],8)
 for(const u of [-OUTER,-INNER,INNER,OUTER]){
  const x=X+u,foot=new T.Vector3(x,0,C),side=1.15*(at?.k??1);if(placed)foot.applyMatrix4(placed);stop(foot.x,foot.z,side,side)
  box(x,.14,C,1.15,.28,1.15,trim);box(x,.51,C,1.02,.46,1.02,gajaP);box(x,.77,C,1.1,.07,1.1,trim);box(x,1.1,C,.94,.6,.94,trim);mirror(q=>{flower(x,1.1,C+q*.46,.2,padmaP);flower(x+q*.46,1.1,C,.2,padmaP,pi/2)})
  for(const [y,w,m] of [[1.44,1.08,trim],[1.53,1.0,indigoM],[1.62,1.1,trim],[1.71,1.0,seaM],[1.8,1.06,trim]])box(x,y,C,w,.09,w,m)
  box(x,2.2,C,.82,.72,.82,pinkS);mirror(q=>{box(x,2.2,C+q*.4,.72,.66,.07,janghaP);box(x+q*.4,2.2,C,.72,.66,.07,janghaP,pi/2)});box(x,2.59,C,.98,.08,.98,trim)
  instance(shaft8,trim,x,2.6,C);for(const [y,k] of [[3.34,1.13],[4.08,1.09]])instance(shaft8,brass,x,y,C,k,.055,k)
  box(x,4.59,C,1.12,.1,1.12,trim);box(x,4.69,C,1.55,.12,.8,pinkS);box(x,4.79,C,1.9,.1,.9,trim)
 }
 // ---- The two lower arches with their eaves, a carved parapet and a medallion between scrolls
 const curl=[1,-1].map(s=>{const p=[];for(let i=0;i<=40;i++){const t=i/40,a=pi*(-.5+2.6*t),r=.34*(1-.82*t);p.push(new T.Vector3(s*(-.42*(1-Math.min(1,t*2.2))**1.6+r*Math.cos(a)*.95),.36+r*Math.sin(a)+.02*t,0))}return new T.TubeGeometry(new T.CatmullRomCurve3(p),44,.085,8)})
 const scrolls=(cx,y,off,k,m)=>mirror(s=>{instance(curl[s>0?0:1],m,cx+s*off,y,C,k,k,1.5*k)})
 mirror(s=>{
  const cx=X+s*(INNER+OUTER)/2,half=[[1.2,3.42],[.76,3.88],[.36,4.2]]
  scallops(cx,half,lobe,trim,.42);scallops(cx,half,rim,pinkS,.5)
  for(const [x,y] of half)mirror(q=>{instance(smooth,brass,cx+q*x,y-.05,C,.045,.1,.045)});mirror(q=>{instance(roundel,pinkS,cx+q*1.12,3.26,C,1.5,1.5,5);box(cx+q*1.19,3.4,C,.14,.1,.46,trim)})
  const ex=X+s*5.2,top=eaves(ex,4.86,5.1,2.1,.42,4.2,1.15)
  const px=X+s*5.02;box(px,top+.28,C,3.1,.56,.7,trim);mirror(q=>{box(px,top+.28,C+q*.35,2.86,.4,.05,velaP)});box(px,top+.6,C,3.24,.09,.84,trim);box(px,top+.29,C,3.13,.05,.73,brass)
  const my=top+1.08;box(px,top+.69,C,1.1,.1,.5,pinkS);instance(smooth,indigoM,px,my,C,.4,.4,.13);instance(hoop,brass,px,my,C,1,1,2);mirror(q=>{for(let i=0;i<8;i++){const a=i*pi/4;instance(smooth,brass,px+.18*Math.cos(a),my+.18*Math.sin(a),C+q*.115,.1,.045,.03,0,a)}instance(smooth,pinkS,px,my,C+q*.13,.07,.07,.04)})
  scrolls(px,top+.62,.84,.86,trim);instance(finialG,brass,px,my+.42,C,.5,.6,.5);instance(finialG,brass,X+s*7.02,top,C,1.1,1.1,1.1)
 })
 // ---- The middle: posts over the inner pillars, the beam with its brackets, and the tall arch
 mirror(s=>{const x=X+s*INNER;box(x,6.02,C,.96,2.3,1.24,trim);mirror(q=>{for(const y of [5.5,6.42])box(x,y,C+q*.61,.76,.8,.06,janghaP);box(x,5.96,C+q*.62,.8,.06,.06,brass)});box(x+s*.47,6.55,C,.05,.9,.9,velaP);box(x,4.95,C,1.1,.14,1.36,pinkS)})
 const tall=[[2.4,4.72],[1.92,5.4],[1.36,5.96],[.7,6.36],[0,6.52]]
 scallops(X,tall,lobe,trim,.56);scallops(X,tall,rim,pinkS,.66)
 for(const [x,y] of tall)for(const q of x?[-1,1]:[1]){if(x<2.3){box(X+q*(x+.04),y+.13,C,.27,.27,.7,trim);mirror(v=>flower(X+q*(x+.04),y+.13,C+v*.34,.11,padmaP))}instance(smooth,brass,X+q*x,y-(x?.06:-.02),C,.05,x?.12:.02,.05)}
 // Pierced brackets fill the corners between the arch and the beam.
 const corner=[1,-1].map(q=>{const s=new T.Shape(),n=12;s.moveTo(0,0);s.lineTo(-1.35*q,0);for(let i=1;i<n;i++){const a=i/n*pi/2;s.lineTo(-q*1.35*(1-Math.sin(a)),-1.3*(1-Math.cos(a)))}s.lineTo(0,-1.3);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.1,bevelEnabled:false});g.translate(0,0,-.05);return g})
 mirror(q=>instance(corner[q>0?0:1],jalaW,X+q*2.68,7.02,C))
 box(X,7.2,C,7.3,.4,1.1,trim);mirror(q=>{box(X,7.22,C+q*.55,7.1,.2,.05,velaP);for(let i=0;i<13;i++)box(X+(i-6)*.56,7.3,C+q*.68,.16,.22,.3,pinkS)});box(X,7.02,C,7.34,.06,1.16,brass)
 // The client then asked for this roof and the name plate to be 2 ft wider (MORE).
 const MORE=.6096,top=eaves(X,7.48,8.5+MORE,2.5,.44,7.1+MORE,1.35)
 // The name plate, in the place of the carved panel of the picture, with a carved panel on the back.
 const W=4.8768+MORE,H=1.2192,y=top+.09+H/2;box(X,y,C,W+.26,H+.2,.66,trim);box(X,y,C+.325,W+.08,H+.08,.03,brass);box(X,y,C-.33,W-.1,H-.14,.05,velaP);box(X,y+H/2+.13,C,W+.42,.1,.8,pinkS)
 instance(panel,toranaSign??=new T.MeshStandardMaterial({map:trustPlate(1800,.89,'Paras Vatika Na Sankul Na Sampurna Mukhya Data',false)}),X,y,C+.345,W,H,1)
 mirror(s=>{instance(curl[s>0?0:1],trim,X+s*(2.86+MORE/2),top,C,.95,1.5,1.7);instance(finialG,brass,X+s*(3.34+MORE/2),top,C,1.2,1.2,1.2)})
 // The crest: a lotus under a scalloped arch.
 const Y=y+H/2+.18,crest=[[1.12,Y+.02],[.88,Y+.44],[.38,Y+.74]];scallops(X,crest,lobeOf(.24),trim,.3);scallops(X,crest,rim,seaM,.36);scrolls(X,Y-.06,1.62,.75,trim)
 for(const [x,h] of crest)mirror(q=>{instance(smooth,brass,X+q*(x+.06),h+.08,C,.09,.09,.2)});instance(finialG,brass,X,Y+1.02,C,.55,.6,.55)
 instance(tier,trim,X,Y,C,.42,.09,.3);for(const [n,l,m,z] of [[7,.56,pinkS,0],[5,.5,trim,.1],[5,.5,trim,-.1]])for(let i=0;i<n;i++){const a=(i-(n-1)/2)*(1.9/(n-1));instance(smooth,m,X+Math.sin(a)*l*.72,Y+.1+Math.cos(a)*l*.72,C+z,.125,l*.62,.07,0,-a)}
 instance(smooth,brass,X,Y+.3,C,.1,.22,.2)
 squeeze=null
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
{
 const k=deck/8.16,W=4,H=.74,y=(DOOR.head+.42+DOOR.head+1.32)/2*k,z=DOOR.front,sign=new T.MeshStandardMaterial({map:trustPlate(2160,1,'Jinalay Mandir Na Mukhya Data',false,{name:'bold 52px',own:'bold 108px',tall:1.12})});sign.userData.sign='Mandir'
 box(DOOR.x,y,z+.02,W+.1,H+.08,.08,pinkS);instance(panel,sign,DOOR.x,y,z+.066,W,H,1)
}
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
