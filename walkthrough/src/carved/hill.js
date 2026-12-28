// ---- Black rock for the mountain under the ship (ship.js): its colours, its surface and the loose blocks. A hill of the same rock stood under the left wing's shrines until the client had it taken out.
const crag=(()=>{
 const {noise}=boulders,clamp=t=>Math.min(1,Math.max(0,t)),tone=c=>new T.Color(c),rockA=tone(0x18181a),rockB=tone(0x444446)
 // Broken layers, darker in the gullies.
 const rock=(x,h,z)=>{const groove=clamp(.5+.55*noise(x*3.2,h*.9,z*3.2)+.45*noise(x*7,h*2,z*7)),layer=.5+.5*Math.sin(h*9+7*noise(x*1.3,h*1.6,z*1.3));return rockA.clone().lerp(rockB,clamp(1.5*(.6*groove+.4*layer)-.3))}
 const ridge=(x,z,f,k)=>1-2*Math.abs(noise(x*f+k,k,z*f))
 const face=()=>{const m=surface(0xffffff);m.vertexColors=true;m.roughness=.95;m.flatShading=true;return m}
 const stones=[0x3d3d40,0x2e2e31,0x49494c].map(c=>{const m=new T.MeshStandardMaterial({color:c,roughness:.92,vertexColors:true});m.userData.looseRock=true;blooms.push(m);return m})
 return {rock,ridge,face,stones}
})()
