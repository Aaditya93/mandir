// Design upgrade for the Paras Vatika temple. The buildings follow the architect's floor plans (building.js, plan.json). The deck is level with the roof terrace.
// Each edit names the original line it refines, so a changed source fails loudly.
import fs from 'node:fs'
const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8')
const swap=(s,a,b)=>{if(!s.includes(a))throw Error('Source changed: '+a.slice(0,80));return s.replace(a,()=>b)}
const cut=(s,a,b,c)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)throw Error('Source changed: '+a.slice(0,80));return s.slice(0,i)+c+s.slice(j)}
const surat=read('../surat/temple.js'),part=(a,b)=>{const i=surat.indexOf(a),j=surat.indexOf(b,i);if(i<0||j<0)throw Error(a);return surat.slice(i,j)}
const shapes=part('function orient(','function wrap(')+part('function rect(','// Classical')+part('function ribbed(','const amalaka')+part('const ratha=','const spireLow')
export function carveTemple(s){
 // Only roof parts are skipped indoors. The dome interiors stay visible.
 s=swap(s,"key=o.elements[13]>6.52?'crown'","key=top&&o.elements[13]>6.52?'crown'")
 // The gold rings belonged to the old round shafts.
 const rings=s.indexOf('for(let x of X)for(let z of Z){\n if(x===21||x>29');if(rings>0)s=cut(s,'for(let x of X)for(let z of Z){\n if(x===21||x>29','for(const {geo,m,top,items}','')
 s=swap(s,'function add(geo,',`
const pinkS=surface(0xd19a7a),reliefs=[]
const relief=(name,color,o)=>{const m=surface(color);reliefs.push([m,name,o]);return m}
const gajaP=relief('gaja',0xcf987a,{aspect:4,tile:1.2}),naraP=relief('nara',0xcf987a,{aspect:4,tile:1.1}),velaP=relief('vela',0xcb9272,{aspect:4,tile:.9}),janghaP=relief('jangha',0xd49e80,{aspect:1.3333,tile:2})
const velaW=relief('vela',0xf3ece0,{aspect:4,tile:.9,turns:1}),jalaW=relief('jala',0xf3ece0,{aspect:1,tile:1.15,world:1}),padmaP=relief('padma',0xcf987a,{aspect:1,tile:1}),terraceP=relief(undefined,0xd9ccb8,{joint:'court'}),drumP=relief('vela',0xcb9272,{aspect:4,tile:1,turns:20}),naraR=relief('nara',0xd9ab8c,{aspect:4,tile:1,turns:17}),murti=surface(0xf6f3ec),bandR=relief('vela',0xe6cdb4,{aspect:4,tile:1,turns:2})
${shapes}
const amalaka=ribbed(24,96,10)
let drawn=false
function lofted(plan,rows,m,x=0,top=true,crown=false){
 if(!drawn)return
 const o=new T.Mesh(loft(plan,rows),m);o.position.set(x,0,C);o.castShadow=o.receiveShadow=true;o.userData.crown=crown;(top?roof:shrine).add(o)
}
function octagon(x,y,z,profile,m,r=1){
 const k='8'+JSON.stringify(profile)
 if(!cache.has(k)){let g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),8);const {type,parameters}=g;g=g.toNonIndexed();g.computeVertexNormals();g.type=type;g.parameters=parameters;cache.set(k,g)}
 add(cache.get(k),m,x,y,z,r,1,r)
}
function add(geo,`)
 s=swap(s," const key=geo.uuid+m.uuid+top\n"," if(!drawn)return\n const key=geo.uuid+m.uuid+top\n")
 // Pillars: same position, height and obstacle. Carved base, faceted shaft, ghata-pallava capital, brackets.
 s=cut(s," for(const [y,w,h,m] of [[1.01,.95,.22,rose]","}\nconst X=[5,9,13",` for(const [y,w,h,m] of [[1.01,.95,.22,pinkS],[1.17,.86,.1,cream],[1.51,.72,.58,velaP],[1.85,.82,.1,cream],[4.36,.78,.1,cream],[4.48,.92,.14,pinkS],[4.61,1.02,.12,cream],[4.86,.62,.38,velaW],[5.1,.9,.1,cream],[5.22,1.28,.18,pinkS]])block(x,y,z,w,h,w,m)
 octagon(x,1.9,z,[[.40,0],[.40,.28],[.43,.33],[.43,.42],[.35,.5],[.35,1.02],[.41,1.07],[.41,1.16],[.335,1.22],[.31,1.84]],cream)
 turned(x,2.43,z,[[.372,0],[.372,.46]],bandR,24);for(const y of [2.4,2.89])turned(x,y,z,[[.37,0],[.40,.02],[.37,.045]],pinkS,24)
 turned(x,3.7,z,[[.31,0],[.38,.03],[.38,.08],[.28,.12],[.35,.2],[.395,.3],[.36,.41],[.25,.49],[.28,.53],[.38,.6]],velaW,24)
 for(let i=0;i<8;i++){const a=i*pi/4+pi/8;orb(x+.37*Math.cos(a),4.17,z-.37*Math.sin(a),.04,.15,.1,i%2?cream:pinkS,false,a,-.32)}
 for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){block(x+u*.55,4.93,z+v*.55,u?.5:.34,.24,v?.5:.34,cream);block(x+u*.8,5.04,z+v*.8,u?.32:.3,.12,v?.32:.3,pinkS);orb(x+u*.76,4.83,z+v*.76,.1,.1,.1,cream)}
 // Bracket figures face the garden on the outer rows and the dome on the inner ones.
 const inner=Math.abs(z)===2.7,v=Math.sign(z)*(inner?-1:1)
 if(Math.abs(z)===6||inner){block(x,4.12,z+v*.52,.41,1,.16,janghaP);block(x,3.59,z+v*.5,.48,.07,.26,cream);block(x,4.65,z+v*.54,.48,.07,.28,cream)}
`)
 s=pillarPlan(s)
 // Plinth steps: a pale tread over a warmer riser, so each step reads in full sun.
 s=swap(s,'block(u,h/2,0,.35,h,6.2,cream)','block(u,h/2,0,.35,h,6.2,pinkS);block(u-.02,h-.02,0,.41,.045,6.3,cream)')
 s=swap(s,'block(21,h/2,s*(C-u),6.2,h,.35,cream)','{block(21,h/2,s*(C-u),6.2,h,.35,pinkS);block(21,h-.02,s*(C-u+.02),6.3,.045,.41,cream)}')
 // Plinth and cornice become carved bands of the same overall size.
 s=swap(s,'[.45,.38,.12,clay],[.69,.1,.06,dark]','[.47,.46,.1,gajaP],[.72,.05,.04,cream]')
 // The roof is a frame with two openings, so the domes can be seen from below.
 s=swap(s,'for(const [y,w,h,d,m] of [[5.62,40.6,.23,13,rose],[5.82,41,.17,13.45,cream],[6,41.8,.22,13.94,clay],[6.16,41.84,.1,13.98,cream],[6.31,40.7,.21,13.1,rose],[6.49,40.88,.15,13.27,cream]])block(24.5,y,0,w,h,d,m,true)',`for(const [y,w,h,d,m] of [[5.69,40.6,.38,13,naraP],[5.92,41,.09,13.45,cream],[6.03,41.8,.14,13.94,pinkS],[6.14,41.84,.08,13.98,cream],[6.32,40.7,.28,13.1,velaP],[6.51,40.88,.11,13.27,cream]]){
  for(const s of [-1,1])block(24.5,y,s*(d/2+4.6)/2,w,h,d/2-4.6,m,true)
  if(y>5.7&&y<6.4){for(const s of [-1,1])block(24.5+s*(w/2-.4),y,0,.8,h,9.2,m,true);continue}
  const fill=m===naraP?clay:m
  for(const [a,b] of [[24.5-w/2,6.2],[11.8,16.4],[25.6,24.5+w/2]])block((a+b)/2,y,0,b-a,h,9.2,a<5?m:fill,true)
  for(const s of [-1,1])block(9,y,s*3.7,5.6,h,1.8,fill,true)
 }`)
 // Chhajja: a deep sloping eave shades the colonnade.
 s=swap(s,'function finial(x,z,y,s){',`{
 const plan=rect(-20.2,20.2,-6.45,6.45),p=1.45
 lofted(plan,[[0,5.42],[p,5.06],[p+.04,5.12],[p,5.18],[p*.55,5.42],[.1,5.56]],pinkS,24.5)
 for(const [L,W,a] of [[40.4,6.45,0],[12.9,20.2,1]])for(const q of [-1,1]){const n=Math.round(L/.68);for(let i=0;i<=n;i++){const u=-L/2+L*i/n,v=q*(W+p*.97);orb(24.5+(a?v:u),5.05,a?u:v,.075,.1,.075,cream,true)}}
}
function finial(x,z,y,s){`)
 // Domes keep their form and gain a carved drum and a ribbed amalaka under the kalasha.
 s=swap(s,' finial(x,z,y+r*.93,r*.37)\n',` add(amalaka,cream,x,y+r*.96,z,r*.3,r*.12,r*.3,0,0,true);turned(x,y+r*1.03,z,[[r*.19,0],[r*.21,r*.02],[r*.13,r*.05],[0,r*.06]],pinkS,24,true);finial(x,z,y+r*1.07,r*.3)
 if(r>1)turned(x,y-.02,z,[[r*1.035,0],[r*1.035,.42],[r*.98,.5]],drumP,64,true)
`)
 // The two large domes are shells, open to the hall. The small one keeps its flat rosette.
 s=swap(s,'[[0,0],[R*.95,0],[R,.12*h],[R,.45*h],[R*.94,.83*h],[R*.94,h],[0,h]]','[[r>3?R*.7:0,0],[R*.95,0],[R,.12*h],[R,.45*h],[R*.94,.83*h],[R*.94,h],[r>3?R*.7:0,h]]')
 s=swap(s,' medallion(x,5.493,r*.77,true)\n',' if(r>3)continue\n medallion(x,5.493,r*.77,true)\n')
 s=swap(s,'for(const [x,r] of [[21,6],[9,3.54],[29,2.04]]){\n for(const [radius','for(const [x,r] of [[29,2.04]]){\n for(const [radius')
 // Shikhara: one curved ratha spire with half-spires climbing its faces, inside the old tower's outline.
 s=cut(s,'// Curved ribbed tower','block(37,22.87,0',`
const tall=spire(24,true),small=spire(9,false)
function peak(g,x,y,z,w,h){
 add(g,jalaW,x,y,z,w,h,w,0,0,true);const r=w*.185
 turned(x,y+h-.03*r,z,[[.62*r,0],[.62*r,.2*r],[.72*r,.26*r]],pinkS,16,true)
 add(amalaka,cream,x,y+h+.5*r,z,r,r*.36,r,0,0,true);turned(x,y+h+.74*r,z,[[.66*r,0],[.72*r,.07*r],[.5*r,.16*r],[0,.2*r]],pinkS,16,true);finial(x,z,y+h+.9*r,r*.72)
}
{const x=37,y=7.05
 for(const [yy,w,h,m] of [[6.72,10.5,.34,velaP],[6.97,10.8,.16,cream]])block(x,yy,0,w,h,w,m,true)
 peak(tall,x,y,0,7,13)
 for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
  peak(small,x+u*2.15,y,v*2.15,4.2,8.8);peak(small,x+u*3.4,y,v*3.4,2.9,5.4);peak(small,x+u*4.2,y,v*4.2,1.9,2.8)
  for(const q of [-1,1]){peak(small,x+u*3.35+v*q*2,y,v*3.35+u*q*2,1.8,4.4);peak(small,x+u*2.65+v*q*1.7,y+4.1,v*2.65+u*q*1.7,1.4,2.9);peak(small,x+u*4.15+v*q*1.35,y,v*4.15+u*q*1.35,1.15,2.1)}
 }
 for(const u of [-1,1])for(const v of [-1,1]){peak(small,x+u*3.45,y,v*3.45,2.05,3.5);peak(small,x+u*2.95,y+2.5,v*2.95,1.8,3.2);peak(small,x+u*2.45,y+5.1,v*2.45,1.5,2.9)}
 // Sukanasa: the stepped gable that faces the hall.
 for(let i=0;i<3;i++){block(x-4.35+.35*i,y+3+i*.9,0,.5,.9,2.6-.75*i,janghaP,true);block(x-4.35+.35*i,y+3.48+i*.9,0,.62,.1,2.8-.75*i,cream,true)}
}
`)
 s=swap(s,'block(x,4.61,z,.024,1.77,.024,gold,true)','const drop=x===21?8.75:x===9?7:5.5;block(x,(3.7+drop)/2,z,.024,drop-3.7,.024,gold)')
 s=cut(s,'for(let i=0;i<5;i++)block(38.6,1.02','for(let x of [9,21,31,38.5])',read('./idol.js')+read('./temple-extra.js'))
 // Hanging lamps: a rimmed brass bowl with a drop finial and a flame that glows.
 s=swap(s,'[[0,0],[.09,.08],[.27,.19],[.3,.26],[.05,.21],[.05,.38]],gold,18','[[0,-.16],[.028,-.13],[.045,-.085],[.018,-.045],[.05,-.02],[.075,0],[.15,.03],[.235,.09],[.275,.17],[.305,.185],[.305,.215],[.265,.21],[.2,.12],[.05,.09]],gold,24')
 s=swap(s,'orb(x,3.78,z,.081,.19,.081,glow,true)','orb(x,3.66,z,.05,.15,.05,glow,true);for(let i=0;i<6;i++)orb(x+.29*Math.cos(i*pi/3),3.55,z+.29*Math.sin(i*pi/3),.028,.045,.028,gold,true)')
 s=s.replace(/(glow=new T\.MeshBasicMaterial\(\{color:0x\w+\}\))/,'$1;glow.color.multiplyScalar(4.5)')
 // Sanctum: figure niches in place of plain panels.
 s=cut(s,' for(let i=0;i<7;i++){\n block(34+i,3,','pillar(32.96',` block(37,3.02,s*3.76,7.1,2.8,.14,janghaP);block(37,1.62,s*3.8,7.3,.1,.3,cream);block(37,4.45,s*3.8,7.3,.1,.3,cream)
 `)
 s=swap(s,'wall(40.5,0,.4,7.4)\n','wall(40.5,0,.4,7.4)\nblock(40.76,3.02,0,.14,2.8,7.1,janghaP);block(40.8,1.62,0,.3,.1,7.3,cream);block(40.8,4.45,0,.3,.1,7.3,cream)\n')
 return s
}
// Fewer, heavier pillars: outer rows carry the long beams, eight pillars ring the main dome, and the nave is clear.
function pillarPlan(s){
 s=cut(s,'const X=[5,9,13,','// Cusped stone openings',`const outer=[5,11,17.5,24.5,31,37.5,44],ringP=[[14.5,-2.7],[27.5,-2.7],[14.5,2.7],[27.5,2.7]]
for(const x of outer)for(const s of [-1,1])pillar(x,s*6)
for(const x of [5,44])for(const s of [-1,1])pillar(x,s*2)
for(const [x,z] of ringP)pillar(x,z)
`)
 s=cut(s,'for(const z of Z)for(let x=7;','for(const [y,w,h,d,m] of',`function between(x0,z0,x1,z1){
 const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),a=Math.atan2(-dz,dx),x=(x0+x1)/2,z=(z0+z1)/2
 add(arch,cream,x-.145*Math.sin(a),0,z-.145*Math.cos(a),L/4,1,1,a,0,true)
 add(cube,pinkS,x,5.43,z,L,.18,.6,a,0,true);add(cube,cream,x,5.32,z,L,.07,.68,a,0,true)
 const n=Math.round(L*2.6);for(let i=0;i<=n;i++){const t=(i/n-.5)*pi*.92,u=1.84*Math.sin(t)*L/4;add(ball,cream,x+u*Math.cos(a),3.84+1.39*Math.cos(t),z-u*Math.sin(a),.085,.1,.17,a,0,true)}
}
for(const s of [-1,1])for(let i=1;i<outer.length;i++)between(outer[i-1],s*6,outer[i],s*6)
for(const x of [5,44])for(const z of [-4,0,4])between(x,z-2,x,z+2)
for(const x of [14.5,27.5])between(x,-2.7,x,2.7)
for(const s of [-1,1]){between(14.5,s*2.7,17.5,s*6);between(24.5,s*6,27.5,s*2.7)}
`)
 return s
}
export const returned=',pinkS,velaP,velaW,jalaW,janghaP,gajaP,padmaP,terraceP,reliefs,murti,statue,spireS:small,spireG:tall,loftG:loft,rectG:rect,amalakaG:amalaka,figureS:figure.small'
// Entrance gate: same opening, height and nameplate, now pink stone with carved panels.
// Top of the ship's deck: level with the tiled roof terrace of the two-storey building, 7.65 m on the plan. The original is 3.4.
// The ship's stair was laid out for a deck at 8.16; K scales its heights.
export const DECK=7.65
// Centre of the main entrance along the road wall. Wall, forecourt, garden beds and walking rules follow it. The original is 30.
// The gate, portholes, beds, floor medallions and street trees share this centre line. The ship's door (DOOR) is on it too: the client asked for the two gates to be in line.
const K=DECK/8.16
// How far the ship stands from where it was first drawn, along its length: 4 ft towards its stern, at the client's request, for more open space in front of the bow. Hull, deck, stair, both mandirs, the door and the main gate move with it;
// the lake, the bridge's roof end and the buildings stay. Numbers written as `x+SHIP` are places on the ship as first drawn.
export const SHIP=-1.22
const aft=x=>+(x+SHIP).toFixed(4)
export const GATE=aft(20.9)
// Door in the hull: its middle and half its width. It opens into the middle of the lower mandir, between two pillars, straight behind the main gate.
// `head` is the height of the ceiling in the passage behind it and `front` the face of its stone frame. Heights are those of a deck at 8.16 (see `course`).
export const DOOR={x:GATE,half:1.2,head:3.95,front:8.74}
// The stair in the bow, in metres above the ground. The client asked for its opening in the deck in the middle of the ship and as far forward as it goes, so its last flight runs on the ship's centre line.
// The client then closed it off from the lower mandir, asked for a passage of its own from the ship's door, and had it pushed back so that the two rooms grow. The passage ends at the foot of the stair in the bow (x = foot to pad):
// `first` risers go up the middle towards the stern to a half landing (m0 to m1), `second` risers back beside the middle on the north side to a landing of `land` in the bow, and `third` risers over the first ones onto the deck, facing the temple.
// Further on, the upper landing would come through the hull, which is why its outer corner is cut off by `cut`; with a higher landing there is no headroom under the deck.
// half is from the middle to the walls of the middle flights, side and far the two sides of the flight on the north, under the place from which the last flight counts on the level 'stair' (walk.js),
// open the east end of the opening in the deck, top the ceiling, pass the ceiling of the passage and the rooms.
export const BOWSTAIR=(()=>{
 const low=.68*K,tread=.28,first=10,second=18,third=16,turn=aft(40.7),land=1.72,m1=turn-(second-1)*tread,to=v=>+v.toFixed(3)
 return {low,rise:(DECK-low)/(first+second+third),tread,first,second,third,foot:to(m1+(first-1)*tread),pad:aft(39.7),m0:aft(34.38),m1:to(m1),turn,end:to(turn+land),out:to(turn-(third-1)*tread),under:aft(39.8),half:.88,side:1.04,far:2.78,cut:.94,land,open:aft(40.74),top:7.3,pass:3.94}
})()
// The lower mandir inside the hull (lower.js): the hall with the idols at the stern end, two equal rooms at the bow end, each with its own door from the hall, and the stair behind them, which only the passage reaches.
// Outlines are lists of x and z that run clockwise on the map. `room` is the hall, from the corner of the south side wall past the idols and up the far side to the wall of the rooms, then back along the wall of its door. That wall stands
// further in than the west part of the south side (from x = step on), because the passage to the stair runs behind it along the hull. `cells` are the rooms, north and south, and `gate` the distance of their doors from the middle line.
// `inner` and `outer` are the two walls of the passage, from the ship's door to the foot of the stair. `door` is the wall in which the mandir's own door stands, `mouth` where the passage starts behind the ship's door.
// `hall` is the outline of hall and rooms for walking, `way` that of the entrance, the passage and the foot of the stair.
// Then the line the idols and domes stand on, how far the two rows of pillars are from it, their places along the ship, and the height the hull is hollowed to.
// The outline stays 19 cm or more inside the hull at floor level, which narrows towards the bow (beam).
export const HOLD=(()=>{
 const wall=6.4,door=5.1,step=19.3,end=28.2,gate=[3.2,4.6],D0=DOOR.x-SHIP-DOOR.half-.15,D1=DOOR.x-SHIP+DOOR.half+.15,mouth=[5.42,6.86],{half}=BOWSTAIR,pad=BOWSTAIR.pad-SHIP,S=half+.05,part=-.83
 const room=[[14.4,wall],[8,4.85],[8,-4.85],[14.4,-wall],[end,-wall],[end,door],[step,door],[step,wall]]
 const cells=[[[28.4,part-.1],[28.4,-wall],[29.4,-wall],[33,-5.55],[35.4,-4.6],[37.6,-3.38],[37.6,-3],[34.2,-3],[34.2,part-.1]],[[28.4,5.01],[28.4,part+.1],[34.2,part+.1],[34.2,1.13],[37.45,1.13],[37.45,1.37],[36.73,1.99],[35.2,2.87],[33.37,3.66],[30.95,4.42]]]
 const inner=[[D1,mouth[0]],[27.75,5.36],[31,4.62],[33.45,3.85],[35.3,3.06],[36.85,2.16],[37.6,1.52],[38.15,S]],outer=[[D1,mouth[1]],[27.9,6.8],[31.4,6],[34,5.18],[36,4.32],[37.7,3.32],[38.6,2.55],[39.35,1.65],[pad,S]]
 // Hall and rooms in one line: into each room through its door and out again.
 const [a,b]=gate,[n,m]=cells,rooms=[...room.slice(0,5),[end,-b],[28.4,-b],...n.slice(1),n[0],[28.4,-a],[end,-a],[end,a],[28.4,a],...m.slice(1),m[0],[28.4,b],[end,b],...room.slice(5)]
 const way=[[D0,door],[D1,door],...inner,[inner.at(-1)[0],-S],[pad,-S],...outer.slice().reverse(),[D1,7.3],[D0,7.3]],turn=Math.atan2(1.55,6.4),c=Math.cos(turn),s=Math.sin(turn)
 // One shrine stands flat against each side wall, u metres along it from the back wall. The middle of the back of each, and the way it faces.
 const niches=[4.95].flatMap(u=>[[8+u*c,-4.85-u*s,turn],[8+u*c,4.85+u*s,Math.PI-turn]])
 // All of it is drawn at the ship's first place and moved with it here.
 const line=l=>l.map(([x,...k])=>[aft(x),...k])
 return {room:line(room),cells:cells.map(line),gate,inner:line(inner),outer:line(outer),mouth,door,step:aft(step),hall:line(rooms),way:line(way),wall,end:aft(end),axis:0,row:2.35,posts:[13.85,18.55,23.25,27.95].map(aft),top:6.9,niches:line(niches)}
})()
export function carveCampus(s){
 const part=f=>read('./'+f)
 // Hull: finer strakes with real flare, so the ship is narrow at the water and full at the deck.
 // The boat's front half is .8 m shorter than the first one, at the client's request: it leaves about 2 m open between the bow and the block behind it. hullX(c) runs from stern (c = 1) to bow (c = -1).
 s=swap(s,'function beam(x){return 8.48*Math.sqrt(Math.max(0,1-((x-22.7)/21.8)**4))','const MIDSHIP=22.7+SHIP,BOW=21,STERN=21.8,ofHull=x=>(x-MIDSHIP)/(x>MIDSHIP?BOW:STERN),hullX=(c,d=0)=>MIDSHIP-c*((c<0?BOW:STERN)-d)\nfunction beam(x){return 8.48*Math.sqrt(Math.max(0,1-ofHull(x)**4))')
 s=swap(s,'const x=22.7-s*21.8*Math.cos(i*pi/90)','const x=hullX(s*Math.cos(i*pi/90))')
 s=cut(s,'function course(y,h,k,m){','const timber=',`const HOLD=${JSON.stringify(HOLD)},BOWSTAIR=${JSON.stringify(BOWSTAIR)}
// Painted stone of the gates: maroon as on the doors (it was peacock green until the client had that green taken out everywhere), and the indigo of the temple's ceilings.
const bandM=surface(0x7a2320),indigoM=surface(0x27336f),maroonM=surface(0x7a2320)
const strakeAt=[0];for(let i=0;i<90;i++)strakeAt.push(strakeAt[i]+Math.hypot(perimeter[i+1][0]-perimeter[i][0],perimeter[i+1][1]-perimeter[i][1]))
// The hull is built up from solid layers. Each one leaves out what the hall, its door and the deck opening need.
function course(y,h,k,m){
 let line=perimeter.map(([x,z])=>[MIDSHIP+(x-MIDSHIP)*k,z*k]),hole
 const mid=y+h/2,{low,rise,foot,pad,tread,first,second,m0,m1,turn,end:E,out,half,far,cut,open,top,pass}=BOWSTAIR,S=half+.05,N=far+.05,D0=DOOR.x-DOOR.half-.15,D1=DOOR.x+DOOR.half+.15,holes=[]
 // Each layer is hollow as far as the steps in it, and over a landing to the end of it. bow() is the hollow of the stair from the south wall at its foot round to the north and back: with the passage behind it below, on its own above.
 const t=y+h,mid0=low+first*rise,mid1=mid0+second*rise
 const bow=()=>{
  if(t<=mid0-.06){const x=Math.max(m1,foot-((t-low)/rise+1)*tread);return [[x,S],[x,-S],[pad,-S]]}
  const x=m1+((t-mid0)/rise+1)*tread;return [[m0-.04,S],[m0-.04,-N],[x,-N],[x,-S],...(Math.abs(x-pad)<.001?[]:[[pad,-S]])]
 }
 const well=()=>t>mid1-.06?[[m0-.04,S],[m0-.04,-N],[E+.05-cut,-N],[E+.05,-N+cut],[E+.05,S]]:[...bow(),[pad,S]]
 const {cells,inner,outer}=HOLD,stairs=[...inner,...bow(),...outer.slice().reverse()]
 if(y>top)hole=[[out,-S],[open,-S],[open,S],[out,S]]
 else if(mid>pass){holes.push(well());if(y<HOLD.top)holes.push(HOLD.room)}
 else if(mid>.56){
  const doors=mid<3.1;if(!doors)holes.push(...cells)
  if(mid>(DOOR.head+.15)*deck/8.16)holes.push(HOLD.room,stairs)
  else{
   const i=line.findIndex(([x],i)=>i<90&&x<=D0&&line[i+1][0]>D0),j=line.findIndex(([x],i)=>i<90&&x<=D1&&line[i+1][0]>D1)
   const at=(n,x)=>{const [p,q]=[line[n],line[n+1]];return [x,p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0])]}
   // In through the ship's door, round the hall from the corner beside its own door, and out along the passage.
   const l=doors?HOLD.hall:HOLD.room;line=[...line.slice(0,i+1),at(i,D0),[D0,HOLD.door],...l.slice(-2),...l.slice(0,-2),[D1,HOLD.door],...stairs,at(j,D1),...line.slice(j+1)]
  }
 }
 // An outline that crosses itself, or leaves the hull, is filled in wrongly and lays timber over a floor.
 {const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]),n=line.length;for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){const [a,b,c,d]=[line[i],line[i+1],line[j],line[(j+1)%n]];if(o(a,b,c)*o(a,b,d)<-1e-9&&o(c,d,a)*o(c,d,b)<-1e-9)throw Error('The hull outline crosses itself at height '+y.toFixed(2))}}
 for(const l of hole?[hole]:holes)for(const [x,z] of l){let odd=false;for(let i=0,j=line.length-1;i<line.length;j=i++){const [a,b]=line[i],[c,d]=line[j];if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))odd=!odd}if(!odd)throw Error('A hollow comes through the hull at height '+[y,x,z].map(v=>v.toFixed(2)).join(', x and z '))}
 const flat=l=>l.map(([x,z])=>new T.Vector2(x-22.7,-z)),shape=new T.Shape(flat(line));if(hole)holes.push(hole);for(const l of holes)shape.holes.push(new T.Path(flat(l)))
 const g=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false})
 g.rotateX(-pi/2);g.translate(22.7,y,0);g.rotatedUp=true
 // uv.x is the distance along the hull from the stern, so painted bands follow the curve.
 {const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const x=MIDSHIP+(p.getX(i)-MIDSHIP)/k;let j=0;while(j<89&&perimeter[j+1][0]<x)j++;const [a,b]=perimeter[j],[c,d]=perimeter[j+1];const half=strakeAt[90]/2;uv.setX(i,half+k*(strakeAt[j]+Math.hypot(c-a,d-b)*Math.min(1,Math.max(0,(x-a)/(c-a||1)))-half))}}
 const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;scene.add(o)
}
`)
 s=cut(s,'for(let i=0;i<15;i++){\n const k=.902','course(3.3,.07',`const hullK=y=>.79+.21*Math.pow(Math.sin(Math.min(1,y/(deck-.1))*pi/2),.85)
const planks=Math.round((deck-.1)/.2),plank=(deck-.1)/planks
for(let i=0;i<planks;i++)course(i*plank,plank-.001,hullK((i+.6)*plank),i%4===3?timberLight:timber)
`)
 s=cut(s,' for(let x of [6,10,14,18,22,26,34,38]){','}\nfor(let i=0;i<20;i++){',` // Marble balustrade with pierced panels and a brass handrail. The client asked for it 1 ft higher (UP): the panels and posts are taller, 1.35 m to the top of the handrail.
 const UP=.3048
 let last
 for(let i=0;i<=56;i++){
 const x=hullX(Math.cos(i*pi/56),.2),z=s*beam(x)*.985
 if(last){
 const dx=x-last[0],dz=z-last[1],l=Math.hypot(dx,dz)+.03,a=-Math.atan2(dz,dx),X=x-dx/2,Z=z-dz/2
 box(X,deck+.09,Z,l,.18,.25,pinkS,a);box(X,deck+.46+UP/2,Z,l,.56+UP,.075,jalaW,a);box(X,deck+.79+UP,Z,l,.1,.24,trim,a);box(X,deck+1.02+UP,Z,l,.05,.07,brass,a)
 }
 // The rail opens at the stern for the bridge, and runs round the bow.
 if(i>0){box(x,deck+.46+UP/2,z,.19,.92+UP,.19,trim,a0(x,s));instance(smooth,trim,x,deck+.98+UP,z,.1,.1,.1)}
 last=[x,z]
 }
 if(s>0){const x=hullX(-1,.2),l=2*beam(x)*.985;box(x,deck+.09,0,.25,.18,l,pinkS);box(x,deck+.46+UP/2,0,.075,.56+UP,l,jalaW);box(x,deck+.79+UP,0,.24,.1,l,trim);box(x,deck+1.02+UP,0,.07,.05,l,brass)}
`)
 s=swap(s,'function course(y,h,k,m){','const a0=(x,s)=>-Math.atan2(s*(beam(Math.min(43.6+SHIP,x+.2))-beam(Math.max(1+SHIP,x-.2))),.4)\nfunction course(y,h,k,m){')
 // The first temple's masonry gives way to the white marble one in marble.js. Its lights and sanctum figure stay.
 s=swap(s,'const temple=buildShrine(shrine)\n',`const temple=buildShrine(shrine),dhwaja2=surface(0xc8141e)
for(const o of [...shrine.children,...temple.roof.children])if(o.isMesh&&!o.isInstancedMesh)o.removeFromParent()
temple.solid.length=0;temple.roof=new T.Group();scene.add(temple.roof)
`)
 s=cut(s,'for(let j=0;j<6;j++){\n const h=(j+1)*.1095','function flower(','')
 // The deck is level with the roof terrace. The outside stair is left out for now, so the rail and hull run on unbroken.
 s=swap(s,',deck=3.4,',`,deck=${DECK},`)

 // The bow taper eases in, so no crease shows amidships.
 s=swap(s,'Math.max(0,(x-29)/15)','(x-SHIP<25?0:x-SHIP<33?(x-SHIP-25)**2/16:x-SHIP-29)/15')
 s=swap(s,'course(3.3,.07,1.004,brass);course(3.37,.03,1,trim)','course(deck-.1,.07,1.004,brass);course(deck-.03,.03,1,trim)')
 s=swap(s,'course(3.4,.006,1,tileDeck)','course(deck,.006,1,tileDeck)')
 s=cut(s,'for(let i=0;i<20;i++){\n const h=(i+1)*.17','function flower(','')
 s=swap(s,"y<5.04?'Processional stair':y<5.5?","y<deck+2.1?");s=swap(s,"x<15?'Sanctum court'","x<15+SHIP?'Sanctum court'")
 s=swap(s,'plan?0:wide?2:6,','plan?0:wide?2:8.6,')
 s=swap(s,'25.74,5.707,0','23.9+SHIP,deck+2.307,0')
 // Everything on the roof terrace is raised together, and has its own walking rules.
 s=swap(s,'function instance(g,m,','let lift=0,roofed=0,squeeze=null\nfunction instance(g,m,')
 // The mandir is drawn at its first size; squeeze then trims its plan. See marble.js.
 s=swap(s,'o.updateMatrix();batches','o.updateMatrix();if(squeeze)o.matrix.premultiply(squeeze);batches')
 s=swap(s,'const key=g.uuid+m.uuid\n','const key=g.uuid+m.uuid+roofed\n')
 s=swap(s,'batches.set(key,{g,m,items:[]})','batches.set(key,{g,m,items:[],top:roofed})')
 s=swap(s,'o.position.set(x,y,z)','o.position.set(x,y+lift,z)')
 s=swap(s,"gallery?'Upper gallery'","roomAt(x,z)?roomAt(x,z)[6]:gallery==='stair'?(x>=BOWSTAIR.m0&&z<1&&z>-2.9?'Ship staircase':inside(HOLD.cells[0],x,z)?'Room 1 in the ship':inside(HOLD.cells[1],x,z)?'Room 2 in the ship':inside(HOLD.way,x,z)&&x>DOOR.x+1.35?'Passage to the staircase':z>HOLD.door?'Ship entrance':'Lower mandir'):gallery==='top'&&onBridge(x,z)?'Bridge to the ship':climb.s?'Staircase':gallery==='top'&&!aboard(x,z)?'Shrine terrace':gallery==='high'?'Upper terrace':gallery===2?'Second floor':gallery&&gallery!=='top'?'First floor':!gallery&&houseOf(0,x,z)?'Ground floor'")
 // Walking on the plan's floors, stairs, roofs and grounds is in walk.js.
 s=cut(s,'function height(x,z){','function locationLabel(){',part('walk.js').replace('HOLD_DATA',JSON.stringify(HOLD)).replace('BOWSTAIR_DATA',JSON.stringify(BOWSTAIR)))
 s=swap(s,' const {x,z,y}=camera.position\n'," const {x,z,y}=camera.position\n if(mode==='walk'&&!gallery&&y>deck&&aboard(x,z))gallery='top'\n if(mode==='walk'){\n  if(!gallery&&gang(x,z)&&z<8.6)gallery='stair'\n  else if(gallery==='stair'&&z>9)gallery=false\n  else if(gallery==='stair'&&inWell(x,z)&&x>BOWSTAIR.under&&x<BOWSTAIR.under+.4)gallery='top'\n  else if(gallery==='top'&&inWell(x,z)&&x>BOWSTAIR.under+.7)gallery='stair'\n  changeLevel(x,z)\n }\n")
 s=swap(s,"'garden','gf','ff']","'garden','gf','ff','roof']")
 s=swap(s,"$('ff').onclick=","$('roof').onclick=()=>{fade();change('walk');gallery='top';camera.position.set(-2,terrace.y+1.65,-16.2);yaw=-1.5;pitch=.05;look();locationLabel();$('roof').classList.add('active')}\n$('ff').onclick=")
 s=swap(s,"'Drag to pan  ·  Scroll to zoom':'Drag to orbit  ·  Right-drag to pan  ·  Scroll to zoom'","'Drag or WASD to move  ·  Scroll to zoom':'Drag to turn  ·  WASD or arrow keys to move  ·  Q and E for down and up  ·  Scroll to zoom'")
 s=swap(s,'mode=m;gallery=false','mode=m;gallery=false;climb.s=null')
 s=swap(s,'gallery=true;camera.position.set(39,5.68,-13.32)','gallery=true;camera.position.set(39,LEVELS[1]+1.65,-11.5)')
 s=swap(s,'camera.position.set(102,1.65,-2)','camera.position.set(103.98,1.65,.2)')
 // Both buildings follow the architect's floor plans.
 s=cut(s,'function facade(x,z,a,count,arcade){','// Vary the beam',part('arcade.js')+part('building.js').replace('PLAN_DATA',()=>part('plan.json')))
 // Planting, water and garden courts.
 s=cut(s,'for(let [x,z,w,d] of [[11,12.2,29,6.4]','for(let x=-30;x<147;x+=8)',"/* SITE */")
 s=swap(s,'for(let x=-30;x<147;x+=8){tree(x,-41-rand()*5','for(let x=GATE-84;x<149;x+=8){tree(x,backLine(x)-3.5-rand()*4')
 s=cut(s,'for(let a of [-.66,.66])box(102','const shadow=texture','')
 s=s.replace('/* SITE */',()=>part('site.js')+part('dvara.js')+part('marble.js').replace('/* MURTI */',()=>part('murti.js'))+part('terrace.js')+part('rayan.js')+part('bridge.js')+part('stair.js')+part('murtis.js')+part('lower.js')+part('ship.js')+part('figurehead.js')+part('festival.js')+'torana(63.77)\ntorana(63.77,LOBBY_GATE)\n'+roomSource())
 // Walking rules follow the new ground.
 s=cut(s,'function gate(x){','gate(30);gate(64)',part('gate.js'))
 // The main gate has one more carved panel in its piers. Both have a name plate of 16 x 4 ft; the second one has three arches in the same design.
 s=swap(s,'gate(30);gate(64)','gate(GATE,1,1.2192,4.8768)')
 s=swap(s,'camera.position.set(30,1.65,21.4)','camera.position.set(GATE,1.65,21.4)')
 s=swap(s,"y<1.7?'Garden approach'","y<2.2?(z<12.6&&inBasin(x,z,4)?'Ship and lake':'Garden approach')")
 s=swap(s,'scene.fog.far=wide||plan?550:200','scene.fog.far=wide||plan?2600:walk?480:1900')
 s=swap(s,'scene.fog.near=wide||plan?390:77','scene.fog.near=wide||plan?420:walk?77:230')
 // Carved lotus rosettes replace the loose petals.
 s=cut(s,'function flower(x,y,z,r,m){','const nameplate=',`function flower(x,y,z,r,m,a=0){box(x,y,z,2*r,2*r,.07,padmaP,a)}
`)
 // Boundary wall: a compound wall on all four sides, with framed panels, coping and post finials.
 s=cut(s,'for(let [a,b] of [[-24,26],[34,60],[68,128]]){','let seed=802',`function boundary(x0,z0,L,a){
 const co=Math.cos(a),si=Math.sin(a),n=Math.round(L/4),p=L/n,at=(u,y,v,w,h,d,m)=>box(x0+u*co+v*si,y,z0-u*si+v*co,w,h,d,m,a)
 at(L/2,1,0,L,2,.3,lime);at(L/2,.12,0,L+.1,.24,.5,trim);at(L/2,.28,0,L+.06,.08,.42,pinkS)
 at(L/2,1.86,0,L,.1,.38,trim);at(L/2,1.97,0,L+.1,.12,.56,pinkS);at(L/2,2.06,0,L+.06,.06,.42,trim)
 for(let i=0;i<=n;i++){
  const u=i*p;at(u,1.1,0,.46,2.2,.5,trim);at(u,.14,0,.6,.28,.64,trim);at(u,1.1,0,.28,1.25,.54,velaP);at(u,2.22,0,.62,.09,.66,pinkS);at(u,2.3,0,.5,.07,.52,trim)
  instance(finialG,trim,x0+u*co,2.33,z0-u*si,.8,.8,.8)
  if(i===n)continue
  for(const s of [-1,1]){
   const c=u+p/2,w=p-1.1
   for(const h of [.54,1.62])at(c,h,s*.165,w,.07,.07,pinkS);for(const e of [-1,1])at(c+e*(w/2-.035),1.08,s*.163,.07,1.02,.066,pinkS)
   for(const e of [-1,1])at(c+e*(w/2+.42)/2,1.08,s*.155,w/2-.60,.84,.05,jalaW)
   const X=c*co+s*.15*si,Z=-c*si+s*.15*co;flower(x0+X,1.08,z0+Z,.42,pinkS,a+(s<0?pi:0))
  }
 }
}
const wallTo=(x0,z0,x1,z1)=>boundary(x0,z0,Math.hypot(x1-x0,z1-z0),Math.atan2(z0-z1,x1-x0))
// The compound follows the site line on the drawing: straight along the road, slanting at the back and slightly at the sides.
const SITE=[[-63.9,18],[136.2,18],[133.7,-6.85],[136.6,backLine(136.6)],[-69.27,backLine(-69.27)]]
for(const [a,b] of [[-63.9,-51.25],[-45.75,GATE-4],[GATE+4,56.3],[71.24,136.2]])boundary(a,18,b-a,0)
for(const i of [1,2,3,4])wallTo(...SITE[i],...SITE[(i+1)%5])
`)
 // Paving over the whole plot, inside the site line. The ground behind and beside the buildings is lawn.
 s=swap(s,'plane(scene,50,-.012,0,165,37,tiles(0xe0d1bd,44,10))',`const backLine=x=>-15.62-.23905*(x+78.23)
const paving=surface(0xd2bea2),field=(points,y,m)=>{const g=new T.ShapeGeometry(new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))),p=g.attributes.position,uv=g.attributes.uv;g.computeBoundingBox();const b=g.boundingBox;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-b.min.x)/(b.max.x-b.min.x),(p.getY(i)-b.min.y)/(b.max.y-b.min.y));g.type='PlaneGeometry';const o=new T.Mesh(g,m);o.rotation.x=-pi/2;o.position.y=y;o.receiveShadow=true;scene.add(o)}
field([[-27,18.9],[136.3,18.9],[133.7,-6.85],[136,-42],[64,-42],[44,-37.5],[36,-32],[20,-28],[-10,-26.5],[-27,-21.5]],-.012,paving)
field([[-63.9,18],[-27,18],[-27,-21.5],[-10,-26.5],[20,-28],[36,-32],[44,-37.5],[64,-42],[136,-42],[136.6,backLine(136.6)],[-69.27,backLine(-69.27)]],-.02,(m=>{m.color.multiplyScalar(2.6);m.color.r*=.72;return m})(finish('grass_ground',80,35,0x98ba74,.98,.8)))`)
 s=swap(s,"plane(scene,50,.002,24,190,10,finish('clean_asphalt',54,3,0x989898,.86))","plane(scene,50,.002,24,520,10,(m=>{m.color.setRGB(3.1,2.95,2.7);return m})(finish('clean_asphalt',148,3,0xffffff,.92)))")
 s=swap(s,'for(let i=-43;i<144;i+=5)','for(let i=-208;i<310;i+=5)')
 s=swap(s,'box(50,.04,z,190,.1,.3,trim)','box(50,.04,z,520,.1,.3,trim)')
 return s
}
// Court trees stand on a clear trunk, so nobody walks through the leaves.
export function carvePlants(s){
 return swap(s,'function tree(x,z,r){\n',`const leafSpots=[],setPlant=(g,m,...k)=>instance(g,g===branches?bark:m,...k)
function tree(x,z,r,up=0){
 leafSpots.length=0
 const instance=(g,m,X,y,Z,...k)=>{if(g===spray)leafSpots.push([X,y+up,Z]);setPlant(g,m,X,y+up,Z,...k)}
 if(up)setPlant(branches,bark,x,up/2+.02,z,.142*r,up+.08,.142*r)
`)
}
// Lets any surface carry a painted pattern: material.userData.paint is shader text that may change the colour, set `gild` for gold leaf,
// or set `ground`, the colour in the hollows of a carving. See festival.js.
function paintable(s){
 s=swap(s,"'#include <map_fragment>')\n  .replace('#include <normal_fragment_begin>'","'#include <map_fragment>')\n  .replace('#include <normal_fragment_begin>',()=>(m.userData.paint??'')+'\\nmetalnessFactor=mix(metalnessFactor,.8,gild);roughnessFactor=mix(roughnessFactor,.34,gild);\\n#include <normal_fragment_begin>').replace('#include <normal_fragment_begin>'")
 s=swap(s,"float cavity=1.;","float cavity=1.,gild=0.;vec3 ground=vec3(-1.);\n  // n petals round the origin between two radii, and a plain disc. Edges are one pixel soft.\n  float petals(vec2 p,float n,float r0,float r1,float w,float px){float r=length(p),t=clamp((r-r0)/(r1-r0),0.,1.),u=abs(fract(atan(p.y,p.x)*n/6.28318)-.5)*2.,e=px*n/(3.14*max(r,.01));return (1.-smoothstep(-e,e,u-w*pow(sin(3.14159*pow(t,.75)),.8)))*step(r0,r)*step(r,r1);}\n  float disc(vec2 p,float r,float px){return 1.-smoothstep(-px,px,length(p)-r);}")
 s=swap(s,"diffuseColor.rgb*=mix(1.,.5+.5*cavity,.8);","diffuseColor.rgb*=mix(1.,.5+.5*cavity,.8);if(ground.r>=0.)diffuseColor.rgb=mix(ground,diffuseColor.rgb,smoothstep(.45,.92,cavity));")
 s=swap(s,"m.customProgramCacheKey=()=>'surat'+mode+","m.customProgramCacheKey=()=>'surat'+mode+(m.userData.paint??'')+")
 return s
}
// The furnished rooms, in this order. ROOMS=monks,school builds only those files, for work on one of them.
export const ROOM_FILES=['monks','dining','school','clinic','wellness']
function roomSource(){
 const only=process.env.ROOMS?.split(',')
 return '\n'+read('./rooms/kit.js').replace('BAKING_ROOMS',String(process.argv.includes('--bake')&&!process.env.FURNISHED))+ROOM_FILES.filter(f=>!only||only.includes(f)).map(f=>read('./rooms/'+f+'.js')).join('\n')+'\n'+read('./rooms/fixtures.js').replace('CELLS',()=>read('./rooms/cells.json').trim())
}
export function carveLight(original){
 // A leaf card seen edge-on smears into a dark streak, so it is dropped before that happens.
 const rest=swap(read('../surat/baked.js'),"'varying vec4 fromHub;\\n'+s.fragmentShader","'varying vec4 fromHub;\\n'+s.fragmentShader.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>\n  #ifdef CARD\n  if(abs(dot(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),normalize(vViewPosition)))<.30)discard;\n  #endif`)"),i=rest.indexOf('const prepared=')
 // Same result as an inverse transpose for stretched and turned pieces, at a fraction of the work per corner.
 return original.slice(0,original.indexOf('const prepared='))+`
kind(temple.materials.pinkS,'white_plaster_02',.55,.5,temple.materials.pinkS.color,.6)
for(const [m,relief,o] of temple.materials.reliefs){kind(m,'white_plaster_02',.55,.42,m.color,.62);Object.assign(kinds.get(m),{relief,...o})}
kind(temple.materials.murti,'white_plaster_02',.8,.12,temple.materials.murti.color,.3)
kind(paving,'marble_01',.3,.36,new T.Color(0xeee6d8),.45);Object.assign(kinds.get(paving),{joint:'court'})
// The roof terraces, the ship's deck and the mandir share the courtyard's floor.
kind(temple.materials.terraceP,'marble_01',.3,.36,new T.Color(0xeee6d8),.45);Object.assign(kinds.get(temple.materials.terraceP),{joint:'court'})
kind(tileDeck,'marble_01',.3,.36,new T.Color(0xeee6d8),.45);Object.assign(kinds.get(tileDeck),{joint:'court'})
for(const m of [bandM,indigoM,maroonM])kind(m,'marble_01',.16,.42,m.color,.34)
// Smooth lime paint on the walls of the plan, inside and out.
kind(wallM,'white_plaster_02',.4,.16,new T.Color(0xf1e8d6).multiplyScalar(.9),.7)
kind(corridor,'marble_01',.35,.5,new T.Color(0xe2d8c8),.3);Object.assign(kinds.get(corridor),{joint:'floor'})
lamps.push(...lanterns,[11.57,deck+3.1,-.92,20],[11.57,deck+3.1,.92,20])
// Tables, chairs and door leaves: teak, with the grain along each piece. The dining hall's table tops are oiled and a little darker than the doors' panels.
means.teak='vec3(.2492,.2511,.2492)'
{const grain=\`
 #ifdef LM_BOX
 {vec3 u=abs(boxPt)/boxHalf,X=dFdx(boxPt),Y=dFdy(boxPt);vec2 q,e,f,s;
 if(u.y>=u.x&&u.y>=u.z){q=boxPt.xz;e=X.xz;f=Y.xz;s=boxHalf.xz;}else if(u.x>=u.z){q=boxPt.zy;e=X.zy;f=Y.zy;s=boxHalf.zy;}else{q=boxPt.xy;e=X.xy;f=Y.xy;s=boxHalf.xy;}
 if(s.x>s.y){q=q.yx;e=e.yx;f=f.yx;}
 const vec2 R=vec2(.8,.42);vec3 t=textureGrad(map,q*R+vary*vec2(7.3,3.1),e*R,f*R).rgb/.25;diffuseColor.rgb*=mix(vec3(1.),t,.62)*(.82+.36*vary);}
 #endif
 \`,hall='wPos.y<1.6&&wPos.x>46.&&wPos.x<58.&&wPos.z>-26.&&wPos.z<0.'
 kind(oak,'teak',.6,0,oak.color,.42);oak.userData.paint=grain+\`if(\${hall}){diffuseColor.rgb*=vec3(1.18,1.62,1.75);roughnessFactor=.46;}\`+(oak.userData.paint??'')
 kind(honey,'teak',.6,0,honey.color,.45);honey.userData.paint=grain+\`if(\${hall}){diffuseColor.rgb*=vec3(.66,.60,.52);roughnessFactor=.44;}\`}
for(const k of kinds.values())k.hue??=k.type.startsWith('oak')?1:.22
`+paintable(swap(swap(swap(rest.slice(i).replace("m.bumpMap=null\n","m.bumpMap=null;m.userData.kind=k\n"),"${k.joint?`{","${k.joint==='tile'?`{\n   vec2 q=wPos.xz/.6,id=floor(q),e=(.5-abs(fract(q)-.5))*.6;float px=max(length(fwidth(wPos.xz))*.7,.0005),h=fract(sin(dot(id,vec2(41.3,289.1)))*4375.5);\n   // Joints narrower than a pixel keep their average brightness, so distant roofs still read as tiled.\n   float d=min(e.x,e.y),joint=(1.-smoothstep(.011,.011+px,d))*clamp(.034/px,0.,1.);\n   diffuseColor.rgb*=mix(1.,.80+.40*h,clamp(.3/px,0.,1.));\n   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.54,.45),joint*.85);\n  }`:k.joint==='court'?`if(wNor.y<-.4)diffuseColor.rgb=vec3(.84,.82,.77);else if(wNor.y>.4)"+read('./court-floor.glsl')+"`:k.joint?`${k.joint==='floor'?'if(wNor.y<-.4)diffuseColor.rgb=vec3(.84,.82,.77);else if(wNor.y>.4)':''}{"),"{HUB:''}","{CARD:''}"),"'q.x=rUv.x*6.;'","'q.x=rUv.x*'+(k.turns??6).toFixed(1)+';'").replace('k.tile,k.joint]','k.tile,k.joint,k.turns]'))
 .replace('wNor=normalize(transpose(inverse(mat3(full)))*objectNormal);','{mat3 q=mat3(full);wNor=normalize(q*(objectNormal/vec3(dot(q[0],q[0]),dot(q[1],q[1]),dot(q[2],q[2]))));}')
 .replace('baked*=baked*${RANGE.toFixed(1)};','baked=.004*exp(baked*6.6201);{float q=dot(baked,vec3(.2126,.7152,.0722)),k=smoothstep(.02,.45,q);baked=mix(vec3(q),baked,mix(.5,.86,k))*mix(1.3,1.,k);}\n  // The hall on the ship: warmer, and a little deeper towards the dome, so the white marble does not wash out to grey.\n  if(wPos.x>12.78&&wPos.x<29.78&&abs(wPos.z)<4.7&&wPos.y>'+(DECK+.44).toFixed(2)+'&&wPos.y<18.)baked*=vec3(1.07,.97,.86);')
 +'\nscene.children.filter(o=>o.material===contact).forEach(o=>scene.remove(o))\n'
 +`// The idol is lit by its lamps, evenly and without lightmap seams.
{
 const m=temple.materials.statue;m.roughness=.34;m.envMapIntensity=.25
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',\`#include <lights_fragment_end>
  {vec3 n=(vec4(normal,0.)*viewMatrix).xyz;float f=.5+.5*n.x,u=.5+.5*n.y,side=abs(n.z);
  reflectedLight.indirectDiffuse=diffuseColor.rgb*(vec3(1.,.84,.66)*(.05+.60*f*f+.07*side*f)+vec3(.95,.86,.78)*.10*u);}
  reflectedLight.indirectSpecular*=.5;\`)}
}
`
 // The small shrines' figures sit in shade, lit by their own lamp.
 +`seated.envMapIntensity=.25;seated.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',\`#include <lights_fragment_end>
 {vec3 n=(vec4(normal,0.)*viewMatrix).xyz;float f=clamp(dot(normal,normalize(vViewPosition)),0.,1.);reflectedLight.indirectDiffuse=diffuseColor.rgb*(vec3(1.,.84,.66)*(.08+.55*f*f)+vec3(.95,.86,.78)*.10*(.5+.5*n.y));}\`)}
`
 +'dvaraLight()\n'+read('./rooms/light.js')+'\n'
 // Land beyond the modelled ground runs on into the haze, so no edge shows against the sky.
 +'{const far=new T.Mesh(new T.RingGeometry(150,4000,64,1),finish("grass_ground",1259,1259,0xffffff,.99));far.material.color.setRGB(1.2,2.2,2.3);far.receiveShadow=false;far.rotation.x=-pi/2;far.position.set(45,-.35,0);scene.add(far);scene.fog.color.setRGB(.34,.355,.35)}\n'
}
