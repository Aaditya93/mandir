// Sculpts the elephants: the head on the ship's bow (assets/figurehead/skin.json) and the standing pair at the bridge (assets/figurehead/standing.json). Run: node tools/figurehead.mjs
// The head, trunk, mouth, ears and neck are one blended volume, so the skin flows from one to the next. The pose and the ornaments follow the client's photograph;
// the anatomy (domes of the skull, brow, hollow temple, cheek, lower lip, ears) follows photographs of Asian elephants.
// Frame: f forward, y up from the deck, z to the side, in metres. Only the half with z >= 0 is stored; the page mirrors it.
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
const OUT=process.argv[2]??fileURLToPath(new URL('../assets/figurehead/',import.meta.url))
const {hypot,min,max,abs,sin,cos,exp,sqrt,PI}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)}
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k/4},smax=(a,b,k)=>-smin(-a,-b,k)
const ball=(p,c,r)=>{const a=(p[0]-c[0])/r[0],b=(p[1]-c[1])/r[1],d=(p[2]-c[2])/r[2],k=hypot(a,b,d),m=hypot(a/r[0],b/r[1],d/r[2]);return k<1e-6?-min(...r):k*(k-1)/m}
const cone=(p,a,b,ra,rb,flat=1)=>{const d=[b[0]-a[0],b[1]-a[1],(b[2]-a[2])*flat],q=[p[0]-a[0],p[1]-a[1],(p[2]-a[2])*flat],t=clamp((q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/(d[0]**2+d[1]**2+d[2]**2));return hypot(q[0]-d[0]*t,q[1]-d[1]*t,q[2]-d[2]*t)-mix(ra,rb,t)}
// Trunk: forward from the face, up, and back over the brow, with its tip hanging in front of the crown.
const spline=(rows,n)=>{const m=rows.length-1,o=[];for(let j=0;j<=n;j++){const q=min(m-1e-9,j/n*m),i=Math.floor(q),f=q-i,A=k=>rows[clamp(k,0,m)];o.push(rows[0].map((_,c)=>{const [a,b,d,e]=[A(i-1)[c],A(i)[c],A(i+1)[c],A(i+2)[c]];return b+.5*f*(d-a+f*(2*a-5*b+4*d-e+f*(3*(b-d)+e-a)))}))}return o}
const TRUNK=spline([[.18,1.97,.33],[.42,1.955,.275],[.64,2.03,.222],[.81,2.24,.192],[.885,2.53,.170],[.865,2.83,.152],[.71,3.07,.136],[.49,3.10,.122],[.325,2.94,.108],[.255,2.71,.096],[.27,2.55,.088]],70),RUN=[0];for(let i=1;i<TRUNK.length;i++)RUN.push(RUN[i-1]+hypot(TRUNK[i][0]-TRUNK[i-1][0],TRUNK[i][1]-TRUNK[i-1][1]))
// Where a point lies along the trunk is averaged over the pieces near it, so the rings run round without a break.
const near=new Float64Array(TRUNK.length*3)
const trunkAt=p=>{let best=9;for(let i=1;i<TRUNK.length;i++){const a=TRUNK[i-1],b=TRUNK[i],df=b[0]-a[0],dy=b[1]-a[1],L=df*df+dy*dy,t=clamp(((p[0]-a[0])*df+(p[1]-a[1])*dy)/L),qf=p[0]-a[0]-df*t,qy=p[1]-a[1]-dy*t,r=mix(a[2],b[2],t),d=hypot(qf,qy,p[2])-r;near[3*i]=d;near[3*i+1]=mix(RUN[i-1],RUN[i],t);near[3*i+2]=(qf*dy-qy*df)/sqrt(L)/r;if(d<best)best=d}
 let W=0,l=0,side=0;if(best<.2)for(let i=1;i<TRUNK.length;i++){const w=exp((best-near[3*i])/.006);if(w<1e-4)continue;W+=w;l+=w*near[3*i+1];side+=w*near[3*i+2]}return [best,W?l/W:0,W?side/W:0]}
// Ear: a thin folded sheet. u runs out and back from the head, v up, w to the front.
const ROOT=[-.36,1.80,.38],EU=[-.60,0,.80],EW=[.80,0,.60]
const EAR=spline([[-.06,.10],[.08,.30],[.30,.40],[.52,.36],[.68,.20],[.73,-.04],[.67,-.30],[.55,-.55],[.44,-.80],[.34,-1.0],[.24,-1.08],[.16,-.96],[.11,-.70],[.03,-.42],[-.07,-.18],[-.06,.10]],60)
const inEar=(u,v)=>{let d=1e9,s=1;for(let i=1;i<EAR.length;i++){const [au,av]=EAR[i-1],[bu,bv]=EAR[i],eu=bu-au,ev=bv-av,t=clamp(((u-au)*eu+(v-av)*ev)/(eu*eu+ev*ev||1));d=min(d,(u-au-eu*t)**2+(v-av-ev*t)**2);if((av>v)!==(bv>v)&&u<au+(v-av)/(bv-av)*eu)s=-s}return s*sqrt(d)}
let thick=.021 // half the thickness of the ear; the standing pair is sculpted on a coarser grid and needs more
const earAt=p=>{const a=p[0]-ROOT[0],b=p[2]-ROOT[2],u=a*EU[0]+b*EU[2],v=p[1]-ROOT[1],w=a*EW[0]+b*EW[2];if(u<-.4||u>1.1||v<-1.4||v>.75||abs(w)>.5)return [.3,u,v,w,1]
 const e=inEar(u,v),ang=Math.atan2(v+.1,u+.12),r=hypot(u,v),fold=.10*(u/.7)**2-.05+.12*ease(.22,.42,v)*(1-u*.4)+.030*sin(ang*11)*ease(.12,.6,r)+.05*sin(v*4.2+.6)*ease(.2,.7,u)-.07*ease(-.6,-1.05,v)
 return [.62*smax(abs(w-fold)-thick,e,.03),u,v,w-fold,e]}
const eyeC=[-.01,2.06,.36]
let bare=false // set while the cloth is laid, which rests on the head and not on the ears or the trunk's tip
const head=(q,parts)=>{ // the volume of the head; parts, when given, receives where the point lies
 const p=[q[0],q[1],abs(q[2])]
 let d=ball(p,[-.37,1.86,.12],[.37,.36,.29]);                              // twin domes of the skull
 d=smin(d,ball(p,[-.04,1.98,.13],[.34,.25,.245]),.14)                       // brow
 d=smin(d,ball(p,[-.02,1.78,.23],[.30,.22,.19]),.12)                        // cheekbone
 d=smin(d,cone(p,[-.20,1.60,.09],[.20,1.55,.06],.38,.335),.12)              // jaw
 d=smin(d,cone(p,[.22,1.50,.05],[.50,1.52,.02],.27,.135),.12)               // chin
 d=smin(d,cone(p,[.48,1.525,0],[.70,1.635,0],.12,.045,.72),.07)             // pointed lower lip
 let [t,l,side]=trunkAt([p[0],p[1],p[2]*.94]);if(bare&&p[1]>2.2)t=9;d=smin(d,t,.13)
 d=smin(d,cone(p,[.16,1.83,.25],[.50,1.835,.275],.15,.105),.08)             // sheath of the tusk
 d=smax(d,-ball(p,[-.24,2.02,.50],[.20,.17,.14]),.14)                       // hollow temple
 d=smax(d,-ball(p,[.13,2.05,.47],[.15,.10,.115]),.10)                       // hollow in front of the eye
 d=smin(d,ball(p,[-.02,2.07,.335],[.105,.075,.05]),.05)                     // lids
 // Mouth: open under the trunk, its corner drawn up into the cheek.
 const m=smax(cone([p[0],p[1],p[2]*.30],[.25,1.70,0],[.80,1.70,0],.030,.115),-(p[0]-.25),.03);d=smax(d,-m,.035)
 d=smin(d,cone(p,[.24,1.70,.34],[.30,1.61,.30],.03,.035),.06)
 const ear=bare?[.3,0,0,0,1]:earAt(p);d=smin(d,ear[0],.045)
 if(parts){parts.l=l;parts.side=side;parts.t=t;parts.ear=ear;parts.m=m}
 return d}
// The bust on the bow: the head on a neck that goes down into the collar.
const bust=(q,parts)=>{let d=head(q,parts);const p=[q[0],q[1],abs(q[2])]
 const w=[p[0],p[1],p[2]*.80];d=smin(d,cone(w,[-.44,1.72,0],[-.14,.62,0],.36,.44),.10)
 d=smin(d,cone(w,[-.02,1.14,0],[.06,.3,0],.34,.45),.12)
 return d}
const info={}
// Fine relief: rings of the trunk, soft wrinkles on the brow, cheek and neck.
const noise=(()=>{const h=(i,j,k)=>{const v=sin(i*127.1+j*311.7+k*74.7)*43758.5453;return v-Math.floor(v)};return (x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),s=t=>t*t*(3-2*t),u=s(x-i),v=s(y-j),w=s(z-k);let r=0;for(const a of [0,1])for(const b of [0,1])for(const c of [0,1])r+=h(i+a,j+b,k+c)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w);return r*2-1}})()
const rings=(l,side)=>{const out=ease(-.1,.55,side),w=l*(2*PI/.092);return mix(.003,.010,out)*(1-2*Math.pow(abs(cos(w/2)),mix(5,3.5,out)))*ease(.18,.6,l)}
// The standing elephant, sculpted round the same head at twice its size: B turns metres on the terrace (feet at 0) into the frame of the head.
const SCALE=.5,AT=[.83,.33],B=(f,y,z=0)=>[(f-AT[0])/SCALE,(y-AT[1])/SCALE,z/SCALE],R=(...r)=>r.map(v=>v/SCALE)
const standing=(q,parts)=>{const p=[q[0],q[1],abs(q[2])],w=[p[0],p[1],p[2]*.82],far=p[0]<-.75&&!parts?9:head(q,parts)
 let b=ball(p,B(-.16,.95),R(.60,.40,.385))                                   // barrel
 b=smin(b,ball(p,B(-.12,1.12),R(.50,.27,.24)),.25)                           // arched back
 b=smin(b,ball(p,B(.27,.98,.05),R(.27,.38,.30)),.24)                         // shoulder
 b=smin(b,ball(p,B(-.56,.93,.06),R(.28,.38,.29)),.24)                        // hip
 for(const [a,c,d,ra,rb,rc] of [[[.33,.72,.20],[.35,.40,.215],[.37,.09,.22],.165,.130,.118],[[-.58,.74,.20],[-.53,.40,.215],[-.60,.09,.22],.185,.138,.115]]){let l=cone(p,B(...a),B(...c),...R(ra,rb));l=smin(l,cone(p,B(...c),B(...d),...R(rb,rc)),.05);l=smin(l,ball(p,B(d[0]+.015,.055,d[2]),R(.150,.085,.142)),.06);b=smin(b,l,.16)}
 b=smax(b,-(p[1]-B(0,0)[1]),.02)                                             // flat soles
 b=smin(b,cone(w,B(.63,1.21),B(.22,1.0),...R(.195,.29)),.20)                 // neck
 for(const [a,c,ra,rb] of [[[-.80,1.12],[-.905,.92],.045,.03],[[-.905,.92],[-.925,.62],.03,.022],[[-.925,.62],[-.915,.50],.022,.034]])b=smin(b,cone(p,B(...a),B(...c),...R(ra,rb)),.05)
 return smin(far,b,.09)}
