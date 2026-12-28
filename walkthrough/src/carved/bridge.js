// ---- The bridge on the ship's centre line, from its stern to the west roof. The one at the bow was taken away when the block behind it grew to 15 ft storeys.
{
 const d=1,edge=-3.2,rail=1.1+SHIP,end=1.9+SHIP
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
   // At the roof end a pier with an elephant takes the place of the lamp (figurehead.js).
   if(i===0)continue
   if(e){box(x,Y+1.12,Z,.38,.07,.38,pinkS);instance(bowl,brass,x,Y+1.28,Z,.8,.8,.8);instance(smooth,flame,x,Y+1.42,Z,.026,.065,.026)}else instance(smooth,trim,x,Y+.98,Z,.1,.1,.1)}
 }
 lanterns.push([rail,Y+1.7,0,6])
}
// The horns on either side of the bridge are in ship.js.
