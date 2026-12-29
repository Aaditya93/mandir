// ---- The staircase from the forecourt to the ship's door, at the client's request: one curved flight, 17 ft long along its middle. It leaves the door straight towards the main gate and bends towards the bow, so that one turns to the right on the way up.
// The client first had it along the ship, then straight with a landing, then straight without one, and then asked for the curved staircase of a picture:
// white marble steps with flowers in coloured stone laid into every riser, a railing of black iron scrolls with gold leaves, and a wooden handrail that ends in a scroll over a wide, round first step.
// Real metres from the ground; the sizes are APPROACH (carve.mjs), shared with the walking rules (outerStep in walk.js). A place on the flight is given as (s, off): metres down along its middle line from the door, and metres outward from that line.
// The lower half of the flight is solid and the upper half is open below, so that the mountain and the lake show under it. An engineer must check it.
{
 const {x:X,top:TOP_,rise:R,count:N,tread:G,half:H,z1:Z1,radius:RC,cx:CX}=APPROACH,run=(N-1)*G,IN=H-.18,RAIL=H-.09,nose=x=>TOP_-x*R/G,BED=-.02,FIRST=TOP_-(N-1)*R // BED: the solid parts reach into the paving, which lies at -.012. FIRST: the top of the first step.
 const slab=(p,q,y0,y1,z0,z1,m)=>box((p+q)/2,(y0+y1)/2,(z0+z1)/2,Math.abs(q-p),y1-y0,z1-z0,m)
 // From (s, height, off) to the world. bent does it for a whole piece drawn along a straight flight.
 const at=(s,y,off)=>{const a=s/RC,q=RC+off;return [CX-q*Math.cos(a),y,Z1+q*Math.sin(a)]}
 const bent=(g,off)=>{const o=g.clone(),p=o.attributes.position,n=o.attributes.normal;for(let i=0;i<p.count;i++){const a=p.getX(i)/RC,c=Math.cos(a),d=Math.sin(a),u=n.getX(i),w=n.getZ(i);p.setXYZ(i,...at(p.getX(i),p.getY(i),off+p.getZ(i)));n.setXYZ(i,u*d-w*c,n.getY(i),u*c+w*d)}o.userData.part=g.userData.part;return o}
 const live=(color,o={})=>{const m=new T.MeshStandardMaterial({color,...o});blooms.push(m);return m}
 const ironM=live(0x1b1a1d,{metalness:.35,roughness:.42}),leafGoldM=live(0xd49a38,{metalness:.6,roughness:.33,side:T.DoubleSide}),railM=live(0x7a4526,{roughness:.34})
 leafGoldM.userData.skin='gilt'
 // The inlay: five designs of a vine that mirrors itself about a lotus, one under the other in one picture. Only the coloured stones are drawn; the marble of the riser shows between them.
 const ART=5,PW=2048,PH=152,PANEL=1.68,TALL=.125
 const inlay=texture(PW,PH*ART,c=>{
  const BLUE=['#141f52','#2c4189'],RED=['#4d141c','#7d2a2f'],OCHRE=['#6e421d','#a06f36'],SAGE=['#465a4c','#728672'],LINE='#3c2a24'
  const petal=(l,w,[a,b])=>{for(const [s,f] of [[-1,a],[1,b]]){c.fillStyle=f;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(s*w,-l*.25,s*w*.9,-l*.7,0,-l);c.closePath();c.fill()}c.strokeStyle=LINE;c.lineWidth=1.6;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w,-l*.25,-w*.9,-l*.7,0,-l);c.bezierCurveTo(w*.9,-l*.7,w,-l*.25,0,0);c.stroke()}
  const at=(x,y,a,f)=>{c.save();c.translate(x,y);c.rotate(a);f();c.restore()}
  const leaf=(x,y,a,l)=>at(x,y,a,()=>petal(l,l*.34,SAGE))
  const lotus=(x,y,l,one,two)=>at(x,y,0,()=>{for(const s of [-1,1])at(0,0,s*2.05,()=>petal(l*.62,l*.2,SAGE));for(const [t,k,p] of [[1.45,.82,one],[1.0,.92,two],[.52,1,one]])for(const s of [-1,1])at(0,0,s*t,()=>petal(l*k,l*.23,p));petal(l*1.08,l*.25,two)})
  const star=(x,y,l,p)=>at(x,y,0,()=>{for(let i=0;i<7;i++)at(0,0,i*2*pi/7,()=>petal(l,l*.34,p));c.fillStyle=OCHRE[1];c.beginPath();c.arc(0,0,l*.17,0,7);c.fill()})
  const bud=(x,y,a,l,p)=>at(x,y,a,()=>{for(const s of [-1,1])at(0,0,s*.5,()=>petal(l*.86,l*.26,p));petal(l,l*.26,p);at(0,2,2.5,()=>petal(l*.4,l*.13,SAGE));at(0,2,-2.5,()=>petal(l*.4,l*.13,SAGE))})
  const line=(l,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();l.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
  const vine=(l,w,col)=>{line(l,w+2.6,LINE);line(l,w,col)}
  // [centre flower, its two colours, side flowers along the vine, colour of the vine]
  const designs=[[lotus,BLUE,BLUE,[RED,BLUE,BLUE],SAGE[0]],[lotus,RED,OCHRE,[BLUE,RED,BLUE],OCHRE[0]],[lotus,BLUE,RED,[OCHRE,RED,BLUE],SAGE[0]],[lotus,OCHRE,RED,[RED,BLUE,RED],OCHRE[0]],[lotus,RED,RED,[BLUE,OCHRE,BLUE],SAGE[0]]]
  designs.forEach(([middle,one,two,side,stem],n)=>{
   c.save();c.beginPath();c.rect(0,n*PH,PW,PH);c.clip();c.translate(PW/2,(n+.5)*PH)
   c.strokeStyle='#4b362d';c.lineWidth=5;c.strokeRect(-PW/2+5,-PH/2+5,PW-10,PH-10)
   const flip=n%2?-1:1,wave=x=>flip*32*Math.sin((x-40)/280*pi)
   for(const s of [-1,1]){c.save();c.scale(s,1)
    // Each bend of the vine throws a curl to its hollow side, with a flower in its heart.
    for(let i=0;i<3;i++){
     const x=180+i*280,up=flip*(i%2?-1:1),l=[];for(let j=0;j<=40;j++){const t=j/40,a=-2.6+t*5.6,r=44*(1-.62*t);l.push([x+20+r*1.25*Math.cos(a),up*(-4+r*Math.sin(a))])}
     vine(l,5,stem);leaf(x-62,wave(x-62),up>0?2.4:.7,46);leaf(x+96,wave(x+96),up>0?.9:2.2,46);leaf(x+48,up*34,up>0?1.2:1.9,30)
    }
    const l=[];for(let x=40;x<=900;x+=6)l.push([x,wave(x)])
    for(let j=1;j<=30;j++){const t=j/30,a=(1-t)*0-pi/2+t*5.2,r=42*(1-.7*t);l.push([912+r*Math.cos(a),wave(900)+flip*0+(r*Math.sin(a)+42)*(wave(900)>0?-1:1)*1])}
    vine(l,7,stem)
    for(let i=0;i<3;i++){const x=200+i*280,up=flip*(i%2?-1:1);if((i+n)%2)star(x,up*-4,41,side[i]);else lotus(x,up*-4+18,38,side[i],side[(i+1)%3])}
    for(let i=0;i<3;i++){const x=62+i*280;bud(x+42,wave(x+42)*.2-flip*(i%2?-1:1)*34,flip*(i%2?-1:1)>0?.5:2.6,36,i%2?OCHRE:side[(i+1)%3]);leaf(x+150,wave(x+150),flip*(i%2?-1:1)>0?1.9:1.2,42);leaf(x+205,wave(x+205),flip*(i%2?-1:1)>0?.8:2.3,42);if(i<2)bud(x+250,wave(x+250)*.2+flip*(i%2?-1:1)*30,i%2?.4:2.7,30,RED)}
    c.restore()}
   middle(0,30,82,one,two);c.restore()
  })
  // The grain of cut stone.
  c.globalCompositeOperation='source-atop';for(let i=0;i<9000;i++){c.fillStyle=i%2?'rgba(255,250,240,.10)':'rgba(20,10,8,.10)';c.fillRect(Math.random()*PW,Math.random()*PH*ART,3+Math.random()*9,2)}
 })
 const inlaidM=live(0xffffff,{map:inlay,roughness:.3,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
 // The steps: one wedge, set again and again round the middle of the bend. `over` is how far its front edge stands out.
 const wedge=(half,over)=>{const a=G/RC,q=[[RC+half,0],[RC-half,0],[RC-half,a],[RC+half,a]].map(([r,f])=>new T.Vector2(-r*Math.cos(f)+(f?over*Math.sin(f):0),-(r*Math.sin(f)+(f?over*Math.cos(f):0)))),g=new T.ExtrudeGeometry(new T.Shape(q),{depth:1,bevelEnabled:false});g.rotateX(-pi/2);g.rotatedUp=g.shown=true;return g}
 const bodyG=wedge(H-.06,0),treadG=wedge(IN+.02,.014),noseG=new T.LatheGeometry([[.02,-.5],[.02,.5]].map(q=>new T.Vector2(...q)),10);noseG.rotateZ(pi/2)
 box(X,(TOP_-R+TOP_-.05)/2,Z1-.02,2*IN,R-.05,.04,mar)
 for(let k=1;k<N;k++){const a=(k-1)*G/RC,f=k*G/RC,y=TOP_-k*R,y0=k>N/2?BED:y-.30,p=at(k*G,y-.02,0);instance(bodyG,mar,CX,y0,Z1,1,y-.04-y0,1,a);instance(treadG,mar,CX,y-.04,Z1,1,.04,1,a);instance(noseG,mar,p[0]+.014*Math.sin(f),p[1],p[2]+.014*Math.cos(f),2*IN,1,1,f)}
 // The panels, one on each riser.
 {const pos=[],nor=[],uv=[];for(let k=0;k<N;k++){const x=k*G+.008,y1=TOP_-k*R-.049,y0=y1-TALL,w=PANEL/2,n=k%ART,v0=1-(n+1)/ART,v1=1-n/ART
  for(const [z,y,u,v] of [[w,y0,0,v0],[-w,y0,1,v0],[-w,y1,1,v1],[w,y0,0,v0],[-w,y1,1,v1],[w,y1,0,v1]]){pos.push(x,y,z);nor.push(1,0,0);uv.push(u,v)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.userData.part='stair inlay';instance(bent(g,0),inlaidM,0,0,0)}
 // A marble curb on each side carries the railing and hides the ends of the steps. Along the lower half it stands on the ground.
 // sweep draws a bar along the bend between the offsets o0 and o1; `list` holds its places as [s, bottom, top].
 const sweep=(o0,o1,list)=>{const pos=[],uv=[],nor=[],len=list.at(-1)[0]-list[0][0],tall=list[0][2]-list[0][1],wide=o1-o0,round=2*(tall+wide)
  let v0=0;const strip=(size,edge,normal)=>{const v1=v0+size/round;for(let i=1;i<list.length;i++){const p=list[i-1],q=list[i];if(q[0]-p[0]<1e-6)continue
    const [a,b]=edge(p),[c,d]=edge(q),U=(p[0]-list[0][0])/len,V=(q[0]-list[0][0])/len,put=(e,t,u,v)=>{pos.push(...at(t[0],e[0],e[1]));uv.push(u,v);const f=t[0]/RC,[y,o,l]=normal;nor.push(-o*Math.cos(f)+l*Math.sin(f),y,o*Math.sin(f)+l*Math.cos(f))}
    put(a,p,U,v0);put(d,q,V,v1);put(b,p,U,v1);put(a,p,U,v0);put(c,q,V,v0);put(d,q,V,v1)}
   v0=v1}
  const l=Math.hypot(R,G),up=[G/l,0,R/l];strip(wide,([,,y])=>[[y,o1],[y,o0]],up);strip(tall,([,b,t])=>[[t,o0],[b,o0]],[0,-1,0]);strip(wide,([,b])=>[[b,o0],[b,o1]],up.map(v=>-v));strip(tall,([,b,t])=>[[b,o1],[t,o1]],[0,1,0])
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.type='LoftGeometry';g.metres=[len,round];return g}
 {const b=10*G,a=18*G,places=(p,q,n)=>Array.from({length:n+1},(_,i)=>p+(q-p)*i/n)
  for(const z of [-RAIL,RAIL]){instance(sweep(z-.09,z+.09,places(0,b,30).map(x=>[x,nose(x)-.5,nose(x)+.07])),mar,0,0,0);instance(sweep(z-.09,z+.09,places(b,a,24).map(x=>[x,BED,nose(x)+.07])),mar,0,0,0)
   // Two mouldings along its face, with a row of long beads between them.
   const o=z+Math.sign(z)*.095;for(const v of [-.10,-.32])instance(sweep(o-.02,o+.02,places(.10,16.8*G,54).map(x=>[x,nose(x)+v-.018,nose(x)+v+.018])),mar,0,0,0)
   for(const i of places(0,1,30).slice(0,-1)){const x=.18+i*(16.6*G-.18),l=(16.6*G-.18)/30*(RC+z)/RC,f=x/RC,p=at(x,nose(x)-.21,o-Math.sign(z)*.004);instance(smooth,mar,...p,l*.34,.055,.034,f-pi/2,-Math.atan(R/G*RC/(RC+z)))}}}
 // The first step is wider than the flight and round at both ends, with a block for the foot of the railing. It is drawn from its front edge back; a step is deeper on the outside of the bend.
 {const c=18.5*G,e=1.32,round=new T.LatheGeometry([[0,-.5],[.96,-.5],[1,-.46],[1,.46],[.96,.5],[0,.5]].map(q=>new T.Vector2(...q)),32),low=FIRST-.04,F=19*G
  squeeze=new T.Matrix4().makeRotationY(F/RC-pi/2).setPosition(...at(F,0,0))
  for(const s of [-1,1]){const deep=G*(RC+s*1.2)/RC,p=s*(H-.06),q=s*e,z0=Math.min(p,q),z1=Math.max(p,q)
   slab(-deep,0,BED,low,z0,z1,mar);slab(-deep,.02,low,FIRST,z0,z1,mar);instance(round,mar,-deep/2,(low+BED)/2,q,deep/2,low-BED,deep/2);instance(round,mar,-deep/2,FIRST-.02,q,deep/2+.02,.04,deep/2+.02)
   box(-deep/2-.005,(FIRST+.45)/2,s*(IN+.13),deep-.03,.45-FIRST,.26,mar);box(-deep/2-.005,.465,s*(IN+.14),deep,.03,.28,mar)
   const [x,,z]=at(c,0,s*(e+.03));stop(x,z,.36,.36)}
  squeeze=null}
 // The railing: iron scrolls between uprights, drawn for one bay as [along, above the line of the steps] and sheared to the slope. A bay looks the same turned upside down.
 {
  const x0=.1,x1=18.5*G,BAYS=6,W=(x1-x0)/BAYS,LOW=.14,HIGH=.93,mid=(LOW+HIGH)/2,iron=[],gold=[]
  const curl=(cx,cy,r,a,turn)=>Array.from({length:23},(_,i)=>{const t=i/22,q=.026+(r-.026)*t,f=a-turn*(1-t);return [cx+q*Math.cos(f),cy+q*Math.sin(f)]})
  const tube=(l,r,to,n=l.length*2)=>{const g=new T.TubeGeometry(new T.CatmullRomCurve3(l.map(([x,y])=>new T.Vector3(x,y,0))),n,r,6),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,...to(p.getX(i),p.getY(i),p.getZ(i)));g.computeVertexNormals();iron.push(g)}
  // An acanthus leaf with cut edges, hollow along its rib, on both faces of the railing.
  const leaf=(x,y,a,l,to)=>{for(const f of [-1,1]){const n=40,pos=[],idx=[];for(let i=0;i<=n;i++){const t=i/n,cut=t*5%1,w=l*.30*Math.pow(Math.sin(pi*Math.min(1,.10+.90*t)),.8)*(cut<.75?.55+.45*cut/.75:1-.45*(cut-.75)/.25),bend=.30*l*t*t;for(const [s,z] of [[-1,.012],[-.5,.022],[0,.014],[.5,.022],[1,.012]]){const u=s*w+bend,v=l*t+Math.abs(s)*w*.6;pos.push(...to(x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a),f*(z+.03*t*t)))}}
   for(let i=0;i<n;i++)for(let j=0;j<4;j++){const p=i*5+j;f>0?idx.push(p,p+1,p+6,p,p+6,p+5):idx.push(p,p+6,p+1,p,p+5,p+6)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();gold.push(g)}}
  const plain=(x,y,z)=>[x,y,z],slope=(x,y,z)=>[x,nose(x)+y,z],bar=(a,b,r)=>{const g=new T.BoxGeometry(r,b-a,r);return g}
  for(const v of [LOW,HIGH])tube([[x0,v],[(x0+x1)/2,v],[x1,v]],.013,slope,60)
  for(let b=0;b<=BAYS;b++){const x=x0+b*W,r=b===BAYS||!b?.042:.022,lo=b===BAYS?.47:nose(x)+.05,hi=nose(x)+.97,g=bar(lo,hi,r);g.translate(x,(lo+hi)/2,0);iron.push(g)}
  const big=[...curl(.30*W,LOW+.2,.17,-.35,2.5*pi),[.5*W-.004,mid-.09],[.5*W,mid]],small=[...curl(.235*W,HIGH-.13,.095,0,-2.3*pi),[.38*W,HIGH-.27],[.47*W,mid+.03]]
  for(let b=0;b<BAYS;b++)for(const s of [1,-1]){
   const to=(x,y,z)=>slope(x0+b*W+(s>0?x:W-x),s>0?y:2*mid-y,z)
   tube(big,.0125,to);tube(small,.0095,to)
   leaf(.49*W,mid-.02,-.35,.23,to);leaf(.36*W,HIGH-.22,.5,.14,to);leaf(.115*W,LOW+.15,.15,.19,to)
   for(const [x,y,r] of [[.30*W,LOW+.2,.03],[.235*W,HIGH-.13,.024]]){const g=new T.SphereGeometry(r,10,7);g.translate(...to(x,y,0));gold.push(g)}
  }
  // In front of the last upright a leaf climbs to the scroll of the handrail.
  leaf(x1+.035,.50,-.12,.30,plain);leaf(x1+.03,.72,-.05,.24,plain)
  const whole=(l,part)=>{const g=joined(l);g.userData.part=part;return g},ironG=whole(iron,'stair iron'),goldG=whole(gold,'stair gold')
  // The handrail, rounder than it is high. Its foot rolls in under itself.
  const p=x1+.02,py=nose(p)+.985,r0=.115,f0=pi/2+Math.atan2(-R,G),cx=p-r0*Math.cos(f0),cy=py-r0*Math.sin(f0),l=[];for(let i=0;i<14;i++){const x=.02+(p-.02)*i/14;l.push([x,nose(x)+.985])}
  for(let i=0;i<=34;i++){const t=i/34,q=r0*(1-.78*t),f=f0-t*3.3*pi;l.push([cx+q*Math.cos(f),cy+q*Math.sin(f)])}
  const rail=new T.TubeGeometry(new T.CatmullRomCurve3(l.map(([x,y])=>new T.Vector3(x,y,0)),false,'centripetal'),220,.033,12);rail.scale(1,1,1.2);rail.computeVertexNormals()
  const heart=new T.CylinderGeometry(.05,.05,.10,20);heart.rotateX(pi/2);heart.translate(cx,cy,0);const cap=new T.SphereGeometry(.038,14,10);cap.translate(l[0][0],l[0][1],0);const railG=whole([rail,heart,cap],'stair handrail')
  for(const z of [-RAIL,RAIL]){instance(bent(ironG,z),ironM,0,0,0);instance(bent(goldG,z),leafGoldM,0,0,0);instance(bent(railG,z),railM,0,0,0)}
 }
}
