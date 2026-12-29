// Guest rooms, meditation, naturopathy and the doctors' room.
{
 // Small helpers shared by these four rooms.
 const stone=stuff(0xb9b2a4,{rough:.7}),mud=stuff(0x6d5138,{rough:1})
 // Lotus of petals on a canvas, centre x,y and size s.
 const lotus=(c,x,y,s,fill,edge)=>{for(const [n,len,wid] of [[-3,.8,.17],[3,.8,.17],[-2,.9,.2],[2,.9,.2],[-1,1,.22],[1,1,.22],[0,1.08,.23]]){c.save();c.translate(x,y);c.rotate(n*.42);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-s*wid*1.4,-s*len*.55,0,-s*len);c.quadraticCurveTo(s*wid*1.4,-s*len*.55,0,0);c.fillStyle=fill;c.fill();c.strokeStyle=edge;c.lineWidth=s*.02;c.stroke();c.restore()}}
 const words=(c,text,x,y,size,color,font='Georgia')=>{c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font=`600 ${size}px ${font}`;c.fillText(text,x,y)}
 // Framed picture of a lotus or a simple landscape. The painting named by `art` takes its place in the finished model.
 const lotusArt=(bg,fill)=>Object.assign((c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle='#4f7d5a';c.fillRect(0,H*.74,W,H*.04);lotus(c,W/2,H*.74,Math.min(W*.38,H*.55),fill,'#8a3b46')},{art:'art_lotus'})
 const hills=Object.assign((c,W,H)=>{c.fillStyle='#f3e3c0';c.fillRect(0,0,W,H);c.fillStyle='#e39a3c';c.beginPath();c.arc(W*.68,H*.36,H*.15,0,7);c.fill();for(const [y,col] of [[.62,'#9db59a'],[.74,'#62896c'],[.86,'#35604d']]){c.fillStyle=col;c.beginPath();c.moveTo(0,H);c.lineTo(0,H*y);c.quadraticCurveTo(W*.3,H*(y-.22),W*.55,H*y);c.quadraticCurveTo(W*.8,H*(y+.08),W,H*(y-.12));c.lineTo(W,H);c.fill()}},{art:'art_landscape'})
 // ---- Printed cloth. Each print is drawn once and kept. A piece of cloth carries its print from above, so a border runs round its edge.
 const pics=new Map(),pic=(r,key,...a)=>{if(!pics.has(key)){const m=r.picture(...a);if(m===r.M.white)return m;pics.set(key,m)}return pics.get(key)}
 const once=(key,make)=>{if(!painted.has(key))painted.set(key,make());return painted.get(key)}
 const above=(g,w,d)=>{const p=g.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){u[i*2]=p.getX(i)/w+.5;u[i*2+1]=.5-p.getZ(i)/d}g.setAttribute('uv',new T.BufferAttribute(u,2));return g}
 const RED='#74293a',INK='#4a4d68',LINEN='#efe5d2',PALE='#d9c8ae'
 const petal=(c,a,l,w,o=0)=>{c.save();c.rotate(a);c.beginPath();c.moveTo(0,-o);c.quadraticCurveTo(w,-o-l*.55,0,-o-l);c.quadraticCurveTo(-w,-o-l*.55,0,-o);c.fill();c.restore()}
 // A block printed flower on a stalk, s high.
 const sprig=(c,x,y,s,A=RED,B=INK,turn=0)=>{c.save();c.translate(x,y);c.rotate(turn);c.fillStyle=A;for(let i=-2;i<=2;i++)petal(c,i*.55,s*(.50-.05*Math.abs(i)),s*.17,s*.04);c.fillStyle=B;c.fillRect(-s*.02,0,s*.04,s*.42);for(const i of [-1,1]){c.save();c.translate(0,s*.36);petal(c,i*1.0,s*.34,s*.13);c.restore()}c.restore()}
 const bloom=(c,x,y,s,A,B,n=8)=>{c.save();c.translate(x,y);c.fillStyle=A;for(let i=0;i<n;i++)petal(c,i*2*pi/n,s*.40,s*.17,s*.09);c.fillStyle=B;c.beginPath();c.arc(0,0,s*.12,0,7);c.fill();c.restore()}
 // Draws side(c, length, depth) along the four edges of a picture, mitred at the corners.
 const edged=(c,W,H,b,side)=>{for(const [x,y,a,L] of [[0,0,0,W],[W,0,pi/2,H],[W,H,pi,W],[0,H,-pi/2,H]]){c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);c.lineTo(L,0);c.lineTo(L-b,b);c.lineTo(b,b);c.clip();side(c,L,b);c.restore()}}
 const bar=(c,L,y,t,col)=>{c.fillStyle=col;c.fillRect(0,y,L,t)}
 // A broad border of flowers on indigo, and a light one with single flowers between two lines.
 const deepBand=(c,L,b)=>{bar(c,L,0,b,LINEN);bar(c,L,b*.05,b*.05,RED);bar(c,L,b*.14,b*.62,INK);bar(c,L,b*.17,b*.02,PALE);bar(c,L,b*.71,b*.02,PALE);bar(c,L,b*.81,b*.05,RED);const n=Math.max(2,Math.round(L/(b*.62))),q=L/n
  for(let i=0;i<n;i++){const x=q*(i+.5);bloom(c,x,b*.45,b*.56,PALE,INK,8);bloom(c,x,b*.45,b*.38,RED,PALE,8);c.fillStyle=PALE;for(const s of [-1,1])for(const e of [-1,1]){c.save();c.translate(x+q*.5*s,b*.45);petal(c,e>0?0:pi,b*.22,b*.07,b*.02);c.restore()}}
  for(let i=0;i<n*3;i++){c.fillStyle=i%2?RED:INK;c.beginPath();c.arc(q/3*(i+.5),b*.925,b*.028,0,7);c.fill()}}
 const lightBand=(c,L,b)=>{bar(c,L,0,b,LINEN);bar(c,L,b*.06,b*.11,RED);bar(c,L,b*.85,b*.11,RED);const n=Math.max(2,Math.round(L/(b*.95))),q=L/n;for(let i=0;i<n;i++){const x=q*(i+.5);bloom(c,x,b*.51,b*.66,i%2?RED:INK,LINEN,6);c.fillStyle=i%2?INK:RED;c.save();c.translate(x+q/2,b*.52);petal(c,0,b*.2,b*.07);petal(c,pi,b*.2,b*.07);c.restore()}}
 // The sprigs of the field, in rows set off by half a step.
 const strewn=(c,W,H,in_,step,s,A=RED,B=INK)=>{const n=Math.max(1,Math.round((W-2*in_)/step)),m=Math.max(1,Math.round((H-2*in_)/step*1.15)),p=(W-2*in_)/n,q=(H-2*in_)/m;for(let j=0;j<m;j++)for(let i=0;i<n;i++){const x=in_+p*(i+(j%2?.75:.25)),y=in_+q*(j+.5);(i+j)%2?sprig(c,x,y,s,A,B,.5):sprig(c,x,y,s,B,A,-.5)}}
 const coverCloth=(r,w,l)=>pic(r,'cover'+w+l,w,l,(c,W,H)=>{const k=W/w;c.fillStyle=LINEN;c.fillRect(0,0,W,H);strewn(c,W,H,.235*k,.135*k,.088*k);edged(c,W,H,.21*k,deepBand)},.95,'weave')
 const pillowCloth=r=>pic(r,'pillow',.72,.48,(c,W,H)=>{const k=W/.72;c.fillStyle=LINEN;c.fillRect(0,0,W,H);strewn(c,W,H,.095*k,.10*k,.052*k);edged(c,W,H,.085*k,deepBand)},.95,'weave')
 const treeCloth=r=>pic(r,'tree',.44,.44,(c,W,H)=>{c.fillStyle=LINEN;c.fillRect(0,0,W,H);edged(c,W,H,W*.11,lightBand);c.fillStyle=INK;c.fillRect(W*.49,H*.32,W*.02,H*.44);for(let i=0;i<6;i++)for(const s of [-1,1]){c.save();c.translate(W*.5,H*(.68-.065*i));c.fillStyle=i%2?RED:INK;petal(c,s*(1.15-.10*i),W*(.23-.018*i),W*.075);c.restore()}sprig(c,W*.5,H*.32,W*.16)},.95,'weave')
 const padCloth=(r,w,d,b=.095)=>pic(r,'pad'+[w,d,b],w,d,(c,W,H)=>{const k=W/w;c.fillStyle='#f1e9da';c.fillRect(0,0,W,H);edged(c,W,H,b*k,lightBand)},.95,'weave')
 // A flat cushion with that border. w lies along x and d along z.
 const pad=(r,x,h,z,w,d,t=.09,b=0,m=padCloth(r,w,d))=>{const g=once('pad'+[w,d,t],()=>above(cushion(w,d,t,{c:.03,low:.4,crown:.05}),w,d));r.tilt(x,h,z,0,b,0,()=>r.put(g,m,0,0,0,1,1,1))}
 // A pillow with a loose, wavy edge of the same print. b leans it back.
 const pillow=(r,m,x,h,z,W=.72,D=.48,b=0,a=0,t=.15,c=0)=>{const f=.045,g=once('pillow'+[W,D,t],()=>above(mixed([cushion(W-2*f,D-2*f,t,{c:.05,low:.45,crown:.34,pinch:.03,warp:([p,y,q])=>[p,y+.007*Math.sin(p*17+q*9)+.004*Math.sin(q*27-p*6),q]}),body(rect(W,D,.03,FINE?14:5),[[f+.02,t*.45-.002],[0,t*.45-.003],[0,t*.45+.003],[f+.02,t*.45+.002]],([p,y,q])=>{const e=Math.max(Math.abs(p)-W/2+f,Math.abs(q)-D/2+f,0)/f;return [p,y+e*(.009*Math.sin((p-q)*34)-.008),q]})]),W,D));r.tilt(x,h,z,a,b,c,()=>r.put(g,m,0,0,0,1,1,1))}
 // A cover that lies on a bed and hangs over its two sides and, with foot > 0, over its end. z = 0 is its upper edge; y = 0 the top of the mattress.
 const spread=(r,m,x,h,z,w,l,over,foot=0,loose=.012)=>{const g=once('spread'+[w,l,over,foot],()=>{const R=.028,arc=R*pi/2,fold=(t,half)=>t<=half?[t,0]:t-half<arc?[half+R*Math.sin((t-half)/R),R*(1-Math.cos((t-half)/R))]:[half+R,R+t-half-arc],N=FINE?48:18,K=FINE?44:18,rows=[],uv=[]
  for(let i=0;i<=N;i++){const s=(l+foot)*i/N,[Z,dz]=fold(s,l),row=[];for(let j=0;j<=K;j++){const u=(j/K*2-1)*(w/2+over),[X,dx]=fold(Math.abs(u),w/2),down=Math.max(dx,dz),q=down/Math.max(over,foot,.01),wave=loose*q*(1+Math.sin(s*31+1.7*Math.sin(s*9))),rise=.005*Math.sin(u*9+s*4)*Math.sin(s*11-u*3)+.003*Math.sin(u*23+s*17);row.push([Math.sign(u)*(X+(dx>=dz?wave:0)),(down?0:Math.max(rise,-.002)+.003)-down,Z+(dz>dx?loose*q*(1+Math.sin(u*31)):0)]);uv.push(j/K,1-i/N)}rows.push(row)}
  const q=facing(skin(rows,false),0,1,0);q.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return q});r.put(g,m,x,h,z,1,1,1)}

 // ---- Carved teak: scrolls with leaves that stand out from a dark ground.
 const curlOf=dir=>()=>{const at=(t,q=1)=>{const v=dir*(t*1.55*2*pi)-pi/2,e=.45*(1-.80*t)*q;return [e*Math.cos(v),e*Math.sin(v),.07+.05*t]},all=[limb(Array.from({length:12},(_,i)=>at(i/11)),[[.10,.16],[.10,.14],[.06,.09]],{round:true,side:[0,0,1],n:FINE?26:14}),moved(new T.SphereGeometry(.13,8,6),0,0,.08)];
  for(let i=0;i<6;i++){const t=.04+i*.10,[p,q]=at(t,1.02);all.push(moved(facing(blade(.36-.015*i,.27,{bend:.35,fold:.35,n:3}),0,0,1),p,q,.05,0,0,Math.atan2(q,p)-pi/2+dir*.75))}
  for(let i=0;i<3;i++){const [p,q]=at(.42+i*.13,.95);all.push(moved(facing(blade(.21,.17,{bend:.3,fold:.3,n:2}),0,0,1),p,q,.08,0,0,Math.atan2(q,p)+pi/2-dir*.6))}return all}
 const curl=(r,m,x,h,z,s,dir=1,turn=0)=>{const {g,at,size}=kept('curl'+dir,curlOf(dir));r.tilt(x,h,z,0,0,turn,()=>r.put(g,m,at[0]*s,at[1]*s,at[2]*s,size[0]*s,size[1]*s,size[2]*s*.75))}
 const ground=stuff(0x5a3822,{grain:'wood',rough:.6}),relief=stuff(0x80583a,{grain:'wood',rough:.42})
 // A running frieze of scrolls, L long and s high, on the plane z.
 const frieze=(r,L,h,z,s,m=relief)=>{const n=Math.max(1,Math.round(L/(s*.92)));for(let i=0;i<n;i++)curl(r,m,-L/2+L*(i+.5)/n,h+s/2,z,s*1.02,i%2?-1:1,i%2?pi:0)}
 // A double bed with its head at -z: turned posts, an arched headboard full of scrolls, carved rails, a printed cover and two printed pillows.
 // open: the scrolls of the headboard are pierced. shawl: a cream cloth lies over the foot of the bed.
 const carvedBed=(r,x,z,a,w=1.5,l=2.0,{open=false,shawl=false}={})=>r.place(x,z,a,()=>{const {M,box,slab,shape,foot}=r,h=.34,A=w/2-.055,E=open?.17:.24,T_=open?.44:.56,H0=.42,rise=u=>E+(T_-E)*Math.pow(1-(u/A)**2,.8)
  const post=t=>()=>spun([[.001,0],[.026,0],[.036,.02],[.030,.045],[.022,.06],[.036,.085],[.040,.11],[.040,.36],[.034,.375],[.040,.39],[.036,t-.20],[.026,t-.185],[.038,t-.165],[.024,t-.145],[.022,t-.13],[.038,t-.095],[.041,t-.07],[.032,t-.035],[.012,t-.018],[.014,t-.008],[.001,t]])
  for(const s of [-1,1]){shape('carvedhead',post(1.14),M.teak,s*(w/2-.03),0,-l/2+.04);shape('carvedfoot',post(.60),M.teak,s*(w/2-.03),0,l/2-.04);foot(s*(w/2-.03),-l/2+.04,.06);foot(s*(w/2-.03),l/2-.04,.06)}
  // Rails: two mouldings with a carved field between them.
  const rail=(u,v,q,L)=>r.place(u,v,q,()=>{box(ground,0,h-.155,-.004,L,.125,.018);for(const y of [h-.03,h-.178])slab(M.teak,0,y,0,L,.03,.040);frieze(r,L-.04,h-.146,.004,.114)})
  for(const s of [-1,1])rail(s*(w/2-.03),0,s*pi/2,l-.14);rail(0,l/2-.04,0,w-.12)
  slab(M.teak,0,h-.05,0,w-.10,.03,l-.12)
  const key='carved'+[w,E,T_].map(v=>v.toFixed(2)),z0=-l/2+.04
  if(!open)shape(key+'back',()=>{const s=new T.Shape();s.moveTo(-A,0);for(let i=0;i<=20;i++){const u=-A+2*A*i/20;s.lineTo(u,rise(u))}s.lineTo(A,0);return new T.ExtrudeGeometry(s,{depth:.016,bevelEnabled:false})},ground,0,H0,z0-.012)
  shape(key+'arch',()=>[limb(Array.from({length:13},(_,i)=>{const u=-A+2*A*i/12;return [u,rise(u)+.012,0]}),[[.050,.052]],{side:[0,0,1]}),limb(Array.from({length:13},(_,i)=>{const u=(-A+2*A*i/12)*.96;return [u,rise(u/.96)-.030,.012]}),[[.020,.014]],{side:[0,0,1]}),limb([[-A,.0,0],[A,.0,0]],[[.044,.06]],{side:[0,0,1]})],M.teak,0,H0,z0)
  const n=Math.max(5,Math.round((2*A-.04)/.150)|1),q=(2*A-.04)/n;for(let i=0;i<n;i++){const u=-A+.02+q*(i+.5),t=rise(u)-.055,k=Math.max(1,Math.round(t/.145)),e=t/k;for(let j=0;j<k;j++)curl(r,open?M.teak:relief,u,H0+.022+e*(j+.5),z0+.004,Math.min(q*1.10,e*1.12),(u<-.01?-1:1)*(j%2?-1:1),j%2?pi*.5:u<0?.5:-.5)}
  // Mattress and bed clothes.
  const top=h+.215,mw=w-.13;shape('plump'+[w,l].map(v=>v.toFixed(2)),()=>{const g=rect(mw,l-.16,.06);return body(g,[[0,0,.001],[.012,0],[0,.014],[.004,.022],[-.004,.05],[-.005,.10],[-.004,.15],[.004,.178],[0,.186],[.012,.20],[.05,.21],[.05,.211,.7],[0,.211,.001]])},M.cotton,0,h,0)
  const start=-l*.27+.04,long=(l-.16)/2-.02-start;spread(r,coverCloth(r,+(mw+.30).toFixed(2),+(long+.12).toFixed(2)),0,top,start,mw,long,.15,.12,.004)
  spread(r,M.cotton,0,top+.010,-l*.27-.10,mw+.006,.19,.12,0,.004)
  for(const s of [-1,1])pillow(r,pillowCloth(r),s*mw*.248,top+.055,-l/2+.36,Math.min(.72,mw*.49),.46,.24,s*.03)
  if(shawl){const m=pic(r,'shawl',w+.5,.52,(c,W,H)=>{const k=W/(w+.5);c.fillStyle='#e8d9bd';c.fillRect(0,0,W,H);for(const e of [0,1]){c.save();c.translate(e?W:0,e?0:H);c.rotate(e?pi/2:-pi/2);c.scale(1,1);lightBand(c,H,.12*k);c.restore()}},.95,'weave');spread(r,m,0,top+.014,l/2-.70,w-.02,.52,.26,0,.006)}
  r.solid(0,0,w,l)})
 // A square bedside table with carved aprons.
 const bedside=(r,x,z,a=0,h=.56)=>{r.table(x,z,a,.46,.44,h);r.place(x,z,a,()=>{for(let i=0;i<4;i++)r.place(0,0,i*pi/2,()=>{const d=i%2?.205:.195,L=i%2?.30:.32;r.box(ground,0,h-.118,d-.004,L,.075,.010);frieze(r,L,h-.115,d,.070);for(const s of [-1,1])r.shape('spandrel'+s,()=>{const q=new T.Shape();q.moveTo(0,0);q.lineTo(-s*.085,0);q.quadraticCurveTo(-s*.055,-.012,-s*.045,-.035);q.quadraticCurveTo(-s*.012,-.04,0,-.085);q.closePath();return new T.ExtrudeGeometry(q,{depth:.012,bevelEnabled:false})},r.M.teak,s*L/2,h-.118,d-.008)})})}
 // Table lamps of brass with a warm shade: a pleated bell, or a dome of opal glass.
 const shadeGlow=new T.MeshBasicMaterial({color:new T.Color(0xffffff).multiplyScalar(1.45),side:T.DoubleSide,map:texture(256,64,c=>{const g=c.createLinearGradient(0,64,0,0);g.addColorStop(0,'#f3bd78');g.addColorStop(.3,'#ffe3b0');g.addColorStop(.6,'#ffdca2');g.addColorStop(1,'#d99a56');c.fillStyle=g;c.fillRect(0,0,256,64);for(let i=0;i<32;i++){c.fillStyle='rgba(150,84,30,.13)';c.fillRect(i*8,0,2.5,64)}})})
 const lamp=(r,x,h,z,dome=false)=>{const {M}=r
  r.turn(M.brassy,x,h,z,dome?[[.001,0],[.085,0],[.088,.012],[.070,.024],[.020,.036],[.013,.05],[.013,.12],[.024,.13],[.032,.155],[.024,.18],[.012,.19],[.012,.30],[.001,.30]]:[[.001,0],[.078,0],[.082,.012],[.074,.022],[.046,.030],[.030,.045],[.040,.062],[.030,.075],[.046,.105],[.058,.140],[.050,.172],[.024,.192],[.034,.204],[.018,.216],[.013,.25],[.013,.29],[.001,.29]])
  r.turn(shadeGlow,x,h+(dome?.255:.245),z,dome?[[.140,0],[.143,.012],[.138,.045],[.118,.085],[.080,.115],[.034,.130]]:[[.138,0],[.128,.03],[.108,.08],[.090,.13],[.079,.175],[.076,.195]])
  r.turn(M.brassy,x,h+(dome?.38:.43),z,[[.001,0],[.030,0],[.022,.010],[.007,.016],[.012,.026],[.001,.038]]);if(!dome)r.rod(M.brassy,x,h+.28,z,.010,.16)
  r.light(x,h+.33,z,.13)}
 // The light a lamp throws on the wall behind it. x,z lies on the wall.
 const glowOn=(r,x,h,z,a,w=1.1,t=1.0)=>r.place(x,z,a,()=>r.put(r.unit.face,haloMaterial,0,h-t*.45,.013,w,t,1))
 // A brass pole with ball ends and rings, w long, and a cloth hung from it. Both stand clear of the stone round the window.
 const pole=(r,x,z,a,w,h)=>r.place(x,z,a,()=>{const {M}=r;r.shape('pole'+w.toFixed(2),()=>limb([[-w/2,0,0],[w/2,0,0]],[[.030,.030]],{round:true,side:[0,1,0]}),M.brassy,0,h,.095);for(const s of [-1,1]){r.shape('poleend',()=>moved(spun([[.001,0],[.020,0],[.024,.008],[.014,.016],[.030,.036],[.032,.052],[.020,.072],[.001,.078]]),0,0,0,0,0,-pi/2),M.brassy,s*w/2,h,.095,s>0?0:pi);r.box(M.brassy,s*(w/2-.10),h-.008,.045,.014,.016,.09);r.shape('poleplate',()=>moved(spun([[.001,0],[.03,0],[.026,.008],[.001,.010]]),0,0,0,0,pi/2),M.brassy,s*(w/2-.10),h,.002)}})
 const drape=(r,x,z,a,w,h0,h1,m=r.M.drape,flip=false)=>r.place(x,z,a,()=>{const kind=r.luck(x,z)>0?1:2,H=h1-h0,g=once('drape'+[w,H,kind,flip].map(v=>typeof v==='number'?v.toFixed(2):v),()=>{const n=Math.max(3,Math.round(w/.085)),J=n*(FINE?8:4),I=FINE?9:4,rows=[],uv=[]
   for(let i=0;i<=I;i++){const t=i/I,row=[],deep=.018+.022*Math.pow(1-t,.6);for(let j=0;j<=J;j++){const u=j/J,p=u*n*2*pi+kind*1.3+.9*Math.sin(u*7+kind*2+t*1.1)*(1-t),q=u-.5;row.push([w*q*(1+.06*(1-t)),t*H,.095+.026*Math.min(1,(1-t)*1.6)+deep*Math.sin(p)*(.75+.25*Math.sin(u*11+kind))]);uv.push(flip?1-u:u,t)}rows.push(row)}
   const A=facing(skin(rows,false),0,0,1),B=facing(skin(rows.map(q=>q.map(([X,Y,Z])=>[X,Y,Z-.004])),false),0,0,-1),both_=mixed([A,B]);both_.setAttribute('uv',new T.Float32BufferAttribute([...uv,...uv],2));return both_})
  r.put(g,m,0,h0,0,1,1,1);const k=Math.round(w/.07);for(let i=0;i<=k;i++)r.put(r.unit.thin,r.M.brassy,-w/2+w*i/k-.004,h1+.012,.095,.046,.007,.046,0,0,-pi/2)})
 // A flat rug with its own picture. fringe: threads at both short ends.
 const lay=(r,key,x,z,w,d,draw,fringe=false)=>{const {M,box}=r;r.floor(pic(r,key,w,d,draw,1),x,.0135,z,w,d);box(M.cotton,x,.004,z,w-.02,.008,d-.02);if(fringe){const long=d>=w,n=Math.round((long?w:d)/.04);for(const s of [-1,1])for(let i=0;i<n;i++){const u=-.5+(i+.5)/n;long?box(M.wool,x+u*w,.004,z+s*(d/2+.03),.012,.005,.065,.35*r.luck(i,s)):box(M.wool,x+s*(w/2+.03),.004,z+u*d,.065,.005,.012,.35*r.luck(i,s))}}}
 // A stepped diamond of small squares, as it is woven.
 const stepped=(c,x,y,s,A,B)=>{const q=s/7;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const e=Math.abs(i)+Math.abs(j);if(e>3)continue;c.fillStyle=e===3?B:e===1?PALE:e?A:B;c.fillRect(x+(i-.5)*q*1.25,y+(j-.5)*q,q*1.27,q*1.02)}}
 const juteRug=(w,d)=>(c,W,H)=>{const k=W/w;c.fillStyle='#c6b08e';c.fillRect(0,0,W,H);for(let i=0;i<H;i+=3){c.fillStyle=`rgba(120,84,44,${.05+.05*((i*7)%5)/5})`;c.fillRect(0,i,W,1)}for(const [e,t,col] of [[.05,.022,RED],[.10,.012,RED],[.135,.045,INK],[.205,.030,RED],[.255,.008,INK]]){c.strokeStyle=col;c.lineWidth=t*k;c.strokeRect((e+t/2)*k,(e+t/2)*k,W-(2*e+t)*k,H-(2*e+t)*k)}
  const n=Math.max(2,Math.round((w-.7)/.52)),m=Math.max(2,Math.round((d-.7)/.48));for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)if((i+j)%2===0)stepped(c,(.42+(w-.84)*i/n)*k,(.42+(d-.84)*j/m)*k,.19*k,(i+j)%4?INK:RED,(i+j)%4?RED:INK)}
 // A pot of pink stone, square, with a cusped panel on each side. broad: big leaves instead of palm fronds.
 const boxPot=(r,x,z,h=1.4,broad=false,s=.40)=>r.place(x,z,0,()=>{const {M,box}=r;box(pinkB,0,0,0,s+.05,.05,s+.05);box(pinkB,0,.05,0,s,.34,s);r.top(pinkB,0,.38,0,s+.06,.05,s+.06);box(M.soil,0,.428,0,s-.03,.006,s-.03);for(let i=0;i<4;i++)r.place(0,0,i*pi/2,()=>r.shape('potpanel'+s,()=>ringOf([[-s*.42,0],[-s*.42,.28],[s*.42,.28],[s*.42,0]],cusped(s*.62,.23,.13,5).map(([p,q])=>[p,q+.022]),.014),pinkB,0,.08,s/2-.001))
  const L=h-.43,turn=6*r.luck(x,z,3);if(broad)for(let i=0;i<(FINE?20:11);i++){const t=i*2.4+turn,q=(i+.5)/20;r.leaf(i%3?'ficus':'sword',i%3?M.frond:M.blade,.08*q*Math.sin(t),.42,.08*q*Math.cos(t),L*(1.08-.42*q),t,.06+.72*q)}
  else for(let i=0;i<(FINE?17:9);i++){const t=i*2.4+turn,q=(i+.5)/17;r.leaf('areca',i%3?M.blade:M.frond,.05*Math.sin(t),.42,.05*Math.cos(t),L*(1.16-.34*q),t,.05+.40*q)}r.solid(0,0,s+.05,s+.05)})
 const book=(r,x,h,z,a,w=.17,d=.24,t=.035,m=r.M.printM)=>r.place(x,z,a,()=>{r.box(r.M.paper,.002,h+.003,0,w-.008,t-.006,d-.010);r.slab(m,0,h,0,w,.004,d);r.slab(m,0,h+t-.004,0,w,.004,d);r.box(m,-w/2+.002,h,0,.004,t,d)})
 // Water jug with two steel tumblers.
 const jug=(r,x,h,z)=>{r.turn(r.M.copper,x,h,z,[[.001,0],[.055,0],[.08,.06],[.072,.13],[.035,.18],[.045,.23],[.001,.23]]);r.flare(r.M.steel,x+.14,h,z,.065,.09);r.flare(r.M.steel,x+.14,h,z+.09,.065,.09)}
 const bowl=(r,m,x,h,z,d)=>r.turn(m,x,h,z,[[.001,0],[.25,0],[.42,.12],[.5,.42],[.47,.43],[.4,.14],[.001,.07]],d)
 // Cane chair facing +z before the turn.
 const cane=(r,x,z,a)=>r.place(x,z,a,()=>{const {M,box,rod,soft,tube}=r,c=M.jute;for(const i of [-1,1])for(const j of [-1,1])rod(M.pale,i*.19,0,j*.18,.035,.4);box(c,0,.39,0,.46,.05,.44);soft(M.cotton,0,.44,.01,.4,.05,.38,0,0,.02);tube(c,[[-.22,.44,.16],[-.23,.66,.02],[-.19,.82,-.2],[0,.86,-.23],[.19,.82,-.2],[.23,.66,.02],[.22,.44,.16]],.022);for(let i=-3;i<=3;i++)rod(M.pale,i*.052,.44,-.205,.016,.38);r.solid(0,0,.44,.44)})
 // Mirror that reads pale, with a sheen line across it.
 const silver=M.mirror,gleam=M.mirror,mirror=(r,x,h,z,a,w,t)=>r.place(x,z,a,()=>{r.box(r.M.walnut,0,h,.012,w+.05,t+.05,.024);r.box(silver,0,h+.025,.028,w,t,.012);r.box(gleam,-w*.18,h+t*.3,.036,.012,t*.5,.002,0,0,-.5)})
 // A low folding screen: posts and a cloth panel, w long, along x before the turn.
 const screen=(r,x,z,a,w,m=r.M.cane)=>r.place(x,z,a,()=>{const {M,box,rod,ball}=r,n=Math.max(1,Math.round(w/.9)),q=w/n;for(let i=0;i<=n;i++){const u=-w/2+i*q;rod(M.walnut,u,0,0,.045,1.72);ball(M.brassy,u,1.7,0,.065);box(M.walnut,u,0,0,.06,.035,.36)}for(let i=0;i<n;i++){const u=-w/2+q*(i+.5);box(M.teak,u,1.62,0,q,.035,.035);box(M.teak,u,.28,0,q,.035,.035);box(m,u,.33,0,q-.09,1.27,.014)}r.solid(0,0,w,.12)})

 // A sofa of carved teak for two, 1.8 m long, with indigo cushions and two loose ones with a printed tree.
 const sofa=(r,x,z,a)=>r.place(x,z,a,()=>{const {M,box,slab,shape}=r
  for(const s of [-1,1]){shape('sofaend',()=>[limb([[0,0,.335],[0,.3,.335],[0,.60,.325]],[[.055,.055],[.060,.060],[.052,.055]]),limb([[0,0,-.34],[0,.45,-.335],[0,.80,-.375]],[[.055,.055],[.060,.060],[.045,.045]]),limb([[0,.60,-.36],[0,.622,0],[0,.605,.375]],[[.075,.036],[.085,.040],[.080,.034]])],M.teak,s*.865,0,0);box(ground,s*.865,.13,0,.022,.42,.62);for(const y of [.12,.52])slab(M.teak,s*.865,y,0,.040,.035,.64);r.foot(s*.865,.335,.06);r.foot(s*.865,-.34,.06)}
  box(ground,0,.125,.345,1.68,.125,.018);for(const y of [.10,.245])slab(M.teak,0,y,.350,1.68,.030,.044);frieze(r,1.64,.132,.354,.112);slab(M.teak,0,.25,0,1.68,.03,.66)
  slab(M.teak,0,.80,-.375,1.74,.055,.036);box(ground,0,.30,-.35,1.68,.50,.016)
  for(const s of [-1,1]){shape('sofaseat',()=>cushion(.825,.66,.165,{c:.05,low:.4,crown:.10}),M.printI,s*.418,.275,.03);shape('sofaback',()=>moved(cushion(.825,.46,.17,{c:.06,low:.35,crown:.14}),0,.62,-.275,0,pi/2-.17),M.printI,s*.418,0,0);pillow(r,treeCloth(r),s*.56,.625,-.075,.44,.44,pi/2-.36,s*-.16,.13,s*.05)}
  r.solid(0,0,1.82,.78)})
 Object.assign(borrowed,{lamp,jug,sofa,carvedBed,bedside,drape,pole,boxPot,pad})

 // ---- Wellness Room: a guest room with its bath, WC and balcony.
 room({id:'wellness',name:'Wellness Room',english:'Guest room for a health stay',b:'e',f:0,rect:[110.99,-34.69,114.6,-29.68],stand:[113.95,-30.55],look:[111.9,-33.3],
  about:'Guests on a health stay sleep here, with their own bath, WC and a small balcony to the north.'},r=>{
  const {M,box,rod,soft,ball,turn,tube}=r
  lay(r,'jute',112.62,-32.3,2.5,3.0,juteRug(2.5,3.0))
  // Double bed with its head on the west wall, between two carved tables with lamps.
  carvedBed(r,112.03,-32.3,pi/2,1.5,2.0)
  for(const z of [-33.36,-31.24]){bedside(r,111.24,z,pi/2);lamp(r,111.23,.56,z);glowOn(r,110.99,.95,z,pi/2)}
  // Writing desk and chair under the south window.
  r.desk(112.1,-30.03,0,1.2,.6)
  r.chair(112.0,-30.6,0,M.printM)
  lamp(r,111.68,.756,-29.92,true)
  r.books(112.25,.74,-29.9,.3,.2,3)
  box(M.paper,112.0,.756,-30.12,.22,.004,.3,.12);rod(M.blue,112.14,.758,-30.14,.012,.14,pi/2)
  // Wardrobe in the south west corner.
  r.cupboard(111.24,-30.3,pi/2,.95,2.1,.5)
  mirror(r,114.6,.55,-31.0,-pi/2,.45,1.25)
  // Luggage rack with a suitcase, below the mirror.
  r.place(114.37,-31.0,-pi/2,()=>{for(const i of [-1,1])for(const j of [-1,1])box(M.walnut,i*.3,0,j*.15,.035,.45,.035);for(let i=0;i<4;i++)box(M.pale,-.24+i*.16,.43,0,.08,.025,.36);soft(M.maroon,0,.455,0,.62,.22,.34,0,0,.05);box(M.dark,0,.675,0,.16,.025,.035);r.solid(0,0,.66,.36)})
  // Plain cream curtains on brass poles.
  for(const [z,a] of [[-34.69,0],[-29.68,pi]]){for(const x of [111.43,112.87])drape(r,x,z,a,.36,.74,2.52);pole(r,112.15,z,a,1.94,2.545)}
  r.fan(111.7,-31.2)
  r.tubeLight(110.99,2.75,-31.05,pi/2);r.tubeLight(110.99,2.75,-33.55,pi/2,.8)
  r.clock(114.6,2.2,-31.0,-pi/2)

  // WC compartment: seat against the east wall, facing the door side.
  r.tiles(115.95,-33.97,-pi/2,1.45,1.5)
  r.tiles(115.35,-34.69,0,1.2,1.5)
  r.wc(115.95,-34.0,-pi/2)
  r.flare(M.plastic,115.0,0,-34.45,.22,.22);r.flare(M.plastic,115.25,0,-34.48,.1,.11)
  box(M.paper,115.45,.9,-34.665,.13,.13,.05)
  // Basin in the small lobby between them.
  r.basin(115.95,-32.65,-pi/2)
  mirror(r,115.95,1.15,-32.65,-pi/2,.45,.6)
  turn(M.wine,115.8,.84,-32.45,[[.001,0],[.032,0],[.032,.11],[.012,.13],[.012,.16],[.001,.16]])
  // Bath with shower, bucket and toiletries.
  r.tiles(115.95,-31.22,-pi/2,1.68,2.0,'#d8e6ea')
  r.tiles(115.35,-30.38,pi,1.2,.9,'#d8e6ea')
  r.shower(115.95,-31.3,-pi/2)
  r.towel(114.75,1.45,-30.85,pi/2)
  r.stool(115.6,-30.66,M.pale,.3)
  box(M.white,115.62,.3,-30.66,.16,.05,.11);box(M.rose,115.62,.35,-30.66,.09,.03,.06)
  box(M.steel,115.82,1.2,-30.85,.22,.02,.4);for(let i=0;i<3;i++)rod([M.maroon,M.cream,M.indigo][i],115.82,1.22,-30.97+i*.11,.06,.17)

  // Balcony: two cane chairs, a small table and plants.
  cane(r,111.75,-35.45,pi/2);cane(r,113.0,-35.45,-pi/2)
  r.table(112.37,-35.55,0,.46,.46,.55)
  jug(r,112.3,.55,-35.55)
  r.urn(111.2,-35.75,.95);r.urn(113.4,-35.8,.9)
  r.sign(115.18,2.25,-32.06,pi,'Bath','',.45)
  r.sign(115.18,2.25,-33.09,0,'WC','',.4)
 })

 // ---- Meditation Room: a carved lotus in the north, rows of seats facing it.
 room({id:'meditation',name:'Meditation Room',english:'Hall for silent meditation',b:'e',f:1,rect:[67.45,-33.31,77.03,-16.39],stand:[72.24,-17.35],look:[72.24,-30],
  about:'Everyone sits on a wool mat facing a lotus carved in white marble, and keeps silence.'},r=>{
  const {M,box,rod,soft,ball,turn,put,unit,tube,disc,shape}=r,cx=72.24
  // Broad boards of teak from wall to wall.
  const boards=stuff(0x8d5c36,{grain:'wood',rough:.3,plank:.6});r.box(M.walnut,cx,.001,-24.85,9.56,.005,16.88)
  for(let i=0;i<24;i++){const w=9.56/24,x=67.46+w*(i+.5);let z=-33.29,k=0;while(z<-16.42){const L=Math.min(-16.41-z,k?2.6:.7+((i*7)%5)*.45);box(boards,x,.003,z+L/2,w-.003,.008,L-.003);z+=L;k++}}
  // A lotus of white marble under a cusped arch. The slab stands 1.1 m before the wall, so the door behind it stays free.
  r.place(cx,-32.02,0,()=>{const niche=stuff(0xd8bd99,{grain:'marble',rough:.5}),W=2.4,H=3.06,up=.30,w=1.74,t=2.42,arch=e=>cusped(w+2*e,t+2*e,.80+e*.6,7).map(([p,q])=>[p,q+up-e])
   box(marbleB,0,0,-.10,W,H,.06);box(niche,0,0,-.045,W-.02,H-.02,.008);shape('lotusframe',()=>ringOf([[-W/2,0],[-W/2,H],[W/2,H],[W/2,0]],arch(0),.13),marbleB,0,0,-.06)
   shape('lotusbead',()=>[ringOf(arch(.055),arch(.030),.018),ringOf(arch(.012),arch(-.022),.026)],marbleB,0,0,.07)
   for(const s of [-1,1])box(marbleB,s*(W/2-.05),.16,.078,.035,H-.32,.016);box(marbleB,0,H-.17,.078,W-.10,.035,.016);box(marbleB,0,0,-.02,W+.08,.13,.26);box(marbleB,0,.13,-.02,W+.04,.025,.22);r.top(marbleB,0,H,-.02,W+.10,.06,.28)
   // Petals: full in the middle, with a rib, and thin at the edge.
   const leaf=()=>{const N=FINE?12:7,K=FINE?8:4,rows=[];for(let i=0;i<=N;i++){const t=i/N,q=.5*Math.pow(Math.sin(pi*Math.min(1,.06+.94*Math.pow(t,.82))),.85)*(t>.985?.02:1),row=[];for(let j=0;j<=K;j++){const u=j/K*2-1;row.push([u*q*.50,t,(.115*(1-u*u)*Math.sin(pi*Math.min(1,.12+t*.86))+.020*Math.max(0,1-Math.abs(u)*5)*(1-t))+.06*t*t])}rows.push(row)}return facing(skin(rows,false),0,0,1)}
   const K=kept('lotuspetal',leaf);for(const [a,l,z,wide] of [[pi,.40,0,1.2],[2.45,.46,.004,1.15],[1.93,.62,.012,1.15],[1.45,.80,.020,1.05],[.98,.84,.034,1.05],[.52,.88,.052,1.05],[0,.98,.072,1.1]])for(const s of a%pi?[-1,1]:[1])r.tilt(0,1.12,-.058+z,0,0,s*a,()=>put(K.g,marbleB,K.at[0]*l*wide,K.at[1]*l+.03,K.at[2]*l,K.size[0]*l*wide,K.size[1]*l,K.size[2]*l))
   put(unit.face,haloMaterial,0,1.45,-.034,1.7,1.9,1);r.light(0,2.4,.9,.9);r.solid(0,-.02,W+.06,.28)})
  for(const i of [-1,1])r.palm(cx+i*2.1,-31.9,1.9)
  // Round cushions, gathered into a button, on mats of cream wool, with a middle aisle.
  const zafu=()=>{const n=FINE?64:24,P=[[.001,0,0],[.19,0,0],[.238,.022,0],[.262,.062,.002],[.264,.100,.002],[.246,.138,.003],[.205,.160,.004],[.150,.170,.0055],[.095,.166,.007],[.050,.154,.007],[.020,.143,.003],[.001,.142,0]];return skin(P.map(([q,y,e])=>Array.from({length:n},(_,j)=>{const t=j*2*pi/n,f=Math.pow(Math.abs(Math.cos(t*8)),.6);return [(q-(y<.14&&y>.02?e*(1-f):0))*Math.cos(t),y-(y>=.138?e*(1-f)*1.5:0),(q-(y<.14&&y>.02?e*(1-f):0))*Math.sin(t)]})))}
  const seat=[[.001,0],[.17,0],[.215,.04],[.22,.08],[.19,.125],[.1,.14],[.001,.13]],fleece=stuff(0xeadfc9,{grain:'pile',rough:1})
  for(let row=0;row<9;row++){const z=-30.2+row*1.35;for(const i of [-1,1])for(let k=0;k<3;k++){const x=cx+i*(1.22+k*1.24),m=[M.maroon,creamCloth,M.indigo][(row*2+k+(i>0?1:0))%3],turn=3*r.luck(x,z)
   shape('zafumat',()=>board(.92,.88,.024,{c:.015,r:.010}),fleece,x,.011,z,.03*r.luck(x,z,1))
   shape('zafu',zafu,m,x+.02*r.luck(z,x),.034,z+.02,turn);shape('zafubutton',()=>spun([[.001,0],[.020,.001],[.023,.007],[.015,.013],[.001,.015]]),m,x+.02*r.luck(z,x),.170,z+.02)
   r.solid(x,z+.02,.46,.46)}}
  // The dado: pilasters with a foot and a cap, and between them a small lotus of maroon stone on a line with indigo diamonds.
  const flat=(p)=>new T.ExtrudeGeometry(edgeOf(p),{depth:.003,bevelEnabled:false}),lotusInlay=()=>[...[-2,-1,0,1,2].map(i=>{const l=[.13,.175,.215][2-Math.abs(i)],w=[.030,.036,.038][2-Math.abs(i)],q=Array.from({length:9},(_,j)=>{const t=j/8;return [w*Math.sin(pi*Math.pow(t,1.15)),.022+l*t]}),o=[...q,...q.slice(1,-1).reverse().map(([p,y])=>[-p,y])];return moved(flat(o),0,0,0,0,0,i*.44)}),flat([[-.052,-.002],[0,.014],[.052,-.002],[0,-.020]])]
  const dado=(x,z,a,L)=>r.place(x,z,a,()=>{const k=Math.max(1,Math.round(L/1.3)),w=L/k;for(let i=0;i<=k;i++){const u=-L/2+w*i+(i?i<k?0:-.05:.05);box(M.pink,u,.11,.024,.085,.755,.030);box(M.pink,u,0,.032,.125,.13,.062);box(M.pink,u,.13,.028,.105,.03,.050);box(M.pink,u,.795,.030,.108,.022,.052);box(M.pink,u,.822,.034,.128,.045,.064)}
   for(let i=0;i<k;i++){const u=-L/2+w*(i+.5);shape('dadolotus',lotusInlay,M.maroonS,u,.40,.0105);for(const s of [-1,1]){const l=w/2-.36;box(M.maroonS,u+s*(.12+l/2),.418,.0112,l,.005,.002);shape('dadodiamond',()=>flat([[-.030,0],[0,.042],[.030,0],[0,-.042]]),M.indigoS,u+s*(w/2-.17),.42,.0105)}}})
  dado(67.495,-24.85,pi/2,16.92);dado(76.985,-24.85,-pi/2,16.92);dado(69.065,-33.31,0,3.23);dado(74.33,-33.31,0,5.40)
  // Printed curtains on brass poles frame the west windows. The print runs down the inner edge and along the hem.
  const cloth=pic(r,'curtain',.44,2.1,(c,W,H)=>{const k=W/.44;c.fillStyle=LINEN;c.fillRect(0,0,W,H);const b=.15*k;c.save();c.translate(W,0);c.rotate(pi/2);bar(c,H,b*.05,b*.05,INK);bar(c,H,b*.86,b*.05,INK);for(let i=0;i<H/b;i++){bloom(c,b*(i+.5),b*.48,b*.62,i%2?RED:INK,LINEN);c.fillStyle=i%2?INK:RED;c.save();c.translate(b*(i+1),b*.48);petal(c,pi/2,b*.2,b*.09);petal(c,-pi/2,b*.2,b*.09);c.restore()}c.restore();c.save();c.translate(W,H);c.rotate(pi);deepBand(c,W,.22*k);c.restore()},.95,'weave')
  for(const z of [-29.91,-24.84,-19.11]){for(const i of [-1,1])drape(r,67.45,z+i*.90,pi/2,.44,.46,2.58,cloth,i<0);pole(r,67.45,z,pi/2,2.5,2.605)}
  // Silence sign and timer clock on the back wall.
  r.clock(72.24,2.45,-16.39,pi)
  r.sign(72.24,1.75,-16.39,pi,'मौन','Please keep silence',1.3)
  r.bench(69.2,-16.65,0,2.2,M.teak)
  for(let i=0;i<5;i++)soft(i%2?M.maroon:M.printM,68.4+i*.4,.445,-16.65,.34,.09,.34,0,0,.04)
  r.palm(67.85,-16.85,1.6);r.palm(74.6,-16.8,1.6)
  for(const x of [69.3,75.2])for(const z of [-28,-20.5])r.fan(x,z)
  for(const z of [-31.6,-26.1,-20.7]){r.tubeLight(67.45,2.95,z,pi/2);r.tubeLight(77.03,2.95,z,-pi/2)}

  // Ante room: shoe rack under the windows, mat store on the east wall.
  r.shelf(73.65,-37.72,0,3.4,.8,.34,2,M.teak,(h,w)=>{for(let i=0;i<9;i++){const x=-w/2+.2+i*(w-.4)/8;if((i*5+Math.round(h*7))%4){const m=[M.dark,M.maroon,M.indigo,M.jute,M.walnut][(i+Math.round(h*10))%5];for(const s of [-1,1])soft(m,x+s*.065,h,0,.1,.05,.26,0,0,.025)}}})
  r.shelf(76.82,-35.3,-pi/2,2.2,1.8,.42,3,M.teak,(h,w,i)=>{for(let k=0;k<7;k++){const x=-w/2+.15+k*(w-.3)/6,m=[M.wool,M.wine,M.indigo,M.maroon][(k+i)%4];if(i<2){rod(m,x,h+.09,-.18,.18,.36,pi/2)}else r.turn(k%2?M.maroon:M.cream,x,h,0,seat,.62)}})
  r.bench(74.9,-33.72,pi,1.6)
  r.sign(73.66,1.75,-37.93,0,'Footwear and mats','Please leave shoes here',1.1)
  r.dhurrie(72.6,-35.6,2.5,1.6)
  r.fan(74.6,-35.7)
  r.tubeLight(76.0,2.7,-37.96,0)
  // Two small WC rooms off the ante room.
  for(const z of [-36.86,-34.45]){
   r.wc(67.45,z+(z<-36?.35:-.35),pi/2)
   r.basin(69.0,z<-36?-37.96:-33.46,z<-36?0:pi)
   r.tiles(67.45,z,pi/2,2.1,1.5)
   r.bucket(67.75,z<-36?-37.6:-33.8)
  }
 })

 // ---- Naturotherapy Room: a nature cure hall in zones.
 room({id:'naturotherapy',name:'Naturotherapy Room',english:'Nature cure hall',b:'e',f:2,rect:[67.45,-33.3,86.82,-16.38],stand:[73.6,-19.9],look:[78.2,-30],
  about:'Nature cure uses earth, water, sun, air and rest: mud packs, baths, massage, yoga and fresh juice each have a corner.'},r=>{
  const {M,box,rod,soft,ball,turn,tube,disc,put,unit,taper,flare}=r
  const couch=(w,d,h)=>{for(const i of [-1,1])for(const j of [-1,1])r.post(M.teak,'square',i*(w/2-.07),j*(d/2-.06),h-.07,.065);for(const j of [-1,1])r.slab(M.teak,0,h-.16,j*(d/2-.05),w-.10,.09,.026);for(const i of [-1,1])r.slab(M.teak,i*(w/2-.05),h-.16,0,.026,.09,d-.12);r.top(M.teak,0,h-.07,0,w,.04,d);r.slab(M.teak,0,.14,0,w-.18,.045,.03);for(const i of [-1,1])r.slab(M.teak,i*(w/2-.07),.13,0,.03,.045,d-.14)}
  // A roll of printed cloth under the head or the knees, l long across the couch.
  const roll=(x,h,z,l,b=.075)=>{const g=once('roll'+l,()=>{const q=spun([[.001,0],[b*.7,.002],[b,.02],[b,l-.02],[b*.7,l-.002],[.001,l]]),p=q.attributes.position;for(let i=0;i<p.count;i++)q.attributes.uv.setY(i,p.getY(i)/l);return moved(q,0,0,-l/2,0,pi/2)});put(g,padCloth(r,.42,l,.07),x,h+b,z,1,1,1)}
  // A low stool with a white cushion, for the helper beside a couch.
  const puff=(x,z)=>r.place(x,z,.3*r.luck(x,z),()=>{for(const i of [-1,1])for(const j of [-1,1])r.post(M.teak,'square',i*.13,j*.13,.17,.04);r.top(M.teak,0,.17,0,.34,.03,.34);pad(r,0,.20,0,.35,.35,.09);r.solid(0,0,.35,.35)})
  const pots=(x,h,z,n,step)=>{for(let i=0;i<n;i++){const u=x+i*step,m=[M.pale,M.gold,M.maroon,M.jute,M.cream][i%5];rod(m,u,h,z,.11,.14);rod(M.brassy,u,h+.14,z,.085,.03)}}

  // Mud therapy: three slabs, heads to the west wall.
  for(const z of [-32.4,-29.9,-27.5]){
   r.table(68.6,z,0,1.95,.8,.6)
   soft(mud,68.65,.6,z,1.75,.07,.66,0,0,.03);soft(M.cotton,67.93,.66,z,.34,.09,.5,0,0,.04);soft(M.sage,69.25,.665,z,.5,.035,.7,0,0,.015)
   r.stool(69.95,z-.1,M.teak,.42);bowl(r,M.clayPot,69.95,.42,z-.1,.3);disc(mud,69.95,.515,z-.1,.24);rod(M.pale,69.98,.51,z-.1,.02,.24,0,-.7)
  }
  screen(r,68.75,-31.15,0,2.4);screen(r,68.75,-28.7,0,2.4)
  screen(r,69.3,-26.2,0,3.3)

  // Water therapy: stone hip baths and foot baths.
  const tub=[[.001,0],[.26,0],[.38,.34],[.42,.38],[.42,.42],[.37,.43],[.33,.36],[.24,.09],[.001,.08]]
  for(const z of [-25.3,-23.0]){
   turn(M.steel,68.25,0,z,tub);disc(M.water,68.25,.33,z,.64);r.solid(68.25,z,.82,.82)
   r.stool(68.2,z+.75,M.pale,.45);soft(M.sky,68.2,.45,z+.75,.3,.08,.26,0,0,.02)
  }
  screen(r,68.35,-24.15,0,1.6)
  for(const z of [-25.0,-23.8,-22.6]){
   turn(stone,71.3,0,z,[[.001,0],[.23,0],[.29,.18],[.3,.23],[.25,.23],[.22,.08],[.001,.06]]);disc(M.water,71.3,.15,z,.44);for(let i=0;i<26;i++){const t=i*2.4,q=.20*Math.sqrt((i+.5)/26);ball([marbleB,stone,M.wool][i%3],71.3+q*Math.sin(t),.13+.012*(i%3),z+q*Math.cos(t),.075,.05,.062)}r.solid(71.3,z,.56,.56)
   cane(r,70.65,z,pi/2)
  }
  screen(r,69.3,-21.3,0,3.3)

  // Herb and juice counter in the south west.
  box(M.walnut,69.9,0,-17.95,3.0,.94,.55);r.top(marbleB,69.9,.94,-17.95,3.16,.05,.66);for(let i=0;i<5;i++){box(M.teak,68.7+i*.6,.12,-18.235,.56,.74,.02);box(M.cane,68.7+i*.6,.19,-18.246,.42,.60,.006)};r.solid(69.9,-17.95,3.16,.66)
  for(const [x,m] of [[68.7,M.gold],[69.15,M.saffron],[69.6,M.rose]]){rod(m,x,.99,-17.95,.15,.22);rod(M.water,x,1.21,-17.95,.15,.03);rod(M.steel,x,1.24,-17.95,.17,.025)}
  bowl(r,M.clayPot,70.35,.99,-17.95,.42);for(let i=0;i<9;i++){const t=i*2.4;ball([M.yellow,M.green,M.red,M.saffron][i%4],70.35+Math.sin(t)*.1,1.05+(i%3)*.035,-17.95+Math.cos(t)*.09,.09)}
  for(let i=0;i<5;i++)flare(M.steel,70.8+i*.11,.99,-18.05,.065,.1)
  box(M.steel,71.15,.99,-17.85,.22,.1,.2);rod(M.chrome,71.15,1.09,-17.85,.14,.2);rod(M.black,71.15,1.29,-17.85,.15,.05)
  for(const x of [68.8,69.9,71.0]){flare(M.iron,x,0,-18.75,.3,.03);rod(M.chrome,x,0,-18.75,.045,.62);rod(M.teak,x,.62,-18.75,.34,.06);r.solid(x,-18.75,.32,.32)}
  r.shelf(69.9,-16.56,pi,3.2,2.1,.3,5,M.teak,(h,w,i)=>{if(i>1)pots(-w/2+.1,h,0,17,(w-.2)/16);else for(let k=0;k<7;k++)soft(k%2?M.jute:M.sage,-w/2+.25+k*(w-.5)/6,h,0,.3,.22,.2,0,0,.07)})
  r.sign(69.9,2.35,-16.38,pi,'Herbs and fresh juice','',1.7)

  // Green plants painted on the plaster of the north wall, between the two doors.
  const leafy=(c,l,w,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(w*.80,-l*.25,w*.70,-l*.80,0,-l);c.bezierCurveTo(-w*.70,-l*.80,-w*.80,-l*.25,0,0);c.fill();c.lineCap='round';c.strokeStyle='rgba(238,232,208,.75)';c.lineWidth=Math.max(1,l*.012);c.beginPath();c.moveTo(0,0);c.lineTo(0,-l*.96);c.stroke();if(w>14){c.lineWidth=1;c.strokeStyle='rgba(238,232,208,.42)';for(let i=1;i<14;i++){const y=-l*i/15,q=w*.52*Math.sin(pi*Math.min(1,.12+i/16));c.beginPath();for(const s of [-1,1]){c.moveTo(0,y);c.quadraticCurveTo(s*q*.6,y-l*.02,s*q*.95,y-l*.075)}c.stroke()}}}
  const greens=['rgba(104,128,84,.80)','rgba(128,148,104,.74)','rgba(86,110,74,.80)','rgba(150,164,122,.66)'],at=(c,x,y,a,fn)=>{c.save();c.translate(x,y);c.rotate(a);fn();c.restore()}
  // A banana plant, a branch with narrow leaves on both sides, and a fern.
  const banana=(c,x,y,h)=>{[[-1.42,.66],[1.40,.70],[-1.08,.86],[1.02,.84],[-.70,.98],[.66,1.0],[-.32,1.04],[.28,.94],[0,1.06]].forEach(([a,l],i)=>at(c,x,y,a*.95,()=>{c.fillStyle='rgba(98,112,72,.8)';c.fillRect(-h*.008,-h*l*.3,h*.016,h*l*.3);c.translate(0,-h*l*.24);c.rotate(a*.22);leafy(c,h*l*.80,h*.215,greens[i%4])}))}
  const branch=(c,x,y,h,a,n=8,wide=.05,long=.25)=>at(c,x,y,a,()=>{c.strokeStyle='rgba(98,112,72,.8)';c.lineWidth=h*.010;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(h*.05,-h*.5,0,-h);c.stroke();for(let i=0;i<n;i++)for(const s of [-1,1])at(c,h*.05*Math.sin(pi*i/n),-h*(.22+.74*i/n),s*(1.15-.50*i/n),()=>leafy(c,h*long*(1.05-.40*i/n),h*wide*1.25,greens[(i+(s>0?1:0))%4]));at(c,0,-h,0,()=>leafy(c,h*long*.7,h*wide*1.4,greens[1]))})
  const scenes=[(c,W,H)=>{branch(c,W*.17,H,H*.90,-.12,11,.05,.24);branch(c,W*.93,H,H*.78,.05,10,.05,.24);banana(c,W*.56,H*1.02,H*.92);banana(c,W*.12,H*1.02,H*.40)},(c,W,H)=>{branch(c,W*.20,H,H*.94,.10,11,.05,.25);branch(c,W*.44,H,H*.72,.30,10,.05,.25);branch(c,W*.72,H,H*.90,-.12,11,.05,.25);banana(c,W*.86,H*1.02,H*.38);banana(c,W*.10,H*1.02,H*.34)},(c,W,H)=>{branch(c,W*.22,H,H*.88,-.22,11,.05,.25);branch(c,W*.45,H,H*.92,.08,11,.05,.25);banana(c,W*.83,H*1.02,H*.74);banana(c,W*.13,H*1.02,H*.36)}]
  scenes.forEach((draw,i)=>{const m=pic(r,'plants'+i,2.5,1.5,draw,.96);if(m!==M.white){m.transparent=true;m.depthWrite=false;m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-6}r.wall(m,73.85+i*2.5,.925,-33.292,2.5,1.5)})
  // Broad plants in square pots of pink stone below them.
  for(const [x,h] of [[73.9,1.35],[75.15,1.30],[77.75,1.05],[78.9,1.35],[80.2,1.2]])boxPot(r,x,-32.98,h,true)

  // Acupressure path of pebbles with a hand rail on each side.
  const px=76.4,z0=-31.4,z1=-27.0
  box(marbleB,px,0,(z0+z1)/2,1.06,.03,z1-z0+.06);box(mud,px,.028,(z0+z1)/2,.90,.005,z1-z0-.10)
  const pebble=[stuff(0x77746e,{rough:.45}),stuff(0xa39c90,{rough:.45}),stuff(0x55534f,{rough:.4}),stuff(0x8d8272,{rough:.45})]
  for(let j=0;j<33;j++)for(let i=0;i<7;i++){const k=j*7+i*3,q=r.luck(i,j);put(unit.ball,pebble[(k+j)%4],px-.39+i*.130+(j%2)*.03+.02*q,.012,z0+.12+j*.129+.03*q,.135+.03*q,.062+.018*r.luck(j,i),.115-.025*q,6*q)}
  // Hand rails of brass on both sides.
  for(const s of [-1,1]){const x=px+s*.62;for(let i=0;i<4;i++){const z=z0+.08+i*(z1-z0-.16)/3;rod(M.brassy,x,0,z,.042,.92);rod(M.brassy,x,0,z,.10,.012);ball(M.brassy,x,.90,z,.06)}rod(M.brassy,x,.93,z0,.05,z1-z0,pi/2);for(const z of [z0,z1])ball(M.brassy,x,.905,z,.055);r.solid(x,(z0+z1)/2,.08,z1-z0)}
  lay(r,'step',px,z1+.42,1.5,.60,(c,W,H)=>{const k=W/1.5;c.fillStyle='#6a1e30';c.fillRect(0,0,W,H);edged(c,W,H,.13*k,(c,L,b)=>{bar(c,L,b*.10,b*.07,PALE);bar(c,L,b*.84,b*.07,PALE);const n=Math.round(L/(b*.8)),q=L/n;for(let i=0;i<n;i++)stepped(c,q*(i+.5),b*.5,b*.48,i%2?INK:PALE,PALE)})})
  // Relaxation loungers for breathing and rest.
  for(const z of [-30.9,-29.2,-27.5]){
   r.place(73.0,z,pi/2,()=>{for(const i of [-1,1]){r.post(M.teak,'square',i*.29,.78,.30,.06);r.post(M.teak,'square',i*.29,-.36,.30,.06);r.slab(M.teak,i*.32,.27,.26,.05,.07,1.24);r.tilt(i*.32,.315,-.34,0,.52,0,()=>r.slab(M.teak,0,0,-.38,.05,.05,.80));r.slab(M.teak,i*.27,.10,-.60,.04,.40,.05,0,.18)}for(const z of [.86,-.34])r.slab(M.teak,0,.27,z,.62,.07,.04);r.slab(M.teak,0,.14,.20,.05,.04,1.1);for(const i of [-1,1])for(let k=0;k<1;k++)r.slab(M.teak,0,.14,i>0?.78:-.36,.56,.04,.04)
    pad(r,0,.335,.28,.66,1.18,.115);r.tilt(0,.345,-.30,0,.52,0,()=>pad(r,0,0,-.41,.66,.80,.105));r.solid(0,.05,.72,1.7)})}
  // The naturopath's consulting table, with a weighing scale.
  r.table(79.6,-29.3,0,1.3,.75)
  for(const [x,z,a] of [[79.3,-30.0,0],[79.95,-30.0,0],[79.25,-28.6,pi],[79.95,-28.6,pi]])r.chair(x,z,a)
  book(r,79.4,.75,-29.35,.1);book(r,79.41,.785,-29.35,-.12,.16,.22,.03,M.maroon)
  box(M.white,81.0,0,-29.3,.34,.06,.42);rod(M.chrome,81.0,.06,-29.46,.035,1.05);box(M.white,81.0,1.1,-29.46,.22,.13,.07);r.solid(81.0,-29.3,.34,.42)

  // Rest and foot rollers in the middle of the hall.
  lay(r,'rings',76.4,-23.3,4.0,3.1,(c,W,H)=>{const k=W/4;c.fillStyle='#cdb99a';c.fillRect(0,0,W,H);for(let i=0;i<H;i+=4){c.fillStyle=`rgba(112,78,40,${.05+.06*((i*7)%5)/5})`;c.fillRect(0,i,W,1.5)}for(let i=0;i<W;i+=5){c.fillStyle=`rgba(112,78,40,${.04+.04*((i*3)%7)/7})`;c.fillRect(i,0,1.5,H)}c.strokeStyle=RED;for(const q of [.34,.56,.78,1.02]){c.lineWidth=(q>.9?.045:.032)*k;c.beginPath();c.arc(W/2,H/2,q*k,0,7);c.stroke()}
   edged(c,W,H,.25*k,(c,L,b)=>{bar(c,L,0,b,LINEN);bar(c,L,0,b*.17,RED);bar(c,L,b*.83,b*.17,RED);const n=Math.round(L/(b*.72)),q=L/n;for(let i=0;i<n;i++)for(const [d,col,s] of [[0,INK,.21],[.5,RED,.11]]){const x=q*(i+.5+d);c.fillStyle=col;c.beginPath();c.moveTo(x-b*s*1.2,b*.5);c.lineTo(x,b*(.5-s));c.lineTo(x+b*s*1.2,b*.5);c.lineTo(x,b*(.5+s));c.fill()}})})
  for(const s of [-1,1]){const x=76.4+s*1.42;r.bench(x,-23.3,-s*pi/2,2.1,M.teak);pad(r,x,.440,-23.3,.43,2.08,.095)
   // Trays of wooden balls for the feet.
   for(const z of s<0?[-22.72]:[-23.75,-23.0]){const u=x-s*.62;box(M.walnut,u,.0,z,.36,.03,.42);for(const e of [-1,1]){box(M.walnut,u+e*.175,.03,z,.02,.03,.42);box(M.walnut,u,.03,z+e*.20,.33,.03,.02)}for(let i=0;i<4;i++)for(let j=0;j<4;j++)ball(M.teak,u-.12+i*.08,.032,z-.135+j*.09,.078);r.solid(u,z,.36,.42)}}
  r.table(76.4,-23.3,0,.95,.95,.44)

  // Reception desk facing the doors, with waiting benches behind the visitor.
  r.desk(75.6,-18.75,0,1.8,.7)
  r.officeChair(75.55,-19.45,0)
  r.monitor(75.2,.74,-18.65,pi)
  r.books(75.85,.738,-18.7,.4,.28,5);box(M.paper,76.0,.738,-18.95,.22,.004,.3,-.2)
  r.floor(r.picture(.5,.14,(c,W,H)=>{c.fillStyle='#7a2320';c.fillRect(0,0,W,H);words(c,'Reception',W/2,H/2,H*.55,'#fbf3df')}),75.55,.76,-18.5,.5,.14)
  r.bench(75.5,-16.66,pi,2.4)
  for(const x of [74.7,75.5,76.3])soft(M.wine,x,.445,-16.66,.66,.08,.38,0,0,.03)
  r.mural(75.5,1.2,-16.38,pi,'mural_pond',1.7,1.13,.3,7)
  boxPot(r,73.9,-16.75,1.4);boxPot(r,77.1,-16.75,1.4)

  // Massage tables, heads to the east wall.
  for(const z of [-32.3,-29.9,-27.5]){
   r.place(85.55,z,0,()=>{couch(1.9,.72,.64);pad(r,0,.61,0,1.88,.70,.10);r.solid(0,0,1.9,.72)});roll(86.22,.70,z,.60)
   puff(84.15,z-.10)
  }
  screen(r,85.6,-31.1,0,2.3);screen(r,85.57,-28.7,0,2.3);screen(r,84.9,-26.3,0,3.7)

  // Hydrotherapy tub with a step.
  r.place(85.9,-24.2,0,()=>{for(const i of [-1,1]){box(M.ceramic,i*.45,0,0,.1,.62,2.0);box(M.ceramic,0,0,i*.95,.8,.62,.1)}box(M.ceramic,0,0,0,.8,.14,1.8);box(M.water,0,.14,0,.79,.36,1.79);for(let i=0;i<8;i++)ball(M.cotton,Math.sin(i*2.4)*.25,.485,Math.cos(i*1.7)*.6,.08,.035,.08);rod(M.chrome,0,.62,-.95,.04,.18);tube(M.chrome,[[0,.8,-.95],[0,.83,-.86],[0,.76,-.8]],.02);box(M.pale,-.7,0,.2,.34,.2,.8);r.solid(0,0,1.0,2.0);r.solid(-.7,.2,.34,.8)})
  r.towel(86.82,1.55,-22.8,-pi/2)
  // Steam cabinets with a head opening.
  for(const [x,z] of [[84.3,-25.4],[85.9,-22.0]]){
   box(M.pale,x,0,z,.85,1.15,.85);for(const i of [-1,1])box(M.teak,x+i*.3,.08,z,.1,1.0,.87);box(M.teak,x,1.15,z,.91,.06,.91)
   rod(M.black,x,1.21,z,.28,.008);tube(M.cotton,[[x-.17,1.225,z],[x,1.23,z+.17],[x+.17,1.225,z],[x,1.23,z-.17],[x-.17,1.225,z]],.035)
   box(M.walnut,x-.44,.1,z,.02,.95,.6);ball(M.brassy,x-.465,.62,z+.2,.05);r.solid(x,z,.91,.91)
   r.stool(x-.85,z,M.teak,.45)
  }
  r.sign(86.82,1.95,-22.415,-pi/2,'Steam and tub bath','',1.1)

  // Rest in the sun: a couch behind a broad screen of woven cane.
  r.place(80.9,-22.7,0,()=>{couch(1.95,.80,.42);pad(r,0,.39,0,1.93,.78,.12);roll(-.72,.50,0,.66);r.solid(0,0,1.95,.80)
   for(const i of [-1,1]){box(M.teak,i*1.12,.0,-.72,.085,2.05,.085);box(M.teak,i*1.12,0,-.72,.10,.06,.46)}box(M.teak,0,1.98,-.72,2.30,.085,.075);box(M.teak,0,.50,-.72,2.16,.075,.06);box(M.cane,0,.57,-.72,2.16,1.41,.018)
   for(let i=0;i<16;i++)box(M.teak,-1.0+i*.1335,.12,-.72,.118,.38,.022);box(M.teak,0,.07,-.72,2.16,.05,.05);r.solid(0,-.72,2.32,.12)})
  boxPot(r,79.25,-23.55,1.55);boxPot(r,86.45,-26.75,1.5)

  // Yoga mats facing a teacher, wall bars on the south wall.
  const mats=[M.maroon,M.cream,M.indigo,M.maroon,M.cream]
  for(let i=0;i<5;i++){const x=80.4+i*1.3;box(mats[i],x,.006,-18.5,.68,.014,1.75);soft(M.cotton,x,.022,-19.15,.36,.07,.22,0,0,.03)}
  box(M.wool,83.0,.006,-20.6,1.5,.016,.8);box(M.jute,83.0,.02,-20.6,.7,.02,.55)
  for(const x of [80.2,81.7,83.2,84.7]){for(const s of [-1,1])box(M.teak,x+s*.45,0,-16.46,.08,2.45,.14);for(let k=0;k<12;k++)rod(M.pale,x-.45,.22+k*.19,-16.49,.04,.9,0,-pi/2);r.solid(x,-16.47,1.0,.18)}
  for(let i=0;i<3;i++){const x=86.45,z=-18.6+i*.28;rod(mats[i],x,0,z,.17,.68);r.solid(x,z,.18,.18)}
  screen(r,85.0,-21.45,0,3.4)
  r.sign(86.82,1.95,-18.2,-pi/2,'योग','Yoga practice',1.1)

  boxPot(r,67.85,-18.8,1.7);boxPot(r,69.9,-32.95,1.6);boxPot(r,82.85,-32.95,1.5);boxPot(r,86.4,-16.85,1.6)
  // A line of inlaid marble leads from the north door through the hall.
  for(const s of [-1,1])box(M.maroonS,72.02+s*.105,.0022,-24.85,.022,.004,15.6);box(M.inlayF,72.02,.0022,-24.85,.16,.004,15.6)
  for(const x of [72.5,79.6]){for(const z of [-32.0,-28.2,-20.9])r.fan(x,z)}
  r.fan(84.0,-28.6);r.fan(72.8,-23.4);r.fan(84.0,-19.0)
  for(const z of [-26.3,-21.0]){r.tubeLight(67.45,2.8,z,pi/2);r.tubeLight(86.82,2.8,z,-pi/2)}
  r.clock(79.6,2.3,-16.38,pi);r.tubeLight(72.35,2.7,-33.3,0);r.tubeLight(80.75,2.7,-33.3,0)
  for(const [x,a,all] of [[67.45,pi/2,[-29.57,-24.17,-18.77]],[86.82,-pi/2,[-27.83,-24.24,-20.59]]])for(const z of all){for(const i of [-1,1])drape(r,x,z+i*.90,a,.36,.74,2.58);pole(r,x,z,a,2.3,2.605)}
 })

 // ---- Doctors Room: a home for the resident doctor.
 room({id:'doctors',name:'Doctors Room',english:'Home of the resident doctor',b:'e',f:2,rect:[67.41,1.0,72.18,10.36],stand:[71.15,2.1],look:[68.9,5.9],
  about:'The resident doctor lives here, with a study desk, a small kitchen shelf and a bath and WC at the south end.'},r=>{
  const {M,box,rod,soft,ball,turn,tube,disc,flare}=r
  lay(r,'rosettes',69.55,3.15,2.1,2.6,(c,W,H)=>{const k=W/2.1;c.fillStyle='#dcc7a3';c.fillRect(0,0,W,H);bar(c,W,0,H*.02,RED);edged(c,W,H,.24*k,(c,L,b)=>{bar(c,L,0,b*.24,RED);bar(c,L,b*.34,b*.05,INK);bar(c,L,b*.82,b*.05,RED);bar(c,L,b*.93,b*.05,INK);const n=Math.round(L/(b*.62)),q=L/n;for(let i=0;i<n;i++)stepped(c,q*(i+.5),b*.61,b*.34,i%2?RED:INK,i%2?INK:RED)});const n=9,m=12,p=(W-.62*k)/n,q=(H-.62*k)/m;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const x=.31*k+p*i,y=.31*k+q*j;(i+j)%2?stepped(c,x,y,.085*k,INK,RED):(bloom(c,x,y,.155*k,(i-j)%4?INK:RED,'#dcc7a3',8),stepped(c,x,y,.075*k,RED,INK))}})
  // Sitting corner in the north west.
  sofa(r,67.84,3.15,pi/2)
  r.table(69.1,3.15,pi/2,1.1,.52,.42)
  r.turn(M.ceramic,69.12,.42,3.42,[[.001,0],[.035,0],[.055,.02],[.060,.045],[.050,.072],[.034,.082],[.040,.088],[.030,.098],[.010,.104],[.013,.114],[.001,.120]]);book(r,69.08,.42,2.98,.25,.19,.25,.045)
  // Bed with its head on the west wall.
  carvedBed(r,68.43,5.7,pi/2,1.2,2.0,{open:true,shawl:true})
  r.table(67.66,4.76,0,.44,.44,.52);lamp(r,67.65,.52,4.76,true);glowOn(r,67.41,.9,4.76,pi/2)
  r.table(67.66,6.64,0,.44,.44,.52);jug(r,67.6,.52,6.6)
  lay(r,'runner',69.95,5.6,.80,1.65,(c,W,H)=>{const k=W/.8;c.fillStyle='#651d30';c.fillRect(0,0,W,H);edged(c,W,H,.12*k,(c,L,b)=>{bar(c,L,b*.08,b*.06,PALE);bar(c,L,b*.88,b*.06,PALE);const n=Math.round(L/(b*.8)),q=L/n;for(let i=0;i<n;i++)stepped(c,q*(i+.5),b*.5,b*.5,i%2?INK:PALE,PALE)});for(let j=0;j<9;j++){const y=H*(.14+.09*j);for(const u of j%2?[-.13,.13]:[-.25,0,.25])stepped(c,W*(.5+u),y,.13*k,(j+Math.round(u*8))%2?INK:PALE,PALE)}},true)
  // Study desk on the east wall.
  r.desk(71.85,4.9,pi/2,1.35,.65)
  r.place(71.19,4.9,pi/2+.08,()=>{r.wooden(M.teak,null,0);pad(r,0,.418,.01,.43,.42,.07);r.solid(0,0,.4,.4)})
  lamp(r,71.95,.756,4.42,true)
  book(r,71.80,.756,5.22,.12,.19,.26,.04,M.maroon);book(r,71.79,.796,5.21,-.05,.18,.25,.036)
  // Bookshelf of medical books.
  r.shelf(72.0,6.55,-pi/2,1.3,2.0,.32,5,M.walnut,(h,w,i)=>{r.books(-w/2,h,0,w*(i%2?.8:.97),i===4?.22:.27,i+11)})
  // Coat hooks with a white coat and a stethoscope.
  box(M.walnut,72.16,1.75,2.5,.04,.09,.8);for(const z of [2.2,2.5,2.8])ball(M.brassy,72.12,1.75,z,.05)
  soft(M.white,72.09,.8,2.3,.09,.92,.4,0,0,.04);for(const s of [-1,1])soft(M.white,72.07,.95,2.3+s*.22,.08,.72,.1,0,0,.035);box(M.grey,72.043,.85,2.3,.004,.8,.012);box(M.grey,72.042,1.12,2.19,.004,.12,.1)
  tube(M.black,[[72.07,1.77,2.76],[72.06,1.45,2.7],[72.07,1.16,2.8],[72.06,1.45,2.9],[72.07,1.77,2.84]],.009);ball(M.chrome,72.06,1.1,2.8,.055,.055,.03)
  // Kitchen shelf with a kettle on the south partition.
  r.place(68.2,7.97,pi,()=>{box(M.walnut,0,0,0,1.5,.84,.38);r.top(marbleB,0,.84,0,1.58,.035,.44);for(let i=0;i<3;i++){box(M.teak,-.5+i*.5,.08,.195,.46,.7,.015);ball(M.brassy,-.5+i*.5+.16,.45,.215,.03)}r.solid(0,0,1.58,.44)
   turn(M.steel,-.45,.875,0,[[.001,0],[.085,0],[.088,.015],[.078,.15],[.070,.18],[.050,.192],[.012,.196],[.014,.21],[.001,.214]]);tube(M.black,[[-.375,1.05,0],[-.32,1.045,0],[-.315,.98,0],[-.37,.92,0]],.010)
   const jar=(u,h,s=1)=>{turn(M.ceramic,u,h,-.02,[[.001,0],[.060,0],[.066,.012],[.066,.105],[.058,.115],[.001,.115]],s);turn(M.pale,u,h+.114*s,-.02,[[.001,0],[.064,0],[.064,.016],[.012,.020],[.014,.032],[.001,.036]],s)};jar(.24,.875,1.05);jar(.42,.875,1.2)
   box(M.teak,0,1.46,-.09,1.5,.035,.22);for(const u of [-.45,0,.42])jar(u,1.495,1.15)})
  // Wardrobe in its niche beside the washing lobby.
  r.cupboard(71.435,8.48,pi,1.46,2.3,.55,M.teak,3)
  r.urn(67.75,1.4,1.2)
  r.palm(71.85,7.6,1.25,1,pinkB)
  r.fan(70.6,4.4)
  r.tubeLight(67.41,2.7,4.0,pi/2);r.tubeLight(67.41,2.7,6.75,pi/2)
  r.tubeLight(72.18,2.7,3.0,-pi/2)

  // Basin in the washing lobby.
  r.basin(70.15,10.33,pi,M.walnut)
  mirror(r,69.0,1.15,9.44,pi/2,.5,.65)
  r.towel(70.59,1.45,9.95,-pi/2)
  turn(M.wine,70.36,.84,10.16,[[.001,0],[.032,0],[.032,.11],[.012,.13],[.012,.16],[.001,.16]])
  // Bath: shower, bucket, geyser and tiles.
  r.tiles(67.41,9.32,pi/2,2.08,2.0,'#d8e6ea')
  r.tiles(68.16,8.27,0,1.49,1.5,'#d8e6ea')
  r.tiles(68.16,10.36,pi,1.49,.9,'#d8e6ea')
  r.shower(67.41,9.55,pi/2)
  box(M.white,67.54,2.15,8.65,.24,.42,.4);box(M.red,67.665,2.25,8.65,.008,.03,.03)
  r.stool(68.6,10.05,M.pale,.3);box(M.white,68.6,.3,10.05,.15,.05,.11)
  // WC.
  r.tiles(71.43,10.36,pi,1.5,.9)
  r.tiles(72.18,9.61,-pi/2,1.5,1.5)
  r.wc(71.55,10.36,pi)
  r.bucket(70.95,10.05)
  box(M.paper,72.155,.9,9.7,.05,.13,.13)
  r.sign(68.93,2.25,8.64,pi/2,'Bath','',.5)
 })
}
