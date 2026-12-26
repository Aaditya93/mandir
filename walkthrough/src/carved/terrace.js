// ---- Roof terrace: nine small shrines on the U-shaped roof, on one open marble floor (laid in building.js).
// Positions are the client's choice: six along the back, three on the left wing, and the right wing (x > 40) left empty. Both rows are spaced 7.8 m. They were first drawn at 9 x 6 ft (2.743 x 1.829 m); BIG enlarges them to 13.5 x 9 ft and TALL raises walls and spire.
// Everything here is drawn from the terrace floor up, so `lift` raises it as one piece.
const TERRACE=LEVELS[2],{figureS}=temple.materials,saffronGilt=surface(0xd9a552)
const seated=new T.MeshStandardMaterial({color:0xf6f2ea,roughness:.36,vertexColors:true});seated.userData.statue=true;figureS.near=26
const porches=[],STEP=1.15/7,TREAD=.28,BIG=1.5,TALL=1.4,FRONT=BIG*1.829/2+.11
const roofStops=[],roofStop=(x,z,w,d)=>roofStops.push([x-w/2,z-d/2,x+w/2,z+d/2])
// The row behind the ship's stern stands 8 ft further back than the rest.
const SETBACK=2.5
const shrines=[...[-2.8,5,12.8,20.6,28.4,36.2].map(x=>[x,-12,0]),...[-9.7,-1.9,5.9].map(z=>[-4-SETBACK,z,pi/2])]
lift=TERRACE
function shrine9x6(x,z,a){
 const co=Math.cos(a),si=Math.sin(a),V=8.36,W=2.743,D=1.829,cx=x-V*si,cz=z-V*co
 // Local frame at the middle of the shrine: positive v faces the lobby.
 const raw=(u,y,v,w,h,d,m,g=cube,b=0,t=0)=>instance(g,m,cx+u*co+v*si,y,cz-u*si+v*co,w,h,d,a+t,b)
 // The base and steps keep their height, so the climb stays easy; everything above grows.
 const at=(u,y,v,w,h,d,...k)=>raw(u*BIG,y<1.12?y:1.11+(y-1.11)*TALL,v*BIG,w*BIG,y<1.12?h:h*TALL,d*BIG,...k)
 const block=(u,v,w,d)=>roofStop(cx+u*co+v*si,cz-u*si+v*co,a?d:w,a?w:d)
 for(const q of [-1,1]){block(q*1.03*BIG,0,.98*BIG,D*BIG+.3);block(q*1.2,FRONT+3*TREAD,.2,6*TREAD);block(q*1.95,FRONT+6*TREAD,.4,.4)}
 block(0,-.25*BIG,1.1*BIG,1.4*BIG);porches.push([cx,cz,co,si])
 // Moulded base, 2 ft higher than a single plinth: foot, elephant course, scroll course, cap.
 for(const [k,e,t,mm] of [[.1,.28,.12,trim],[.19,.2,.06,pinkS],[.42,.12,.4,gajaP],[.65,.2,.06,pinkS],[.83,.1,.3,velaP],[1.01,.18,.06,pinkS],[1.075,.26,.07,trim]])at(0,k,0,W+e,t,D+e-.04,mm)
 // Six steps and the threshold, between low carved side walls.
 for(let i=1;i<7;i++){const h=i*STEP,v=FRONT+(6.5-i)*TREAD;raw(0,h/2,v,2.2,h,TREAD,pinkS);raw(0,h-.02,v+.015,2.2,.04,TREAD+.03,trim)
  for(const q of [-1,1]){raw(q*1.2,(h+.2)/2,v,.2,h+.2,TREAD,velaP);raw(q*1.2,h+.225,v,.26,.05,TREAD+.02,trim)}}
 at(0,1.13,D/2+.06,1.2,.04,.24,trim)
 // A stone lamp stands on each side of the steps.
 for(const q of [-1,1]){const u=q*1.95,v=FRONT+6*TREAD,at=raw;at(u,.14,v,.4,.2,.4,trim);at(u,.36,v,.32,.26,.32,velaP);at(u,.52,v,.4,.06,.4,pinkS);at(u,.54,v,.66,.42,.66,trim,shaft);at(u,1.28,v,.17,.08,.17,pinkS,tier);at(u,1.42,v,.85,.85,.85,brass,bowl);at(u,1.6,v,.03,.075,.03,flame,smooth);lanterns.push([cx+u*co+v*si,TERRACE+1.75,cz-u*si+v*co,5])}
 // Walls, open at the front.
 const y=1.11,h=2.3,m=y+h/2,lime=trim
 at(0,m,-D/2+.08,W,h,.16,lime);for(const s of [-1,1]){at(s*(W/2-.08),m,0,.16,h,D,lime);at(s*(W/2-.41),m,D/2-.09,.82,h,.18,lime)}
 at(0,y+2.12,D/2-.09,W,.36,.18,lime);at(0,y+.02,0,W-.2,.04,D-.2,corridor);at(0,y+2.24,0,W-.2,.06,D-.2,trim)
 // Carved figures on every face, between a lower and an upper moulding.
 for(const s of [-1,1]){
  at(s*(W/2-.36),y+1.2,D/2+.01,.44,1.3,.06,janghaP);at(s*(W/2-.36),y+.5,D/2+.03,.54,.07,.12,pinkS);at(s*(W/2-.36),y+1.9,D/2+.03,.54,.07,.12,pinkS)
  at(s*.63,y+1.02,D/2+.03,.15,2.0,.14,velaP);at(s*.63,y+.12,D/2+.05,.22,.2,.2,trim);at(s*.63,y+1.98,D/2+.05,.24,.12,.2,trim)
  at(s*(W/2+.01),y+1.2,0,.06,1.3,1.15,janghaP);for(const k of [.5,1.9])at(s*(W/2+.03),y+k,0,.12,.07,1.3,pinkS)
  for(const q of [-1,1])at(s*(W/2-.02),y+h/2,q*(D/2-.02),.16,h,.16,trim)
 }
 at(0,y+1.2,-D/2-.01,1.9,1.3,.06,janghaP);for(const k of [.5,1.9])at(0,y+k,-D/2-.03,2.1,.07,.12,pinkS)
 at(0,y+2.1,D/2+.02,1.5,.2,.14,velaP);at(0,y+2.24,D/2+.06,1.7,.07,.26,trim)
 for(const [k,e,t,mm] of [[2.34,.12,.1,pinkS],[2.43,.34,.09,trim],[2.55,.1,.16,velaP],[2.67,.26,.08,trim]])at(0,y+k,0,W+e,t,D+e,mm)
 at(0,y+2.36,D/2+.24,2,.07,.6,pinkS);at(0,y+2.43,D/2+.2,1.8,.07,.5,trim);for(const q of [-1,1])at(q*.75,y+2.24,D/2+.2,.14,.2,.34,pinkS)
 // The seated Jina on a lotus seat, under a lamp, before a gilded halo.
 at(0,y+.14,-.36,1.3,.24,.74,velaP);at(0,y+.29,-.36,1.4,.06,.8,trim)
 for(let i=0;i<13;i++){const t=pi*i/12;at(.4*Math.cos(t),y+.4,-.36+.24*Math.sin(t),.1,.05,.07,trim,smooth,0,t)}
 at(0,y+1.05,-.74,1.36,1.5,.04,pinkS);at(0,y+1.22,-.70,.44,.44,.03,saffronGilt,smooth);at(0,y+1.22,-.70,1.55,1.55,1.1,brass,ring)
 instance(figureS,seated,cx-.36*BIG*si,y+.42*TALL,cz-.36*BIG*co,.59*.72*BIG,.73*.72*BIG,.59*.72*BIG,a+pi/2)
 at(0,y+2.12,.1,.014,.2,.014,bronze);at(0,y+2.0,.1,.5,.5,.5,brass,bowl);at(0,y+2.09,.1,.02,.045,.02,flame,smooth)
 lanterns.push([cx+.3*si,TERRACE+y+1.8*TALL,cz+.3*co,7])
 // Curved tower with a smaller spire climbing its front and one on each shoulder.
 const tower=(u,Y,v,w,H,d=w)=>{
  at(u,Y,v,w,H,d,jalaW,spireS);const r=Math.min(w,d)*.185
  at(u,Y+H+.1*r,v,.7*r,.3*r,.7*r,pinkS,tier);at(u,Y+H+.55*r,v,r,r*.4,r,trim,amalakaG);at(u,Y+H+.85*r,v,.62*r,.2*r,.62*r,trim,tier);at(u,Y+H+1.0*r,v,r*.8,r*.95,r*.8,brass,kalash)
 }
 const Y=y+2.71
 at(0,Y+.07,0,2.3,.14,1.72,velaP);at(0,Y+.17,0,2.4,.06,1.8,trim)
 tower(0,Y+.2,-.08,2.06,3.6,1.62);tower(0,Y+.2,.6,1.05,2.1,.62);tower(0,Y+.2,.78,.6,1.15,.34)
 for(const s of [-1,1]){tower(s*1.02,Y+.02,-.05,.66,1.9,.92);tower(s*1.1,Y+.02,.62,.4,.8,.42);tower(s*1.1,Y+.02,-.66,.4,.8,.42)}
 // The same curling flag as the main temple, at the scale of this spire.
 banner((u,y,v,w,h,d,m,g)=>raw(u-.36,y,v-.12,w,h,d,m,g),1.11+(Y+3.72-1.11)*TALL,.6)
}
for(const s of shrines)shrine9x6(...s)
// Stone benches. The whole terrace is one open marble floor, patterned like the courtyard.
function bench(x,z,a){for(const s of [-1,1])box(x+s*.62*Math.cos(a),.2,z-s*.62*Math.sin(a),.18,.4,.4,pinkS,a);box(x,.43,z,1.7,.07,.48,trim,a);roofStop(x,z,a?.5:1.7,a?1.7:.5)}
for(const x of [1.1,8.9,24.5,32.3])bench(x,-18.45,0)
for(const z of [-5.8,2])bench(-12.95,z,pi/2)
// Lift rooms stand over their shafts, and every staircase ends in a room with an open door onto the roof.
function roofRoom(x0,z0,x1,z1,a,hoist){
 const x=(x0+x1)/2,z=(z0+z1)/2,turned=Math.abs(Math.sin(a))>.5,w=turned?z1-z0:x1-x0,d=turned?x1-x0:z1-z0,h=hoist?3.3:2.7,co=Math.cos(a),si=Math.sin(a)
 const at=(u,y,v,W,H,D,m,g=cube)=>instance(g,m,x+u*co+v*si,y,z-u*si+v*co,W,H,D,a)
 at(0,h/2,0,w,h,d,lime);at(0,.07,0,w+.22,.14,d+.22,trim);at(0,.33,0,w+.1,.36,d+.1,gajaP);at(0,.55,0,w+.2,.07,d+.2,pinkS)
 at(0,h-.3,0,w+.08,.3,d+.08,velaP);at(0,h-.08,0,w+.36,.1,d+.36,pinkS);at(0,h+.02,0,w+.5,.1,d+.5,trim);at(0,h+.13,0,w+.16,.14,d+.16,pinkS);at(0,h+.23,0,w+.26,.06,d+.26,trim)
 for(const p of [-1,1])for(const q of [-1,1]){at(p*(w/2-.1),h/2+.1,q*(d/2-.1),.3,h-1,.3,trim);at(p*(w/2-.1),h+.26,q*(d/2-.1),.5,.5,.5,trim,finialG)}
 const D=hoist?1.1:1.3,f=d/2
 at(0,1.1,f+.02,D+.3,2.2,.1,pinkS);at(0,1.06,f+.05,D,2.1,.1,hoist?brass:oak);at(0,1.06,f+.095,.03,2.08,.03,bronze);at(0,2.26,f+.12,D+.6,.1,.36,pinkS);at(0,2.33,f+.1,D+.5,.06,.3,trim)
 if(!hoist)for(const s of [-1,1]){for(const y of [.6,1.55])at(s*.32,y,f+.11,.46,.78,.04,oak);at(s*.09,1.05,f+.14,.03,.2,.03,brass)}
 for(const s of [-1,1])if(d>3){at(s*(w/2+.02),1.5,0,.08,.9,1.5,jalaW);at(s*(w/2+.05),2.0,0,.16,.08,1.7,pinkS);at(s*(w/2+.05),1.0,0,.16,.08,1.7,trim)}
}
// Walls 20 cm thick round the stairwell, with a doorway 1.3 m wide on side n and a canopy over it.
function headRoom(b,[x0,z0,x1,z1],n){
 const H=2.7,t=.2,W=1.3,x=(x0+x1)/2,z=(z0+z1)/2,{at,L}=frameOf(n,n===0?z1:n===2?z0:n===1?x1:x0,n%2?z0:x0,n%2?z1:x1),D=n%2?x1-x0:z1-z0,list=roofSolids[b],m=L/2
 for(const s of [0,1])at(s?L-t/2:t/2,H/2,-D/2,t,H,D,lime);at(m,H/2,-D+t/2,L-.02,H,t,lime)
 for(const s of [-1,1])at(m+s*(W/2+(L-W)/4),H/2,-t/2,(L-W)/2,H,t,lime);at(m,(DOOR_TOP+H)/2,-t/2,W,H-DOOR_TOP,t,lime)
 for(const s of [-1,1]){at(m+s*(W/2-.03),DOOR_TOP/2,-.08,.07,DOOR_TOP,.3,pinkS);at(m+s*(W/2-.02),DOOR_TOP/2,.42,.05,DOOR_TOP-.06,.66,oak);for(const h of [.6,1.5])at(m+s*(W/2-.02),h,.42,.07,.6,.44,honey)}
 at(m,DOOR_TOP+.05,-.02,W+.4,.12,.4,pinkS);at(m,DOOR_TOP+.14,.25,W+.7,.07,.8,trim)
 box(x,H+.06,z,x1-x0+.4,.12,z1-z0+.4,trim);box(x,H-.1,z,x1-x0+.14,.22,z1-z0+.14,velaP);box(x,H+.17,z,x1-x0+.24,.1,z1-z0+.24,pinkS)
 // A pierced opening on each long side gives the landing daylight and air.
 for(const s of [0,1]){const u=s?L-t/2:t/2;at(u,1.7,-D*.55,t+.06,.8,1.4,jalaW);at(u,2.14,-D*.55,t+.12,.08,1.6,pinkS);at(u,1.26,-D*.55,t+.12,.08,1.6,trim)}
 for(const p of [x0+.2,x1-.2])for(const q of [z0+.2,z1-.2])instance(finialG,trim,p,H+.22,q,.5,.5,.5)
 instance(bowl,brass,x,H-.6,z);instance(smooth,flame,x,H-.44,z,.03,.075,.03);lanterns.push([x,lift+H-.7,z,8])
 // Walls for walking, with the doorway left out.
 list.push([x0,z0,x0+t,z1],[x1-t,z0,x1,z1],[x0,z0,x1,z0+t],[x0,z1-t,x1,z1])
 const k=list.length-(n===0?1:n===2?2:n===3?4:3),[a,c,d,e]=list[k];list.splice(k,1,...(n%2?[[a,c,d,(c+e)/2-W/2],[a,(c+e)/2+W/2,d,e]]:[[a,c,(a+d)/2-W/2,e],[(a+d)/2+W/2,c,d,e]]))
}
for(const b of ['w','e']){
 lift=LEVELS[floorsOf(b)]
 for(const s of STAIRS)if(s.b===b)headRoom(b,s.head,s.door)
 for(const [q,x0,z0,x1,z1,n] of PLAN.lifts)if(q===b){roofRoom(x0,z0,x1,z1,[0,pi/2,pi,-pi/2][n],1);roofSolids[b].push([x0-.1,z0-.1,x1+.1,z1+.1])}
}
lift=0
// Height above the terrace: the steps of each shrine, then its floor.
const rise=(x,z)=>{for(const [cx,cz,co,si] of porches){const dx=x-cx,dz=z-cz,u=dx*co-dz*si,v=dx*si+dz*co;if(Math.abs(u)<1.1&&v>0&&v<FRONT+6*TREAD)return v<FRONT?1.15:STEP*(6-Math.floor((v-FRONT)/TREAD))}return .01}
// The railing keeps people 45 cm from the roof's edge.
const onRoof=(b,x,z,m=.5)=>[-m,m].every(p=>[-m,m].every(q=>within(PLAN[b].plan,x+p,z+q)))
const terrace={y:TERRACE+.01,height:(x,z)=>TERRACE+rise(x,z),free(x,z,fx=x,fz=z,p=.28){
 if(Math.abs(rise(x,z)-rise(fx,fz))>.21)return false
 return onRoof('w',x,z)&&!roofStops.some(([a,b,c,d])=>x>a-p&&x<c+p&&z>b-p&&z<d+p)&&!roofSolids.w.some(([a,b,c,d])=>x>a-.2&&x<c+.2&&z>b-.2&&z<d+.2)
}}
