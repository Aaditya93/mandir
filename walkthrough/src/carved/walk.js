// ---- Walking rules for the plan's floors. `gallery` names the level: false ground, true first floor, 2 second floor,
// 'top' the shrine terrace, bridge and ship's deck, 'high' the garden building's roof, 'stair' the ship's staircase.
const levelOf=()=>gallery===true?1:gallery===2||gallery==='top'?2:gallery==='high'?3:0
const toLevel=(l,east)=>{gallery=[false,true,east?2:'top','high'][l]}
// The ship's staircase is a level of its own, with the lower mandir and its rooms. It overlaps the deck at the upper steps, where the levels hand over. People come in from the forecourt over the staircase outside (APPROACH).
// inWell is the opening in the deck. Sizes are BOWSTAIR and HOLD in carve.mjs.
const BOWSTAIR=BOWSTAIR_DATA,HOLD=HOLD_DATA,APPROACH=APPROACH_DATA,DOORWAY={x:DOOR.x,half:DOOR.half,front:DOOR.front,back:DOOR.back}
// `aloft` tells whether a walker on the level 'stair' is past the first flight, beside the south room (locationLabel in carve.mjs).
let aloft=false
// `over` tells whether the walker is on the way back or past it: the upper landing and the last flight lie over the level stretch and the second flight. It changes on the landing where one turns round.
let over=false
// The floor in the ship's door, up to its sill, and the first steps outside it, where one passes from the level 'stair' to the ground.
const gang=(x,z)=>z>7.2&&(z<=DOOR.front?Math.abs(x-DOOR.x)<1.1:z<DOOR.front+.72&&Math.abs(x-DOOR.x)<APPROACH.half-.32),wellAt=(x,z)=>{const {cx,cz,r,a0,dir}=BOWSTAIR.well;return [dir*(Math.atan2(x-cx,z-cz)-a0)*r,Math.hypot(x-cx,z-cz)-r]},inWell=(x,z)=>{const {half,length,lap}=BOWSTAIR.well,[s,o]=wellAt(x,z);return s>-lap&&s<length&&Math.abs(o)<half}
// The last flight is curved along the ship's railing: wellAt turns a place into metres up along its middle line and metres to the side of it.
// The staircase outside belongs to the ground. atDoor is the ship's door, where that level and 'stair' hand over. outerStep gives the height of its steps, or null beside them.
const atDoor=(x,z)=>Math.abs(x-DOOR.x)<1.1&&z>7.2&&z<DOOR.front+.72
// The flight is curved: outerAt turns a place into metres along its middle line and metres to the side of it.
const outerAt=(x,z)=>{const {cx,z1,radius}=APPROACH,u=cx-x,v=z-z1;return [Math.atan2(v,u)*radius,Math.hypot(u,v)-radius]}
function outerStep(x,z){
 const {rise,count,tread,half,z1,top}=APPROACH
 if(atDoor(x,z)&&z<=z1)return top
 if(z<=z1)return null
 const [s,off]=outerAt(x,z);return s<(count-1)*tread&&Math.abs(off)<half?top-rise*(1+Math.floor(s/tread+1e-6)):null
}
// On the level 'stair' the last flight counts on its first steps only, up to `under`; on the level 'top' it counts over its whole length. The levels hand over on those steps.
const lastFlight=(x,z)=>{const {low,rise,first,second,back,third,well}=BOWSTAIR;return low+rise*(first+second+back+Math.min(third,Math.max(0,1+Math.floor(wellAt(x,z)[0]/well.run+1e-6))))}
// Heights of the stair as laid out for a deck at 8.16 m, scaled to the real one, over the rock.
const stairY=(x,z)=>{if(!aloft&&z>DOOR.front&&gang(x,z))return outerStep(x,z);const y=stairLevel(x,z);return y===null?null:y*deck/8.16+RISE}
// Inside an outline, and m metres or more from its walls.
const inside=(l,x,z,m=0)=>{let odd=false;for(let i=0;i<l.length;i++){const [a,b]=l[i],[c,d]=l[(i+1)%l.length];if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))odd=!odd;const t=Math.min(1,Math.max(0,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)));if(m&&Math.hypot(x-a-t*(c-a),z-b-t*(d-b))<m)return false}return odd}
const inHold=(x,z)=>{
 if(aloft)return false
 if(Math.abs(x-(11.3+SHIP))<.31&&Math.abs(z-HOLD.axis)<.725)return false
 const v=Math.abs(z)
 // The way in through the ship's door, the door of the mandir behind it, and the floor before the first step.
 if(Math.abs(x-DOOR.x)<1.1&&z>DOOR.back-.4&&z<7.3||Math.abs(x-ENTRY.x)<ENTRY.gate-.18&&z>HOLD.door-.4&&z<HOLD.door+.6||inside(HOLD.way,x,z,.1)&&z>HOLD.door+.48)return true
 // The open leaves of the mandir's gate.
 if(z>HOLD.door-1.25&&Math.abs(Math.abs(x-ENTRY.x)-ENTRY.gate-.05)<.24)return false
 if(x<7+SHIP||x>38.7+SHIP||v>6.4)return false
 // The altar and its steps, the pillars, the open leaves of the rooms' doors and the shrines on the side walls are drawn in lower.js.
 return inside(HOLD.hall,x,z,.24)&&!(x<HOLD.room[1][0]+1.95)&&!(Math.abs(v-HOLD.row)<.42&&HOLD.posts.some(p=>Math.abs(p-x)<.42))&&!(x>28.4+SHIP&&x<29.5+SHIP&&HOLD.gates.some(q=>q.some(g=>Math.abs(g-z)<.12)))&&!HOLD.niches.some(([X,Z,a])=>{const p=x-X,q=z-Z,c=Math.cos(a),s=Math.sin(a);return Math.abs(p*c-q*s)<HOLD.arm.end+.65-HOLD.arm.at&&p*s+q*c<HOLD.arm.deep+.65})
}
function stairLevel(x,z){
 const {foot,land0,land1,top1,side:[w0,w1],well,tread,first,second,back}=BOWSTAIR,step=n=>.68+.17*n,[z0,z1]=HOLD.mouth,[s,o]=wellAt(x,z),all=first+second+back
 if(over){
  if(inWell(x,z)&&s>=0&&s<=well.under)return lastFlight(x,z)*8.16/deck
  if(s>-.3&&s<0&&Math.abs(o)<well.half)return step(all)
 }
 // The landing where one turns round, the way back beside the second room, and the upper landing. Nothing lies under the part of it in that lane.
 if(x>=top1&&inside(HOLD.turning,x,z,.05))return step(first+second)
 if(x>=land1&&x<top1&&z>w0+.05&&z<w1-.05)return step(Math.min(all,first+second+1+Math.floor((top1-x)/tread+1e-6)))
 if(x<land1&&(over||z<w1+.05)&&inside(HOLD.upper,x,z,.04))return step(all)
 // The first flight along the hull, the level stretch, and the second flight.
 if(!over&&z>z0+.05&&z<z1-.05&&x>=foot-.25&&x<top1)return step(x<land0?Math.max(1,1+Math.floor((x-foot)/tread+1e-6)):x<land1?first:first+1+Math.floor((x-land1)/tread+1e-6))
 if(inHold(x,z)||gang(x,z))return .68
 return null
}
const onStair=(x,z)=>[-.18,.18].every(a=>[-.18,.18].every(b=>stairY(x+a,z+b)!==null))
// Roof, bridge and ship's deck are one walk.
// The bridge from the roof to the deck climbs in even steps (BRIDGE in bridge.js draws them from the same numbers).
const aboard=(x,z)=>x>.9+SHIP&&x<43.7+SHIP&&Math.abs(z)<=beam(x),onBridge=(x,z)=>Math.abs(z)<BRIDGE.half&&x>BRIDGE.foot&&x<BRIDGE.end
// Height of the bridge's steps, and of its level end on the ship (bridge.js).
const bridgeY=x=>BRIDGE.low+BRIDGE.rise*Math.min(BRIDGE.steps,1+Math.floor((x-BRIDGE.foot)/BRIDGE.tread+1e-6))
const STOREY=3.6,RISER=.15,GOING=.25
// Which staircase the walker is on, and whether the level counts from its upper end.
const climb={s:null,up:false}
// Where a point lies on a staircase of the plan: its lower flight, the landing or the upper flight, and the height above the lower floor.
function stairAt(x,z){
 for(const s of STAIRS){
  const l=s.ax?x:z,t=s.s*(s.ax?z:x);if(l<s.lo||l>s.hi||t>s.s*s.end)continue
  const a=t-s.s*s.a[2],d=t-s.s*s.d[2]
  if(l<=s.a[1]&&l>=s.a[0]&&a>=0&&a<11*GOING)return {s,part:'a',h:RISER*(1+Math.floor(a/GOING))}
  if(l<=s.d[1]&&l>=s.d[0]&&d>=0&&d<11*GOING)return {s,part:'d',h:STOREY-RISER*(1+Math.floor(d/GOING))}
  if((l>=s.d[0]&&l<=s.d[1]?d:a)>=11*GOING)return {s,part:'landing',h:STOREY/2}
 }
 return null
}
const stairFloor=(p,l)=>climb.s===p.s?(climb.up?l-1:l):p.part==='d'?l-1:l
// Obstacles are looked up by 2 m squares.
const chart3=list=>{const M=new Map();for(const r of list)for(let i=Math.floor((r[0]-.3)/2);i<=Math.floor((r[2]+.3)/2);i++)for(let j=Math.floor((r[1]-.3)/2);j<=Math.floor((r[3]+.3)/2);j++){const k=i*1000+j;if(!M.has(k))M.set(k,[]);M.get(k).push(r)}return (x,z,p,rails=true)=>(M.get(Math.floor(x/2)*1000+Math.floor(z/2))??[]).some(([a,b,c,d,low])=>(rails||!low)&&x>a-p&&x<c+p&&z>b-p&&z<d+p)}
let charts
const hits=[0,1,2].map(f=>(...k)=>(charts??=solids.map(chart3))[f](...k))
const houseOf=(f,x,z)=>f<2&&x<64&&inPlan('w',f,x,z)?'w':x>66&&inPlan('e',f,x,z)?'e':null
const slopeAt=(x,z)=>slopes.find(({r:[a,b,c,d]})=>x>=a&&x<=c&&z>=b&&z<=d)
// The site inside its boundary wall, and the street in front.
const inSite=(x,z,m=0)=>z<18-m&&z>backLine(x)+m&&x>-63.9+(z-18)*.15+m&&x<(z>-6.85?133.7+(z+6.85)*.1:133.7-(z+6.85)*.048)-m
const gateway=x=>Math.abs(x-ROAD_GATE)<2.2||Math.abs(x-63.77)<2.4||Math.abs(Math.abs(x-63.77)-5.25)<1
function groundAt(x,z){
 const o=outerStep(x,z);if(o!==null)return o
 const p=stairAt(x,z);if(p)return LEVELS[0]+(p.part==='d'&&climb.s!==p.s?-9:p.h)
 if(houseOf(0,x,z))return LEVELS[0]
 const s=slopeAt(x,z);if(s)return s.h(x,z)
 if(Math.abs(z)<=beam(x)&&x>.9+SHIP&&x<43.7+SHIP)return deckTop+.73*temple.height((34-x)/.59,9.144-z/.59)
 return x>85?courtHeight(x,z):0
}
function height(x,z){
 if(gallery==='stair')return stairY(x,z)??RISE
 if(!gallery)return groundAt(x,z)
 const l=levelOf()
 if(gallery==='top'){
  if(inWell(x,z))return lastFlight(x,z)+RISE
  if(onBridge(x,z))return bridgeY(x)
  if(aboard(x,z))return deckTop+.73*temple.height((34-x)/.59,9.144-z/.59)
 }
 const p=stairAt(x,z);if(p&&(p.s.b==='w')===(x<64))return LEVELS[0]+STOREY*stairFloor(p,l)+p.h
 return gallery==='top'?terrace.height(x,z):l===1&&x<64?stepRise(1,x,z)===null?floorAt('w',1,x,z):LEVELS[1]+stepRise(1,x,z):LEVELS[l]
}
// Permanent obstructions, independent of the starting position.
function blocked(x,z){
 if(gallery==='stair'||gallery==='top'||gallery==='high')return !free(x,z,x,z)
 if(gallery)return hits[levelOf()](x,z,0,false)
 const h=height(x,z)
 if(h>=deckTop){const u=(34-x)/.59,v=9.144-z/.59;return temple.solid.some(([a,b,c,d])=>u>a&&u<c&&v>b&&v<d)}
 return hits[0](x,z,0,false)||obstacles.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d)||(z>17.7&&z<18.3&&!gateway(x))
}
function free(x,z,fx=camera.position.x,fz=camera.position.z){
 if(gallery==='stair')return onStair(x,z)&&Math.abs(stairY(x,z)-(stairY(fx,fz)??stairY(x,z)))<=.21
 const h=height(x,z)
 if(Math.abs(h-height(fx,fz))>.21)return false
 if(gallery==='top'){
  if(inWell(x,z))return Math.abs(wellAt(x,z)[1])<BOWSTAIR.well.half-.18
  if(onBridge(x,z))return Math.abs(z)<BRIDGE.half-.2
  if(!aboard(x,z))return terrace.free(x,z,x,z)
 }
 if(gallery==='high')return onRoof('e',x,z)&&!roofSolids.e.some(([a,b,c,d])=>x>a-.2&&x<c+.2&&z>b-.2&&z<d+.2)
 if(gallery&&gallery!=='top'){const f=levelOf();return !!houseOf(f,x,z)&&!hits[f](x,z,.2)}
 if(gallery||h>=deckTop){
  const u=(34-x)/.59,v=9.144-z/.59
  return x<43.1+SHIP&&Math.abs(z)<=beam(x)-.36&&!temple.solid.some(([a,b,c,d])=>u>a-.32&&u<c+.32&&v>b-.32&&v<d+.32)
 }
 if(outerStep(x,z)!==null)return z<=DOOR.front||Math.abs(outerAt(x,z)[1])<APPROACH.half-.32
 if(hits[0](x,z,.2))return false
 if(houseOf(0,x,z)||slopeAt(x,z))return h>-1
 if(inBasin(x,z,.28))return false
 if(z>10.55&&z<15.6&&(x>-1.5&&x<GATE-4.4||x>GATE+4.4&&x<45.85))return false
 if(z>17.53&&z<18.5&&!gateway(x))return false
 const court=x>89.62&&x<118.23&&z>-26.92&&z<1.67
 if(court&&inPool(x,z,.42))return false
 return (court||inSite(x,z,.5)||z>17.4&&z<21.7&&x>-60&&x<134)&&!obstacles.some(([a,b,c,d])=>x>a-.22&&x<c+.22&&z>b-.22&&z<d+.22)
}
// Called after every step: moves the level on as the walker passes from one flight to the next.
function changeLevel(x,z){
 const p=gallery==='stair'||gallery==='top'&&aboard(x,z)?null:stairAt(x,z)
 if(!p){climb.s=null;return}
 if(climb.s!==p.s){climb.s=p.s;climb.up=p.part==='d'}
 else if(p.part==='a'&&climb.up){climb.up=false;toLevel(levelOf()-1,p.s.b==='e')}
 else if(p.part==='d'&&!climb.up){climb.up=true;toLevel(levelOf()+1,p.s.b==='e')}
}
// For the tests: which of these points can be walked to from here, without a change of storey.
if(location.search==='?debug')window.viewReach=(points,box=[-62,-60,136,22],G=.1)=>{
 const [x0,z0,x1,z1]=box,W=Math.round((x1-x0)/G)+1,H=Math.round((z1-z0)/G)+1,seen=new Uint8Array(W*H),i0=Math.round((camera.position.x-x0)/G),j0=Math.round((camera.position.z-z0)/G),list=[j0*W+i0];seen[list[0]]=1
 while(list.length){const k=list.pop(),i=k%W,j=(k-i)/W,x=x0+i*G,z=z0+j*G;for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=i+u,b=j+v,q=b*W+a;if(a<0||b<0||a>=W||b>=H||seen[q])continue;if(free(x0+a*G,z0+b*G,x,z)){seen[q]=1;list.push(q)}}}
 return points.filter(([x,z])=>{for(let a=-3;a<4;a++)for(let b=-3;b<4;b++)if(seen[(Math.round((z-z0)/G)+b)*W+Math.round((x-x0)/G)+a])return false;return true})
}
// For the tests: the finished model itself, so that tests/architecture/model.mjs can measure what is drawn. `rooms` are the groups that hold furniture.
if(location.search==='?debug')window.viewModel=()=>{ensureScene();for(const o of roomList)o.make?.();return {T,scene,renderer,rooms:roomList.map(o=>({id:o.id,b:o.b,f:o.f,rect:o.rect,plain:!!o.plain,repeat:o.repeat,name:o.name,stand:o.stand,group:o.group}))}}
