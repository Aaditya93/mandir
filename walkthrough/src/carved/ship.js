// ---- The marble ship, after the client's reference picture: a smooth veined hull with ribbed loops and long oars in relief,
// a lion medallion amidships, a base of carved waves, a pair of swans at the bow and a swept stern.
// The solid hull (course() in carve.mjs) carries it and keeps the stair hall clear; everything here is a skin over it.
// Its colours are the ones of the buildings round it: white marble, the sandstone of their carved bands, the peacock green of the doors,
// the indigo of the painted ceilings and brass.
// Pieces are gathered into one mesh for each colour (ink). Each piece takes its own patch of the mesh's share of the light atlas.
function carving(){
 const all=[]
 return {
  ink:hullM,
  // f(a,b) gives a point for a and b from 0 to 1; w and h are its size in metres; out(a,b) is a point just outside it.
  patch(f,nu,nv,w,h,out,closed=false){
   const p=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)p.push(f(i/nu,j/nv))
   const V=q=>new T.Vector3(...q),mu=Math.floor(nu/2),mv=Math.floor(nv/2),c=V(p[mv*(nu+1)+mu]),n=V(p[mv*(nu+1)+mu+1]).sub(c).cross(V(p[(mv+1)*(nu+1)+mu]).sub(c)),flip=n.dot(V(out(mu/nu,mv/nv)).sub(c))<0
   all.push({m:this.ink,p,nu,nv,flip,closed,W:Math.max(4,Math.ceil(w/.1)),H:Math.max(3,Math.ceil(h/.1))})
  },
  done(width=900){for(const m of new Set(all.map(e=>e.m)))this.mesh(m,width,all.filter(e=>e.m===m))},
  mesh(m,width,list){
   let x=0,y=0,row=0;for(const e of [...list].sort((a,b)=>b.H-a.H)){if(e.W>width-2)e.W=width-2;if(x+e.W+2>width){x=0;y+=row;row=0}e.x=x+1;e.y=y+1;x+=e.W+2;row=Math.max(row,e.H+2)}
   const even=v=>2*Math.ceil(v/2),W=even(y?width:x),H=even(y+row),metres=t=>t<=300?(t-.5)*.1:(t-.5)*.16;if(H>240)throw Error('Ship patches do not fit: '+H)
   const pos=[],nor=[],uv=[],idx=[]
   for(const e of list){
    const base=pos.length/3,w=e.nu+1,f=[];for(let j=0;j<e.nv;j++)for(let i=0;i<e.nu;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;f.push(...(e.flip?[a,c,b,b,c,d]:[a,b,c,b,d,c]))}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(e.p.flat(),3));g.setIndex(f);g.computeVertexNormals();const n=g.attributes.normal
    if(e.closed)for(let i=0;i<w;i++){const l=e.nv*w+i,s=new T.Vector3(n.getX(i)+n.getX(l),n.getY(i)+n.getY(l),n.getZ(i)+n.getZ(l)).normalize();n.setXYZ(i,...s.toArray());n.setXYZ(l,...s.toArray())}
    for(const v of e.p)pos.push(...v);nor.push(...n.array);for(let j=0;j<=e.nv;j++)for(let i=0;i<w;i++)uv.push((e.x+.5+(e.W-1)*i/e.nu)/W,(e.y+.5+(e.H-1)*j/e.nv)/H)
    for(const i of f)idx.push(base+i)
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.type='LoftGeometry';g.metres=[metres(W),metres(H)]
   const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;scene.add(o)
  }
 }
}
// Grey and gold veins that run through the block, so they pass from one piece to the next.
hullM.userData.paint=`{vec3 p=wPos*.5;p+=.9*sin(p.yzx*1.3+vec3(0.,2.1,4.2));p+=.5*sin(p.zxy*2.6+1.7);p+=.24*sin(p.yzx*5.7);p+=.1*sin(p.zxy*13.);
 float px=length(fwidth(wPos)),v=1.-abs(sin(p.x*.9+p.y*1.5+p.z*.7)),w=1.-abs(sin(p.x*1.9-p.y*1.2+p.z*2.3+1.)),q=.5+.5*sin(p.z*.8+p.x*.5+2.);
 float soft=smoothstep(.62,1.,v)*.56*q+smoothstep(.80,1.,w)*.20*(1.-q),fine=smoothstep(.93,1.,v)*.95*(.35+.65*q)+smoothstep(.955,1.,w)*.55*(1.-.6*q);
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.40,.29,.16),vec3(.27,.25,.23),.5+.5*sin(p.y*1.7+p.x)),clamp(soft+fine*clamp(.06/px,.5,1.),0.,.8));}`
{
 // The hull's surface. u is the distance along the deck's edge from amidships (bow positive), s the side, y the height, out the distance off the hull.
 const N=720,rim=Array.from({length:N+1},(_,i)=>{const x=22.7-21.8*Math.cos(pi*i/N);return [x,beam(x)]}),run=[0];for(let i=1;i<=N;i++)run.push(run[i-1]+Math.hypot(rim[i][0]-rim[i-1][0],rim[i][1]-rim[i-1][1]))
 const mid=run[N/2],U0=-mid,U1=run[N]-mid,limit=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=limit(t,0,1);return t*t*(3-2*t)}
 const edgeAt=u=>{const v=limit(u+mid,0,run[N]);let a=0,b=N;while(b-a>1){const m=a+b>>1;if(run[m]<=v)a=m;else b=m}const t=(v-run[a])/(run[b]-run[a]||1),A=Math.max(0,a-3),B=Math.min(N,b+3),dx=rim[B][0]-rim[A][0],dz=rim[B][1]-rim[A][1],l=Math.hypot(dx,dz);return {x:mix(rim[a][0],rim[b][0],t),z:mix(rim[a][1],rim[b][1],t),nx:-dz/l,nz:dx/l}}
 const hull=(s,u,y,out=0)=>{const e=edgeAt(u),k=hullK(limit(y,0,deck-.1));return [22.7+(e.x-22.7)*k+e.nx*out,y,s*(e.z*k+e.nz*out)]}
 const uOf=x=>{let a=0;while(a<N-1&&rim[a+1][0]<x)a++;return run[a]+(run[a+1]-run[a])*limit((x-rim[a][0])/(rim[a+1][0]-rim[a][0]),0,1)-mid}
 // The wave base follows the hull and runs out past it at both ends.
 // The base is measured off the hull at the height SPRING, which keeps it clear of the jets in the basin.
 const BASE=2.2,SPRING=1.62,reach=u=>.31+2.15*Math.pow(Math.abs((edgeAt(u).x-22.7)/21.8),13),wave=(s,u,y,out=0)=>{const r=reach(u)+out+.16*(1-limit(y/BASE,0,1)),p=hull(s,u,SPRING,r);return [p[0],y,p[2]]}
 // A band with rounded ridges, swept along a path of [u,y,out] on a surface. wide(t) is half its width, high(t) its depth.
 const ridge=(n)=>v=>{const e=Math.sqrt(Math.max(0,1-v*v));return n<2?e:e*(.62+.38*Math.cos(v*pi*(n-1)+(n%2?0:pi)))}
 const sweep=(C,on,path,n,across,wide,high,shape,w,h)=>{
  const P=Array.from({length:n+1},(_,i)=>path(i/n)),D=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/l,(b[1]-a[1])/l]})
  const at=(a,b,more=0)=>{const i=Math.round(a*n),t=i/n,v=b*2-1,W=wide(t);return on(P[i][0]-D[i][1]*W*v,P[i][1]+D[i][0]*W*v,(P[i][2]??0)+high(t)*shape(v)-.02+more)}
  C.patch(at,n,across,w,h,(a,b)=>at(a,b,.2))
 }
 const D0=DOOR.x-1.5,D1=DOOR.x+1.5,HEAD=3.2,xToU=(x,y)=>uOf(22.7+(x-22.7)/hullK(y))
 const LOOPS=19,PITCH=.98,FIRST=2.0,LEDGE=4.22
 for(const s of [-1,1]){
  const C=carving(),on=(u,y,o)=>hull(s,u,y,o),skin=(u0,u1,y0,y1,nu,nv)=>{const f=(a,b,o=.05)=>{const y=mix(y0,y1,b),u=mix(u0(y),u1(y),a);return on(u,y,o+.08*Math.pow(Math.abs(edgeAt(u).x-22.7)/21.8,6))};C.patch(f,nu,nv,(u1(y1)-u0(y1)),(y1-y0)*1.1,(a,b)=>f(a,b,.3))}
  // Smooth hull, open where the door is.
  skin(()=>U0,()=>U1,LEDGE,deck-.12,200,18)
  // Below the ledge it is sandstone, like the carved bands of the buildings.
  C.ink=pinkS;skin(()=>U0,()=>U1,HEAD,LEDGE,200,6)
  if(s<0)skin(()=>U0,()=>U1,.2,HEAD,200,12);else{skin(()=>U0,y=>xToU(D0,y),.2,HEAD,80,12);skin(y=>xToU(D1,y),()=>U1,.2,HEAD,130,12)}
  C.ink=hullM
  // Moulded rim under the deck: a frieze of carved vine, as on the cornices of the buildings, between two brass fillets.
  C.ink=pinkS;{const line=[[7.18,.04],[7.22,.13],[7.3,.17],[7.36,.12],[7.42,.13],[7.48,.18],[7.57,.20],[7.635,.18],[7.645,.02]],f=(a,b,m=0)=>{const j=b*8,i=Math.min(7,Math.floor(j)),t=j-i;return on(mix(U0,U1,a),mix(line[i][0],line[i+1][0],t),mix(line[i][1],line[i+1][1],t)+m)};C.patch(f,200,8,U1-U0,.7,(a,b)=>f(a,b,.3))}
  C.ink=brass;for(const [y,o] of [[7.235,.13],[7.59,.18]])sweep(C,on,t=>[mix(U0,U1,t),y,o],260,4,()=>.028,()=>.05,ridge(1),U1-U0,.3)
  C.ink=hullM
  for(let i=0,n=54;i<n;i++){const y=7.415,p=on(mix(U0,U1,i/n),y,.14),q=on(mix(U0,U1,(i+1)/n),y,.14);box((p[0]+q[0])/2,y,(p[2]+q[2])/2,Math.hypot(q[0]-p[0],q[2]-p[2])+.02,.27,.07,velaP,-Math.atan2(q[2]-p[2],q[0]-p[0]))}
  // Scalloped ledge: one shell to each oar.
  {
   const end=FIRST+PITCH*LOOPS+.1
   for(const d of [-1,1]){const f=(a,b,m=0)=>{const u=mix(.95,end,a),c=Math.abs(Math.sin(pi*(u-FIRST+.32)/PITCH)),k=Math.pow(c,.6),y0=3.78+.30*(1-k),edge=limit((u-.95)*3,0,1)*limit((end-u)*3,0,1),line=[[y0,.03],[y0+.05,.12],[4.12,.24+.16*k],[4.24,.27+.17*k],[4.33,.23+.14*k],[4.40,.04]],j=b*5,i=Math.min(4,Math.floor(j)),t=j-i;return on(d*u,mix(line[i][0],line[i+1][0],t),mix(line[i][1],line[i+1][1],t)*edge+.03+m)};C.patch(f,LOOPS*8,10,end-.95,.8,(a,b)=>f(a,b,.4))}
  }
  for(const d of [-1,1])for(let i=0;i<LOOPS;i++){
   const u0=FIRST+PITCH*i,R=.30,TOP=6.72,lean=y=>1.02*Math.pow(limit((y-LEDGE)/(TOP-LEDGE),0,1.3),1.35)
   // The loop: up one leg, round the head and down the other.
   const leg=TOP-LEDGE,L=2*leg+pi*R,path=t=>{const q=t*L;let x,y;if(q<leg){x=-R;y=LEDGE+q}else if(q>leg+pi*R){x=R;y=LEDGE+(L-q)}else{const a=(q-leg)/R;x=-R*Math.cos(a);y=TOP+R*1.15*Math.sin(a)}return [d*(u0+x+lean(y)),y,.05]}
   // Its niche is peacock green.
   C.ink=seaM;{const f=(a,b,m=0)=>{const y=mix(LEDGE+.12,TOP+.30,b),x=mix(-1,1,a)*(y>TOP?R*Math.sqrt(Math.max(0,1-((y-TOP)/(R*1.15))**2)):R);return on(d*(u0+x+lean(y)),y,.085+m)};C.patch(f,4,22,.6,2.9,(a,b)=>f(a,b,.2))}C.ink=hullM
   sweep(C,on,path,44,10,()=>.17,t=>.31-.15*Math.sqrt(Math.sin(pi*t)),ridge(3),6.1,.5)
   // The oar crosses the ledge over a knob; its blade lies on the waves.
   const foot=u0-R-.62,door=s>0&&Math.abs(hull(1,d*(foot+.3),2)[0]-DOOR.x)<2.6
   const A=on(d*(u0-R+lean(5.7)+.04),5.7,.15),B=on(d*(u0-R+.02),LEDGE+.05,.43),F=wave(s,d*foot,.72,.20),mid2=wave(s,d*(foot+.34),2.4,.20)
   const curve=new T.CatmullRomCurve3((door?[A,B]:[A,B,mid2,F]).map(p=>new T.Vector3(...p)),false,'centripetal'),len=curve.getLength(),n=door?8:26
   const e=edgeAt(d*u0),side=new T.Vector3(e.nz,0,-s*e.nx),front=new T.Vector3(e.nx,0,s*e.nz),bladeAt=door?2:1-1.95/len
   const oar=(a,b,m=0)=>{
    const t=Math.round(a*n)/n,p=curve.getPointAt(t),q=b*2*pi,k=ease((t-bladeAt)/(.26/len)),tip=t>.965?Math.sqrt(Math.max(0,1-((t-.965)/.035)**2)):1
    const w=(mix(.088,.33,k)*mix(1,tip,k>0?1:0))||.004,h=mix(.088,.085,k);return p.addScaledVector(side,(w+m)*Math.cos(q)).addScaledVector(front,(h+m)*Math.sin(q)).toArray()}
   // A marble shaft and a sandstone blade, with a brass collar between them.
   {const cut=Math.min(1,Math.round((bladeAt+.10/len)*n)/n),shaft=(a,b,m)=>oar(a*cut,b,m),blade=(a,b,m)=>oar(cut+a*(1-cut),b,m),N=Math.round(cut*n);C.patch(shaft,N,10,len*cut,.5,(a,b)=>shaft(a,b,.2),true)
    if(!door){C.ink=pinkS;C.patch(blade,n-N,10,len*(1-cut),.7,(a,b)=>blade(a,b,.2),true);C.ink=hullM;const p=curve.getPointAt(bladeAt);instance(smooth,brass,p.x,p.y,p.z,.125,.07,.125)}}
   instance(smooth,brass,...A,.105,.13,.105)
   {const p=on(d*(u0-R+.02),LEDGE+.03,.40);instance(pearl,brass,...p,.17,.15,.15);const q=on(d*(u0+R+.1),LEDGE+.03,.40);instance(pearl,brass,...q,.1,.09,.09)}
  }
  // ---- Lion medallion
  {
   const Y=5.62,R=1.02,bump=(x,y,a,b,r,q=r)=>Math.exp(-(((x-a)/r)**2+((y-b)/q)**2))
   const lion=(x,y)=>{
    const r=Math.hypot(x,y),a=Math.atan2(x,y),X=Math.abs(x),face=bump(x,y,0,.02,.5,.62)
    // Mane: two rings of flame-shaped locks round the face.
    let h=.05+.26*face,m=ease((r-.42)/.2)*(1-ease((r-.80)/.14));h+=m*(.12+.075*Math.sin(a*17+5*r)+.05*Math.sin(a*9-7*r))
    h+=.13*bump(X,y,.20,.27,.15,.075)-.12*bump(X,y,.20,.13,.095,.055)+.06*bump(X,y,.20,.13,.045,.03)
    h+=.15*bump(X,y,0,.06,.075,.26)+.13*bump(X,y,0,-.10,.12,.07)+.15*bump(X,y,.115,-.21,.13,.11)+.07*bump(X,y,.30,-.03,.12,.14)
    h-=.15*bump(X,y,0,-.335,.17,.035)+.05*bump(X,y,0,-.2,.018,.09);h+=.12*bump(X,y,0,-.46,.13,.09)+.09*bump(X,y,.43,.42,.1,.1)
    return h*(1-ease((r-.88)/.1))}
   C.ink=indigoM;{const f=(a,b,m=0)=>{const q=a*2*pi;return on(b*R*Math.sin(q),Y+b*R*Math.cos(q),.13+m)};C.patch(f,64,6,3,1.1,(a,b)=>f(a,b,.3))}
   C.ink=brass;const disc=(a,b,m=0)=>{const q=a*2*pi,r=b*.93;return on(.86*r*R*Math.sin(q),Y+.86*r*R*Math.cos(q),.1+.72*lion(r*Math.sin(q),r*Math.cos(q))+m)};C.patch(disc,96,30,3.4,1.2,(a,b)=>disc(a,b,.4))
   C.ink=hullM;const ringPath=r=>t=>[r*Math.sin(t*2*pi),Y+r*Math.cos(t*2*pi),.06];sweep(C,on,ringPath(R),64,8,()=>.15,()=>.27,ridge(2),6.4,.5)
   // Leaf scrolls on the shoulders and a drop below.
   C.ink=brass
   const scroll=(q,cx,cy,r,turn,a0,tail)=>{const f=t=>{const k=t<.42?null:(t-.42)/.58;if(k===null){const z=t/.42;return [q*mix(tail[0],cx+r*Math.cos(a0),z),mix(tail[1],cy+r*Math.sin(a0),z)+.12*Math.sin(z*pi),.05]}const a=a0+turn*k,R=r*(1-.72*k);return [q*(cx+R*Math.cos(a)),cy+R*Math.sin(a),.05+.05*k]};sweep(C,on,f,30,6,t=>.085*(1-.35*t),()=>.17,ridge(2),1.8,.3)}
   for(const q of [-1,1]){scroll(q,1.22,6.84,.21,5.6,-.6,[.72,6.58]);scroll(q,1.60,6.62,.15,-5.2,2.2,[1.12,6.32]);scroll(q,1.24,6.2,.13,5,-1.2,[1.12,5.85]);scroll(q,.62,4.52,.15,-5.4,2.4,[.18,4.62])
    for(const [x,y,a,l] of [[.86,6.92,1.9,.32],[1.52,6.98,.9,.3],[1.44,6.36,-.3,.26],[1.1,5.0,-.6,.3]])sweep(C,on,t=>[q*(x+l*t*Math.cos(a)),y+l*t*Math.sin(a)*.6,.05],8,6,t=>.09*Math.sin(pi*(.12+.86*t)),t=>.13*Math.sin(pi*(.15+.8*t)),ridge(1),.4,.3)}
   sweep(C,on,t=>[0,4.62-.62*t,.05],10,6,t=>.17*(1-.8*t),t=>.22*(1-.5*t),ridge(3),.7,.4);C.ink=hullM
  }
  // ---- Raised ends: the hull's side sweeps up towards the stern and the bow, with a rolled rim.
  // The last bit of the hull on the centre line stays open for the bridges.
  const tipU=(end,z)=>{let u=end;while(edgeAt(u).z<z)u-=Math.sign(end)*.02;return u}
  for(const [from,to,rise,flare] of [[uOf(7.4),tipU(U0,1.86),2.05,.42],[uOf(38.2),tipU(U1,2.0),.95,.42]]){
   const top=a=>deck-.05+rise*Math.pow(a,2.1)+.02,off=(a,b)=>.07+flare*Math.pow(b,1.4)*Math.pow(a,1.2)
   const wall=(q)=>(a,b,m=0)=>{const y=mix(deck-.34,top(a),b);return on(mix(from,to,a),y,off(a,b)+q+m)}
   const outer=wall(.12),inner=wall(-.05);C.patch(outer,50,10,Math.abs(to-from),rise*.8,(a,b)=>outer(a,b,.2));C.patch(inner,50,10,Math.abs(to-from),rise*.8,(a,b)=>inner(a,b,-.2))
   const roll=(a,b,m=0)=>{const q=b*2*pi,r=.02+.12*ease(a*6)+m;return on(mix(from,to,a),top(a)+r*Math.sin(q),off(a,1)+.04+r*1.25*Math.cos(q))};C.ink=brass;C.patch(roll,50,8,Math.abs(to-from),.8,(a,b)=>roll(a,b,.2),true);C.ink=hullM
   const cap=(a,b)=>mix.length&&on(to,mix(deck-.34,top(1),b),off(1,b)+mix(-.05,.12,a));C.patch(cap,2,10,.3,rise,(a,b)=>{const p=cap(a,b);return [p[0],p[1],p[2]-s]})
   instance(smooth,brass,...on(to,top(1),off(1,1)+.04),.2,.17,.2)
   // A volute and a row of knobs where the oars end.
   const g=Math.sign(to),e0=FIRST+PITCH*LOOPS+.35;for(let i=0;i<5;i++){const u=e0+i*.62;if(u>Math.abs(to)-.15)break;instance(smooth,brass,...on(g*u,4.12,.24),.27,.25,.27);sweep(C,on,t=>[g*(u+.05),4.0-1.9*t,.04],8,6,()=>.2,t=>.2*(1-.5*t),ridge(1),1.9,.4)}
   const vol=t=>{const a=-pi/2+t*pi*3.1,r=.5*(1-.8*t);return [g*(e0-.05+r*Math.cos(a)*.8),6.55+r*Math.sin(a),.05+.06*t]};C.ink=brass;sweep(C,on,vol,44,8,t=>.13*(1-.5*t),()=>.24,ridge(2),3,.4);C.ink=hullM
  }
  C.done()
 }
 // ---- The sea: a base of carved waves, open at the door
 {
  const C=carving(),uL=xToU(DOOR.x-2.0,BASE),uR=xToU(DOOR.x+2.0,BASE)
  // One strip: from the bow side of the door round the bow, along the far side, round the stern and back to the door.
  const l1=U1-uR,l2=U1-U0,l3=uL-U0,ringAt=t=>{const q=t*(l1+l2+l3);return q<l1?[1,uR+q]:q<l1+l2?[-1,U1-(q-l1)]:[1,U0+(q-l1-l2)]}
  // Long ridges that swell and cross, as in the picture.
  const swell=(u,y)=>{let h=0;for(const [c,a,w,p,r,g] of [[.41,.18,.62,0,.16,.27],[.79,.27,.47,1.9,.14,.23],[.60,.33,.55,3.6,.11,.20],[1.17,.22,.38,.7,.10,.15],[.22,.11,.9,2.2,.10,.16]]){const d=(y-c-a*Math.sin(u*w+p))/r;h=Math.max(h,g*(.55+.45*Math.sin(u*w*.7+p*2))*Math.exp(-d*d))}return h}
  const line=[...Array.from({length:18},(_,i)=>[i*.1,0]),[1.86,0],[2.04,0],[2.16,-.02],[2.2,-.08],[2.24,-.5],[2.28,-1]]
  const body=(a,b,m=0)=>{const [s,u]=ringAt(a),j=Math.round(b*(line.length-1)),[y,q]=line[j];if(q>-.1)return wave(s,u,y,q+(y>.02&&y<1.75?swell(u*(s>0?1:-1),y):0)+m);const r=reach(u);return hull(s,u,SPRING,mix(r-.08,-.1,(-q-.08)/.92)).map((v,k)=>k===1?y+m:v)}
  // The water is peacock green; its crests and breakers are white marble.
  C.ink=seaM;C.patch(body,840,line.length-1,l1+l2+l3,3.4,(a,b)=>body(a,b,.3))
  // Finished ends beside the walkway.
  for(const [u,g] of [[uR,-1],[uL,1]]){const cap=(a,b)=>{const y=b*2.18,p=wave(1,u,y,y>.02&&y<1.75?swell(u,y):0),q=hull(1,u,y,-.1);return p.map((v,k)=>k===1?y:mix(v,q[k],a))};C.patch(cap,4,20,1.2,2.2,(a,b)=>{const p=cap(a,b);return [p[0]+g,p[1],p[2]]})}
  C.ink=hullM
  for(const s of [-1,1]){const on=(u,y,o)=>wave(s,u,y,o+swell(u*(s>0?1:-1),y)),parts=s>0?[[U0+.3,uL-.15],[uR+.15,U1-.3]]:[[U0+.3,U1-.3]]
   for(const [p,q] of parts)for(const [c,a,w,h] of [[.41,.18,.62,0],[.79,.27,.47,1.9],[1.17,.22,.38,.7],[1.62,.10,.8,2.6]]){const n=Math.round((q-p)/.13);sweep(C,on,t=>{const u=mix(p,q,t);return [u,c+a*Math.sin(u*(s>0?1:-1)*w+h),.02]},n,4,t=>.018+.045*(.5+.5*Math.sin(mix(p,q,t)*w*1.9+h))*limit(t*n/8,0,1)*limit((1-t)*n/8,0,1),()=>.05,ridge(1),q-p,.3)}}
  // Curling breakers: a long tail that rises, turns over and rolls in on itself.
  const curl=(s,g,at,size,lift0=.12,flat=1)=>{
   const on=(u,y,o)=>wave(s,u,y,o),cx=0,cy=lift0+size*.98,turns=pi*2.55,r0=size*.5
   const f=t=>{if(t<.4){const z=t/.4;return [at+g*mix(-2.6*size*flat,0,z),mix(lift0,cy-r0,ease(z)*.25)+(1-z)*.03,.02+.05*z]}const k=(t-.4)/.6,a=-pi/2+turns*k,r=r0*Math.pow(1-k,.75)*(1-.05*k)+.03;return [at+g*(cx+r*1.15*Math.cos(a)),mix(lift0+(cy-r0-lift0)*.25,cy-r0,ease(k*5))+r0+r*Math.sin(a),.07+.16*k]}
   sweep(C,on,f,64,12,t=>size*(.05+.17*Math.sin(pi*Math.min(1,.1+t*1.05))),t=>.09+.15*size*Math.sin(pi*Math.min(1,.12+t)),ridge(4),5*size,.6*size+.1)}
  for(const s of [-1,1])for(const g of [-1,1]){const E=g>0?U1:U0,c=k=>E-g*k;curl(s,-g,c(4.3),1.45);curl(s,g,c(1.6),.84,.12);curl(s,-g,c(8.2),.98,.14);curl(s,-g,c(11.4),.6,.12);if(!(s>0&&g<0))curl(s,-g,c(15.2),.46,.12)}
  C.done(1000)
 }
 // ---- Bow: a pair of swans, one on either side of the bridge. From the road they read as the one swan of the picture.
 {
  const C=carving(),beak=.945,spline=pts=>{const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],p[1],0)),false,'centripetal');return t=>c.getPoint(t)},ramp=(v,t)=>{const q=limit(t,0,1)*(v.length-1),i=Math.min(v.length-2,Math.floor(q));const k=q-i,a=v[Math.max(0,i-1)],b=v[i],c=v[i+1],e=v[Math.min(v.length-1,i+2)];return Math.max(.01,b+.5*k*(c-a+k*(2*a-5*b+4*c-e+k*(3*(b-c)+e-a))))}
  for(const s of [-1,1]){
   const Z=s*2.36
   // Neck of the prow, from the deck and the hull up to the bird.
   const back=spline([[40.7,7.4],[41.7,7.78],[42.5,8.3],[43.1,8.95],[43.6,9.6]]),keel=spline([[42.6,5.6],[43.45,6.7],[43.95,7.7],[44.2,8.5],[44.35,9.5]])
   const prow=(a,b,m=0)=>{const p=back(a),q=keel(a),r=b*2*pi,cx=(p.x+q.x)/2,cy=(p.y+q.y)/2,c=Math.cos(r),w=mix(.50,.24,Math.pow(a,.8))+m;return [cx+(p.x-q.x)/2*c*(1+m),cy+(p.y-q.y)/2*c*(1+m),Z+w*Math.sin(r)*Math.pow(Math.abs(Math.sin(r))+.001,-.25)]};C.patch(prow,30,24,4.2,3.4,(a,b)=>prow(a,b,.2),true)
   for(const v of [-1,1]){const on=(u,y,o)=>[u,y,Z+v*(.36+o)];C.ink=brass;for(const k of [.12,.88])sweep(C,on,t=>{const p=back(t*.9),q=keel(t*.9);return [mix(p.x,q.x,k),mix(p.y,q.y,k),mix(.02,-.17,Math.pow(t,.8))]},24,6,t=>.10*(1-.4*t),()=>.09,ridge(1),3.4,.3);C.ink=hullM}
   // Body, breast, neck and head in one.
   const axis=spline([[42.55,9.28],[43.05,9.62],[43.65,9.86],[44.3,9.9],[44.85,10.02],[45.16,10.42],[45.14,10.86],[44.93,11.24],[44.82,11.58],[44.93,11.84],[45.14,11.86],[45.3,11.74],[45.44,11.52]]),fat=[.05,.27,.47,.55,.47,.27,.17,.135,.125,.15,.155,.085,.015]
   const bird=(a,b,m=0)=>{const p=axis(a),q=axis(Math.min(1,a+.004)),o=axis(Math.max(0,a-.004)),l=Math.hypot(q.x-o.x,q.y-o.y),r=ramp(fat,a)+m,t=b*2*pi;return [p.x-(q.y-o.y)/l*r*Math.cos(t),p.y+(q.x-o.x)/l*r*Math.cos(t),Z+r*.86*Math.sin(t)]};{const neck=(a,b,m)=>bird(a*beak,b,m),bill=(a,b,m=0)=>bird(beak+a*(1-beak),b,m);C.patch(neck,80,20,5.4,2.4,(a,b)=>neck(a,b,.2),true);C.ink=brass;C.patch(bill,8,14,.4,.5,(a,b)=>bill(a,b,.1),true);C.ink=hullM}
   for(const v of [-1,1]){
    // Folded wing: coverts like scales at the shoulder, long flight feathers behind.
    const side=(u,y)=>{const h=limit((u-42.6)/2.5,0,1),cy=mix(9.32,10.0,Math.pow(h,.7)),r=ramp([.05,.27,.47,.55,.47],h);return .86*r*Math.sqrt(Math.max(.04,1-((y-cy)/(r+.06))**2))},on=(u,y,o)=>[u,y,Z+v*(side(u,y)+o)]
    const feather=(x,y,a,l,w,h,o)=>sweep(C,on,t=>[x+l*t*Math.cos(a),y+l*t*Math.sin(a)-.05*l*t*t,o+.02*Math.sin(t*pi)],10,6,t=>w*Math.pow(Math.sin(pi*(.16+.80*t)),.6),t=>h*(.5+.5*t),q=>Math.sqrt(Math.max(0,1-q*q))*(1-.3*Math.exp(-((q/.12)**2))),l,.25)
    for(let i=0;i<9;i++){const t=i/8;feather(44.15-.35*t,10.25-.62*t,pi+.20+.22*t-.14,mix(1.72,1.2,t),.085,.08,.03+.012*(i%2))}
    for(let r=0;r<4;r++)for(let i=0;i<6-(r>2?1:0);i++){const t=(i+.5*(r%2))/6;feather(44.12+.17*r,10.30-.03*r-.60*t,pi+.12+.25*t,.36,.075,.07,.075+.008*r)}
    instance(pearl,indigoM,45.08,11.9,Z+v*.125,.035,.035,.025)
   }
   // Crest and bead strands.
   for(let i=0;i<5;i++){const a=1.15+.32*i,l=.24;box(45.0+.5*(l+.14)*Math.cos(a),11.93+.5*(l+.14)*Math.sin(a),Z,l,.018,.018,brass,0,a);instance(pearl,brass,45.0+(.14+l)*Math.cos(a),11.93+(.14+l)*Math.sin(a),Z,.036,.036,.036)}
   for(const [x,l] of [[44.52,1.0],[44.8,1.45],[45.06,1.0]]){const y=x<44.6?9.48:x<45?9.56:9.86,e=9.5-l;for(let v=y;v>e;v-=.1)instance(pearl,brass,x,v,Z,.038,.046,.038);instance(pearl,brass,x,e,Z,.075,.09,.075);for(let k=0;k<6;k++){const a=k*pi/3;instance(pearl,brass,x+.13*Math.cos(a),e-.08,Z+.13*Math.sin(a),.05,.05,.05)}instance(pearl,brass,x,e-.2,Z,.04,.09,.04)}
   deckStop(42.4,Z,2.2,.9)
  }
  C.done()
 }
}
