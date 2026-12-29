// ---- The windows of the ship and the pools of light in it, after the client's pictures.
// A window is a broad flat brass ring with a raised lip on both edges, ten round studs and an engraved lotus at the top. ship.js puts it on the hull and stair.js on the wall of the staircase. It is lit live and takes no place in the light atlas.
const liveM=(color,o={})=>{const m=new T.MeshStandardMaterial({color,...o});blooms.push(m);return m},windowRingM=liveM(0xd9a35e,{metalness:.55,roughness:.34}),windowInkM=liveM(0x3a220e),windowPaneM=liveM(0x18212a,{metalness:.35,roughness:.06})
const windowRingG=(()=>{const g=new T.LatheGeometry([[.292,-.10],[.292,.050],[.300,.062],[.318,.062],[.328,.050],[.332,.040],[.436,.040],[.440,.050],[.450,.058],[.466,.054],[.472,.040],[.472,-.10]].reverse().map(q=>new T.Vector2(...q)),56);g.rotateX(pi/2);const parts=[g]
 for(let i=0;i<10;i++){const a=pi/2+(i+.5)*pi/5,b=new T.SphereGeometry(.020,10,6);b.scale(1,1,.65);b.translate(.384*Math.cos(a),.384*Math.sin(a),.042);parts.push(b)}
 const o=joined(parts);o.userData.part='ship window';return o})()
// The lotus: five petals and a curl on either side, 13 cm wide.
const windowLotusG=(()=>{const v=[],leaf=(x,y,a,l,w)=>{const at=(k,s)=>{const p=k*l,q=s*w*Math.sin(pi*Math.pow(k,.75));return [x+p*Math.sin(a)+q*Math.cos(a),y+p*Math.cos(a)-q*Math.sin(a),.0425]};for(let i=0;i<8;i++){const A=at(i/8,-1),B=at(i/8,1),C=at((i+1)/8,1),D=at((i+1)/8,-1);v.push(...A,...B,...C,...A,...C,...D)}}
 for(const [a,l,w] of [[0,.062,.011],[.62,.055,.010],[-.62,.055,.010],[1.2,.046,.009],[-1.2,.046,.009]])leaf(0,.360,a,l,w);for(const s of [-1,1]){leaf(s*.012,.352,s*1.75,.070,.006);leaf(s*.070,.341,s*1.1,.024,.006);leaf(s*.052,.350,s*2.6,.022,.005)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();return joined([g])})(),windowPaneG=new T.CircleGeometry(.296,40)
// What one sees through a window from inside: evening sky, a far shore and water with the sun on it.
const windowViewM=new T.MeshBasicMaterial({map:texture(256,256,c=>{
 const g=c.createLinearGradient(0,0,0,256);for(const [k,f] of [[0,'#f6ead2'],[.5,'#fff3da'],[.56,'#d9b98a'],[.6,'#b9b39c'],[1,'#8fa3a0']])g.addColorStop(k,f);c.fillStyle=g;c.fillRect(0,0,256,256)
 c.fillStyle='#7c7a5a';c.beginPath();c.moveTo(0,148);for(let i=0;i<=32;i++)c.lineTo(i*8,140-5*Math.abs(Math.sin(i*1.7))-3*Math.sin(i*.6));c.lineTo(256,148);c.fill()
 for(let i=0;i<150;i++){const y=150+106*((i*.618)%1),w=4+y*.07;c.fillStyle='rgba(255,240,205,'+(.25+.5*((i*.37)%1))+')';c.fillRect((i*97.3)%256-w/2,y,w,1.4)}
}),fog:false})
// Light that falls on a wall or a floor. It is added to what is there. `lines` draws the net of bright lines that comes from water.
const poolOf=(color,lines)=>new T.MeshBasicMaterial({color,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,map:texture(256,256,c=>{
 c.fillStyle='#000';c.fillRect(0,0,256,256);const g=c.createRadialGradient(128,128,0,128,128,122);for(const [k,v] of lines?[[0,190],[.62,160],[.84,70],[1,0]]:[[0,235],[.4,150],[.75,40],[1,0]])g.addColorStop(k,`rgb(${v},${v},${v})`);c.fillStyle=g;c.fillRect(0,0,256,256)
 if(!lines)return
 c.save();c.beginPath();c.arc(128,128,104,0,7);c.clip();c.globalCompositeOperation='lighter';c.filter='blur(4px)'
 for(let i=0;i<26;i++){c.strokeStyle='rgba(255,255,255,.30)';c.lineWidth=2+3*((i*.61)%1);c.beginPath();for(let k=0;k<=24;k++){const u=k*11-4,v=i*11-14+16*Math.sin(k*.7+i*1.7)+12*Math.sin(k*.33-i*2.3);k?c.lineTo(u,v):c.moveTo(u,v)}c.stroke()}
 c.restore()
})}),poolG=(()=>{const g=new T.PlaneGeometry(1,1);g.userData.part='sun pool';return g})(),floorPoolG=(()=>{const g=new T.PlaneGeometry(1,1);g.rotateX(-pi/2);g.userData.part='sanctum pool';return g})(),sunPoolM=poolOf(0x6e4519,true),lampPoolM=poolOf(0x8a5a24,false)
// Three separate lights, hidden behind the lintels, shine on the three murtis of the main mandir (their lamps are in marble.js). Each leaves a warm pool on the floor of its door.
for(const [x,z,l,w] of [[13.35,0,2.5,2.1],[13.35,TRIO.z,2.1,1.35],[13.35,-TRIO.z,2.1,1.35]])instance(floorPoolG,lampPoolM,slimX(x),deck+FLOOR+.03,slimZ(z),l,1,w)
