// Rooms for learning and gathering: Gyan Shala, computer class, weaving, playschool, the hall, its changing room and kitchen.
{
 // Lettering centred on a canvas. size is the letter height in pixels.
 const words=(c,text,x,y,size,color,max,font='Georgia')=>{c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font=`600 ${size}px ${font}`;c.fillText(text,x,y,max)}
 const fill=(c,color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 // A card with lines of writing.
 const chart=(lines,ink='#7a2430',ground='#f4ead0')=>(c,W,H)=>{fill(c,ground,0,0,W,H);c.strokeStyle='#b8862f';c.lineWidth=W*.02;c.strokeRect(W*.04,W*.04,W*.92,H-W*.08)
  const q=H*.82/lines.length;lines.forEach((t,i)=>words(c,t,W/2,H*.09+q*(i+.5),Math.min(q*.62,W*.11),ink,W*.84))}
 // The open palm with a wheel, for ahimsa.
 const palm=(c,W,H)=>{fill(c,'#f4ead0',0,0,W,H);const s=Math.min(W,H*.78)/100,x=W/2;c.strokeStyle='#9c3b1c';c.lineCap='round';c.lineWidth=13*s
  for(const [dx,top] of [[-21,24],[-7,14],[7,14],[21,24]]){c.beginPath();c.moveTo(x+dx*s,top*s);c.lineTo(x+dx*s,60*s);c.stroke()}
  c.beginPath();c.moveTo(x-38*s,44*s);c.lineTo(x-24*s,66*s);c.stroke();c.fillStyle='#9c3b1c';c.beginPath();c.ellipse(x,66*s,29*s,23*s,0,0,pi*2);c.fill()
  c.strokeStyle='#f4ead0';c.lineWidth=1.8*s;c.beginPath();c.arc(x,64*s,16*s,0,pi*2);c.stroke()
  for(let i=0;i<12;i++){c.beginPath();c.moveTo(x,64*s);c.lineTo(x+16*s*Math.cos(i*pi/6),64*s+16*s*Math.sin(i*pi/6));c.stroke()}
  words(c,'अहिंसा',x,H*.9,H*.11,'#7a2430',W*.8)}
 // ---- Painted and printed things of these rooms. Each picture is drawn once.
 const kits=new Map(),keep=(k,f)=>{if(!kits.has(k)){const m=f();if(m===M.white)return m /* The room is only being measured. The picture is made when a visitor comes. */;kits.set(k,m)}return kits.get(k)}
 // A painting on lime plaster. The ground has the colour of the wall, so it has no edge.
 const PLASTER='#'+M.plaster.color.getHexString(),small=typeof LOW!=='undefined'&&LOW?.5:1
 const paint=(key,W,H,draw,rough=.96,trim)=>keep(key,()=>stuff(0xffffff,{map:texture(Math.round(W*small),Math.round(H*small),c=>{c.scale(small,small);c.lineCap=c.lineJoin='round';draw(c,W,H)}),rough,trim}))
 // A printed cloth whose picture repeats every tile metres. It works on cushions and folds, which have no picture coordinates.
 const cloth=(key,W,H,tile,draw,grain='weave',rough=.95,shift)=>keep(key,()=>{const map=texture(W,H,c=>{c.lineCap=c.lineJoin='round';draw(c,W,H)});map.wrapS=map.wrapT=T.RepeatWrapping;return stuff(0xffffff,{map,tile,grain,rough,shift})})
 const line=(c,col,w,...p)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);if(p.length===4)c.lineTo(p[2],p[3]);else if(p.length===6)c.quadraticCurveTo(...p.slice(2));else c.bezierCurveTo(...p.slice(2));c.stroke()}
 const oval=(c,col,x,y,a,b,t=0,edge,w=2)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,t,0,pi*2);c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}}
 // One pointed petal or leaf from its root x,y, leaning by a.
 const petal=(c,x,y,a,l,w,col,edge,lw=2)=>{c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w,-l*.3,-w*.85,-l*.72,0,-l);c.bezierCurveTo(w*.85,-l*.72,w,-l*.3,0,0);c.fillStyle=col;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=lw;c.stroke()}c.restore()}
 const PINK=['#e7a9a6','#d9807f','#f0c3bb','#a8505a'],WINE=['#9a3541','#7f2531','#b0505a','#5c1a25']
 const lotus=(c,x,y,s,q=PINK)=>{const e=Math.max(1,s*.022);for(const a of [-1.35,1.35])petal(c,x,y,a,s*.82,s*.17,q[1],q[3],e);for(const a of [-.92,.92])petal(c,x,y,a,s*.95,s*.21,q[0],q[3],e);for(const a of [-.45,.45])petal(c,x,y,a,s*1.02,s*.23,q[1],q[3],e);petal(c,x,y,0,s*1.1,s*.25,q[2],q[3],e);for(const a of [-.66,.66])petal(c,x,y,a,s*.62,s*.18,q[0],q[3],e);for(const a of [-.24,.24])petal(c,x,y,a,s*.66,s*.18,q[2],q[3],e)}
 const bud=(c,x,y,s,q=PINK,a=0)=>{for(const k of [-.3,.3])petal(c,x,y,a+k,s*.8,s*.2,q[1],q[3],Math.max(1,s*.03));petal(c,x,y,a,s,s*.24,q[0],q[3],Math.max(1,s*.03))}
 const pad=(c,x,y,r,col='#6d8c5c')=>{oval(c,col,x,y,r,r*.74,0,'#46623f',Math.max(1,r*.05));c.save();c.beginPath();c.ellipse(x,y,r,r*.74,0,0,pi*2);c.clip();for(let i=0;i<11;i++){const t=i*pi/5.5+.2;line(c,'#93ab7c',Math.max(1,r*.035),x,y,x+r*Math.cos(t),y+r*.74*Math.sin(t))}c.restore()}
 // A lotus stand with its stems: flowers [x,y,size], pads [x,y,size], buds, all as shares of the picture.
 const stand=(c,W,H,flowers,pads,buds=[],q=PINK,foot=.95)=>{const s=Math.min(W,H),w=s*.011
  for(const [x,y] of [...flowers,...buds])line(c,'#6f8a5a',w,x*W,y*H,(x*1.12-.06)*W,(y+foot)/2*H,(.5+(x-.5)*.62)*W,foot*H);for(const [x,y] of pads)line(c,'#6f8a5a',w,x*W,y*H,(.5+(x-.5)*.8)*W,foot*H)
  for(let i=0;i<9;i++){const x=(.12+.095*i)*W;petal(c,x,foot*H,((i*7)%5-2)*.14,s*(.07+.02*(i%3)),s*.012,i%2?'#8aa073':'#6d8c5c')}
  pads.forEach(([x,y,r],i)=>pad(c,x*W,y*H,r*s,i%2?'#7c9869':'#64845a'));for(const [x,y,r,a] of buds)bud(c,x*W,y*H,r*s,q,a);for(const [x,y,r] of flowers)lotus(c,x*W,y*H,r*s,q)}
 const tall=()=>artOf('mural_lotus')
 const broad=()=>paint('broad',1024,448,(c,W,H)=>{fill(c,PLASTER,0,0,W,H);stand(c,W,H,[[.34,.47,.17],[.62,.36,.20],[.46,.66,.12],[.76,.56,.14],[.88,.64,.13]],[[.24,.70,.13],[.64,.72,.15],[.38,.88,.09],[.85,.86,.10],[.52,.90,.07],[.15,.90,.06]],[[.53,.52,.10,.1],[.70,.45,.09,.2]])})
 // The outline of the painted panels: cusps that rise to a point.
 const ogee=(w,t,up=.30)=>{const rise=Math.min(w*.62,t*.42);return cusped(w,t-w*up*.55,rise,5).map(([p,q],i,l)=>[p,i&&i<l.length-1?q+w*up*.55*Math.pow(1-Math.min(1,Math.abs(p)/(w/2)),1.5):q])}
 // A painted panel in a thin frame. h is its lower edge. With lines=true the frame is two painted lines.
 const panel=(r,x,h,z,a,art,w,t,lines,line_=ogee)=>r.place(x,z,a,()=>{const K='panel'+[w,t].map(v=>v.toFixed(2))+(line_===ogee)+(art===artOf('mural_lotus')),mid=t*.45,grow=e=>line_(w,t).map(([p,q])=>[p*(1+2*e/w),mid+(q-mid)*(1+2*e/t)])
  if(lines){r.shape(K+'l',()=>ringOf(grow(.012),grow(0),.004),M.maroonS,0,h,.007);r.shape(K+'m',()=>ringOf(grow(-.022),grow(-.029),.004),M.indigoS,0,h,.0085)}
  else{r.shape(K+'f',()=>ringOf(grow(.032),grow(0),.030),M.pink,0,h,.002);r.shape(K+'g',()=>ringOf(grow(.004),grow(-.018),.016),M.marble,0,h,.002)}
  r.put(panelOf(K,line_(w,t),art===artOf('mural_lotus')?Math.max(w,t*2/3):w,t),art,0,h,lines?.0075:.0105,1,1,1)})
 // The border of block-printed lotuses. It hems curtains, blinds, covers and cushions.
 const lotusRow=(c,W,H,q,dark,ground='#f3e8d0')=>{fill(c,ground,0,0,W,H);for(const y of [.03,.90])fill(c,q,0,H*y,W,H*.055);for(const y of [.115,.86])fill(c,dark,0,H*y,W,H*.018)
  for(const a of [-1.02,1.02,-.5,.5,0])petal(c,W*.5,H*.76,a,H*(a?Math.abs(a)>1?.36:.46:.54),H*.17,q,ground,2);for(const s of [-1,1])petal(c,W*.5,H*.78,s*1.9,H*.22,H*.05,dark);for(const x of [0,W]){petal(c,x,H*.62,0,H*.2,H*.05,dark);petal(c,x,H*.58,pi,H*.2,H*.05,dark)}}
 const hemM=(t=.11,up)=>cloth('hemM'+t+!!up,160,128,t>.18?[t*.62,t/2]:[t*1.25,t],(c,W,H)=>lotusRow(c,W,H,'#7d2632','#2f4068'),'weave',.95,up&&[0,.5]),hemS=t=>hemM(t,true) // hemS is for shapes, which are measured from their foot; hemM is for boxes.
 // A sprig with paired leaves and buds, as on hand-blocked cloth.
 const sprig=(c,x,y,s,col,tip=col)=>{c.save();c.translate(x,y);line(c,col,s*.022,0,0,s*.05,-s*.45,0,-s*.8);for(let i=0;i<5;i++){const h=-s*(.12+.14*i),l=s*(.34-.045*i);for(const k of [-1,1]){line(c,col,s*.015,0,h,k*l*.5,h-s*.02,k*l*.8,h-l*.45);petal(c,k*l*.38,h-l*.10,k*1.9,l*.46,l*.19,col);petal(c,k*l*.62,h-l*.24,k*.1,l*.48,l*.19,col);petal(c,k*l*.8,h-l*.42,k*.7,l*.46,l*.24,tip);petal(c,k*l*.2,h,k*.5,l*.36,l*.15,col)}}for(const a of [-.5,0,.5])petal(c,0,-s*.76,a,s*.24,s*.06,tip);c.restore()}
 const floral=(col,key)=>cloth('floral'+key,512,384,[.56,.46],(c,W,H)=>{fill(c,'#f1e7d1',0,0,W,H);sprig(c,W*.5,H*.90,H*.86,col);for(const s of [-1,1]){sprig(c,W*(.5+s*.32),H*.86,H*.44,col);petal(c,W*(.5+s*.40),H*.24,s*.6,H*.16,H*.05,col)}})
 // The round mat with two rows of petals.
 const mat=()=>paint('mat',1024,1024,(c,W)=>{const m=W/2,ring=(r,w,col)=>{c.strokeStyle=col;c.lineWidth=W*w;c.beginPath();c.arc(m,m,W*r,0,pi*2);c.stroke()};fill(c,'#d8bd90',0,0,W,W);ring(.49,.03,'#2d3f6b');ring(.455,.012,'#efe3c8');ring(.435,.014,'#2d3f6b')
  for(let i=0;i<22;i++)petal(c,m+W*.235*Math.sin(i*pi/11),m-W*.235*Math.cos(i*pi/11),i*pi/11,W*.165,W*.042,'#7d2632');for(let i=0;i<14;i++)petal(c,m+W*.03*Math.sin(i*pi/7),m-W*.03*Math.cos(i*pi/7),i*pi/7,W*.15,W*.036,'#7d2632');ring(.215,.012,'#2d3f6b');oval(c,'#e0b25a',m,m,W*.03,W*.03)
  c.globalAlpha=.22;for(let r=.02;r<.5;r+=.0125)ring(r,.0022,'#4c351c');c.globalAlpha=1},1)
 // A flat weave with three thin lines round it and a fringe at both ends. The long side lies along z.
 const flatRug=(r,x,z,w,d,col,pale='#e9dcc0')=>{const long=w>d;r.place(x,z,long?pi/2:0,()=>{const W=long?d:w,D=long?w:d;r.floor(keep('rug'+[W,D,col],()=>r.picture(W,D,(c,p,q)=>{const k=p/W;fill(c,col,0,0,p,q);for(let i=0;i<q;i+=k*.02){c.fillStyle=`rgba(${(i*7|0)%3?'0,0,0':'255,240,220'},${.02+((i*13|0)%5)*.012})`;c.fillRect(0,i,p,k*.011)}c.strokeStyle=pale;for(const [e,t] of [[.075,.010],[.105,.005],[.125,.005]]){c.lineWidth=k*t;c.strokeRect(k*e,k*e,p-2*k*e,q-2*k*e)}},1)),0,.0135,0,W,D);r.box(M.cotton,0,.003,0,W-.02,.009,D-.02);const n=Math.round(W/.04);for(const s of [-1,1])for(let i=0;i<n;i++)r.box(M.cotton,-W/2+W*(i+.5)/n,.003,s*(D/2+.03),.014,.006,.065,.35*r.luck(i,s,x))})}
 // An open book: a cover and two leaves of paper that rise from the fold.
 const openBook=(r,x,h,z,a=0,b=0,cover=M.maroon,s=1)=>r.tilt(x,h,z,a,b,0,()=>{r.box(cover,0,0,0,.33*s,.005,.225*s);r.shape('leaves'+s,()=>{const top=[[-.158,.006],[-.156,.014],[-.11,.021],[-.05,.027],[-.012,.022],[0,.010],[.012,.022],[.05,.027],[.11,.021],[.156,.014],[.158,.006]].map(([p,q])=>[p*s,q]),at=k=>top.map(([p,q])=>[p,q,k*.106*s]);return [facing(skin([at(-1),at(1)],false),0,1,0),...[-1,1].map(k=>facing(skin([top.map(([p])=>[p,.005,k*.106*s]),at(k)],false),0,0,k))]},M.paper);for(const k of [-1,1])for(let i=0;i<7;i++)r.box(M.jute,k*.082*s,.0255-.0006*i%2,(-.075+i*.024)*s,.10*s,.0012,.004*s)})
 // Books in sets: a few of one colour and one height side by side.
 const sets=(r,x0,h,z,w,seed=0)=>{let x=x0,k=seed;while(x<x0+w-.05){const n=3+(k*5+seed)%4,m=[M.maroon,M.cream,M.indigo,M.cream,M.maroon,M.deep][k%6],t=.036+.006*(k%3),q=.235+.016*((k*3)%4);for(let i=0;i<n&&x<x0+w-t;i++){r.shape('setbook',()=>skin([0,1].map(y=>[[-.5,-.5],[.5,-.5],[.5,.4],[.25,.5],[-.25,.5],[-.5,.4]].map(([a,b])=>[a*.04,y*.25,b*.18]))),m,x+t/2,h,z);r.box(M.paper,x+t/2,h+.238,z-.004,.030,.0125,.165);if(m!==M.cream)for(const y of [.05,.19])r.box(M.brassy,x+t/2,h+y,z+.0885,.022,.004,.003);x+=.0405}k++;x+=.004}}
 // A lined arched bookcase filled with sets.
 const bookcase=(r,x,z,a,w=1.1,seed=1,n=5)=>r.arched(x,z,a,w,2.32,.34,(h,in_,i)=>sets(r,-in_/2,h,0,in_*(i%3===1?.86:1),seed+i),n)
 // A blind of raw linen on a teak roller, with a printed hem and a teak edge at both sides.
 const shade=(r,x,z,a,w,h0,h1)=>r.place(x,z,a,()=>{r.rod(M.teak,-w/2-.05,h1,.075,.05,w+.10,0,-pi/2);r.shape('linen'+[w,h1-h0].map(v=>v.toFixed(2)),()=>{const H=h1-h0,rows=[[0,.058],[.02,.078],[.05,.066],[.2,.070],[.21,.082],[.24,.068],[.6*H,.066],[H,.068]].map(([y,q])=>[-.5,-.25,0,.25,.5].map((k,i)=>[k*w,y,q+.004*(i%2)]));return [facing(skin(rows,false),0,0,1),facing(skin(rows.map(v=>v.map(([p,y,q])=>[p,y,q-.006])),false),0,0,-1)]},linen(),0,h0,0);r.box(hemM(.13),0,h0+.045,.083,w-.004,.13,.004);r.box(M.maroon,0,h0+.018,.081,w-.004,.024,.005)})
 const linen=()=>keep('linen',()=>stuff(0xf0e2c8,{grain:'weave',rough:.95}))
 // Cane as fine as it is woven, and a moulded chair with a panel of it.
 const cane=()=>keep('cane',()=>stuff(0xffffff,{rough:.6,print:'cane_weave',tile:[.085,.085]}))
 const caneSeat=(r,x,z,a,seat=M.maroon)=>r.place(x+.02*r.luck(x,z),z+.02*r.luck(x,z,1),a+.07*r.luck(x,z,2),()=>{
  r.shape('classchair',()=>[...both(s=>[limb([[s*.20,0,-.225],[s*.20,.43,-.195],[s*.205,.90,-.262]],[[.034,.036],[.040,.044],[.034,.030]],{n:4}),limb([[s*.205,0,.20],[s*.205,.43,.195]],[[.032,.032],[.042,.042]]),limb([[s*.202,.392,-.19],[s*.205,.392,.19]],[[.024,.060]]),limb([[s*.202,.16,-.205],[s*.205,.16,.195]],[[.020,.030]])]),
   limb([[-.19,.392,.195],[.19,.392,.195]],[[.024,.060]],{side:[0,0,1]}),limb([[-.19,.16,0],[.19,.16,0]],[[.020,.028]],{side:[0,0,1]}),limb([[-.2,.515,-.207],[.2,.515,-.207]],[[.024,.045]],{side:[0,0,1]}),limb([[-.222,.875,-.258],[-.19,.915,-.264],[0,.925,-.268],[.19,.915,-.264],[.222,.875,-.258]],[[.030,.044]],{side:[0,0,1],n:8})],M.teak)
  r.box(cane(),0,.525,-.209,.375,.385,.010,0,-.150);r.shape('classpad',()=>body(rect(.445,.435,.05,2),[[.02,0,.001],[.012,0],[0,.016],[0,.040],[.012,.058],[.05,.070],[.05,.074,.6],[0,.076,.001]]),seat,0,.418,.005);for(const s of [-1,1]){r.foot(s*.20,-.225,.034);r.foot(s*.205,.20,.032)}r.solid(0,0,.42,.42)})
 // A straight curtain in full folds with a printed hem. key names a width, so that curtains of one size share one shape.
 const folds=(r,x,z,a,w,h0,h1,m=M.maroon,hem=.2,deep=.040,pitch=.105,rail=true)=>r.place(x,z,a,()=>{const n=Math.round(w/pitch),J=n*(FINE?8:4),K=[w,h1-h0,hem,deep].map(v=>v.toFixed(2)),line=(y,e)=>Array.from({length:J+1},(_,j)=>{const u=j/J,p=u*n*2*pi,t=y/(h1-h0),wide=1-.03*t;return [w*(u-.5)*wide+.012*Math.sin(2*p),y,.075+e+deep*(1.05-.25*t)*Math.sin(p+.5*Math.sin(u*9)*(1-t))*(.85+.15*Math.sin(u*23+1))]})
   const H=h1-h0,sheet=(rows,e)=>rows.map(y=>line(y,e));r.shape('folds'+K,()=>[facing(skin(sheet([hem,H*.35,H*.7,H],0),false),0,0,1),facing(skin(sheet([0,H*.5,H],-.004),false),0,0,-1)],m,0,h0,0);r.shape('foldhem'+K,()=>facing(skin(sheet([.035,hem],.001),false),0,0,1),hemS(hem-.035),0,h0,0);r.shape('foldend'+K,()=>facing(skin(sheet([0,.036],0),false),0,0,1),m,0,h0,0)
   if(rail){r.rod(M.brassy,-w/2-.10,h1+.012,.075,.03,w+.20,0,-pi/2);for(const s of [-1,1]){r.ball(M.brassy,s*(w/2+.12),h1-.016,.075,.055);r.box(M.brassy,s*(w/2+.03),h1+.004,.035,.02,.02,.08)}for(let i=0;i<=n;i++)r.box(M.brassy,-w/2+w*i/n,h1-.012,.075,.008,.05,.045)}})
 // A woven or printed cloth on a teak pole, with a fringe along its foot.
 const hanging=(r,x,h,z,a,art,w,t,fringe=M.cotton)=>r.place(x,z,a,()=>{r.rod(M.teak,-w/2-.07,h+t,.05,.03,w+.14,0,-pi/2);for(const s of [-1,1]){r.ball(M.teak,s*(w/2+.08),h+t-.026,.05,.052);r.box(M.brassy,s*(w/2-.1),h+t+.01,.025,.012,.03,.05)}r.box(M.cream,0,h,.034,w,t,.007);r.wall(art,0,h,.0385,w,t);const n=Math.round(w/.028);for(let i=0;i<n;i++)r.box(fringe,-w/2+w*(i+.5)/n,h-.085-.012*((i*7)%3),.036,.011,.095,.006)})
 const jali=()=>keep('jali',()=>stuff(0xc79a66,{rough:.5,carve:'jala',tile:[.30,.30]}))
 // ---- The painted walls of the playschool: trees with parrots, elephants, a ship on the waves, and a strip of lotuses for the far walls.
 const tree=(c,x,y,h,seed,lean=0)=>{let s=seed;const rnd=()=>(s=s*16807%2147483647)/2147483647,leaves=[],grow=(x,y,a,l,w,n)=>{const b=a+(rnd()-.5)*.3,X=x+Math.sin(b)*l,Y=y-Math.cos(b)*l;line(c,'#8f5b3c',w,x,y,x+Math.sin(a)*l*.55,y-Math.cos(a)*l*.55,X,Y);line(c,'#a9744f',w*.35,x-w*.12,y,x+Math.sin(a)*l*.55-w*.12,y-Math.cos(a)*l*.55,X,Y);if(n<3)for(let i=0;i<4;i++){const t=.3+.23*i;leaves.push([x+(X-x)*t,y+(Y-y)*t,b+(i%2?1:-1)*(.8+rnd()*.5)])}
   if(n)for(const k of n>2?[-.72,.02,.70]:[-.52,.5])grow(X,Y,b+k*(.8+rnd()*.4),l*(.66+rnd()*.16),w*.56,n-1);else leaves.push([X,Y,b])}
  grow(x,y,lean,h*.34,h*.062,4);for(const k of [-1,1])line(c,'#8f5b3c',h*.03,x+k*h*.055,y,x+k*h*.02,y-h*.03,x+k*h*.012,y-h*.12)
  leaves.forEach(([X,Y,a],i)=>petal(c,X,Y,a,h*.062,h*.017,['#6f8f55','#86a467','#5c7d4a'][i%3],'#4c6a3e',Math.max(1,h*.0018)))}
 const parrot=(c,x,y,s)=>{c.save();c.translate(x,y);for(const a of [2.9,3.05])petal(c,0,0,a,s*1.25,s*.09,a<3?'#b8452f':'#35507f','#7a2f24',2);oval(c,'#c4523a',0,-s*.28,s*.17,s*.36,.25,'#7a2f24',2);petal(c,s*.03,-s*.45,2.95,s*.62,s*.14,'#3b5a8c','#24375c',2);petal(c,s*.0,-s*.42,2.9,s*.36,s*.12,'#d99a3b','#8a5a22',2);oval(c,'#c4523a',s*.10,-s*.66,s*.15,s*.15,0,'#7a2f24',2);petal(c,s*.20,-s*.68,2.3,s*.17,s*.06,'#4a3b30');oval(c,'#f5ead2',s*.14,-s*.69,s*.045,s*.045);oval(c,'#2a211c',s*.145,-s*.69,s*.02,s*.02);c.restore()}
 const elephant=(c,x,y,s,q=['#9aa0a3','#6d7377'])=>{c.save();c.translate(x,y);c.scale(s,s);const [g,e]=q,leg=(X,t,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(X-.085,-t);c.lineTo(X-.07,0);c.lineTo(X+.075,0);c.lineTo(X+.085,-t);c.fill();c.strokeStyle=e;c.lineWidth=.008;c.stroke();for(const k of [-.04,0,.04])oval(c,'#efe6d6',X+k,-.012,.014,.012)}
  for(const X of [-.22,.30])leg(X,.45,'#878d91');line(c,e,.018,-.45,-.66,-.55,-.5,-.52,-.30);oval(c,g,0,-.60,.46,.30,0,e,.010)
  for(const X of [-.33,.17])leg(X,.45,g);oval(c,g,0,-.58,.42,.25);c.fillStyle='#8a2c3a';c.beginPath();c.moveTo(-.22,-.90);c.quadraticCurveTo(-.02,-.95,.16,-.89);c.lineTo(.20,-.42);c.lineTo(-.22,-.42);c.fill();c.strokeStyle='#d9a94e';c.lineWidth=.025;c.stroke();for(let i=0;i<9;i++)oval(c,'#d9a94e',-.20+i*.0475,-.395,.013,.02);for(const [X,Y] of [[-.1,-.76],[.07,-.76],[-.01,-.63],[-.12,-.52],[.1,-.52]])petal(c,X,Y+.04,0,.09,.035,'#e8c47a')
  line(c,e,.150,.60,-.74,.78,-.52,.72,-.12);line(c,g,.132,.60,-.74,.78,-.52,.72,-.12);line(c,g,.09,.72,-.16,.70,-.04,.80,-.06);oval(c,g,.50,-.80,.22,.20,.2,e,.010);oval(c,g,.52,-.79,.19,.17);petal(c,.62,-.63,2.05,.30,.032,'#f4ead2','#b39d74',.007)
  oval(c,'#b3aeac',.36,-.75,.13,.20,.15,e,.010);oval(c,'#c9a7a0',.37,-.73,.08,.14,.15);oval(c,'#2a211c',.585,-.82,.017,.02);petal(c,.52,-.99,0,.07,.05,'#d9a94e');c.restore()}
 const waves=(c,W,H,y)=>{for(let k=0;k<3;k++){const h=y+k*H*.045;c.fillStyle=['#7f9fb3','#5f86a0','#48708e'][k];c.beginPath();c.moveTo(0,H);c.lineTo(0,h);const q=W/11;for(let i=0;i<11;i++)c.bezierCurveTo((i+.3)*q,h-H*.05,(i+.62)*q,h-H*.03,(i+1)*q,h);c.lineTo(W,H);c.fill();for(let i=0;i<11;i++){c.strokeStyle='#dbe6e4';c.lineWidth=3;c.beginPath();c.arc((i+.55+.25*k)*q,h+H*.035,H*.022,pi*.9,pi*2.5);c.stroke()}}}
 const ship=(c,x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);const w=.012;line(c,'#7b4b2e',.030,-.02,-.18,-.02,-1.02);line(c,'#7b4b2e',.018,-.34,-.70,.36,-.98);c.fillStyle='#f0dfba';c.beginPath();c.moveTo(-.34,-.69);c.lineTo(.35,-.96);c.quadraticCurveTo(.30,-.55,.52,-.30);c.quadraticCurveTo(.05,-.20,-.34,-.30);c.quadraticCurveTo(-.24,-.5,-.34,-.69);c.fill();c.strokeStyle='#b5945c';c.lineWidth=.008;c.stroke();for(let i=1;i<6;i++)line(c,'#c9ab74',.006,-.34+.115*i,-.69-.045*i,-.26+.12*i,-.5,-.34+.145*i,-.27)
  for(const X of [-.55,.62])line(c,'#8a6a45',.005,-.02,-.98,X,-.26);petal(c,-.02,-1.0,1.35,.16,.045,'#8a2c3a','#5c1a25',.006)
  c.fillStyle='#b07a48';c.beginPath();c.moveTo(-.66,-.30);c.lineTo(-.50,-.24);c.quadraticCurveTo(0,-.15,.52,-.26);c.lineTo(.80,-.42);c.lineTo(.84,-.38);c.quadraticCurveTo(.72,-.10,.48,.04);c.lineTo(-.42,.04);c.quadraticCurveTo(-.60,-.10,-.66,-.30);c.fill();c.strokeStyle='#6e4526';c.lineWidth=w;c.stroke();for(const [y0,y1,x0] of [[-.17,-.08,.60],[-.09,-.01,.54]])line(c,'#80532f',.008,-x0,y0,0,y1+.02,x0+.08,y0-.02);for(let i=0;i<9;i++)petal(c,-.40+i*.105,-.035-.016*Math.abs(i-4)*.6,0,.05,.022,i%2?'#8a2c3a':'#2f4068');line(c,'#d9a94e',.014,-.64,-.275,0,-.10,.80,-.39);c.restore()}
 const grassy=(c,W,H,n,seed)=>{let s=seed;const rnd=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<n;i++){const x=W*(i+rnd())/n,h=H*(.03+.05*rnd());for(const a of [-.45,0,.45])petal(c,x,H,a+.1*rnd(),h,h*.13,i%2?'#86a467':'#6f8f55')}}
 const blooms=(c,H,list)=>{for(const [x,h,s] of list){line(c,'#6f8f55',H*.007,x,H,x+H*.03,H*(1-h*.5),x,H*(1-h));for(const k of [-1,1])petal(c,x,H*(1-h*.35),k*.9,H*s*.9,H*s*.2,'#7f9f62','#4c6a3e',2);lotus(c,x,H*(1-h),H*s)}}
 const wallArt=k=>paint('wall'+k,2048,820,(c,W,H)=>{fill(c,PLASTER,0,0,W,H)
  if(k==='elephants'){grassy(c,W,H,46,7);tree(c,W*.115,H,H*.98,11,.10);tree(c,W*.70,H,H*.58,29);blooms(c,H,[[W*.235,.33,.12],[W*.79,.20,.07],[W*.84,.26,.08],[W*.89,.18,.07],[W*.94,.24,.08],[W*.98,.17,.06],[W*.63,.16,.06]]);elephant(c,W*.385,H*.985,H*.54);elephant(c,W*.56,H*.985,H*.31);parrot(c,W*.195,H*.40,H*.17)}
  else if(k==='ship'){tree(c,W*.90,H*.97,H*.96,17,-.10);tree(c,W*.12,H*.95,H*.56,37);ship(c,W*.46,H*.86,H*.76);blooms(c,H,[[W*.735,.42,.12]]);waves(c,W,H,H*.87);pad(c,W*.70,H*.80,H*.055);pad(c,W*.775,H*.77,H*.05);pad(c,W*.23,H*.82,H*.05);parrot(c,W*.815,H*.40,H*.17)}
  else{grassy(c,W,H,50,19);tree(c,W*.80,H,H*.56,41);tree(c,W*.14,H,H*.44,53);blooms(c,H,[[W*.24,.17,.07],[W*.30,.24,.09],[W*.37,.18,.08],[W*.44,.28,.10],[W*.52,.20,.08],[W*.59,.25,.09],[W*.66,.17,.07],[W*.92,.20,.08],[W*.05,.18,.07]]);for(const [x,s] of [[.33,.045],[.40,.05],[.48,.055],[.56,.045],[.63,.04]])pad(c,W*x,H*.955,H*s)}},.96,true)
 // A stretch of the painting on a wall. from and to are shares of its width.
 const mural=(r,k,x,z,a,w,t=w/2.5,from=0,to=1)=>r.place(x,z,a,()=>{const key='wallart'+from+to;if(!painted.has(key)){const g=new T.PlaneGeometry(1,1),u=g.attributes.uv;g.translate(0,.5,0);for(let i=0;i<4;i++)u.setX(i,from+(to-from)*u.getX(i));painted.set(key,g)}r.put(painted.get(key),wallArt(k),0,.915,.0065,w,t,1)})
 // Woven cloths for the walls of the craft room.
 const woven=(k,W=512,H=600)=>paint('woven'+k,W,H,(c)=>{const edge=(q,e)=>{for(let i=0;i<W;i+=W/16){petal(c,i+W/32,H*.045+W*.02,0,W*.04,W*.012,q);petal(c,i+W/32,H*.975,0,W*.04,W*.012,q)}for(let i=0;i<H;i+=W/16)for(const x of [W*.045,W*.955])petal(c,x,i+W*.05,0,W*.04,W*.012,q);c.strokeStyle=e;c.lineWidth=W*.008;c.strokeRect(W*.085,H*.075,W*.83,H*.85);c.strokeRect(W*.012,H*.012,W*.976,H*.976)}
  if(k==='dark'){fill(c,'#26345a',0,0,W,H);for(let j=0;j<8;j++){const y=H*(.09+j*.112);for(const d of [-.052,.052])fill(c,j%2?'#8a2c3a':'#cdb893',0,y+H*d,W,H*.006);for(let i=0;i<11;i++){const x=W*(i+.5)/11,s=W*.038;c.fillStyle=(j%3)?'#ead9b6':'#a5404a';c.beginPath();c.moveTo(x,y-s);c.lineTo(x+s,y);c.lineTo(x,y+s);c.lineTo(x-s,y);c.fill();oval(c,(j%3)?'#8a2c3a':'#26345a',x,y,s*.28,s*.28)}}fill(c,'#8a2c3a',0,H*.93,W,H*.05);for(let i=0;i<22;i++)oval(c,'#ead9b6',W*(i+.5)/22,H*.955,W*.009,W*.009)}
  else if(k==='tree'){fill(c,'#efe3c8',0,0,W,H);fill(c,'#7a2b37',0,0,W,H*.06);fill(c,'#7a2b37',0,H*.94,W,H*.06);fill(c,'#7a2b37',0,0,W*.075,H);fill(c,'#7a2b37',W*.925,0,W*.075,H);edge('#ead9b6','#ead9b6');c.save();tree(c,W*.5,H*.90,H*.74,23);c.restore()}
  else if(k==='red'){fill(c,'#7a2b37',0,0,W,H);edge('#d9b98a','#d9b98a');for(let j=0;j<6;j++)for(let i=0;i<5;i++)sprig(c,W*(.18+.16*i+(j%2)*.04),H*(.22+j*.13),W*.09,'#e4cfa6')}
  else if(k==='block'){fill(c,'#efe3c8',0,0,W,H);edge('#4a4a63','#6b3a44');for(let j=0;j<4;j++)for(let i=0;i<3;i++)sprig(c,W*(.23+.27*i),H*(.285+j*.205),W*.23,(i+j)%2?'#4a4a63':'#6e5a4c')}
  else{fill(c,'#26345a',0,0,W,H);edge('#e6d8ba','#e6d8ba');for(const [x,s] of [[.24,1],[.5,1.12],[.76,1]])for(let i=0;i<3;i++)sprig(c,W*x,H*(.90-i*.245*s),H*.265*s,'#e6d8ba','#d8a9a0')}},1)
 // A framed mirror, with the glass set clearly in front of its frame.
 const glass=(r,x,h,z,a,w=.4,t=.55)=>r.place(x,z,a,()=>{r.box(r.M.walnut,0,h,.01,w+.05,t+.05,.02);r.box(r.M.mirror,0,h+.025,.024,w,t,.008)})

 // ---- Gyan Shala
 room({id:'gyanshala',name:'Gyan Shala',english:'School of Jain studies',b:'w',f:1,rect:[23.36,-26.88,39.18,-21.17],stand:[38.3,-24.3],look:[27,-24],
  about:'Children and adults sit on the floor here to learn the sutras, the script and the Jain way of life.'},r=>{
  const {M,box,rod,ball,turn}=r,navyP=floral('#2b3c62','navy'),wineP=floral('#7d2c36','wine')
  // A low writing desk with cut sides and an open book. The learner sits on its east side and faces the teacher.
  const lowDesk=(x,z,south)=>{r.place(x,z,pi/2,()=>{r.shape('lowdesk',()=>both(s=>[moved((()=>{const q=new T.Shape([[-.20,0],[-.12,0],[-.10,.07],[-.05,.115],[.05,.115],[.10,.07],[.12,0],[.20,0],[.20,.285],[-.20,.285]].map(p=>new T.Vector2(...p)));return new T.ExtrudeGeometry(q,{depth:.03,bevelEnabled:false})})(),s*.29-.015,0,0,pi/2),limb([[s*.27,.17,.165],[s*.20,.255,.165]],[[.022,.05]],{side:[0,0,1]})]),M.teak)
   r.slab(M.teak,0,.205,-.165,.56,.07,.022);r.slab(M.teak,0,.235,.165,.56,.045,.022);r.top(M.teak,0,.285,0,.70,.030,.46);for(const s of [-1,1])r.foot(s*.29,0,.03,.4);r.solid(0,0,.70,.46)
   openBook(r,.02*r.luck(x,z),.316,.0,.08*r.luck(x,z,4),0,south?M.indigo:M.maroon,1.12)})
   r.gaddi(x+.50,z,pi/2,south?navyP:wineP,.50,.014,.115)}
  flatRug(r,32.55,-25.47,8.5,1.82,'#6a2430');flatRug(r,32.55,-22.62,8.5,1.82,'#28344f')
  for(const x of [28.95,30.3,31.65,33.0,34.35,35.7])for(const z of [-25.89,-25.05,-23.04,-22.2])lowDesk(x,z,z>-24)
  // Teacher's platform with a desk, a backed cushion and a brass water pot, before a wall of teak.
  box(M.walnut,26.55,0,-22.45,1.42,.17,2.40);r.top(M.teak,26.55,.17,-22.45,1.50,.035,2.46);r.solid(26.55,-22.45,1.50,2.46)
  r.gaddi(26.28,-22.5,pi/2,navyP,.62,.205,.10);r.shape('backrest',()=>moved(cushion(.60,.42,.13,{c:.05,low:.4,crown:.15}),0,.42,-.03,0,pi/2-.16),linen(),25.98,.10,-22.5,pi/2)
  r.place(26.78,-22.5,pi/2,()=>{for(const s of [-1,1])r.slab(M.teak,s*.40,.205,0,.032,.30,.34);r.slab(M.teak,0,.42,.13,.78,.07,.022);r.top(M.teak,0,.505,0,.92,.032,.42);openBook(r,0,.538,0,0,0,M.maroon,1.12)})
  r.matka(26.85,.205,-23.35,M.brassy,.95);r.flare(M.brassy,26.95,.205,-23.02,.16,.03)
  r.place(25.77,-22.455,pi/2,()=>{const H=r.hang-.434;box(M.walnut,0,0,.008,2.54,H,.016);for(let i=0;i<4;i++)r.slab(M.teak,-.9525+.635*i,.0,.024,.628,H,.018);for(const s of [-1,1])box(M.teak,s*1.245,0,.03,.07,H,.045)
   r.shape('boardframe',()=>moved(body(rect(2.10,1.28,.004),[[0,0],[0,.030],[.008,.038],[.045,.034],[.055,.012],[.056,.004]]),0,0,0,0,pi/2),M.teak,0,1.67,.034);r.wall(paint('slate',512,300,(c,W,H)=>{fill(c,'#232527',0,0,W,H);for(let i=0;i<26;i++){c.globalAlpha=.035;line(c,'#fff',26,(i*97%W),(i*53%H),(i*97%W)+120*((i%3)-1),(i*53%H)+40,(i*97%W)+190,(i*53%H)-20)}c.globalAlpha=1},.8),0,1.04,.044,2.0,1.18)
   box(M.teak,0,1.00,.075,2.0,.022,.085);for(let k=0;k<3;k++)box(M.paper,.3+k*.12,1.022,.075,.07,.012,.012)
   box(M.teak,0,2.42,.042,2.12,.36,.022);box(hemM(.28),0,2.46,.054,2.03,.28,.006)})
  // Arched bookcases: a pair in the west nook, a pair on each long wall and one near the door.
  bookcase(r,23.56,-25.25,pi/2,2.2,2,4);bookcase(r,31.72,-26.68,0,2.1,3);bookcase(r,31.35,-21.35,pi,2.1,6);bookcase(r,36.0,-21.35,pi,1.25,4)
  // Globe on a table near the door.
  r.table(38.55,-26.45,0,.8,.55,.72)
  turn(M.brassy,38.45,.72,-26.45,[[.001,0],[.11,.01],[.02,.04],[.015,.12],[.001,.12]]);ball(M.shellBlue,38.45,.83,-26.45,.34)
  for(const [dx,dy,dz,w,t] of [[-.1,.19,.1,.14,.11],[.11,.23,.08,.1,.14],[.02,.09,.15,.12,.08],[-.15,.2,-.03,.07,.12],[.04,.28,.09,.12,.07]])ball(M.pale,38.45+dx*.95,.83+dy-t/2,-26.45+dz*.95,w,t,w*.8)
  for(let k=0;k<4;k++)box([M.maroon,M.wine,M.cream,M.indigo][k],38.8,.72+k*.035,-26.45,.2,.032,.27,k*.12)
  // Lotus panels painted on the plaster, blinds at both windows.
  for(const [x,k] of [[34.05,0],[28.6,1],[26.75,0]])panel(r,x,1.02,-21.17,pi,tall(WINE,k),.82,1.45,true)
  for(const [x,k] of [[36.75,1],[27.3,0]])panel(r,x,1.02,-26.88,0,tall(WINE,k),.82,1.45,true)
  r.clock(39.18,2.6,-24.3,-pi/2)
  for(const x of [29.61,33.94])shade(r,x,-26.88,0,1.62,1.42,2.66)
  for(const x of [30.9,37.3])r.fan(x,-24.1);r.fan(26.8,-25.6)
  for(const x of [27.7,33.05,34.95])r.sconce(x,2.3,-21.17,pi);for(const x of [28.3,35.45])r.sconce(x,2.3,-26.88,0)
  r.urn(38.8,-23.45,1.15)
  // Small WC beside the room.
  r.wc(25.0,-21.17,pi);r.tiles(25.01,-21.17,pi,1.19,1.6);r.tiles(24.42,-22.2,pi/2,1.9,1.6);r.tiles(25.61,-22.2,-pi/2,1.9,1.6)
  r.basin(24.42,-22.55,pi/2);glass(r,25.61,1.15,-22.55,-pi/2);r.bucket(24.65,-21.5)
  r.tubeLight(25.0,2.6,-21.17,pi,.6)
 })

 // ---- Computer classroom
 room({id:'computer',name:'Computer Classroom',english:'Computer class',b:'w',f:1,rect:[23.36,-21.02,39.18,-15.3],stand:[38.3,-18.2],look:[27,-18.6],
  about:'Free computer lessons for students and adults, with one screen at the front for the teacher.'},r=>{
  const {M,box,rod,ball}=r,dark=stuff(0x17181b,{rough:.22}),linenF=stuff(0xcbb58c,{grain:'weave',rough:1}),twill=cloth('twill',128,128,[.16,.16],(c,W,H)=>{fill(c,'#6a2532',0,0,W,H);for(let i=-1;i<9;i++)for(const s of [0,1])line(c,i%2?'#7d3240':'#561a26',7,s*64,i*16+(s?0:16),s*64+64,i*16+(s?16:0))},'pile',1)
  const screen=(x,h,z,a,w=.56)=>r.place(x,z,a,()=>{const t=w*.58;r.shape('flat'+w,()=>[moved(board(w,t,.018,{c:.008,r:.004}),0,.15+t/2,0,0,pi/2),moved(board(w*.6,t*.6,.03,{c:.04,r:.012}),0,.15+t/2,-.028,0,pi/2)],M.black);box(dark,0,.164,.0185,w-.022,t-.030,.002);r.shape('flatstand',()=>[board(.25,.17,.012,{c:.03,r:.004}),limb([[0,.008,-.03],[0,.30,-.028]],[[.05,.016]])],M.black);r.rest(0,0,0,.3,.22)},h)
  // A desk for two: closed ends with a cut bracket, a back panel, a strip of fretwork for the cables and a tray for the keys.
  const desk=(x,z)=>r.place(x,z,pi/2,()=>{
   for(const s of [-1,1]){r.slab(M.teak,s*.78,0,-.27,.07,.715,.07);r.slab(M.teak,s*.78,0,.27,.07,.715,.07);r.slab(M.teak,s*.78,.10,0,.025,.07,.48);r.slab(M.teak,s*.78,.60,0,.03,.115,.48);r.slab(M.teak,s*.78,.16,-.13,.02,.44,.24);r.shape('deskear',()=>{const q=new T.Shape();q.moveTo(0,0);q.lineTo(0,-.17);q.quadraticCurveTo(.02,-.10,.06,-.09);q.quadraticCurveTo(.07,-.03,.15,0);return moved(new T.ExtrudeGeometry(q,{depth:.024,bevelEnabled:false,curveSegments:4}),0,0,0)},M.teak,s*.67,.545,.25,s>0?pi:0);for(const j of [-.27,.27])r.foot(s*.78,j,.07)}
   r.slab(M.teak,0,.27,-.25,1.50,.445,.02);r.slab(M.teak,0,.625,.27,1.50,.09,.022);r.top(M.teak,0,.715,0,1.72,.036,.68,'lipped')
   for(const s of [-1,1]){box(M.walnut,s*.42,.7505,-.17,.62,.002,.075);box(teakCarved,s*.42,.7522,-.17,.60,.0015,.058);screen(s*.42,.752,-.14,0);box(M.walnut,s*.42,.615,.12,.52,.012,.26);r.slab(M.dark,s*.42,.628,.14,.42,.014,.13)}
   r.rest(0,0,0,.01);r.solid(0,0,1.72,.68)})
  flatRug(r,26.95,-18.35,1.7,2.4,'#6a2430')
  // The far wall is teak slats from floor to cornice.
  const high=r.hang+.03-.464;r.slats(25.77,-19.73,pi/2,2.56,0,high,.07);r.slats(23.36,-16.79,pi/2,2.96,0,high,.07)
  for(const x of [29.15,31.2,33.25,35.3])for(const z of [-20.02,-16.35]){desk(x,z);for(const k of [-.42,.42])caneSeat(r,x+.66,z-k,-pi/2)}
  // Teacher's desk with a dark screen, and the white screen on its roller.
  r.place(27.3,-18.35,pi/2,()=>{r.top(M.teak,0,.72,0,1.55,.038,.72,'lipped');for(const s of [-1,1]){r.slab(M.teak,s*.72,0,.27,.07,.72,.07);r.slab(M.teak,s*.72,0,-.27,.07,.72,.07);r.slab(M.teak,s*.72,.12,0,.022,.58,.48)}r.field(M.teak,0,.16,.27,1.36,.52,.016);r.slab(M.teak,0,.14,.255,1.40,.57,.022);r.solid(0,0,1.55,.72)})
  r.officeChair(26.5,-18.35,pi/2,M.maroon);screen(27.35,.758,-18.2,pi/2,.52);openBook(r,27.25,.758,-18.8,pi/2+.1)
  rod(M.black,25.85,2.80,-18.62,.075,2.10,-pi/2);box(M.black,25.845,1.22,-19.67,.010,1.60,2.06);box(stuff(0xf6f4ee,{rough:.9}),25.853,1.30,-19.67,.004,1.44,1.94);box(M.black,25.85,1.19,-19.67,.03,.03,2.08)
  rod(M.iron,28.6,3.05,-19.75,.035,.4);r.soft(M.white,28.6,2.9,-19.75,.36,.15,.34,0,0,.03);rod(M.black,28.42,2.97,-19.75,.09,.03,0,pi/2)
  // Server cabinet with a louvred door, and the printer beside it.
  r.place(23.75,-17.6,pi/2,()=>{box(M.walnut,0,0,0,.68,2.0,.62);box(M.dark,0,.07,.312,.60,1.86,.004);for(const s of [-1,1])r.slab(M.walnut,s*.29,.06,.325,.06,1.88,.03);for(const y of [.06,.98,1.88])r.slab(M.walnut,0,y,.325,.54,.06,.03);for(let k=0;k<36;k++)if(k!==17)box(M.walnut,0,.14+k*.0485,.322,.53,.034,.012,0,.5);r.pull(.29,1.0,.342,.12);r.solid(0,0,.68,.66)})
  r.table(24.75,-15.65,pi,1.1,.6,.72)
  r.shape('printer',()=>body(rect(.48,.40,.04),[[.02,0,.001],[.01,0],[0,.02],[0,.20],[.012,.235],[.05,.245],[.05,.245,.001]]),M.white,24.6,.72,-15.65);r.slab(M.dark,24.6,.962,-15.62,.36,.012,.26);r.slab(M.dark,24.6,.79,-15.865,.34,.05,.03);r.slab(M.paper,24.6,.80,-15.92,.22,.006,.14);r.slab(M.paper,25.12,.72,-15.65,.22,.07,.30)
  // Pin boards of cloth in teak frames.
  for(const [x,w,m] of [[28.2,1.5,twill],[29.75,.62,linenF],[31.75,1.75,twill],[33.55,.62,linenF],[35.45,1.95,twill],[37.4,.72,linenF]])r.place(x,-21.02,0,()=>{r.shape('pinframe'+w,()=>moved(body(rect(w+.07,1.42,.003),[[0,0],[0,.030],[.006,.036],[.028,.036],[.036,.028],[.036,.01]]),0,0,0,0,pi/2),M.teak,0,1.80,.002);box(m,0,1.125,.018,w,1.35,.024)})
  r.clock(39.18,2.7,-18.2,-pi/2)
  for(const x of [29.09,33.49])shade(r,x,-15.3,pi,1.66,1.36,2.66)
  for(const x of [30.7,37.1])r.fan(x,-18.2);r.fan(24.6,-17.0)
  for(const x of [30.2,34.45])r.sconce(x-.35,2.62,-21.02,0);for(const x of [27.4,31.3,36.3])r.sconce(x,2.25,-15.3,pi)
  r.urn(38.75,-15.75,1.2)
  // Small WC beside the room.
  r.wc(25.0,-21.02,0);r.tiles(25.01,-21.02,0,1.19,1.6);r.tiles(24.42,-20.0,pi/2,1.9,1.6);r.tiles(25.61,-20.0,-pi/2,1.9,1.6)
  r.basin(24.42,-19.75,pi/2);glass(r,25.61,1.15,-19.75,-pi/2);r.bucket(24.65,-20.7)
  r.tubeLight(25.0,2.6,-21.02,0,.6)
 })

 // Cloth in Kutch stripes with small diamonds and toothed bands. Stripes run across the canvas.
 const kutch=(seed,base)=>(c,W,H)=>{const col=['#f2e8cf','#e2a32b','#8e2a23','#2d2a55','#c9472f'];fill(c,base,0,0,W,H)
  const q=H/7;for(let k=0;k<7;k++){const y=k*q,one=col[(k+seed)%5];fill(c,one,0,y+q*.12,W,q*.09);fill(c,one,0,y+q*.8,W,q*.09)
   const n=14;for(let j=0;j<n;j++){const x=(j+.5)*W/n;c.fillStyle=col[(k*2+seed+1)%5];c.beginPath()
    if(k%2){c.moveTo(x,y+q*.25);c.lineTo(x+W/n*.4,y+q*.5);c.lineTo(x,y+q*.75);c.lineTo(x-W/n*.4,y+q*.5)}else{c.moveTo(x-W/n*.45,y+q*.65);c.lineTo(x,y+q*.34);c.lineTo(x+W/n*.45,y+q*.65)}c.fill()}}}

 // ---- Knitting and weaving
 room({id:'weaving',name:'Knitting and Weaving Teaching Room',english:'Craft training room',b:'w',f:1,rect:[-14.36,-6.79,-8.93,6.62],stand:[-12.4,-5.3],look:[-10.6,1.5],
  about:'Women learn Kutch weaving, spinning, stitching and knitting here to earn from their own craft.'},r=>{
  const {M,box,rod,soft,ball,tube,turn}=r
  const yarn=[M.maroon,M.gold,M.cream,M.wine,M.indigo,M.maroon,M.jute,M.rose,M.wool]
  const cone=(x,h,z,m)=>r.shape('yarncone',()=>[spun([[.001,0],[.058,0],[.068,.012],[.066,.03],[.040,.135],[.032,.145],[.001,.145]]),spun([[.012,.14],[.022,.145],[.018,.168],[.001,.168]])],m,x,h,z)
  const cloths=[r.picture(.94,.66,kutch(0,'#6a2532'),.95,'weave'),r.picture(.94,.66,kutch(2,'#26345a'),.95,'weave'),r.picture(.94,.66,kutch(1,'#4a2030'),.95,'weave')]
  // A frame loom of heavy teak posts with pegged joints. The weaver sits at its north end.
  const loom=(x,z,k)=>r.place(x,z,0,()=>{
   for(const i of [-1,1]){r.slab(M.teak,i*.60,0,-.85,.09,1.15,.09);for(const j of [.02,.85]){r.slab(M.teak,i*.60,0,j,.09,1.60,.09);r.foot(i*.60,j,.09)}r.foot(i*.60,-.85,.09)
    r.slab(M.teak,i*.60,.46,0,.05,.09,1.74);r.slab(M.teak,i*.60,1.02,-.42,.05,.085,.90);r.slab(M.teak,i*.60,1.50,.43,.055,.09,.96);r.slab(M.teak,i*.60,1.02,.44,.05,.07,.80);for(const [h,j] of [[.505,-.85],[.505,.85],[1.06,.02],[1.545,.85],[1.545,.02]])rod(M.walnut,i*.60+i*.043,h,j,.026,.02,0,-pi/2)}
   for(const j of [.02,.85])r.slab(M.teak,0,1.51,j,1.34,.085,.085);r.slab(M.teak,0,.16,.85,1.14,.07,.045);r.slab(M.teak,0,1.02,-.85,1.14,.07,.05)
   for(const [j,d] of [[.78,.12],[-.80,.12]]){r.shape('beam',()=>limb([[-.66,0,0],[.66,0,0]],[[.12,.12]],{round:true,side:[0,1,0]}),M.walnut,0,.68,j);rod(M.brassy,.655,.74,j,.05,.02,0,-pi/2)}
   for(let i=0;i<40;i++)box(M.cotton,-.468+i*.024,.798,.27,.004,.003,1.04)
   box(M.maroon,0,.782,-.50,.96,.014,.62);r.floor(cloths[k],0,.7975,-.50,.62,.94,pi/2)
   // Beater, heddles and treadles.
   for(const i of [-1,1])r.slab(M.pale,i*.52,.74,-.12,.035,.82,.035);r.slab(M.pale,0,.75,-.12,1.06,.045,.05);r.slab(M.pale,0,.90,-.12,1.06,.045,.05)
   for(const j of [.24,.40]){rod(M.pale,-.52,.67,j,.022,1.04,0,-pi/2);rod(M.pale,-.52,1.0,j,.022,1.04,0,-pi/2);for(let i=0;i<20;i++)box(M.cotton,-.475+i*.05,.68,j,.004,.33,.004);for(const i of [-1,1])box(M.cotton,i*.38,1.01,j,.007,.50,.007)}
   for(const i of [-1,1])r.slab(M.teak,i*.18,.06,0,.09,.03,.9,0,i*.04)
   r.shape('shuttle',()=>limb([[-.17,0,0],[-.08,.004,0],[.08,.004,0],[.17,0,0]],[[.008,.012],[.03,.05],[.03,.05],[.008,.012]],{side:[0,1,0]}),M.pale,.15,.80,-.26,.25)
   r.solid(0,0,1.36,1.82)
   r.bench(0,-1.20,0,1.0);r.shape('loomseat',()=>board(.62,.34,.06,{c:.03,r:.02}),M.maroon,0,.444,-1.20,.03)})
  ;[-4.9,-1.85,1.2].forEach((z,k)=>loom(-9.85,z,k))
  // Old sewing machines on tables along the west wall: an iron arm with gilt lines, a wheel and a needle bar.
  ;[-3.9,-2.1,-.3].forEach((z,k)=>{r.table(-14.02,z,pi/2,1.15,.62,.75);r.stool(-13.38,z+.10,M.teak,.46);r.place(-14.04,z,pi/2,()=>{
   r.shape('sewbase',()=>board(.47,.20,.045,{c:.03,r:.01}),M.black,0,.75,0);r.shape('sewarm',()=>[limb([[.13,0,0],[.13,.13,0],[.115,.205,0],[.05,.240,0],[-.06,.232,0],[-.15,.225,0]],[[.115,.11],[.075,.085],[.080,.085],[.07,.066],[.062,.060],[.070,.075]],{side:[0,0,1],n:10}),limb([[-.165,.255,0],[-.165,.10,0]],[[.075,.062],[.060,.050]],{side:[0,0,1]})],M.black,0,.793,0)
   r.shape('sewwheel',()=>[moved(spun([[.030,-.012],[.070,-.014],[.076,0],[.070,.014],[.030,.012],[.001,.02]]),0,0,0,pi/2,pi/2),moved(spun([[.001,0],[.02,0],[.018,.03],[.001,.03]]),.0,0,0,pi/2,pi/2)],M.iron,.195,.945,0);rod(M.chrome,-.165,.80,0,.008,.10);box(M.chrome,-.165,.797,.012,.022,.005,.03);rod(M.brassy,.06,1.035,0,.012,.05)
   for(const s of [-1,1]){for(const [u,h,w] of [[-.03,1.030,.16],[-.03,1.004,.16]])box(M.brassy,u,h,s*.0345,w,.003,.0015);r.ball(M.brassy,.125,.90,s*.043,.045,.06,.004)}
   r.slab(M.maroon,-.17,.752,.19,.34,.006,.16,.06);r.slab([M.indigo,M.maroon,M.cream][k],-.36,.752,.02,.20,.035,.24,.1);if(!k)r.turn(M.brassy,.42,.75,.16,[[.001,0],[.04,0],[.065,.03],[.062,.065],[.05,.075],[.056,.082],[.001,.07]]);r.rest(0,.751,0,.5,.24)})})
  // The cutting table in the middle, on thick turned legs with a stretcher, with a printed cloth and three carved boxes.
  r.place(-12.02,-1.35,0,()=>{for(const i of [-1,1])for(const j of [-1,1])r.post(M.teak,'turned',i*.40,j*.76,.67,.150);for(const i of [-1,1]){r.slab(M.teak,i*.40,.16,0,.05,.07,1.42);r.slab(M.teak,i*.40,.60,0,.035,.11,1.42)}for(const j of [-1,1]){r.slab(M.teak,0,.60,j*.76,.70,.11,.035);r.slab(M.teak,0,.16,j*.76,.70,.07,.05)}r.top(M.teak,0,.708,0,1.02,.045,1.80,'lipped')
   r.slab(M.cream,.02,.7535,.22,.66,.004,1.22,.03);r.floor(paint('spread',420,800,(c,W,H)=>{fill(c,'#efe3c8',0,0,W,H);for(let j=0;j<9;j++)for(let i=0;i<5;i++)sprig(c,W*(.12+.19*i),H*(.135+.10*j),W*.15,(i+j)%2?'#7a2b37':'#4a5578');c.strokeStyle='#7a2b37';c.lineWidth=6;c.strokeRect(12,12,W-24,H-24)},1),.02,.7585,.22,.65,1.21,.03)
   for(const [u,v,t] of [[-.16,-.52,.2],[.12,-.60,-.3],[-.02,-.32,.5]]){r.shape('carvedbox',()=>body(ovalLine(.17,.13,3),[[0,0,.001],[.01,0],[0,.02],[0,.055],[.006,.06],[0,.064],[0,.08],[.012,.088],[.012,.088,.001]]),M.walnut,u,.754,v,t);r.shape('boxband',()=>body(ovalLine(.174,.134,3),[[0,0],[0,.026]]),teakCarved,u,.780,v,t);r.ball(M.brassy,u,.842,v,.018)}r.solid(0,0,1.02,1.80)})
  r.disc(r.art('floor_medallion',.24),-11.10,.0068,-2.75,.72)
  // Spinning wheel on a mat.
  flatRug(r,-13.50,1.45,1.25,1.5,'#6a2430')
  r.place(-13.7,1.45,pi/2,()=>{box(M.teak,0,.06,0,.95,.07,.22);for(const i of [-1,1])box(M.walnut,i*.4,0,0,.07,.06,.3)
   for(const j of [-.07,.07]){box(M.walnut,.24,.13,j,.05,.36,.035);const ring=[];for(let i=0;i<=16;i++){const t=i*pi/8;ring.push([.24+.29*Math.sin(t),.48+.29*Math.cos(t),j])}tube(M.teak,ring,.014)
    for(let i=0;i<4;i++)box(M.pale,.24-.28*Math.sin(i*pi/4)*-1,.48-.28*Math.cos(i*pi/4),j,.016,.56,.012,0,0,i*pi/4)}
   rod(M.walnut,.24,.48,-.12,.05,.24,pi/2);box(M.walnut,-.36,.13,0,.05,.2,.12);rod(M.chrome,-.36,.31,-.13,.012,.26,pi/2);rod(M.wool,-.36,.31,-.05,.055,.11,pi/2)
   tube(M.cream,[[.24,.77,0],[-.36,.34,0],[.24,.19,0]],.004);r.solid(0,0,.95,.32)})
  soft(M.maroon,-13.15,.014,1.45,.5,.09,.5);ball(M.wool,-13.4,.02,2.05,.16,.12)
  // Racks of yarn in the south bay, one colour to a group, and one of folded cloth on the west wall.
  const rack=(x,w,seed)=>r.shelf(x,8.84,pi,w,1.95,.34,5,M.teak,(h,in_,i)=>{const n=Math.floor(in_/.145);for(let k=0;k<n;k++)cone(-in_/2+.075+k*(in_-.15)/(n-1),h,.03,[M.cream,M.indigo,M.rose,M.maroon,M.wine,M.maroon][(i*2+seed+(k>>2))%6])})
  rack(-13.55,1.3,0);rack(-12.2,1.3,3)
  r.shelf(-14.17,3.75,pi/2,1.5,2.05,.34,6,M.teak,(h,in_,i)=>{for(let k=0;k<4;k++)for(let j=0;j<2+(i+k)%3;j++)r.shape('foldcloth',()=>board(.29,.26,.045,{c:.02,r:.018}),[M.cream,M.maroon,M.cotton,M.printM,M.indigo,M.cotton][(i*2+k*3+j)%6],-in_/2+.18+k*.345,h+j*.046,.01,.05*r.luck(k,i,j))})
  // Bolts of cloth in the south corner.
  for(let k=0;k<6;k++)rod(yarn[(k+1)%9],-14.2,0,7.35+k*.17,.14,1.15+(k%3)*.12,0,.09);r.solid(-14.2,7.8,.3,1.05)
  // Knitting circle on a round mat: teak chairs, a low table and baskets of wool.
  const cx=-11.75,cz=4.3
  r.disc(M.jute,cx,.008,cz,2.62);r.disc(mat(),cx,.013,cz,2.6);r.shape('knittop',()=>spun([[.001,0],[.31,0],[.33,.012],[.33,.026],[.31,.036],[.001,.036]]),M.teak,cx,.404,cz);for(let i=0;i<4;i++){const t=i*pi/2+.4;r.post(M.teak,'turned',cx+.2*Math.sin(t),cz+.2*Math.cos(t),.405,.05)}r.solid(cx,cz,.6,.6);r.flare(M.jute,cx,.44,cz,.26,.09);for(let k=0;k<4;k++)ball(yarn[(k*2)%9],cx+Math.sin(k*1.6)*.055,.49,cz+Math.cos(k*1.6)*.055,.10)
  for(let i=0;i<5;i++){const t=i*pi*.4+.5,x=cx+.98*Math.sin(t),z=cz+.98*Math.cos(t);r.chair(x,z,t+pi,i%2?M.maroon:M.rose)}
  // Finished shawls on a rail along the east wall.
  rod(M.brassy,-9.08,2.05,2.6,.025,3.6,pi/2);for(const z of [2.65,4.4,6.15])box(M.brassy,-9.0,2.04,z,.14,.025,.025)
  ;[['#6a2532',0],['#26345a',1],['#6a2532',2],['#4a2030',3],['#26345a',4]].forEach(([base,s],k)=>{const z=2.95+k*.7,m=r.picture(.56,1.3,(c,W,H)=>{c.save();kutch(s,base)(c,W,H*.3);c.translate(0,H*.3);fill(c,base,0,0,W,H*.7);c.translate(0,H*.42);kutch(s+1,base)(c,W,H*.24);c.restore();for(let x=2;x<W;x+=W/16)fill(c,base,x,H*.965,W/40,H*.035);for(let x=W/32;x<W;x+=W/16)fill(c,'#efe6d2',x,H*.965,W/34,H*.035)},.95,'weave')
   box(M.cream,-9.08,.76,z,.028,1.32,.56);r.wall(m,-9.098,.77,z,.56,1.3,-pi/2)})
  r.solid(-9.07,4.35,.14,3.5,false)
  // Woven and printed cloths on poles, with narrow lotus panels between.
  hanging(r,-8.93,1.42,-3.75,-pi/2,woven('dark'),1.55,1.42);hanging(r,-8.93,1.42,-.55,-pi/2,woven('tree'),1.05,1.25);hanging(r,-8.93,1.50,1.35,-pi/2,woven('red'),.85,1.0,M.rose)
  hanging(r,-14.36,1.38,-2.30,pi/2,woven('blue'),1.25,1.50);hanging(r,-14.36,1.40,-.20,pi/2,woven('block'),1.0,1.30)
  for(const [x,z,a] of [[-8.93,-2.05,-pi/2],[-14.36,-1.18,pi/2],[-14.36,1.55,pi/2]])panel(r,x,1.12,z,a,r.art('mural_lotus'),.62,1.14)
  hanging(r,-11.6,1.35,-6.79,0,woven('dark'),1.7,1.40)
  r.clock(-12.85,2.4,9.02,pi)
  for(const z of [-1.1,4.3])r.fan(-10.4,z);r.fan(-13.1,-.7)
  for(const [x,z,a] of [[-8.93,-2.62,-pi/2],[-8.93,.45,-pi/2],[-8.93,3.2,-pi/2],[-14.36,-3.2,pi/2],[-14.36,.75,pi/2],[-14.36,2.4,pi/2]])r.sconce(x,2.1,z,a)
  // WC at the south end.
  r.wc(-8.93,7.37,-pi/2);r.tiles(-8.93,7.37,-pi/2,1.2,1.6);r.tiles(-10.04,6.77,0,2.22,1.6);r.tiles(-10.04,7.97,pi,2.22,1.45)
  r.basin(-9.95,7.97,pi);r.bucket(-9.35,7.75);r.tubeLight(-8.93,2.6,7.37,-pi/2,.6)
 })

 // ---- Playschool
 room({id:'playschool',name:'Playschool',english:'Nursery for small children',b:'w',f:1,rect:[-8.78,-6.79,-3.35,6.62],stand:[-5.1,-5.55],look:[-6.6,1.0],
  about:'Small children play, draw and nap here while learning their first letters and numbers.'},r=>{
  const {M,box,rod,soft,ball,tube,put}=r,V=v=>v.map(q=>new T.Vector2(...q)),oak=stuff(0xab7746,{grain:'wood',rough:.48}),lace=stuff(0xb8844f,{rough:.5,carve:'latabel',tile:[.42,.42]})
  const bright=[0x9a3540,0xd9a23b,0x3d5a8c,0xc79a66,0xb8694a,0xe9dcc0,0x7a2430].map(k=>r.stuff(k,{rough:.5}))
  const cut=(p,d,holes=[])=>{const s=new T.Shape(V(p));for(const h of holes)s.holes.push(new T.Path(V(h).reverse()));return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.005,bevelSize:.005,bevelSegments:1})}
  // An outline with a round head, and one on two feet with a low arch between them.
  const vault=(W,H,R=W/2,y=0,n=8)=>[[-W/2,y],...Array.from({length:n+1},(_,i)=>{const t=pi-pi/2*i/n;return [-W/2+R+R*Math.cos(t),H-R+R*Math.sin(t)]}),...Array.from({length:n+1},(_,i)=>{const t=pi/2-pi/2*i/n;return [W/2-R+R*Math.cos(t),H-R+R*Math.sin(t)]}),[W/2,y]]
  const footed=(W,H,R,b=.07,g=.10)=>[...vault(W,H,R),...Array.from({length:9},(_,i)=>{const t=pi*i/8;return [(W/2-b)*Math.cos(t),g*Math.sin(t)]})]
  // A child's chair: a board with a round head for its back, an arched foot in front and a round cushion with a printed band.
  const seat=(x,z,a)=>r.place(x,z,a+.12*r.luck(x,z),()=>{r.shape('kidback',()=>moved(cut(footed(.34,.56,.15),.030),0,0,-.185),oak);r.shape('kidfoot',()=>moved(cut(footed(.30,.235,.03,.07,.12),.030),0,0,.105),oak);for(const s of [-1,1])r.slab(oak,s*.125,.17,-.02,.026,.06,.26);r.shape('kidseat',()=>board(.31,.31,.025,{c:.10,r:.008}),oak,0,.232,-.005)
   r.shape('kidpad',()=>spun([[.001,0],[.148,0],[.156,.012],[.156,.075],[.146,.092],[.10,.102],[.001,.106]]),linen(),0,.256,0);r.shape('kidband',()=>spun([[.1575,.014],[.1585,.018],[.1585,.070],[.1575,.074]]),hemS(.056),0,.256,0);for(const s of [-1,1]){r.foot(s*.135,-.165,.05);r.foot(s*.12,.12,.05)}r.solid(0,0,.32,.34)})
  // Toys of painted wood.
  const rings=(x,h,z,s=1)=>{for(let i=0;i<5;i++)r.shape('ring'+i,()=>{const q=.088-i*.013;return spun([[.001,0],[q-.012,0],[q,.010],[q,.024],[q-.012,.034],[.001,.034]])},bright[[4,2,0,1,3][i]],x,h+i*.034,z);r.ball(bright[1],x,h+.168,z,.045,.055)}
  const arch=(x,h,z,m,a=0,s=1)=>r.shape('archblock'+s,()=>moved(cut([[-.11*s,0],[-.11*s,.10*s],...Array.from({length:9},(_,i)=>{const t=pi-pi*i/8;return [.11*s*Math.cos(t),.05*s+.11*s*Math.sin(t)]}).slice(1,-1),[.11*s,.10*s],[.11*s,0],...Array.from({length:7},(_,i)=>{const t=pi*i/6;return [.055*s*Math.cos(t),.075*s*Math.sin(t)]})],.07*s),0,0,-.035*s),m,x,h,z,a)
  const roofB=(x,h,z,m,a=0,s=1)=>r.shape('roofblock'+s,()=>moved(cut([[-.10*s,0],[0,.085*s],[.10*s,0]],.09*s),0,0,-.045*s),m,x,h,z,a),block=(x,h,z,m,a=0,w=.09,t=.09)=>r.slab(m,x,h,z,w,t,.08,a)
  const house=(x,h,z,a,k=0,s=1)=>r.place(x,z,a,()=>{for(const i of [-1,1])block(i*.075,h,0,bright[(3+k)%7]);block(0,h+.09,0,bright[(5+k)%7],0,.24,.05);roofB(0,h+.14,0,bright[(k+2)%7],0,1.05)})
  const calf=(x,h,z,a)=>r.shape('calf',()=>cut([[-.13,0],[-.13,.10],[-.11,.155],[-.05,.175],[.02,.17],[.05,.19],[.10,.185],[.135,.14],[.145,.05],[.135,.01],[.115,.01],[.118,.07],[.10,.09],[.075,.075],[.075,0],[.02,0],[.015,.05],[-.05,.05],[-.06,0]],.05),M.pale,x,h,z,a)
  const basket=(x,h,z,w=.36,t=.20,d=.25)=>{r.shape('crate'+w+t,()=>body(rect(w,d,.03),[[.02,0,.001],[.02,0],[.008,t*.5],[0,t],[-.006,t],[-.006,t+.012],[.008,t+.014],[.014,t-.03],[.014,t-.03,.001]]),basketM(),x,h,z);r.box(M.walnut,x,h+t*.62,z+d/2+.001,w*.22,.028,.004)}
  const basketM=()=>cloth('basket',96,96,[.075,.075],(c,W)=>{fill(c,'#a8834f',0,0,W,W);for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?'#d0ab72':'#bd965c';const v=(i+j)%2;c.fillRect(i*24+(v?1:4),j*24+(v?4:1),v?22:16,v?16:22)}},'',.85)
  // Round tables on a ring of four arched feet.
  const place4=(x,z,k)=>{r.shape('kidtop',()=>spun([[.001,0],[.455,0],[.47,.010],[.475,.026],[.465,.042],[.45,.047],[.001,.047]]),oak,x,.455,z);r.shape('kiddrum',()=>{const sector=(a,b,h)=>{const s=new T.Shape();s.absarc(0,0,.255,a,b,false);s.absarc(0,0,.205,b,a,true);return new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:5}).rotateX(-pi/2)},out=[];for(let i=0;i<4;i++){const m=i*pi/2+pi/4;out.push(sector(m-.42,m+.42,.30));for(const [e,h] of [[.42,.17],[.48,.115],[.54,.075],[.60,.045],[.66,.022],[.72,.008]])for(const s of [-1,1])out.push(moved(sector(m+Math.min(s*e,s*(e+.06)),m+Math.max(s*e,s*(e+.06)),h),0,.30-h,0));out.push(moved(sector(m-pi/4,m+pi/4,.16),0,.30,0))}return out},oak,x,0,z);r.solid(x,z,.80,.80)
   for(let i=0;i<4;i++){const t=i*pi/2+pi/4;seat(x+.62*Math.sin(t),z+.62*Math.cos(t),t+pi)}
   if(k===0){rings(x+.05,.502,z+.02);arch(x-.17,.502,z-.04,bright[3],.3)}else if(k===1){block(x-.12,.502,z+.02,bright[0],.2);roofB(x-.12,.592,z+.02,bright[1],.2,.8);block(x+.02,.502,z+.05,bright[1],0,.05,.15);block(x+.10,.502,z-.04,bright[2],.1,.05,.13);block(x+.12,.502,z+.09,bright[2],-.2,.18,.04)}else{for(let i=0;i<4;i++){const t=i*pi/2+pi/4;r.slab(M.paper,x+.27*Math.sin(t),.503,z+.27*Math.cos(t),.21,.003,.15,t)}r.flare(bright[2],x,.502,z,.10,.10);for(let i=0;i<5;i++)rod(bright[i],x+Math.sin(i*1.3)*.02,.54,z+Math.cos(i*1.3)*.02,.012,.14,Math.sin(i)*.25,Math.cos(i)*.25)}}
  place4(-7.15,-2.75,0);place4(-4.75,-2.75,1);place4(-4.75,4.75,2)
  // A round mat with petals and wooden building blocks on it.
  r.disc(M.jute,-6.1,.008,.35,2.92);r.disc(mat(),-6.1,.014,.35,2.9)
  arch(-6.45,.016,.25,bright[3],.1,1.6);block(-6.47,.256,.25,bright[2],.1,.20,.08);roofB(-6.47,.336,.25,bright[4],.1,1.1);house(-5.65,.016,.10,.2,0);block(-5.95,.016,-.15,bright[4],.4,.12,.07);roofB(-5.95,.086,-.15,bright[2],.4,.7);r.solid(-6.45,.25,.3,.2,false);r.solid(-5.65,.1,.3,.2,false)
  r.disc(M.jute,-7.35,.008,4.2,1.72);r.disc(mat(),-7.35,.014,4.2,1.7)
  // Low toy shelves with round shoulders: baskets below, toys above.
  const lowShelf=(x,z,a,k)=>r.place(x,z,a,()=>{const W=1.55,H=.86,D=.36;r.shape('toycase',()=>moved(cut(vault(W,H,.24),D-.01,[[[-W/2+.035,.07],...vault(W-.07,H-.035,.21,.07).slice(1,-1),[W/2-.035,.07]]]),0,0,-D/2+.005),oak);r.shape('toyback',()=>new T.ExtrudeGeometry(new T.Shape(V(vault(W-.03,H-.02,.23,.03))),{depth:.012,bevelEnabled:false}),M.pale,0,0,-D/2+.004)
   r.slab(oak,0,.40,0,W-.075,.026,D-.02);for(const s of [-1,1])r.slab(oak,s*.255,.07,0,.024,.33,D-.03);r.slab(oak,.18,.426,0,.024,.39,D-.03);for(const s of [-1,0,1])basket(s*.50,.072,.03,.38,.21,.27)
   if(k){rings(-.52,.427,.02);house(-.14,.427,.02,.1,0);calf(.46,.427,-.02,0)}else{house(.50,.427,.02,-.1,1);rings(-.55,.427,.02);rings(-.26,.427,.0);block(-.02,.427,.03,bright[3]);roofB(-.02,.517,.03,bright[2],0,.9)}r.solid(0,0,W,D)})
  lowShelf(-3.54,-1.05,-pi/2,0);lowShelf(-8.59,-1.35,pi/2,1)
  // The reading nook: a deep round-headed alcove with a fretwork arch, a seat with cushions and books at one side.
  r.place(-8.78,.95,pi/2,()=>{const W=1.80,H=2.32,D=.62;r.shape('nookhood',()=>moved(cut(vault(W,H),D-.01,[[[-W/2+.05,.02],...vault(W-.10,H-.05,(W-.10)/2,.02,8).slice(1,-1),[W/2-.05,.02]]]),0,0,.012),oak);r.shape('nookback',()=>new T.ExtrudeGeometry(new T.Shape(V(vault(W-.06,H-.03))),{depth:.014,bevelEnabled:false}),oak,0,0,.008)
   r.shape('nookfret',()=>{const s=new T.Shape(V(vault(W-.09,H-.045,(W-.09)/2,.42)));const w=1.24,t=1.62;s.holes.push(new T.Path(V(ogee(w,t).map(([p,q])=>[p,q+.421])).reverse()));return new T.ExtrudeGeometry(s,{depth:.026,bevelEnabled:false})},lace,0,0,D-.045)
   r.shape('nooklip',()=>{const t=1.62,w=1.24,g=ogee(w,t),o=g.map(([p,q])=>[p*1.055,q<.01?q:t*.45+(q-t*.45)*1.04]);return ringOf(o,g,.038)},oak,0,.421,D-.045)
   r.slab(oak,0,.0,D/2+.01,W-.10,.40,D-.06);r.shape('nookseat',()=>board(W-.13,D-.10,.10,{c:.03,r:.035,k:[.8]}),M.maroon,0,.40,D/2+.01)
   for(const y of [.86,1.24,1.62]){r.slab(oak,-.42,y,.17,.78,.022,.28);sets(r,-.72,y+.022,.16,.60,Math.round(y*3))}r.slab(oak,-.03,.50,.17,.024,1.50,.28)
   for(const [u,t,m] of [[.24,.36,M.printM],[.52,.28,floral('#7d2c36','wine')]])r.shape('nookcushion'+t,()=>moved(cushion(t,t,.12,{c:.04,low:.5,crown:.2}),0,t/2,0,0,pi/2-.25),m,u,.505,.20+(t<.3?.10:0),-.12);r.solid(0,D/2,W,D)})
  // Rocking horse: limbs, neck and head of bent pale wood on two rockers.
  r.place(-4.45,2.55,-2.2,()=>{r.shape('horserock',()=>both(s=>[limb([[s*.17,.10,-.52],[s*.17,.025,-.26],[s*.17,.012,0],[s*.17,.025,.26],[s*.17,.10,.52]],[[.035,.05]])]).concat([-.28,.28].map(z=>limb([[-.17,.045,z],[.17,.045,z]],[[.06,.025]],{side:[0,0,1]}))),oak);r.shape('horse',()=>[limb([[0,.50,-.32],[0,.53,-.20],[0,.52,.02],[0,.54,.22],[0,.55,.30]],[[.10,.14],[.22,.24],[.22,.22],[.20,.23],[.10,.14]],{n:10}),limb([[0,.55,.18],[0,.70,.28],[0,.86,.33]],[[.13,.20],[.10,.15],[.09,.13]]),limb([[0,.90,.27],[0,.87,.38],[0,.79,.50]],[[.10,.13],[.09,.12],[.065,.075]]),...both(s=>[limb([[s*.08,.48,.20],[s*.13,.25,.25],[s*.16,.05,.30]],[[.06,.09],[.045,.055],[.04,.05]]),limb([[s*.08,.48,-.22],[s*.13,.25,-.25],[s*.16,.05,-.30]],[[.06,.10],[.045,.055],[.04,.05]]),limb([[s*.035,.94,.29],[s*.04,1.02,.28]],[[.03,.04],[.006,.01]])])],M.pale)
   r.shape('mane',()=>limb([[0,.64,.13],[0,.78,.20],[0,.93,.245],[0,.97,.30]],[[.03,.05],[.03,.055],[.03,.05],[.02,.03]]),M.walnut);r.shape('tail',()=>limb([[0,.55,-.33],[0,.48,-.42],[0,.28,-.42]],[[.03,.03],[.05,.05],[.015,.02]]),M.walnut);r.shape('saddle',()=>board(.25,.24,.03,{c:.05,r:.01,m:4,warp:([p,y,q])=>[p,y-.10*(p/.125)**2,q]}),M.maroon,0,.635,-.02);rod(M.walnut,-.13,.80,.29,.026,.26,0,-pi/2);for(const s of [-1,1])ball(M.black,s*.046,.875,.385,.02);r.solid(0,0,.42,1.05)})
  // A basket of balls, a small table and a chair for the teacher at the far wall.
  basket(-3.75,0,3.55,.46,.30,.40);for(let i=0;i<5;i++)ball(bright[i],-3.75+Math.sin(i*1.25)*.11,.24+(i%2)*.04,3.55+Math.cos(i*1.25)*.10,.15);r.solid(-3.75,3.55,.46,.42)
  r.chair(-8.35,6.0,pi/2+.4,M.maroon);r.table(-7.45,6.3,0,.75,.45,.55,oak);basket(-7.45,.55,6.3,.34,.12,.24)
  // Sleeping mats in the south bay, with a printed bolster at the wall.
  for(let k=0;k<4;k++){const x=-5.95+k*.7;soft([M.printM,M.cream,M.printM,M.cream][k],x,.008,8.17,.58,.055,1.25,0,0,.025);soft(M.cotton,x,.063,7.97,.56,.025,.6,0,0,.01)}
  r.shape('matroll',()=>limb([[-1.35,0,0],[1.35,0,0]],[[.20,.20]],{round:true,side:[0,1,0],n:1}),linen(),-4.9,.063,8.70);for(let i=0;i<6;i++)r.shape('matband',()=>limb([[-.05,0,0],[.05,0,0]],[[.206,.206]],{round:true,side:[0,1,0],n:1}),i%2?M.indigo:M.maroon,-6.1+i*.48,.060,8.70);r.solid(-4.9,8.17,2.75,1.3,false)
  // Coat hooks with little bags by the door.
  r.slab(oak,-3.38,1.05,-5.75,.030,.12,1.5);for(let k=0;k<5;k++){const z=-6.35+k*.3;rod(M.brassy,-3.4,1.11,z,.022,.08,0,pi/2);if(k!==3){soft([M.maroon,M.indigo,M.jute,M.rose,M.gold][k],-3.45,.64,z,.12,.32,.24,0,0,.05);box(M.cream,-3.45,.94,z,.012,.18,.10)}}r.solid(-3.45,-5.75,.2,1.5,false)
  // Bunting with loops of marigold.
  const tri=keep('tri',()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,0,-1,0,.5,0,0,-.5,0,0,.5,0,0,0,-1,0],3));g.computeVertexNormals();return g})
  for(const [z,k0] of [[-.75,0],[3.6,3]]){const n=20,at=i=>[-8.70+5.27*i/n,2.86-.42*Math.sin(pi*i/n),z];tube(M.cream,[0,3,6,9,12,15,18,20].map(at),.006)
   for(let i=0;i<n;i++){const p=at(i+.5);if(i%4===3){const a=at(i),b=at(i+1);for(let j=0;j<=8;j++){const t=j/8;ball(j%2?M.saffron:bright[1],a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-.13*Math.sin(pi*t)-.05,z,.055)}}else put(tri,[bright[0],bright[1],bright[2],bright[6]][(i+k0)%4],p[0],p[1],p[2],.17,.21,1,0)}}
  // Painted walls: a tree with a parrot and elephants to the east, a ship on the waves to the west, lotuses beyond.
  mural(r,'meadow',-3.35,-5.24,-pi/2,3.1,2.12,.10,.685);mural(r,'elephants',-3.35,-1.49,-pi/2,4.4,1.90);mural(r,'meadow',-3.35,3.455,-pi/2,5.49);mural(r,'meadow',-3.35,7.6,-pi/2,2.8,2.12,0,.528)
  mural(r,'meadow',-8.78,-5.42,pi/2,2.74,2.12,.17,.685);mural(r,'ship',-8.78,-1.90,pi/2,4.3,1.90);mural(r,'meadow',-8.78,3.435,pi/2,6.37,2.12);mural(r,'meadow',-7.6,6.62,pi,2.35,2.12,.10,.545);mural(r,'meadow',-5.1,9.02,pi,3.4,2.12,0,.64)
  r.frame(-6.3,1.0,-6.79,0,2.2,1.1,(c,W,H)=>{fill(c,'#26282b',0,0,W,H);words(c,'अ आ इ ई',W/2,H*.3,H*.24,'#fff6d8',W*.9);words(c,'ABC  123',W/2,H*.7,H*.24,'#ffd98a',W*.9,'Arial')},M.teak)
  for(const z of [-1.6,4.6])r.fan(-4.6,z);r.fan(-7.4,1.8)
  for(const [z,h] of [[-4.6,2.5],[-.2,2.62],[3.9,2.3]])r.sconce(-8.78,h,z,pi/2);for(const z of [-3.9,.95,5.4])r.sconce(-3.35,2.5,z,-pi/2)
  r.clock(-7.6,2.55,-6.79,0)
  // WC at the south end, with a low basin.
  r.wc(-8.78,7.37,pi/2);r.tiles(-8.78,7.37,pi/2,1.2,1.6);r.tiles(-7.67,6.77,0,2.22,1.6,'#f4e3c8');r.tiles(-7.67,7.97,pi,2.22,1.45,'#f4e3c8')
  r.basin(-7.7,7.97,pi);r.bucket(-8.3,7.75);r.tubeLight(-8.78,2.6,7.37,pi/2,.6)
 })

 // ---- Vividhalakshi Hall
 room({id:'hall',name:'Vividhalakshi Hall',english:'Multipurpose hall with a stage',b:'w',f:1,rect:[49.0122,-26.53,58.08,.96],stand:[53.5461,-2.4],look:[53.5461,-24],
  about:'Talks, festivals, children\'s programmes and community gatherings are held in this hall before a raised stage.'},r=>{
  const {M,box,rod,ball,turn}=r
  const gold=M.brassy,wine=M.maroon,arm=stuff(0x9a693d,{grain:'wood',rough:.4}),lace=stuff(0xf4e7d0,{rough:.55,carve:'latabel',tile:[.84,.84],trim:true}),relief=stuff(0xc98f7a,{rough:.62,carve:'latabel',tile:[.46,.46],trim:true})
  // Stage platform with a boarded front and three steps at the west end.
  box(M.walnut,53.5461,0,-24.28,9.0578,.57,4.48);r.top(M.teak,53.5461,.57,-24.26,9.0678,.035,4.54);r.solid(53.5461,-24.265,9.0678,4.53,false)
  for(let k=0;k<7;k++)r.slab(M.teak,50.42+k*1.177,.06,-22.028,1.16,.49,.022);box(M.walnut,53.5461,0,-22.03,9.0578,.06,.03);box(M.teak,53.5461,.545,-21.995,9.0578,.03,.03)
  for(let k=0;k<3;k++){const z=-21.29-k*.3;box(M.walnut,49.445,0,z,.74,.15*(k+1)-.03,.3);r.slab(M.teak,49.445,.15*(k+1)-.03,z+.005,.75,.03,.31)}
  r.solid(49.445,-21.55,.75,.92)
  // Proscenium: a cusped arch of carved cream stone on two columns, with a pilaster of sandstone at each side.
  r.place(53.5461,-22.76,0,()=>{const H=r.hang+.03-.464-.605,W=6.7,arch=cusped(W,3.02,1.42,11).map(([p,q])=>[p,q+.16*Math.pow(1-Math.min(1,Math.abs(p)/(W/2)),3)]),up=e=>arch.map(([p,q])=>[p*(1+2*e/W),q>1?q+e:Math.max(q,.001)])
   r.shape('hallarch',()=>ringOf([[-3.95,0],[-3.95,H],[3.95,H],[3.95,0]],up(0),.14),lace);r.shape('hallarchlip',()=>ringOf(up(.09),up(0),.045),M.marble,0,0,.141);r.shape('hallarchline',()=>ringOf(up(.115),up(.098),.03),M.gilt,0,0,.141)
   box(M.marble,0,H-.09,.10,7.9,.09,.14)
   for(const s of [-1,1]){const u=s*(W/2+.10);box(M.marble,u,0,.16,.26,.14,.12);box(lace,u,.14,.16,.17,1.36,.08);box(M.marble,u,1.50,.16,.24,.05,.11);box(M.marble,u,1.55,.16,.29,.06,.13)
    const p=s*4.21;box(M.pink,p,0,.12,.60,.22,.27);box(M.pink,p,.22,.10,.50,H-.62,.20);box(relief,p,.34,.206,.36,H-.90,.016);box(M.pink,p,H-.40,.115,.56,.06,.25);box(relief,p,H-.34,.10,.50,.22,.22);box(M.pink,p,H-.12,.125,.62,.12,.29)}},.605)
  // The stage curtain, drawn shut.
  folds(r,53.5461,-23.02,0,6.95,.62,3.98,wine,.27,.055,.16)
  // Armchairs: thirty to a side in the first rows, two blocks with a centre aisle. The pads have few points, because there are 140 chairs.
  const chair=(x,z)=>r.place(x+.012*r.luck(x,z),z+.015*r.luck(z,x),pi+.03*r.luck(x,z,2),()=>{
   const pad=(w,d,t)=>{const O=i=>{const a=w/2-i,b=d/2-i,c=Math.max(.012,.045-i);return [[a,b-c],[a-c*.3,b-c*.3],[a-c,b],[c-a,b],[c*.3-a,b-c*.3],[-a,b-c],[-a,c-b],[c*.3-a,c*.3-b],[c-a,-b],[a-c,-b],[a-c*.3,c*.3-b],[a,c-b]]};return body(O,[[.022,0],[.004,.012],[0,t*.45],[.006,t*.8],[.026,t*.97],[.09,t],[.09,t,.001]])}
   r.shape('hallchair',()=>both(s=>[limb([[s*.250,0,.225],[s*.250,.655,.205]],[[.032,.034],[.036,.046]]),limb([[s*.250,0,-.265],[s*.250,.66,-.225]],[[.032,.036],[.036,.048]]),limb([[s*.250,.30,-.23],[s*.250,.30,.205]],[[.022,.06]])]).concat([limb([[-.24,.30,.19],[.24,.30,.19]],[[.022,.06]],{side:[0,0,1]}),limb([[-.24,.30,-.215],[.24,.30,-.215]],[[.022,.06]],{side:[0,0,1]})]),M.teak)
   r.shape('hallarm',()=>both(s=>[limb([[s*.250,.666,-.262],[s*.250,.678,0],[s*.250,.664,.245]],[[.050,.026],[.056,.028],[.050,.024]],{n:3})]),arm)
   r.shape('hallseat',()=>pad(.462,.47,.135),wine,0,.325,.0);r.shape('hallback',()=>moved(pad(.462,.50,.085),0,.70,-.262,0,pi/2-.11),wine);r.shape('hallrear',()=>moved(pad(.462,.50,.03),0,.70,-.262,0,-pi/2-.11),wine)
   for(const s of [-1,1]){r.foot(s*.25,.225,.032);r.foot(s*.25,-.265,.032)}})
  for(let j=0;j<14;j++){const z=-19.6+j*1.03;for(const x0 of [50.12,54.3]){for(let i=0;i<5;i++)chair(x0+.275+i*.55,z);r.solid(x0+1.375,z,2.72,.50)}}
  // Runner down the middle, and the lotus on the floor at its foot.
  r.floor(r.picture(1.15,14.6,(c,W,H)=>{fill(c,'#6f1f2c',0,0,W,H);for(const x of [.085,.875])fill(c,'#c99a48',W*x,0,W*.04,H)},1),53.5461,.012,-13.1,1.15,15.2);box(M.deep,53.5461,.002,-13.1,1.15,.008,15.2)
  r.disc(r.art('floor_medallion',.24),53.5461,.0068,-4.70,1.16)
  // Fine teak slats over the dado up to the cornice.
  const high=r.hang+.03-.464
  for(const [p,q] of [[-22.5,-16.60],[-14.08,-5.30],[-2.78,.90]])for(const [x,a] of [[49.0122,pi/2],[58.08,-pi/2]])r.slats(x,(p+q)/2,a,q-p,.91,high,.062)
  // Between the slats: lotus panels, and pilasters of sandstone with a tall curtain before each.
  for(const [x,a,s] of [[49.0122,pi/2,1],[58.08,-pi/2,-1]]){
   ;[-20.6,-17.4,-13.0,-9.9,-6.75,-1.0].forEach((z,k)=>panel(r,x+s*.034,1.20,z,a,tall(PINK,k%2),1.0,1.78))
   for(const z of [-19.0,-11.45,-8.30]){r.place(x,z,a,()=>{box(M.pink,0,.91,.045,.50,high-.91,.09);box(relief,0,high-.62,.055,.54,.42,.11);box(M.pink,0,high-.68,.06,.62,.06,.14);box(M.pink,0,high-.20,.065,.64,.20,.15)});folds(r,x+s*.055,z,a,.60,.10,3.36,wine,.26,.058,.12)}
   for(const z of [-16.76,-12.24,-10.6,-7.45,-1.8])r.sconce(x+s*.034,z===-1.8||z===-16.76?2.55:2.75,z,a)}
  for(const [x,z,a] of [[49.0122,-15.34,pi/2],[58.08,-15.34,-pi/2],[49.0122,-4.04,pi/2],[58.08,-4.04,-pi/2]])r.place(x,z,a,()=>{box(M.dark,0,2.42,.02,.40,.16,.03);r.wall(keep('exit',()=>r.picture(.37,.13,(c,W,H)=>{fill(c,'#7a2320',0,0,W,H);words(c,'EXIT',W/2,H*.54,H*.6,'#fff',W*.8,'Arial')})),0,2.435,.037,.37,.13)})
  // Back of the hall: welcome table, water, shoe shelf and a hall nameboard.
  r.table(50.6,.55,pi,1.6,.6,.76);r.floor(r.picture(1.5,.56,kutch(0,'#7a2430'),.95,'weave'),50.6,.778,.55,1.5,.56)
  r.flare(M.copper,50.2,.78,.55,.24,.22);for(let i=0;i<6;i++)ball(i%2?M.cream:M.saffron,50.2+Math.sin(i)*.07,.97,.55+Math.cos(i)*.07,.1);box(M.paper,50.85,.782,.5,.3,.025,.22);for(let k=0;k<4;k++)r.flare(M.steel,51.1+(k%2)*.09,.78,.45+(k>>1)*.12,.065,.1)
  r.place(56.4,.6,pi,()=>{box(M.steel,0,0,0,.5,.95,.45);box(M.dark,0,.62,.23,.34,.2,.01);for(const i of [-1,1])rod(M.chrome,i*.08,.74,.26,.03,.06,pi/2);turn(M.steel,0,.95,0,[[.001,0],[.19,.01],[.19,.42],[.1,.47],[.001,.48]]);r.solid(0,0,.5,.45)})
  r.shelf(57.4,.73,pi,1.0,.8,.34,3,M.teak)
  r.frame(53.5461,1.45,.96,pi,3.4,.9,chart(['विविधलक्षी सभागृह','आपका स्वागत है']),gold)
  for(const z of [-19.2,-13.1,-7.1,-1.1])for(const x of [50.75,56.4])r.fan(x,z)

 })

 // ---- Changing room with its bath
 room({id:'changing',name:'Changing Room',english:'Green room for the stage',b:'w',f:1,rect:[49.07,-32.01,53.48,-26.68],stand:[50.35,-28.0],look:[52.9,-30.4],
  about:'Performers dress and get ready here before they go on stage.'},r=>{
  const {M,box,rod,soft,ball,tube,turn}=r
  // A flat weave with a printed border of lotuses.
  r.place(51.05,-29.35,0,()=>{const W=1.9,D=2.4;r.floor(r.picture(W,D,(c,p,q)=>{const k=p/W;fill(c,'#e8dcc2',0,0,p,q);for(let i=0;i<q;i+=k*.018){c.fillStyle=`rgba(90,66,40,${.03+((i*13|0)%5)*.012})`;c.fillRect(0,i,p,k*.007)}c.strokeStyle='#6a2430';c.lineWidth=k*.075;c.strokeRect(k*.0375,k*.0375,p-k*.075,q-k*.075);c.strokeStyle='#2f4068';c.lineWidth=k*.022;c.strokeRect(k*.27,k*.27,p-k*.54,q-k*.54)
    const b=k*.155,row=(x0,y0,a,l)=>{const n=Math.round(l/(b*.95)),w=l/n;c.save();c.translate(x0,y0);c.rotate(a);for(let i=0;i<n;i++){for(const t of [-1.02,1.02,-.5,.5,0])petal(c,w*(i+.5),b*.40,t,b*(t?Math.abs(t)>1?.44:.56:.66),b*.20,'#7d2632','#e8dcc2',2);for(const s of [-1,1])petal(c,w*(i+.5),b*.40,s*2,b*.24,b*.06,'#2f4068')}c.restore()},m=k*.168;row(k*.26,m,0,p-k*.52);row(p-k*.26,q-m,pi,p-k*.52);row(p-m,k*.26,pi/2,q-k*.52);row(m,q-k*.26,-pi/2,q-k*.52);for(const x of [m,p-m])for(const y of [m,q-m])for(let i=0;i<8;i++)petal(c,x,y,i*pi/4,b*.42,b*.10,'#7d2632')},1),0,.0135,0,W,D);box(M.cotton,0,.003,0,W-.02,.009,D-.02);for(const s of [-1,1])for(let i=0;i<44;i++)box(M.cotton,-W/2+W*(i+.5)/44,.003,s*(D/2+.03),.013,.006,.065,.35*r.luck(i,s))})
  // Dressing tables on square legs with a drawer, under looking glasses in frames of bent brass tube.
  ;[-31.35,-30.25,-29.15,-28.05].forEach((z,k)=>{r.place(53.24,z,-pi/2,()=>{r.top(M.teak,0,.73,0,1.07,.036,.47,'lipped');for(const i of [-1,1])for(const j of [-1,1]){r.post(M.teak,'square',i*.485,j*.185,.73,.055)}for(const i of [-1,1])r.slab(M.teak,i*.485,.57,0,.022,.16,.33);r.slab(M.teak,0,.57,-.19,.92,.16,.02);r.slab(M.teak,0,.565,.185,.92,.165,.02);r.field(M.teak,0,.585,.196,.84,.125,.012);r.shape('bar',()=>[limb([[-.075,0,.022],[.075,0,.022]],[[.012,.012]],{side:[0,1,0]}),...both(s=>[limb([[s*.06,0,0],[s*.06,0,.022]],[[.008,.008]])])],M.brassy,0,.645,.205)
    r.shape('tubeframe',()=>{const q=[],w=.31,t=.47,c=.075;for(let i=0;i<4;i++)for(let j=0;j<=4;j++){const a=i*pi/2+j*pi/8,sx=i===0||i===3?1:-1,sy=i<2?1:-1;q.push([sx*(w-c)+c*Math.cos(a),sy*(t-c)+c*Math.sin(a),0])}q.push(q[0]);const N=6,rows=q.map((p,i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],u=i===0||i===q.length-1?[0,1]:[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...u),n=[u[1]/l,-u[0]/l];return Array.from({length:N},(_,j)=>{const e=j*2*pi/N;return [p[0]+.017*Math.cos(e)*n[0],p[1]+.017*Math.cos(e)*n[1],.017*Math.sin(e)]})});return skin(rows)},M.brassy,0,1.415,-.213)
    r.shape('tubeglass',()=>{const g=new T.ShapeGeometry(new T.Shape(rect(.61,.93,.07)(0).map(([p,q])=>new T.Vector2(p,q))),4);return facing(g,0,0,1)},M.mirror,0,1.415,-.209);box(M.walnut,0,.95,-.228,.50,.88,.012);r.sconce(0,2.06,-.235,0,.24)
    r.shape('flask',()=>spun([[.001,0],[.034,0],[.036,.008],[.034,.078],[.022,.088],[.010,.094],[.010,.112],[.014,.114],[.014,.126],[.001,.128]]),M.brassy,-.28,.766,-.06);r.shape('dish',()=>body(ovalLine(.15,.075,2.2,16),[[0,0,.001],[.012,0],[0,.010],[0,.016],[.006,.016],[.010,.008],[.010,.008,.001]]),M.brassy,-.08+.03*k%2,.766,.0,.15);r.slab(M.walnut,.22,.766,-.02,.22,.045,.13,.06);r.slab(M.walnut,.22,.812,-.02,.226,.018,.136,.06);r.rest(.22,.766,-.02,.22,.13);r.solid(0,0,1.02,.44)})
   // Square stools on turned legs, with a cover of linen and a printed band.
   const sz=k?z:-30.95;r.place(52.55,sz,-pi/2+.06*r.luck(k,z),()=>{for(const i of [-1,1])for(const j of [-1,1])r.post(M.walnut,'turned',i*.165,j*.150,.33,.052);r.slab(M.walnut,0,.31,0,.40,.035,.37);r.shape('stoolcover',()=>body(rect(.415,.385,.035),[[.004,0],[0,.004],[0,.085],[.006,.10],[.03,.118],[.09,.128],[.09,.130,.4],[0,.131,.001]]),linen(),0,.338,0);r.shape('stoolband',()=>body(rect(.4175,.3875,.036),[[0,0],[0,.078]]),hemS(.078),0,.343,0);r.solid(0,0,.4,.38)})})
  // Costume rail of brass beside the door, with kurtas on wooden hangers.
  r.place(51.02,-31.55,0,()=>{for(const i of [-1,1]){rod(M.brassy,i*.52,.03,0,.032,1.62);ball(M.brassy,i*.52,1.64,0,.052);r.shape('railfoot',()=>[limb([[0,.022,-.21],[0,.028,0],[0,.022,.21]],[[.030,.026]]),...[-.21,.21].map(z=>moved(spun([[.001,0],[.018,0],[.022,.012],[.018,.026],[.001,.028]]),0,0,z))],M.brassy,i*.52,0,0)}rod(M.brassy,-.52,1.56,0,.028,1.04,0,-pi/2);rod(M.brassy,-.52,.10,0,.018,1.04,0,-pi/2)
   const mats=[linen(),M.printM,linen(),M.maroon,M.cream,M.indigo],dress=e=>{const rows=[],N=FINE?28:14;for(let i=0;i<=8;i++){const t=i/8,y=1.04-t*1.02,w=(i===0?.055:i===1?.185:.165+.075*t),d=(i===0?.03:.045+.030*t);rows.unshift(Array.from({length:N},(_,j)=>{const a=j*2*pi/N,f=1+.16*t*Math.sin(a*7+t);return [(d+e)*f*Math.cos(a),y,(w+e)*f*Math.sin(a)]}))}return rows}
   for(let i=0;i<6;i++){const u=-.34+i*.135,m=mats[i],a=.10*r.luck(i,3);r.place(u,0,a,()=>{const h=.42;r.shape('kurta',()=>[skin(dress(0)),...both(s=>[limb([[0,.985,s*.13],[0,.90,s*.215],[0,.66,s*.265],[0,.46,s*.285]],[[.07,.09],[.075,.12],[.065,.11],[.06,.12]],{n:6})])],m,0,h,0);r.shape('kurtahem',()=>{const q=dress(.002);return skin([q[0],q[1]].map((v,k)=>v.map(([x,y,z])=>[x,k?.115:y,z])))},m===M.maroon||m===M.indigo?M.gold:hemS(.10),0,h,0);r.shape('hanger',()=>[limb([[0,1.0,-.17],[0,1.055,-.05],[0,1.065,0],[0,1.055,.05],[0,1.0,.17]],[[.014,.026]]),limb([[0,1.06,0],[0,1.115,0],[0,1.150,.018],[0,1.168,0]],[[.007,.007]],{round:true})],M.walnut,0,h,0)})}
   r.solid(0,0,1.1,.44)})
  r.cupboard(52.45,-26.96,pi,1.0,2.05,.52)
  // Bench, full-length mirror and screen on the west side.
  r.settee(49.32,-30.0,pi/2,1.3,M.printM,.42)
  glass(r,49.07,.25,-28.85,pi/2,.6,1.65)
  r.jaliScreen(49.72,-31.25,pi/4-.2,2,1.7)
  // Curtain of raw linen with a deep printed hem and a maroon foot.
  r.place(50.23,-32.01,0,()=>{folds(r,0,0,0,1.86,.98,2.62,linen(),.30,.034,.12);const F=(y,e)=>{const n=16,J=n*(FINE?8:4);return Array.from({length:J+1},(_,j)=>{const u=j/J,p=u*n*2*pi;return [1.86*(u-.5)+.012*Math.sin(2*p),y,.076+e+.034*1.05*Math.sin(p+.5*Math.sin(u*9))*(.85+.15*Math.sin(u*23+1))]})};r.shape('curtainfoot',()=>[facing(skin([F(0,0),F(.12,0)],false),0,0,1),facing(skin([F(0,-.004),F(.12,-.004)],false),0,0,-1)],M.maroon,0,.875,0)})
  // Painted panels over the mirrors: a wide pond of lotuses and a small tree.
  panel(r,53.48,2.36,-28.85,-pi/2,broad(),1.70,.74,false,(w,t)=>cusped(w,t,t*.72,7).map(([p,q])=>[p,q]));panel(r,53.48,2.36,-30.70,-pi/2,r.art('mural_tree'),.56,.78)
  r.fan(50.1,-28.0)
  r.sconce(50.2,2.2,-26.68,pi,.32)
  // Bath and WC to the north.
  r.wc(53.95,-35.01,0);r.basin(51.72,-34.0,pi/2);glass(r,51.72,1.15,-34.0,pi/2,.45,.6);r.towel(51.72,1.5,-34.55,pi/2)
  r.shower(54.84,-33.0,-pi/2)
  r.tiles(53.28,-35.01,0,3.12,1.55);r.tiles(51.72,-33.58,pi/2,2.85,1.55);r.tiles(54.84,-33.58,-pi/2,2.85,2.2);r.tiles(53.83,-32.16,pi,2.0,1.55)
  r.floor(r.picture(1.0,1.2,(c,W,H)=>{fill(c,'#e4dbc8',0,0,W,H);for(let i=0;i<W;i+=W/6)fill(c,'#cabda4',i,0,3,H);for(let j=0;j<H;j+=H/7)fill(c,'#cabda4',0,j,W,3)},.3),54.3,.008,-33.0,1.0,1.4)
  r.tubeLight(51.72,2.6,-33.6,pi/2,.6)
 })

 // ---- Kitchen for the hall
 room({id:'pantry',name:'Kitchen',english:'Pantry for tea and snacks at the hall',b:'w',f:1,rect:[45.03,-32.01,48.92,-27.94],stand:[48.0,-29.0],look:[46.0,-31.6],
  about:'Volunteers boil water and make tea and simple snacks here for programmes in the hall.'},r=>{
  const {M,box,rod,soft,ball,tube,turn}=r,mustard=stuff(0xd6a63c,{rough:.45}),glazeM=stuff(0x7a2430,{rough:.4}),glazeI=stuff(0x2f4068,{rough:.4}),glazeC=stuff(0xefe4cc,{rough:.45}),glazeB=stuff(0x45302a,{rough:.4}),jars=[mustard,glazeC,glazeM,glazeI,glazeB,glazeC]
  // Plain cream tiles over the counter with one indigo line on top.
  const wallTiles=(x,z,a,w)=>r.place(x,z,a,()=>{box(keep('tiles',()=>stuff(0xffffff,{map:(()=>{const t=texture(128,128,c=>{fill(c,'#f5ecda',0,0,128,128);c.strokeStyle='#d5c6aa';c.lineWidth=3;c.strokeRect(0,0,128,128)});t.wrapS=t.wrapT=T.RepeatWrapping;return t})(),tile:[.15,.15],rough:.2,trim:true})),0,.866,.004,w,.75,.008);box(M.indigoS,0,1.616,.006,w,.030,.012)})
  wallTiles(45.44,-32.01,0,.80);wallTiles(48.42,-32.01,0,.98);wallTiles(45.03,-31.49,pi/2,1.02)
  // Counter under the window: doors of cane in teak frames, a sink let into the marble and a stove with two burners.
  box(M.teak,46.55,.08,-31.73,3.0,.60,.44);box(M.teak,47.02,.68,-31.73,2.06,.14,.44);box(M.walnut,46.55,0,-31.76,2.94,.08,.46);r.solid(46.55,-31.71,3.04,.6)
  for(const [x,w] of [[45.115,.17],[47.02,2.10]])box(marbleB,x,.82,-31.66,w,.045,.54);box(marbleB,45.585,.82,-31.935,.77,.045,.03);for(const [z,d] of [[-31.94,.05],[-31.43,.10]])box(marbleB,45.585,.82,z,.78,.045,d);r.shape('counterlip',()=>limb([[-1.52,0,0],[1.52,0,0]],[[.045,.02]],{side:[0,1,0],c:.4}),marbleB,46.55,.82,-31.386)
  for(let k=0;k<6;k++){const x=45.3+k*.5,s=k%2?-1:1;for(const i of [-1,1])r.slab(M.teak,x+i*.205,.10,-31.49,.075,.70,.026);for(const h of [.10,.725])r.slab(M.teak,x,h,-31.49,.35,.075,.024);box(cane(),x,.17,-31.498,.345,.56,.006);r.shape('doorbar',()=>limb([[0,0,0],[0,.13,0]],[[.012,.012]]),M.brassy,x+s*.205,.52,-31.462)}
  r.shape('sink',()=>{const g=body(rect(.62,.36,.05),[[0,.17],[.006,.155],[.012,.02],[.04,0],[.04,0,.001]]);const i=g.index;for(let k=0;k<i.count;k+=3){const a=i.getX(k);i.setX(k,i.getX(k+1));i.setX(k+1,a)}g.computeVertexNormals();return g},M.steel,45.585,.692,-31.70);r.shape('sinkrim',()=>ringOf(rect(.66,.40,.06)(0),rect(.61,.35,.05)(0),.003).rotateX(-pi/2),M.steel,45.585,.865,-31.70);rod(M.iron,45.585,.694,-31.70,.05,.003)
  r.shape('swan',()=>[spun([[.001,0],[.028,0],[.028,.008],[.016,.016],[.014,.07],[.001,.07]]),limb([[0,.06,0],[0,.22,0],[0,.285,.035],[0,.29,.10],[0,.24,.135],[0,.205,.135]],[[.020,.020],[.016,.016]],{round:true,n:14}),limb([[.012,.045,0],[.05,.055,0],[.07,.075,0]],[[.012,.012],[.008,.008]],{round:true})],M.brassy,45.62,.866,-31.93)
  r.slab(M.steel,46.95,.878,-31.70,.72,.075,.36,0,0,.014);for(const i of [-1,1])for(const j of [-1,1])rod(M.black,46.95+i*.31,.866,-31.70+j*.14,.03,.014)
  for(const i of [-1,1]){const x=46.95+i*.17;r.shape('burner',()=>spun([[.001,0],[.068,0],[.072,.004],[.062,.008],[.038,.006],[.038,.014],[.034,.018],[.001,.026]]),M.black,x,.952,-31.70);r.shape('trivet',()=>[0,1,2,3].map(k=>moved(limb([[.022,.024,0],[.068,.024,0],[.076,.0,0]],[[.005,.007]],{n:4}),0,0,0,k*pi/2+.4)),M.iron,x,.953,-31.70);r.shape('knobf',()=>moved(spun([[.001,0],[.022,0],[.019,.018],[.001,.020]]),0,0,0,0,pi/2),M.black,x,.914,-31.521)}
  turn(M.steel,46.78,.981,-31.7,[[.001,0],[.10,.002],[.112,.014],[.114,.105],[.120,.108],[.116,.114],[.085,.132],[.022,.140],[.012,.150],[.020,.160],[.014,.172],[.001,.174]]);r.shape('panhandle',()=>limb([[0,0,0],[.07,.006,0],[.15,.0,0]],[[.018,.014],[.026,.016],[.022,.014]],{side:[0,0,1]}),M.black,46.965,1.066,-31.7)
  turn(M.copper,47.65,.866,-31.72,[[.001,0],[.09,.004],[.155,.05],[.176,.115],[.150,.185],[.085,.232],[.072,.255],[.105,.285],[.108,.292],[.094,.292],[.062,.258],[.001,.25]]);r.rest(47.65,.8665,-31.72,.28)
  // Three painted bowls, one in the other.
  const bowlM=cloth('bowl',128,128,[.06,.08],(c,W,H)=>{fill(c,'#f3ead8',0,0,W,H);petal(c,W/2,H*.90,0,H*.62,W*.30,'#2f4068');petal(c,W/2,H*.86,0,H*.40,W*.16,'#f3ead8');fill(c,'#7a2430',0,H*.10,W,H*.05)},'',.2,[0,.5])
  for(let k=0;k<3;k++)r.shape('katori',()=>spun([[.001,0],[.045,0],[.048,.008],[.085,.040],[.105,.078],[.108,.082],[.100,.082],[.078,.044],[.040,.014],[.001,.012]]),bowlM,47.93,.866+k*.060,-31.62)
  // Tea urn and cups on a side table.
  r.table(45.33,-28.6,pi/2,1.0,.55,.76,marbleB,M.teak)
  turn(M.steel,45.3,.76,-28.85,[[.001,0],[.15,.01],[.15,.03],[.17,.05],[.17,.42],[.14,.46],[.03,.49],[.035,.53],[.001,.54]]);rod(M.black,45.47,.86,-28.85,.03,.07,0,-pi/2);box(M.black,45.53,.82,-28.85,.02,.07,.02)
  r.slab(M.teak,45.35,.76,-28.38,.4,.02,.4);for(let i=0;i<3;i++)for(let j=0;j<3;j++)r.flare(M.ceramic,45.23+i*.12,.78,-28.5+j*.12,.075,.075)
  // Teak shelves with a boarded back: cups on plates, painted jars, steel jars and steel bowls.
  const W=1.62,sx=45.21,sz=-30.15
  r.shelf(sx,sz,pi/2,W,1.95,.34,4,M.teak,(h,w,i)=>{const n=Math.round(w/.042);for(let k=0;k<n;k++)box(M.teak,-w/2+w*(k+.5)/n,h,-.150,w/n-.007,.445,.012)
   for(let k=0;k<6;k++){const x=-w/2+.13+k*(w-.26)/5
    if(i===0){r.shape('vati',()=>spun([[.001,0],[.055,0],[.060,.008],[.092,.085],[.099,.105],[.104,.108],[.100,.112],[.094,.106],[.086,.085],[.054,.012],[.001,.010]]),M.steel,x,h,.02);r.rest(x,h,.02,.16)}
    else if(i===1){r.shape('tin',()=>spun([[.001,0],[.080,0],[.084,.006],[.084,.205],[.001,.205]]),M.steel,x,h,.01);r.shape('tinlid',()=>spun([[.087,-.012],[.089,0],[.089,.026],[.084,.034],[.001,.036]]),M.brassy,x,h+.196,.01);r.rest(x,h,.01,.19)}
    else if(i===2){r.shape('jar',()=>spun([[.001,0],[.070,0],[.078,.008],[.078,.165],[.070,.178],[.001,.178]]),jars[k],x,h,.01);r.shape('jarlid',()=>spun([[.075,0],[.077,.004],[.077,.030],[.072,.038],[.001,.040]]),M.brassy,x,h+.168,.01);r.rest(x,h,.01,.17)}
    else{for(let j=0;j<4;j++)r.shape('thali',()=>spun([[.001,0],[.055,0],[.095,.012],[.099,.016],[.092,.016],[.052,.006],[.001,.006]]),M.ceramic,x,h+j*.011,.02);for(let j=0;j<2;j++)r.shape('cup',()=>[spun([[.001,0],[.030,0],[.046,.022],[.052,.045],[.048,.045],[.040,.022],[.001,.008]]),limb([[.045,.036,0],[.068,.034,0],[.066,.014,0],[.040,.012,0]],[[.006,.008]],{side:[0,0,1],n:6})],M.ceramic,x,h+.050+j*.030,.02,.4+k)}}})
  // Fridge in the north-east corner, with a basket on it.
  r.place(48.55,-31.65,0,()=>{r.shape('fridge',()=>body(rect(.66,.62,.02),[[.02,0,.001],[.004,0],[0,.006],[0,1.654],[.006,1.66],[.006,1.66,.001]]),M.steel,0,.04,-.02);for(const [h,t] of [[.06,1.10],[1.18,.51]])r.shape('fridgedoor'+h,()=>moved(board(.655,t,.045,{c:.018,r:.012}),0,t/2,0,0,pi/2),M.steel,0,h,.292);for(const [h,t] of [[.80,.30],[1.26,.27]]){r.slab(M.walnut,-.24,h,.352,.035,t,.018);for(const e of [.03,t-.05])box(M.chrome,-.24,h+e,.340,.02,.02,.02)}box(M.black,0,0,0,.6,.04,.58);r.solid(0,0,.66,.66)})
  r.shape('hamper',()=>body(rect(.42,.32,.03),[[.02,0,.001],[.02,0],[0,.16],[.004,.165],[-.006,.17],[-.006,.195],[.01,.20],[.02,.202],[.02,.202,.001]]),cloth('basket',96,96,[.075,.075],(c,W)=>{fill(c,'#a8834f',0,0,W,W);for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?'#d0ab72':'#bd965c';const v=(i+j)%2;c.fillRect(i*24+(v?1:4),j*24+(v?4:1),v?22:16,v?16:22)}},'',.85),48.55,1.70,-31.65);r.bucket(46.25,-28.22)
  // A small shelf with jars beside the window, a towel and notices.
  r.slab(M.teak,45.42,1.74,-31.91,.78,.032,.19);for(const s of [-1,1])r.shape('ear',()=>limb([[0,.0,-.02],[0,.0,.14]],[[.024,.03]]),M.teak,45.42+s*.3,1.71,-31.96);for(let k=0;k<4;k++){r.shape('jar',()=>null,jars[[0,2,3,1][k]],45.16+k*.17,1.772,-31.91);r.shape('jarlid',()=>null,M.brassy,45.16+k*.17,1.940,-31.91)}
  r.towel(45.03,1.5,-29.12,pi/2,linen());r.place(45.03,-29.12,pi/2,()=>{box(hemM(.09),0,.985,.104,.40,.09,.004);box(M.indigo,0,1.10,.103,.40,.012,.004)})
  r.frame(46.3,1.45,-27.94,pi,1.1,.65,chart(['भोजन शुद्धि','पानी छान कर पिएँ']))
  r.sign(48.42,2.5,-27.78,0,'रसोई','Kitchen',.9)
  // A flat blind with flowering sprigs between two printed borders, drawn up in folds.
  r.place(46.92,-32.01,0,()=>{rod(M.brassy,-1.30,2.80,.09,.03,2.60,0,-pi/2);for(const s of [-1,1]){ball(M.brassy,s*1.32,2.772,.09,.058);box(M.brassy,s*1.22,2.79,.045,.02,.022,.09)}
   const w=2.42,art=paint('valance',2048,440,(c,W,H)=>{fill(c,'#efe4ca',0,0,W,H);for(const y of [.015,.80]){const h=H*.145;fill(c,'#2f4068',0,H*y,W,h*.12);fill(c,'#2f4068',0,H*y+h*.88,W,h*.12);const n=46;for(let i=0;i<n;i++){c.fillStyle=i%2?'#7a2b37':'#2f4068';const x=W*(i+.5)/n,s=h*.30,m=H*y+h*.5;c.beginPath();c.moveTo(x,m-s);c.lineTo(x+s*1.1,m);c.lineTo(x,m+s);c.lineTo(x-s*1.1,m);c.fill()}}for(let i=0;i<6;i++)sprig(c,W*(i+.5)/6,H*.785,H*.60,'#2f4068','#7a2b37')},1)
   box(M.cream,0,2.22,.088,w,.58,.010);r.wall(art,0,2.28,.0945,w,.52);r.shape('valfold',()=>limb([[-w/2,0,0],[w/2,0,0]],[[.040,.075]],{side:[0,0,1],c:.5}),linen(),0,2.245,.112);box(hemM(.05),0,2.215,.136,w-.01,.05,.004)})
  r.fan(45.9,-29.1);for(const z of [-30.75,-29.55])r.sconce(45.03,2.32,z,pi/2,.2)
 })
}
