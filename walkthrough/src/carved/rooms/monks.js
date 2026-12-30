// Rooms for monks and nuns: Vaiyavach Kendra, Gochari Room, Upashray halls and their lobby.
{
 // ---- Pictures drawn for these rooms. Each is drawn once, in units of its own width, and shared by every piece that shows it.
 const drawn=new Map(),own=(r,k,w,t,draw,rough=.85)=>{if(drawn.has(k))return drawn.get(k);const m=r.picture(w,t,(c,W,H)=>{c.scale(W,W);draw(c,H/W)},rough);if(m!==M.white)drawn.set(k,m);return m}
 const INK={wine:'#842833',rose:'#c9706f',blush:'#e6ada0',blue:'#2b3c6e',leaf:'#55713f',dark:'#3d5836',pale:'#8a9c68',bark:'#80512f',lime:'#f4e7cd',cloth:'#f3ead8',gold:'#c08a3e'}
 const chance=s=>()=>(s=s*16807%2147483647)/2147483647
 const petal=(c,x,y,l,w,a,col)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(w*.75,-l*.25,w*.6,-l*.72,0,-l);c.bezierCurveTo(-w*.6,-l*.72,-w*.75,-l*.25,0,0);c.fill();c.restore()}
 const lotus=(c,x,y,s,a=INK.wine,b=INK.rose)=>{for(const [t,l,m] of [[-1.35,.80,b],[1.35,.80,b],[-.95,.95,a],[.95,.95,a],[-.5,1.02,b],[.5,1.02,b],[0,1.1,a]])petal(c,x,y,s*l,s*.40,t,m)}
 const pad=(c,x,y,s,col=INK.leaf)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,s,s*.46,0,.35,pi*2);c.lineTo(x,y);c.fill();c.strokeStyle='rgba(240,232,200,.55)';c.lineWidth=s*.045;for(let i=0;i<7;i++){const t=.6+i*.8;c.beginPath();c.moveTo(x,y);c.lineTo(x+s*.85*Math.cos(t),y+s*.38*Math.sin(t));c.stroke()}}
 const stem=(c,x0,y0,x1,y1,w,col,bow=0)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2+bow,(y0+y1)/2,x1,y1);c.stroke()}
 // A small flower of three petals on two leaves, as the block prints have it.
 const butti=(c,x,y,s,a=0,col=INK.wine,low=INK.blue)=>{c.save();c.translate(x,y);c.rotate(a);for(const [t,l] of [[-1.05,.8],[1.05,.8],[-.55,.95],[.55,.95],[0,1.05]])petal(c,0,s*.25,s*l*.8,s*.34,t,col);if(low)for(const t of [-1,1])petal(c,0,s*.62,s*.34,s*.2,t*1.2,low);c.restore()}
 // Flowers in a row along the four sides of a rectangle, e inside its edge.
 const row=(c,W,H,e,s,step,draw)=>{for(const [L,x,y,dx,dy,a] of [[W-2*e,e,e,1,0,0],[W-2*e,e,H-e,1,0,pi],[H-2*e,e,e,0,1,-pi/2],[H-2*e,W-e,e,0,1,pi/2]]){const n=Math.max(1,Math.round(L/step));for(let i=0;i<=n;i++)draw(x+dx*L*i/n,y+dy*L*i/n,s,a,i)}}
 const lines=(c,W,H,list)=>{for(const [e,w,col] of list){c.strokeStyle=col;c.lineWidth=w;c.strokeRect(e,e,W-2*e,H-2*e)}}
 const wash=(c,H,col=INK.lime)=>{c.fillStyle=col;c.fillRect(0,0,1,H)}
 const ART={
  // Lotuses and their leaves standing in water.
  lotuses:(c,H)=>{wash(c,H);c.strokeStyle='rgba(80,110,130,.4)';c.lineWidth=.004;for(let i=0;i<5;i++){c.beginPath();c.moveTo(.08,H*(.86+i*.02));c.bezierCurveTo(.3,H*(.85+i*.02),.6,H*(.88+i*.02),.92,H*(.86+i*.02));c.stroke()}
   for(const [x,y,s] of [[.26,.80,.075],[.70,.74,.085],[.80,.57,.075]]){stem(c,.5+(x-.5)*.6,H*.9,x,H*y,.010,INK.leaf,.02);pad(c,x,H*y,s)}for(const [x,y,s,m] of [[.18,.88,.10,INK.leaf],[.40,.90,.11,INK.pale],[.62,.89,.12,INK.dark],[.84,.87,.09,INK.leaf]])pad(c,x,H*y,s,m)
   for(const [x,y,s] of [[.47,.60,.14],[.20,.68,.075],[.83,.50,.05]]){stem(c,.5+(x-.5)*.7,H*.88,x,H*y,.010,INK.leaf,-.02);lotus(c,x,H*y,s)}},
  // A slender flowering plant that rises from lotus leaves.
  spray:(c,H)=>{wash(c,H);const q=chance(11);for(let i=0;i<13;i++){const t=i/12,s=i%2?1:-1,x=.5+s*(.10+.27*Math.sin(pi*Math.min(1,.25+t*.7))),y=H*(.62-.50*t);stem(c,.5,H*(.80-.42*t),x,y,.012*(1-.5*t),INK.leaf,-s*.05)
    for(let k=0;k<6;k++){const u=.35+k*.12;petal(c,.5+(x-.5)*u,H*(.80-.42*t)+(y-H*(.80-.42*t))*u*u,.062,.026,s*(k%2?.5:1.7)+.3*q(),k%3?INK.leaf:INK.pale)}lotus(c,x,y+.01,.052,INK.wine,INK.blush)}
   stem(c,.5,H*.90,.5,H*.12,.018,INK.leaf);lotus(c,.5,H*.13,.06);for(const [x,y,s] of [[.22,.70,.095],[.80,.72,.085]]){stem(c,.5+(x-.5)*.4,H*.93,x,H*y,.012,INK.leaf);lotus(c,x,H*y,s)}for(const [x,y,s,m] of [[.25,.86,.15,INK.leaf],[.74,.87,.16,INK.leaf],[.5,.90,.14,INK.dark],[.16,.94,.09,INK.pale],[.86,.94,.09,INK.pale]])pad(c,x,H*y,s,m)},
  // The ground of the lobby's great tree: a border with a cusped line, and flowers in the corners and at the foot.
  grove:(c,H)=>{wash(c,H,'#fae0c1');for(const x of [.12,.88])for(const k of [-1,0,1]){stem(c,x,H*.91,x+k*.026,H*(.80-.03*(k===0)),.004,INK.leaf);lotus(c,x+k*.026,H*(.80-.03*(k===0)),.022);petal(c,x,H*.92,.06,.022,k*1.0+.3,k?INK.leaf:INK.pale)}
   lines(c,1,H,[[.010,.020,INK.wine],[.030,.004,INK.wine]]);const p=ogee(.90,H-.08,H*.30,4);c.strokeStyle=INK.wine;c.lineWidth=.008;c.beginPath();p.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](.5+x,H-.04-y));c.stroke();for(const s of [-1,1])for(const [d,e,m] of [[.40,.13,INK.wine],[.435,.085,INK.blue],[.36,.075,INK.blue],[.44,.15,INK.leaf],[.33,.065,INK.leaf]])lotus(c,.5+s*d,e,.026,m,m===INK.wine?INK.rose:m)},
  // An inlaid lotus in a ring, for the middle of a floor.
  lotusRing:c=>{wash(c,1,'#efe6d8');const at=(q,t)=>[.5+q*Math.cos(t),.5+q*Math.sin(t)],ring=(q,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(.5,.5,q,0,7);c.stroke()};ring(.483,.030,INK.wine);ring(.372,.007,INK.wine)
   for(let i=0;i<34;i++){const t=i*pi/17,[x,y]=at(.395,t);petal(c,x,y,.062,.042,t+pi/2,i%2?INK.blue:INK.wine)}
   for(const [t,l,w,m] of [[-1.5,.27,.10,INK.blue],[1.5,.27,.10,INK.blue],[-1.15,.31,.13,INK.wine],[1.15,.31,.13,INK.wine],[-.78,.33,.14,INK.blush],[.78,.33,.14,INK.blush],[-.4,.36,.14,INK.rose],[.4,.36,.14,INK.rose],[0,.38,.15,INK.wine]]){petal(c,.5,.67,l+.012,w+.016,t,'#efe6d8');petal(c,.5,.67,l,w,t,m)}for(const s of [-1,1])petal(c,.5,.69,.2,.07,s*1.9,INK.blue)},
  mat:(c,H)=>{wash(c,H,INK.cloth);lines(c,1,H,[[.055,.007,INK.wine],[.118,.007,INK.wine],[.130,.004,INK.blue]]);row(c,1,H,.087,.044,.046,(x,y,s,a,i)=>butti(c,x,y,s,a,i%2?INK.wine:INK.blue,null))},
  // Mats of the gochari room: rows of red flowers between lines.
  weave:(c,H)=>{wash(c,H,'#efe4cd');lines(c,1,H,[[.035,.010,INK.wine],[.052,.004,INK.blue],[.135,.004,INK.blue],[.150,.009,INK.wine]]);row(c,1,H,.094,.062,.070,(x,y,s,a)=>butti(c,x,y,s,a))},
  // The rug of the care room: maroon lines, blue diamonds and scattered flowers.
  rug:(c,H)=>{wash(c,H,'#efe2c9');lines(c,1,H,[[.022,.044,INK.wine],[.060,.007,INK.wine],[.122,.022,INK.wine],[.145,.005,INK.blue]]);row(c,1,H,.090,.03,.042,(x,y,s)=>{c.fillStyle=INK.blue;c.beginPath();c.moveTo(x-s*.6,y);c.lineTo(x,y-s*.6);c.lineTo(x+s*.6,y);c.lineTo(x,y+s*.6);c.fill()})
   const n=5,k=Math.round((H-.36)/.125);for(let j=0;j<=k;j++)for(let i=0;i<n-(j%2);i++)butti(c,.23+(i+(j%2)*.5)*.135,.20+(H-.40)*j/k,.052,0,INK.wine,INK.wine)},
  // The big maroon rug of the nuns' hall, with a pale printed border.
  carpet:(c,H)=>{wash(c,H,'#6f2131');c.strokeStyle='#f0e4cd';c.lineWidth=.070;c.strokeRect(.062,.062,.876,H-.124);lines(c,1,H,[[.034,.004,INK.wine],[.090,.006,INK.blue]]);row(c,1,H,.060,.034,.037,(x,y,s,a)=>butti(c,x,y,s,a,INK.wine,null))},
  hem:(c,H)=>{wash(c,H,INK.cloth);c.fillStyle=INK.wine;c.fillRect(0,0,1,H*.09);c.fillRect(0,H*.91,1,H*.09);const n=Math.round(1/H*1.3);for(let i=0;i<n;i++)butti(c,(i+.5)/n,H*.5,H*.62,0,i%2?INK.wine:INK.blue,null)}
 }
 const picture=(r,k,w,t,rough)=>own(r,k,w,t,ART[k],rough)

 // ---- Stone and wood
 // The outline of an arch with three lobes on each side that ends in a point, W wide and H high. The arch takes the last `rise` metres.
 function ogee(W,H,rise=W*.5,n=3){const R=W/2,S=H-rise,E=rise*.78,A=pi*.36,half=[[-R,0],[-R,S]],at=t=>[-R*Math.cos(t),S+E*Math.sin(t)]
  for(let i=0;i<n;i++){const [a0,b0]=at(A*i/n),[a1,b1]=at(A*(i+1)/n),l=Math.hypot(a1-a0,b1-b0)||1,u=-(b1-b0)/l,v=(a1-a0)/l;for(let j=1;j<=6;j++){const k=j/6,g=Math.sin(pi*k)*l*.24;half.push([a0+(a1-a0)*k+u*g,b0+(b1-b0)*k+v*g])}}
  const [px,py]=half.at(-1);for(let j=1;j<=8;j++){const k=j/8,q=(1-k)*(1-k),m=2*k*(1-k),e=k*k;half.push([q*px+m*px*.34,q*py+m*(py+(H-py)*.42)+e*H])}
  return [...half,...half.slice(0,-1).reverse().map(([x,y])=>[-x,y])]}
 const floorless=p=>p.map(([x,y])=>[x,Math.max(y,.0005)])
 // A painting (or a slab) in the shape of that arch, with a thin line of sandstone round it. e: how wide the line is, d: how far it stands out. sill adds a ledge.
 const fresco=(r,x,h,z,a,m,w,t,{rise=w*.42,e=.034,d=.020,sill=false,stone=M.pink}={})=>r.place(x,z,a,()=>{const K='ogee'+[w,t,rise].map(v=>v.toFixed(2)),grow=q=>ogee(w+2*q,t+2*q,rise+q*.6).map(([u,v])=>[u,v-q])
  r.shape(K+e+d,()=>ringOf(grow(e),grow(-.004),d),stone,0,h-e,.001);r.put(panelOf(K,ogee(w,t,rise),w,t),m,0,h,.0095,1,1,1);if(sill){r.slab(M.pink,0,h-e-.045,d*.5+.012,w+2*e+.07,.045,d+.05)}})
 // Pierced stone: one square of a screen, s wide, with eight petals cut out of it.
 const lattice=(s,d)=>()=>{const h=s/2,q=new T.Shape([[-h,-h],[h,-h],[h,h],[-h,h]].map(v=>new T.Vector2(...v)));for(let i=0;i<8;i++){const t=i*pi/4,r0=.10*s,r1=(i%2?.615:.455)*s,w=(i%2?.088:.078)*s,p=[];for(let k=0;k<10;k++){const f=k<5?k/5:(10-k)/5,b=w*Math.pow(Math.sin(pi*Math.pow(f,1.15)),.8)*(k<5?1:-1),l=r0+(r1-r0)*f;p.push(new T.Vector2(l*Math.cos(t)-b*Math.sin(t),l*Math.sin(t)+b*Math.cos(t)))}q.holes.push(new T.Path(p))}
  const g=new T.ExtrudeGeometry(q,{depth:d,bevelEnabled:false});g.translate(0,h,0);return g}
 const pierced=(r,m,x,h,z,s,d=.014)=>r.shape('lattice'+s.toFixed(3)+d,lattice(s,d),m,x,h,z)
 const dawn=stuff(0xffe3b4,{glow:1.12}),dayGlow=stuff(0xfff6e6,{glow:1.0})
 // The small high windows beside a seat have a pierced screen in their reveal, with the day behind it. x,z is the middle of the window on the wall line.
 const jaliWindow=(r,x,z,a,w=.60)=>r.place(x,z,a,()=>{r.box(dayGlow,0,1.655,-.044,w-.01,.74,.004);for(const i of [-1,1])for(const j of [0,1])pierced(r,M.marble,i*w/4,1.65+j*.375+.0375,-.030,.30,.022);for(const i of [-1,0,1])r.box(M.marble,i*(w/2-.012),1.65,-.026,.026,.75,.024);for(const h of [1.65,1.99,2.035,2.375])r.box(M.marble,0,h,-.027,w,.030,.022)})
 // The surround of the teaching seat: a square of sandstone with a cusped opening, vines carved in its corners and a bead along the arch.
 const throneArch=(r,x,z,a,w=1.78,t=2.62,side=.19,H=3.02)=>r.place(x,z,a,()=>{const W=w/2+side,rise=.80,frame=(e,q=0)=>[[-W+e,q],[-W+e,H-e],[W-e,H-e],[W-e,q]],line=e=>floorless(ogee(w+2*e,t+e,rise+e*.4))
  r.shape('throne'+w,()=>ringOf(frame(0),line(0),.075),M.pink,0,0,.003);r.shape('thronebead'+w,()=>ringOf(line(.055),line(.012),.020),M.pink,0,0,.074)
  r.shape('thronevine'+w,()=>{const c=[[-W+.075,t-rise+.10],[-W+.075,H-.09],[W-.075,H-.09],[W-.075,t-rise+.10]],s=edgeOf([...c,...ogee(w+.17,t+.085,rise+.03).filter(([,y])=>y>t-rise+.10).reverse()]);return new T.ExtrudeGeometry(s,{depth:.016,bevelEnabled:false})},M.carvedP,0,0,.074)
  r.box(M.pink,0,H,.055,2*W+.10,.055,.13);r.box(M.pink,0,H-.045,.05,2*W+.03,.045,.11);for(const s of [-1,1]){r.box(M.pink,s*(W-side/2),0,.050,side+.02,.20,.11);for(const q of [.022,side-.022])r.box(M.pink,s*(W-q),.20,.083,.016,t-rise-.14,.012);r.box(M.pink,s*(W-side/2),t-rise+.02,.052,side+.015,.05,.115)}})
 // A white marble step, w wide and d deep, with its back on the wall line.
 const dais=(r,x,z,a,w,d,h=.14)=>r.place(x,z,a,()=>{r.shape('dais'+[w,d,h].join(),()=>board(w,d,h,{c:.012,r:.012}),marbleB,0,0,d/2);r.solid(0,d/2,w,d)})

 // ---- Things monks and nuns use. They live on and near the floor.
 const red=stuff(0x8e2a1f,{rough:.2}),ink=stuff(0x141212,{rough:.18}),cord=stuff(0xb9a98a,{rough:1})
 // White seat mat, quilted, with a printed border.
 const asan=(r,x,z,a=0,w=.74)=>r.place(x,z,a,()=>{r.soft(M.wool,0,.003,0,w,.024,w,0,0,.011);r.floor(picture(r,'mat',.74,.74,1),0,.0285,0,w-.016,w-.016)})
 // The same mat bent round the seat that everybody faces: x,z is that point, R the distance and wide the angle.
 const arcMat=(r,x,z,t,R,wide,d=.66)=>r.place(x,z,t,()=>{const K='arcmat'+[R,wide,d].join(),N=10,P=(q,i,y)=>{const f=-wide/2+wide*i/N;return [q*Math.sin(f),y,q*Math.cos(f)]},line=(q,y)=>Array.from({length:N+1},(_,i)=>P(q,i,y)),R0=R-d/2,R1=R+d/2
  r.shape(K,()=>[facing(skin([line(R0,.024),line(R1,.024)],false),0,1,0),facing(skin([line(R1,0),line(R1,.024)],false),0,0,1),facing(skin([line(R0,0),line(R0,.024)],false),0,0,-1),...[0,N].map(i=>facing(skin([[P(R0,i,0),P(R1,i,0)],[P(R0,i,.024),P(R1,i,.024)]],false),i?1:-1,0,0))],M.wool)
  if(!painted.has(K)){const g=skin([line(R0+.01,.0275),line(R1-.01,.0275)],false),u=new Float32Array((N+1)*4);for(let i=0;i<=N;i++)u.set([i/N,1],i*2),u.set([i/N,0],(N+1+i)*2);facing(g,0,1,0).setAttribute('uv',new T.BufferAttribute(u,2));painted.set(K,g)}r.put(painted.get(K),picture(r,'mat',.74,.74,1),0,0,0,1,1,1)})
 // Red or black lacquered wooden alms bowl, with or without its lid.
 const patra=(r,x,h,z,m,s=1,lid=true)=>{r.turn(m,x,h,z,[[.001,0],[.045,.002],[.075,.025],[.086,.06],[.083,.078],[.074,.078],[.068,.045],[.001,.02]],s);if(lid){r.turn(m===red?ink:red,x,h+.079*s,z,[[.086,0],[.078,.018],[.045,.034],[.014,.04],[.014,.056],[.001,.058]],s)}}
 // Low wooden table. The one who sits is on the -z side.
 const bajoth=(r,x,z,a=0,w=.6,d=.4,h=.24,top=M.teak)=>r.place(x,z,a,()=>{for(const i of [-1,1])for(const j of [-1,1])r.post(M.teak,'square',i*(w/2-.045),j*(d/2-.045),h-.028,Math.min(.062,w*.1));for(const j of [-1,1])r.slab(M.teak,0,h-.078,j*(d/2-.032),w-.09,.052,.018);for(const i of [-1,1])r.slab(M.teak,i*(w/2-.032),h-.078,0,.018,.052,d-.09);r.top(top,0,h-.03,0,w,.03,d);r.solid(0,0,w,d)})
 // A small stool-like desk on two splayed boards.
 const pidha=(r,x,z,a,w=.46,d=.27,h=.27)=>r.place(x,z,a,()=>{for(const i of [-1,1])r.slab(M.teak,i*(w/2-.07),0,0,.026,h-.014,d-.05,0,0);r.slab(M.teak,0,h-.10,0,w-.13,.075,.02);r.top(M.teak,0,h-.026,0,w,.026,d);for(const i of [-1,1])r.foot(i*(w/2-.07),0,.03,d-.05);r.solid(0,0,w,d)})
 // One eating place: a woven mat with fringes and a low table on it. The sitter faces +z before the turn. wide: the larger mat of the sample room.
 const eat=(r,x,z,a,n=0,wide=false)=>r.place(x,z,a,()=>{const w=wide?1.02:.74,d=wide?.80:.94,Z=wide?-.02:-.10;r.box(M.cotton,0,.003,Z,w-.01,.009,d-.01);r.floor(own(r,'weave'+wide,w,d,ART.weave,1),0,.0135,Z,w,d)
  const k=Math.round((wide?d:w)/.032);for(const s of [-1,1])for(let i=0;i<k;i++){const u=-.5+(i+.5)/k;wide?r.box(M.cotton,s*(w/2+.024),.003,Z+u*d,.052,.004,.010,.35*r.luck(i,s)):r.box(M.cotton,u*w,.003,Z+s*(d/2+.024),.010,.004,.052,.35*r.luck(i,s))}
  bajoth(r,0,wide?.07:.13,0,.64,.40,.245);if(!wide)patra(r,.13,.245,.15,n%2?ink:red,.95,n===2)})
 // Round pot of boiled water with a brass lid, on a low stand.
 const water=(r,x,z,m=M.clayPot,s=1)=>r.place(x,z,0,()=>{r.legs(M.walnut,.38*s,.38*s,.14,.045);r.top(M.teak,0,.135,0,.40*s,.03,.40*s);r.matka(0,.165,0,m,1.04*s);r.solid(0,0,.4*s,.4*s)})
 // Woollen whisk broom: a turned handle, a maroon binding and a soft fringe.
 const rajoharan=(r,x,h,z,a=0)=>r.place(x,z,a,()=>{r.shape('whiskstick',()=>limb([[-.36,.022,0],[.02,.026,0]],[[.026,.026],[.022,.022]],{round:true}),M.pale);r.shape('whiskband',()=>limb([[-.01,.028,0],[.05,.03,0],[.09,.03,0]],[[.042,.042],[.056,.050],[.070,.045]],{round:true}),M.maroon)
  r.shape('whiskwool',()=>Array.from({length:15},(_,i)=>{const t=(i-7)*.062,l=.24+.03*Math.sin(i*2.7),y=.030-.006*(i%3);return limb([[.08,y,t*.12],[.08+l*.55*Math.cos(t),y*.8,l*.55*Math.sin(t)],[.08+l*Math.cos(t*1.25),.006+.004*(i%3),l*Math.sin(t*1.25)]],[[.012,.016],[.020,.012],[.014,.006]],{n:3})}),M.cotton)},h)
 // Rack of wooden walking staffs. Its back is at -z, and the staffs lean against the upper rail.
 const staffs=(r,x,z,a,n=6)=>r.place(x,z,a,()=>{const w=n*.17+.1;for(const i of [-1,1]){r.shape('rackpost',()=>limb([[0,.05,.02],[0,1.20,-.03]],[[.05,.06],[.042,.045]]),M.walnut,i*w/2,0,0);r.slab(M.walnut,i*w/2,0,.04,.075,.055,.34)}r.slab(M.walnut,0,.09,.06,w,.04,.17);r.slab(M.walnut,0,1.06,-.025,w,.055,.05)
  for(let i=0;i<n;i++){const u=-w/2+.135+i*.17,l=1.46+(i*3%4)*.045;r.shape('staff'+i%4,()=>limb([[0,0,0],[.004,l*.5,-.052],[0,l,-.105]],[[.026,.026],[.030,.030],[.028,.028]],{round:true}),i%2?M.pale:M.teak,u,.13,.105);r.ball(M.walnut,u,.13+l-.01,0,.052)}
  r.solid(0,.05,w+.1,.34)})
 // Low lectern on two boards cut to a waist, with an open book of blank pages. The reader is on the -z side.
 const rehal=(r,x,z,a,h=0)=>r.place(x,z,a,()=>{for(const s of [-1,1])r.shape('rehalside'+s,()=>{const q=new T.Shape();q.moveTo(-.205,0);q.lineTo(-.10,0);q.quadraticCurveTo(0,.055,.10,0);q.lineTo(.205,0);q.quadraticCurveTo(.150,.09,.150,.13);q.quadraticCurveTo(.150,.17,.205,.262);q.lineTo(-.205,.262);q.quadraticCurveTo(-.150,.17,-.150,.13);q.quadraticCurveTo(-.150,.09,-.205,0);return new T.ExtrudeGeometry(q,{depth:.020,bevelEnabled:false})},M.teak,0,0,s*.105-.010)
  r.slab(M.teak,0,.11,0,.27,.018,.20);r.top(M.teak,0,.26,0,.45,.022,.29)
  r.shape('openbook',()=>{const rows=[];for(let i=0;i<=1;i++){const row=[];for(let j=0;j<=14;j++){const u=j/7-1,e=Math.abs(u);row.push([u*.185,.012+.020*Math.sin(pi*Math.min(1,e*1.15+.02))*(1-.35*e)+.004*(1-e),(i-.5)*.25])}rows.push(row)}const low=rows.map(q=>q.map(([p,,v])=>[p,0,v]));return [facing(skin(rows,false),0,1,0),facing(skin([low[1],rows[1]],false),0,0,1),facing(skin([low[0],rows[0]],false),0,0,-1),facing(skin([low.map(q=>q[14]),rows.map(q=>q[14])],false),1,0,0),facing(skin([low.map(q=>q[0]),rows.map(q=>q[0])],false),-1,0,0)]},M.paper,0,.283,0)
  if(!h)r.solid(0,0,.42,.28)},h)
 // Scriptures in plain cream covers stand in a case of two columns; the tall one has drawers below. Back at -z.
 const library=(r,x,z,a,w=1.3,h=1.9,n=h>1.5?3:2)=>r.place(x,z,a,()=>{const d=.38,low=h>1.5?.34:.10,H=h-low-.05
  for(const i of [-1,1]){r.box(M.teak,i*(w/2-.018),.03,0,.036,h-.05,d);r.slab(M.teak,i*(w/2-.022),.03,d/2+.004,.044,h-.05,.014)}r.box(M.walnut,0,.05,-d/2+.008,w-.03,h-.08,.014);r.box(M.teak,0,low,.004,.034,H,d-.02)
  r.shape('casetop'+w.toFixed(2),()=>body(rect(w+.07,d+.06,.006),[[.035,-.06,.001],[.035,-.06],[.028,-.045],[.026,-.028],[.012,-.010],[.002,0],[0,.008],[0,.022],[.006,.030],[0,.030,.001]]),M.teak,0,h-.03,.006)
  r.slab(M.teak,0,.0,.004,w-.01,.085,d+.012);if(low>.2){r.box(M.teak,0,.085,0,w-.03,low-.085,d-.01);for(const s of [-1,1]){r.field(M.teak,s*w/4,.105,d/2-.004,w/2-.06,low-.13,.014);r.knob(s*w/4,.105+(low-.13)/2,d/2+.008)}}
  for(let i=0;i<=n;i++){const y=low+H*i/n-.024*(i===n);r.slab(M.teak,0,y,0,w-.05,.024,d-.012);if(i<n)for(const s of [-1,1]){let u=s*w/4-(w/4-.05);const end=s*w/4+(w/4-.045);for(let k=0;u<end-.05;k++){const e=r.luck(i*3+s,k,x),t=.046+.012*(e+.5);if(k%9===7){u+=.05;continue}
     r.shape('volume',()=>[body(rect(.05,.2,.006),[[0,0,.001],[0,0],[0,.25],[0,.25,.001]]),skin([[0,.25]].flatMap(([p,q])=>[p,q]).map(y=>Array.from({length:7},(_,j)=>[-.025+.05*j/6,y,.098+.010*Math.sin(pi*j/6)])),false)],k%4===1?M.wool:M.cream,u+t/2,y+.024,.03+.02*e);r.box(k%3?M.maroon:M.gold,u+t/2,y+.075,.1305+.02*e,.028,.012,.006);u+=t+.004}}}
  r.solid(0,0,w,d)})
 // Folded quilts, each doubled over, and a printed edge on the lowest.
 const quilts=(r,x,h,z,k=2,a=0,w=.66)=>r.place(x,z,a,()=>{for(let i=0;i<k;i++)r.shape('quilt'+w,()=>[0,1].map(j=>moved(cushion(w-.012*j,.50-.01*j,.062,{c:.035,low:.5,crown:.04,warp:([p,y,q])=>[p,y+.004*Math.sin(p*17+q*9+j),q]}),.004*j,j*.050,.003*j)).concat([limb([[-w/2+.03,.055,-.238],[w/2-.03,.055,-.238]],[[.105,.035]],{round:true,side:[0,1,0]})]),M.cotton,.012*r.luck(x,i,z),i*.106,.012*r.luck(z,i,x),.07*r.luck(x,z,i));r.wall(picture(r,'hem',.6,.05),0,.028,.2545,w-.07,.042)},h)
 // Low wooden sleeping platform of slats. Long side along x. made: a white mattress and a pillow; else folded quilts.
 const bedPaat=(r,x,z,a,n=0,made=false)=>r.place(x,z,a,()=>{for(const i of [-1,1])for(const j of [-1,1])r.post(M.teak,'square',i*.87,j*.29,.20,.085);for(const j of [-1,1])r.slab(M.teak,0,.115,j*.325,1.80,.075,.028);for(let i=0;i<4;i++)r.slab(M.teak,0,.19,-.273+i*.182,1.92,.038,.176)
  if(made){r.shape('paatbed',()=>cushion(1.84,.66,.115,{c:.05,low:.35,crown:.04,warp:([p,y,q])=>[p,y+.004*Math.sin(p*9+q*7)*(y>.05?1:0),q]}),M.cotton,0,.226,0);r.shape('paatpillow',()=>cushion(.34,.54,.12,{c:.05,low:.42,crown:.3,pinch:.05,warp:([p,y,q])=>[p,y+.006*Math.sin(p*21+q*9),q]}),M.cotton,-.70,.325,0,.06*r.luck(x,z))}
  else quilts(r,n%2?.42:-.35,.228,.0,n%3===1?1:2)
  r.solid(0,0,1.92,.74)})
 // Sthapanacharya: four crossed sticks tied in the middle, holding the cloth-wrapped symbol of the teacher.
 const sthapana=(r,x,z,a=0)=>r.place(x,z,a,()=>{r.box(M.walnut,0,0,0,.46,.06,.46);r.box(M.maroon,0,.06,0,.4,.008,.4)
  for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]])r.rod(M.pale,i*.13,.065,j*.13,.028,.66,-j*.34,i*.34)
  r.ball(cord,0,.33,0,.09,.06);r.soft(M.cotton,0,.62,0,.27,.09,.2,0,0,.04);r.soft(M.saffron,0,.7,0,.2,.07,.15,0,0,.03);r.ball(M.maroon,0,.755,0,.07,.05);r.solid(0,0,.5,.5)})
 // The teacher's bench of carved teak: a tall back with a scalloped crest between two posts, a white seat and two round bolsters. h0 is the step it stands on.
 const sinhasan=(r,x,z,a,h0=0)=>r.place(x,z,a,()=>{const w=1.52,d=.62
  for(const s of [-1,1]){r.shape('seatpost',()=>spun([[.001,0],[.036,0],[.040,.02],[.030,.05],[.036,.16],[.040,.30],[.034,.33],[.040,.36],[.034,.40],[.036,.70],[.028,.72],[.038,.75],[.038,.80],[.028,.83],[.036,.86],[.020,.885],[.034,.91],[.038,.94],[.030,.975],[.008,.99],[.001,1.02]]),M.teak,s*(w/2-.04),0,-d/2+.04)
   r.shape('seatfoot',()=>spun([[.001,0],[.034,0],[.042,.02],[.046,.05],[.032,.075],[.042,.11],[.046,.20],[.036,.24],[.046,.27],[.046,.36],[.001,.36]]),M.teak,s*(w/2-.05),0,d/2-.05);r.slab(M.teak,s*(w/2-.03),.24,0,.03,.12,d-.1)
   r.shape('seatarm',()=>limb([[0,.62,-.26],[0,.615,-.08],[0,.56,.06],[0,.47,.15],[0,.405,.17]],[[.045,.040],[.050,.045],[.048,.045],[.044,.050],[.050,.060]]),M.teak,s*(w/2-.045),0,0)}
  r.box(teakCarved,0,.215,d/2-.045,w-.16,.135,.026);r.slab(M.teak,0,.20,d/2-.045,w-.14,.022,.040);r.slab(M.teak,0,.05,d/2-.055,w-.14,.045,.032);r.top(M.teak,0,.355,0,w,.045,d,'lipped')
  const crest=e=>{const W=w/2-.075-e,p=[[-W,.42+e],[-W,.80-e*.5]];for(const [u,v,b] of [[-.62,.86,.035],[-.30,.93,.035],[-.12,1.0,.03]]){const [p0,q0]=p.at(-1),x1=u*W/.72*.86,y1=v-e;for(let j=1;j<=5;j++){const k=j/5;p.push([p0+(x1-p0)*k,q0+(y1-q0)*k+b*Math.sin(pi*k)])}}p.push([0,1.075-e]);return [...p,...p.slice(0,-1).reverse().map(([u,v])=>[-u,v])]}
  r.shape('crestframe',()=>ringOf(crest(0),crest(.045),.040),M.teak,0,0,-d/2+.022);r.shape('crestpanel',()=>new T.ExtrudeGeometry(edgeOf(crest(.040)),{depth:.022,bevelEnabled:false}),teakCarved,0,0,-d/2+.030)
  r.slab(M.teak,0,.655,-d/2+.052,w-.19,.040,.030);for(const u of [-.36,0,.36])r.slab(M.teak,u,.46,-d/2+.052,.034,.20,.026);for(const u of [-.54,-.18,.18,.54])r.shape('rosette',()=>moved(spun([[.001,0],[.062,0],[.066,.008],[.054,.014],[.046,.010],[.030,.012],[.018,.024],[.001,.028]]),0,0,0,0,pi/2),M.teak,u,.56,-d/2+.052)
  r.shape('seatpad',()=>cushion(w-.17,d-.09,.085,{c:.04,low:.4,crown:.06}),M.cotton,0,.40,.02)
  for(const s of [-1,1])r.shape('seatroll',()=>moved(spun([[.001,0],[.03,.002],[.075,.010],[.088,.035],[.090,.20],[.088,.365],[.075,.390],[.03,.398],[.001,.40]]),0,.09,-.2,0,pi/2),M.cotton,s*(w/2-.19),.468,.0)
  r.solid(0,0,w,d)},h0)
 // A single bed of carved teak with its head at -z: posts with ball tops, a carved head and rails, white sheets and a maroon throw across the foot.
 const carvedBed=(r,x,z,a,w=.96,l=1.98)=>r.place(x,z,a,()=>{const P=(k,h)=>[...both(s=>[spun([[.001,0],[.022,0],[.032,.02],[.034,.05],[.022,.075],[.026,.12],[.034,.18],[.036,.20],[.036,.40],[.028,.42],[.036,.45],[.030,h*.62],[.034,h-.19],[.024,h-.165],[.036,h-.14],[.036,h-.115],[.018,h-.10],[.030,h-.075],[.038,h-.045],[.030,h-.014],[.012,h-.006],[.001,h]])].map(g=>moved(g,s*(w/2-.036),0,0)))]
  r.shape('postshead'+w,()=>P(0,1.06),M.teak,0,0,-l/2+.036);r.shape('postsfoot'+w,()=>P(1,.70),M.teak,0,0,l/2-.036);for(const i of [-1,1])for(const j of [-1,1])r.foot(i*(w/2-.036),j*(l/2-.036),.05)
  const end=(k,y,h,rise,q)=>{const p=e=>{const W=w/2-.07-e;return [[-W,y+e],[-W,y+h-e],...Array.from({length:13},(_,i)=>{const t=i/12*2-1;return [t*W*.92,y+h-e+rise*Math.pow(Math.cos(t*pi/2),.8)+.012*Math.abs(Math.sin(t*pi*2))]}),[W,y+h-e],[W,y+e]]};r.shape('bedframe'+k,()=>ringOf(p(0),p(.040),.034),M.teak,0,0,q-.017);r.shape('bedpanel'+k,()=>{const g=new T.ExtrudeGeometry(edgeOf(p(.036)),{depth:.022,bevelEnabled:false});return g},teakCarved,0,0,q-.011)}
  end('head',.30,.46,.15,-l/2+.036);end('foot',.20,.29,.05,l/2-.036)
  for(const s of [-1,1]){r.box(teakCarved,s*(w/2-.030),.215,0,.024,.125,l-.12);for(const y of [.195,.335])r.slab(M.teak,s*(w/2-.030),y,0,.036,.022,l-.12)}
  r.shape('carvedmattress',()=>cushion(w-.095,l-.135,.21,{c:.05,low:.3,crown:.035,warp:([p,y,q])=>[p,y+.003*Math.sin(p*13+q*5)*(y>.12?1:0),q]}),M.cotton,0,.325,0);r.shape('sheetfold',()=>body(rect(w-.12,.24,.02,4),[[0,0,.001],[.004,0],[0,.006],[.003,.014],[0,.016,.001]],([p,y,q])=>[p,y-.045*Math.max(0,Math.abs(p)/(w/2)-.72),q]),M.cotton,0,.531,-l*.17)
  r.shape('carvedpillow',()=>cushion(.66,.40,.15,{c:.05,low:.42,crown:.35,pinch:.06,warp:([p,y,e])=>[p,y+.007*Math.sin(p*19+e*7)+.005*Math.sin(e*26-p*5),e]}),M.white,.0,.523,-l/2+.31,.05,-.12)
  const A=(w-.095)/2,path=[[-A-.004,.43],[-A+.004,.485],[-A+.05,.528],[-A*.5,.541],[0,.5445],[A*.5,.541],[A-.05,.529],[A+.012,.488],[A+.042,.425],[A+.050,.34],[A+.052,.25],[A+.056,.17]]
  const cloth=(key,m,z0,z1,up)=>r.shape(key,()=>{const N=FINE?10:4,rows=Array.from({length:N+1},(_,i)=>{const v=z0+(z1-z0)*i/N;return path.map(([p,y],j)=>[p+(j>8?.010*Math.sin(v*31+j*.3)+up:0),y+(j<9?up:0)+.002*Math.sin(v*23+p*8),v+(j>8?(v-(.5))*.03*(j-8)/3:0)])});return facing(skin(rows,false),1,1,0)},m)
  cloth('throw',M.maroon,.26,.70,.004);for(const [i,z0,t] of [[0,.285,.012],[1,.312,.006],[2,.642,.006],[3,.663,.012]])cloth('throwline'+i,M.cream,z0,z0+t,.0065)
  r.solid(0,0,w,l)})
 // A table of teak doors under a marble top, with a white bowl let into the top and a brass tap. Its back is at z = 0.
 const sinkTable=(r,x,z,a,w=1.50,d=.50,h=.82)=>r.place(x,z,a,()=>{const c=d/2,t=.035,y=h-t,m=.265
  r.box(M.walnut,0,0,c-.02,w-.05,.09,d-.07);r.box(M.teak,0,.09,c,w-.02,.55,d-.03);for(const e of [.015,d-.015])r.box(M.teak,0,.64,e+(e<c?.012:-.012),w-.02,y-.64,.024);for(const e of [-1,1])r.box(M.teak,e*(w/2-.022),.64,c,.024,y-.64,d-.03)
  const n=3,q=(w-.05)/n;for(let i=0;i<n;i++){const u=-w/2+.025+q*(i+.5);r.slab(M.teak,u,.115,d-.006,q-.012,y-.135,.02);r.box(teakBel,u,.175,d+.005,q-.12,y-.255,.007);r.pull(u+(i===2?-1:1)*(q/2-.035),h*.5,d+.004,.09)}
  // The top has a real hole; the bowl hangs in it and its rim lies level with the stone.
  r.shape('sinktop',()=>moved(ringOf(rect(w,d+.03,.012)(0),ovalLine(.47,.33,2.3)(0),t),0,0,0,0,-pi/2),marbleB,0,y,c+.015)
  r.shape('sunkbowl',()=>facing(body(ovalLine(.49,.35,2.3),[[0,.160],[.006,.163],[.012,.160],[.018,.135],[.032,.060],[.060,.018],[.100,.002],[.100,0,.001]]),0,1,0),M.ceramic,0,h-.160,m);r.disc(M.brassy,0,h-.155,m,.05)
  r.slab(marbleB,0,h,.012,w,.10,.022)
  r.shape('sinktap',()=>[spun([[.001,0],[.026,0],[.026,.010],[.015,.016],[.014,.05],[.001,.05]]),limb([[0,.03,0],[0,.15,0],[0,.205,.045],[0,.195,.100],[0,.150,.118]],[[.022,.022]],{round:true,n:FINE?14:8})],M.brassy,0,h,.062)
  for(const e of [-1,1])r.shape('sinkvalve',()=>[spun([[.001,0],[.022,0],[.022,.008],[.012,.014],[.012,.035],[.001,.036]]),limb([[-.028,.038,0],[.028,.038,0]],[[.012,.012]],{round:true})],M.brassy,e*.10,h,.062)
  r.solid(0,c,w,d)})
 // A bench of white marble on two carved ends of teak, with a long printed cushion.
 const stoneBench=(r,x,z,a,w=1.8)=>r.place(x,z,a,()=>{for(const s of [-1,1]){r.shape('scrollend',()=>{const p=new T.Shape();p.moveTo(-.20,0);p.lineTo(.20,0);p.lineTo(.20,.05);p.quadraticCurveTo(.13,.07,.13,.13);p.quadraticCurveTo(.13,.20,.18,.235);p.quadraticCurveTo(.215,.27,.19,.32);p.lineTo(-.19,.32);p.quadraticCurveTo(-.215,.27,-.18,.235);p.quadraticCurveTo(-.13,.20,-.13,.13);p.quadraticCurveTo(-.13,.07,-.20,.05);const g=new T.ExtrudeGeometry(p,{depth:.075,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:1});g.rotateY(pi/2);g.translate(-.0375,0,0);return g},M.walnut,s*(w/2-.16),0,0);r.foot(s*(w/2-.16),0,.08,.42)}
  r.slab(M.walnut,0,.13,0,w-.36,.06,.035);r.shape('stoneslab'+w.toFixed(2),()=>board(w,.46,.055,{c:.014,r:.012}),marbleB,0,.32,0)
  r.shape('longcushion'+w.toFixed(2),()=>cushion(w-.10,.40,.078,{c:.04,low:.45,crown:.08}),M.printM,0,.374,0);r.shape('piping'+w.toFixed(2),()=>{const W=w/2-.052,D=.198;return limb([[-W+.02,.035,D],[W-.02,.035,D]],[[.010,.010]],{round:true,side:[0,1,0]})},M.maroon,0,.374,0);r.solid(0,0,w,.46)})
 // A fluted urn of pink stone with a broad-leaved plant, h tall.
 const vase=(r,x,z,h=1.2)=>r.place(x,z,6*r.luck(x,z,3),()=>{r.shape('flutedurn',()=>{const N=FINE?56:28,line=(q,f)=>Array.from({length:N},(_,j)=>{const t=j*2*pi/N,k=q*(1-f*(1-Math.pow(Math.abs(Math.sin(t*7)),.6)));return [k*Math.cos(t),k*Math.sin(t)]}),P=[[.001,0],[.150,0],[.156,.018],[.156,.045],[.125,.062],[.122,.085,.02],[.160,.13,.09],[.196,.22,.10],[.212,.32,.10],[.205,.40,.08],[.180,.450,.03],[.176,.470],[.205,.480],[.216,.495],[.216,.525],[.200,.535],[.178,.530],[.172,.49],[.001,.49]];return skin(P.map(([q,y,f=0])=>line(q,f).map(([u,v])=>[u,y,v])))},pinkB);r.disc(M.soil,0,.497,0,.34)
  const L=h-.50;for(let i=0;i<(FINE?15:9);i++){const t=i*2.4+.3,q=(i+.5)/15,k=i%3;r.tilt(.05*q*Math.sin(t),.48,.05*q*Math.cos(t),t,.10+.62*q,0,()=>{const {g,at,size}=kept('broadleaf'+k,()=>[blade(1,.25,{bend:[.55,.8,.68][k],fold:.22,peak:.56,n:FINE?8:4,twist:[.15,-.2,0][k]}),limb([[0,-.02,0],[0,.22,.012]],[[.030,.030],[.020,.020]],{n:1})]),l=L*(1.22-.42*q);r.put(g,i%4?M.frond:M.leaf,...at.map(v=>v*l),...size.map(v=>v*l))})}
  r.solid(0,0,.42,.42)})
 const navkar=(c,W,H)=>{c.fillStyle='#fbf1d8';c.fillRect(0,0,W,H);c.strokeStyle='#8c2f1d';c.lineWidth=W*.012;c.strokeRect(W*.025,W*.025,W*.95,H-W*.05);c.textAlign='center';c.textBaseline='middle'
  const l=['णमो अरिहंताणं','णमो सिद्धाणं','णमो आयरियाणं','णमो उवज्झायाणं','णमो लोए सव्व साहूणं','एसो पंच णमोक्कारो, सव्व पावप्पणासणो','मंगलाणं च सव्वेसिं, पढमं हवइ मंगलं']
  l.forEach((t,i)=>{c.fillStyle=i<5?'#7a1f12':'#27336f';c.font=`600 ${H*(i<5?.094:.074)}px serif`;c.fillText(t,W/2,H*(.13+i*.125),W*.9)})}
 // A short framed saying.
 const saying=(...lines)=>(c,W,H)=>{c.fillStyle='#f6ead0';c.fillRect(0,0,W,H);c.strokeStyle='#a9772f';c.lineWidth=W*.02;c.strokeRect(W*.04,W*.04,W*.92,H-W*.08);c.fillStyle='#8c2f1d';c.textAlign='center';c.textBaseline='middle';c.font=`600 ${Math.min(H*.5/lines.length,H*.26)}px serif`;lines.forEach((t,i)=>c.fillText(t,W/2,H*(i+1)/(lines.length+1),W*.86))}
 // Line with washed white cloths, along x, on two wall brackets. Its back is at -z.
 const clothLine=(r,x,z,a,w=1.8,h=1.95)=>r.place(x,z,a,()=>{for(const i of [-1,1])r.box(M.walnut,i*w/2,h-.02,.05,.035,.05,.12);r.box(cord,0,h,.1,w,.012,.012)
  const n=Math.floor(w/.45);for(let i=0;i<n;i++){const u=-w/2+w/n*(i+.5),t=.42+(i*7%3)*.1;r.soft(i%3===1?M.cream:M.cotton,u,h+.014-t,.116,.3,t,.012,0,0,.005);r.soft(i%3===1?M.cream:M.cotton,u,h+.014-t*.7,.084,.3,t*.7,.012,0,0,.005);r.box(M.cotton,u,h+.008,.1,.3,.016,.04)}})

 Object.assign(borrowed,{eat,water,staffs,patra})

 // Two narrow curtains at the sides of a window of width w, on one rail, so the window stays clear.
 const drapes=(r,x,z,a,w,m)=>r.place(x,z,a,()=>{for(const i of [-1,1])r.curtain(i*(w/2+.1),0,0,.32,.8,2.53,m,false),r.ball(M.brassy,i*(w/2+.34),2.55,.08,.045);r.rod(M.brassy,0,2.55,.08,.022,w+.68,0,pi/2)})

 // The sample every other room follows: a care room where volunteers look after visiting and elderly monks.
 room({id:'vaiyavach',name:'Vaiyavach Kendra',english:'Care room for monks and nuns',b:'w',f:0,rect:[8.85,-18.7,13.68,-15.1],stand:[13.0,-15.75],look:[10.4,-17.6],
  about:'Volunteers serve visiting and elderly monks here: two simple cots, a seat, medicines and boiled water.'},r=>{
  r.floor(own(r,'rug',1.25,1.95,ART.rug,1),11.77,.0135,-16.85,1.25,1.95,0);r.box(M.cotton,11.77,.003,-16.85,1.23,.009,1.93);for(const s of [-1,1])for(let i=0;i<34;i++)r.box(M.cotton,11.77+(i-16.5)*.036,.003,-16.85+s*1.005,.011,.004,.065,.35*r.luck(i,s))
  // Two separate beds with their heads on the west wall and a small table between them. No free-standing cupboard: the client had it taken out.
  carvedBed(r,9.88,-18.16,pi/2);carvedBed(r,9.88,-16.42,pi/2)
  r.table(9.10,-17.29,pi/2,.46,.44,.55);r.place(9.10,-17.29,pi/2,()=>{r.box(teakCarved,0,.425,.233,.36,.055,.008);r.knob(0,.455,.24)});r.matka(9.10,.55,-17.29,M.brassy,.62)
  r.chair(9.20,-15.46,pi/2,M.maroon)
  r.settee(13.42,-16.95,-pi/2,1.0,M.printM,.42)
  r.sideboard(12.15,-15.33,pi,.9,.86,.36,2);r.box(M.maroon,11.95,.86,-15.33,.26,.16,.18);r.box(M.paper,11.95,.9,-15.424,.10,.03,.004);r.box(M.paper,11.95,.9,-15.424,.03,.10,.005);r.matka(12.4,.86,-15.33,M.copper,.62)
  fresco(r,10.42,1.16,-18.7,0,picture(r,'spray',.80,1.12),.72,1.0,{rise:.36,e:.055,d:.05,sill:true});r.sconce(10.42,2.40,-18.7,0)
  r.fan(11.27,-17.9)
  for(const x of [9.9,11.82])r.curtain(x,-15.1,pi,.36,.75,2.5,M.cream)
 })

 room({id:'gochari',name:'Gochari Room',english:'Where monks eat the food collected as alms',b:'w',f:0,rect:[8.85,-22.8,11.9,-18.85],stand:[11.35,-19.45],look:[9.6,-21.6],tilt:-.34,
  about:'Monks eat quietly here, seated on wool mats, from wooden bowls, and drink boiled water strained through cloth.'},r=>{
  const {box,rod,soft}=r
  eat(r,9.50,-21.55,pi/2,0,true);eat(r,9.62,-20.30,pi/2,1,true);eat(r,10.75,-21.95,0,2,true)
  water(r,9.14,-22.50,M.clayPot,1);water(r,9.56,-22.55,M.clayPot,.76)
  // A niche with a lobed arch: bowls on the left, water pots on the right.
  r.place(8.85,-20.75,pi/2,()=>{const w=1.12,t=.86,h=1.20,rise=.46,g=e=>ogee(w+2*e,t+1.2*e,rise+e*.5).map(([u,v])=>[u,Math.max(v,.0005)]);r.shape('potniche',()=>ringOf(g(.085),g(0),.15),M.pink,0,h,.002);r.shape('potnichelip',()=>ringOf(g(.10),g(.055),.018),M.pink,0,h,.148);r.put(panelOf('potback',ogee(w,t,rise),w,t),M.plaster,0,h,.0095,1,1,1)
   for(const s of [-1,1])box(M.pink,s*(w/2+.045),h+t-rise-.03,.085,.13,.045,.19);box(M.pink,0,h-.075,.09,w+.26,.055,.19);box(M.teak,0,h-.02,.09,w+.02,.024,.175)
   const bowl=(u,y,s)=>r.turn(M.teak,u,y,.095,[[.001,0],[.045,0],[.050,.008],[.085,.035],[.105,.075],[.108,.095],[.101,.095],[.095,.072],[.070,.030],[.001,.022]],s);bowl(-.30,h+.004,1.1);bowl(-.30,h+.052,.86);r.matka(.13,h+.004,.105,M.clayPot,.70);r.matka(.36,h+.004,.095,M.clayPot,.52)})
  drapes(r,10.07,-22.8,0,1.19,M.cream)
  // Small cupboard with spare bowls on top.
  r.cupboard(9.6,-19.1,pi,1.1,1.05,.42)
  patra(r,9.22,1.085,-19.1,red,1.2);patra(r,9.5,1.085,-19.08,ink,1.2);patra(r,9.5,1.155,-19.08,red,.9);for(let i=0;i<3;i++)soft(M.cotton,9.92,1.085+i*.035,-19.1,.28,.033,.26,0,0,.012)
  clothLine(r,9.85,-18.85,pi,1.7)
  staffs(r,10.75,-19.02,pi,2)
  rajoharan(r,9.18,0,-19.62,.55)
  r.fan(10.2,-19.8);r.sconce(8.85,2.36,-20.75,pi/2)
  // WC and bath strip on the east side.
  for(const [z,d] of [[-22.2,1.2],[-20.45,2]])r.tiles(13.25,z,-pi/2,d,1.55)
  r.tiles(12.65,-22.8,0,1.2,1.55);r.tiles(12.65,-19.45,pi,1.2,1.55)
  r.wc(13.25,-22.38,-pi/2);r.bucket(12.35,-22.55)
  r.basin(13.25,-21.1,-pi/2);r.mirror(13.25,1.05,-21.22,-pi/2,.34,.55);r.bucket(12.6,-19.75);r.tube(M.chrome,[[12.6,.75,-19.45],[12.6,.76,-19.55],[12.6,.68,-19.6]],.014);r.towel(12.05,1.45,-19.95,pi/2,M.cotton);r.stool(12.95,-20.3,M.teak,.3)
 })

 room({id:'sadhu',name:'Sadhu Bhagwant Upashray and Vihar Dham',english:'Hall where monks stay, study and teach',b:'w',f:0,rect:[-14.36,-2.63,-3.35,4.87],stand:[-13.35,1.1],look:[-4,1.1],tilt:-.16,
  about:'Travelling monks stay here, study the scriptures and give discourses to listeners seated on the floor.'},r=>{
  const {box,rod,soft}=r
  // The teaching seat on the east wall, on a marble step under a carved arch, with a screened window on each side.
  throneArch(r,-3.35,1.12,-pi/2);dais(r,-3.37,1.12,-pi/2,2.42,1.02);sinhasan(r,-3.90,1.12,-pi/2,.14)
  for(const z of [-.38,2.62])jaliWindow(r,-3.35,z,-pi/2)
  r.dhurrie(-4.78,1.12,.50,1.95,'maroon');sthapana(r,-3.72,3.45)
  r.disc(picture(r,'lotusRing',1.3,1.3,.24),-9.05,.0068,1.12,1.34)
  // Listeners: two blocks of mats with low lecterns, a clear aisle between them.
  let n=0;for(const x of [-6.45,-7.75,-9.05,-10.35])for(const z of [-.98,.09,2.15,3.22]){asan(r,x-.10,z);if(n%7!==3&&n!==13)rehal(r,x+.46,z,pi/2);else bajoth(r,x+.46,z,pi/2,.56,.32,.21);n++}
  // Sleeping platforms along the north wall, with folded quilts.
  bedPaat(r,-12.45,-2.22,0,0);bedPaat(r,-10.45,-2.22,0,3);bedPaat(r,-7.27,-2.22,0,2);bedPaat(r,-5.27,-2.22,0,1)
  // South wall: staffs, scriptures and water.
  library(r,-13.02,4.66,pi,.98);library(r,-12.0,4.66,pi,.98)
  staffs(r,-10.85,4.68,pi,4)
  r.place(-7.42,4.56,pi,()=>{r.legs(M.teak,1.12,.40,.17,.06);r.slab(M.teak,0,.12,.17,1.0,.05,.02);r.top(M.teak,0,.17,0,1.16,.035,.44);r.matka(.17,.205,0,M.brassy,1.12);r.matka(-.22,.205,.03,M.brassy,.94);r.solid(0,0,1.16,.44)})
  library(r,-5.6,4.66,pi,1.4,1.14)
  fresco(r,-6.42,1.10,-2.63,0,r.art('mural_bloom'),1.06,1.14,{rise:.50});fresco(r,-7.2,1.10,4.87,pi,picture(r,'lotuses',1.06,1.14),1.06,1.14,{rise:.50})
  r.sconce(-6.42,2.42,-2.63,0);r.sconce(-7.2,2.42,4.87,pi);r.tubeLight(-11.9,2.6,-2.63,0);r.tubeLight(-11.9,2.6,4.87,pi)
  clothLine(r,-11.5,-2.63,0,1.6,1.9)
  // The Navkar mantra and two sayings on the west wall, round the door.
  r.frame(-14.36,1.32,2.72,pi/2,1.15,.72,navkar,M.teak);r.frame(-14.36,1.45,4.05,pi/2,.8,.5,saying('अहिंसा परमो धर्मः'));r.frame(-14.36,1.45,-.7,pi/2,.9,.55,saying('क्षमा','वीरस्य भूषणम्'))
  r.sign(-14.36,2.5,1.15,pi/2,'उपाश्रय','Silence please',1.0)
  for(const z of [-.55,2.85])r.fan(-11.6,z),r.fan(-6.4,z)
  // One corner Gochari room, north west.
  eat(r,-11.55,-5.3,-pi/2,0);eat(r,-11.55,-4.1,-pi/2,1);eat(r,-13.75,-5.3,pi/2,2)
  water(r,-11.2,-6.5,M.clayPot);water(r,-11.65,-6.52,M.brassy,.8)
  r.cupboard(-14.1,-6.45,pi/2,.6,1.05,.45);patra(r,-14.1,1.085,-6.55,red,1.2);patra(r,-14.1,1.085,-6.33,ink,1.2)
  clothLine(r,-10.94,-4.7,-pi/2,1.8);r.frame(-14.4452,1.4,-4.6,pi/2,.6,.4,saying('जयणा'));r.tubeLight(-12.65,2.6,-2.78,pi)
  // One WC, south west of the hall, and the washing place at the end of the passage.
  r.tiles(-10.79,6.77,pi/2,2.4,1.55);r.tiles(-10.19,7.97,pi,1.2,1.55);r.wc(-10.22,7.97,pi);r.basin(-10.79,6.55,pi/2);r.bucket(-10.55,7.25)
  r.tiles(-8.9,7.97,pi,1.08,1.55);r.basin(-8.9,7.97,pi);r.mirror(-8.9,1.1,7.97,pi,.45,.6)
  // Reeded doors of the built-in cupboards beside the WCs, with a brass plate.
  for(const z of [-2.98,5.22])for(const [x,a] of [[-9.44,pi/2],[-8.36,-pi/2]])r.place(x,z,a,()=>{box(M.walnut,0,.1,.006,.38,2.0,.012);for(const s of [-1,1])box(M.teak,s*.165,.1,.012,.05,2.0,.022);for(const h of [.1,2.03])box(M.teak,0,h,.012,.30,.07,.020);for(let i=0;i<7;i++)rod(M.teak,(i-3)*.040,.17,.012,.030,1.86);box(M.brassy,0,.99,.030,.30,.075,.006);r.knob(.11,1.028,.032)})
 })

 room({id:'sadhvi',name:'Sadhvi Bhagwant Upashray and Vihar Dham',english:'Hall where nuns stay, study and teach',b:'w',f:0,rect:[27.52,-26.88,35.02,-15.38],stand:[31.25,-16.65],look:[31.6,-25.8],tilt:-.2,
  about:'Travelling nuns stay here, study together and teach listeners who sit in arcs around the teaching seat.'},r=>{
  const {box,rod,soft}=r
  // The teaching seat between the two windows: a low bench on a marble step under a painted arch.
  dais(r,31.67,-26.86,0,2.15,1.0);r.place(31.67,-26.42,0,()=>bajoth(r,0,0,0,1.12,.50,.34),.14)
  fresco(r,31.67,.30,-26.88,0,M.plaster,1.10,2.16,{rise:.52,e:.042,d:.026})
  sthapana(r,29.95,-26.45)
  // Listeners sit in three arcs, facing the seat, with low desks before them. The first arc is short, so a way stays open to the seat.
  for(const [R,wide,list] of [[1.75,.46,[-.5,0,.5]],[2.80,.365,[-.80,-.40,0,.40,.80]],[3.95,.29,[-.66,-.33,.33,.66]]])for(const t of list){arcMat(r,31.67,-26.2,t,R,wide);r.place(31.67,-26.2,t,()=>pidha(r,0,R-.17,0,.50-.04*(R<2)))}
  r.disc(picture(r,'lotusRing',1.3,1.3,.24),31.45,.0068,-20.95,1.36)
  // Study place in the south half: a wide low table on a maroon rug, with a mat at each end.
  r.box(M.maroon,31.25,.003,-18.55,2.98,.009,2.28);r.floor(picture(r,'carpet',3.0,2.3,1),31.25,.0135,-18.55,3.0,2.3)
  bajoth(r,31.25,-18.45,0,1.30,.66,.34);r.place(0,0,0,()=>{for(const s of [-1,1])asan(r,31.25+s*1.04,-18.35,0,.66)},.0115)
  // Sleeping platforms along both side walls.
  bedPaat(r,27.93,-19.18,-pi/2,0,true);bedPaat(r,27.93,-17.2,-pi/2,1,true);bedPaat(r,34.61,-19.18,-pi/2,2,true);bedPaat(r,34.61,-17.2,-pi/2,3,true)
  // Scriptures on the north half of the side walls, then a painted panel.
  for(const [x,a] of [[27.52,pi/2],[35.02,-pi/2]]){library(r,x+(x<30?.2:-.2),-25.3,a,1.2,1.95);fresco(r,x,1.06,-22.98,a,picture(r,'spray',.80,1.12),1.02,1.62,{rise:.52});r.sconce(x,2.05,-24.18,a)}
  water(r,31.95,-15.62,M.brassy) // Clear of the way to the door in the east wall.
  staffs(r,29.75,-15.56,pi,6)
  clothLine(r,32.7,-15.38,pi,2.2,1.9)
  r.cupboard(32.85,-15.64,pi,1.2,1.0,.48);for(let i=0;i<4;i++)soft([M.cotton,M.wool][i%2],32.6,1.035+i*.04,-15.64,.34,.038,.28,0,0,.014);patra(r,33.05,1.035,-15.66,red,1.2);patra(r,33.3,1.035,-15.62,ink,1.1)
  r.frame(28.32,1.3,-15.38,pi,1.1,1.0,navkar,M.teak);r.frame(35.02,1.35,-18.2,-pi/2,.9,.55,saying('मिच्छामि दुक्कडम्'));r.frame(27.52,1.35,-18.2,pi/2,.9,.55,saying('परस्परोपग्रहो','जीवानाम्'))
  drapes(r,30.02,-26.88,0,1.5,M.cream);drapes(r,33.32,-26.88,0,1.5,M.cream)
  r.sign(31.25,2.5,-15.38,pi,'उपाश्रय','Silence please',1.0)
  for(const x of [29.4,33.2])for(const z of [-23.6,-18.4])r.fan(x,z)
  for(const x of [27.52,35.02])r.tubeLight(x,2.65,-17.3,x<30?pi/2:-pi/2)
  // A sink let into a marble table at the end of the passage between the WCs, on both sides of the hall, as the client asked on 2026-12-30.
  for(const [x,a] of [[24.41,pi/2],[38.12,-pi/2]]){r.tiles(x,-21.09,a,1.56,1.55);sinkTable(r,x+.012*Math.sign(a),-21.09,a);r.roundMirror(x+.02*Math.sign(a),1.42,-21.09,a,.62)}
 })

 room({id:'lobby',name:'Lobby and Common Area',english:'Shared sitting space at the entrance to the rooms',b:'w',f:0,rect:[-14.36,-14.8,-3.35,-6.93],stand:[-5.0,-13.5],look:[-10.6,-8.4],tilt:-.17,
  about:'Visitors leave their shoes, drink water, read the notices and wait here before going in to the monks and nuns.'},r=>{
  const {box,rod,soft}=r
  // Benches with printed cushions under the windows and along the east wall.
  stoneBench(r,-12.65,-7.2,pi,1.8);stoneBench(r,-5.1,-7.2,pi,1.7);stoneBench(r,-3.64,-10.5,-pi/2,1.8)
  // The wall before the shaft: a screen of pierced marble lit from behind, with the great painted tree in the middle.
  r.place(-8.90,-6.93,pi,()=>{const H=r.hang+.03,L=3.76,s=L/12,h0=.20,n=Math.floor((H-.33-h0)/s),sy=(H-.33-h0)/n,w=2.42,t=1.70,h=h0+sy*2.35
   box(dawn,0,h0,.004,L,H-.33-h0,.004);const {g,size}=kept('marblescreen',lattice(s,.022));for(let i=0;i<12;i++)for(let j=0;j<n;j++){const u=(i-5.5)*s,v=h0+j*sy;if(Math.abs(u)+s/2<w/2&&v>h&&v+sy<h+t)continue;r.put(g,M.marble,u,v,.032,s,sy,size[2])}
   box(M.pink,0,0,.022,L,h0,.044);box(M.pink,0,h0-.03,.028,L,.035,.056);for(const k of [-1,1])box(M.marble,k*(L/2-.02),h0,.028,.04,H-.33-h0,.040)
   r.shape('grovepanel',()=>board(w+.05,.04,t+.05,{c:.006,r:.008}),M.marble,0,h-.025,.052);r.wall(picture(r,'grove',w,t),0,h,.0745,w,t);r.wall(r.art('mural_bloom'),0,h+.11,.0775,1.62,1.46);r.box(M.pink,0,h-.06,.060,w+.12,.04,.075)
   box(M.pink,0,H-.328,.022,L,.034,.044);box(M.vine,0,H-.295,.016,L,.21,.030);box(M.pink,0,H-.085,.028,L,.032,.056);box(M.cove,0,H-.062,.012,L,.034,.024)})
  for(const [x,z,h] of [[-10.95,-7.33,1.34],[-6.85,-7.33,1.30],[-13.98,-12.72,1.26],[-13.95,-7.40,1.30],[-3.8,-7.28,1.26],[-11.05,-14.5,1.26]])vase(r,x,z,h)
  // Shoe cabinet with cane doors on the west wall, two pairs of slippers beside it.
  r.sideboard(-14.12,-9.72,pi/2,2.24,.92,.40,4)
  for(const [z,m] of [[-8.35,M.maroon],[-8.05,M.indigo]])for(const s of [-1,1]){soft(m,-13.95,.004,z+s*.065,.26,.026,.10,0,0,.012);box(M.gold,-13.90,.03,z+s*.065,.045,.016,.09)}
  // Drinking water under a lobed arch: a brass urn with a tap and a clay pot on a counter of inlaid marble.
  r.place(-14.36,-11.70,pi/2,()=>{fresco(r,0,.80,0,0,marbleB,1.30,1.56,{rise:.60,e:.075,d:.075});r.sconce(0,1.86,.01,0)
   box(marbleB,0,.04,.27,1.46,.76,.50);box(M.pink,0,0,.27,1.48,.05,.52);r.top(marbleB,0,.80,.28,1.54,.05,.58);box(M.inlay,0,.675,.522,1.30,.075,.006);for(const [h,t] of [[.13,.010],[.635,.010]])box(M.maroonS,0,h,.522,1.30,t,.005);for(const s of [-1,1])box(M.maroonS,s*.645,.13,.522,.010,.51,.005)
   r.shape('waterurn',()=>spun([[.001,0],[.10,0],[.105,.012],[.07,.03],[.06,.05],[.09,.07],[.135,.12],[.150,.20],[.145,.28],[.115,.33],[.105,.345],[.125,.36],[.125,.372],[.10,.385],[.07,.41],[.03,.43],[.014,.44],[.02,.46],[.012,.478],[.001,.482]]),M.brassy,-.28,.905,.24);for(let i=0;i<4;i++){const t=i*pi/2+pi/4;r.shape('urnleg',()=>limb([[0,.065,0],[.03,.04,0],[.045,0,0]],[[.018,.018],[.016,.016],[.024,.014]],{side:[0,0,1]}),M.brassy,-.28+.085*Math.cos(t),.85,.24-.085*Math.sin(t),t)}
   for(const s of [-1,1])r.tube(M.brassy,[[-.28+s*.140,1.16,.24],[-.28+s*.19,1.17,.24],[-.28+s*.185,1.09,.24],[-.28+s*.146,1.07,.24]],.008);r.tube(M.brassy,[[-.28,.975,.37],[-.28,.98,.425],[-.28,.94,.435]],.011);rod(M.brassy,-.28,.985,.41,.012,.045);box(M.brassy,-.28,1.028,.41,.05,.008,.010)
   r.matka(.30,.85,.25,M.clayPot,.86);r.solid(0,.28,1.54,.60)})
  // Donation box on a stand by the north window.
  r.place(-7.8,-14.68,0,()=>{box(teakCarved,0,0,0,.34,.75,.28);box(M.teak,0,.75,0,.46,.34,.36);box(M.brassy,0,1.09,0,.48,.03,.38);box(M.black,0,1.121,0,.18,.004,.025);r.wall(r.picture(.4,.2,saying('दान पेटी','Donation box')),0,.82,.182,.4,.2);r.solid(0,0,.46,.36)})
  const panel=(x,z,a)=>fresco(r,x,1.10,z,a,picture(r,'spray',.80,1.12),.80,1.20,{rise:.42,e:.05,d:.03})
  panel(-10.55,-14.95,0);panel(-3.35,-12.4,-pi/2);panel(-3.35,-8.45,-pi/2)
  r.sign(-6.17,2.5,-14.95,0,'वैयावच्च केन्द्र','Vaiyavach Kendra',1.6)
  r.fan(-11.2,-9.6);r.fan(-5.5,-10.0);r.fan(-10.2,-13.2)
  for(const x of [-11.30,-6.55])r.sconce(x,1.95,-6.93,pi);r.sconce(-14.36,1.95,-8.1,pi/2);r.sconce(-3.35,1.95,-11.85,-pi/2)
  drapes(r,-12.65,-6.93,pi,1.5,M.cream);drapes(r,-5.1,-6.93,pi,1.5,M.cream)
 })
}
