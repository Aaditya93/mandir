// ---- Roof terrace: nine small shrines on the U-shaped roof, joined by an open marble walk.
// Positions follow the client's sketch: five along the back, two on each side. They were first drawn at 9 x 6 ft (2.743 x 1.829 m); BIG enlarges them to 13.5 x 9 ft and TALL raises walls and spire.
// Everything here is drawn from the terrace floor up, so `lift` raises it as one piece.
const TERRACE=8.16,{spireS,amalakaG,figureS}=temple.materials,dhwaja=surface(0xc23a22),saffronGilt=surface(0xd9a552)
const seated=new T.MeshStandardMaterial({color:0xf6f2ea,roughness:.36,vertexColors:true});seated.userData.statue=true;figureS.near=26
const porches=[],STEP=1.15/7,TREAD=.28,BIG=1.5,TALL=1.4,FRONT=BIG*1.829/2+.11
const roofStops=[],roofStop=(x,z,w,d)=>roofStops.push([x-w/2,z-d/2,x+w/2,z+d/2])
const shrines=[...[-2.8,9.6,22,34.4,46.8].map(x=>[x,-12,0]),...[-5,7].map(z=>[-4,z,pi/2]),...[-5,7].map(z=>[48,z,-pi/2])]
// The gallery floors met only at a corner point; close both corners on each storey.
for(const x of [-5.5,49.5])for(let f=0;f<2;f++){box(x,f*4+3.91,-13.5,3.1,.24,3.1,trim);box(x,f*4+.04,-13.5,3,.022,3,corridor)}
lift=TERRACE
{
 // One continuous floor, with a parapet only where the roof ends.
 for(const [a,b,c,d] of [[-24,60,-26,-12.1],[-24,-4.1,-12.1,12],[48.1,60,-12.1,12]]){
  box((a+b)/2,-.08,(c+d)/2,b-a,.1,d-c,pinkS)
 }
 for(const [a,b,c,d] of [[-23.55,59.55,-25.7,-12.4],[-23.55,-4.4,-12.4,11.7],[48.4,59.55,-12.4,11.7]])plane(scene,(a+b)/2,TERRACE,(c+d)/2,b-a,d-c,temple.materials.terraceP)
 for(const x of [-23.86,59.86]){box(x,.18,-25,.34,.74,2,lime);box(x,.54,-25,.46,.1,2,pinkS);for(let i=0;i<2;i++)instance(sphere,trim,x,.74,-24.6-.8*i,.1,.24,.15)}
}
const flag=new T.BoxGeometry()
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
 // Flag on its staff.
 at(.17,Y+5,-.2,.028,2.1,.028,brass);at(.17,Y+6.06,-.2,.34,.03,.03,brass)
 for(const [k,c] of [[0,dhwaja],[1,trim],[2,dhwaja]])at(.45+.02*k,Y+5.88-.13*k,-.2+.012*k,.5-.05*k,.13,.012,c,flag,-.12)
}
for(const s of shrines)shrine9x6(...s)
// Open marble walk, 10 ft wide, past all nine shrines, with a paved court in front of each.
{
 for(const [a,b,c,d] of [[-9.7,53.7,-17.7,-14.7],[-9.7,-6.7,-14.7,9.25],[50.7,53.7,-14.7,9.25]]){const x=(a+b)/2,z=(c+d)/2;box(x,.015,z,b-a+.24,.03,d-c+.24,pinkS);box(x,.03,z,b-a,.04,d-c,corridor)}
 for(const [x,z,a] of shrines){const v=7.9,X=x-v*Math.sin(a),Z=z-v*Math.cos(a);box(X,.012,Z,a?4.5:5.3,.03,a?5.3:4.5,pinkS);box(X,.027,Z,a?4.4:5.1,.04,a?5.1:4.4,corridor)}
}
// Stone benches beside the walk. The rest of the terrace is open tiled floor.
function bench(x,z,a){for(const s of [-1,1])box(x+s*.62*Math.cos(a),.2,z-s*.62*Math.sin(a),.18,.4,.4,pinkS,a);box(x,.43,z,1.7,.07,.48,trim,a);roofStop(x,z,a?.5:1.7,a?1.7:.5)}
for(const x of [3.4,15.8,28.2,40.6])bench(x,-18.45,0)
bench(-10.45,1,pi/2);bench(54.45,1,pi/2)
// Stair and lift rooms, where the architect's plan draws them: [x0,z0,x1,z1, direction the door faces, lift room].
// The plan's back wall steps out further on the right than this model's straight one, so that pair sits 2.4 m forward.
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
const rooms=[[-14.4,-22,-11.1,-17.5,0],[-16.6,-20.5,-14.4,-17.6,0,1],[40.55,-25.5,43.95,-21.05,0],[38.35,-24.1,40.55,-21.15,0,1]]
for(const r of rooms){roofRoom(...r);roofStop((r[0]+r[2])/2,(r[1]+r[3])/2,r[2]-r[0]+.2,r[3]-r[1]+.2)}
// The second block has one pair in the middle of each side of its court.
lift=12.17
for(const r of [[100.3,-35.4,103.7,-30.9,0],[102,-30.5,104,-28,0,1],[100.3,6.8,103.7,11.3,pi],[99.9,3.9,101.9,6.4,pi,1],[122.9,-13.6,127.4,-10.2,-pi/2],[120,-11.9,122.5,-9.9,-pi/2,1],[80,-10.8,84.5,-7.4,pi/2],[82,-7,84.5,-5,pi/2,1]])roofRoom(...r)
lift=0
// Height above the terrace: the steps of each shrine, then its floor.
const rise=(x,z)=>{for(const [cx,cz,co,si] of porches){const dx=x-cx,dz=z-cz,u=dx*co-dz*si,v=dx*si+dz*co;if(Math.abs(u)<1.1&&v>0&&v<FRONT+6*TREAD)return v<FRONT?1.15:STEP*(6-Math.floor((v-FRONT)/TREAD))}return .05}
const terrace={y:TERRACE+.05,height:(x,z)=>TERRACE+rise(x,z),free(x,z,fx=x,fz=z,p=.28){
 if(Math.abs(rise(x,z)-rise(fx,fz))>.21)return false
 const back=x>-23.4&&x<59.4&&z>-25.4&&z<-12.6,left=x>-23.4&&x<-4.6&&z>-25.4&&z<11.4,right=x>48.6&&x<59.4&&z>-25.4&&z<11.4
 return (back||left||right)&&!roofStops.some(([a,b,c,d])=>x>a-p&&x<c+p&&z>b-p&&z<d+p)
}}
