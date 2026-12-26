// ---- Bridges on the ship's centre line: stern to the west roof, bow to the east roof.
for(const [d,edge,rail,end] of [[1,-3.2,1.1,1.9],[-1,45.72,44.16,43.5]]){
 const Y=TERRACE+.05,x0=edge-d*.4,cx=(x0+end)/2,L=Math.abs(end-x0),W=1.5
 box(cx,Y-.13,0,L,.2,2*W+.1,trim);box(cx,Y-.02,0,L-.02,.04,2*W-.2,courtP)
 for(const x of [x0+d*.12,end-d*.12])box(x,Y-.015,0,.24,.04,2*W-.2,pinkS)
 // One rising half-arch carries it: deep where it springs from the hull, slim where it meets the roof.
 const s=new T.Shape(),h=end-d*.15;s.moveTo(edge,-.2);s.lineTo(h,-.2);s.lineTo(h,-1.3);s.quadraticCurveTo((edge+h)/2,-.42,edge,-.46);s.closePath()
 instance(new T.ExtrudeGeometry(s,{depth:2*W-.4,bevelEnabled:false,curveSegments:24}),trim,0,Y,.2-W)
 const a=edge-d*.14,X=(a+rail)/2,l=Math.abs(rail-a),n=d>0?4:2,mid=X,k=l-.3
 for(const q of [-1,1]){
  const Z=q*W
  box(mid,Y-.14,q*(W+.07),k,.2,.06,velaP);box(mid,Y-.01,q*(W+.06),k,.06,.14,pinkS);box(mid,Y-.27,q*(W+.02),k,.06,.12,pinkS)
  box(X,Y+.09,Z,l,.18,.22,pinkS);box(X,Y+.46,Z,l,.56,.075,jalaW);box(X,Y+.79,Z,l,.1,.22,trim);box(X,Y+1.02,Z,l,.05,.07,brass)
  for(let i=0;i<=n;i++){const x=a+(rail-a)*i/n,e=i===0||i===n;box(x,Y+(e?.55:.46),Z,e?.3:.19,e?1.1:.92,e?.3:.19,trim)
   if(e){box(x,Y+1.12,Z,.38,.07,.38,pinkS);instance(bowl,brass,x,Y+1.28,Z,.8,.8,.8);instance(smooth,flame,x,Y+1.42,Z,.026,.065,.026)}else instance(smooth,trim,x,Y+.98,Z,.1,.1,.1)}
 }
 lanterns.push([edge,Y+1.7,0,6],[rail,Y+1.7,0,6])
}
// ---- Carved horns: a pair at each end of the ship, one on either side of the bridge, rising out of the hull.
{
 // Distance out from the deck's edge, height above the ground.
 const curve=new T.CatmullRomCurve3([[-1.1,-3.5],[-.5,-2.6],[-.12,-1.75],[.2,-.8],[.42,0],[.7,.8],[1.02,1.7],[.88,2.5],[.4,2.85],[-.05,2.62],[-.07,2.22],[.22,2.04]].map(([r,y])=>new T.Vector3(r,deck+y,0))),n=60,L=[],R=[]
 const width=t=>.38*(1-.7*t)+.04
 for(let i=0;i<=n;i++){const t=i/n,p=curve.getPoint(t),q=curve.getTangent(t),w=width(t);L.push([p.x-q.y*w,p.y+q.x*w]);R.push([p.x+q.y*w,p.y-q.x*w])}
 const s=new T.Shape();[...L,...R.reverse()].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath()
 const horn=new T.ExtrudeGeometry(s,{depth:.4,bevelSize:.03,bevelThickness:.04,bevelSegments:2}),Z=2.14
 for(const d of [-1,1])for(const q of [-1,1]){
  // Where the deck's edge reaches this distance from the centre line.
  let x=22.7+d*20;while(beam(x+d*.01)>Z)x+=d*.01
  const a=Math.atan2(-q*.3,d),co=Math.cos(a),si=Math.sin(a),at=(r,y,v)=>[x+r*co+v*si,y,q*Z-r*si+v*co]
  instance(horn,timberLight,...at(0,0,-.2),1,1,1,a)
  for(let i=20;i<=n;i+=2){const p=curve.getPoint(i/n);for(const v of [-.25,.25])instance(smooth,brass,...at(p.x,p.y,v),.045,.045,.03)}
  const e=curve.getPoint(1);for(const v of [-.24,.24])instance(smooth,brass,...at(e.x,e.y,v),.15,.15,.07)
 }
}
