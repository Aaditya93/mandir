// ---- The rock hill under the three small shrines of the left wing, after the client's picture: black rock cliffs and a craggy top, a grey path and loose stones. It carries no plants and nothing green, at the client's request.
// The client then asked for it 4 ft higher, with the shrines in the middle of it and rock in front of them too, so it runs forward on both sides of the steps.
// One surface, drawn as a grid of heights over the terrace. It is level with the marble slab of each shrine (HIGH.ROCK5) and falls to the roof all round; between and behind the shrines it rises in two knolls.
// The steps of each shrine stay clear. The hill keeps off the kerb of the Rayan tree and leaves a way past it along the west railing.
// The rock itself is shared with the mountain under the ship (ship.js): its colours, its surface and the loose blocks.
const crag=(()=>{
 const {noise}=boulders,clamp=t=>Math.min(1,Math.max(0,t)),tone=c=>new T.Color(c),rockA=tone(0x18181a),rockB=tone(0x444446)
 // Broken layers, darker in the gullies.
 const rock=(x,h,z)=>{const groove=clamp(.5+.55*noise(x*3.2,h*.9,z*3.2)+.45*noise(x*7,h*2,z*7)),layer=.5+.5*Math.sin(h*9+7*noise(x*1.3,h*1.6,z*1.3));return rockA.clone().lerp(rockB,clamp(1.5*(.6*groove+.4*layer)-.3))}
 const ridge=(x,z,f,k)=>1-2*Math.abs(noise(x*f+k,k,z*f))
 const face=()=>{const m=surface(0xffffff);m.vertexColors=true;m.roughness=.95;m.flatShading=true;return m}
 const stones=[0x3d3d40,0x2e2e31,0x49494c].map(c=>{const m=new T.MeshStandardMaterial({color:c,roughness:.92,vertexColors:true});m.userData.looseRock=true;blooms.push(m);return m})
 return {rock,ridge,face,stones}
})()
{
 lift=TERRACE
 const {ROCK5,STEP}=HIGH
 let seed=9127;const chance=()=>(seed=seed*16807%2147483647)/2147483647,{noise}=boulders,clamp=t=>Math.min(1,Math.max(0,t)),smoothstep=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
 const rows=shrines.filter(s=>s[2]).map(s=>s[1]),CX=shrines.find(s=>s[2])[0]-8.36,X0=-21.7,X1=-8.75,Z0=-13,Z1=8.85,STEP_X=CX+1.35
 // The stone lamps at the foot of the steps stand free of the rock.
 const LAMP_X=CX+FRONT+HIGH.STEPS*TREAD
 // Distance inside a rectangle with round corners (negative outside).
 const inside=(x,z,x0,z0,x1,z1,r)=>{const u=Math.abs(x-(x0+x1)/2)-(x1-x0)/2+r,v=Math.abs(z-(z0+z1)/2)-(z1-z0)/2+r;return r-Math.hypot(Math.max(u,0),Math.max(v,0))-Math.min(Math.max(u,v),0)}
 const knolls=[[-18.9,-5.8,2.05,1.6],[-19.0,2.1,1.75,1.6],[-18.7,-10.4,.8,1.2],[-18.8,6.5,.75,1.25],[-12.6,-5.8,.5,1.1],[-12.6,2,.45,1.1]]
 const heightAt=(x,z)=>{
  const foot=Math.min(Math.max(inside(x,z,X0,Z0,X1,Z1,2.4),inside(x,z,X0,Z1-6,-14.8,10.75,1.6)),Math.hypot(x-RAYAN.x,z-RAYAN.z)-RAYAN.r-1.5,...rows.flatMap(c=>[-1.95,1.95].map(q=>1.6*Math.hypot(x-LAMP_X,z-c-q)-.5)))+.32*noise(x*.55+3,0,z*.55)+.16*noise(x*1.7,4,z*1.7)-.2
  if(foot<=0)return 0
  let top=9;for(const c of rows)top=Math.min(top,Math.max(0,-inside(x,z,CX-1.62,c-2.33,CX+1.62,c+2.33,.3)))
  const near=smoothstep(.1,1.1,top)
  // Ledges: the slope climbs in rocky steps, each at a slightly different height.
  let h=ROCK5*Math.pow(foot/(foot+top*.62+1e-6),.62);const s=.52,q=h/s+.35*noise(x*.6,7,z*.6)*near,k=Math.floor(q);h=mix(h,(k+smoothstep(.3,.72,q-k))*s,.72*near)
  for(const [a,b,up,r] of knolls)h+=up*Math.exp(-(((x-a)/r)**2+((z-b)/(r*1.05))**2)*.9)*near*smoothstep(0,1.6,foot)
  // Crags: sharp ridges, large and small.
  const ridge=(f,k)=>crag.ridge(x,z,f,k)
  h=Math.max(0,h+near*(.17*ridge(1.5,3)+.11*ridge(3.1,8)+.05*ridge(6.5,13)-.06)*smoothstep(0,.5,foot))
  if(top<.02)h=ROCK5
  // Beside the steps the ground stays about as high as the step.
  if(x>STEP_X)for(const c of rows){const d=Math.abs(z-c);if(d<1.24)return 0;if(d<2.3)h=Math.min(h,Math.max(.05,ROCK5+.12-(x-STEP_X-.1)/TREAD*STEP)+1.3*(d-1.24))}
  return h}
 // The path comes up from the west railing, passes between the knolls and reaches the back of each shrine.
 const path=[[[-21.8,-2.6],[-20.6,-1.6],[-19.4,-2.4],[-18.1,-1.7],[-17.2,-1.9]],[[-18.1,-1.7],[-17.4,-4.2],[-17.35,-6.6],[-17.5,-9.4]],[[-18.1,-1.7],[-17.45,.8],[-17.4,3.2],[-17.5,5.7]]].map(p=>new T.CatmullRomCurve3(p.map(([x,z])=>new T.Vector3(x,0,z))).getSpacedPoints(40)),onPath=(x,z)=>Math.min(...path.map(p=>Math.min(...p.map(q=>Math.hypot(q.x-x,q.z-z)))))
 const G=.08,NX=Math.round((X1-X0+1)/G),NZ=Math.round((10.8-Z0+1)/G),x0=X0-.5,z0=Z0-.5,H=[],pos=[],col=[],uv=[],idx=[],at=(i,j)=>H[Math.min(NZ,Math.max(0,j))*(NX+1)+Math.min(NX,Math.max(0,i))]
 for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++)H.push(heightAt(x0+i*G,z0+j*G))
 const tone=c=>new T.Color(c),earthA=tone(0x232325),earthB=tone(0x3e3e40),pale=tone(0x505052),c=new T.Color()
 for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){
  const x=x0+i*G,z=z0+j*G,h=at(i,j),slope=Math.hypot(at(i+1,j)-at(i-1,j),at(i,j+1)-at(i,j-1))/(2*G)
  const steep=smoothstep(.3,.8,slope+.35*noise(x*2,9,z*2)),layer=.5+.5*Math.sin(h*17+3*noise(x,1,z))
  // The cliffs are broken rock: layers stand out and gullies run down them.
  const out=h>.04&&h!==ROCK5?steep*(.16*noise(x*3.4,h*2.2,z*3.4)+.09*noise(x*8,h*8,z*8)+.05*(layer-.5)):0,run=slope*2*G+1e-6
  const X=x-out*(at(i+1,j)-at(i-1,j))/run;let Z=z-out*(at(i,j+1)-at(i,j-1))/run;if(X>STEP_X-.2&&h!==ROCK5)for(const c of rows)if(Math.abs(Z-c)<1.24)Z=c+1.24*Math.sign(z-c||1)
  pos.push(X,TERRACE+(h>0?h+steep*.05*noise(x*9,2,z*9):-.06),Z);uv.push(i/NX,j/NZ)
  const rock=crag.rock(x,h,z),earth=earthA.clone().lerp(earthB,clamp(.5+.5*noise(x*.9,3,z*.9)+.4*noise(x*6,3,z*6)+.35*noise(x*13,5,z*13)))
  c.copy(earth).lerp(pale,h>0?.85*(1-smoothstep(.2,.34,onPath(x,z)+.06*noise(x*5,0,z*5))):0).lerp(rock,steep);col.push(c.r,c.g,c.b)}
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){if(!(at(i,j)||at(i+1,j)||at(i,j+1)||at(i+1,j+1)))continue;const p=j*(NX+1)+i;idx.push(p,p+NX+1,p+1,p+1,p+NX+1,p+NX+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.type='LoftGeometry';g.metres=[NX*G,NZ*G]
 const m=crag.face();m.userData.hill=true
 const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;scene.add(o)
 // Loose rocks lie at the foot of the cliffs and stick out of them.
 const stones=crag.stones,spots=(n,ok,put)=>{for(let k=0,tries=0;k<n&&tries<6000;tries++){const x=mix(X0,X1,chance()),z=mix(Z0,10.7,chance()),h=heightAt(x,z);if(!h)continue;const e=.12,slope=Math.hypot(heightAt(x+e,z)-heightAt(x-e,z),heightAt(x,z+e)-heightAt(x,z-e))/(2*e);if(rows.some(c=>Math.abs(x-CX)<1.75&&Math.abs(z-c)<2.45||x>CX&&Math.abs(z-c)<1.7)||Math.hypot(x-RAYAN.x,z-RAYAN.z)<RAYAN.r+1.65||!ok(x,z,h,slope))continue;put(x,z,h);k++}}
 const rock=(x,z,h)=>{const r=.12+.26*chance()**1.4;instance(boulders.shapes[Math.floor(chance()*6)],stones[Math.floor(chance()*3)],x,h-.05,z,r*1.2,r*(.8+.5*chance()),r,chance()*6.28,(chance()-.5)*.5)}
 spots(330,(x,z,h,s)=>s>1.05&&onPath(x,z)>.4,rock)
 // The face beside the steps is the one people see first, so it has more of them.
 spots(220,(x,z,h,s)=>x>CX+1.6&&s>.8,rock)
 // The south end is a sheer cliff in plain sight from the roof; loose stones lie on the slopes. The client asked for bare ground, without any plants.
 spots(70,(x,z,h,s)=>z>rows[rows.length-1]+2.45&&s>.8,rock)
 spots(210,(x,z,h,s)=>s<.8&&h>.4&&onPath(x,z)>.4,(x,z,h)=>{const r=.05+.13*chance()**2;instance(boulders.shapes[Math.floor(chance()*6)],stones[Math.floor(chance()*3)],x,h,z,r*1.3,r*.8,r,chance()*6.28,(chance()-.5)*.4)})
 // Outcrops: larger blocks that break through the top, so that it reads as rock and not as earth.
 spots(190,(x,z,h,s)=>h>.7&&onPath(x,z)>.55,(x,z,h)=>{const r=.2+.3*chance()**1.6;instance(boulders.shapes[Math.floor(chance()*6)],stones[Math.floor(chance()*3)],x,h-r*.3,z,r*1.35,r*(.7+.5*chance()),r,chance()*6.28,(chance()-.5)*.6)})
 // Nobody walks on the hill. The floor in front of each idol stays open.
 for(let z=z0;z<11.2;z+=.3){let from=null;for(let x=x0;x<=X1+.6;x+=.1){const on=heightAt(x,z+.15)>.05&&!(x>CX&&rows.some(c=>Math.abs(z+.15-c)<1.24));if(on&&from===null)from=x;if(!on&&from!==null){roofStops.push([from,z,x,z+.3]);from=null}}}
 lift=0
}
