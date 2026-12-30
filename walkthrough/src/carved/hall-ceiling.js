// ---- The ceiling of the hall, after the client's photograph of an old carved temple ceiling: from the middle outwards a stepped pendant of cusped cups, a ring of ribbed shells, a ring of hanging flowers,
// fans of small shells between sixteen figures on brackets, two courses of sunk panels, and a frieze of small seated figures.
// It took the place of the lotus of petals, and hangs under the old stone shell. The client asked for white marble instead of the honey-brown stone of the photograph. It carries its own light, from the two lamps of the hall, so it needs no bake.
{
 const X0=19.7,TAU=2*pi,C=(r,a,y)=>[r*Math.cos(a),y,-r*Math.sin(a)],sat=v=>Math.max(0,Math.min(1,v)),mixN=(a,b,t)=>a+(b-a)*t
 // A part is a list of corners: place, light that reaches it (0 to 1) and how far it stands out (0 to 1: worn pale edges). `lift` brightens parts that lie far from the lamps.
 const part=(lift=0)=>{
  const pos=[],col=[],idx=[],o={
   // f(u,v) gives [place, light, edge] on a net of nu x nv cells. flip turns the faces round.
   sheet(f,nu,nv,flip){const at=pos.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const [p,l,e=0]=f(i/nu,j/nv);pos.push(...p);col.push(sat(l),sat(e),lift)}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=at+j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;flip?idx.push(a,c,b,b,c,d):idx.push(a,b,c,b,d,c)}return o},
   // A round bar along points, with radius r(t).
   bar(l,r,light,edge,n=5){const P=l.map(p=>new T.Vector3(...p)),up=new T.Vector3(0,1,0);return o.sheet((u,v)=>{const k=Math.round(v*(P.length-1)),d=P[Math.min(k+1,P.length-1)].clone().sub(P[Math.max(k-1,0)]).normalize(),s=new T.Vector3().crossVectors(d,Math.abs(d.y)>.95?new T.Vector3(1,0,0):up).normalize(),w=new T.Vector3().crossVectors(s,d),R=typeof r==='function'?r(v):r,a=u*TAU;return [P[k].clone().addScaledVector(s,R*Math.cos(a)).addScaledVector(w,R*Math.sin(a)).toArray(),light*(.8-.2*(s.y*Math.cos(a)+w.y*Math.sin(a))),edge]},n,P.length-1)},
   lump(x,y,z,a,b,light,edge,n=6,c=a){return o.sheet((u,v)=>{const q=v*pi,k=u*TAU;return [[x+a*Math.sin(q)*Math.cos(k),y+b*Math.cos(q),z+c*Math.sin(q)*Math.sin(k)],light*(.72-.28*Math.cos(q)),edge]},n,Math.max(3,n-2),true)},
   // Turned round the axis of the ceiling. rows: [radius, height, light, edge].
   ring(rows,n=128,a0=0,a1=TAU){for(let k=0;k<rows.length-1;k++){const p=rows[k],q=rows[k+1];o.sheet((u,v)=>[C(mixN(p[0],q[0],v),a0+u*(a1-a0),mixN(p[1],q[1],v)),mixN(p[2],q[2],v),mixN(p[3]??0,q[3]??0,v)],n,1)}return o},
   geometry(kind){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();if(kind)g.userData={part:kind};return g}}
  return o}
 // White marble: bright where it stands out, a soft warm grey in the hollows, so the depth of the carving still reads, and thin grey veins. The light is worked out from the two lamps and the pale floor.
 const stone=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});stone.userData.ownLight=true
 {const at=x=>`vec3(${slimX(x).toFixed(3)},${(deck+3.55+RISE).toFixed(3)},0.)`
 stone.customProgramCacheKey=()=>'hall-ceiling'
 stone.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 cutN,cutP;varying float cutS;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {mat4 M=modelMatrix;
  #ifdef USE_INSTANCING
   M=M*instanceMatrix;
  #endif
  cutN=mat3(M)*normal;cutP=(M*vec4(position,1.)).xyz;cutS=dot(M[3].xyz,vec3(7.1,3.3,5.7));}`)
  s.fragmentShader=`varying vec3 cutN,cutP;varying float cutS;
  float cutHash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float cutNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(cutHash(i),cutHash(i+vec3(1,0,0)),f.x),mix(cutHash(i+vec3(0,1,0)),cutHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(cutHash(i+vec3(0,0,1)),cutHash(i+vec3(1,0,1)),f.x),mix(cutHash(i+vec3(0,1,1)),cutHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
  `+s.fragmentShader.replace('#include <color_fragment>',`{
   float reach=vColor.r,edge=vColor.g;vec3 N=normalize(cutN)*(gl_FrontFacing?1.:-1.),V=normalize(cameraPosition-cutP);if(dot(N,V)<0.)N=-N;
   float near=length(cameraPosition-cutP),fine=1.-smoothstep(3.,9.,near);
   float broad=cutNoise(cutP*2.3),mid=cutNoise(cutP*11.),grain=cutNoise(cutP*90.);
   N=normalize(N+fine*.16*(vec3(grain,cutNoise(cutP*90.+31.),cutNoise(cutP*90.+57.))-.5));
   vec3 a=${at(17.7)}-cutP,b=${at(21.7)}-cutP;
   float la=max(0.,dot(N,normalize(a))*.85+.15)*3.4/(1.6+dot(a,a)),lb=max(0.,dot(N,normalize(b))*.85+.15)*2.3/(1.6+dot(b,b));
   float light=reach*(.30+.20*max(0.,-N.y)+.95*min(1.1,la+lb));
   light*=(1.+vColor.b)*mix(.80,1.14,broad)*mix(.90,1.08,mid)*mix(1.,mix(.90,1.08,grain),fine);
   vec3 shade=vec3(.150,.098,.062),face=vec3(.88,.765,.635),worn=vec3(1.16,1.05,.91);
   vec3 tint=mix(face,worn,clamp(edge*.92+.10,0.,1.));
   float vein=1.-smoothstep(.0,.055,abs(cutNoise(cutP*2.1+4.*cutNoise(cutP*1.3))-.5));tint*=mix(vec3(1.),vec3(.83,.82,.82),.55*vein*(1.-.6*edge));
   diffuseColor.rgb=mix(shade,tint,smoothstep(0.,.62,light))*(.55+.75*light);
  }`)}}
 const put=(g,n,half=0,s=1)=>{for(let i=0;i<n;i++)instance(g,stone,X0,0,0,1,1,1,(i+half)*TAU/n)}

 // One cup of a tier. The lip is a pale arch with a thorn at its crown and at both feet; behind it the stone is hollow, then runs in as flutes to the next tier. R0,y0: the lip; R1,y1: where the flutes end.
 const cup=(o,R0,y0,R1,y1,n,{turn=0,rx=0,bold=1,cx=0,cy=0,nu=12,nv=8,thorn=1,dark=1}={})=>{
  const w=pi/n,arch=Math.min(R0*w*.95,(R0-R1)*.62),t=bold*Math.min(.0105,R0*w*.085),at=(r,a,y)=>{const p=C(r,a+turn,y);return [p[0]+cx,p[1]+cy,p[2]]},lip=u=>R0-arch*(1-Math.sqrt(Math.max(0,1-u*u*.98)))
  o.sheet((i,v)=>{
   const u=2*i-1,q=Math.sqrt(1-u*u*.98),r=mixN(lip(u),R1,v),hollow=Math.sin(pi*Math.min(1,v*1.55+.02))*q*arch*.38*(v<.62?1:0),flute=Math.pow(Math.abs(Math.cos(u*pi*1.5)),.7),seam=Math.pow(Math.abs(u),10)
   return [at(r,u*w,mixN(y0,y1,v*v*.55+v*.45)+hollow-t*1.3*flute*sat(v*3)*(1-seam)-t*1.6*seam*(1-v)),sat((.86-.80*dark*Math.sin(pi*sat(v*1.75+.10))*q)*(.62+.38*flute)+.4*seam),.75*seam+.22*flute*v+.12*v]},nu,nv)
  // The outside of the lip.
  o.sheet((i,v)=>{const u=2*i-1;return [at(lip(u)-.25*arch*v,u*w,y0+v*arch*.9),.62-.42*v,.35*(1-v)]},nu,2,true)
  const l=[];for(let j=0;j<=10;j++){const u=-1+j/5;l.push(at(lip(u),u*w,y0-.4*t))}o.bar(l,v=>t*(1+.28*Math.cos(v*pi*12)),1,1)
  if(thorn){const s=3.1*t;o.bar([at(R0-.2*t,0,y0-.5*t),at(R0+s*.55,0,y0-1.1*t),at(R0+s*1.15,0,y0-1.7*t)],v=>t*(1.25*(1-v)+.12),1,1,4);o.bar([at(lip(1)+1.4*t,w,y0),at(lip(1)+1.2*t,w,y0-1.6*t),at(lip(1)+.8*t,w,y0-3.4*t)],v=>t*(1.3*(1-v)+.15),1,1,4)}
  return o}
 // ---- The pendant in the middle: eight tiers, each lower and smaller than the one round it. [lip radius, height, cups]
 const TIERS=[[1.86,4.86,44],[1.58,4.77,40],[1.31,4.67,36],[1.05,4.56,32],[.80,4.45,28],[.57,4.35,24],[.37,4.26,20]]
 TIERS.forEach(([R,y,n],i)=>{const [Q,z]=TIERS[i+1]??[.20,4.20],inner=Q*.93;put(cup(part(),R,y,inner,z+.055,n,{nu:R>1?12:8,dark:i>4?.6:1}).geometry(i===4?'ceiling pendant':''),n,i%2/2)
  // Stone behind the joint of two tiers, so that nothing shows through between the feet of the cups.
  put(part().ring([[inner+.012,z+.053,.12],[Q*.70,z+.075,.08]],96).geometry(),1)
  // A line of beads where the flutes meet the next tier.
  const b=part(),m=Math.round(n*1.5);b.lump(inner+.012,z+.050,0,.0085,.0085,.8,.7,5);if(i<6)put(b.geometry(),m)})
 // The stalk: rings, a drum, a cushion, a flower that opens downwards and a bud.
 {const o=part();o.ring([[.23,4.23,.5,.3],[.205,4.185,.9,.8],[.17,4.175,.9,.9],[.165,4.15,.6,.5],[.185,4.135,1,1],[.185,4.115,1,1],[.13,4.10,.6,.4],[.105,4.08,.7,.5],[.10,4.05,.8,.6],[.115,4.04,1,1],[.115,4.025,1,1],[.078,4.01,.6,.4],[.070,3.93,.8,.6],[.088,3.92,1,1],[.088,3.905,1,1],[.066,3.895,.6,.5],[.078,3.875,.9,.8],[.092,3.85,1,.9],[.088,3.825,1,.9],[.060,3.805,.7,.6],[.045,3.79,.6,.5]],40)
  for(let i=0;i<20;i++){const a=i*TAU/20;o.lump(.178*Math.cos(a),4.155,.178*Math.sin(a),.012,.014,.9,.9,5)}
  for(let i=0;i<8;i++){const a=i*TAU/8;o.lump(.074*Math.cos(a),3.97,.074*Math.sin(a),.016,.030,.95,.8,6)}
  for(let q=0;q<2;q++)for(let i=0;i<10;i++){const a=(i+q/2)*TAU/10;o.sheet((u,v)=>{const k=2*u-1,w=.36*Math.pow(Math.sin(pi*(.18+.80*v)),.7),r=(.048+.062*v*v-.016*q)*(1-.10*k*k);return [C(r,a+k*w,3.80-.075*v-.012*q+.010*k*k),.95-.25*Math.abs(k)*(1-v),.95]},6,5)}
  o.ring([[.045,3.76,.7,.7],[.050,3.735,.9,.8],[.040,3.705,1,1],[.018,3.685,1,1],[.013,3.66,1,1],[.002,3.645,1,1]],16);const g=o.geometry('ceiling stalk'),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<4.01)p.setY(i,4.01-(4.01-p.getY(i))*.78);put(g,1)}

 // ---- A ribbed shell under a pale lace arch. (r,a): the middle of the arch, w its half width; `tilt` lifts the inner end.
 const shellAt=(o,r,y,w,{ribs=11,h=.62,nu=22,nv=6,lace=1,tilt=0,a=0,lip=.02,rod=.036}={})=>{
  const at=(p,q,d)=>{const R=r+p*w,k=q*w/r;return C(R,a+k,y-d*w-tilt*p*w)}
  o.sheet((i,v)=>{const q=i*TAU,rib=Math.pow(Math.abs(Math.cos(q*ribs/2)),.6),k=Math.sin(v*pi/2),pole=-.42,x=mixN(pole,Math.cos(q)*.93,k),z=Math.sin(q)*.93*k
   return [at(x,z,h*Math.cos(v*pi/2)*(.90+.10*rib)+.015*rib),(.40+.60*rib)*(1-.62*Math.pow(v,3)),.16+.36*rib*(1-v)]},nu*2,nv)
  o.sheet((i,v)=>{const q=i*TAU;return [at(Math.cos(q)*mixN(.90,1,v),Math.sin(q)*mixN(.90,1,v),mixN(-.05,lip>.1?lip:0,v)),.16+.7*v,.4*v]},nu,1,true)
  const l=[];for(let j=0;j<=18;j++){const q=-2.15+4.3*j/18;l.push(at(Math.cos(q),Math.sin(q),lip))}o.bar(l,v=>rod*w*(1+.35*Math.cos(v*pi*22)),1,1)
  if(lace)for(let j=0;j<9;j++){const q=-1.72+3.44*j/8;const p=at(Math.cos(q)*.885,Math.sin(q)*.885,.055);o.lump(...p,.034*w,.034*w,1,1,4)}
  return o}
 // The dark well round the pendant and its fringe of thorns.
 put(part().ring([[1.74,5.02,.03],[1.90,5.02,.03],[1.955,4.92,.07],[1.965,4.62,.20],[1.95,4.50,.45,.2],[1.965,4.47,.95,.9],[1.99,4.465,.95,.9],[2.0,4.49,.4,.2],[2.44,4.47,.32,.1]]).geometry(),1)
 put(part().bar([C(1.975,0,4.475),C(1.955,0,4.455),C(1.90,0,4.45)],v=>.013*(1-.88*v),1,.9,4).lump(...C(1.985,.018,4.462),.010,.010,.9,.9,4).geometry(),140)
 // ---- Twenty-six large shells, with a sprig between each two.
 {const n=26,r=2.215,w=.222,y=4.445,o=shellAt(part(),r,y,w),h=pi/n,sprig=(p,q,e,g)=>o.bar([C(p,h,y-.004),C(mixN(p,q,.5),h+e*.4/r,y-.016),C(q,h+e/r,y-.020)],v=>.0065*(1-.35*v),1,1,4).lump(...C(q,h+e/r,y-.022),.0125*g,.0125*g,1,1,5)
  for(const [q,e,g] of [[2.43,-.030,1],[2.43,.030,1],[2.40,0,1.2],[2.36,-.022,.9],[2.36,.022,.9]])sprig(2.27,q,e,g);sprig(2.27,2.06,0,1.1);o.lump(...C(2.03,h,y-.028),.024,.018,1,1,6);put(o.geometry('ceiling shells'),n)}
 // ---- Plain mouldings, with rows of small leaves and beads.
 put(part().ring([[2.43,4.47,.35],[2.445,4.415,.75,.4],[2.465,4.405,.95,.75],[2.49,4.41,.75,.35],[2.495,4.43,.25],[2.51,4.43,.25],[2.515,4.395,.7,.3],[2.545,4.375,.92,.5],[2.58,4.372,.9,.4],[2.585,4.39,.4],[2.615,4.385,.75,.3],[2.62,4.41,.25],[2.635,4.44,.12],[3.02,4.43,.15,0]]).geometry(),1)
 put(part().lump(...C(2.60,0,4.382),.010,.010,.95,.7,4).geometry(),220)
 // ---- Twenty-eight hanging flowers, three tiers of cups each and a bud.
 {const o=part(),r=2.835,lobes=(R,y,Q,z,m,h)=>{for(let i=0;i<m;i++)cup(o,R,y,Q,z,m,{turn:(i+h)*TAU/m,cx:r,nu:6,nv:5,thorn:0,bold:1.0})}
  o.sheet((u,v)=>[[r+mixN(.10,.19,Math.pow(1-v,2))*Math.cos(u*TAU),4.43-.13*v,mixN(.10,.19,Math.pow(1-v,2))*Math.sin(u*TAU)],.12+.25*v],14,3,true)
  lobes(.185,4.285,.10,4.245,9,0);lobes(.125,4.205,.066,4.170,8,.5);lobes(.076,4.135,.030,4.115,7,0)
  for(let i=0;i<6;i++){const a=i*TAU/6;o.lump(r+.017*Math.cos(a),4.095,.017*Math.sin(a),.013,.028,1,.9,5)}o.lump(r,4.075,0,.014,.030,1,1,5);put(o.geometry('ceiling flowers'),28)}
 // ---- A beaded band, then the slope with its two courses of sunk panels.
 const slope=t=>[mixN(3.10,3.72,t),mixN(4.40,4.02,t)] // t runs down the slope, 0 to 1
 put(part().ring([[3.0,4.43,.15],[3.01,4.385,.7,.3],[3.03,4.375,.9,.6],[3.05,4.38,.6,.3],[3.055,4.395,.3],[3.075,4.395,.3],[3.08,4.375,.7,.4],[3.10,4.37,.85,.5],[3.12,4.38,.5,.2],...[[.0,.3,.1],[.06,.45,.1],[.17,.55,.12],[.18,.80,.35],[.21,.85,.4],[.22,.45,.1],[.245,.45,.1],[.25,.80,.35],[.27,.80,.35]].map(([t,l,e])=>{const [r,y]=slope(t);return [r,y+(l<.5?.012:0),l,e]})]).geometry(),1)
 {const n=112,w=pi/n,panel=(a,b)=>part().sheet((i,v)=>{const u=2*i-1,[r,y]=slope(mixN(a,b,v)),q=Math.pow(sat(1-Math.pow(Math.abs(u),5)),.6),d=q*Math.pow(sat(Math.sin(pi*Math.min(1,.04+v*.94))),.45);return [C(r+.045*d,u*w,y+.050*d),.86-.52*d*(1-.55*v)-.12*q*(1-v),.40*(1-q)+.12+.2*(v>.93?1:0)]},8,7).geometry()
  // Solid stone behind the panels.
  {const [r,y]=slope(.2),[q,z]=slope(.93);put(part().ring([[r+.05,y+.075,.12],[q+.06,z+.075,.12]]).geometry(),1)}
  put(panel(.265,.505),n);put(panel(.625,.865),n)
  const row=(l,q)=>l.map(([t,h,g,e])=>{const [r,y]=slope(t);return [r-h*.52,y-h*.85,g,e]});put(part().ring(row([[.50,0,.8,.4],[.515,.012,.95,.6],[.54,.012,.9,.45],[.545,-.004,.35],[.585,-.004,.35],[.59,.012,.9,.45],[.615,.012,.95,.6],[.63,0,.8,.4]])).geometry(),1)
  {const [r,y]=slope(.565);put(part().lump(...C(r,0,y),.0125,.0125,.95,.6,4).geometry(),190)}
  put(part().ring([...row([[.86,0,.8,.4],[.875,.014,.95,.6],[.91,.014,.9,.4],[.92,-.004,.3]]),[3.70,4.035,.3],[3.72,3.985,.75,.3],[3.755,3.965,.95,.6],[3.80,3.965,.9,.4],[3.805,3.985,.35],[3.86,3.985,.25],[3.875,3.93,.30],[3.88,3.79,.45,.1],[3.865,3.785,.9,.6],[3.862,3.762,.95,.7],[3.90,3.752,.95,.6],[3.96,3.752,.9,.4],[3.985,3.765,.7,.3],[3.985,3.80,.5,.2],[4.01,3.82,.8,.4],[4.02,3.90,.75,.25],[4.0,3.93,.5,.2],[4.0,4.18,.6,.15],[4.03,4.21,.85,.5],[4.05,4.26,.9,.5],[4.05,4.31,.8,.3],[4.02,4.33,.5,.2],[4.02,4.38,.5,.2],[4.10,4.44,.9,.5],[4.10,4.52,.5,.2]]).geometry('ceiling rim'),1)
  // Waves with buds along the ledge, a row of teeth below it, and beads and petals round the outside.
  put(part().bar(Array.from({length:9},(_,j)=>{const t=j/8;return C(3.765+.018*Math.sin(t*pi),(t-.5)*TAU/72,3.955+.022*Math.sin(t*pi))}),.0065,.95,.85,4).lump(...C(3.768,0,3.958),.013,.011,1,.9,5).geometry(),72)
  put(part().lump(...C(4.022,0,3.862),.022,.022,.9,.6,6).geometry(),150)
  put(part().sheet((u,v)=>{const k=2*u-1;return [C(4.004+.022*Math.sin(pi*sat(v*.9+.1))*(1-k*k*.6),k*pi/96*(v<.5?1:Math.sqrt(1-(v*2-1)**2)*.98+.02),3.95+.21*v),.65+.3*(1-k*k),.55-.3*Math.abs(k)]},6,8,true).geometry(),96)}
 // ---- Fans of small shells between the figures: four, three, two and one.
 {const o=part();[[3.15,3],[3.235,4],[3.325,3],[3.405,2]].forEach(([r,m],j)=>{for(let i=0;i<m;i++)shellAt(o,r,4.375-.05*j-.02,.088,{ribs:8,nu:9,nv:4,lace:0,h:.60,tilt:.62,lip:.30,rod:.060,a:(i-(m-1)/2)*.184/r})});put(o.geometry('ceiling fans'),16)}
 // ---- The frieze: small seated figures between pillars.
 {const o=part(),h=pi/96,seat=(d,k,y)=>C(3.872-d,k/3.87,y),l=(d,k,y,a,b,g=.95,e=.75)=>o.lump(...seat(d,k,y),a,b,g,e,6)
  for(const s of [-1,1])o.bar([C(3.862,s*h*.80,3.80),C(3.862,s*h*.80,3.925)],.0085,.9,.6,5)
  o.bar(Array.from({length:7},(_,j)=>{const t=j/6*pi;return C(3.862,-Math.cos(t)*h*.80,3.925+.026*Math.sin(t))}),.0075,1,.85,4)
  l(.016,0,3.812,.043,.013);l(.016,0,3.858,.021,.031);l(.018,0,3.903,.0155,.018,1,.9);l(.018,0,3.922,.008,.010,1,.9);for(const s of [-1,1]){l(.024,s*.023,3.826,.018,.010);l(.018,s*.023,3.856,.008,.024)}
  put(o.geometry('ceiling frieze'),96)}
 // ---- The sixteen figures, sculpted by tools/vidyadevi.py, in two poses that take turns. Each leans in over the hall on its bracket.
 for(const [name,odd] of [['vidyadevi-a.bin',0],['vidyadevi-b.bin',1]]){
  const raw=Uint8Array.from(atob(files[name]),c=>c.charCodeAt(0)).buffer,[n,t]=new Uint32Array(raw,0,2),p=new Uint16Array(raw,8,3*n),c=new Uint8Array(raw,8+6*n,3*n),pos=new Float32Array(3*n),col=new Float32Array(3*n),S=.86,lean=.93
  // u to the right, y up the figure and v towards the hall. The foot of the bracket stands on the ledge; the figure follows the slope.
  for(let i=0;i<n;i++){const u=(p[3*i]/4e4-.3)*S,y=(p[3*i+1]/4e4-.32)*S,v=(p[3*i+2]/4e4-.1)*S,f=y>-.02?1:0,A=f?lean:mixN(lean,.12,sat((-.02-y)/.10)),yy=f?y:y;
   const r=3.70-yy*Math.sin(A)-v*Math.cos(A),h=3.985+yy*Math.cos(A)-v*Math.sin(A);pos.set([r,h,u],3*i);const l=c[3*i]/255;col.set([.10+.90*l,Math.min(1,.62+.38*c[3*i+1]/255),0],3*i)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(new T.BufferAttribute(new Uint32Array(raw.slice(-12*t)),1));g.computeVertexNormals();g.userData={part:'ceiling figure'}
  for(let i=odd;i<16;i+=2)instance(g,stone,X0,0,0,1,1,1,(i+.5)*TAU/16)}

 // ---- The flat ceiling round the circle, from wall to wall. The client wants the entire ceiling carved, without tiles. x and z are measured from the middle of the hall.
 {const A=5.10,B=4.02,Y=4.455,L=.75,EDGE=.40,at=(g,x,z,k=1,a=0,y=Y)=>instance(g,stone,X0+x,y,z,k,k,k,a)
  // Smooth stone behind the carving hides the joints of the slabs.
  {const o=part(L);o.sheet((u,v)=>{const a=u*TAU,c=Math.abs(Math.cos(a)),d=Math.abs(Math.sin(a)),far=Math.max(4.02,Math.min(5.52/Math.max(c,1e-6),B/Math.max(d,1e-6)));return [C(mixN(4.02,far,v),a,4.478),.33,.05]},256,1);instance(o.geometry(),stone,X0,0,0)}
  // The pieces, each 1 across. A lotus of three tiers of cups; a round rosette in a beaded ring; a coil of vine with leaves and a flower; a small flower.
  const lotus=(()=>{const o=part(L);[[.47,-.05,.27,-.12,14,0],[.30,-.15,.16,-.20,11,.5],[.18,-.235,.07,-.27,8,0]].forEach(([R,y,Q,z,m,h])=>{for(let i=0;i<m;i++)cup(o,R,y,Q,z,m,{turn:(i+h)*TAU/m,nu:6,nv:5,thorn:0,bold:1.5})});o.ring([[.36,.03,.12],[.45,-.02,.4,.2]],28);for(let i=0;i<7;i++){const a=i*TAU/7;o.lump(.04*Math.cos(a),-.30,.04*Math.sin(a),.030,.055,1,.9,5)}return o.lump(0,-.335,0,.032,.05,1,1,5).geometry('ceiling corner-lotus')})()
  const rosette=(()=>{const o=part(L);o.ring([[.50,.01,.4,.2],[.485,-.045,.95,.9],[.455,-.055,1,1],[.425,-.03,.6,.3],[.41,.0,.25]],32);for(let i=0;i<24;i++){const a=i*TAU/24;o.lump(.455*Math.cos(a),-.06,.455*Math.sin(a),.022,.022,1,1,4)}
   for(let q=0;q<2;q++)for(let i=0;i<10;i++){const a=(i+q/2)*TAU/10,R=q?.40:.26,r0=.05;o.sheet((u,v)=>{const k=2*u-1,w=Math.sin(pi*(.14+.80*v))**.75*pi/10*1.02,r=mixN(r0,R,v);return [C(r,a+k*w,(q?-.02:-.065)-.045*Math.sin(pi*(.15+.75*v))*(1-.75*k*k)),.35+.60*(1-k*k)*(.35+.65*v),.20+.55*(1-Math.abs(k))*v]},6,5)}
   return o.lump(0,-.10,0,.062,.05,1,.9,8).geometry()})()
  // A whorl of leaf scrolls: thick grooved fronds sweep out from a flower, throw off side leaves and curl up at their ends.
  const coil=(()=>{const o=part(L),n=5,N=26
   const frond=(x,z,h,len,wide,bend,curl,y0)=>{const P=[];for(let j=0;j<=N;j++){const t=j/N;P.push([x,z,h]);h+=(bend+curl*Math.pow(t,3.2))/N;x+=len/N*Math.cos(h);z+=len/N*Math.sin(h)}
    o.sheet((u,v)=>{const e=2*u-1,[X,Z,H]=P[Math.round(v*N)],w=wide*(.42+.58*Math.sin(pi*Math.pow(v,.75)))*(1-.30*v)+(v>.93?wide*.12:0),rib=Math.abs(Math.cos(e*pi*1.5)),y=y0-wide*(1.15*Math.sqrt(Math.max(0,1-e*e))*(.80+.20*rib)+.5*Math.sin(pi*v));return [[X-e*w*Math.sin(H),y,Z+e*w*Math.cos(H)],(.30+.66*Math.sqrt(Math.max(0,1-e*e)))*(.66+.34*rib),.15+.6*rib*(1-e*e)]},12,N);const q=P[N];o.lump(q[0],y0-wide*.9,q[1],wide*.62,wide*.6,1,.9,6);return P}
   for(let i=0;i<n;i++){const a=i*TAU/n,P=frond(.13*Math.cos(a),.13*Math.sin(a),a+.75,.60,.068,-.5,-13,-.01)
    for(const [k,side,l] of [[4,1,.24],[8,1,.27],[12,1,.24],[16,1,.17],[7,-1,.19],[12,-1,.15]]){const [x,z,h]=P[k];frond(x,z,h+side*.55,l,.044,side*.6,side*5.0,-.004)}}
   for(let i=0;i<8;i++){const a=i*TAU/8;o.sheet((u,v)=>{const k=2*u-1,w=.44*Math.pow(Math.sin(pi*(.16+.76*v)),.6),R=mixN(.02,.155,v);return [C(R,a+k*w,-.075-.045*Math.sin(pi*.5*v)*(.5+.5*k*k)),.4+.6*v,.3+.6*Math.max(k*k*k*k,v*v*v)]},5,4)}
   for(let i=0;i<6;i++){const a=i*TAU/6;o.lump(.036*Math.cos(a),-.115,.036*Math.sin(a),.020,.020,1,1,5)}return o.lump(0,-.122,0,.024,.024,1,1,5).geometry()})()
  // An open flower: two rows of broad hollow petals round a beaded heart.
  const flower=(()=>{const o=part(L);for(const [n,R,y,h,d] of [[8,.50,-.03,0,.10],[8,.36,-.09,.5,.09],[6,.20,-.15,0,.06]])for(let i=0;i<n;i++){const a=(i+h)*TAU/n;o.sheet((u,v)=>{const k=2*u-1,w=pi/n*1.08*Math.pow(Math.sin(pi*(.16+.76*v)),.6),r=mixN(.05,R,v)*(1-.07*k*k*v);return [C(r,a+k*w,y-d*Math.sin(pi*.5*v)*(.55+.45*k*k)+.02*(1-k*k)),.30+.68*(.35+.65*v)*(.6+.4*k*k),.15+.75*Math.max(Math.pow(Math.abs(k),4),Math.pow(v,6))]},7,6)}
   for(let i=0;i<7;i++){const a=i*TAU/7;o.lump(.052*Math.cos(a),-.215,.052*Math.sin(a),.026,.026,1,1,5)}return o.lump(0,-.225,0,.034,.034,1,1,6).geometry('ceiling corner-flower')})()
  // A single curled leaf with a rib and a lobed edge, 1 long, that bends to one side.
  const spray=(()=>{const o=part(L);for(const [a0,k,turn] of [[0,1,1.5],[.75,.62,2.0],[-.7,.60,-1.6]])o.sheet((u,v)=>{const e=2*u-1,w=.155*k*Math.pow(Math.sin(pi*Math.min(1,.05+.95*Math.pow(v,.7))),.8)*(1+.22*Math.cos(v*pi*9)),f=k,b=a0+turn*v,X=f*(Math.sin(b)-Math.sin(a0))/turn,Z=-f*(Math.cos(b)-Math.cos(a0))/turn;return [[X-e*w*Math.sin(b),-.03-.17*Math.sin(pi*Math.min(1,.10+.78*v))*(1-.6*e*e)+.045*Math.exp(-e*e*26),Z+e*w*Math.cos(b)],(.22+.60*(1-Math.pow(Math.abs(e),2.5))-.22*Math.exp(-e*e*26))*(.55+.45*v),.10+.6*(1-Math.abs(e))*(.5+.5*v)]},6,9);return o.geometry('ceiling leaves')})()
  const bloom=(()=>{const o=part(L);for(let i=0;i<6;i++){const a=i*TAU/6;o.lump(.29*Math.cos(a),-.05,.29*Math.sin(a),.19,.13,.9,.65,6)}return o.lump(0,-.12,0,.15,.12,1,1,6).geometry()})()
  // A border at both ends: mouldings, a row of rosettes with small flowers between them, and beads.
  const strip=(()=>{const o=part(L);const run=[[0,4.40,.5,.2],[.02,4.385,.95,.7],[.05,4.385,.9,.5],[.06,4.41,.35],[.075,4.445,.2],[.315,4.445,.2],[.33,4.41,.35],[.34,4.375,.9,.5],[.375,4.375,.95,.8],[.395,4.40,.6,.3],[.40,4.478,.25]]
   for(let k=0;k<run.length-1;k++)o.sheet((u,v)=>[[A-mixN(run[k][0],run[k+1][0],v),mixN(run[k][1],run[k+1][1],v),(2*u-1)*B],mixN(run[k][2],run[k+1][2],v),mixN(run[k][3]??0,run[k+1][3]??0,v)],24,1);return o.geometry()})()
  const bead=part(L).lump(0,0,0,.014,.014,1,.8,5).geometry()
  // The end before the sanctum is .4 m deeper, so it has two of them.
  for(const [s,o] of [[1,0],[-1,0],[-1,.40]]){instance(strip,stone,X0+s*o,0,0,1,1,1,s>0?0:pi);const x=s*(A+o-.195),n=33,w=2*B/n
   for(let i=0;i<n;i++){const z=-B+(i+.5)*w;at(i%2?lotus:flower,x,z,.25,0,4.44);if(i)for(const d of [-1,1])at(bloom,x+d*.088,z-w/2,.062,0,4.440)}
   for(let i=0;i<134;i++)at(bead,s*(A+o-.357),-B+(i+.5)*2*B/134,1,0,4.372)}
  // The top of the walls, between their cornice and the ceiling: a cove with a row of leaves, so that no plain stone is left there either.
  {const cove=v=>[.02+.11*v*v,4.145+.30*v],W=.12,o=part(L);o.sheet((u,v)=>{const [d,y]=cove(v);return [[(u-.5)*W,y,-d],.45-.15*v,.15]},1,5)
   o.sheet((u,v)=>{const k=2*u-1,[d,y]=cove(.06+.86*v),w=v<.55?1:Math.sqrt(Math.max(0,1-((v-.55)/.45)**2)),e=1-k*k;return [[k*w*W*.46,y,-d-.028*Math.pow(e,.5)*Math.sin(pi*Math.min(1,.15+.85*v))-.004],.55+.45*e,.30+.5*(1-e)]},8,7);o.lump(W/2,4.40,-.125,.013,.018,1,.9,5);const g=o.geometry()
   const wall=(x,z,a,len)=>{const n=Math.round(len/W);for(let i=0;i<n;i++){const t=(i+.5)/n*len-len/2;instance(g,stone,X0+x+t*Math.cos(a),0,z-t*Math.sin(a),len/n/W,1,1,a)}}
   wall(-.2,4,0,10.6);wall(-.2,-4,pi,10.6);wall(5.10,0,pi/2,8);wall(-5.50,0,-pi/2,6.04);for(const s of [-1,1])wall(-5.10,s*3.51,-pi/2,.98)}
  // The field: the largest pieces are set by hand, then smaller and smaller ones fill what is left, the same in all four quarters.
  const R0=4.135,X1=A-EDGE-.015,Z1=B-.02,set=[],room=(x,z)=>{let d=Math.min(Math.hypot(x,z)-R0,X1-x,Z1-z);for(const q of set)d=Math.min(d,Math.hypot(x-q[0],z-q[1])-q[2],Math.hypot(x-q[0],z+q[1])-q[2]);return z<.03?Math.min(d,z===0?9:-1):Math.min(d,z)}
  const add=(x,z,r,g)=>{set.push([x,z,r,g===coil]);for(const s of [-1,1])for(const t of z?[-1,1]:[1])at(g,s*x,t*z,2*r,s*t>0?.4*set.length:pi-.4*set.length)}
  add(X1-.40,Z1-.40,.39,flower)
  // The room left at every point of the grid. Each new flower only takes some of it away.
  const grid=[];for(let x=2.0;x<X1;x+=.04)for(let z=0;z<Z1;z+=.04)grid.push([x,z,Math.min(Math.hypot(x,z)-R0,X1-x,Z1-z)])
  for(let q=0,seen=0;q<230;q++){let best=null
   for(;seen<set.length;seen++){const [a,b,r]=set[seen];for(const p of grid)p[2]=Math.min(p[2],Math.hypot(p[0]-a,p[1]-b)-r,Math.hypot(p[0]-a,p[1]+b)-r)}
   for(const [x,z,free] of grid){const d=z<.03?Math.min(free,z===0?9:-1):Math.min(free,z);if(!best||d>best[2])best=[x,z,d]}
   // Settle into the middle of the gap.
   for(let k=.02;k>.002;k/=2)for(const [u,v] of [[k,0],[-k,0],[0,k],[0,-k]])if(best[1]||!v){const d=room(best[0]+u,best[1]+v);if(d>best[2])best=[best[0]+u,best[1]+v,d]}
   const r=Math.min(best[2],q<7?.36:.24);if(r<.020)break;add(best[0],best[1],r*(r>.075?1.10:1.05),r>.075?(q%4===2?(q%8===2?lotus:flower):coil):bloom)}
  // Leaves cover the ground between and behind them, and run round the nearest flower like the wake of a wheel.
  for(let i=0,k=0;i<46;i++)for(let j=0;j<38;j++){const x=2.0+i*.108+.03*Math.sin(j*2.4+i),z=.03+j*.108+.03*Math.sin(i*1.7+j*3.1);if(x>X1-.02||z>Z1-.02||Math.hypot(x,z)<R0+.03)continue
   let q=null,d=9;for(const c of set){const e=Math.hypot(x-c[0],z-c[1])/c[2];if(c[2]>.07&&e*c[2]-c[2]<d){d=e*c[2]-c[2];q=c}}const near=Math.hypot(x-q[0],z-q[1])/q[2];if(near<(q[3]?.90:.92))continue
   k++;const size=.135+.03*Math.sin(k*1.9),a=Math.atan2(z-q[1],x-q[0])+(k%3?1.15:.55);for(const s of [-1,1])for(const t of [-1,1])at(spray,s*x,t*z,size,-Math.atan2(t*Math.sin(a),s*Math.cos(a)),4.474)}
 }
}
