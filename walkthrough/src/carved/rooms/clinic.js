// The clinic: waiting hall, consulting room, treatment room, medical shop and the open court.
{
 // A printed card or poster: coloured ground, a heading and a few lines, with an optional drawing below.
 const card=(bg,ink,title,lines=[],art)=>(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
  c.font=`600 ${Math.min(H*.13,W*.13)}px Georgia`;c.fillText(title,W/2,H*.13,W*.9);c.font=`${Math.min(H*.075,W*.08)}px Arial`;lines.forEach((t,i)=>c.fillText(t,W/2,H*(art?.76:.34)+i*H*(art?.09:.13),W*.9));art?.(c,W,H)}
 // A seated yoga posture drawn as plain lines, with no face.
 const yoga=(c,W,H)=>{c.strokeStyle='#8a3b22';c.fillStyle='#8a3b22';c.lineWidth=W*.035;c.lineCap='round';c.beginPath();c.arc(W/2,H*.29,W*.07,0,pi*2);c.fill()
  const line=p=>{c.beginPath();p.forEach(([u,v],i)=>i?c.lineTo(W*u,H*v):c.moveTo(W*u,H*v));c.stroke()}
  line([[.5,.37],[.5,.56]]);line([[.5,.41],[.34,.5],[.27,.6]]);line([[.5,.41],[.66,.5],[.73,.6]]);line([[.5,.56],[.22,.64],[.62,.66]]);line([[.5,.56],[.78,.64],[.38,.66]])}
 // A circle of wire or tyre. It stands in the x-h plane, or in the h-z plane when side is true.
 const ring=(r,m,x,h,z,rad,t,side)=>r.tube(m,Array.from({length:17},(_,i)=>{const q=i*pi/8,u=rad*Math.cos(q),v=rad*Math.sin(q);return side?[x,h+v,z+u]:[x+u,h+v,z]}),t)
 // A picture that several rooms show is drawn once, under its key.
 const drawn=new Map(),shared=(r,key,put)=>{const make=r.picture;r.picture=(...p)=>{if(!drawn.has(key)){const m=make(...p);if(m===r.M.white)return m;drawn.set(key,m)}return drawn.get(key)};put();r.picture=make}
 // ---- Pieces after the concept pictures of the clinic.
 const marbleC2=stuff(0xf0dfc2,{rough:.5})
 // A drawing with twice the usual number of dots, for things seen from near.
 const fine=(r,put)=>{const make=r.picture;r.picture=(w,h,...o)=>make(w*2,h*2,...o);put();r.picture=make}
 // One medicinal plant, painted from its foot at x,y up to the height h.
 const herb=(c,x,y,h,kind)=>{
  const at=t=>[x+h*.035*Math.sin(t*2.4+kind*1.7),y-h*t],tone=['#4a6a31','#5c7b3e','#3f5f2d','#6a8745']
  const leaf=(px,py,a,l,w,k=0)=>{const dx=Math.sin(a),dy=-Math.cos(a),q=s=>{c.beginPath();c.moveTo(px,py);c.bezierCurveTo(px+dx*l*.25-dy*w*s,py+dy*l*.25+dx*w*s,px+dx*l*.7-dy*w*s*.8,py+dy*l*.7+dx*w*s*.8,px+dx*l,py+dy*l);c.closePath();c.fill()}
   c.fillStyle=tone[k%4];q(1);c.fillStyle=tone[(k+1)%4];q(-1);c.strokeStyle='#d5d6a4';c.lineWidth=Math.max(.7,l*.022);c.beginPath();c.moveTo(px,py);c.lineTo(px+dx*l*.88,py+dy*l*.88);c.stroke()}
  const stalk=(a,b,w)=>{c.strokeStyle='#5a6b34';c.lineWidth=w;c.lineCap='round';c.beginPath();for(let i=0;i<=12;i++){const [u,v]=at(a+(b-a)*i/12);i?c.lineTo(u,v):c.moveTo(u,v)}c.stroke()}
  const buds=(px,py,a,l,n,col)=>{const dx=Math.sin(a),dy=-Math.cos(a);c.strokeStyle='#5a6b34';c.lineWidth=h*.007;c.beginPath();c.moveTo(px,py);c.lineTo(px+dx*l,py+dy*l);c.stroke();for(let i=0;i<n;i++){const t=(i+1)/n,e=(i%2?1:-1)*h*.016*(1.3-t);c.fillStyle=col[i%col.length];c.beginPath();c.arc(px+dx*l*t-dy*e,py+dy*l*t+dx*e,h*.013*(1.25-.5*t),0,7);c.fill()}}
  if(kind===4){for(let i=0;i<11;i++){const u=i%2?1:-1,a=u*(.10+.09*i);leaf(x+u*h*.012*i*.4,y,a,h*(.70-.035*i),h*.05,i)}buds(x,y-h*.25,.03,h*.74,16,['#b5623c','#c8814f'])}
  else{stalk(0,kind===1||kind===3?.72:.95,h*.013)
   const n=[4,4,8,6][kind],l0=[.33,.24,.20,.20][kind],w=[.42,.26,.34,.24][kind]
   for(let i=0;i<n;i++){const t=.12+(kind===1||kind===3?.50:.74)*i/(n-1),[u,v]=at(t),l=h*l0*(1-.55*t);for(const e of [-1,1])leaf(u,v+(e>0?h*.02:0),e*(1.25-.55*t),l,l*w,i+(e>0?1:0))}
   if(kind===0||kind===2){const [u,v]=at(.93);leaf(u,v,.04,h*l0*.55,h*l0*.55*w,1)}
   else{const col=kind===1?['#8d6a8b','#a98aa5','#7a5574']:['#a5563f','#8d6a8b','#c08a6a'];for(let i=0;i<4;i++){const [u,v]=at(.50+.07*i);for(const e of [-1,1])buds(u,v,e*(.75-.10*i),h*(.20-.02*i),9,col)}const [u,v]=at(.70);buds(u,v,.05,h*.28,13,col)}}}
 // A printed band of small flowers and diamonds between two lines, along the edge of a cloth or a print. b is its breadth, d how far it lies in from the edge.
 const band=(c,W,H,d,b,line=.10)=>{const M_='#7a2430',I='#27407e';c.strokeStyle=M_;c.lineWidth=b*line;for(const e of [d,d+b])c.strokeRect(e,e,W-2*e,H-2*e)
  const bloom=(x,y,k)=>{if(k%2){c.fillStyle=I;c.beginPath();c.moveTo(x,y-b*.24);c.lineTo(x+b*.2,y);c.lineTo(x,y+b*.24);c.lineTo(x-b*.2,y);c.fill()}else{c.fillStyle=M_;for(let i=0;i<4;i++){const t=i*pi/2+pi/4;c.beginPath();c.ellipse(x+Math.cos(t)*b*.17,y+Math.sin(t)*b*.17,b*.17,b*.10,t,0,7);c.fill()}c.fillStyle='#d2a24c';c.beginPath();c.arc(x,y,b*.055,0,7);c.fill()}}
  const m=d+b/2,run=(L,put)=>{const n=2*Math.max(1,Math.round((L-2*m)/b/1.5));for(let i=0;i<n;i++)put(m+(L-2*m)*i/n,i)};run(W,(u,k)=>{bloom(u,m,k);bloom(W-u,H-m,k)});run(H,(u,k)=>{bloom(W-m,u,k);bloom(m,H-u,k)})}
 // Paper of an herbal, with plants in a row. edge: with a printed band round it.
 const herbal=(kinds,edge)=>(c,W,H)=>{c.fillStyle='#e8ddc3';c.fillRect(0,0,W,H);for(let i=0;i<260;i++){c.fillStyle=`rgba(${i%2?'120,95,55':'255,250,235'},.05)`;c.beginPath();c.arc((i*97.3)%W,(i*53.9)%H,H*(.01+.03*((i*7)%5)/5),0,7);c.fill()}
  if(edge)band(c,W,H,H*.035,H*.095);const m=edge?W*.13:W*.05;kinds.forEach((k,i)=>herb(c,m+(W-2*m)*(i+.5)/kinds.length,H*(edge?.80:.90),H*(edge?.60:.76)*(1-.10*((i*2+k)%3)),k))}
 const print=(r,x,h,z,a,w,t,kinds,edge)=>shared(r,'herbal'+kinds+edge,()=>fine(r,()=>r.frame(x,h,z,a,w,t,herbal(kinds,edge),r.M.teak)))
 // Flat inlay in the x-h plane: a petal with its foot at the origin, a diamond and a small flower.
 const petal=(l,w)=>{const p=[];for(let i=0;i<=8;i++){const t=i/8;p.push([w/2*Math.pow(Math.sin(pi*Math.pow(t,.8)),.85),l*t])}return new T.ShapeGeometry(edgeOf([...p,...p.slice(1,-1).reverse().map(([a,b])=>[-a,b])]))}
 const diamond=()=>new T.ShapeGeometry(edgeOf([[0,-.5],[.38,0],[0,.5],[-.38,0]]))
 const ringFlat=(a,b)=>new T.RingGeometry(a,b,FINE?72:36)
 // The lotus of the clinic, s wide: petals of maroon, a heart and lower leaves of indigo.
 const lotus=(r,s)=>{const {M,shape}=r,k=s.toFixed(2);[[0,.50,.21,0],[.44,.47,.18,.03],[-.44,.47,.18,-.03],[.86,.45,.15,.05],[-.86,.45,.15,-.05],[1.24,.45,.11,.07],[-1.24,.45,.11,-.07]].forEach(([t,l,w,x],i)=>shape('lotus'+k+l+w,()=>petal(l*s,w*s),M.maroonS,x*s,0,.0008*(7-i),0,0,-t))
  for(const [t,l,w] of [[0,.24,.10],[.62,.20,.07],[-.62,.20,.07]])shape('lotus'+k+l+w,()=>petal(l*s,w*s),M.indigoS,0,-.03*s,.007,0,0,-t);for(const t of [2.2,-2.2,pi])shape('lotusfoot'+k,()=>petal(.13*s,.06*s),M.indigoS,0,-.03*s,.007,0,0,t)}
 // A sheet with holes cut right through. star: the holes of a jali, set in staggered rows inside the outline.
 const pierced=(outline,cells,d)=>{const g=edgeOf(outline);for(const q of cells)g.holes.push(new T.Path(q.map(v=>new T.Vector2(...v))));return new T.ExtrudeGeometry(g,{depth:d,bevelEnabled:false})}
 const holds=(p,[x,y])=>{let on=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>y!==p[j][1]>y&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])on=!on;return on}
 const star=(outline,step,fill=.52)=>{const X=outline.map(q=>q[0]),Y=outline.map(q=>q[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),v=step*.866,nx=Math.ceil((x1-x0)/step),ny=Math.ceil((y1-y0)/v),all=[];
  for(let j=0;j<=ny;j++)for(let i=-1;i<=nx;i++){const x=(x0+x1)/2+(i-(nx-1)/2+(j%2?.5:0))*step,y=y0+v*(j+.62),q=k=>Array.from({length:12},(_,e)=>{const t=e*pi/6,g=step*fill*k*(e%2?.66:1);return [x+g*Math.sin(t),y+g*Math.cos(t)]});if(q(1.22).every(u=>holds(outline,u)))all.push(q(1).reverse())}return all}
 const oblong=(w,h)=>[[-w/2,0],[-w/2,h],[w/2,h],[w/2,0]]
 // Turned post of height h and greatest breadth d, with rings and a fluted middle.
 const BALUSTER=[[.30,0],[.46,.01],[.48,.04],[.34,.06],[.30,.10],[.40,.14],[.40,.17],[.28,.19],[.30,.28],[.36,.42],[.38,.55],[.30,.68],[.28,.74],[.42,.76],[.42,.79],[.30,.81],[.40,.86],[.48,.90],[.48,.94],[.40,.95],[.44,1]]
 const baluster=(r,m,x,h,z,t,d)=>r.shape('baluster'+t.toFixed(2)+d.toFixed(3),()=>spun([[.001,0],...BALUSTER.map(([q,y])=>[q*d,y*t]),[.001,t]]),m,x,h,z)
 // A long bench of the waiting hall, .56 m a seat: turned legs, broad arms, a pierced apron, cushions of maroon and indigo with a printed head band.
 const longBench=(r,x,z,w=2.86)=>r.place(x,z,0,()=>{const {M,box,shape,slab}=r,k=4,q=(w-.17)/k
  for(const s of [-1,1]){r.post(M.teak,'turned',s*(w/2-.035),.215,.30,.066);shape('bencharmpost',()=>spun([[.001,0],[.030,0],[.030,.09],[.022,.10],[.030,.115],[.022,.13],[.020,.15],[.030,.20],[.022,.245],[.030,.26],[.030,.285],[.001,.285]]),M.teak,s*(w/2-.035),.36,.205)
   shape('benchback',()=>limb([[0,0,-.21],[0,.40,-.195],[0,.66,-.215],[0,.97,-.275]],[[.055,.055],[.058,.058],[.052,.048],[.050,.036]]),M.teak,s*(w/2-.035));shape('bencharm',()=>[limb([[0,.655,-.235],[0,.672,-.06],[0,.660,.13],[0,.648,.245]],[[.055,.034],[.068,.036],[.082,.038],[.078,.030]]),moved(spun([[.001,0],[.034,0],[.040,.012],[.034,.024],[.001,.024]]),0,.637,.245)],M.teak,s*(w/2-.035))
   slab(M.teak,s*(w/2-.035),.30,0,.05,.11,.40);r.foot(s*(w/2-.035),-.21,.055)}
  r.post(M.teak,'turned',0,.215,.27,.062);r.post(M.teak,'turned',0,-.19,.30,.055)
  slab(M.teak,0,.365,.225,w-.10,.050,.034);slab(M.teak,0,.265,.225,w-.10,.024,.030);slab(M.teak,0,.30,-.20,w-.10,.10,.03);slab(M.walnut,0,.36,0,w-.10,.022,.42)
  shape('benchapron'+FINE,()=>{const L=(w-.15)/2,p=oblong(L,.082),n=Math.round(L/(FINE?.062:.12)),u=L/n;return pierced(p,Array.from({length:n},(_,i)=>{const x=-L/2+u*(i+.5);return i%2?[[x,.022],[x-.016,.041],[x,.060],[x+.016,.041]]:Array.from({length:12},(_,e)=>{const t=-e*pi/6,g=.017+.007*Math.cos(4*t);return [x+g*Math.cos(t),.041+g*Math.sin(t)]})}),.014)},M.teak,-(w-.15)/4-.012,.286,.218);shape('benchapron'+FINE,()=>null,M.teak,(w-.15)/4+.012,.286,.218)
  box(M.teak,0,.24,.225,.05,.13,.04);r.tilt(0,.42,-.222,0,-.16,0,()=>{slab(M.teak,0,0,0,w-.12,.50,.018);slab(M.teak,0,.485,-.002,w-.05,.062,.042);slab(M.teak,0,0,.004,w-.10,.05,.03)})
  for(let i=0;i<k;i++){const u=-w/2+.085+q*(i+.5),m=i%2?M.indigo:M.maroon;shape('benchseat'+q.toFixed(2),()=>cushion(q-.010,.43,.090,{c:.035,low:.4,crown:.07}),m,u,.382,.018)
   shape('benchpad'+q.toFixed(2),()=>moved(cushion(q-.014,.34,.080,{c:.03,low:.42,crown:.07}),0,.62,-.212,0,pi/2-.16),m,u,0,0);shape('benchhead'+q.toFixed(2),()=>moved(cushion(q-.010,.155,.086,{c:.028,low:.42,crown:.07}),0,.845,-.248,0,pi/2-.16),M.printM,u,0,0);shape('benchpipe'+q.toFixed(2),()=>moved(cushion(q-.008,.020,.090,{c:.008,low:.42,crown:.05}),0,.767,-.236,0,pi/2-.16),M.maroon,u,0,0)}
  r.solid(0,0,w+.06,.52)})
 // Heavy cotton curtain, w wide, with a printed hem and a printed edge. tie: it is held in by a printed band. Both sides are finished.
 const drape=(r,x,z,a,w,h0,h1,{tie=false,edge=0}={})=>r.place(x,z,a,()=>{const {M,shape}=r,H=h1-h0,n=Math.max(4,Math.round(w/.075)),K='clinicdrape'+[w,H].map(v=>v.toFixed(2))+tie+edge
  const pull=t=>{if(!tie)return 1+.04*Math.sin(t*3);const e=Math.abs(t-.44)/(t<.44?.44:.56),s=e*e*(3-2*e);return t<.44?.40+.26*s:.40+.60*s},P=(u,t,o)=>{const p=u*n*2*pi+.7*Math.sin(u*7+t*1.2)*(1-t),deep=(.020+.028*Math.pow(1-t,.6))*(tie?1.1:.9);return [w*(u-.5)*pull(t)+.008*Math.sin(p*2)*(1-t),t*H,deep*Math.sin(p)*(.8+.2*Math.sin(u*11))+o]}
  const cloth=(u0,u1,t0,t1,o,I)=>{const J=Math.max(3,Math.round((u1-u0)*n*(FINE?8:4)));return [1,-1].map(s=>facing(skin(Array.from({length:I+1},(_,i)=>Array.from({length:J+1},(_,j)=>P(u0+(u1-u0)*j/J,t0+(t1-t0)*i/I,s*o))),false),0,0,s))}
  shape(K,()=>cloth(0,1,0,1,.0015,tie?(FINE?18:8):(FINE?10:5)),M.drape,0,h0,0);shape(K+'hem',()=>cloth(0,1,.030/H,.17/H,.0042,2),M.printM,0,h0,0);shape(K+'line',()=>[...cloth(0,1,.012/H,.026/H,.0045,1),...cloth(0,1,.176/H,.190/H,.0045,1)],M.maroon,0,h0,0)
  if(edge){const u=edge>0?[.90,.985]:[.015,.10];shape(K+'edge',()=>cloth(...u,.19/H,.995,.0044,tie?18:8),M.printM,0,h0,0)}
  if(tie)shape(K+'tie',()=>{const y=.44*H,q=w*.23,rows=[-.035,.035].map(e=>Array.from({length:24},(_,i)=>{const t=-i*2*pi/24;return [q*Math.cos(t),y+e+.02*Math.cos(t),.062*Math.sin(t)]}));return facing(skin(rows),0,0,0)},M.printM,0,h0,0)})
 // Folded towels in a stack: round at the fold, with a printed band across.
 const towels=(r,x,h,z,n,w=.30,d=.27)=>{for(let i=0;i<n;i++){const e=.006*r.luck(x+i,z,i);r.shape('foldedtowel'+w+d,()=>cushion(w,d,.050,{c:.022,low:.5,crown:.05}),r.M.cotton,x+e,h+i*.047,z,e*3);r.shape('towelband'+w+d,()=>cushion(.062,d+.004,.053,{c:.012,low:.5,crown:.03}),r.M.printM,x+e-w*.24,h+i*.047-.001,z,e*3);for(const s of [-1,1])r.shape('towelline'+w+d,()=>cushion(.008,d+.006,.054,{c:.003,low:.5,crown:.03}),r.M.maroon,x+e-w*.24+s*.037,h+i*.047-.001,z,e*3)}}
 // Jars of a pharmacy: white stoneware with a knob, and brown glass with a black lid. s is its size, 0 or 1.
 const amber=stuff(0x4b200d,{rough:.10}),jarWhite=stuff(0xf1ece0,{rough:.18})
 const jar=(r,x,h,z,s=0)=>r.shape('clinicjar'+s,()=>{const k=[.72,1,1.35][s];return spun([[.001,0],[.052,0],[.058,.006],[.060,.12],[.054,.138],[.047,.143],[.047,.150],[.056,.152],[.056,.160],[.040,.170],[.014,.174],[.010,.180],[.015,.190],[.009,.199],[.001,.200]].map(([a,b])=>[a*k,b*k]))},jarWhite,x,h,z)
 const flask=(r,x,h,z,s=0)=>{const k=[.72,1,1.35][s];r.shape('clinicflask'+s,()=>spun([[.001,0],[.044,0],[.049,.006],[.049,.112],[.044,.130],[.030,.144],[.029,.156],[.001,.156]].map(([a,b])=>[a*k,b*k])),amber,x,h,z);r.shape('clinicstopper'+s,()=>spun([[.001,0],[.036,0],[.037,.004],[.037,.026],[.034,.030],[.001,.030]].map(([a,b])=>[a*k,b*k])),r.M.black,x,h+.152*k,z)}
 // A band of inlay flat on a marble top or a floor, round a rectangle: two lines with flowers and diamonds between them.
 const inlayRound=(r,x,h,z,w,d,b=.07)=>{const {M,box,shape}=r;for(const e of [0,b])for(const s of [-1,1]){box(M.maroonS,x,h,z+s*(d/2-e),w-2*e+.005,.0012,.005);box(M.maroonS,x+s*(w/2-e),h,z,.005,.0012,d-2*e+.005)}
  const put=(u,v,k)=>r.tilt(u,h+.0014,v,0,-pi/2,0,()=>{if(k%2)shape('inlaydiamond'+b,()=>new T.ShapeGeometry(edgeOf([[0,-b*.26],[b*.20,0],[0,b*.26],[-b*.20,0]])),M.indigoS,0,0,0,0,0,pi/2);else for(let i=0;i<4;i++)shape('inlaypetal'+b,()=>petal(b*.36,b*.24),M.maroonS,0,0,0,0,0,pi/4+i*pi/2)}),run=(L,at)=>{const n=2*Math.max(1,Math.round(L/b/3));for(let i=0;i<n;i++)at(L*i/n,i)}
  run(w-b,(u,k)=>{put(x-w/2+b/2+u,z-d/2+b/2,k);put(x+w/2-b/2-u,z+d/2-b/2,k)});run(d-b,(u,k)=>{put(x+w/2-b/2,z-d/2+b/2+u,k);put(x-w/2+b/2,z+d/2-b/2-u,k)})}
 // Front of a drawer or a small door: a raised field.
 const front=(r,m,x,h,z,w,t)=>r.shape('clinicfront'+[w,t].map(v=>v.toFixed(3)),()=>moved(body(rect(w,t,.004),[[0,0],[0,.010],[.004,.014],[.014,.010],[.022,.010],[.032,.015],[.034,.015],[0,.015,.001]]),0,t/2,0,0,pi/2),m,x,h,z)
 // The bath, basin, built-in wardrobe and WC at the south end of a room, from the room's west wall x0. On the first floor the walls stand
 // up to 1 cm elsewhere: w and e are the faces of the west and east walls, z the face of the bath's north wall.
 const suite=(r,x0,w=x0,e=x0+4.78,z=8.26)=>{
  const {M,box,rod}=r,tiles=(...a)=>shared(r,'tiles'+a[3],()=>r.tiles(...a,1.5,'#e4ece8'))
  const bathEnd=z===8.27?10.4036:10.35
  tiles(w,(z+bathEnd)/2,pi/2,bathEnd-z);tiles(x0+.75,z,0,1.5);tiles(x0+.75,bathEnd,pi,1.5)
  r.shower(w,9.55,pi/2)
  r.stool(x0+.42,10.0,M.plastic,.34)
  r.towel(x0+1.5,1.55,9.62,-pi/2,M.sage)
  box(M.white,x0+.09,1.1,8.75,.16,.025,.34);box(M.wine,x0+.08,1.125,8.66,.08,.15,.07);box(M.cream,x0+.08,1.125,8.82,.07,.11,.07)
  r.disc(M.iron,x0+.8,.008,9.4,.14)
  r.cupboard(x0+4.035,8.49,pi,1.47,2.4,.52,M.teak,3)
  tiles(e,9.6,-pi/2,1.48);tiles(x0+4.035,10.35,pi,1.49)
  r.wc(e,9.85,-pi/2)
  r.bucket(x0+3.55,10.08)
  rod(M.chrome,x0+3.55,.55,10.3,.03,.07,pi/2)
  r.basin(x0+2.72,10.35,pi,M.walnut)
  r.place(x0+3.19,9.98,-pi/2,()=>{box(M.teak,0,1.15,.01,.55,.7,.02);box(M.mirror,0,1.175,.017,.5,.65,.012);box(M.pale,0,1.1,.05,.55,.025,.1)})
  box(M.white,x0+2.55,.842,10.22,.09,.03,.07);r.taper(M.sky,x0+2.93,.842,10.24,.06,.11)
  r.rug(x0+2.45,9.35,.7,.5,(c,W,H)=>{c.fillStyle='#8a6a42';c.fillRect(0,0,W,H);c.strokeStyle='#d9bf8c';c.lineWidth=W*.03;for(let i=1;i<6;i++){c.beginPath();c.moveTo(W*.06,H*i/6);c.lineTo(W*.94,H*i/6);c.stroke()}})
 }
 // A waste bin with a lid.
 const bin=(r,x,z,m)=>{r.flare(m,x,0,z,.3,.42);r.rod(r.M.dark,x,.42,z,.31,.04);r.solid(x,z,.3,.3)}

 room({id:'waiting',name:'Waiting Hall and Reception',english:'Where patients register and wait to see a doctor',b:'e',f:0,seal:true,rect:[71.61,-33.3,82.67,-16.7288],stand:[77.1,-17.8388],look:[77.1,-27],
  about:'Patients register at one of the two counters, take a token and wait here for one of the consulting rooms on either side.'},r=>{
  const {M,box,rod,ball,soft,turn,stuff}=r
  // Long teak benches in rows, facing the token board to the south.
  for(let i=0;i<8;i++){const z=-29.75+i*1.15;longBench(r,75.0,z);longBench(r,79.2,z)}
  // Door numbers beside the doors, counted from the entrance end.
  for(const [i,z] of [-23.2746,-26.4064,-29.5282,-32.65].entries())for(const [x,a,k] of [[71.61,pi/2,1],[82.67,-pi/2,5]])if(i<3||k<9)shared(r,'opd'+(i+k),()=>r.frame(x,1.42,z+.72,a,.24,.11,(c,W,H)=>{c.fillStyle='#7a2430';c.fillRect(0,0,W,H);c.fillStyle='#f3e6c8';c.textAlign='center';c.textBaseline='middle';c.font=`600 ${H*.52}px Georgia`;c.fillText('OPD '+(i+k),W/2,H*.53)},M.brassy))
  // Quiet walls between the doors: a small lamp and a palm in a brass pot.
  for(const z of [-31.2,-28.0782,-24.9564,-21.8246])for(const s of [-1,1]){r.sconce(77.14+s*5.53,1.95,z,-s*pi/2,.17);r.palm(77.14+s*5.12,z,1.72,.95)}
  r.frame(69.5,1.3,-16.7288,pi,.9,.7,card('#f7efd9','#7a2430','आरोग्यं परमं सुखम्',['Health is the','greatest happiness']))
  r.frame(84.8,1.3,-16.7288,pi,.9,.7,card('#f7efd9','#7a2320','OPD hours',['Morning 9 to 12','Evening 4 to 6','Sunday morning only']))
  // South wall: token board, clock and welcome.
  r.place(77.1,-16.7288,pi,()=>{box(M.black,0,1.75,.04,1.7,.8,.07);r.wall(r.picture(1.6,.72,(c,W,H)=>{c.fillStyle='#08110f';c.fillRect(0,0,W,H);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#e8f4ee';c.font=`600 ${H*.14}px Arial`;c.fillText('NOW SERVING',W/2,H*.13);c.font=`600 ${H*.4}px Arial`;c.fillStyle='#ffb02e';c.fillText('17',W*.28,H*.55);c.fillStyle='#5fe08a';c.fillText('OPD 3',W*.69,H*.55,W*.5);c.fillStyle='#8fb8a8';c.font=`${H*.11}px Arial`;c.fillText('Token',W*.28,H*.88);c.fillText('Please go in',W*.69,H*.88)}),0,1.79,.08,1.6,.72)})
  r.clock(77.1,2.85,-16.7288,pi)
  r.frame(74.8,1.3,-16.7288,pi,1.3,.8,card('#7a2320','#fbf3df','स्वागत',['Take a token at the counter','and wait to be called']))
  r.frame(79.4,1.3,-16.7288,pi,1.3,.8,card('#f7efd9','#7a2430','धूम्रपान निषेध',['No smoking','Please remove footwear','before the examination couch']))
  // Reception counters in the two bays, with the staff behind them facing the hall.
  const registry=(x,a,wall)=>{
   r.place(x,-18.2788,a,()=>{box(M.walnut,0,0,0,1.46,1.02,.34);box(marbleB,0,.14,.175,1.38,.74,.016);box(friezeB,0,.30,.184,1.20,.164,.006);r.top(marbleB,0,1.02,.05,1.54,.045,.5);box(M.teak,0,.74,-.38,1.46,.035,.42);box(M.walnut,-.7,0,-.38,.04,.74,.42)
    r.wall(r.picture(.9,.24,(c,W,H)=>{c.fillStyle='#f3e6c8';c.fillRect(0,0,W,H);c.fillStyle='#7a2430';c.textAlign='center';c.textBaseline='middle';c.font=`600 ${H*.42}px Georgia`;c.fillText('पंजीकरण',W/2,H*.34,W*.9);c.font=`${H*.3}px Arial`;c.fillText('Registration',W/2,H*.76,W*.9)}),0,.72,.19,.9,.24)
    r.monitor(.12,.775,-.36,pi,.46);box(M.paper,-.45,.775,-.38,.22,.012,.3);box(M.maroon,-.45,.787,-.36,.2,.02,.26)
    box(M.paper,.4,1.065,.05,.24,.015,.18);turn(M.brassy,-.5,1.065,.08,[[.001,0],[.07,0],[.02,.03],[.012,.05],[.05,.07],[.001,.1]]);r.solid(0,-.1,1.5,.98)})
   r.officeChair(x-(a>0?.92:-.92),-18.2388,a,M.maroon)
   const s=a>0?1:-1
   r.shelf(wall+s*.18,-17.8888,a,1.6,1.9,.34,4,M.teak,(h,w,i)=>{for(let k=0;k<9;k++)if((k+i)%5!==3)box([M.indigo,M.maroon,M.wine,M.cream][(k*3+i)%4],-w/2+.08+k*.16,h,.02,.11,.3,.24)})
   r.sign(wall,2.35,-17.8788,a,'Reception','स्वागत कक्ष',1.3)
   r.frame(wall+s*2.0,1.35,-20.8028,0,.8,.55,card('#eaf2f8','#1f4e79','Records',['Bring your old papers','and reports with you']))
  }
  registry(70.55,pi/2,67.45);registry(83.73,-pi/2,86.82)
  // The reception at the north end: a counter of white marble with a lotus of maroon and indigo inlay, a teak desk behind it for two, and palms at its ends.
  r.place(77.1,-31.75,0,()=>{const w=4.7,{shape,slab}=r
   slab(marbleB,0,.12,.16,w-.10,.86,.10);box(M.pink,0,0,.165,w-.04,.12,.15);slab(M.pink,0,.965,.165,w-.03,.05,.155);r.top(marbleB,0,1.012,.09,w+.10,.055,.46,'lipped')
   for(const s of [-1,1]){slab(marbleB,s*(w/2-.10),.12,-.14,.10,.86,.66);box(M.pink,s*(w/2-.10),0,-.14,.15,.12,.70);slab(M.pink,s*(w/2-.15),.12,.215,.16,.85,.03)}
   r.top(M.teak,0,.74,-.24,w-.30,.035,.58);for(const u of [-1.5,0,1.5])slab(M.walnut,u,0,-.20,.05,.74,.44)
   for(const s of [-1,1]){r.monitor(s*.80,.775,-.22,pi,.50);box(M.paper,s*1.45,.775,-.26,.22,.012,.30,.1*s);r.officeChair(s*.80,-.82,0,M.maroon)}
   r.place(0,.211,0,()=>r.tilt(0,.43,0,0,0,0,()=>lotus(r,.50)))
   for(const s of [-1,1]){const vine=[[.34,.44],[.46,.40],[.60,.47],[.76,.56],[.90,.50],[.86,.42],[.80,.46]];r.tube(M.indigoS,vine.map(([u,h])=>[s*u,h,.2115]),.0055);r.tube(M.indigoS,[[s*.60,.47,.2115],[s*.70,.42,.2115],[s*.78,.36,.2115]],.0045)
    for(const [u,h,t,l,m] of [[.46,.41,2.5,.11,0],[.56,.45,.35,.11,0],[.68,.52,.25,.12,0],[.72,.41,1.2,.09,0],[.79,.355,2.0,.10,0],[.88,.52,1.0,.11,0],[.36,.44,.6,.09,1],[.79,.46,-1.0,.06,1]])shape('vineleaf'+l,()=>petal(l,l*.42),m?M.maroonS:M.indigoS,s*u,h,.2135,0,0,-s*t)}
   for(const s of [-1,1])r.place(s*(w/2-.22),.06,0,()=>r.tilt(0,1.067,0,0,0,0,()=>r.palm(0,0,.98)))
   r.solid(0,-.02,w+.10,.64)})
  // Behind it, three cusped arches of pierced marble in a sandstone frame, lit from the back.
  const glow=stuff(0xffd8a0,{glow:1.05})
  r.place(77.1,-33.3,0,()=>{const {shape,slab}=r,W=4.30,H0=.92,A=[[0,1.62],[-1.44,.92],[1.44,.92]]
   box(M.pink,0,H0,.012,W,2.08,.024);slab(M.pink,0,2.72,.065,W+.10,.10,.13);slab(M.pink,0,2.82,.08,W+.22,.05,.17);box(M.vine,0,2.60,.052,W-.02,.12,.03);slab(M.pink,0,H0-.03,.06,W+.10,.07,.12)
   for(const [u,w] of A){const p=cusped(w,1.52,w*.42,7);box(glow,u,1.02,.0265,w-.02,1.46,.003);shape('receptionjali'+w+FINE,()=>pierced(p,star(p,FINE?.112:.17,.47),.020),marbleC2,u,1.02,.052);shape('receptionarch'+w,()=>ringOf([[-w/2-.13,0],[-w/2-.13,1.60],[w/2+.13,1.60],[w/2+.13,0]],p.map(([a,b])=>[a,Math.max(b,.0005)]),.062),M.pink,u,1.0,.024);shape('receptionline'+w,()=>ringOf(cusped(w+.05,1.545,(w+.05)*.42,7),cusped(w-.02,1.51,(w-.02)*.42,7).map(([a,b])=>[a,Math.max(b,.0005)]),.012),marbleB,u,1.02,.078)}
   for(const u of [-2.06,-.895,.895,2.06])baluster(r,M.pink,u,H0+.04,.115,1.62,.13)
   r.light(-1.2,1.0,.5,.22);r.light(1.2,1.0,.5,.22)})
  r.wheelchair=(x,z,a)=>r.place(x,z,a,()=>{for(const i of [-1,1]){ring(r,M.black,i*.31,.3,-.08,.29,.02,true);ring(r,M.chrome,i*.34,.3,-.08,.24,.008,true);for(let k=0;k<4;k++)box(M.chrome,i*.31,.295,-.08,.008,.01,.54,0,k*pi/4);rod(M.black,i*.22,0,.33,.11,.05);box(M.chrome,i*.24,.08,.3,.025,.42,.025);box(M.chrome,i*.25,.3,-.2,.025,.68,.025);box(M.dark,i*.26,.68,-.01,.05,.03,.34);box(M.black,i*.25,.97,-.25,.035,.035,.12);box(M.steel,i*.11,.1,.42,.14,.02,.14)}soft(M.indigo,0,.48,0,.46,.06,.44);soft(M.indigo,0,.55,-.21,.46,.42,.04);r.solid(0,.06,.68,.82)})
  // By the south wall: water, magazines and two wheelchairs.
  r.place(76.28,-16.9788,pi,()=>{box(marbleB,0,0,0,.62,.80,.40);box(friezeB,0,.40,.202,.48,.164,.006);r.top(marbleB,0,.80,0,.68,.04,.46);r.matka(-.12,.84,0,M.brassy,1.0);r.lota(.20,.84,.05,M.copper,1.1);r.solid(0,0,.66,.44)})
  r.wheelchair(79.4,-17.2888,pi)
  r.table(77.4,-17.0888,pi,1.05,.5,.45)
  r.place(77.4,-17.0888,0,()=>{for(let i=0;i<6;i++)box([M.printM,M.wine,M.cream,M.maroon,M.indigo,M.paper][i],-.36+i*.15,.45+i%3*.004,-.03+(i%2)*.09,.2,.012,.27,(i%3-1)*.3)})
  // By the south doors: donation box, plants and a second wheelchair.
  r.place(78.6,-17.0388,pi,()=>{box(M.walnut,0,0,0,.34,.85,.3);box(M.teak,0,.85,0,.46,.38,.36);box(M.brassy,0,1.23,0,.5,.03,.4);box(M.black,0,1.262,0,.18,.006,.025);r.wall(r.picture(.38,.2,card('#f3e6c8','#7a2430','दान पेटी',[],(c,W,H)=>{c.font=`${H*.24}px Arial`;c.fillText('Donation box',W/2,H*.66,W*.9)})),0,.95,.182,.38,.2);r.solid(0,0,.46,.36)})
  r.palm(73.95,-17.2888,1.7);r.palm(80.2,-17.2888,1.7)
  r.wheelchair(75.4,-17.1888,pi)
  bin(r,71.2,-17.0588,M.steel);bin(r,83.1,-17.0588,M.steel)
  // One lotus of inlay in the floor of the aisle.
  r.tilt(77.1,.0072,-21.85,0,-pi/2,0,()=>{const {shape}=r;for(const [a,b,m] of [[.585,.600,M.maroonS],[.455,.464,M.indigoS],[.440,.447,M.maroonS]])shape('aislering'+a,()=>ringFlat(a,b),m);for(let i=0;i<24;i++){const t=i*pi/12;shape('aislediamond',()=>{const g=diamond();g.scale(.085,.085,1);return g},i%2?M.maroonS:M.indigoS,.5245*Math.sin(t),.5245*Math.cos(t),0,0,0,-t+pi/2)}r.tilt(0,-.13,0,0,0,0,()=>lotus(r,.56))})
  for(const x of [74.6,79.6])for(const z of [-30.6,-25.4,-20.2])r.fan(x,z)
 })

 room({id:'opd',name:'OPD',english:"Doctor's consulting room",b:'e',f:0,rect:[67.45,-30.1782,71.4632,-27.2064],stand:[70.55,-28.9923],look:[68.3,-27.8923],
  about:'A doctor sees one patient at a time here, with an examination couch behind a curtain.'},r=>{
  const {M,box,rod,ball,soft,turn,tube,stuff}=r
  // Desk by the west window, the doctor behind it and two seats for the patient and family.
  r.desk(68.5,-28.89,pi/2,1.25,.62)
  r.chair(67.85,-28.89,pi/2,M.maroon)
  r.chair(69.2,-29.24,-pi/2,M.maroon);r.chair(69.2,-28.54,-pi/2,M.maroon)
  r.monitor(68.45,.755,-29.19,-pi/2,.42)
  // A clear desk: a stone box, a writing pad with a pen, and pens in a brass pot.
  r.place(68.60,-28.42,pi/2,()=>{r.slab(jarWhite,0,.756,0,.17,.075,.12,.12);r.slab(jarWhite,0,.832,0,.176,.022,.126,.12);ball(M.brassy,0,.853,0,.016)})
  r.place(68.62,-28.69,pi/2,()=>{r.slab(M.paper,0,.756,0,.21,.014,.27,.10,0,.003);rod(M.brassy,-.15,.764,.10,.010,.14,pi/2,.0)})
  r.place(68.60,-29.39,0,()=>{turn(M.brassy,0,.756,0,[[.001,0],[.036,0],[.038,.004],[.034,.012],[.034,.088],[.038,.094],[.032,.094],[.031,.02],[.001,.02]]);rod(M.brassy,.012,.77,0,.009,.14,0,-.16);rod(M.walnut,-.012,.77,.008,.009,.15,.12,.12);rod(M.brassy,0,.77,-.012,.009,.135,-.14,.02)})
  // Examination couch along the south wall, with a paper roll, pillow and step.
  r.place(69.15,-27.5764,0,()=>{const {slab}=r;for(const i of [-1,0,1])for(const j of [-1,1])r.post(M.teak,'square',i*.88,j*.265,.50,.06);for(const j of [-1,1])slab(M.teak,0,.46,j*.300,1.90,.095,.03);for(const i of [-1,1])slab(M.teak,i*.935,.46,0,.03,.095,.58);slab(M.walnut,0,.52,0,1.86,.025,.58)
   r.shape('couchpad',()=>cushion(1.88,.62,.125,{c:.03,low:.45,crown:.002}),M.maroon,0,.545,0);r.shape('couchsheet',()=>body(rect(1.62,.50,.01,6),[[0,0],[0,.004],[.002,.006],[0,.006,.001]],([x,y,z])=>[x,y+.003*Math.sin(x*9+z*5),z]),M.cotton,-.06,.664,.0);r.shape('couchpillow',()=>cushion(.36,.46,.11,{c:.05,low:.4,crown:.42,pinch:.05}),M.white,-.70,.668,0);r.solid(0,0,1.94,.64)})
  r.place(69.35,-28.0764,0,()=>{r.slab(marbleB,0,0,0,.85,.20,.30);r.solid(0,0,.85,.30)})
  // Curtain on a ceiling rail, tied back at the head end.
  drape(r,68.02,-28.1064,pi,.62,.06,2.36,{tie:true})
  box(M.brassy,69.15,2.37,-28.1064,2.7,.022,.022);for(const x of [67.85,69.2,70.45])rod(M.brassy,x,2.38,-28.1064,.014,1.07);for(let i=0;i<8;i++)r.shape('curtainhook',()=>{const g=new T.TorusGeometry(.016,.003,5,10);g.deleteAttribute('uv');return g},M.brassy,67.74+i*.08,2.355,-28.1064,pi/2)
  // Instrument trolley.
  r.place(70.75,-27.4764,0,()=>{r.legs(M.chrome,.55,.4,.82,.025);for(const h of [.3,.8])box(M.steel,0,h,0,.57,.02,.42);for(const i of [-1,1])for(const j of [-1,1])ball(M.black,i*.25,0,j*.17,.05)
   box(M.chrome,-.1,.82,0,.24,.035,.18);for(let i=0;i<4;i++)box(M.chrome,-.17+i*.045,.857,0,.012,.008,.14);rod(M.ceramic,.17,.82,-.08,.09,.11);rod(M.copper,.17,.82,.09,.07,.14);for(let i=0;i<2;i++)rod(M.white,-.16+i*.15,.32,0,.09,.16);box(M.white,.16,.32,0,.13,.075,.17);box(M.screen,.16,.345,.087,.09,.04,.003);r.solid(0,0,.57,.42)})
  // North wall: cupboard and wash basin.
  r.cupboard(68.05,-29.9182,0,1.0,2.0,.48)
  r.basin(69.75,-30.1782,0,M.teak);r.roundMirror(69.75,1.5,-30.1782,0,.5);r.towel(69.15,1.4,-30.1782,0)
  r.taper(M.wine,69.95,.845,-30.0782,.07,.14)
  bin(r,70.3,-29.9782,M.steel)
  // X-ray view box and eye chart either side of the window.
  r.place(67.45,-29.82,pi/2,()=>{box(M.white,0,1.3,.04,.66,.52,.08);r.wall(r.picture(.58,.44,(c,W,H)=>{c.fillStyle='#cfe6f2';c.fillRect(0,0,W,H);c.fillStyle='#1b2a33';c.fillRect(W*.07,H*.06,W*.86,H*.88);c.strokeStyle='#b9d3df';c.lineCap='round';c.lineWidth=W*.05;c.beginPath();c.moveTo(W/2,H*.12);c.lineTo(W/2,H*.88);c.stroke();c.lineWidth=W*.022;for(let i=0;i<6;i++)for(const s of [-1,1]){c.beginPath();c.moveTo(W/2,H*(.2+i*.11));c.quadraticCurveTo(W/2+s*W*.3,H*(.17+i*.11),W/2+s*W*.3,H*(.3+i*.11));c.stroke()}}),0,1.34,.085,.58,.44)})
  r.frame(67.45,1.1,-27.6764,pi/2,.4,.75,(c,W,H)=>{c.fillStyle='#fbfaf4';c.fillRect(0,0,W,H);c.fillStyle='#111';c.textAlign='center';c.textBaseline='middle';['E','F P','T O Z','L P E D','P E C F D','E D F C Z P'].forEach((t,i)=>{c.font=`700 ${H*(.19-i*.026)}px Arial`;c.fillText(t,W/2,H*[.13,.32,.48,.63,.76,.88][i],W*.9)})})
  // A framed herbal over the couch, between two small lamps.
  print(r,69.50,1.30,-27.2064,pi,1.26,.80,[0,1,2,3],true)
  r.sconce(70.52,1.72,-27.2064,pi,.24);r.sconce(68.50,1.72,-27.2064,pi,.16)
  // East wall: height measure, weighing scale and a coat hook.
  r.place(71.4632,-28.64,-pi/2,()=>{box(M.pale,0,0,.012,.12,2.05,.02);r.wall(r.picture(.1,1.95,(c,W,H)=>{c.fillStyle='#fbfaf4';c.fillRect(0,0,W,H);c.fillStyle='#222';for(let i=0;i<=190;i+=5){const y=H-i/195*H;c.fillRect(0,y,W*(i%10?.3:.55),H*.002+1);if(i%20===0){c.font=`${W*.25}px Arial`;c.fillText(String(i),W*.55,y)}}}),0,.05,.025,.1,1.95);box(M.dark,0,1.72,.11,.12,.03,.18)
   box(M.white,0,0,.34,.34,.07,.34);box(M.black,0,.071,.34,.28,.006,.24);box(M.screen,0,.072,.47,.1,.006,.05);r.solid(0,.34,.34,.34)})
  r.frame(71.4632,1.35,-27.7564,-pi/2,.5,.4,card('#f7efd9','#7a2320','कृपया',['Keep your turn','Switch off your phone']))
  r.clock(71.4632,2.55,-28.0923,-pi/2)
  r.urn(71.1,-27.8923,.95)
  drape(r,67.56,-29.5923,pi/2,.36,.80,2.52,{edge:-1});drape(r,67.56,-27.7823,pi/2,.36,.80,2.52,{edge:1})
  rod(M.brassy,67.56,2.53,-27.5523,.020,2.27,-pi/2);for(const z of [-27.5523,-29.8223])ball(M.brassy,67.56,2.52,z,.04)
  r.fan(70.35,-28.2923)
 })

 // A treatment room, set out from the women's room on the ground floor. w and e are the faces of its west and east walls. flip mirrors the
 // room for the one with its door at the west end. low is the height of the stove table.
 const treatment=({x0,w=x0,e=x0+4.78,z=8.26,flip=false,low=.72,cover=M.sky,drape=M.wine,trim=M.blue})=>r=>{
  // From a place in the women's room, 67.4 to 72.18 m, to the same distance from this room's wall.
  const X=x=>{const west=x<69.8,d=west?x-67.4:72.18-x;return west!==flip?w+d:e-d},A=a=>flip?-a:a
  const {M,box,rod,ball,soft,turn,tube,stuff}=r
  const oil=stuff(0xb98a22,{rough:.08,metal:.2}),herb=stuff(0x6e7f3a,{rough:.9})
  // The droni: a carved oil table with a raised rim, a drain at the foot and a printed cloth on it.
  r.place(X(68.75),3.6,0,()=>{const {slab,shape}=r
   for(const i of [-1,1])for(const j of [-1,1]){shape('dronileg',()=>spun([[.001,0],[.062,0],[.080,.012],[.086,.035],[.078,.058],[.058,.072],[.056,.085],[.072,.098],[.072,.112],[.054,.125],[.056,.20],[.074,.32],[.088,.42],[.090,.47],[.070,.505],[.070,.52],[.088,.535],[.088,.56],[.074,.575],[.080,.62],[.001,.62]]),M.teak,i*.27,0,j*.84);shape('droniflutes',()=>Array.from({length:FINE?12:6},(_,k)=>{const t=k*pi/(FINE?6:3),q=(d,h)=>[d*Math.sin(t),h,d*Math.cos(t)];return limb([q(.055,.15),q(.066,.27),q(.082,.38),q(.088,.46)],[[.014,.012],[.022,.014],[.026,.014],[.018,.010]],{side:[Math.cos(t),0,-Math.sin(t)],n:FINE?5:3})}),M.teak,i*.27,0,j*.84);r.foot(i*.27,j*.84,.15)}
   slab(M.teak,0,.615,0,.74,.035,2.12);box(M.walnut,0,.69,0,.62,.035,2.04)
   for(const i of [-1,1]){box(M.teak,i*.352,.645,0,.05,.165,2.12);box(teakCarved,i*.3785,.668,0,.010,.100,1.86);for(const h of [.652,.770])slab(M.teak,i*.380,h,0,.020,.016,2.14);slab(M.teak,i*.356,.808,0,.088,.028,2.20,0,0,.010)}
   for(const j of [-1,1]){box(M.teak,0,.645,j*1.035,.70,.165,.05);box(teakCarved,0,.668,j*1.0615,.54,.100,.010);slab(M.teak,0,.808,j*1.055,.80,.028,.088,0,0,.010);for(const i of [-1,1]){slab(M.teak,i*.382,.664,j*.995,.018,.108,.118);slab(M.teak,i*.325,.664,j*1.064,.112,.108,.018)
     for(let k=0;k<6;k++){shape('dronipetal',()=>limb([[0,.008,0],[0,.040,.004]],[[.012,.006],[.020,.006]],{n:2}),M.teak,i*.325,.718,j*1.074,j<0?pi:0,0,k*pi/3);shape('dronipetal',()=>null,M.teak,i*.392,.718,j*.995,i*pi/2,0,k*pi/3)}}}
   // The cloth, a rolled towel under the head, the drain and the copper bowl under it.
   const cloth=()=>r.picture(1.55,.5,(c,W,H)=>{c.fillStyle='#efe6d2';c.fillRect(0,0,W,H);band(c,W,H,H*.045,H*.13)},.94,'weave');shared(r,'droni',()=>fine(r,()=>{r.floor(cloth(),0,.7325,-.05,1.50,.50,pi/2)}));box(M.cotton,0,.725,-.05,.498,.006,1.498)
   shape('rolledtowel',()=>moved(spun([[.001,0],[.03,.004],[.066,.006],[.076,.02],[.078,.21],[.076,.40],[.066,.414],[.03,.416],[.001,.42]]),-.21,.078,0,0,0,-pi/2),M.cotton,0,.733,-.80);for(const s of [-1,1])shape('rolledband',()=>moved(spun([[.074,0],[.0795,.001],[.0795,.059],[.074,.06]]),-.03,.078,0,0,0,-pi/2),M.printM,s*.13,.733,-.80)
   rod(M.black,0,.7255,.93,.055,.002);rod(M.brassy,0,.56,.93,.035,.075);turn(M.copper,0,0,1.16,[[.001,0],[.11,0],[.16,.09],[.15,.1],[.001,.05]]);r.solid(0,0,.84,2.24)})
  // Shirodhara stand: a brass pot hung over the head end from a turned post, dripping on a fine thread.
  r.place(X(68.75),2.3,0,()=>{const {slab,shape}=r;slab(M.teak,0,0,0,.50,.045,.42);slab(M.teak,0,.045,0,.42,.035,.34,0,0,.012);shape('dharapost',()=>spun([[.001,0],[.085,0],[.090,.02],[.070,.05],[.050,.07],[.050,.10],[.068,.12],[.068,.14],[.045,.16],[.042,.24],[.056,.34],[.060,.44],[.046,.54],[.040,.57],[.060,.585],[.060,.61],[.040,.625],[.040,.70],[.052,.80],[.055,.90],[.044,1.0],[.038,1.03],[.056,1.045],[.056,1.07],[.038,1.085],[.036,1.20],[.044,1.32],[.038,1.42],[.036,1.45],[.052,1.465],[.052,1.49],[.040,1.50],[.040,1.68],[.052,1.69],[.054,1.71],[.040,1.725],[.030,1.735],[.042,1.76],[.044,1.79],[.030,1.82],[.014,1.835],[.018,1.85],[.010,1.88],[.001,1.89]]),M.teak,0,.08,0)
   slab(M.teak,0,1.615,0,.095,.085,.095);slab(M.teak,0,1.628,.30,.048,.056,.56,0,0,.010);box(teakCarved,.0255,1.634,.30,.004,.044,.50);box(teakCarved,-.0255,1.634,.30,.004,.044,.50);ball(M.brassy,0,1.618,.59,.075)
   for(let i=0;i<3;i++){const t=i*2.09,N=FINE?16:8;for(let k=0;k<N;k++){const q=(k+.5)/N;shape('dharalink',()=>{const g=new T.TorusGeometry(.010,.0022,4,8);g.deleteAttribute('uv');g.scale(.7,1.25,1);return g},M.brassy,.105*q*Math.sin(t),1.62-.36*q-.012,.59+.105*q*Math.cos(t),k%2*pi/2+t)}ball(M.brassy,.105*Math.sin(t),1.245,.59+.105*Math.cos(t),.018)}
   turn(M.brassy,0,1.075,.59,[[.001,-.03],[.012,-.022],[.008,-.012],[.02,0],[.06,.012],[.098,.05],[.110,.10],[.100,.14],[.085,.155],[.088,.165],[.112,.175],[.112,.182],[.092,.182],[.080,.165],[.001,.10]]);r.disc(oil,0,1.22,.59,.165);tube(oil,[[0,1.05,.59],[0,.88,.59]],.0022);r.solid(0,0,.50,.42)})
  r.stool(X(69.0),1.75,M.teak,.45);
  // Second bed for physiotherapy, behind a curtain.
  r.bed(X(67.93),6.6,0,.85,1.95,cover,M.teak,.4)
  box(M.steel,X(68.15),2.36,5.35,1.5,.025,.03);for(const x of [67.6,68.85])rod(M.steel,X(x),2.38,5.35,.015,1.07)
  r.curtain(X(67.75),5.35,0,.6,.35,2.35,drape,false)
  soft(M.wine,X(68.0),.562,7.35,.6,.09,.09);rod(M.blue,X(67.65),.622,6.8,.12,.45,pi/2)
  // Wall ladder, on the west wall in every room, so it stays clear of the wardrobe doors.
  r.place(w,7.75,pi/2,()=>{for(const i of [-1,1])box(M.teak,i*.28,0,.04,.05,2.2,.05);for(let h=.25;h<2.2;h+=.22)rod(M.pale,.3,h,.08,.035,.6,0,pi/2)})
  // Steam box: a wooden cabinet with a round opening for the head and a small boiler beside it.
  r.place(X(71.6),6.3,A(-pi/2),()=>{for(const i of [-1,1])for(const j of [-1,1])box(M.walnut,i*.38,0,j*.34,.07,.08,.07);box(M.pale,0,.08,0,.88,1.02,.8);for(let i=-3;i<=3;i++)box(M.teak,i*.125,.12,.402,.008,.94,.006);box(M.teak,0,1.1,0,.94,.045,.86);box(M.walnut,0,.14,.405,.56,.9,.012);box(M.pale,0,.2,.413,.44,.78,.008);ball(M.brassy,.17,.62,.43,.05)
   rod(M.walnut,0,1.146,-.05,.36,.012);rod(M.black,0,1.158,-.05,.25,.004);soft(M.cotton,.3,1.146,.22,.24,.06,.3);r.solid(0,0,.94,.86)})
  turn(M.steel,X(71.85),.24,7.15,[[.001,0],[.13,0],[.15,.04],[.15,.26],[.06,.32],[.001,.32]]);box(M.iron,X(71.85),0,7.15,.3,.24,.3);tube(M.copper,[[X(71.85),.55,7.15],[X(71.95),.72,7.0],[X(71.9),.7,6.75],[X(71.75),.6,6.68]],.02);r.solid(X(71.85),7.15,.32,.32)
  // Shelf of medicated oils, herb jars and powders.
  r.shelf(X(71.99),3.2,A(-pi/2),1.4,1.8,.34,4,M.teak,(h,w,i)=>{for(let k=0;k<7;k++){const u=-w/2+.1+k*(w-.2)/6
   if(i===0)turn(M.clayPot,u,h,.02,[[.001,0],[.05,0],[.085,.09],[.06,.17],[.04,.19],[.055,.21],[.001,.21]])
   else if(i===1){rod([M.copper,M.brassy][k%2],u,h,.02,.11,.19);ball(M.brassy,u,h+.18,.02,.07,.05)}
   else if(i===2){rod(k%3?oil:herb,u,h,.02,.09,.2);rod(M.walnut,u,h+.2,.02,.05,.05)}
   else if(k%2===0){rod(herb,u,h,.02,.13,.16);rod(M.pale,u,h+.16,.02,.135,.025)}else soft(M.cotton,u,h,.02,.15,.08,.24)}})
  // Oil warming stove: a brass brazier with a pan of oil, on a low stone topped table.
  r.table(X(71.8),4.55,A(-pi/2),.8,.55,low,M.grey,M.walnut)
  r.place(0,0,0,()=>{
  turn(M.brassy,X(71.8),.65,4.4,[[.001,0],[.09,0],[.05,.03],[.06,.06],[.13,.11],[.14,.15],[.001,.13]]);r.disc(stuff(0xff7a22,{glow:1.2}),X(71.8),.787,4.4,.2)
  for(let i=0;i<3;i++){const t=i*2.09;rod(M.iron,X(71.8)+.11*Math.sin(t),.79,4.4+.11*Math.cos(t),.018,.09)}
  turn(M.copper,X(71.8),.88,4.4,[[.001,0],[.09,0],[.13,.08],[.14,.09],[.12,.085],[.001,.02]]);r.disc(oil,X(71.8),.945,4.4,.22);box(M.iron,X(71.62),.955,4.4,.14,.015,.025)
  turn(M.copper,X(71.85),.65,4.75,[[.001,0],[.06,0],[.09,.08],[.05,.16],[.035,.2],[.05,.23],[.001,.23]])
  },low-.65)
  // Folding screen of pierced teak that hides the table from the door.
  r.place(X(70.45),1.95,A(pi/2),()=>{const {shape,slab}=r,w=.56,H=1.72;for(let i=0;i<3;i++)r.place((i-1)*.53,0,(i%2?1:-1)*.22,()=>{
    for(const k of [-1,1]){slab(M.teak,k*(w/2-.022),0,0,.044,H,.040);shape('screenknob',()=>spun([[.001,0],[.024,0],[.026,.008],[.014,.018],[.022,.034],[.024,.046],[.014,.062],[.007,.068],[.009,.076],[.001,.084]]),M.teak,k*(w/2-.022),H,0);r.foot(k*(w/2-.022),0,.045)}
    for(const [y,t] of [[.12,.075],[H-.17,.022],[H-.055,.045]])slab(M.teak,0,y,0,w-.08,t,.030);box(teakCarved,0,H-.148,0,w-.09,.093,.016);shape('screenjali'+FINE,()=>{const p=oblong(w-.085,H-.365);return pierced(p,star(p,FINE?.066:.11,.47),.014)},M.teak,0,.195,-.007)})
   r.solid(0,0,3*.53,.16)})
  // Towels, robes and a basin stand.
  // A low case of white marble with folded towels, and copper pots on it.
  r.place(X(67.4),4.84,A(pi/2),()=>{const {slab}=r,w=.86,h=.86,d=.34;r.place(0,.02+d/2,0,()=>{for(const s of [-1,1])slab(marbleB,s*(w/2-.02),0,0,.04,h-.03,d);slab(marbleB,0,h-.035,.005,w+.05,.035,d+.035);for(const y of [.10,.46])slab(marbleB,0,y,0,w-.07,.03,d-.01);box(M.marble,0,.0,-d/2+.012,w-.06,h-.04,.018);box(marbleB,0,0,-.01,w-.07,.10,d-.05)
    for(const y of [.13,.49])for(const s of [-1,1])towels(r,s*.195,y,.01,y<.3?4:s<0?3:4,.33,.27)
    r.turn(M.copper,-.25,h,0,[[.001,0],[.068,0],[.070,.01],[.085,.03],[.092,.10],[.086,.16],[.066,.178],[.066,.190],[.080,.194],[.080,.202],[.060,.212],[.030,.232],[.012,.238],[.018,.252],[.008,.262],[.001,.264]]);r.turn(M.copper,.03,h,.01,[[.001,0],[.045,0],[.058,.03],[.060,.07],[.046,.10],[.056,.104],[.056,.112],[.028,.130],[.008,.136],[.012,.146],[.001,.152]]);r.turn(M.copper,.24,h,0,[[.001,0],[.036,0],[.050,.03],[.050,.06],[.028,.10],[.026,.118],[.044,.136],[.044,.142],[.001,.130]])
    r.solid(0,0,w,d)})})
  r.stool(X(71.75),1.95,M.teak,.45)
  r.towel(X(72.18),1.6,5.35,A(-pi/2),M.sage)
  // Pictures, sign and clock.
  print(r,X(67.4),1.32,3.72,A(pi/2),.98,.70,[2,1],false);print(r,X(69.1),1.32,.99,0,.78,.70,[3,0,1],false)
  r.sconce(X(67.4),1.95,4.86,A(pi/2),.22);r.sconce(X(70.62),1.95,.99,0,.22)
  shared(r,'treatment3',()=>r.frame(X(72.18),1.9,5.0,A(-pi/2),.8,.5,card('#7a2320','#fbf3df','पंचकर्म',['Please speak softly'])))
  r.clock(X(72.18),2.5,6.9,A(-pi/2))
  box(M.maroon,X(70.02),.004,3.75,1.10,.008,1.80);shared(r,'rug1',()=>fine(r,()=>r.floor(r.picture(1.10,1.80,(c,W,H)=>{c.fillStyle='#6a2230';c.fillRect(0,0,W,H);for(const [k,t,col] of [[.045,.030,'#e9dcc0'],[.045,.006,'#27407e'],[.085,.008,'#e9dcc0'],[.022,.004,'#e9dcc0']]){c.strokeStyle=col;c.lineWidth=W*t;c.strokeRect(W*k,W*k,W*(1-2*k),H-2*W*k)}for(let i=0;i<H;i+=3){c.fillStyle='rgba(0,0,0,.07)';c.fillRect(0,i,W,1)}},1),X(70.02),.0132,3.75,1.10,1.80)));shared(r,'rug2',()=>r.dhurrie(X(69.1),6.6,.7,1.3,'cream'))
  // A leafy herb in a copper pot.
  r.place(X(67.85),1.45,0,()=>{turn(M.copper,0,0,0,[[.001,0],[.09,0],[.095,.015],[.135,.08],[.145,.17],[.13,.26],[.10,.30],[.098,.32],[.125,.345],[.125,.355],[.105,.355],[.09,.33],[.001,.32]]);r.disc(M.soil,0,.325,0,.19);for(let i=0;i<5;i++){const t=i*2.4+.5,q=.03+.035*i,H=1.10-.10*i;tube(M.stalk,[[q*.3*Math.sin(t),.32,q*.3*Math.cos(t)],[q*.8*Math.sin(t),.32+H*.45,q*.8*Math.cos(t)],[q*1.5*Math.sin(t+.3),.32+H*.95,q*1.5*Math.cos(t+.3)]],.006);for(let k=0;k<9;k++){const v=.18+.80*k/8,b=t+.3*v,g=q*(.3+1.2*v);r.leaf('ficus',(k+i)%3?M.frond:M.blade,g*Math.sin(b),.32+H*v*.95,g*Math.cos(b),.20*(1.12-.35*v),k*2.4+i,.65+.45*(1-v))}}r.solid(0,0,.34,.34)})
  r.fan(X(70.1),5.5)
  r.tubeLight(X(67.4),2.75,6.4,A(pi/2));r.tubeLight(X(72.18),2.75,3.3,A(-pi/2))
  suite(r,x0,w,e,z)
 }
 room({id:'treatment',name:'Female Treatment Room',english:'Panchakarma and physiotherapy treatment for women',b:'e',f:0,rect:[67.4,.99,72.18,10.35],stand:[71.0,4.7],look:[68.4,2.6],
  about:'Ayurvedic oil treatment and physiotherapy are given here, with a bath attached. The four treatment rooms for men upstairs are set out in the same way.'},
  treatment({x0:67.4,low:.70,cover:M.sage,drape:M.rose,trim:M.maroon}))

 room({id:'treatment-2',name:'Female Treatment Room 2',english:'Panchakarma and physiotherapy treatment for women',b:'e',f:0,repeat:'treatment',near:8,lazy:true,rect:[72.28,.99,77.06,10.35],stand:[75.89,4.7],look:[73.28,2.6],about:''},treatment({x0:72.28,low:.70,cover:M.sage,drape:M.rose,trim:M.maroon}))
 room({id:'treatment-3',name:'Female Treatment Room 3',english:'Panchakarma and physiotherapy treatment for women',b:'e',f:0,repeat:'treatment',near:8,lazy:true,rect:[77.16,.99,81.94,10.35],stand:[80.76,4.7],look:[78.16,2.6],about:''},treatment({x0:77.16,low:.70,cover:M.sage,drape:M.rose,trim:M.maroon}))

 // The four rooms for men, side by side on the first floor.
 room({id:'treatment-men-1',name:'Male Treatment Room 1',english:'Panchakarma and physiotherapy treatment for men',b:'e',f:1,rect:[67.41,.99,72.18,10.4036],stand:[71.0,4.7],look:[68.4,2.6],
  about:'Ayurvedic oil treatment, a steam bath and physiotherapy are given here, with a bath attached.'},treatment({x0:67.4,w:67.41,e:72.18,z:8.27}))
 room({id:'treatment-men-2',name:'Male Treatment Room 2',english:'Panchakarma and physiotherapy treatment for men',b:'e',f:1,rect:[72.28,.99,77.07,10.4036],stand:[75.89,4.7],look:[73.28,2.6],
  about:'Ayurvedic oil treatment, a steam bath and physiotherapy are given here, with a bath attached.'},treatment({x0:72.28,e:77.07,z:8.27,cover:M.sage}))
 room({id:'treatment-men-3',name:'Male Treatment Room 3',english:'Panchakarma and physiotherapy treatment for men',b:'e',f:1,rect:[77.16,.99,81.94,10.4036],stand:[80.76,4.7],look:[78.16,2.6],
  about:'Ayurvedic oil treatment, a steam bath and physiotherapy are given here, with a bath attached.'},treatment({x0:77.16,z:8.27}))
 room({id:'treatment-men-4',name:'Male Treatment Room 4',english:'Panchakarma and physiotherapy treatment for men',b:'e',f:1,rect:[82.04,.99,86.82,10.4036],stand:[83.22,4.7],look:[85.82,2.6],
  about:'Ayurvedic oil treatment, a steam bath and physiotherapy are given here, with a bath attached.'},treatment({x0:82.04,z:8.27,flip:true,cover:M.sage}))

 room({id:'medical',name:'Medical Shop',english:'Pharmacy that gives out the medicines',b:'e',f:0,rect:[82.04,.99,86.82,10.35],stand:[85.9,2.75],look:[83.0,5.0],
  about:'Patients collect their medicines at the counter, with stock kept on the shelves behind.'},r=>{
  const {M,box,rod,ball,soft,turn,stuff}=r
  // A straight wire between two points.
  const tubeLine=(x0,h0,z0,x1,h1,z1)=>r.shape('wire'+[x1-x0,h1-h0,z1-z0].map(v=>v.toFixed(3)),()=>limb([[0,0,0],[x1-x0,h1-h0,z1-z0]],[[.0035,.0035]],{round:true,side:[0,0,1]}),M.brassy,x0,h0,z0)
  // Stock: brown bottles and white jars in small groups, varied by position.
  const stock=seed=>(h,w,i,gap,z=0)=>{const n=Math.max(2,Math.floor(w/.155));for(let k=0;k<n;k++){const u=-w/2+w*(k+.5)/n+.012*r.luck(k+seed,i,h),q=z+.025*r.luck(k,seed+i,1),s=gap>.27&&(k+i+seed)%3===0?1:gap>.24?1:0;if((k+seed)%9===8)continue;((k*2+i*3+seed)%5<2?jar:flask)(r,u,h,q,s)}}
  // The apothecary's wall, w wide in n bays: cupboards and small drawers with brass knobs below, and shelves of jars under cusped arches with turned columns.
  const apothecary=(x,z,a,w,n,seed)=>r.place(x,z,a,()=>{const {shape,slab}=r,H=2.40,d=.40,D=.32,q=(w-.08)/n,top=H-.14
   box(M.walnut,0,0,-.01,w-.04,.07,d-.04);box(M.teak,0,.07,0,w,1.09,d);box(M.walnut,0,1.16,-d/2+.012,w-.02,H-1.24,.02);r.top(M.teak,0,1.145,.012,w+.03,.028,d+.03,'lipped')
   for(let i=0;i<=n;i++)box(M.teak,-w/2+.04+q*i,1.16,-(d-D)/2,i%n?.028:.05,H-1.24,D);box(M.teak,0,H-.10,-(d-D)/2,w,.04,D);slab(M.teak,0,H-.075,-.02,w+.05,.03,D+.07);slab(M.teak,0,H-.045,-.015,w+.10,.045,D+.12,0,0,.014)
   const m=n*2,p=(w-.05)/m;for(let i=0;i<m;i++){front(r,M.teak,-w/2+.025+p*(i+.5),.085,d/2,p-.010,.46);r.knob(-w/2+.025+p*(i+.5)+(i%2?-1:1)*(p/2-.035),.40,d/2+.012)}
   const k=n*3,e=(w-.05)/k;for(let j=0;j<3;j++)for(let i=0;i<k;i++){const u=-w/2+.025+e*(i+.5),y=.565+j*.193;front(r,M.teak,u,y,d/2,e-.009,.183);r.knob(u,y+.092,d/2+.012)}
   for(let b=0;b<n;b++){const u=-w/2+.04+q*(b+.5),W=q-.03;for(let i=0;i<3;i++){front(r,M.teak,u+W*(i-1)/3,1.178,D/2-.045,W/3-.008,.135);r.knob(u+W*(i-1)/3,1.245,D/2-.033)}box(M.teak,u,1.178,-.055,W,.135,D-.07)
    for(const [j,y] of [1.315,1.64].entries()){slab(M.teak,u,y,-.05,W,.022,D-.03);stock(seed+b*3+j)(y+.022,W-.06,j,j?.30:.29,-.02)}
    shape('apothead'+q.toFixed(2),()=>{const o=W-.10,t=.98;return ringOf([[-q/2+.001,.42],[-q/2+.001,t+.10],[q/2-.001,t+.10],[q/2-.001,.42]],cusped(o,t,.36,5).map(([a,c])=>[a,Math.max(c,.4205)]),.022)},teakCarved,u,top-1.04,D/2-.062);shape('apotline'+q.toFixed(2),()=>{const o=W-.10,t=.98;return ringOf(cusped(o+.035,t+.018,.372,5).map(([a,c])=>[a,Math.max(c,.55)]),cusped(o,t,.36,5).map(([a,c])=>[a,Math.max(c,.5505)]),.012)},M.teak,u,top-1.04,D/2-.040)}
   for(let i=0;i<=n;i++)baluster(r,M.teak,-w/2+.04+q*i,1.172,D/2-.020,.60,.060);r.solid(0,0,w,d)})
  // Counter across the room, with a glass display in its front and the staff way at the east end.
  r.place(83.75,4.1,pi,()=>{const w=3.36,{slab}=r,bays=[-1.68,-.60,.54,1.68]
   box(M.walnut,0,0,-.03,w-.04,.09,.48);box(M.walnut,0,.09,-.245,w,.83,.03);r.slab(marbleB,0,.925,0,w+.06,.052,.66,0,0,.016);inlayRound(r,0,.9775,0,w-.10,.55,.075)
   for(const u of [bays[0]+.02,bays[1],bays[2],bays[3]-.02])slab(M.teak,u,.0,.005,.042,.925,.52);for(const y of [.09,.50])slab(M.teak,0,y,.0,w-.05,.028,.48);slab(M.teak,0,.875,.245,w-.05,.05,.025);slab(M.teak,0,.05,.250,w-.05,.045,.02)
   for(let b=0;b<3;b++){const u=(bays[b]+bays[b+1])/2,W=bays[b+1]-bays[b]-.10;for(const [j,y] of [.118,.528].entries()){const n=Math.round(W/.155);for(let k=0;k<n;k++){const v=u-W/2+W*(k+.5)/n+.01*r.luck(k,b,j),q=.13+.03*r.luck(k,j,b),white=Math.floor((k+b*2+j)/2)%2===0;(white?jar:flask)(r,v,y,q,j?2:(k+b)%3?1:2);if((k+b)%3!==1)(white?flask:jar)(r,v+.03,y,q-.19,1)}}}
   // On the marble: folded cloth with a printed edge, four jars, brass scales and a teak cash box.
   for(let i=0;i<2;i++){r.shape('counterfold',()=>cushion(.40,.30,.050,{c:.022,low:.5,crown:.04}),M.cotton,-1.28,.978+i*.048,-.01,.10);for(const e of [-.118,.118])r.shape('counterband',()=>cushion(.403,.052,.053,{c:.012,low:.5,crown:.03}),M.printM,-1.28+e*.1,.977+i*.048,-.01+e,.10);for(const e of [-.146,-.088,.088,.146])r.shape('counterline',()=>cushion(.404,.006,.0545,{c:.002,low:.5,crown:.03}),M.maroon,-1.28+e*.1,.9765+i*.048,-.01+e,.10)}
   for(let i=0;i<4;i++)jar(r,-.88+i*.20,.978,-.05-.012*(i%2),i>1?2:1)
   r.place(.16,-.02,.15,()=>{turn(M.brassy,0,.978,0,[[.001,0],[.095,0],[.100,.010],[.085,.018],[.080,.030],[.045,.040],[.020,.055],[.014,.075],[.020,.085],[.011,.10],[.010,.36],[.018,.37],[.018,.385],[.010,.40],[.014,.42],[.005,.46],[.001,.48]]);r.shape('scalebeam',()=>limb([[-.20,-.012,0],[-.10,.012,0],[0,.002,0],[.10,.012,0],[.20,-.012,0]],[[.010,.010],[.014,.016],[.020,.024],[.014,.016],[.010,.010]],{side:[0,0,1]}),M.brassy,0,1.345,0)
    for(const s of [-1,1]){for(let i=0;i<3;i++){const t=i*2.09;tubeLine(s*.20,1.333,0,s*.20+.070*Math.sin(t),1.105,.070*Math.cos(t))}turn(M.brassy,s*.20,1.075,0,[[.001,0],[.045,.004],[.074,.024],[.077,.031],[.070,.028],[.042,.010],[.001,.006]])}})
   slab(M.teak,1.08,.978,-.02,.34,.080,.24,.06);slab(M.teak,1.08,1.060,-.02,.352,.030,.252,.06);ball(M.brassy,1.08,1.087,-.02,.018);box(M.brassy,1.072,1.030,.103,.03,.036,.004,.06)
   r.solid(0,-.02,w+.04,.62)})
  r.stool(84.35,4.85,M.teak,.45)
  // Stock round the back of the shop: the drawers and arches on the west wall, two bookcases on the east wall.
  apothecary(82.25,5.98,pi/2,2.96,4,1)
  r.arched(86.64,5.3,-pi/2,1.5,2.45,.34,stock(5),6);r.arched(86.64,6.82,-pi/2,1.5,2.45,.34,stock(8),6)
  // Medicine refrigerator beside it.
  r.place(82.42,7.80,pi,()=>{const {slab}=r,skinM=stuff(0xc4c5c2,{metal:.35,rough:.34});slab(skinM,0,.05,-.02,.68,1.66,.58,0,0,.012);box(M.dark,0,0,-.02,.62,.05,.52);slab(skinM,0,.07,.300,.676,1.05,.05,0,0,.014);slab(skinM,0,1.135,.300,.676,.565,.05,0,0,.014);for(const [h,t] of [[.62,.44],[1.20,.36]])r.shape('fridgepull'+t,()=>limb([[0,0,0],[0,.02,.035],[0,t/2,.040],[0,t-.02,.035],[0,t,0]],[[.018,.012]]),M.chrome,.27,h,.324);r.solid(0,0,.68,.66)})
  // Customer side: chairs, weighing scale, price board and the green cross.
  r.chair(82.34,2.35,pi/2,M.printM);r.chair(82.34,2.95,pi/2,M.printM)
  r.place(82.45,1.42,0,()=>{box(M.white,0,0,0,.4,.09,.46);box(M.black,0,.091,.03,.32,.006,.34);box(M.white,0,.09,-.19,.06,.95,.05);box(M.white,0,1.0,-.17,.22,.17,.07);box(M.screen,0,1.05,-.133,.14,.07,.004);r.solid(0,0,.4,.46)})
  const cross=stuff(0xa8323c,{glow:1.0});r.place(83.35,.99,0,()=>{r.slab(M.white,0,1.85,.015,.62,.62,.025);box(cross,0,2.0,.035,.46,.32,.014);box(cross,0,1.93,.036,.16,.46,.014)})
  r.frame(84.85,1.15,.99,0,1.4,1.0,card('#7a2320','#fbf3df','औषधालय',['Ayurvedic churna     from 40','Herbal oil, 100 ml    from 90','Chyawanprash          from 180','Medicines at cost price']))
  r.clock(86.0,2.6,.99,0)
  r.sign(84.85,2.30,.99,0,'Medical Shop','औषधालय',1.4)
  r.sconce(82.04,1.95,3.05,pi/2,.25)
  bin(r,86.5,3.3,M.steel)
  r.fan(83.1,2.2);r.fan(84.5,6.3)
  r.sconce(82.04,2.52,6.0,pi/2,.30);r.tubeLight(86.82,2.75,4.35,-pi/2)
  suite(r,82.04)
 })

 room({id:'court',name:'Common Lobby',english:'Open entrance court of the clinic',b:'e',f:0,drop:-.45,rect:[67.5,-14.0,79.0,-1.7],stand:[69.5,-7.85],look:[74,-7.85],
  about:'The open court between the clinic wings, where visitors sit under the sky, behind a carved gate, round a tulsi planter.'},r=>{
  const {M,box,rod,ball,turn,tube,stuff}=r
  const {shape,slab}=r,bark=stuff(0x6b4a30,{rough:1}),pond=stuff(0x4c6a4a,{rough:.05}),petals=stuff(0xf1e9dc,{rough:.42,carve:'padma',tile:[.24,.24]})
  // The tulsi planter in the middle, a box of carved marble on one broad step. The gate at the entrance is torana in gate.js.
  r.place(73.3,-7.85,0,()=>{slab(marbleB,0,0,0,1.70,.25,1.70,0,0,.014);slab(marbleB,0,.25,0,.96,.05,.96,0,0,.012);box(marbleC,0,.30,0,.86,.24,.86)
   for(let i=0;i<4;i++)r.place(0,0,i*pi/2,()=>{for(let k=0;k<11;k++)shape('planterpetal',()=>{const e=.034,H=.175;return [limb([[-e,0,0],[-e,H*.55,0],[0,H,0],[e,H*.55,0],[e,0,0]],[[.011,.012]],{side:[0,0,1]}),limb([[0,.02,0],[0,H*.62,.002]],[[.020,.010],[.008,.006]],{n:2})]},marbleB,-.38+k*.076,.325,.433);for(const h of [.302,.520])box(marbleB,0,h,.432,.88,.018,.016)})
   for(let i=0;i<4;i++)r.place(0,0,i*pi/2,()=>slab(marbleB,0,.54,.4275,1.0,.075,.145,0,0,.014));box(M.soil,0,.54,0,.72,.045,.72)
   const H=.95;for(let i=0;i<9;i++){const t=i*2.4,q=.10+.24*((i*5)%9)/9,h=H*(.62+.30*((i*4)%9)/9);tube(bark,[[.03*Math.sin(t),.58,.03*Math.cos(t)],[q*.6*Math.sin(t),.58+h*.45,q*.6*Math.cos(t)],[q*1.2*Math.sin(t+.2),.58+h*.92,q*1.2*Math.cos(t+.2)]],.009)
     for(let k=0;k<8;k++){const v=.28+.70*k/7,g=q*(.2+1.0*v),b=t+.2*v;r.leaf('sprig',(k+i)%3?M.frond:M.blade,g*Math.sin(b),.56+h*v*.92,g*Math.cos(b),.24*(1.1-.25*v),k*2.4+i,.35+.75*(1-v))}}
   for(let i=0;i<26;i++){const t=i*2.4,q=.32*Math.sqrt((i+.5)/26);r.leaf('ficus',i%2?M.leaf:M.blade,q*1.05*Math.sin(t),.578,q*1.05*Math.cos(t),.10,t,.9)}r.solid(0,0,1.70,1.70)})
  // Two wide brass bowls with water lilies in front of it.
  for(const s of [-1,1])r.place(72.62,-7.85+s*1.28,s,()=>{turn(M.brassy,0,.05,0,[[.001,0],[.17,0],[.24,.03],[.315,.10],[.335,.16],[.320,.205],[.290,.225],[.290,.235],[.345,.255],[.350,.265],[.340,.272],[.285,.262],[.275,.20],[.001,.19]]);for(let k=0;k<3;k++){const t=k*2.094;ball(M.brassy,.17*Math.sin(t),0,.17*Math.cos(t),.075,.075)}for(let k=0;k<22;k++){const t=k*2*pi/22;shape('urlipetal',()=>limb([[0,0,0],[0,.045,.026],[0,.085,.030]],[[.030,.008],[.042,.010],[.008,.006]]),M.brassy,.262*Math.sin(t),.10,.262*Math.cos(t),t)}
   r.disc(pond,0,.272,0,.56);for(let k=0;k<11;k++){const t=k*2.4,q=.215*Math.sqrt((k+.3)/11);shape('lilypad',()=>{const g=new T.CircleGeometry(.062,14,.25,5.8);g.rotateX(-pi/2);return g},k%3?M.blade:M.frond,q*Math.sin(t),.2745+k*.0006,q*Math.cos(t),t*1.7)}
   for(const [u,v] of [[.09,.05],[-.11,-.07]])for(let k=0;k<9;k++)shape('lilypetal',()=>limb([[0,0,0],[0,.020,.018],[0,.042,.024]],[[.004,.003],[.015,.004],[.003,.002]]),M.white,u,.278,v,k*pi*2/9*(k<5?1:1.1),k<5?.35:0);r.solid(0,0,.62,.62)})
  // Four trees in round beds, each inside a broad ring of white marble to sit on, with a carved edge and brackets under it.
  for(const [i,[x,z]] of [[70.5,-11.4],[70.5,-4.35],[76.4,-11.4],[76.4,-4.35]].entries())r.place(x,z,0,()=>{
   shape('treeseat',()=>new T.LatheGeometry([[.74,.40],[1.27,.40],[1.285,.41],[1.29,.44],[1.28,.462],[1.265,.468],[.76,.468],[.745,.462],[.74,.45],[.74,.40]].map(q=>new T.Vector2(...q)),FINE?56:28),marbleB);shape('treeband',()=>new T.LatheGeometry([[1.225,.315],[1.245,.32],[1.25,.36],[1.245,.40]].map(q=>new T.Vector2(...q)),FINE?56:28),marbleB);shape('treedrum',()=>new T.LatheGeometry([[1.02,0],[1.02,.06],[.98,.075],[.98,.40]].map(q=>new T.Vector2(...q)),FINE?56:28),marbleB)
   for(let k=0;k<40;k++){const t=k*pi/20;shape('treescallop',()=>limb([[-.075,.0,0],[-.045,.045,0],[0,.060,0],[.045,.045,0],[.075,0,0]],[[.010,.012]],{side:[0,0,1]}),marbleB,1.246*Math.sin(t),.328,1.246*Math.cos(t),t)}
   for(let k=0;k<8;k++){const t=k*pi/4+pi/8;r.place(1.10*Math.sin(t),1.10*Math.cos(t),t,()=>{slab(marbleB,0,0,.02,.20,.05,.30);shape('treebracket',()=>limb([[0,.04,.075],[0,.16,.045],[0,.26,.07],[0,.345,.125]],[[.17,.16],[.15,.13],[.16,.17],[.18,.10]]),marbleB);r.foot(0,.06,.2,.26)})}
   r.disc(M.soil,0,.45,0,1.50);r.solid(0,0,2.5,1.10);r.solid(0,0,1.10,2.5);r.solid(0,0,1.86,1.86)
   // Trunk, boughs and a loose crown in clumps.
   shape('courttrunk',()=>limb([[0,0,0],[.03,.45,.02],[-.02,.95,.0],[.02,1.30,.02]],[[.15,.15],[.10,.10],[.088,.088],[.10,.10]],{round:true}),bark,0,.42,0,i*1.3)
   const N=FINE?9:6;for(let k=0;k<N;k++){const t=k*2.4+i,h=1.28+k*.05;shape('bough'+k%3,()=>limb([[0,0,0],[0,.32,.16+.04*(k%3)],[.03,.62,.44],[0,.80,.66]],[[.055,.055],[.036,.036],[.022,.022],[.010,.010]],{round:true}),bark,0,h,0,t)
    const cx=.60*Math.sin(t)*(k%3?1:.35),cz=.60*Math.cos(t)*(k%3?1:.35),cy=2.12+.34*((k*4)%N)/N+(k%3?0:.24),L=FINE?26:12
    for(let e=0;e<L;e++){const u=1-2*(e+.5)/L,b=e*2.4+k,q=Math.sqrt(1-u*u),g=.40+.10*((e*5)%7)/7;r.leaf('sprig',(e+k)%4?M.frond:M.blade,cx+g*q*Math.sin(b),cy+u*.32,cz+g*q*Math.cos(b),.34+.08*((e*3)%5)/5,b,.95-.75*u)}}
   for(let k=0;k<(FINE?60:26);k++){const t=k*2.4,q=.68*Math.sqrt((k+.8)/60*(FINE?1:2.2));if(q>.70)continue;r.leaf(k%3?'ficus':'sprig',k%2?M.leaf:M.frond,q*Math.sin(t),.445,q*Math.cos(t),.13+.05*(k%3),t,.75)}
   {const t=i%2?2.6:.5;for(let k=0;k<(FINE?15:8);k++){const b=k*2.4,q=(k+.5)/15;r.leaf('areca',k%3?M.blade:M.frond,.40*Math.sin(t)+.03*Math.sin(b),.44,.40*Math.cos(t)+.03*Math.cos(b),.72*(1.1-.25*q),b,.15+.80*q)}}})
  // Potted palms at the corners.
  for(const [x,z] of [[69.2,-13.55],[69.2,-2.15],[78.5,-13.3],[78.5,-2.4]])r.palm(x,z,1.55)
 })

 // The open gallery between the waiting hall and the stair: a painted panel of medicinal herbs over a marble bench. It stays out of the list of rooms.
 room({id:'clinic-gallery',name:'Gallery',english:'Gallery of the clinic',b:'e',f:0,repeat:'gallery',seal:true,rect:[80.66,-16.5688,86.82,-10.88],stand:[81.5,-15.5],look:[83.5,-3],about:''},r=>{
  const {M,box,slab,shape}=r
  r.place(84.62,-10.88,pi,()=>{const w=2.30,h=1.04,y=1.26;for(const s of [-1,1]){slab(M.pink,s*(w/2+.018),y-.036,.016,.036,h+.072,.032);slab(M.pink,0,s<0?y-.036:y+h,.016,w+.07,.036,.032)}
   shared(r,'gallerypanel',()=>fine(r,()=>r.wall(r.picture(w,h,(c,W,H)=>{c.fillStyle='#ecdfc3';c.fillRect(0,0,W,H);c.strokeStyle='#7a2430';c.lineWidth=H*.020;c.strokeRect(H*.035,H*.035,W-H*.07,H*.93);c.lineWidth=H*.008;const e=H*.085,q=H*.17,l=W-e,b=H-e;c.beginPath();c.moveTo(e+q,e);c.quadraticCurveTo(W*.25,e*1.05,W*.42,e);c.quadraticCurveTo(W*.46,e,W*.47,e*1.7);c.quadraticCurveTo(W*.5,e*2.6,W*.53,e*1.7);c.quadraticCurveTo(W*.54,e,W*.58,e);c.lineTo(l-q,e);c.quadraticCurveTo(l-q,e+q*.6,l-q*.4,e+q*.6);c.quadraticCurveTo(l,e+q*.6,l,e+q*1.4);c.lineTo(l,b-q*1.4);c.quadraticCurveTo(l,b-q*.6,l-q*.4,b-q*.6);c.quadraticCurveTo(l-q,b-q*.6,l-q,b);c.lineTo(e+q,b);c.quadraticCurveTo(e+q,b-q*.6,e+q*.4,b-q*.6);c.quadraticCurveTo(e,b-q*.6,e,b-q*1.4);c.lineTo(e,e+q*1.4);c.quadraticCurveTo(e,e+q*.6,e+q*.4,e+q*.6);c.quadraticCurveTo(e+q,e+q*.6,e+q,e);c.stroke()
     const leaf=(x,y,t,L)=>{c.save();c.translate(x,y);c.rotate(t);c.fillStyle='#27407e';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(L*.3,-L*.5,0,-L);c.quadraticCurveTo(-L*.3,-L*.5,0,0);c.fill();c.restore()};for(const [x,y,t] of [[e*.8,e*.8,pi*.75],[W-e*.8,e*.8,-pi*.75],[e*.8,H-e*.8,pi/4],[W-e*.8,H-e*.8,-pi/4],[W/2,e*1.6,0]])for(const [d,L] of [[-.55,.8],[0,1],[.55,.8]])leaf(x,y,t+d,H*.105*L)
     ;[1,0,4,3].forEach((k,i)=>herb(c,W*(.20+.20*i),H*.85,H*[.66,.62,.70,.58][i],k))}),0,y,.012,w,h)))
   for(const s of [-1,1])r.sconce(s*1.52,1.86,0,0,.26)
   // Small flowers of inlay in the marble under it.
   for(const u of [-1.3,0,1.3])for(let k=0;k<4;k++)shape('galleryflower',()=>petal(.085,.045),k%2?M.maroonS:M.indigoS,u,.62,.0125,0,0,k*pi/2)
   r.place(0,.32,0,()=>{shape('gallerybench',()=>board(2.5,.46,.08,{c:.012,r:.012}),marbleB,0,.40,0);for(const s of [-1,1]){slab(marbleB,s*1.06,0,0,.26,.05,.42);slab(marbleB,s*1.06,.05,0,.20,.35,.36);shape('gallerycorbel',()=>limb([[0,.24,0],[-.06,.33,0],[-.17,.385,0]],[[.28,.07],[.28,.08],[.28,.03]],{side:[0,0,1]}),marbleB,s*.97,0,0,s>0?0:pi);r.foot(s*1.06,0,.24,.40)}r.solid(0,0,2.5,.46)})})
  r.planter(81.0,-14.75,pi/2,.9,.36)
  r.fan(82.6,-12.6)
 })
}
