// Entrance gate in pink stone. `more` adds whole carved panels to the piers, `plate` and `wide` are the height and width of the name plate in metres.
function gate(x,more=0,plate=.87,wide=4.73){
 const P=1.53,E=more*P,N=plate+.09,D=N-.96,Y=6.01+E
 for(const s of [-1,1]){
  const u=x+s*3.44
  box(u,(6+E)/2,18,1.45,6+E,1.38,pinkS);stop(u,18,1.45,1.38)
  for(const y of [.22,.58,1.38,4.66+E,5.57+E,5.94+E,6.22+E])box(u,y,18,1.78,.18,1.7,trim)
  box(u,.98,18,1.53,.56,1.46,gajaP);box(u,5.12+E,18,1.53,.6,1.46,velaP)
  for(let k=0;k<2+more;k++){
   const y=2.26+P*k
   for(const q of [-1,1]){box(u,y,18+q*.71,1.35,1.35,.1,janghaP);box(u,y+.73,18+q*.74,1.5,.09,.2,trim);box(u+q*.74,y,18,.1,1.35,.9,janghaP);box(u+q*.76,y+.73,18,.2,.09,1.1,trim)}
  }
  // Small canopy on each pier, as tall as the name plate beside it.
  for(const v of [-.52,.52])for(const t of [-.52,.52])box(u+v,6.84+E+D/2,18+t,.16,1.24+D,.16,trim)
  for(let j=0;j<5;j++)box(u,7.45+E+D+.14*j,18,1.95-j*.32,.15,1.95-j*.32,trim)
  instance(smooth,brass,u,8.29+E+D,18,.18,.31,.18)
 }
 instance(arch,pinkS,x,3.58+E,17.56,1.51,1.52,2.9)
 for(const y of [5.68,5.97])box(x,y+E,18,9.25,.18,1.85,trim)
 box(x,5.825+E,18,7.4,.11,1.9,velaP)
 for(const s of [-1,1])flower(x+2.2*s,5.15+E,18.48,.36,trim)
 box(x,Y+N/2,18.42,wide+(wide>4.8?.2:.27),N,.67,pinkS)
 for(let j=0;j<3;j++)box(x,7.05+E+D+.2*j,18,4.6-1.1*j,.2,.9-.16*j,j%2?trim:pinkS)
 // The sign stands forward, so the cornice does not hide the lettering from the road.
 instance(panel,new T.MeshStandardMaterial({map:plate>1?tallplate:nameplate}),x,Y+N/2,18.77,wide,plate,1)
 instance(finialG,brass,x,7.55+E+D,18,1.7,1.7,1.7);for(const q of [-1.55,1.55])instance(finialG,trim,x+q,7.15+E+D,18,.8,.8,.8)
}
// Main gate's plate: the trust's name above, the place's name below. Drawn at 1.5 times size, so the small lettering stays sharp.
const tallplate=texture(2400,600,c=>{
 c.scale(1.5,1.5);c.fillStyle='#74543d';c.fillRect(0,0,1600,400);c.strokeStyle='#efce92'
 for(const [e,w] of [[14,7],[31,3]]){c.lineWidth=w;c.strokeRect(e,e,1600-2*e,400-2*e)}
 c.fillStyle='#fff2d1';c.textAlign='center';c.textBaseline='middle'
 // The long name is set tall and slightly narrow, so it fills the plate's width.
 c.font='bold 94px Georgia';for(const [t,y] of [['Shree Akhil Bhartiya Parshvachandra',83],['Jain Charitable Trust',172]]){c.save();c.translate(800,y);c.scale(.79,1);c.fillText(t,0,0);c.restore()}
 // Divider: a lotus between two leafy vines that end in a bud.
 c.save();c.translate(800,238);c.fillStyle=c.strokeStyle='#efce92';c.lineCap='round'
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
 c.restore();c.fillStyle='#fff2d1'
 c.font='98px Georgia';c.fillText('PARAS  VATIKA',800,321)
})
