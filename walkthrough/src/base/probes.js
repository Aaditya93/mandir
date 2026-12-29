// ---- Room probes: reflections of the room a visitor stands in, for surfaces the sky does not reach.
// A small cube map is drawn once from the middle of the room, one face per frame, and blurred by its smaller copies. The lookup is corrected for the walls of the room (a box), so a window is mirrored where it is.
// One room is current at a time. On a change its reflection fades to the plain local light, the new cube is shown, and it fades in. After that nothing is drawn again. Phones have none.
const PROBES=!(typeof LOW!=='undefined'&&LOW),PROBE=128
// One black pixel per face until the first room is ready.
const probeNone=new T.CubeTexture(Array.from({length:6},()=>{const c=document.createElement('canvas');c.width=c.height=1;return c}));probeNone.needsUpdate=true
const probeMap={value:probeNone},probeAt={value:new T.Vector3()},probeLow={value:new T.Vector4()},probeHigh={value:new T.Vector3()} // probeLow.w is the strength
const probeUniforms=s=>{if(PROBES)Object.assign(s.uniforms,{probeMap,probeAt,probeLow,probeHigh})}
const probeGLSL=PROBES?`
#ifndef ROOM_PROBE
#define ROOM_PROBE
uniform samplerCube probeMap;uniform vec3 probeAt,probeHigh;uniform vec4 probeLow;
// at: world position. dir: the direction the reflection comes from. rgb: the light from there. a: how much of it to use.
vec4 roomProbe(vec3 at,vec3 dir,float rough){
 if(probeLow.w<=0.)return vec4(0.);
 vec3 past=max(probeLow.xyz-at,at-probeHigh);float k=probeLow.w*(1.-smoothstep(.1,.45,max(past.x,max(past.y,past.z))));
 if(k<=0.)return vec4(0.);
 // Where the ray meets the wall, seen from the middle of the cube.
 vec3 p=clamp(at,probeLow.xyz+.02,probeHigh-.02),d=dir+vec3(1e-5),t=max((probeLow.xyz-p)/d,(probeHigh-p)/d);
 float reach=min(t.x,min(t.y,t.z));vec3 v=p+d*reach-probeAt;
 // The blur is as wide as the lobe of this roughness. A wall close by looks sharper than one far off.
 float lod=5.*rough*(1.7-.7*rough)+clamp(.5*log2(max(reach,.05)/max(length(v),.05)),-1.5,0.)*(1.-rough);
 return vec4(min(textureLod(probeMap,v,clamp(lod,0.,6.)).rgb,vec3(12.)),k);
}
#endif
`:`
#ifndef ROOM_PROBE
#define ROOM_PROBE
vec4 roomProbe(vec3 at,vec3 dir,float rough){return vec4(0.);}
#endif
`
const probe={now:null,next:null,face:6,shown:0,last:0,cubes:[],cams:null}
// The inside of the place where the camera stands: its box, and the point it is seen from. Null outdoors.
function probeRoom(){
 if(mode!=='walk')return null
 const {x,y,z}=camera.position,foot=y-1.65
 const make=(key,x0,z0,x1,z1,low,high)=>{
  // Long passages get a new cube every 8 m or so, taken where the visitor is.
  const mid=(a,b,v)=>b-a<14?(a+b)/2:clamp(v,a+3,b-3),was=probe.next??probe.now,p=[mid(x0,x1,x),low+Math.min(1.75,(high-low)*.5),mid(z0,z1,z)]
  if(was&&was.key===key&&Math.hypot(was.at[0]-p[0],was.at[2]-p[2])<8)return was
  return {key,at:p,low:[x0,low,z0],high:[x1,high,z1]}}
 // The hall of the mandir on the ship, up to its front wall, and the mandir below it. The cube is drawn under the dome, clear of the dark door leaves. The porch is open to the sky and needs none.
 if(gallery==='top'||!gallery&&y>deckTop+2){if(x>12.78&&x<23.57&&Math.abs(z)<4.7)return make('hall',12.78,-4.7,23.57,4.7,foot,foot+4.1);if(aboard(x,z))return null}
 if(gallery==='stair'){if(!inside(HOLD.room,x,z))return null;const l=HOLD.room.map(p=>p[0]);return make('lower',Math.min(...l),-HOLD.wall,Math.max(...l),HOLD.door,foot,foot+4.4)}
 if(gallery==='top'||gallery==='high')return null
 const f=levelOf(),b=houseOf(f,x,z);if(!b||climb.s)return null
 const o=roomList.find(o=>!o.plain&&o.b===b&&o.f===f&&x>o.rect[0]&&x<o.rect[2]&&z>o.rect[1]&&z<o.rect[3]),y0=floorAt(b,f,x,z),y1=y0+clearAt(b,x,z)
 if(o)return make(o.id,...o.rect,y0,y1)
 // Any other room or passage: how far it is to a wall or a parapet on each side, the middle one of three lines.
 const far=(ax,s)=>[-.45,0,.45].map(w=>{let d=30;const u=ax?x:z,v=(ax?z:x)+w;for(const r of solids[f]){const [a,c,e,g]=ax?r:[r[1],r[0],r[3],r[2]];if(v<c||v>g)continue;const q=s>0?a-u:u-e;if(q>-.05&&q<d)d=q}return d}).sort((a,b)=>a-b)[1]
 const box=[x-far(1,-1),z-far(0,-1),x+far(1,1),z+far(0,1)],same=probe.next??probe.now
 if(box[2]-box[0]<.8||box[3]-box[1]<.8)return same
 // The same passage as before: furniture and door openings change the distances a little, so the old box stays while it fits.
 if(same?.free&&same.f===f&&x>same.low[0]&&x<same.high[0]&&z>same.low[2]&&z<same.high[2]&&Math.abs(y0-same.low[1])<.3&&Math.hypot(same.at[0]-x,same.at[2]-z)<9)return same
 return Object.assign(make('free'+f+box.map(v=>v.toFixed(1)),...box,y0,y1),{free:true,f})
}
function probeFace(cube,{at,high},i){
 const was=renderer.getRenderTarget(),strength=probeLow.value.w,shadows=renderer.shadowMap.autoUpdate
 // Layer 3 holds the large pieces near the visitor, as for the polished floor: no plants, no furniture, no other mirrors.
 if(!probe.cams){probe.cams=new T.CubeCamera(.12,140,cube);probe.cams.coordinateSystem=T.WebGLCoordinateSystem;probe.cams.updateCoordinateSystem();for(const c of probe.cams.children)c.layers.set(3)}
 probe.cams.position.set(...at);probe.cams.updateMatrixWorld(true);const c=probe.cams.children[i]
 // Straight up, only the ceiling: a fan close overhead would be mirrored as a large pale patch.
 c.near=i===2?Math.max(.12,(high[1]-at[1])*.8):.12;c.updateProjectionMatrix()
 // The cube being drawn must not be read by the surfaces in it.
 probeLow.value.w=0;const map=probeMap.value;probeMap.value=probeNone
 cube.texture.generateMipmaps=i===5
 renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(cube,i);renderer.render(scene,c);renderer.setRenderTarget(was);renderer.shadowMap.autoUpdate=shadows
 probeLow.value.w=strength;probeMap.value=map
}
// The two cubes, and every material made ready for drawing into them, behind the loading screen.
function probeWarm(){
 for(let i=0;i<2;i++)probe.cubes.push(new T.WebGLCubeRenderTarget(PROBE,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter}))
 const was=renderer.getRenderTarget();renderer.setRenderTarget(probe.cubes[0],0);renderer.compile(scene,camera);renderer.setRenderTarget(was)
}
function updateProbes(){
 if(!PROBES||renderer.shadowMap.needsUpdate)return
 if(!probe.cubes.length)probeWarm()
 const t=performance.now(),dt=Math.min(.05,(t-probe.last)/1000);probe.last=t
 const want=probeRoom()
 if(want!==(probe.next??probe.now)){
  if(want===probe.now)probe.next=null
  else{probe.next=want??{none:true};probe.face=want?0:6}
 }
 const {next}=probe
 if(!next&&probe.shown===(probe.now?1:0))return
 if(next){
  // The old reflection fades while the new one is drawn, one face per frame.
  if(probe.face<6)probeFace(probe.cubes[1],next,probe.face++)
  probe.shown=Math.max(0,probe.shown-dt/.14)
  if(probe.face===6&&!probe.shown){
   probe.now=next.none?null:next;probe.next=null
   if(probe.now){probe.cubes.reverse();probeMap.value=probe.cubes[0].texture;probeAt.value.set(...next.at);probeLow.value.set(...next.low,0);probeHigh.value.set(...next.high)}
  }
 }else probe.shown=Math.min(1,probe.shown+dt/.25)
 probeLow.value.w=probe.shown*probe.shown*(3-2*probe.shown)
 if(probe.next||probe.shown!==(probe.now?1:0))invalidate()
}