// Pale nails on the feet, and a little pink on the edge of the chest.
const nails=(p,to)=>{const y=p[1]*SCALE+AT[1],f=p[0]*SCALE+AT[0],z=abs(p[2])*SCALE;if(y>.10)return;for(const c of [.37,-.60])for(const a of [-.95,-.32,.32,.95]){const d=hypot(f-c-.015-.150*cos(a),z-.22-.142*sin(a));to([.93,.89,.84],ease(.036,.024,d)*ease(.085,.065,y))}}
let rough=bust
const fine=q=>{let d=rough(q,info);const on=ease(.05,-.01,info.t);d-=rings(info.l,info.side)*on
 const calm=ease(0,.05,info.ear[0]);d-=.0022*calm*(1-on)*(noise(q[0]*7,q[1]*15,abs(q[2])*9)+.5*noise(q[0]*15,q[1]*30,abs(q[2])*18));return d}
const grad=(fn,p,e)=>{const g=[0,1,2].map(i=>{const a=[...p],b=[...p];a[i]+=e;b[i]-=e;return fn(a)-fn(b)}),l=hypot(...g)||1;return g.map(v=>v/l)}

// Surface nets on the half z >= 0. The first layer of cells straddles the middle.
const mesh=(H,lo,size,extra=()=>{})=>{
lo=[...lo,-.5*H];const n=size.map(v=>Math.ceil(v/H)),S=[n[0]+1,n[1]+1,n[2]+1],V=new Float32Array(S[0]*S[1]*S[2]),at=(i,j,k)=>(k*S[1]+j)*S[0]+i
for(let k=0;k<S[2];k++)for(let j=0;j<S[1];j++)for(let i=0;i<S[0];){const d=rough([lo[0]+i*H,lo[1]+j*H,lo[2]+k*H]);V[at(i,j,k)]=d;i++
 // Far from the surface the next few points need no look.
 let skip=Math.min(S[0]-i,Math.floor((abs(d)*.55)/H)-1);while(skip-->0){V[at(i,j,k)]=d;i++}}
const cell=new Int32Array(V.length).fill(-1),pos=[],nor=[],col=[],idx=[]
for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++){
 let c=0,x=0,y=0,z=0;const v=(a,b,e)=>V[at(i+a,j+b,k+e)]
 for(const [a,b] of [[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[4,5],[4,6],[3,7],[5,7],[6,7]]){const A=[a&1,a>>1&1,a>>2&1],B=[b&1,b>>1&1,b>>2&1],p=v(...A),q=v(...B);if(p<0===q<0)continue;const t=p/(p-q);x+=mix(A[0],B[0],t);y+=mix(A[1],B[1],t);z+=mix(A[2],B[2],t);c++}
 if(!c)continue
 let p=[lo[0]+(i+x/c)*H,lo[1]+(j+y/c)*H,k?lo[2]+(k+z/c)*H:0]
 for(let r=0;r<2;r++){const g=grad(rough,p,.004),d=clamp(fine(p),-H,H);p=p.map((q,m)=>q-g[m]*d)}if(!k)p[2]=0
 const g=grad(fine,p,.006);if(!k){g[2]=0;const l=hypot(...g)||1;g[0]/=l;g[1]/=l}
 cell[at(i,j,k)]=pos.length;pos.push(p);nor.push(g)
 // Colour: pale lavender marble; pink under the trunk and inside the ears and mouth; shade gathers in the folds.
 const d=fine(p),I={...info,ear:[...info.ear]};let o=0;for(const [s,w] of [[.03,.9],[.07,.6],[.14,.4],[.26,.22]])o+=w*clamp((s-rough(p.map((q,m)=>q+g[m]*s)))/s);const ao=clamp(1-o*.75)
 let c3=[.80,.78,.83];const to=(b,t)=>{c3=c3.map((q,m)=>mix(q,b[m],clamp(t)))},trunk=ease(.03,0,I.t)*ease(.28,.62,I.l),under=ease(.05,.5,I.side)*trunk,groove=clamp(-rings(I.l,I.side)/.0105)*trunk
 to([.93,.74,.75],under*.95);to([.42,.36,.50],groove*(.16+.30*under))
 const inside=I.ear[0]<.012&&I.ear[3]>0?ease(-.035,-.075,I.ear[4])*ease(-.02,.12,I.ear[1]):0;to([.94,.70,.70],inside);to([.62,.32,.40],inside*.55*ease(.2,.9,-sin(Math.atan2(I.ear[2]+.1,I.ear[1]+.12)*11)))
 to([.62,.17,.13],ease(.022,.0,I.m)*ease(.24,.32,p[0])*ease(.30,.20,abs(p[2]))*ease(.66,.56,p[0]));to([.90,.55,.42],ease(.05,.03,I.m)*ease(.018,.03,I.m)*ease(.2,.28,p[0])*ease(.62,.5,p[0]))
 to([.34,.31,.52],.75*exp(-(((p[0]+.02)/.15)**2+((p[1]-2.065)/.09)**2))*ease(.2,.3,abs(p[2])))
 extra(p,to);to([.25,.19,.27],(1-ao)*.80);col.push(c3)}
for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++){const a=V[at(i,j,k)]<0
 const quad=(b,c,d,e,flip)=>{const q=[b,c,d,e].map(t=>cell[t]);if(q.some(t=>t<0))return;flip?idx.push(q[0],q[2],q[1],q[0],q[3],q[2]):idx.push(q[0],q[1],q[2],q[0],q[2],q[3])}
 if(j&&k&&a!==V[at(i+1,j,k)]<0)quad(at(i,j-1,k-1),at(i,j,k-1),at(i,j,k),at(i,j-1,k),!a)
 if(i&&k&&a!==V[at(i,j+1,k)]<0)quad(at(i-1,j,k-1),at(i-1,j,k),at(i,j,k),at(i,j,k-1),!a)
 if(i&&j&&a!==V[at(i,j,k+1)]<0)quad(at(i-1,j-1,k),at(i,j-1,k),at(i,j,k),at(i-1,j,k),!a)}
