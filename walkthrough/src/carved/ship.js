// ---- The outside of the ship and its lake, as in the client's walkthrough film: a teak hull with a painted band of lotuses, carved and gilded strakes, portholes, a painted eye,
// a stem at each end and a pair of curled horns at the stern. The painting on the planks is in festival.js.
// The white marble boat of the reference picture and the black rock mountain under it were taken out at the client's request (they are at the git tag v3). The rock it stands on now is another one, further down in this file.
// The solid hull (course() in carve.mjs) carries it and keeps the hall, the stair and the lower mandir clear; everything here is on its outer face or round it.
const giltV=surface(0xc18a45),giltG=surface(0xb67f3e);reliefs.push([giltV,'vela',{aspect:4,tile:.9}],[giltG,'gaja',{aspect:4,tile:1.2}])
function strake(y,h,k,m,t=.07,step=3){
 // The hull flares outward, most of all at the tips, so each piece is thick enough to stand proud of the planks from its foot to its top.
 const top=hullK(y+h/2+.1),foot=hullK(y-h/2),mid=(top+foot)/2+k-hullK(y)
 // Short pieces follow the tight curve at bow and stern.
 for(let i=0,n;i<perimeter.length;i+=n){n=i%91<18||i%91>71?1:step;const [a,b]=perimeter[i],[c,d]=perimeter[(i+n)%perimeter.length],l=Math.hypot(c-a,d-b)
  if(l<1e-6)continue
  const out=Math.abs((a-MIDSHIP)*(d-b)-b*(c-a))/l
  // Bands stop on either side of the stone frame round the door in the hull (stair.js), which reaches up behind the name plate.
  const p=MIDSHIP+(a-MIDSHIP)*mid,q=MIDSHIP+(c-MIDSHIP)*mid,D0=DOOR.x-DOOR.half-1.1,D1=DOOR.x+DOOR.half+1.1
  for(const [u,v] of i<90&&y<4.6&&p<D1&&q>D0?[[p,D0],[D1,q]]:[[p,q]]){
   if(i<90&&v-u<.01)continue
   const f=u===p&&v===q?.5:((u+v)/2-p)/(q-p),w=u===p&&v===q?1:(v-u)/(q-p)
   box(p+(q-p)*f,y,(b+(d-b)*f)*mid,l*mid*w+.02,h,t+(top-foot)*out,m,-Math.atan2(d-b,c-a))
  }}
}
for(const [d,h,m,o,t] of [[.42,.46,giltG,.0022,.08],[.7,.06,brass,.003,.09],[.15,.06,brass,.003,.1]])strake(deck-d,h,hullK(deck-d)+o,m,t);for(const [y,h,m,o] of [[4.2,.3,giltV,.003],[4,.05,brass,.004],[4.4,.05,brass,.004]])strake(y,h,hullK(y)+o,m,.07+o)
strake(1.02,.26,hullK(1.02)+.003,giltV,.07);strake(.84,.05,hullK(.84)+.004,brass,.08);strake(1.19,.05,hullK(1.19)+.004,brass,.08)
// Portholes with brass rims, in two rows. The door's frame takes the place of one pair, which stands further towards the bow instead.
{
 const rimG=ring.clone();rimG.userData={part:'porthole'}
 for(const s of [-1,1])for(const x of [12.9,16.9,s>0?32.45:20.9,24.9,28.9,36].map(x=>x+SHIP))for(const y of [2.7,5.75]){
  if(s>0&&Math.abs(x-DOOR.x)<2.5)continue
  const k=hullK(y),z=s*beam(x)*k+s*.02
  oval(MIDSHIP+(x-MIDSHIP)*k,y,z,.27,.27,.09,glass,a0(x,s));instance(rimG,brass,MIDSHIP+(x-MIDSHIP)*k,y,z+s*.05,1,1,1,a0(x,s))
  // The ring of the client's picture stands in front of the first, plain rim and hides it (pools.js).
  {const X=MIDSHIP+(x-MIDSHIP)*k,r=a0(x,s)+(s<0?pi:0),d=s*.12;instance(windowRingG,windowRingM,X,y,z+d,1,1,1,r);instance(windowLotusG,windowInkM,X,y,z+d,1,1,1,r);instance(windowPaneG,windowPaneM,X,y,z+d+s*.004,1,1,1,r)}
 }
}
{
 // Stem and stern posts rise to the deck. SHORT is how much shorter the bow is than the stern.
 const SHORT=STERN-BOW,curve=new T.CatmullRomCurve3([[40,-.1],[40.95,.35],[42.35,1.05],[43.85,2.3],[44.6,3.63],[44.72,3.95]].map(([x,y])=>new T.Vector3(x,y<4.03?y*deck/4.03:y+deck-4.03,0))),n=60,L=[],R=[]
 for(let i=0;i<=n;i++){const t=i/n,p=curve.getPoint(t),q=curve.getTangent(t),w=.40*(1-.72*t)+.04;L.push([p.x-q.y*w,p.y+q.x*w]);R.push([p.x+q.y*w,p.y-q.x*w])}
 const s=new T.Shape();[...L,...R.reverse()].forEach(([x,y],i)=>i?s.lineTo(x-22.7,y):s.moveTo(x-22.7,y));s.closePath()
 const stem=new T.ExtrudeGeometry(s,{depth:.44,bevelSize:.03,bevelThickness:.04,bevelSegments:2})
 for(const q of [0,pi]){
  const c=Math.cos(q),X=c>0?MIDSHIP-SHORT:MIDSHIP,tall=c>0?1:.97 // The stern post ends under the steps of the bridge.
  instance(stem,timberLight,X,0,q?.22:-.22,1,tall,1,q)
  for(let i=8;i<=n;i+=2){const p=curve.getPoint(i/n);for(const v of [-.27,.27])instance(smooth,brass,X+c*(p.x-22.7),p.y*tall,v,.05,.05,.03)}
  // The painted eye that looks ahead of every Kutchi vessel.
  for(const v of [-1,1]){const x=MIDSHIP+c*(c>0?19.2-SHORT:19.2),zz=v*beam(x)*hullK(5.6)*(1+.012);const t=-Math.atan2((beam(x+.3)-beam(x-.3))*v,.6);instance(smooth,trim,MIDSHIP+(x-MIDSHIP)*hullK(5.6),5.6,zz,.62,.3,.06,t);instance(smooth,shade,MIDSHIP+(x-MIDSHIP)*hullK(5.6),5.6,zz+v*.03,.19,.19,.06,t)}
 }
}
// ---- Carved horns: a pair at the stern, one on either side of the bridge, rising out of the hull. The bow has none, at the client's request, so the elephant there is in plain sight.
{
 // Distance out from the deck's edge, height above the ground.
 const curve=new T.CatmullRomCurve3([[-1.1,-3.5],[-.5,-2.6],[-.12,-1.75],[.2,-.8],[.42,0],[.7,.8],[1.02,1.7],[.88,2.5],[.4,2.85],[-.05,2.62],[-.07,2.22],[.22,2.04]].map(([r,y])=>new T.Vector3(r,deck+y,0))),n=60,L=[],R=[]
 const width=t=>.38*(1-.7*t)+.04
 for(let i=0;i<=n;i++){const t=i/n,p=curve.getPoint(t),q=curve.getTangent(t),w=width(t);L.push([p.x-q.y*w,p.y+q.x*w]);R.push([p.x+q.y*w,p.y-q.x*w])}
 const s=new T.Shape();[...L,...R.reverse()].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath()
 const horn=new T.ExtrudeGeometry(s,{depth:.4,bevelSize:.03,bevelThickness:.04,bevelSegments:2}),Z=2.14
 for(const d of [-1])for(const q of [-1,1]){
  // Where the deck's edge reaches this distance from the centre line.
  let x=MIDSHIP+d*19.5;while(beam(x+d*.01)>Z)x+=d*.01
  const a=Math.atan2(-q*.3,d),co=Math.cos(a),si=Math.sin(a),at=(r,y,v)=>[x+r*co+v*si,y,q*Z-r*si+v*co]
  instance(horn,timberLight,...at(0,0,-.2),1,1,1,a)
  for(let i=20;i<=n;i+=2){const p=curve.getPoint(i/n);for(const v of [-.25,.25])instance(smooth,brass,...at(p.x,p.y,v),.045,.045,.03)}
  const e=curve.getPoint(1);for(const v of [-.24,.24])instance(smooth,brass,...at(e.x,e.y,v),.15,.15,.07)
 }
}
onShip(false,lanterns)
/* HILL */
// ---- The lake: exactly the 150 x 60 ft reservation on the drawing, measured over its stone rim. Its fountains are in festival.js.
{
 let seed=9241;const chance=()=>(seed=seed*16807%2147483647)/2147483647
 const E=.42,w=45.72-2*E,cx=45.72/2,z=9.144-E,hx=w/2
 // Dark green, as in the client's picture of the carved mountain.
 water(cx,.26,0,w,2*z,0x1f4a3a)
 for(const s of [-1,1]){
  box(cx,.2,s*(z+.12),w+.4,.4,.24,velaP);box(cx,.43,s*(z+.21),w+.84,.08,.42,trim)
  box(cx+s*(hx+.12),.2,0,.24,.4,2*z+.48,velaP);box(cx+s*(hx+.21),.43,0,.42,.08,2*z+.84,trim)
 }
 for(const [x,zz,s] of [[1.6,7.6,.62],[3,7.9,.5],[1.1,5.8,.46],[1.5,-7.5,.6],[3.6,-7.9,.5],[1.2,-5.5,.42],[43.9,7.7,.6],[42.1,7.9,.5],[44.8,6,.46],[44.2,-7.5,.62],[42.4,-8,.46],[44.5,-5.6,.42],[9,8.1,.4],[15.4,8.1,.4],[36.5,8.1,.4],
  [5.2,7.54,.46],[7.2,8.02,.33],[11.8,8.17,.33],[16.6,8.12,.35],[27.5,8.12,.39],[31.5,8.21,.33],[39.6,7.93,.48],[2.6,5.16,.46],[43.2,4.97,.46],[12,-8.12,.37],[20,-8.21,.37],[28,-8.21,.37],[36,-8.02,.42]]){const near=inRock(x,zz,s+.05);lotus(x,.265,near?Math.sign(zz)*8.47:zz,near?.23:s,chance()<.37?jasmine:rosePink)}
 // Lamps set afloat on leaves.
 for(let i=0;i<34;i++){
  const x=1+chance()*43.6,z=(chance()<.75?1:-1)*(7.5+chance()*.95);if(Math.abs(x-DOOR.x)<2.6)continue
  instance(pad,padGreen,x,.275,z,.17,1,.17,chance()*6);for(let k=0;k<6;k++)instance(bud,k%2?marigold:saffron,x+.10*Math.cos(k*pi/3),.295,z+.10*Math.sin(k*pi/3),.038,.03,.038);instance(smooth,flame,x,.35,z,.022,.055,.022)
 }
}
