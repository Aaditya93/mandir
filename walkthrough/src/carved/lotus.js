// ---- The ceiling of the hall, after the client's picture: a great lotus of white marble petals in nine rings, with hidden LED light behind every ring: warm gold at the rim, then rose, lilac and sky blue, and lilac again in the middle.
// It took the place of the painted dome. The petals hang under the old stone shell, which stays as it was above them. The light is drawn in their colours, so it needs no bake.
{
 const RIM=3.70,yOf=r=>r>2.52?4.40:4.40+1.02*Math.sqrt(1-(r/2.52)**2),pos=[],col=[],uv=[],put=(p,c,q)=>{pos.push(...p);col.push(...c);uv.push(...q)},mix3=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 const quad=(a,b,c,d)=>{for(const v of [a,c,b,b,c,d])put(...v)}
 const STONE=[.54,.43,.375],GOLD=[1.15,.47,.075],ROSE=[1.0,.20,.27],LILAC=[.50,.17,.85],SKY=[.07,.48,.80],VIOLET=[.34,.13,.85]
 // [outer radius, radius of the tips, petals, half a step round, colour of the light, how far the tips hang]
 const RINGS=[[3.72,2.42,16,0,GOLD,.27],[3.05,1.90,16,1,mix3(GOLD,ROSE,.7),.19],[2.45,1.48,18,0,ROSE,.17],[1.95,1.16,18,1,mix3(ROSE,LILAC,.7),.14],[1.55,.90,18,0,LILAC,.115],[1.22,.68,18,1,mix3(LILAC,SKY,.75),.095],[.95,.50,16,0,SKY,.08],[.72,.34,16,1,mix3(SKY,VIOLET,.7),.065],[.50,.20,12,0,VIOLET,.05]]
 const U=[-1,-.965,-.90,-.76,-.52,-.26,0,.26,.52,.76,.90,.965,1],N=14
 RINGS.forEach(([R0,R1,n,half,glow,drop],ring)=>{for(let i=0;i<n;i++){
  const a0=(i+half/2)*2*pi/n,W=pi/n*1.16,grid=[]
  for(let j=0;j<=N;j++){
   const t=j/N,r=R0+(R1-R0)*t,wide=W*(ring?1:.98)*(t<.42?(ring?.86:.58)+(ring?.14:.42)*Math.sin(t/.42*pi/2):Math.pow(Math.max(0,Math.cos((t-.42)/.58*pi/2)),.72))*(1+.10*t)
   grid.push(U.map(u=>{
    // Full in the middle and turned down at the edge, with the tip hanging free.
    const a=a0+u*wide,y=yOf(r)+(ring?.03:-.02)-drop*(ring?1.15*Math.pow(t,1.6):.25+.75*t*t)-drop*.5*(1-u*u)*Math.sin(Math.min(1,t*1.15)*pi*.8)*(ring?Math.min(1,1.4*t):1),e=Math.max(Math.pow(Math.abs(u),7),Math.pow(t,9)),lip=Math.abs(u)>.95||t>.985?1:0
    // Pale stone in the middle; the light creeps in from the edges and up from behind the ring before.
    const back=Math.pow(1-t,2.2),body=mix3(STONE,mix3(STONE,glow,.72),Math.min(1,.13+.8*e+.45*back)).map(v=>v*(.62+.38*Math.sqrt(t)+.10*(1-u*u))),c=lip?mix3(glow,[1.2,1.0,.95],.24).map(v=>v*1.35):body
    return [[r*Math.cos(a),y,-r*Math.sin(a)],c,[u*.5+.5,t]]}))
  }
  for(let j=0;j<N;j++)for(let k=0;k<U.length-1;k++)quad(grid[j][k],grid[j][k+1],grid[j+1][k],grid[j+1][k+1])
 }})
 // Bands of revolution: [radius, height, colour].
 const band=(rows,n=96)=>{for(let k=0;k<rows.length-1;k++)for(let i=0;i<n;i++){const at=(q,j)=>{const [r,y,c]=rows[q],a=j*2*pi/n;return [[r*Math.cos(a),y,-r*Math.sin(a)],c,[.5,.02]]};quad(at(k,i),at(k,i+1),at(k+1,i),at(k+1,i+1));quad(at(k,i),at(k+1,i),at(k,i+1),at(k+1,i+1))}}
 // Behind the petals: gilded stone, lit by the ring in front of it.
 band([3.74,3.0,2.52,2.3,1.9,1.5,1.1,.7,.3,.01].map((r,i)=>[r,yOf(r)+.045,mix3([.62,.33,.09],RINGS[Math.min(8,i)][4],.22).map(v=>v*.55)]))
 // The strip of warm light round the lotus, and the carved ring with its beads.
 band([[3.70,4.44,GOLD.map(v=>v*1.1)],[3.735,4.36,[1.7,.95,.32]],[3.77,4.35,[1.7,.95,.32]],[3.79,4.33,[.70,.44,.24]],[3.83,4.30,[.50,.39,.29]],[3.90,4.32,[.30,.23,.17]],[3.95,4.31,[.50,.39,.29]],[4.05,4.30,[.56,.45,.34]],[4.10,4.34,[.36,.30,.24]],[4.12,4.62,[.28,.23,.18]]])
 const lump=(x,y,z,a,b,c)=>{const g=new T.SphereGeometry(1,8,6).toNonIndexed(),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i),w=p.getZ(i);put([x+u*a,y+v*b,z+w*a],c.map(q=>q*(.62-.38*v)),[.5,.02])}}
 for(let i=0;i<140;i++){const a=i*2*pi/140;lump(3.995*Math.cos(a),4.30,-3.995*Math.sin(a),.052,.035,[.64,.51,.38])}
 // Gilded scrolls in the gaps between the large petals.
 const wire=(l,r,c)=>{const g=new T.TubeGeometry(new T.CatmullRomCurve3(l.map(p=>new T.Vector3(...p))),22,r,5).toNonIndexed(),p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++)put([p.getX(i),p.getY(i),p.getZ(i)],c.map(q=>q*(.85-.4*n.getY(i))),[.5,.02])}
 for(const [r0,n,half,k] of [[3.46,16,1,1],[2.92,16,0,.72],[2.36,18,1,.55]])for(let i=0;i<n;i++)for(const s of [-1,1]){const a=(i+half/2)*2*pi/n,l=[];for(let j=0;j<=12;j++){const t=j/12,q=-1.4+5.6*t,m=.13*k*(1-.72*t),r=r0-.06*k+m*Math.sin(q),d=s*(.10*k+m*Math.cos(q));l.push([r*Math.cos(a+d/r),yOf(r)-.055,-r*Math.sin(a+d/r)])}wire(l,.013*k+.004,[.72,.36,.08])}
 // The bud in the middle: a gilded collar with beads under it and a marble lotus that opens downwards.
 const Y=yOf(0);band([[.30,Y-.02,[.9,.55,.2]],[.30,Y-.10,[1.2,.75,.28]],[.26,Y-.13,[.8,.48,.16]],[.24,Y-.20,[1.1,.68,.25]],[.19,Y-.24,[.7,.42,.14]],[.17,Y-.30,[.9,.8,.7]]],40)
 for(let i=0;i<24;i++){const a=i*pi/12;lump(.30*Math.cos(a),Y-.06,-.30*Math.sin(a),.030,.030,[1.25,.80,.32])}
 for(let q=0;q<3;q++)for(let i=0;i<8;i++){const a0=(i+q/2)*pi/4,g=[];for(let j=0;j<=7;j++){const t=j/7,r=(.165-.028*q)*(1+.35*Math.sin(t*pi*.8))*(1-.93*t*t*t),w=.46*Math.pow(Math.max(0,Math.sin(pi*(.22+.78*t))),.7);g.push([-1,-.5,0,.5,1].map(u=>{const a=a0+u*w;return [[r*Math.cos(a),Y-.28-(.20+.085*q)*t-.02*q,-r*Math.sin(a)],[.60,.52,.46].map(v=>v*(1.05-.35*Math.abs(u)-.12*q)),[.5+u*.4,t]]}))}for(let j=0;j<7;j++)for(let k=0;k<4;k++){quad(g[j][k],g[j][k+1],g[j+1][k],g[j+1][k+1])}}
 lump(0,Y-.70,0,.028,.05,[1.2,.75,.28])
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();g.userData={part:'lotus ceiling',petals:RINGS.reduce((s,r)=>s+r[2],0)}
 // Fine veins run from the root of each petal to its tip.
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false,map:texture(512,512,c=>{c.fillStyle='#fff';c.fillRect(0,0,512,512);for(let i=-15;i<=15;i++){c.strokeStyle=`rgba(120,84,70,${i%3?.10:.20})`;c.lineWidth=i%3?2:3;c.beginPath();for(let k=0;k<=16;k++){const t=k/16,x=256+i*16.4*(1-.10*Math.sin(t*pi)),y=512-t*512;k?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}})})
 // Low enough to hide the lip of the old shell.
 instance(g,m,19.7,-.09,0)
}