return {pos,nor,col,idx}}
// Points on the skin for the ornaments: where a ray from outside first meets it.
const march=(from,to)=>{const l=hypot(...to.map((v,i)=>v-from[i])),r=to.map((v,i)=>(v-from[i])/l);let t=0;for(let i=0;i<200&&t<l;i++){const d=rough(from.map((v,m)=>v+r[m]*t));if(d<.001)break;t+=d*.6}const p=from.map((v,m)=>v+r[m]*t);return [...p,...grad(rough,p,.01)].map(v=>+v.toFixed(4))}
const cloths=()=>{bare=true;const r=Array.from({length:49},(_,i)=>{const a=(i/48*2-1)*1.75,edge=.60+.21*exp(-((a/.30)**2))+.27*exp(-(((abs(a)-1.55)/.32)**2))-.035*abs(sin(a*9));return Array.from({length:11},(_,j)=>{const h=mix(.02,edge,j/10),dir=[Math.cos(a)*sin(h*1.45),0,sin(a)*sin(h*1.45)],y=cos(h*1.45),c=[-.30,1.86,0],ax=[-.30,.954],D=[dir[0]*ax[1]+y*ax[0],y*ax[1]-dir[0]*ax[0],dir[2]];return march(c.map((v,m)=>v+D[m]*1.1),c)})});bare=false;return r}
const b64=a=>Buffer.from(a.buffer).toString('base64'),short=rows=>rows.map(r=>r.map(p=>p.map(v=>+v.toFixed(3))))
fs.mkdirSync(OUT,{recursive:true})
const write=(name,{pos,nor,col,idx},more)=>{
 if(pos.length>65535)throw Error('Too many points: '+pos.length)
 const lo=[0,1,2].map(m=>pos.reduce((a,p)=>min(a,p[m]),9)),hi=[0,1,2].map(m=>pos.reduce((a,p)=>max(a,p[m]),-9)),span=lo.map((v,m)=>hi[m]-v)
 fs.writeFileSync(OUT+name,JSON.stringify({lo,span,pos:b64(new Uint16Array(pos.flatMap(p=>p.map((v,m)=>Math.round((v-lo[m])/span[m]*65535))))),nor:b64(new Int8Array(nor.flat().map(v=>Math.round(v*127)))),col:b64(new Uint8Array(col.flat().map(v=>Math.round(clamp(v)*255)))),idx:b64(new Uint16Array(idx)),...more}))
 console.log(name,pos.length,'points',idx.length/3,'triangles',lo.map((v,m)=>v.toFixed(2)+','+hi[m].toFixed(2)).join('  '),fs.statSync(OUT+name).size)}
write('skin.json',mesh(.017,[-1.02,.32],[2.16,2.98,1.12]),{eye:march([-.01,2.07,1.2],[-.01,2.07,0]),cloth:short(cloths())})
// The pair at the bridge. `saddle` is the cloth on its back: rows across, from one flank over the back to the other.
rough=standing;thick=.036
write('standing.json',mesh(.024,[-3.75,-.72],[4.9,4.05,1.12],nails),{scale:SCALE,at:AT,saddle:short(Array.from({length:21},(_,i)=>{const f=mix(-.56,.12,i/20);return Array.from({length:41},(_,j)=>{const a=(j/40*2-1)*1.78,c=B(f,.98),d=[0,cos(a)*2,sin(a)*2];return march(c.map((v,m)=>v+d[m]),c)})}))})
