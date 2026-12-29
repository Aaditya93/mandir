// Food wing: dining hall, kitchen, grain store, wash-up, alms table, toilets and trust office.
{
 // Vessels. All stand with their base at height h.
 // Steel plate with a turned rim, 30 cm across. With `a` it carries a meal: rotli, dal, a green vegetable and rice, turned by a.
 const PLATE=[[0,.004],[.112,.004],[.122,.007],[.134,.021],[.146,.024],[.150,.022],[.139,.016],[.128,0],[0,0]],BOWL=[[0,.005],[.026,.005],[.035,.014],[.0405,.036],[.0435,.0375],[.0425,.033],[.037,.010],[.028,0],[0,0]],CUP=[[0,.004],[.027,.004],[.0335,.106],[.0355,.110],[.0355,.107],[.029,0],[0,0]],JUG=[[0,0],[.066,0],[.073,.006],[.079,.045],[.076,.095],[.062,.155],[.051,.190],[.053,.222],[.066,.250],[.063,.252],[.049,.222],[.046,.192],[.054,.150],[0,.120]]
 // Food is drawn once and kept: a ground colour, then pieces with a dark side and a light side. `bump` lifts the light parts.
 const cooked=(rough,bump,base,draw)=>stuff(0xe9e6df,{rough,bump,map:texture(256,256,c=>{let s=77*base.length+base.charCodeAt(2);const next=()=>(s=s*16807%2147483647)/2147483647;c.fillStyle=base;c.fillRect(0,0,256,256)
  // One piece at a free place: l long, w wide.
  const bit=(col,l,w,a=1)=>{const x=next()*256,y=next()*256,t=next()*3.2;for(const [dx,k,q] of [[2,'#0006',1],[0,col,1],[-w*.18,'#fff',.22]]){c.fillStyle=k;c.globalAlpha=a*q;c.beginPath();c.ellipse(x+dx,y+dx,l*(k==='#fff'?.55:1),w*(k==='#fff'?.4:1),t,0,7);c.fill()}c.globalAlpha=1};draw(bit,next,c)})})
 const FOOD={
  rotli:cooked(.85,.0007,'#d8b482',(bit,next,c)=>{for(let i=0;i<420;i++){c.fillStyle=['#efd9b0','#c49a62','#e3c492'][i%3];c.globalAlpha=.25;c.fillRect(next()*256,next()*256,1+next()*4,1+next()*3)}
   for(let i=0;i<46;i++){const x=next()*256,y=next()*256,r=3+next()*next()*17,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,i%4?'#8a5526':'#4f2c14');g.addColorStop(.55,'#a8703899');g.addColorStop(1,'#a8703800');c.globalAlpha=.75;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}c.globalAlpha=1}),
  dal:cooked(.34,.0006,'#c98d1c',(bit,next)=>{for(let i=0;i<150;i++)bit(['#dba42e','#b97d14','#e5b84a'][i%3],5+next()*8,4+next()*5,.5);for(let i=0;i<26;i++)bit(i%3?'#4b7a22':'#3a2010',i%3?5:2.2,2)}),
  sabzi:cooked(.38,.0035,'#2f4d16',(bit,next)=>{for(let i=0;i<210;i++)bit(['#5f8f2e','#4a7a22','#7ba63d','#c7ad45','#3f6a1f'][i%5],10+next()*9,6+next()*4);for(let i=0;i<40;i++)bit('#2a1c0c',1.8,1.5)}),
  rice:cooked(.6,.0016,'#cfc6b0',(bit,next)=>{for(let i=0;i<620;i++)bit(['#fbf7ea','#efe8d4','#f6f0df'][i%3],8+next()*3,2.6)})}
 const meals=(s=>()=>(s=s*16807%2147483647)/2147483647)(90210)
 const thali=(r,x,h,z,a)=>{const {M}=r,o=a===undefined?0:a;r.rest(x,h,z,.40);r.rest(x+.19,h,z-.08,.13)
  r.place(x,z,o,()=>{
   r.turn(M.steel,0,0,0,PLATE);for(const u of [-.062,.03])r.turn(M.steel,u,.006,-.066,BOWL)
   if(a===undefined)return
   r.disc(FOOD.dal,-.062,.034,-.066,.078);r.dome(FOOD.sabzi,.03,.026,-.066,.076,.018)
   for(let i=0;i<2+(meals()>.5);i++)r.put(r.unit.rod,FOOD.rotli,-.035+meals()*.008,.0055+i*.0032,.048+meals()*.008,.125,.0028,.119,meals()*6)
   r.dome(FOOD.rice,.072,.005,.03,.08,.030);r.dome(FOOD.rice,.058,.005,.048,.055,.022)},h)
  r.turn(M.steel,x+.19,h,z-.08,CUP)}
 const ladle=(r,x,h,z,a)=>r.place(x,z,a,()=>{r.box(r.M.steel,0,0,.02,.022,.012,.36);r.flare(r.M.steel,0,0,-.2,.11,.045)},h)
 const jug=(r,x,h,z)=>{const {M}=r;r.rest(x+.01,h,z,.27,.25);r.turn(M.steel,x,h,z,JUG);r.tube(M.steel,HANDLE.map(([u,v])=>[x+u,h+v,z]),.0065)}
 const HANDLE=[[.054,.225],[.088,.228],[.110,.185],[.104,.115],[.074,.075]]
 // Words on a painted board. Lines are [text, size as a share of the height, height on the board].
 const words=(bg,ink,lines,edge='#e0b25a')=>(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=edge;c.lineWidth=Math.max(3,H*.02);c.strokeRect(H*.04,H*.04,W-H*.08,H-H*.08);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';for(const [s,k,y] of lines){c.font=`600 ${H*k}px Georgia`;c.fillText(s,W/2,H*y,W*.9)}}
 // A looking glass in a steel frame.
 const glass=(r,x,h,z,a,w,t)=>r.place(x,z,a,()=>{r.box(r.M.chrome,0,h,.01,w+.04,t+.04,.02);r.wall(r.M.mirror,0,h+.02,.025,w,t)})
 // ---- Drawn finishes of this wing. Each is drawn once and shared by every piece that shows it.
 const TAU=2*Math.PI,dice=s=>()=>(s=s*16807%2147483647)/2147483647
 const own=(key,make)=>{if(!painted.has(key))painted.set(key,make());return painted.get(key)}
 const again=(w,h,draw)=>{const t=texture(w,h,draw);if(t)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
 // White glazed tiles 15 cm wide, sixteen to a picture.
 const glaze=Object.assign(stuff(0xffffff,{rough:.16,map:again(512,512,c=>{const next=dice(811);c.fillStyle='#d9cfbe';c.fillRect(0,0,512,512);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*128+2,y=j*128+2,g=c.createLinearGradient(x,y,x+124,y+124),k=next()*6|0;g.addColorStop(0,`rgb(${252-k},${249-k},${242-k})`);g.addColorStop(1,`rgb(${246-k},${242-k},${233-k})`);c.fillStyle=g;c.fillRect(x,y,124,124);c.fillStyle='#ffffff90';c.fillRect(x,y,124,2);c.fillStyle='#8a7a6030';c.fillRect(x,y+122,124,2)}})}),{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-6})
 const navy=stuff(0x1f2f66,{rough:.2})
 // A tiled wall with a thin navy line on top and a skirting of pink stone, w wide, from h0 up to t.
 const glazed=(r,x,z,a,w,t=1.5,h0=0)=>r.place(x,z,a,()=>{r.put(own('tiled'+w.toFixed(2)+t.toFixed(2)+h0,()=>{const g=new T.PlaneGeometry(w,t-h0),u=g.attributes.uv;g.translate(0,(t-h0)/2,0);for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*w/.6,u.getY(i)*(t-h0)/.6);return g}),glaze,0,h0,.008,1,1,1)
  if(t>1.2)r.box(navy,0,t,.007,w,.022,.014);if(!h0)r.box(r.M.pink,0,0,.008,w,.10,.016)})
 // Fine cane, as on a good chair: strands about 14 mm apart.
 const fineCane=stuff(0xffffff,{rough:.5,two:true,map:texture(512,512,c=>{const n=22,q=512/n;c.fillStyle='#d8ae70';c.fillRect(0,0,512,512);for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=(i+.5)*q,y=(j+.5)*q;c.strokeStyle='#b98a4c';c.lineWidth=1.4;c.strokeRect(x-q*.5,y-q*.5,q,q);c.strokeStyle='#f0d29a';c.lineWidth=2;c.beginPath();c.moveTo(x-q*.5,y+q*.02);c.lineTo(x-q*.02,y-q*.5);c.moveTo(x+q*.02,y+q*.5);c.lineTo(x+q*.5,y-q*.02);c.stroke();c.fillStyle='#4a2e16';c.beginPath();for(let k=0;k<8;k++)c.lineTo(x+q*.27*Math.cos(k*TAU/8+.39),y+q*.27*Math.sin(k*TAU/8+.39));c.fill()}})})
 const caneDoor=stuff(0xffffff,{rough:.55,print:'cane_weave',tile:[.13,.13]})
 const polished=stuff(0x5e3a22,{grain:'wood',rough:.14}),roseTeak=stuff(0x7a5236,{grain:'wood',rough:.42,carve:'padma',tile:[.15,.10]})
 // A lotus from the front, s high, standing on x,y.
 const bloom=(c,x,y,s,cols,n=3)=>{c.save();c.translate(x,y);for(let i=n;i>=0;i--)for(const k of i?[-1,1]:[0]){c.save();c.rotate(k*i*1.15/n);const l=s*(1-.10*i/n);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(l*.30,-l*.35,l*.22,-l*.72,0,-l);c.bezierCurveTo(-l*.22,-l*.72,-l*.30,-l*.35,0,0);c.fillStyle=cols[i%cols.length];c.fill();if(cols.line){c.strokeStyle=cols.line;c.lineWidth=Math.max(1,s*.02);c.stroke()}c.restore()}c.restore()}
 const petal=(c,x,y,l,w,t,col)=>{c.save();c.translate(x,y);c.rotate(t);c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.45,-w,l,0);c.quadraticCurveTo(l*.45,w,0,0);c.fill();c.restore()}
 // A fruit tree under a painted arch, inside two red lines, with sprays of flowers in the corners.
 const orchard=(fruit,light,seed)=>stuff(0xffffff,{rough:.92,map:texture(640,768,c=>{
  const W=640,H=768,next=dice(seed),red='#a8392f';c.fillStyle='#fff3dc';c.fillRect(0,0,W,H);for(let i=0;i<900;i++){c.fillStyle=i%2?'#ffffff18':'#b98f5a14';c.fillRect(next()*W,next()*H,3+next()*30,2+next()*18)}
  c.strokeStyle=red;c.lineWidth=11;c.strokeRect(6,6,W-12,H-12);c.lineWidth=2.5;c.strokeRect(22,22,W-44,H-44)
  const arch=(w,h,l,col)=>{c.strokeStyle=col;c.lineWidth=l;c.beginPath();cusped(w,h,h*.36,7).forEach(([p,q],i)=>c[i?'lineTo':'moveTo'](W/2+p,H-24-q));c.stroke()};arch(W*.84,H*.87,7,red);arch(W*.80,H*.845,2.5,'#c4685a')
  // Corner sprays.
  for(const s of [-1,1])for(let i=0;i<9;i++){const t=i/8,x=W/2+s*(W/2-46-t*150),y=52+t*t*24+10*Math.sin(i*2.1);petal(c,x,y,26,6,(s>0?2.6:.5)+Math.sin(i*3),'#33456b');petal(c,x,y,22,6,(s>0?1.4:1.8)+Math.cos(i*2),'#4e6b3a');if(i%3===0){for(let k=0;k<6;k++)petal(c,x,y+4,13,6,k*TAU/6,'#b5423c');c.fillStyle='#e2b04a';c.beginPath();c.arc(x,y+4,3.4,0,7);c.fill()}
   const v=54+t*150,u=W/2+s*(W/2-46+4*Math.sin(i*2));petal(c,u,v,24,6,1.2+Math.sin(i*2.7)*s,'#33456b');if(i%3===1)for(let k=0;k<6;k++)petal(c,u,v,11,5,k*TAU/6,'#b5423c')}
  // Ground, trunk and boughs.
  c.fillStyle='#c9b27c';c.beginPath();c.ellipse(W/2,H-52,W*.34,13,0,0,7);c.fill()
  const bough=(x0,y0,x1,y1,x2,y2,w0,w1)=>{for(let i=0;i<=26;i++){const t=i/26,a=(1-t)*(1-t),b=2*t*(1-t),d=t*t,x=a*x0+b*x1+d*x2,y=a*y0+b*y1+d*y2,w=w0+(w1-w0)*t;c.fillStyle='#5d3517';c.beginPath();c.arc(x,y,w,0,7);c.fill();c.fillStyle='#8a5529';c.beginPath();c.arc(x-w*.25,y,w*.55,0,7);c.fill()}}
  bough(W*.5,H-50,W*.47,H*.72,W*.505,H*.52,19,12);bough(W*.44,H-46,W*.48,H-62,W*.5,H-90,7,14);bough(W*.57,H-46,W*.52,H-62,W*.5,H-90,7,14)
  for(const [x,y,u,v] of [[.24,.40,.42,.52],[.76,.40,.58,.52],[.33,.27,.42,.40],[.67,.27,.58,.40],[.5,.18,.5,.35],[.22,.52,.36,.60],[.78,.52,.64,.60]])bough(W*.5,H*(.56+.04*(y>.45)),W*u,H*v,W*x,H*y,9,3)
  // Leaves in three tones, then fruit, then a few leaves over it.
  const spot=()=>{const t=next()*TAU,q=Math.sqrt(next());return [W*.5+W*.315*q*Math.cos(t),H*.385+H*.245*q*Math.sin(t)]}
  const leaf=()=>{const [x,y]=spot(),t=Math.atan2(y-H*.42,x-W*.5)+(next()-.5)*1.9,l=34+next()*22;petal(c,x,y,l+3,13,t,'#35592c');petal(c,x,y,l,11.5,t,['#5b8a40','#74a14e','#4c7a3a','#8fb35e'][next()*4|0]);c.strokeStyle='#b9c98455';c.lineWidth=1.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+l*.85*Math.cos(t),y+l*.85*Math.sin(t));c.stroke()}
  for(let i=0;i<235;i++)leaf()
  for(let i=0;i<30;i++){const t=i*2.4,q=Math.sqrt((i+.6)/30)*.9,x=W*.5+W*.285*q*Math.cos(t),y=H*.40+H*.215*q*Math.sin(t);c.fillStyle='#00000040';c.beginPath();c.ellipse(x+3,y+4,16,22,.12,0,7);c.fill();c.fillStyle=fruit;c.beginPath();c.ellipse(x,y,19,26,.12,0,7);c.fill();c.fillStyle=light;c.beginPath();c.ellipse(x-5,y-6,9,14,.12,0,7);c.fill();c.fillStyle='#4b3216';c.fillRect(x-1.5,y-26,3,7);petal(c,x,y-20,22,7,-.5+next()*4,'#3f6b2f')}
  for(let i=0;i<14;i++)leaf()
  for(let i=0;i<46;i++){const s=i%2?1:-1,x=W/2+s*(70+next()*160),y=H-44+next()*8;petal(c,x,y,24+next()*26,4,-pi/2+(next()-.5)*1.1,i%3?'#5a7a3c':'#33553a');if(i%5===0)for(let k=0;k<6;k++)petal(c,x+4,y-40,9,4,k*TAU/6,i%2?'#b5423c':'#33456b')}
 })})
 const lemons=orchard('#f2b92c','#ffe680',5077),anar=orchard('#cf4436','#f08a78',9203)
 const panel=(r,x,z,a,m,w=1.16,t=1.4,h=1.08)=>r.place(x,z,a,()=>r.wall(m,0,h,.009,w,t))
 // Printed cotton: cream with a flowered band down one edge, or with rows of small trees and a border at the hem.
 const cloth=(w,h,draw)=>stuff(0xffffff,{rough:.95,grain:'weave',two:true,map:texture(w,h,draw)})
 const bandCloth=cloth(256,1024,c=>{c.fillStyle='#fcecd0';c.fillRect(0,0,256,1024);c.fillStyle='#f5e8cd';c.fillRect(150,0,92,1024);c.fillStyle='#9d3a35';for(const x of [150,238])c.fillRect(x,0,4,1024);for(let i=0;i<13;i++){const y=40+i*79;for(let k=0;k<7;k++)petal(c,196,y,21,10,k*TAU/7,i%2?'#b5605a':'#66749a');c.fillStyle='#d9a441';c.beginPath();c.arc(196,y,6,0,7);c.fill();for(const s of [-1,1]){petal(c,196,y+39,26,7,pi/2+s*1.1,'#8aa276');petal(c,196,y+39,24,7,-pi/2+s*1.1,'#8aa276')}}c.fillStyle='#9d3a35';c.fillRect(0,996,256,8)})
 const treeCloth=cloth(512,2048,c=>{c.fillStyle='#fcecd0';c.fillRect(0,0,512,2048);for(let j=0;j<16;j++)for(let i=0;i<5;i++){const x=(i+(j%2?.5:0))*102+50,y=100+j*108;c.fillStyle='#7d4a3a';c.fillRect(x-2,y-22,4,26);for(let k=0;k<13;k++){const v=k/12,t=-pi/2+(k%2?1:-1)*(1.25-.9*v);petal(c,x,y-18-v*34,24-8*v,6.5,t,k%3?'#8f4246':'#6b5560')}petal(c,x,y-50,20,7,-pi/2,'#8f4246');for(const s of [-1,1])petal(c,x,y+2,15,4,s>0?-.3:pi+.3,'#6b5560')}
  c.fillStyle='#f7ebd2';c.fillRect(0,1830,512,170);for(const [y,k] of [[1826,'#8f4246'],[1842,'#5d6d96'],[1976,'#5d6d96'],[1992,'#8f4246']]){c.fillStyle=k;c.fillRect(0,y,512,6)}for(let i=0;i<7;i++){const x=36+i*73;bloom(c,x,1950,72,i%2?['#5d6d96','#8290b4']:['#8f4246','#b56a68']);petal(c,x+36,1952,44,8,-pi/2,'#8aa276')}})
 // Curtains at both sides of a window, on rings along a brass rod. The folds deepen and stand off toward the hem, clear of the stone sill.
 const drapes=(r,x,z,a,w,m,h0=.46)=>r.place(x,z,a,()=>{const L=.46,H=2.53-h0
  for(const s of [-1,1]){r.put(own('drape'+s+H.toFixed(2),()=>{const n=5,J=n*(FINE?8:5),I=FINE?7:4,rows=[],uv=[];for(let i=0;i<=I;i++){const t=i/I,row=[],deep=.016+.028*Math.pow(1-t,.6);for(let j=0;j<=J;j++){const u=j/J,p=u*n*TAU+s*1.3+.8*Math.sin(u*7+s*2+t)*(1-t);row.push([L*(u-.5)*(1+.05*Math.sin(t*3+s)),t*H,.085+.056*Math.min(1,(1-t)*1.6)+deep*Math.sin(p)*(.78+.22*Math.sin(u*11+s))]);uv.push(s>0?1-u:u,t)}rows.push(row)}const g=facing(skin(rows,false),0,0,1);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g}),m,s*(w/2+.11),h0,0,1,1,1)
   for(let i=0;i<6;i++)r.shape('curtainring',()=>new T.TorusGeometry(.021,.0035,4,FINE?12:8),r.M.brassy,s*(w/2+.11)+(i-2.5)*.082,2.526,.085,pi/2);r.ball(r.M.brassy,s*(w/2+.42),2.522,.085,.05);r.box(r.M.brassy,s*(w/2+.38),2.54,.045,.014,.014,.09)}
  r.put(r.unit.thin,r.M.brassy,-w/2-.42,2.547,.085,.022,w+.84,.022,0,0,-pi/2)})
 // A carved bracket under a beam or a shelf: its top is at h0, its straight back at x = 0, and it reaches l along x.
 const bracket=(r,m,x,h0,z,a,l=.42,t=.17,d=.15)=>r.shape('scroll'+[l,t,d].map(v=>v.toFixed(3)),()=>{const s=new T.Shape(),P=(u,v)=>[u*l,(v-1)*t];s.moveTo(...P(0,1));s.lineTo(...P(1,1));s.lineTo(...P(1,.80));s.bezierCurveTo(...P(1.02,.50),...P(.80,.44),...P(.72,.60));s.bezierCurveTo(...P(.70,.34),...P(.52,.20),...P(.40,.34));s.bezierCurveTo(...P(.36,.06),...P(.12,-.04),...P(0,.06));return moved(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:FINE?6:3}),0,0,-d/2)},m,x,h0,z,a)
 // A carved apron: a strip t deep that comes down at both ends in cusps, h0 is its top.
 const apron=(r,m,x,h0,z,w,t=.17,least=.035,d=.022,n=11)=>r.shape('apron'+[w,t,least,d,n].map(v=>v.toFixed(3)),()=>{const s=new T.Shape(),k=n*5;s.moveTo(-w/2,0);s.lineTo(w/2,0);for(let i=0;i<=k;i++){const u=1-2*i/k,q=Math.abs(u);s.lineTo(u*w/2,-(least+(t-least)*Math.pow(q,3.2)+.013*Math.abs(Math.sin(i/k*n*pi))))}return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false})},m,x,h0,z)
 // A flower of eight petals in low relief, facing +z.
 const rosette=(r,m,x,h,z,d=.12)=>r.shape('rosette'+d,()=>[...Array.from({length:8},(_,i)=>moved(new T.SphereGeometry(1,6,4).scale(d*.13,d*.22,d*.09),d*.29*Math.sin(i*pi/4),d*.29*Math.cos(i*pi/4),0,0,0,-i*pi/4)),new T.SphereGeometry(d*.13,8,5)],m,x,h-d*.5,z)
 // ---- Vessels with real rims and hollow insides.
 const loop=(r,m,x,h,z,d)=>{for(const s of [-1,1])r.shape('ear',()=>limb([[0,0,-.042],[.026,0,-.036],[.040,.004,0],[.026,0,.036],[0,0,.042]],[[.010,.010]],{round:true,side:[0,1,0]}),m,x+s*d/2,h,z,s>0?0:pi)}
 const drum=(d,t)=>{const q=d/2;return [[0,0],[q-.012,0],[q-.003,.004],[q,.014],[q,t-.012],[q+.008,t-.008],[q+.008,t],[q-.004,t],[q-.006,t-.02],[q-.006,.02],[0,.016]]}
 const stockpot=(r,x,h,z,d,t,m,lid=true,knob=r.M.black)=>{r.rest(x,h,z,d*1.35);r.turn(m,x,h,z,drum(d,t));loop(r,m,x,h+t*.80,z,d);if(lid){const q=d/2;r.turn(m,x,h+t,z,[[q+.006,0],[q+.007,.006],[q*.94,.012],[q*.7,.026],[q*.3,.036],[0,.038]]);r.turn(knob,x,h+t+.036,z,[[.009,0],[.008,.010],[.020,.016],[.022,.026],[.014,.034],[0,.036]])}}
 // A round-bellied vessel. s = 1 is 25 cm wide.
 const handi=(r,x,h,z,m,s=1)=>{r.rest(x,h,z,.32*s);r.turn(m,x,h,z,[[0,0],[.075,0],[.088,.008],[.118,.05],[.125,.095],[.112,.14],[.096,.160],[.112,.172],[.114,.180],[.106,.184],[.09,.196],[.05,.212],[.016,.218],[.010,.228],[.020,.238],[.020,.250],[.008,.262],[0,.264]],s)}
 const canister=(r,x,h,z,d,t,m=r.M.steel)=>{const q=d/2;r.turn(m,x,h,z,[[0,0],[q-.004,0],[q,.005],[q,t-.030],[q+.005,t-.028],[q+.005,t-.004],[q-.002,t],[q*.90,t],[q*.88,t-.006],[0,t-.005]]);for(const s of [-1,1]){r.box(m,x+s*(q+.004),h+t-.075,z,.008,.060,.022);r.box(m,x+s*(q+.009),h+t-.045,z,.006,.020,.030)}}
 // A glass jar of grain. The glass, the grain in it and the air above are one picture; the polish of the glass is real.
 const grains=(base,cols,size,seed)=>stuff(0xffffff,{rough:.07,map:texture(512,256,c=>{const next=dice(seed);c.fillStyle=base;c.fillRect(0,0,512,256);for(let i=0;i<5200/size;i++){const x=next()*512,y=62+next()*194,w=size*(.8+next()*.4);c.fillStyle='#00000055';c.beginPath();c.arc(x+1.2,y+1.6,w,0,7);c.fill();c.fillStyle=cols[next()*cols.length|0];c.beginPath();c.arc(x,y,w,0,7);c.fill();c.fillStyle='#ffffff38';c.beginPath();c.arc(x-w*.3,y-w*.35,w*.38,0,7);c.fill()}
  const g=c.createLinearGradient(0,0,0,60);g.addColorStop(0,'#7d8078');g.addColorStop(1,'#a9a99c');c.fillStyle=g;c.fillRect(0,0,512,60);c.fillStyle='#00000030';c.fillRect(0,60,512,4);for(const x of [40,210,300,470]){const s=c.createLinearGradient(x,0,x+34,0);s.addColorStop(0,'#fff0');s.addColorStop(.5,'#ffffff66');s.addColorStop(1,'#fff0');c.fillStyle=s;c.fillRect(x,0,34,256)}})})
 const GRAIN=[grains('#c88f1c',['#e8b93a','#f1cb58','#d9a42a'],4.2,31),grains('#4e6322',['#7c9437','#93a84c','#667d2c'],4,47),grains('#7e2c1c',['#a8432c','#bb573a','#8f3522'],4,59),grains('#b9a27c',['#e9dabb','#f3e8cf','#d7c39c'],5,71),grains('#8a5f34',['#b98a55','#cc9f69','#a1743f'],4.4,83),grains('#1f1c1b',['#38322f','#4a423e','#2a2523'],4.2,97),grains('#ae8a5a',['#dcbd8c','#e9cfa4','#c9a773'],7,113)]
 const JAR=[[0,0],[.074,0],[.084,.008],[.088,.03],[.088,.175],[.080,.200],[.064,.214],[.062,.232],[0,.234]]
 const glassJar=(r,x,h,z,i,s=1,tag=true)=>{r.put(own('jar',()=>{const g=new T.LatheGeometry(JAR.map(q=>new T.Vector2(...q)),20),p=g.attributes.position,u=g.attributes.uv;for(let k=0;k<p.count;k++)u.setY(k,p.getY(k)/.234);return g}),GRAIN[i%GRAIN.length],x,h,z,s,s,s,i*1.7);r.turn(r.M.steel,x,h+.226*s,z,[[.070,0],[.073,.004],[.073,.018],[.062,.024],[.02,.030],[0,.031]],s);r.ball(r.M.brassy,x,h+.254*s,z,.026*s)
  if(tag){r.box(r.M.paper,x+.012*s,h+.095*s,z+.093*s,.044*s,.075*s,.003,.1,-.05,.05);r.box(r.M.brassy,x+.008*s,h+.165*s,z+.089*s,.003,.055*s,.003,0,0,.25)}}
 // A wide bowl with a rolled rim, filled to a mound.
 const heap=(r,x,h,z,m,food,d=.34,up=.07)=>{const q=d/2;r.rest(x,h,z,d*1.2);r.turn(m,x,h,z,[[0,0],[q*.55,0],[q*.60,.006],[q*.88,.055],[q*.97,.095],[q*1.03,.100],[q*1.03,.106],[q*.94,.103],[q*.85,.070],[0,.068]]);if(food)r.dome(food,x,h+.078,z,d*.90,up)}
 // A deep pan with two ring handles; iron or copper.
 const pan=(r,x,h,z,d,m,food)=>{const q=d/2;r.turn(m,x,h,z,[[0,0],[q*.40,.004],[q*.72,d*.10],[q*.93,d*.22],[q,d*.31],[q*1.04,d*.315],[q*1.04,d*.33],[q*.97,d*.33],[q*.88,d*.215],[q*.68,d*.11],[q*.36,.024],[0,.02]]);if(food)r.disc(food,x,h+d*.23,z,d*.86)
  for(const s of [-1,1])r.shape('panring',()=>limb([[0,0,-.062],[.022,.020,-.056],[.040,.046,0],[.022,.020,.056],[0,0,.062]],[[.014,.014]],{round:true,side:[0,1,0]}),m,x+s*q*.98,h+d*.29,z,s>0?0:pi)}
 // A leafy plant with upright stems of paired leaves, in a pot of pink stone with a ring of petals.
 const zz=(r,x,z,h=1.15)=>r.place(x,z,6*r.luck(x,z,3),()=>{r.turn(pinkB,0,0,0,[[0,0],[.150,0],[.157,.012],[.157,.035],[.125,.055],[.130,.075],[.172,.17],[.188,.29],[.186,.325],[.208,.335],[.212,.365],[.205,.378],[.182,.375],[.176,.345],[0,.34]]);r.disc(r.M.soil,0,.350,0,.35);r.shape('potpetals',()=>Array.from({length:12},(_,i)=>moved(new T.SphereGeometry(1,6,5).scale(.030,.088,.014),.160*Math.sin(i*TAU/12),.175,.160*Math.cos(i*TAU/12),i*TAU/12,.30)),pinkB)
  const l=h-.36;for(let i=0;i<(FINE?13:7);i++){const t=i*2.4,q=Math.sqrt((i+.3)/13);r.shape('zz'+l.toFixed(2)+i%3,()=>{const L=l*(1.04-.13*(i%3)),at=v=>[0,L*v*(1-.06*v),.16*L*v*v],all=[limb([at(0),at(.5),at(1)],[[.020,.020],[.014,.014],[.007,.007]],{round:true,n:3})];for(let k=0;k<13;k++){const v=.20+.80*k/12;all.push(moved(blade(.155*(1.08-.45*v),.068,{bend:.25,fold:.16,peak:.4,n:2}),...at(v),k===12?0:(k%2?-1:1)*(pi/2-.2),k===12?.2:.72-.2*v))}return all},i%3?r.M.frond:r.M.blade,.075*q*Math.sin(t),.345,.075*q*Math.cos(t),t,.05+.24*q)}
  r.solid(0,0,.42,.42)})

 // Pictures of single places.
 const laneRose=stuff(0xffffff,{rough:.26,map:texture(256,256,c=>{c.fillStyle='#ece4d6';c.fillRect(0,0,256,256);for(const [q,k] of [[124,'#2b3f78'],[112,'#ece4d6'],[104,'#9a3b38']]){c.fillStyle=k;c.beginPath();c.arc(128,128,q,0,7);c.fill()}bloom(c,128,186,128,Object.assign(['#f4ead8','#ead9c0'],{line:'#9a3b38'}),3);c.fillStyle='#f4ead8';petal(c,128,186,62,10,.12,'#f4ead8');petal(c,128,186,62,10,pi-.12,'#f4ead8')})})
 const plainMat=stuff(0xffffff,{rough:1,grain:'pile',map:texture(780,480,c=>{c.fillStyle='#e4d7bd';c.fillRect(0,0,780,480);for(let j=0;j<480;j+=5)for(let i=0;i<780;i+=9){c.fillStyle=(i*7+j*13)%4?'#f1e6cf':'#d3c3a3';c.fillRect(i+(j%2?4:0),j,7,3.4)}c.strokeStyle='#7a2430';c.lineWidth=17;c.strokeRect(40,40,700,400)})})
 // Marble inlaid with a lotus on two winding stems, inside a thin line of pink stone.
 const lotusInlay=stuff(0xffffff,{rough:.24,map:texture(1024,528,c=>{const W=1024,H=528,next=dice(4021);c.fillStyle='#f0e8da';c.fillRect(0,0,W,H);for(let i=0;i<26;i++){c.strokeStyle=i%3?'#b9ab9630':'#a4968038';c.lineWidth=1+next()*3;let x=next()*W,y=-10;c.beginPath();c.moveTo(x,y);while(y<H){x+=(next()-.35)*46;y+=16+next()*24;c.lineTo(x,y)}c.stroke()}
  const line=(e,l,col)=>{const k=44;c.strokeStyle=col;c.lineWidth=l;c.beginPath();c.moveTo(e+k,e);c.lineTo(W-e-k,e);c.quadraticCurveTo(W-e-k,e+k,W-e,e+k);c.lineTo(W-e,H-e-k);c.quadraticCurveTo(W-e-k,H-e-k,W-e-k,H-e);c.lineTo(e+k,H-e);c.quadraticCurveTo(e+k,H-e-k,e,H-e-k);c.lineTo(e,e+k);c.quadraticCurveTo(e+k,e+k,e+k,e);c.stroke()};line(28,7,'#b9705c')
  const X=W/2,Y=H*.60;for(const s of [-1,1]){c.strokeStyle='#2c3f73';c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(X,Y);c.bezierCurveTo(X+s*60,Y+60,X+s*120,Y+30,X+s*160,Y-20);c.bezierCurveTo(X+s*200,Y-80,X+s*265,Y-70,X+s*262,Y-20);c.bezierCurveTo(X+s*258,Y+16,X+s*222,Y+4,X+s*232,Y-16);c.stroke();c.beginPath();c.moveTo(X+s*256,Y-46);c.bezierCurveTo(X+s*300,Y+10,X+s*340,Y+18,X+s*372,Y-26);c.bezierCurveTo(X+s*392,Y-52,X+s*410,Y-60,X+s*428,Y-54);c.stroke()
   for(const [u,v,l,t,k] of [[96,28,40,-1.0,0],[150,-6,42,1.0,1],[186,-66,46,-1.5,0],[214,-78,38,-.5,1],[322,8,44,1.1,0],[346,4,46,-1.3,1],[384,-40,40,-1.7,0],[428,-54,50,.35,1],[424,-54,44,-.8,0]])petal(c,X+s*u,Y+v,l,13,s>0?t:pi-t,k?'#2c3f73':'#8c2636')}
  bloom(c,X,Y+4,190,Object.assign(['#8c2636','#9a3040'],{line:'#f0e8da'}),3)})})
 // Pink stone pierced in rings of petals round a flower.
 const piercedStone=stuff(0xffffff,{rough:.7,bump:.004,map:texture(944,544,c=>{const W=944,H=544,X=W/2,Y=H/2;c.fillStyle='#c98d73';c.fillRect(0,0,W,H);for(let k=9;k>=1;k--){const q=k*58-16,n=k<2?10:k<4?18:36,l=48;for(let i=0;i<n;i++){const t=(i+(k%2?.5:0))*TAU/n,w=Math.min(17,TAU*q/n*.36);petal(c,X+q*Math.cos(t)-0,Y+q*Math.sin(t),l+4,w+3,t,'#e4ad92');petal(c,X+(q+2)*Math.cos(t),Y+(q+2)*Math.sin(t),l,w,t,'#260d07')}}c.fillStyle='#dba287';c.beginPath();c.arc(X,Y,22,0,7);c.fill();c.fillStyle='#c98d73';c.beginPath();c.arc(X,Y,12,0,7);c.fill()})})
 const hammered=stuff(0xffffff,{metal:.8,rough:.3,map:again(256,64,c=>{const next=dice(77);c.fillStyle='#b98a34';c.fillRect(0,0,256,64);for(let i=0;i<260;i++){const x=next()*256,y=next()*64,q=3+next()*3;c.fillStyle='#7d5a1c80';c.beginPath();c.arc(x+1,y+1,q,0,7);c.fill();c.fillStyle='#e6bd62';c.beginPath();c.arc(x,y,q*.8,0,7);c.fill()}})})
 const tomato=stuff(0xb3271c,{rough:.16})
 // A painted pond at first light: far trees, still water, lily pads and three lotuses.
 const pond=(c,W,H)=>{const next=dice(1213),grad=(y0,y1,...q)=>{const g=c.createLinearGradient(0,y0,0,y1);q.forEach((k,i)=>g.addColorStop(i/(q.length-1),k));return g};c.fillStyle=grad(0,H*.34,'#8fa6b4','#cfc6b4','#eed2ab');c.fillRect(0,0,W,H);for(let i=0;i<26;i++){c.fillStyle='#fff0d828';c.beginPath();c.ellipse(next()*W,H*(.03+next()*.22),W*(.05+next()*.12),H*.018,0,0,7);c.fill()}
  c.fillStyle='#8d9a94';c.beginPath();c.moveTo(0,H*.32);for(let i=0;i<=20;i++)c.lineTo(W*i/20,H*(.285-.035*Math.sin(i*.9)*Math.sin(i*.35)));c.lineTo(W,H*.4);c.lineTo(0,H*.4);c.fill()
  c.fillStyle=grad(H*.36,H,'#e2dcc0','#a4bcb0','#648c86','#47706c');c.fillRect(0,H*.36,W,H*.64)
  for(let i=0;i<170;i++){const x=next()*W,e=Math.abs(x/W-.5),y=H*(.345-.11*next()*(e+.25)),q=H*(.020+.035*next()*(e+.4));c.fillStyle=['#3f5a33','#57723c','#74893f','#2f4a2c'][i%4];c.beginPath();c.ellipse(x,y,q*1.2,q,0,0,7);c.fill()}c.fillStyle='#7f9150';c.fillRect(0,H*.355,W,H*.022)
  for(let i=0;i<120;i++){c.fillStyle=i%2?'#e9e2c430':'#1f3d3c38';c.fillRect(next()*W,H*(.40+next()*.6),W*(.03+next()*.09),1.6)}
  const pad=(x,y,s)=>{c.fillStyle='#1c3a2c90';c.beginPath();c.ellipse(x,y+s*.10,s*1.02,s*.36,0,0,7);c.fill();c.fillStyle='#6c9a58';c.beginPath();c.ellipse(x,y,s,s*.34,0,.35,6.1);c.lineTo(x,y);c.fill();c.strokeStyle='#86a765';c.lineWidth=1.2;for(let k=0;k<9;k++){const t=.5+k*.66;c.beginPath();c.moveTo(x,y);c.lineTo(x+s*.92*Math.cos(t),y+s*.31*Math.sin(t));c.stroke()}}
  for(let i=0;i<26;i++){const v=i/25;pad(W*((i*.377+.05)%1),H*(.50+.46*v),W*(.028+.062*v))}
  const lotusAt=(x,y,s)=>{c.strokeStyle='#4f6f3c';c.lineWidth=s*.06;c.beginPath();c.moveTo(x,y);c.lineTo(x+s*.05,y+s*.9);c.stroke();bloom(c,x,y,s,Object.assign(['#ffdada','#f9bfc6','#f0a0ae','#e58c9e'],{line:'#b2566a'}),4);c.fillStyle='#e6b944';c.beginPath();c.ellipse(x,y-s*.42,s*.12,s*.07,0,0,7);c.fill();bloom(c,x,y+s*.02,s*.62,Object.assign(['#fad4d3','#f2b2b9'],{line:'#c46f80'}),2)}
  for(const [x,y,s] of [[.12,.56,.10],[.36,.50,.10],[.90,.52,.09]]){c.strokeStyle='#4f6f3c';c.lineWidth=2;c.beginPath();c.moveTo(W*x,H*y);c.lineTo(W*x,H*(y+.2));c.stroke();bloom(c,W*x,H*y,H*s,['#e7909c','#d87787'],1)}
  lotusAt(W*.24,H*.68,H*.26);lotusAt(W*.80,H*.62,H*.24);lotusAt(W*.56,H*.90,H*.40)}
 // A soap bottle of marble with a brass pump.
 const soap=(r,x,h,z)=>{r.rest(x,h,z,.11);r.turn(marbleB,x,h,z,[[0,0],[.033,0],[.036,.004],[.036,.116],[.032,.121],[0,.122]]);r.shape('pump',()=>[spun([[.001,0],[.016,0],[.016,.016],[.007,.020],[.007,.050],[.015,.052],[.015,.062],[.001,.064]]),limb([[0,.056,0],[0,.057,-.035],[0,.048,-.050]],[[.009,.009]],{round:true})],r.M.brassy,x,h+.121,z)}
 // A bell of pierced brass round a warm glass, on a chain from a rose at the ceiling.
 const bell=(r,x,z)=>r.place(x,z,0,()=>{const h=r.hang-1.12,B=1.42,wide=v=>.150-.030*v-.095*Math.pow(v,3.4),{M}=r,big=g=>[g].flat().map(q=>q.scale(B,B,B)),shape=(k,g,...q)=>r.shape(k,()=>/^bell/.test(k)?big(g()):g(),...q);shape('bellglass',()=>spun([[.001,.02],[.120,.02],[.128,.03],...[.15,.35,.55,.75,.92].map(v=>[wide(v)-.012,.03+.27*v]),[.001,.30]]),M.cove,0,h,0)
  shape('belllattice',()=>[-1,1].flatMap(s=>Array.from({length:FINE?11:7},(_,i)=>limb([0,.25,.5,.75,1].map(v=>{const t=i*TAU/(FINE?11:7)+s*v*1.25,q=wide(v);return [q*Math.sin(t),.03+.27*v,q*Math.cos(t)]}),[[.013,.006]],{side:[0,1,0],n:4}))),M.brassy,0,h,0)
  shape('bellrims',()=>[spun([[.140,0],[.162,.002],[.166,.012],[.156,.022],[.152,.050],[.140,.050]]),spun([[.130,.125],[.147,.127],[.147,.139],[.130,.141]]),spun([[.034,.290],[.060,.288],[.058,.305],[.030,.325],[.014,.345],[.012,.375],[.022,.385],[.001,.398]])],M.brassy,0,h,0);r.rod(M.bronze,0,h+.54,0,.012,.56);for(let i=0;i<9;i++)shape('link',()=>new T.TorusGeometry(.017,.0045,4,8).scale(.72,1.35,1),M.brassy,0,h+.555+i*.060,0,i%2?pi/2:0)
  shape('ceilingrose',()=>[...Array.from({length:12},(_,i)=>moved(new T.SphereGeometry(1,6,4).scale(.030,.012,.080),.095*Math.sin(i*TAU/12),0,.095*Math.cos(i*TAU/12),i*TAU/12)),spun([[.001,-.035],[.030,-.030],[.045,-.010],[.050,.004],[.001,.004]])],M.pink,0,r.hang-.014,0)})

 room({id:'bhojnalay',name:'Bhojnalay',english:'Dining hall',b:'w',f:0,rect:[49.07,-26,58.07,-.69],stand:[54.96,-1.15],look:[52.9,-20],
  about:'Pilgrims and visitors sit together here for simple vegetarian meals served before sunset.'},r=>{
  const {M,box,rod,disc,shape,top,slab,foot,luck}=r
  // The 24 tables and their chairs, where the plan draws them. Chairs: a rounded frame with fine cane in the back and in the seat.
  const chair=(x,z,a)=>r.place(x+.035*luck(x,z),z,a+.10*luck(x,z,2),()=>{r.place(0,-.05*Math.max(0,luck(x,z,4)),0,()=>{
   shape('hallposts',()=>both(s=>[limb([[s*.196,0,-.240],[s*.198,.24,-.202],[s*.200,.43,-.196],[s*.203,.62,-.214],[s*.203,.81,-.245]],[[.030,.032],[.034,.038],[.036,.040],[.034,.034],[.034,.030]],{n:4}),limb([[s*.200,0,.186],[s*.198,.43,.178]],[[.026,.026],[.038,.038]])]),M.table)
   shape('halltop',()=>[limb([[-.203,.80,-.243],[-.198,.868,-.254],[-.150,.900,-.264],[0,.910,-.274],[.150,.900,-.264],[.198,.868,-.254],[.203,.80,-.243]],[[.030,.036],[.030,.046],[.030,.052],[.030,.046],[.030,.036]],{side:[0,0,1],n:FINE?12:6}),limb([[-.19,.510,-.205],[0,.510,-.215],[.19,.510,-.205]],[[.024,.040]],{side:[0,0,1],n:2}),limb([[-.19,.425,.178],[.19,.425,.178]],[[.040,.040]],{side:[0,0,1]}),limb([[-.19,.425,-.192],[.19,.425,-.192]],[[.036,.040]],{side:[0,0,1]}),limb([[-.19,.215,-.005],[.19,.215,-.005]],[[.018,.026]],{side:[0,0,1]})],M.table)
   shape('hallsides',()=>both(s=>[limb([[s*.198,.425,-.19],[s*.196,.425,.18]],[[.040,.040]]),limb([[s*.196,.215,-.2],[s*.199,.215,.18]],[[.018,.028]])]),M.table)
   r.put(own('hallback',()=>{const rows=[],uv=[];for(let i=0;i<=3;i++){const t=i/3,y=.522+.366*t,row=[];for(let j=0;j<=4;j++){const u=j/4-.5;row.push([u*.376*(t>.99?.93:1),y,-.206-.052*t-.012*(1-4*u*u)]);uv.push(u+.5,t)}rows.push(row)}const g=facing(skin(rows,false),0,0,1);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g}),fineCane,0,0,0,1,1,1)
   r.floor(fineCane,0,.441,-.007,.364,.336)
   for(const s of [-1,1]){foot(s*.196,-.240,.032);foot(s*.20,.186,.028)}})})
  // A table stands on two panelled ends with a plinth and a cap. Its top is dark and polished.
  const board4=(x,z,w,d)=>r.place(x,z,0,()=>{
   top(polished,0,.713,0,w,.052,d,'lipped')
   for(const j of [-1,1])slab(M.table,0,.628,j*(d/2-.085),w-.20,.086,.024)
   for(const i of [-1,1]){slab(M.table,i*(w/2-.09),.628,0,.024,.086,d-.19);r.place(i*(w/2-.25),0,0,()=>{slab(M.table,0,.06,0,.13,.59,d*.60);slab(M.table,0,0,0,.18,.07,d*.68,0,0,.010);slab(M.table,0,.645,0,.18,.066,d*.68,0,0,.010)
    for(const s of [-1,1])r.place(s*.065,0,s*pi/2,()=>r.field(M.table,0,.12,0,d*.46,.46,.014))
    r.shade(0,0,.12,d*.7);for(const j of [-1,1])foot(0,j*d*.32,.17,.10)})}
   slab(M.table,0,.18,0,w-.56,.085,.036,0,0,.007)})
  for(let j=0;j<8;j++)for(const x of [50.56,53.42,56.5]){const z=-20.98+2.656*j;board4(x,z,1.6,1.04);r.shade(x,z,1.7,1.7);for(const u of [-.33,.33])for(const s of [-1,1])chair(x+u,z+s*.78,s>0?pi:0)}
  board4(53.5,-24.62,4,.62);r.shade(53.5,-24.62,4,.6)
  // The way down the hall: a band of inlaid stone along both sides, closed at the ends, with small lotus roses between them.
  {const x0=54.40,x1=55.52,z0=-22.35,z1=-1.42,w=.16;for(const x of [x0,x1])box(M.inlayF,x,.0030,(z0+z1)/2,w,.004,z1-z0+w);for(const z of [z0,z1])box(M.inlayF,(x0+x1)/2,.0026,z,x1-x0-w,.004,w)
   for(const z of [-4.55,-9.86,-15.17,-20.48])r.floor(laneRose,(x0+x1)/2,.0072,z,.66,.66)}
  // Places laid on the 24 tables.
  for(let j=0;j<8;j++)for(const x of [50.56,53.42,56.5]){
   const z=-20.98+2.656*j
   for(const u of [-.36,.33])for(const s of [-1,1])thali(r,x+u,.766,z+s*.3,(s<0?pi:0)+(meals()-.5)*.5)
   jug(r,x-.04,.766,z);r.turn(M.steel,x+.25,.766,z,BOWL,1.6);disc(FOOD.dal,x+.25,.812,z,.115)
  }
  // The serving table: rice, dal, vegetables, rotli and spare thalis.
  const h=.766,z=-24.62
  stockpot(r,51.95,h,z,.4,.3,M.steel);stockpot(r,52.5,h,z,.36,.26,M.brassy,false);disc(FOOD.dal,52.5,h+.225,z,.34);ladle(r,52.52,h+.262,z+.1,.5)
  stockpot(r,53.02,h,z,.36,.24,M.steel,false);disc(FOOD.sabzi,53.02,h+.205,z,.34);ladle(r,53.02,h+.243,z+.1,-.4)
  heap(r,53.62,h,z,M.brassy,FOOD.rice,.46,.10);ladle(r,53.72,h+.185,z+.06,.9)
  stockpot(r,54.22,h,z,.34,.14,M.steel);for(let i=0;i<9;i++)r.turn(M.steel,54.68,h+i*.009,z,PLATE)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)r.turn(M.steel,55.02+i*.085,h,z-.1+j*.1,CUP)
  for(const x of [52.25,53.3])jug(r,x,h,z+.2)
  // Hand washing on the east wall beyond the tables.
  glazed(r,58.07,-23.85,-pi/2,2.5,1.45)
  for(const q of [-24.55,-23.85,-23.15]){r.basin(58.07,q,-pi/2);glass(r,58.07,1.14,q,-pi/2,.44,.52);soap(r,57.98,.843,q+.20)}
  r.sign(58.07,2.05,-23.85,-pi/2,'हाथ धोइए','Wash your hands',1.5)
  r.towel(58.07,1.3,-22.45,-pi/2,M.sage)
  // Boiled drinking water on the west wall.
  r.table(49.42,-23.2,pi/2,1.5,.6,.78,marbleB,M.teak)
  for(const q of [-23.62,-23.08]){handi(r,49.36,.78,q,M.brassy,1.75);box(M.brassy,49.57,.87,q,.06,.03,.03);r.turn(M.steel,49.63,.781,q,CUP)}
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)r.turn(M.steel,49.34+j*.11,.781,-22.72+i*.1,CUP)
  r.sign(49.07,1.75,-23.2,pi/2,'उबला हुआ पानी','Boiled drinking water',1.5)
  // Boards on the south wall between the two doors.
  r.frame(52.2,1.15,-.69,pi,1.5,1.05,words('#7a2320','#fbf3df',[['आज का भोजन',.14,.16],['Rotli, dal, rice',.09,.36],['Green vegetable, chaas',.09,.49],['Navkarsi  8:00 to 9:30',.08,.66],['Lunch  11:30 to 1:30',.08,.77],['Chauvihar  5:00 to sunset',.08,.88]]))
  r.frame(55.0,1.35,-.69,pi,1.5,.7,words('#f3e6c8','#7a2430',[['जय जिनेन्द्र',.27,.34],['Take only what you will eat',.12,.68],['Leave no food on the plate',.12,.84]],'#9c3b1c'))
  r.clock(53.6,2.75,-.69,pi)
  zz(r,51.0,-1.14,1.05);zz(r,56.2,-1.14,1.05);zz(r,57.66,-25.42,1.10);zz(r,57.68,-21.95,1.0)
  // Fruit trees painted on the plaster, with a lamp between two of them.
  for(const [i,q] of [-21.3,-17.25,-13.2,-9.15,-5.1].entries())panel(r,49.07,q,pi/2,i%2?anar:lemons)
  for(const [i,[q,w]] of [[-19.7,1.16],[-15.45,1.10],[-10.75,1.16],[-4.9,1.0],[-1.42,1.0]].entries())panel(r,58.07,q,-pi/2,i%2?anar:lemons,w,1.4)
  for(const q of [-19.3,-15.2,-11.15,-7.1,-3.1])r.sconce(49.07,2.32,q,pi/2);for(const [q,v] of [[-21.4,2.32],[-18.2,2.32],[-13.58,2.80],[-6.61,2.80],[-3.2,2.80]])r.sconce(58.07,v,q,-pi/2)
  // Teak beams across the hall, each on two carved brackets, and brass bells on chains between them.
  for(const q of [-21.9,-19.45,-17.1,-14.45,-11.75,-9.2,-6.4,-4.75,-1.75]){slab(M.teak,53.57,r.hang-.25,q,8.96,.23,.20,0,0,.012);for(const s of [-1,1])bracket(r,M.teak,53.57+s*4.44,r.hang-.25,q,s>0?pi:0,.52,.17,.15)}
  for(const q of [-5.55,-7.8,-12.95,-18.3])bell(r,53.5,q)
  for(const [q,w] of [[-13.58,1.8],[-6.61,1.5],[-3.2,1.5]])drapes(r,58.07,q,-pi/2,w,bandCloth)
  for(const q of [-23.2,-18.3,-13,-7.7,-3])for(const x of [51.15,55.9])r.fan(x,q)
 })

 room({id:'kitchen',name:'Kitchen',english:'Community kitchen',b:'w',f:0,rect:[49.07,-32,58.07,-26],stand:[54.7,-26.65],look:[50.5,-30.2],
  about:'Large burners, wide vessels and a steel work island let volunteers cook for the whole dining hall.'},r=>{
  const {M,box,rod,disc,ball,tube,slab,shape}=r,granite=stuff(0x6a6764,{grain:'marble',rough:.24}),flame=stuff(0x4a9bff,{glow:1})
  // Tiled walls. Nothing is tiled above the sill where there is a window.
  glazed(r,49.49,-32,0,.84,1.6);glazed(r,52.07,-32,0,1.3,1.6);glazed(r,54.22,-32,0,1.0,1.6)
  glazed(r,50.66,-32,0,1.5,.88);glazed(r,53.22,-32,0,1.0,.88)
  glazed(r,49.07,-28.45,pi/2,4.9,1.6)
  glazed(r,58.07,-28.0,-pi/2,2.1,1.6);glazed(r,58.07,-30.0,-pi/2,1.82,.88);glazed(r,58.07,-26.45,-pi/2,.9,1.6)
  // Low stone platform with three large gas burners under a hood.
  for(const q of [-29.90,-28.93,-27.91,-26.94])slab(granite,49.50,0,q,.76,.47,.13)
  slab(granite,49.52,.47,-28.42,.88,.07,3.2,0,0,.008);r.solid(49.52,-28.42,.88,3.2)
  tube(M.brassy,[[49.13,.40,-26.95],[49.13,.40,-28.4],[49.13,.40,-29.9]],.012)
  for(const [i,q] of [-29.4,-28.42,-27.44].entries()){
   shape('burner',()=>[spun([[.001,0],[.14,0],[.15,.012],[.12,.034],[.085,.044],[.001,.044]]),...Array.from({length:4},(_,k)=>moved(limb([[.055,.050,0],[.17,.105,0],[.215,.108,0],[.225,0,0]],[[.022,.018]],{side:[0,0,1],n:6}),0,0,0,k*pi/2+pi/4)),new T.TorusGeometry(.19,.009,5,20).rotateX(pi/2).translate(0,.092,0)],M.iron,49.55,.54,q)
   for(let k=0;k<10;k++){const t=k*pi/5;r.taper(flame,49.55+.105*Math.sin(t),.578,q+.105*Math.cos(t),.024,.052)}
   rod(M.chrome,49.945,.505,q,.045,.03,0,-pi/2);rod(M.brassy,49.13,.36,q,.03,.09)
   if(i===1){pan(r,49.55,.652,q,.62,M.copper,FOOD.dal);tube(M.steel,[[49.52,.81,q],[49.66,.98,q+.05],[49.76,1.14,q+.09]],.009);ball(M.teak,49.765,1.12,q+.092,.03,.07,.03)}
   else stockpot(r,49.55,.652,q,i?.54:.60,i?.38:.42,M.steel,!i)
  }
  // Hood: a rim of beaten brass, two sloping steps of brushed steel and a duct with navy bands.
  {const W=3.3,slope=(k,w0,d0,w1,d1,t,h)=>r.place(49.075,-28.42,pi/2,()=>shape('hood'+k,()=>{const a=[[-w0/2,0,0],[-w0/2,0,d0],[w0/2,0,d0],[w0/2,0,0]],b=[[-w1/2,t,0],[-w1/2,t,d1],[w1/2,t,d1],[w1/2,t,0]];return [facing(skin([[a[1],a[2]],[b[1],b[2]]],false),0,1,1),facing(skin([[a[0],a[1]],[b[0],b[1]]],false),-1,0,0),facing(skin([[a[2],a[3]],[b[2],b[3]]],false),1,0,0),facing(skin([[b[0],b[1]],[b[3],b[2]]],false),0,1,0)]},M.steel,0,h,0))
   box(M.brassy,49.565,1.98,-28.42,.98,.10,W);for(const [x,z,a,w] of [[50.057,-28.42,pi/2,W],[49.565,-28.42-W/2-.002,pi,.98],[49.565,-28.42+W/2+.002,0,.98]])r.place(x,z,a,()=>r.put(own('beaten'+w,()=>{const g=new T.PlaneGeometry(w,.094),u=g.attributes.uv;for(let i=0;i<4;i++)u.setX(i,u.getX(i)*w/.376);return g}),hammered,0,2.03,0,1,1,1));box(M.steel,49.56,2.08,-28.42,.96,.012,W-.03);slope('a',W-.10,.92,W-.34,.74,.20,2.09);box(M.steel,49.44,2.29,-28.42,.72,.012,W-.36);slope('b',W-.62,.62,W-.86,.50,.18,2.30);slope('c',W-.90,.48,.72,.40,.05,2.48)
   box(M.dark,49.55,1.976,-28.42,.86,.006,W-.14);box(M.steel,49.275,2.50,-28.42,.40,r.hang-2.47,.64);for(const q of [2.78,3.12])box(navy,49.278,q,-28.42,.41,.028,.65)}
  // Counter on the north wall: steel doors under dark stone, a sink, plates of flour and grain and the rotli griddle.
  box(M.grey,52.2,.08,-31.72,4.6,.68,.5);box(M.dark,52.2,0,-31.75,4.5,.08,.44);slab(granite,52.2,.76,-31.66,4.68,.05,.68,0,0,.008)
  for(let i=0;i<6;i++){const x=50.32+i*.767;slab(M.steel,x,.095,-31.462,.752,.65,.022);box(M.black,x+.26,.44,-31.4505,.034,.17,.003);box(M.chrome,x+.279,.44,-31.449,.004,.17,.004)}
  r.solid(52.2,-31.66,4.68,.68)
  box(M.steel,50.66,.81,-31.66,1.1,.012,.52);for(const x of [50.4,50.92]){box(M.dark,x,.823,-31.64,.42,.003,.36);rod(M.chrome,x,.826,-31.64,.05,.003);rod(M.chrome,x,.81,-31.92,.03,.24);tube(M.chrome,[[x,1.04,-31.92],[x,1.08,-31.84],[x,1.02,-31.74]],.012)}
  for(const [x,q,f] of [[51.55,-31.62,GRAIN[0]],[52.18,-31.66,GRAIN[3]],[52.82,-31.62,FOOD.rice]]){r.rest(x,.81,q,.38);r.turn(M.brassy,x,.81,q,PLATE,1.15);r.dome(f,x,.818,q,.25,.03)}
  slab(M.black,53.85,.81,-31.64,1.3,.075,.50,0,0,.010);for(const [x,q] of [[53.62,-31.66],[54.08,-31.62]])r.put(r.unit.rod,FOOD.rotli,x,.886,q,.24,.004,.24)
  for(const x of [53.4,53.85,54.3])rod(M.chrome,x,.848,-31.388,.040,.026,pi/2)
  // Two teak shelves on brackets: grain in glass jars, copper and steel below.
  for(const h of [1.33,1.80]){slab(M.teak,52.07,h,-31.845,1.20,.034,.29,0,0,.008);for(const s of [-1,1])bracket(r,M.teak,52.07+s*.50,h,-31.99,-pi/2,.24,.15,.045)}
  for(let i=0;i<5;i++)glassJar(r,51.61+i*.23,1.834,-31.84,[0,1,3,2,4][i],1.05,false)
  handi(r,51.66,1.364,-31.84,M.copper,1.0);handi(r,51.98,1.364,-31.83,M.copper,.74);canister(r,52.27,1.364,-31.84,.14,.20);canister(r,52.48,1.364,-31.84,.14,.20)
  // Steel work island on round legs: brass bowls on top, large pots below.
  r.place(52.4,-29.3,0,()=>{for(const i of [-1,1])for(const j of [-1,1])r.turn(M.steel,i*.90,0,j*.35,[[.001,0],[.040,0],[.040,.012],[.026,.018],[.0235,.05],[.0235,.82],[.001,.82]]),r.foot(i*.90,j*.35,.07)
   slab(M.steel,0,.80,0,1.95,.045,.86,0,0,.008);slab(M.steel,0,.22,0,1.80,.030,.70,0,0,.006);r.solid(0,0,1.95,.86)
   heap(r,-.66,.845,-.04,M.brassy,FOOD.rice,.40,.115);heap(r,-.20,.845,.04,M.brassy,GRAIN[0],.36,.05);heap(r,.22,.845,-.05,M.brassy,GRAIN[1],.33,.045);heap(r,.66,.845,.02,M.brassy,null,.40)
   for(let i=0;i<16;i++){const q=i<9?.115:i<14?.065:.0,t=i*2.4;r.shape('tomato',()=>spun([[.001,.004],[.02,0],[.036,.014],[.041,.032],[.034,.052],[.018,.060],[.006,.056],[.001,.052]]),tomato,.66+q*Math.sin(t),.915+(i<9?0:i<14?.046:.085),.02+q*Math.cos(t))}
   stockpot(r,-.58,.25,0,.40,.30,M.copper);stockpot(r,-.02,.25,0,.40,.28,M.steel);stockpot(r,.55,.25,0,.40,.30,M.steel)})
  // Cutting counter under the east window.
  r.table(57.72,-29.95,-pi/2,1.7,.65,.82,M.steel,M.steel)
  heap(r,57.72,.821,-30.55,M.jute,GRAIN[1],.42,.06);heap(r,57.72,.821,-29.95,M.jute,null,.42);heap(r,57.72,.821,-29.35,M.jute,FOOD.sabzi,.42,.08);for(let i=0;i<12;i++)ball(tomato,57.72+Math.sin(i*2.4)*(.03+i*.010),.90+(i<4?.05:0),-29.95+Math.cos(i*2.4)*(.03+i*.010),.08,.068,.08)
  // Refrigerator.
  r.place(57.72,-28.3,-pi/2,()=>{slab(M.steel,0,.05,-.02,.78,1.75,.62,0,0,.012);box(M.dark,0,0,0,.72,.05,.6);for(const [h,t] of [[.07,1.13],[1.225,.555]]){slab(M.steel,0,h,.318,.77,t,.045,0,0,.010);r.pull(-.31,h+(h<1?t-.38:.06),.341,.30,M.chrome)}r.solid(0,0,.78,.70)})
  // Rack of vessels beside the opening to the dining hall.
  r.shelf(56.86,-26.24,pi,1.9,1.95,.42,3,M.steel,(y,w,i)=>{for(let k=0;k<(i===0?3:5);k++){const u=-w/2+w*(k+.5)/(i===0?3:5);if(i===0)stockpot(r,u,y,0,.40,.34,M.steel);else if(i===1)k%2?handi(r,u,y,0,M.brassy,1.1):stockpot(r,u,y,0,.26,.22,M.steel);else for(let n=0;n<6;n++)r.turn(M.steel,u,y+n*.010,0,PLATE)}})
  for(let i=0;i<5;i++)i%2?handi(r,56.14+i*.36,1.955,-26.26,M.copper,1.05):stockpot(r,56.14+i*.36,1.955,-26.26,.27,.2,M.steel)
  // Grinder near the east side.
  r.place(57.75,-27.2,-pi/2,()=>{slab(M.wine,0,0,0,.46,.5,.46,0,0,.02);canister(r,0,.5,0,.36,.32);r.turn(M.dark,0,.815,0,[[.05,0],[.05,.05],[.03,.07],[0,.075]]);r.solid(0,0,.46,.46)})
  r.sign(58.07,2.5,-31.55,-pi/2,'W.C.','',.7)
  r.sign(56.86,2.2,-26,pi,'રસોડું','Please remove footwear',1.3)
  r.frame(58.07,1.75,-27.6,-pi/2,.8,.55,words('#f3e6c8','#7a2430',[['Jain kitchen',.17,.22],['Filter all water',.13,.47],['No root vegetables',.13,.66],['Finish before sunset',.13,.85]],'#9c3b1c'))
  r.sconce(52.07,2.45,-32,0);r.sconce(54.22,2.45,-32,0);r.tubeLight(58.07,2.75,-28.2,-pi/2)
  r.fan(51.35,-27.6);r.fan(55.6,-29.2)
 })

 room({id:'storage',name:'Storage',english:'Grain and provisions store',b:'w',f:0,rect:[45.03,-32,48.92,-26],stand:[47.75,-27.15],look:[45.6,-30.3],
  about:'Grain, pulses, spices and oil are kept dry here, raised off the floor and in closed containers.'},r=>{
  const {M,box,rod,disc,slab,shape}=r
  // Shelves for the store: steel tins below and on top, three rows of glass jars between them.
  const JARS=[[6,0,1,4,3],[5,3,0,1,6],[0,1,2,3,4]],stock=n0=>(y,w,i)=>{const n=5;for(let k=0;k<n;k++){const u=-w/2+w*(k+.5)/n,e=.012*r.luck(k,i,n0);if(i===0)canister(r,u,y,e,.27-.012*k,.35-.012*k);else if(i===4){if(k<4)canister(r,-w/2+w*(k+.5)/4,y,e,.25-.014*k,.29-.018*k)}else glassJar(r,u,y,e,JARS[(i-1+n0)%3][k],1.36-.05*(k%3))}}
  for(const [q,n] of [[-30.42,0],[-28.64,1]]){r.shelf(45.27,q,pi/2,1.76,2.50,.44,5,M.teak,stock(n));r.place(45.27,q,pi/2,()=>{slab(M.teak,0,2.36,.215,1.70,.13,.022);r.shape('storecornice',()=>body(rect(1.86,.52,.006),[[.05,-.05],[.045,-.03],[.03,-.02],[.026,0],[.012,.014],[.004,.022],[0,.036],[.004,.044],[0,.044,.001]]),M.teak,0,2.50,.01)})}
  // The rail and the ladder that rolls along it.
  rod(M.brassy,45.555,2.30,-31.24,.026,3.44,pi/2);for(const q of [-31.24,-30.42,-29.53,-28.64,-27.84]){r.ball(M.brassy,45.555,2.28,q,.044);box(M.brassy,45.525,2.288,q,.06,.022,.022)}
  {const at=t=>[46.03-.40*t,.055+2.33*t];for(const q of [-29.75,-29.31]){shape('stile',()=>limb([[...at(0),0],[...at(1),0]],[[.040,.080]],{side:[0,0,1]}),M.teak,0,0,q);shape('ladderhook',()=>[new T.TorusGeometry(.036,.008,6,16),limb([[.02,-.03,0],[.06,-.10,0]],[[.02,.008]],{side:[0,0,1]})],M.brassy,45.585,2.352,q+.026);shape('ladderwheel',()=>[new T.TorusGeometry(.044,.010,6,18),new T.CylinderGeometry(.018,.018,.026,8).rotateX(pi/2),...[0,1,2].map(i=>limb([[-.04*Math.cos(i*pi/3),-.04*Math.sin(i*pi/3),0],[.04*Math.cos(i*pi/3),.04*Math.sin(i*pi/3),0]],[[.007,.007]],{side:[0,0,1]}))],M.brassy,46.035,.054,q+(q<-29.5?-.030:.030))}
   for(let i=1;i<9;i++){const [x,y]=at(i/9);slab(M.teak,x,y,-29.53,.085,.030,.42)}}
  r.solid(45.82,-29.53,.46,.5,false)
  r.shelf(48.69,-28.55,-pi/2,1.7,2.0,.42,4,M.teak,(y,w,i)=>{for(let k=0;k<6;k++){const u=-w/2+w*(k+.5)/6;i%3===0?canister(r,u,y,0,.22,.30):glassJar(r,u,y,0,k+i*2,1.2)}})
  // Sacks of grain and flour on wooden pallets, sewn at both ends and soft at the corners.
  const pallet=(x,z,w,d)=>{for(const i of [-1,0,1])slab(M.pale,x+i*(w/2-.07),0,z,.12,.075,d);for(let i=0;i<5;i++)slab(M.pale,x,.075,z-d/2+.07+i*(d-.14)/4,w,.025,.115);r.solid(x,z,w,d)}
  const sack=(x,h,z,a,m=M.jute)=>{shape('sack',()=>{const g=cushion(.70,.50,.235,{c:.05,low:.46,crown:.34,pinch:.09,warp:([p,y,q])=>[p,y+.010*Math.sin(p*13+q*9)*Math.sin(q*15),q+.012*Math.sin(p*11)]});return g},m,x,h,z,a)}
  pallet(46.62,-31.6,2.10,.66)
  for(const [i,all] of [[M.wool,M.jute,M.jute],[M.jute,M.jute,M.wool],[M.jute,M.wool]].entries())for(const [j,m] of all.entries())sack(45.94+i*.685,.098+j*.205,-31.6,((i+j)%2?.05:-.04)+.05*r.luck(i,j),m)
  pallet(46.05,-26.42,1.4,.72)
  for(let i=0;i<2;i++)for(let j=0;j<4-i*2;j++)sack(45.72+i*.67,.098+j*.205,-26.42,j%2?.07:-.05,j%2?M.wool:M.jute)
  // Big tins with clamped lids.
  for(const x of [47.15,47.68,48.21]){canister(r,x,0,-26.33,.48,.84);r.solid(x,-26.33,.5,.5)}
  // Tins of oil and ghee.
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){const x=47.05+i*.3;slab(M.brassy,x,j*.33,-26.74,.25,.325,.25,0,0,.012);box(M.cream,x,j*.33+.09,-26.866,.19,.14,.003);rod(M.dark,x+.06,j*.33+.325,-26.72,.06,.022)}
  r.solid(47.5,-26.74,1.16,.26)
  // A carved stone bowl on a maroon plinth, for measuring out the grain.
  r.place(48.45,-30.05,-pi/2,()=>{slab(M.maroonS,0,0,0,.60,.32,.56,0,0,.010);r.solid(0,0,.60,.56);r.turn(marbleB,0,.32,0,[[0,0],[.11,0],[.12,.012],[.115,.025],[.175,.09],[.205,.17],[.206,.22],[.196,.255],[.206,.265],[.206,.29],[.196,.298],[.176,.292],[.172,.24],[.155,.12],[.09,.06],[0,.05]]);shape('bowlpetals',()=>Array.from({length:12},(_,i)=>moved(new T.SphereGeometry(1,8,6).scale(.050,.080,.016),.180*Math.sin(i*TAU/12),.115,.180*Math.cos(i*TAU/12),i*TAU/12,.36)),marbleB,0,.335,0);r.dome(GRAIN[3],0,.52,0,.33,.05)})
  r.frame(47.55,1.35,-26,pi,.72,.95,words('#f6f1e1','#3b2a1a',[['Stock register',.09,.1],['Wheat flour  12 bags',.065,.28],['Rice  8 bags',.065,.4],['Tuvar dal  5 bags',.065,.52],['Moong  4 bags',.065,.64],['Oil  8 tins',.065,.76],['Keep lids closed',.065,.91]],'#7a2430'))
  r.sign(48.92,2.45,-31.35,-pi/2,'भंडार','Store',.8)
  r.tubeLight(46.0,2.75,-26,pi);r.sconce(45.03,2.74,-29.5,pi/2);r.sconce(48.02,1.95,-32,0)
  r.fan(46.6,-28.4)
 })

 room({id:'mohri',name:'Kitchen Mohri',english:'Wash-up area',b:'w',f:0,rect:[51.72,-35,55.72,-32.15],stand:[54.75,-32.75],look:[52.3,-34.5],
  about:'Vessels are scrubbed on a low walled platform and left to drain, with a bath and toilet for kitchen staff alongside.'},r=>{
  const {M,box,rod,disc,tube,slab,shape}=r,stone=stuff(0x978f84,{grain:'pink',rough:.34})
  glazed(r,52.22,-35,0,1.0,1.6);glazed(r,53.72,-35,0,2.0,.88);glazed(r,55.22,-35,0,.98,1.6)
  glazed(r,51.72,-33.57,pi/2,2.83,1.6);glazed(r,55.72,-34.0,-pi/2,1.96,1.6)
  // The wash trough: a stone floor with a thick wall round it and an upstand at the back.
  box(stone,53.03,0,-34.57,2.62,.15,.84);slab(stone,53.03,0,-34.105,2.62,.34,.11,0,0,.010);slab(stone,54.29,0,-34.59,.11,.34,.81,0,0,.010);slab(stone,51.775,0,-34.59,.09,.34,.81,0,0,.010);slab(stone,53.03,.15,-34.965,2.62,.19,.05,0,0,.008)
  r.solid(53.03,-34.54,2.66,.92)
  disc(M.dark,54.02,.152,-34.45,.15);for(let i=-2;i<3;i++)box(M.steel,54.02+i*.026,.153,-34.45,.008,.003,.12)
  // Brass bib taps with a cross handle.
  for(const x of [52.2,53.2,54.05])shape('bibtap',()=>[moved(spun([[.001,0],[.034,0],[.036,.008],[.022,.016],[.018,.050],[.001,.050]]),0,0,0,0,pi/2),limb([[0,0,.04],[0,.004,.10],[0,-.010,.145],[0,-.075,.158]],[[.030,.030],[.028,.028],[.024,.024],[.030,.030]],{round:true}),spun([[.001,-.005],[.017,0],[.019,.020],[.010,.030],[.008,.052],[.001,.054]]).translate(0,.004,.085),limb([[-.036,.058,.085],[.036,.058,.085]],[[.012,.012]],{round:true,side:[0,1,0]}),limb([[0,.058,.049],[0,.058,.121]],[[.012,.012]],{round:true})],M.brassy,x,.70,-34.985)
  stockpot(r,52.2,.15,-34.58,.46,.34,M.steel,false);pan(r,53.15,.15,-34.56,.56,M.iron)
  for(let i=0;i<7;i++)r.turn(M.steel,53.76,.15+i*.013,-34.58,PLATE,1.12)
  slab(M.jute,54.12,.15,-34.30,.11,.035,.07)
  // Draining rack on the west wall with thalis standing on edge.
  r.place(51.735,-33.1,pi/2,()=>{for(const i of [-1,1])for(const j of [.02,.34]){slab(M.steel,i*.635,0,j,.034,1.75,.034);rod(M.black,i*.635,0,j,.040,.012)}box(M.steel,0,.10,.008,1.25,1.64,.006);for(const h of [.12,.68,1.20,1.72]){box(M.steel,0,h,.18,1.28,.022,.34);box(M.steel,0,h-.012,.350,1.28,.046,.010)}r.solid(0,.18,1.30,.37)
   for(const [k,m] of [M.steel,M.brassy,M.steel].entries())stockpot(r,-.41+k*.41,.142,.18,.29,.22,m,false)
   for(let k=0;k<6;k++)for(let j=0;j<2;j++)r.turn(M.steel,-.50+k*.20,.702+j*.050,.18,[[0,.004],[.045,.004],[.066,.030],[.076,.078],[.081,.080],[.081,.084],[.072,.082],[.060,.030],[.042,.012],[0,.012]])
   for(let k=0;k<14;k++)r.put(r.lathe(PLATE),M.steel,-.54+k*.082,1.372,.18,1,1,1,0,0,-pi/2-.10)
   for(const j of [.12,.25])rod(M.chrome,-.60,1.262,j,.010,1.2,0,-pi/2)})
  r.bucket(54.72,-34.66,M.plastic);r.bucket(55.3,-34.3,M.steel);r.solid(54.72,-34.66,.32,.32);r.solid(55.3,-34.3,.32,.32)
  canister(r,55.45,0,-34.78,.3,.42,M.plastic);r.solid(55.45,-34.78,.3,.3)
  slab(M.teak,55.69,1.25,-33.7,.04,.06,.6);for(let i=0;i<3;i++){const q=-33.92+i*.22;rod(M.chrome,55.65,1.02,q,.015,.24);slab(i===1?M.maroon:M.sky,55.65,.72,q,.035,.3,.17,0,0,.012)}
  r.sconce(51.72,2.32,-33.62,pi/2);r.sconce(51.72,2.32,-32.62,pi/2)
  // Bath and toilet next door.
  glazed(r,56.27,-34.975,0,.8,1.9);glazed(r,57.67,-34.975,0,.8,1.9);glazed(r,56.97,-34.975,0,.6,1.6)
  glazed(r,55.87,-33.57,pi/2,2.85,1.9);glazed(r,58.07,-33.57,-pi/2,2.85,1.9)
  r.wc(57.62,-35,0)
  r.basin(55.87,-33.9,pi/2);glass(r,55.87,1.15,-33.9,pi/2,.42,.55)
  r.shower(58.07,-33.0,-pi/2)
  r.towel(55.87,1.6,-34.65,pi/2)
  box(M.steel,55.93,1.02,-33.45,.12,.02,.2);slab(M.sage,55.93,1.04,-33.45,.08,.035,.12,0,0,.010)
  disc(M.dark,57.45,.008,-33.3,.13)
  r.tubeLight(55.87,2.6,-33.4,pi/2,.6)
 })

 room({id:'gocharitable',name:'Sadhu Sant Gochari Table',english:'Where food is offered to visiting monks',b:'w',f:0,rect:[45.03,-25.85,48.92,-19.85],stand:[48.2,-21.0],look:[46.2,-24.2],
  about:'Food is kept covered and clean on this table for monks and nuns, who accept only what suits their vows.'},r=>{
  const {M,box,rod,slab,shape}=r,h=.766,z=-23.82
  // The alms table, where the plan draws it: square legs with blocks at head and foot, a row of carved flowers and a cusped apron.
  r.place(47.12,z,0,()=>{r.top(M.teak,0,.713,0,1.90,.053,.76,'lipped')
   for(const i of [-1,1])for(const j of [-1,1]){const u=i*.80,v=j*.27;for(const [k,t,w] of [[0,.07,.135],[.07,.03,.115],[.52,.03,.120],[.55,.163,.125]])slab(M.teak,u,k,v,w,t,w,0,0,.008);slab(M.teak,u,.10,v,.085,.42,.085,0,0,.008);for(const s of [-1,1])for(const e of [-.024,0,.024]){box(M.teak,u+e,.12,v+s*.043,.012,.38,.006);box(M.teak,u+s*.043,.12,v+e,.006,.38,.012)}rosette(r,M.teak,u,.632,v+j*.064,.10);r.foot(u,v,.14)}
   for(const j of [-1,1]){box(M.teak,0,.585,j*.27,1.50,.128,.05);box(roseTeak,0,.597,j*.297,1.46,.10,.010);for(let i=0;i<12;i++)r.place((i-5.5)*.121,j*.300,j>0?0:pi,()=>rosette(r,M.teak,0,.647,0,.098));r.place(0,j*.276,j>0?0:pi,()=>apron(r,M.teak,0,.587,0,1.48,.19,.030,.022,15))}
   for(const i of [-1,1]){box(M.teak,i*.80,.585,0,.05,.128,.44);slab(M.teak,i*.80,.16,0,.05,.06,.46)}slab(M.teak,0,.165,0,1.58,.055,.07);r.solid(0,0,1.90,.76)})
  // Covered vessels, two ladles and folded white cloths.
  handi(r,46.52,h,z-.06,M.brassy,1.18);stockpot(r,46.88,h,z-.02,.24,.17,M.steel,true,M.steel);handi(r,47.24,h,z-.06,M.brassy,1.06);stockpot(r,47.56,h,z+.02,.23,.15,M.steel,true,M.steel)
  shape('longladle',()=>[limb([[0,.012,-.21],[0,.016,0],[0,.024,.20]],[[.020,.008],[.014,.008],[.020,.008]]),spun([[.001,0],[.03,.002],[.044,.018],[.050,.040],[.047,.040],[.040,.020],[.001,.008]]).translate(0,.004,-.25)],M.steel,46.98,h,z+.24,1.36);shape('longladle',()=>null,M.brassy,46.50,h,z+.27,1.75)
  for(let i=0;i<4;i++)shape('napkin',()=>cushion(.235,.185,.030,{c:.02,low:.5,crown:.06}),M.cotton,47.88+.004*i,h+i*.027,z+.06,.12+.05*r.luck(i,2))
  // Two low wooden seats on a plain mat.
  r.place(46.62,-22.72,0,()=>{r.floor(plainMat,0,.0125,0,1.95,1.20);box(M.cotton,0,.004,0,1.94,.008,1.19)})
  for(const [x,q,a] of [[46.25,-22.86,.05],[46.98,-22.74,-.04]])r.place(x,q,a,()=>{for(const i of [-1,1])for(const j of [-1,1])slab(M.teak,i*.215,.012,j*.145,.055,.10,.055);for(const j of [-1,1])slab(M.teak,0,.075,j*.145,.40,.035,.025);for(let i=0;i<3;i++)slab(M.teak,0,.112,(i-1)*.1355,.56,.038,.134,0,0,.006);r.solid(0,0,.56,.41)})
  // A bookcase for clean vessels and cloth, with a carved head.
  r.shelf(45.23,-24.75,pi/2,1.04,1.80,.36,3,M.teak,(y,w,i)=>{if(i===0)for(let k=0;k<4;k++)shape('coppermug',()=>[spun([[.001,0],[.055,0],[.058,.006],[.058,.12],[.063,.124],[.063,.130],[.054,.130],[.052,.012],[.001,.010]]),limb([[.056,.105,0],[.092,.096,0],[.092,.045,0],[.056,.030,0]],[[.010,.014]],{side:[0,0,1]})],M.copper,-w/2+w*(k+.5)/4,y,.02,-.5);else if(i===1)for(let k=0;k<4;k++)stockpot(r,-w/2+w*(k+.5)/4,y,.0,.16,.15,M.steel,true,M.steel);else for(const u of [-.23,.23])for(let n=0;n<5;n++)shape('foldedcloth',()=>cushion(.40,.24,.034,{c:.02,low:.5,crown:.05}),M.cotton,u+.006*r.luck(n,u),y+n*.031,.01)})
  r.place(45.23,-24.75,pi/2,()=>{box(roseTeak,0,1.665,.187,.96,.085,.012);apron(r,M.teak,0,1.668,.170,.98,.20,.035,.024,9)})
  // Water in two clay pots, in an open cabinet on the west wall.
  r.place(45.03,-22.35,pi/2,()=>{for(const s of [-1,1]){slab(M.teak,s*.63,.40,.21,.045,.62,.40);bracket(r,M.teak,s*.52,.375,.02,-pi/2,.30,.20,.055)}slab(M.teak,0,.375,.215,1.34,.045,.44,0,0,.010);box(M.walnut,0,.42,.012,1.24,.60,.02);r.top(M.teak,0,1.02,.215,1.38,.045,.46,'lipped');box(roseTeak,0,.935,.402,1.22,.085,.012);for(let i=0;i<9;i++)rosette(r,M.teak,(i-4)*.125,.978,.408,.080);apron(r,M.teak,0,.938,.392,1.22,.22,.040,.024,11);box(teakCarved,0,.30,.40,1.02,.075,.022);r.solid(0,.215,1.34,.44)
   for(const s of [-1,1])rosette(r,M.teak,s*.52,.895,.420,.11)
   for(const u of [-.30,.17]){r.turn(M.clayPot,u,.42,.21,[[0,0],[.07,0],[.13,.045],[.178,.13],[.180,.19],[.150,.275],[.098,.325],[.088,.345],[.100,.372],[.106,.385],[.098,.392],[0,.380]]);r.turn(M.steel,u,.800,.21,[[.100,0],[.104,.010],[.098,.018],[.05,.006],[0,.004]])}r.turn(M.steel,.46,.42,.25,CUP,1.05)})
  // A small shrine-shaped niche of pink stone above it, with a ledge. It holds nothing.
  r.place(45.03,-22.35,pi/2,()=>{const h=1.52,low=q=>q.map(([p,v])=>[p,Math.max(v,.001)]);shape('jharokha',()=>{const H=.76,W=.345;return ringOf([[-W,0],[-W,H],[-.06,H],[0,H+.05],[.06,H],[W,H],[W,0]],low(cusped(.52,.63,.33,5)),.070)},M.pink,0,h,.002);shape('jharokhain',()=>ringOf(low(cusped(.555,.65,.345,5)),low(cusped(.485,.61,.315,5)),.046),M.pink,0,h,.002);slab(M.pink,0,h-.045,.095,.80,.045,.19,0,0,.010);slab(M.pink,0,h-.075,.080,.74,.030,.15,0,0,.008);for(const s of [-1,1]){bracket(r,M.pink,s*.27,h-.074,0,-pi/2,.13,.13,.075);rosette(r,M.pink,s*.265,h+.665,.076,.115);slab(M.pink,s*.325,h,.042,.045,.76,.095,0,0,.006)}})
  r.frame(47.1,1.14,-25.85,0,1.72,.98,pond,teakCarved)
  r.frame(48.92,1.35,-22.6,-pi/2,1.0,.75,words('#7a2320','#fbf3df',[['ગોચરી',.3,.3],['Please keep vessels covered',.1,.64],['Do not touch the food',.1,.8]]))
  r.sign(46.9,2.45,-19.85,pi,'साधु संत गोचरी','Food offered to monks and nuns',1.5)
  r.sconce(47.05,2.36,-25.85,0);r.sconce(45.03,2.32,-23.6,pi/2)
  r.fan(46.6,-23.0)
 })

 room({id:'toilets',name:'Toilets',english:'Washrooms with an accessible toilet',b:'w',f:0,rect:[49.07,1.11,57.17,5.11],stand:[53.55,1.8],look:[50.4,4.0],
  about:'Four wash basins, two toilets and one wide wheelchair friendly toilet serve the dining hall and office.'},r=>{
  const {M,box,rod,disc,tube,ball,slab,shape}=r
  // Basins on a marble counter, a tiled panel behind them with round mirrors, and a cap of pink stone.
  box(M.tile,51.57,.9,4.050,5.0,1.05,.06);r.place(51.57,4.020,pi,()=>glazed(r,0,0,0,5.0,1.93,.9));slab(M.pink,51.57,1.95,4.045,5.0,.045,.10,0,0,.010)
  slab(marbleB,51.57,.862,3.80,5.0,.055,.56,0,0,.010);box(M.marble,51.57,.10,3.757,5.0,.762,.012);box(M.pink,51.57,0,3.752,5.0,.10,.020);for(let i=1;i<4;i++)box(M.grey,49.07+i*1.25,.10,3.7505,.003,.76,.001)
  for(const x of [49.85,51.0,52.15,53.3]){
   shape('vessel',()=>body(ovalLine(.50,.38,2),[[0,0,.001],[0,0,.40],[0,.012,.47],[0,.05,.72],[0,.095,.93],[0,.118,.995],[0,.124,1],[0,.126,.98],[0,.120,.95],[0,.085,.80],[0,.045,.55],[0,.030,.30],[0,.028,.001]]),M.ceramic,x,.917,3.77);rod(M.brassy,x,.945,3.77,.035,.004)
   shape('swan',()=>[spun([[.001,0],[.026,0],[.026,.010],[.015,.016],[.014,.05],[.001,.05]]),limb([[0,.03,0],[0,.17,0],[0,.235,-.045],[0,.225,-.105],[0,.175,-.125]],[[.022,.022]],{round:true,n:FINE?14:8})],M.brassy,x,.917,3.975)
   r.roundMirror(x,1.51,4.012,pi,.76)
   soap(r,x+.42,.917,3.88)
   r.sconce(x,2.12,4.022,pi,.18)
  }
  // Tiled walls.
  glazed(r,49.07,2.4,pi/2,2.6,1.6);glazed(r,51.05,1.11,0,3.96,1.6)
  r.sign(51.0,2.0,1.11,0,'स्वच्छता रखें','Please keep this place clean',1.7)
  // Paper towels, hand dryer and two steel bins with an open ring on top.
  r.place(49.078,2.62,pi/2,()=>{slab(M.steel,0,1.12,.075,.31,.31,.14,0,0,.016);box(M.dark,0,1.112,.078,.24,.012,.07);slab(M.paper,0,1.045,.080,.21,.085,.004);disc(M.dark,0,1.431,.075,.02)})
  r.place(49.078,1.98,pi/2,()=>{slab(M.steel,0,1.10,.070,.25,.30,.13,0,0,.016);box(M.black,0,1.112,.137,.19,.026,.004);rod(M.dark,0,1.27,.135,.018,.003,pi/2)})
  for(const q of [1.42,1.80]){r.turn(M.steel,49.33,0,q,[[0,0],[.150,0],[.155,.006],[.155,.62],[.158,.625],[.158,.655],[.150,.662],[.128,.655],[.126,.60],[.126,.25],[0,.25]]);r.turn(M.black,49.33,.655,q,[[.152,.002],[.140,.012],[.124,.006],[.120,-.10],[.05,-.12],[0,-.12]]);r.solid(49.33,q,.32,.32)}
  r.sconce(49.07,2.32,2.86,pi/2,.2);r.sconce(49.07,2.32,1.72,pi/2,.2);r.tubeLight(51.2,2.75,1.11,0);r.fan(51.75,2.45)
  // Wide toilet with grab rails.
  glazed(r,57.17,1.86,-pi/2,1.5,1.55);glazed(r,55.7,2.61,pi,2.94,1.55);glazed(r,54.22,1.86,pi/2,1.5,1.55);glazed(r,56.45,1.11,0,1.44,1.55)
  r.wc(57.17,1.86,-pi/2)
  const rail=(a,b)=>{tube(M.chrome,[a,b],.022);for(const p of [a,b])ball(M.chrome,p[0],p[1]-.035,p[2],.075)}
  rail([56.3,.8,1.2],[57.08,.8,1.2]);rail([57.1,.95,2.22],[57.1,.95,2.55]);rail([57.1,.75,2.3],[57.1,1.45,2.3])
  r.basin(56.1,2.61,pi);glass(r,56.1,1.0,2.61,pi,.46,.75)
  r.bucket(56.65,1.3)
  r.sign(54.97,2.42,1.11,0,'Accessible WC','',1.1)
  r.tubeLight(55.2,2.6,2.61,pi,.8)
  // Two small toilets.
  for(const [q,n,w0,w1] of [[3.26,'WC 1',2.76,3.76],[4.55,'WC 2',3.91,5.11]]){
   const hx=q<4?56.2:56.6
   r.wc(57.17,q,-pi/2)
   glazed(r,56.42,w0,0,1.48,1.55);glazed(r,56.42,w1,pi,1.48,1.55);glazed(r,57.17,q<4?3.26:4.12,-pi/2,q<4?.96:.36,1.55)
   const edge=q<4?w0+.2:w0+.22;r.bucket(56.89,edge)
   rod(M.chrome,hx,1.02,w0+.03,.02,.3,0,0);slab(M.sky,hx,1.3,w0+.05,.3,.03,.08,0,0,.010)
   r.tubeLight(56.4,2.6,w0,0,.6)
   r.sign(55.52,2.2,q<4?3.38:4.28,-pi/2,n,'',.6)
  }
 })

 room({id:'office',name:'Office',english:'Trust office',b:'w',f:0,rect:[49.07,5.27,58.07,9.27],stand:[57.1,6.75],look:[51.5,8.1],
  about:'The trust keeps its accounts here, receives donations against receipts and meets visitors.'},r=>{
  const {M,box,rod,disc,slab,shape}=r
  const papers=(x,h,z,a=0)=>{for(let i=0;i<3;i++)box(M.paper,x+.004*i,h+i*.003,z,.21,.0025,.297,a+.03*i);rod(M.shellBlue,x+.03,h+.014,z-.07,.009,.14,pi/2,a+.5)}
  // Two desks with computers, each with a visitor chair.
  for(const x of [50.3,52.75]){
   r.desk(x,7.9,pi,1.4,.7)
   r.monitor(x,.755,7.82,0,.52)
   r.officeChair(x,8.6,pi,M.maroon)
   r.caneChair(x,7.15,0,M.maroon)
   papers(x+.47,.756,7.95,.2);r.turn(M.brassy,x-.45,.756,8.08,[[0,0],[.036,0],[.040,.006],[.034,.05],[.040,.096],[.037,.096],[.030,.05],[0,.01]])
  }
  // Donation receipt counter facing the door: a polished top, a fluted band and a front of marble inlaid with a lotus.
  r.place(55.14,6.07,pi/2,()=>{const w=1.46;box(M.teak,0,.08,-.02,w,.90,.42);box(M.walnut,0,0,-.03,w-.03,.08,.36);r.top(polished,0,.975,0,w+.10,.045,.56,'lipped');slab(M.teak,0,.945,.01,w+.04,.034,.50,0,0,.010)
   for(const s of [-1,1])slab(M.teak,s*(w/2-.04),.03,.205,.08,.92,.05);for(let i=0;i<44;i++)rod(M.teak,-w/2+.095+(w-.19)*i/43,.835,.196,.028,.11);box(M.teak,0,.815,.20,w-.16,.022,.05);box(M.teak,0,.08,.195,w-.16,.045,.05);r.wall(lotusInlay,0,.125,.196,w-.16,.69)
   r.solid(0,0,w+.06,.52);r.place(0,0,0,()=>{slab(M.teak,.50,1.02,.02,.28,.22,.20,0,0,.010);box(M.black,.50,1.2405,.02,.13,.002,.018);rosette(r,M.brassy,.50,1.13,.122,.09);papers(-.38,1.021,.02,.3);r.lota(.22,1.02,-.08,M.brassy,.75)})})
  r.officeChair(54.38,6.12,pi/2,M.maroon)
  // The north wall is one run of teak: a tall press, a low cabinet with presses over it, and shelves for the account books. Upper doors have arched cane panels.
  const arched=(u,h,z,w,t)=>{const K=[w,t].map(v=>v.toFixed(2));box(caneDoor,u,h+.05,z+.004,w-.09,t-.11,.006);shape('canearch'+K,()=>ringOf([[-w/2+.004,.003],[-w/2+.004,t-.003],[w/2-.004,t-.003],[w/2-.004,.003]],cusped(w-.12,t-.14,(w-.12)*.62,5).map(([p,q])=>[p,q+.07]),.024),M.teak,u,h,z)}
  const doors=(w,h,t,n,z,cane)=>{const q=w/n;for(let i=0;i<n;i++){const u=-w/2+q*(i+.5);cane?arched(u,h,z,q,t):(slab(M.teak,u,h+.003,z+.012,q-.008,t-.006,.024),r.field(M.teak,u,h+.055,z+.0235,q-.11,t-.11));r.pull(u+(i%2?-1:1)*(q/2-.035),h+t*(cane?.42:.62),z+.024,.10)}}
  const cap=(w,h,d,z=0)=>shape('presscap'+[w,d].map(v=>v.toFixed(2)),()=>body(rect(w+.08,d+.06,.006),[[.04,-.05],[.034,-.03],[.022,-.02],[.018,0],[.006,.012],[0,.022],[0,.036],[.004,.042],[0,.042,.001]]),M.teak,0,h,z)
  r.place(49.72,5.54,0,()=>{box(M.teak,0,.08,0,1.26,2.20,.50);box(M.walnut,0,0,-.01,1.22,.08,.46);doors(1.24,.10,.74,3,.25,false);doors(1.24,.86,1.40,3,.25,true);cap(1.26,2.28,.50);r.solid(0,0,1.26,.52)})
  r.place(52.10,5.54,0,()=>{const w=3.46;box(M.teak,0,.08,0,w,.76,.50);box(M.walnut,0,0,-.01,w-.04,.08,.46);r.top(M.teak,0,.84,.01,w,.036,.54,'lipped');doors(w-.02,.10,.72,8,.25,false);box(M.teak,0,1.03,-.09,w,1.33,.32);box(M.walnut,0,.876,-.24,w,.16,.02);for(const s of [-1,1])slab(M.teak,s*(w/2-.02),.876,-.09,.04,.16,.32);doors(w-.02,1.05,1.29,8,.07,true);cap(w,2.36,.34,-.09);r.solid(0,0,w,.54)})
  r.place(54.32,5.48,0,()=>{const w=.96,h=2.40,d=.40;for(const u of [-w/2+.02,.12,w/2-.02])slab(M.teak,u,0,0,.04,h,d);box(M.walnut,0,0,-d/2+.008,w,h,.014);slab(M.teak,0,h-.12,d/2-.02,w,.12,.03);slab(M.teak,0,0,.0,w,.10,d-.01);cap(w,h,d)
   for(const y of [.10,.52,.94,1.36,1.78])slab(M.teak,-.17,y,0,.56,.028,d-.02)
   for(const y of [.128,.548,.968,1.388])for(let i=0;i<(y>1.3?0:11);i++){const u=-.415+i*.048,t=.27+.012*r.luck(i,y);slab(M.wine,u,y,.075,.044,t,.22,0,0,.006);for(const k of [.72,.80])box(M.brassy,u,y+t*k,.1855,.036,.004,.002)}
   r.turn(M.brassy,-.17,1.388,.05,[[0,0],[.055,0],[.058,.010],[.022,.030],[.022,.045],[.075,.070],[.118,.125],[.128,.130],[.128,.136],[.112,.130],[.070,.085],[0,.072]]);r.turn(M.brassy,-.17,1.808,.05,[[0,0],[.05,0],[.03,.02],[.07,.07],[.085,.14],[.05,.20],[.05,.22],[.065,.24],[0,.235]])
   doors_(.30,.10,2.16);r.solid(0,0,w,d)
   function doors_(u,y,t){arched(u,y,d/2-.012,.35,t);r.pull(u-.145,y+t*.45,d/2+.012,.10)}})
  // Printer on a small table by the south wall.
  r.place(53.42,8.98,pi,()=>{r.table(0,0,0,.72,.48,.72);slab(M.laminate,0,.721,0,.50,.22,.38,0,0,.018);slab(M.dark,0,.941,-.01,.47,.045,.34,0,0,.012);box(M.dark,0,.79,.1905,.36,.05,.003);slab(M.paper,0,.795,.23,.22,.006,.12)})
  r.frame(57.5,1.45,9.27,pi,.7,.45,words('#f3e6c8','#7a2430',[['Office hours',.2,.3],['9:00 to 12:30',.17,.57],['3:00 to 6:00',.17,.8]],'#9c3b1c'))
  r.clock(55.9,2.4,5.27,0)
  r.mural(56.75,1.15,5.27,0,'mural_tree',.78,1.17)
  // Meeting table with four chairs.
  r.place(56.45,8.35,0,()=>r.table(0,0,0,1.5,.7,.75,polished,M.teak))
  for(const x of [56.05,56.85]){r.caneChair(x,7.78,0,M.maroon);r.caneChair(x,8.93,pi,M.maroon)}
  // Printed curtains, plants and a pierced screen of pink stone on the west wall.
  for(const x of [50.27,55.58])drapes(r,x,9.27,pi,1.5,treeCloth)
  zz(r,49.50,8.84,1.10);zz(r,54.28,8.82,1.12);zz(r,57.60,8.82,1.12)
  r.place(49.07,7.2,pi/2,()=>{const w=1.36,t=.86,h=1.16;for(const s of [-1,1]){slab(M.pink,0,h+(s>0?t-.07:0),.035,w,.07,.07,0,0,.010);slab(M.pink,s*(w/2-.035),h+.07,.035,.07,t-.14,.07,0,0,.010);slab(M.pink,0,h+(s>0?t-.10:.07),.028,w-.14,.03,.045);slab(M.pink,s*(w/2-.085),h+.10,.028,.03,t-.20,.045)}r.wall(piercedStone,0,h+.09,.022,w-.18,t-.18)})
  box(M.white,58.02,1.3,7.6,.08,.35,.28);box(M.red,57.975,1.42,7.6,.008,.13,.045);box(M.red,57.975,1.462,7.6,.008,.045,.13)
  r.sign(58.07,2.45,5.77,-pi/2,'कार्यालय','Office',.9)
  r.sconce(52.9,2.32,9.27,pi);r.sconce(54.42,2.70,5.27,0);r.sconce(49.07,2.36,7.2,pi/2)
  r.fan(52.9,7.3);r.fan(55.2,7.9)
 })
}
