// ---- The bridge on the ship's centre line, from the west roof up to its stern. The one at the bow was taken away when the block behind it grew to 15 ft storeys.
// The client had the ship lifted, to 10 ft (15 ft for a while), and chose steps for the way up: BRIDGE (carve.mjs) has their sizes, shared with the walking rules. The steps begin on the roof between the two elephants on their piers, with a rail on either side from there on, and end level on the deck.
{
 const {foot,low,rise,tread,steps,half:W,end}=BRIDGE,edge=-3.2,top=foot+(steps-1)*tread,joint=top+.03,rear=foot+.93,Y=low+steps*rise,rail=1.1+SHIP,Z=W+.12
 // joint: where the sloping rails meet the level ones on the ship.
 // Height of the line along the front edges of the steps.
 const nose=x=>Math.min(Y,low+rise*((x-foot)/tread+1)),slab=(x0,x1,y0,y1,w,m)=>box((x0+x1)/2,(y0+y1)/2,0,x1-x0,y1-y0,2*w,m)
 for(let i=0;i<steps;i++){
  const x=foot+i*tread,y=low+(i+1)*rise,x1=i<steps-1?x+tread:end
  // Over the roof each step stands on the floor; past its edge they are carried by the beams at the sides.
  slab(x,x1,x<edge-.01?low-.01:y-.3,y-.04,W,pinkS);slab(x-.025,x1,y-.04,y,W,i<steps-1?trim:courtP)
 }
 // A piece that follows the slope: d over the line of the steps, h high and t thick.
 const along=(x0,x1,d,h,t,z,m)=>box((x0+x1)/2,(nose(x0)+nose(x1))/2+d,z,Math.hypot(x1-x0,nose(x1)-nose(x0)),h,t,m,0,Math.atan2(nose(x1)-nose(x0),x1-x0))
 along(edge-.06,top+.12,-.46,.12,2*W,0,trim)
 for(const q of [-1,1]){
  const z=q*Z
  along(rear,joint,-.2,.62,.22,z,trim);along(rear,joint,-.2,.26,.27,z,velaP);along(rear,joint,.09,.12,.27,z,pinkS)
  slab2(joint,rail,Y-.51,Y+.11,z,.22,trim);slab2(joint,rail,Y+.03,Y+.15,z,.27,pinkS)
  for(const [d,h,t,m] of [[.46,.56,.075,jalaW],[.79,.1,.22,trim],[1.02,.05,.07,brass]]){along(rear,joint,d,h,t,z,m);slab2(joint,rail,Y+d-h/2,Y+d+h/2,z,t,m)}
  roofStop((rear+edge)/2,z,edge-rear,.22)
  for(const x of [1,2,3,4].map(i=>rear+(joint-rear)*i/4)){box(x,nose(x)+.46,z,.19,.98,.19,trim);instance(smooth,trim,x,nose(x)+1.02,z,.1,.1,.1)}
  // The lamp at the end on the ship. At the roof end stand the piers with the elephants (figurehead.js).
  box(rail,Y+.55,z,.3,1.1,.3,trim);box(rail,Y+1.12,z,.38,.07,.38,pinkS);instance(bowl,brass,rail,Y+1.28,z,.8,.8,.8);instance(smooth,flame,rail,Y+1.42,z,.026,.065,.026)
 }
 function slab2(x0,x1,y0,y1,z,t,m){box((x0+x1)/2,(y0+y1)/2,z,x1-x0,y1-y0,t,m)}
 lanterns.push([rail,Y+1.7,0,6])
}
