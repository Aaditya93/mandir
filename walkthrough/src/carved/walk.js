// ---- Walking rules for the plan's floors. `gallery` names the level: false ground, true first floor, 2 second floor,
// 'top' the shrine terrace, bridge and ship's deck, 'high' the garden building's roof, 'stair' the ship's staircase.
const levelOf=()=>gallery===true?1:gallery===2||gallery==='top'?2:gallery==='high'?3:0
const toLevel=(l,east)=>{gallery=[false,true,east?2:'top','high'][l]}
// inWell is the deck opening: 23.78 is WELL.o1 of carve.mjs, mirrored about the door.
// The ship's staircase is a level of its own. It overlaps the forecourt at the walkway and the deck at the upper steps, where the levels hand over.
const gang=(x,z)=>Math.abs(x-DOOR.x)<(z>8.3?1.35:1.1)&&z>7.2&&z<10.45,astern=x=>DOOR.x*2-x,inWell=(x,z)=>astern(x)>19.3&&astern(x)<23.78&&z>edge(x)-1.675&&z<edge(x)-.06
const EDGE_LINE=EDGE_DATA
function edge(x){let i=0;while(i<EDGE_LINE.length-2&&EDGE_LINE[i+1][0]<x)i++;const [a,b]=[EDGE_LINE[i],EDGE_LINE[i+1]];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}
// Heights of the stair as laid out for a deck at 8.16 m, scaled to the real one.
const stairY=(x,z)=>{const y=stairLevel(x,z);return y===null?null:y*deck/8.16}
// The lower mandir opens off the stair hall. Its outline and pillars are HOLD in carve.mjs; the steps before the idols and the open doors are in lower.js.
const HOLD=HOLD_DATA
const inRoom=(x,z)=>{let odd=false;const l=HOLD.room;for(let i=0;i<l.length;i++){const [a,b]=l[i],[c,d]=l[(i+1)%l.length];if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))odd=!odd;const t=Math.min(1,Math.max(0,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)));if(Math.hypot(x-a-t*(c-a),z-b-t*(d-b))<.24)return false}return odd}
const inHold=(x,z)=>{
 const u=Math.abs(x-DOOR.x),v=z-HOLD.axis;if(z>1.6&&z<2.6&&u<1.03)return true
 if(x<7||x>37||Math.abs(z)>6.4||x<18.7&&z>1.75)return false
 return inRoom(x,z)&&!(x<HOLD.room[0][0]+2.05&&Math.abs(v)<3.4)&&!(Math.abs(Math.abs(v)-HOLD.row)<.42&&HOLD.posts.some(p=>Math.abs(p-x)<.42))&&!(z>.85&&u<1.2&&u>1.03)&&!HOLD.niches.some(([X,Z,a])=>{const p=x-X,q=z-Z,c=Math.cos(a),s=Math.sin(a);return Math.abs(p*c-q*s)<.86&&p*s+q*c<1.4})
}
function stairLevel(x,z){
 if(inHold(x,z))return .68
 if(gang(x,z))return .17*Math.min(4,1+Math.floor((10.45-z)/.3))
 if(Math.abs(x-DOOR.x)<1.1&&z>4.4&&z<7.3)return .68
 const out=edge(x)-.06
 x=astern(x)
 if(z>2.5&&z<4.82){if(x>14.4&&x<19.3)return .68;if(x>=19.3&&x<25.18)return .68+.17*(1+Math.floor((x-19.3)/.28));if(x>=25.18&&x<26.65)return 4.42}
 if(z>=4.82&&z<out&&x>=25.18&&x<26.65)return 4.42
 if(z>out-1.615&&z<out&&x>19.3&&x<25.18)return 4.42+.17*(1+Math.floor((25.18-x)/.28))
 return null
}
const onStair=(x,z)=>[-.18,.18].every(a=>[-.18,.18].every(b=>stairY(x+a,z+b)!==null))
// Roof, bridge and ship's deck are one walk.
const aboard=(x,z)=>x>.9&&x<43.7&&Math.abs(z)<=beam(x),onBridge=(x,z)=>Math.abs(z)<1.5&&x>-3.7&&x<1.9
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
const gateway=x=>Math.abs(x-GATE)<2.4||Math.abs(x-63.77)<2.4||Math.abs(Math.abs(x-63.77)-4.875)<1
function groundAt(x,z){
 if(gang(x,z))return stairY(x,z)
 const p=stairAt(x,z);if(p)return LEVELS[0]+(p.part==='d'&&climb.s!==p.s?-9:p.h)
 if(houseOf(0,x,z))return LEVELS[0]
 const s=slopeAt(x,z);if(s)return s.h(x,z)
 if(Math.abs(z)<=beam(x)&&x>.9&&x<43.7)return deck+.73*temple.height((34-x)/.59,9.144-z/.59)
 return x>85?courtHeight(x,z):0
}
function height(x,z){
 if(gallery==='stair')return stairY(x,z)??0
 if(!gallery)return groundAt(x,z)
 const l=levelOf()
 if(gallery==='top'){
  if(inWell(x,z))return stairY(x,z)
  if(onBridge(x,z))return deck+.05
  if(aboard(x,z))return deck+.73*temple.height((34-x)/.59,9.144-z/.59)
 }
 const p=stairAt(x,z);if(p&&(p.s.b==='w')===(x<64))return LEVELS[0]+STOREY*stairFloor(p,l)+p.h
 return gallery==='top'?terrace.height(x,z):l===1&&x<64?stepRise(1,x,z)===null?floorAt('w',1,x,z):LEVELS[1]+stepRise(1,x,z):LEVELS[l]
}
// Permanent obstructions, independent of the starting position.
function blocked(x,z){
 if(gallery==='stair'||gallery==='top'||gallery==='high')return !free(x,z,x,z)
 if(gallery)return hits[levelOf()](x,z,0,false)
 const h=height(x,z)
 if(h>=deck){const u=(34-x)/.59,v=9.144-z/.59;return temple.solid.some(([a,b,c,d])=>u>a&&u<c&&v>b&&v<d)}
 return hits[0](x,z,0,false)||obstacles.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d)||(z>17.7&&z<18.3&&!gateway(x))
}
function free(x,z,fx=camera.position.x,fz=camera.position.z){
 if(gallery==='stair')return onStair(x,z)&&Math.abs(stairY(x,z)-(stairY(fx,fz)??stairY(x,z)))<=.21
 const h=height(x,z)
 if(Math.abs(h-height(fx,fz))>.21)return false
 if(gallery==='top'){
  if(inWell(x,z))return z>edge(x)-1.515&&z<edge(x)-.22
  if(Math.abs(z)<1.12&&x>-3.75&&x<1.95)return true
  if(!aboard(x,z))return terrace.free(x,z,x,z)
 }
 if(gallery==='high')return onRoof('e',x,z)&&!roofSolids.e.some(([a,b,c,d])=>x>a-.2&&x<c+.2&&z>b-.2&&z<d+.2)
 if(gallery&&gallery!=='top'){const f=levelOf();return !!houseOf(f,x,z)&&!hits[f](x,z,.2)}
 if(gallery||h>=deck){
  const u=(34-x)/.59,v=9.144-z/.59
  return x<43.1&&Math.abs(z)<=beam(x)-.36&&!temple.solid.some(([a,b,c,d])=>u>a-.32&&u<c+.32&&v>b-.32&&v<d+.32)
 }
 if(gang(x,z))return Math.abs(x-DOOR.x)<1.17
 if(hits[0](x,z,.2))return false
 if(houseOf(0,x,z)||slopeAt(x,z))return h>-1
 if(onMountain(x,z,.28))return false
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
if(location.search==='?debug')window.viewModel=()=>{ensureScene();return {T,scene,renderer,rooms:roomList.map(o=>({id:o.id,b:o.b,f:o.f,rect:o.rect,plain:!!o.plain,name:o.name,stand:o.stand,group:o.group}))}}
