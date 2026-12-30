// ---- A name board over every door that leads into a room, on the side people come from, as the client asked on 2026-12-30.
// The doors and the names come from the plan. A door joins two rooms; the board names the inner one of the two: a passage leads to a room, a room to its meal room, and any of them to a bath or toilet.
// Doors to balconies, cupboards and shafts have none. ZONES is the list of rooms of tests/architecture/rooms.json, as in shell.js.
{
 const zones=ZONES,SKIP=/balcony|niche|wardrobe|cupboard|shaft|duct|\bWD\b/i
 // What a room is called on the plan, how far in it lies, and the two lines of its board. The first line that fits counts.
 const NAMES=[
  [/lobby|passage|gallery|landing|common area|pathway|hall \(unnamed\)|hall between|room between|vestibule|alcove|dressing and basin/i,0],
  [/^waiting|^reception/i,1,'प्रतीक्षा एवं स्वागत','Waiting and Reception'],
  [/^gyan shala/i,2,'ज्ञान शाला','Gyan Shala'],[/^computer/i,2,'कंप्यूटर कक्ष','Computer Classroom'],[/^playschool/i,2,'बाल शाला','Playschool'],[/^knitting/i,2,'बुनाई कक्ष','Knitting and Weaving Room'],
  [/^handicap/i,5,'दिव्यांग शौचालय','Accessible WC'],[/bath ?(&|and) ?wc|wc and bath/i,5,'स्नानघर एवं शौचालय','Bath and WC'],[/toilet/i,5,'शौचालय','Toilet'],[/w\.?c\b/i,5,'शौचालय','WC'],[/bath/i,5,'स्नानघर','Bath'],
  [/^vaiyavach/i,2,'वैयावच्च केन्द्र','Vaiyavach Kendra'],[/^sadhu bhagwant/i,2,'साधु भगवंत उपाश्रय','Sadhu Bhagwant Upashray'],[/^sadhvi/i,2,'साध्वी भगवंत उपाश्रय','Sadhvi Bhagwant Upashray'],
  [/^sadhu sant/i,2,'साधु संत गोचरी','Sadhu Sant Gochari'],[/^gochari/i,3,'गोचरी कक्ष','Gochari Room'],[/mohri/i,4,'बर्तन धुलाई','Kitchen Mohri'],[/^kitchen/i,2,'रसोई','Kitchen'],[/^storage/i,3,'भंडार','Storage'],
  [/^bhojnalay/i,2,'भोजनालय','Bhojnalay'],[/^office/i,2,'कार्यालय','Office'],[/^changing/i,2,'वस्त्र कक्ष','Changing Room'],[/^vividhalakshi/i,2,'विविधलक्षी हॉल','Vividhalakshi Hall'],
  [/wellness room/i,2,'वेलनेस कक्ष','Wellness Room'],[/^opd/i,2,'ओपीडी','OPD'],[/^female treatment/i,2,'महिला उपचार कक्ष','Female Treatment Room'],[/^male treatment/i,2,'पुरुष उपचार कक्ष','Male Treatment Room'],
  [/^medical shop/i,2,'औषधालय','Medical Shop'],[/^meditation/i,2,'ध्यान कक्ष','Meditation Room'],[/^naturotherapy/i,2,'प्राकृतिक चिकित्सा','Naturotherapy Room'],[/^doctors/i,2,'डॉक्टर कक्ष','Doctors Room']]
 const known=n=>n&&!SKIP.test(n)?NAMES.find(q=>q[0].test(n)):null,area=q=>(q[4]-q[2])*(q[5]-q[3]),lots=new Map(),faces=new Map()
 for(const key of ['w0','w1','e0','e1','e2']){
  const b=key[0],f=+key[1],mine=zones.filter(q=>q[0]===key).sort((p,q)=>area(p)-area(q)),at=(x,z)=>known(mine.find(q=>x>q[2]-.03&&x<q[4]+.03&&z>q[3]-.03&&z<q[5]+.03)?.[1])
  // A wide doorway with a wall in its middle leads to two rooms and has two boards.
  const F=sheetOf(b,f),ways=F.doors.flatMap(([ax,c0,c1,lo,hi])=>{const w=F.walls.find(w=>w[0]!==ax&&w[1]>lo+.4&&w[2]<hi-.4&&w[3]<c1+.05&&w[4]>c0-.05);return w?[[ax,c0,c1,lo,w[1]],[ax,c0,c1,w[2],hi]]:[[ax,c0,c1,lo,hi]]})
  for(const [ax,c0,c1,lo,hi] of ways){
   const m=(lo+hi)/2,[p,q]=[c0-.2,c1+.2].map(c=>ax?at(c,m):at(m,c));if(!p||!q||p[1]===q[1])continue
   const back=p[1]>q[1],to=back?p:q,c=back?c1:c0,x=ax?c:m,z=ax?m:c,y=floorAt(b,f,ax?c+(back?.2:-.2):m,ax?m:c+(back?.2:-.2)),k=[key,y,Math.floor(x/9),Math.floor(z/9)].join()
   // The board keeps to its own wall: beside a corner it is narrower and moves away from it. Between two doors side by side each board has its own half.
   const face=c+(back?.04:-.04),side=[...[...F.walls,...F.doors].filter(w=>w[0]!==ax&&!w[5]&&w[3]<face&&w[4]>face),...F.win.filter(w=>w[0]===ax&&w[1]<face+.1&&w[2]>face-.1).map(w=>[0,w[3]-.08,w[4]+.08])],L=Math.max(m-2,...side.filter(w=>w[2]<=lo+.02).map(w=>w[2])),R=Math.min(m+2,...side.filter(w=>w[1]>=hi-.02).map(w=>w[1])),w=Math.min(to[1]===5?.72:1.24,R-L-.20,...ways.filter(k=>k[0]===ax&&Math.abs(k[1]-c0)<.1&&k[3]!==lo).map(k=>Math.abs((k[3]+k[4])/2-m)-.14)),u=Math.min(R-w/2-.10,Math.max(L+w/2+.10,m))
   if(!lots.has(k))lots.set(k,{b,f,y,all:[]});lots.get(k).all.push([x,z,ax?(back?pi/2:-pi/2):back?0:pi,to,+w.toFixed(2),u-m])}}
 // Maroon enamel with a gold line and a small lotus at each end.
 const face=(r,[,far,hindi,english],w,h)=>{const k=english+w;if(!faces.has(k))faces.set(k,r.picture(w,h,(c,W,H)=>{
  c.fillStyle='#6d1d1c';c.fillRect(0,0,W,H);c.strokeStyle='#d9ae5a';c.lineWidth=H*.022;c.strokeRect(H*.06,H*.06,W-H*.12,H*.88)
  const ends=far<5;if(ends)for(const x of [H*.32,W-H*.32])for(const t of [-1.05,-.55,0,.55,1.05]){c.save();c.translate(x,H*.62);c.rotate(t);c.fillStyle='#d9ae5a';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-H*.075,-H*.14,0,-H*.27);c.quadraticCurveTo(H*.075,-H*.14,0,0);c.fill();c.restore()}
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fbf3df';const room=W-(ends?H*1.15:H*.3);c.font=`600 ${H*.40}px serif`;c.fillText(hindi,W/2,H*.37,room);c.fillStyle='#f0d49a';c.font=`600 ${H*.25}px Georgia`;c.fillText(english,W/2,H*.73,room)},.5));return faces.get(k)}
 let n=0;for(const {b,f,y,all} of lots.values()){
  const X=all.map(q=>q[0]),Z=all.map(q=>q[1]),rect=[Math.min(...X)-.3,Math.min(...Z)-.3,Math.max(...X)+.3,Math.max(...Z)+.3]
  room({id:'boards'+n++,plain:true,near:16,b,f,rect,drop:y-floorAt(b,f,(rect[0]+rect[2])/2,(rect[1]+rect[3])/2)},r=>{
   for(const [x,z,a,to,w,off] of all)r.place(Math.abs(Math.sin(a))>.5?x:x+off,Math.abs(Math.sin(a))>.5?z+off:z,a,()=>{const h=to[1]===5?.22:.32,y=2.30
    r.slab(M.walnut,0,y,.020,w+.06,h+.06,.030);r.wall(face(r,to,w,h),0,y+.03,.0365,w,h);r.box(M.brassy,0,y+h+.06,.022,w+.09,.012,.044)})})}
}
