// ---- Daylight in the furnished rooms. It runs after every room is built, and reads the windows of the building.
// Each window in a room's walls is a bright rectangle, and lamps add theirs with r.light. Every piece of furniture gets the window and the lamp that give it the most
// light, with their places, and the sum of all the others: a direction with a strength (xyz) and the total (w). It also learns the walls round it, the ceiling, and
// the colour and height of the table or shelf it stands on. light.js shades and mirrors with that, so it needs no light of the renderer.
function windowsOf({b,f,rect:[x0,z0,x1,z1]}){
 const all=[];for(const [ax,c0,c1,lo,hi] of sheetOf(b,f).win){
  const c=(c0+c1)/2,w=hi-lo,m=(lo+hi)/2,[p,q,r0,r1]=ax?[x0,x1,z0,z1]:[z0,z1,x0,x1];if(m<r0||m>r1)continue
  const s=Math.abs(c-p)<.3?1:Math.abs(c-q)<.3?-1:0;if(!s)continue
  const small=w<1,h=small?.75:HEAD-SILL,y=small?2.02:(HEAD+SILL)/2;all.push({x:ax?c:m,y,z:ax?m:c,nx:ax?s:0,nz:ax?0:s,area:w*h,wide:w/2})
 }
 return all}
const dayPower=(s,dx,dy,dz)=>{const q=dx*dx+dy*dy+dz*dz,d=Math.sqrt(q)+1e-4;return 1.5*s.area*Math.max(.04,Math.abs(dx*s.nx+dz*s.nz)/d)/(q+.8*s.area+.5)}
function lightAt(suns,bulbs,x,y,z,out){
 const add=(all,power)=>{let best=null,most=0;const rest=[0,0,0,0],list=all.map(s=>{const d=[s.x-x,s.y+(s.area?.25:0)-y,s.z-z],e=power(s,...d);if(e>most){most=e;best=s}return [s,d,e]})
  for(const [s,d,e] of list)if(s!==best){const r=Math.hypot(...d)+1e-4;for(let i=0;i<3;i++)rest[i]+=d[i]/r*e;rest[3]+=e}return [best,rest]}
 const [s,a]=add(suns.filter(s=>(x-s.x)*s.nx+(z-s.z)*s.nz>-.4),dayPower),[b,c]=add(bulbs,(b,dx,dy,dz)=>b.e/(dx*dx+dy*dy+dz*dz+.6))
 out.pane.push(...(s?[s.x,s.y,s.z,(s.nx?1:-1)*s.wide]:[0,0,0,0]));out.tube.push(...(b?[b.x,b.y,b.z,b.along?b.e:-b.e]:[0,0,0,0]));out.daylight.push(...a.map((v,i)=>v+c[i]))}
// Seen from inside, the day beyond a window is brighter than the room. The blend is c(s+1-c): it lifts the middle most and never burns out.
const dayMaterial=new T.MeshBasicMaterial({color:new T.Color(2.9,3.,3.1),transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.OneMinusDstColorFactor,fog:false})
// Under a foot the light is gone at once: dark up to the foot's own edge, and nothing a few centimetres further.
const footMaterial=new T.MeshBasicMaterial({map:texture(64,64,c=>{const g=c.getImageData(0,0,64,64);for(let i=0;i<64;i++)for(let j=0;j<64;j++){const u=Math.max(0,Math.abs(i-31.5)/32-.22)/.78,v=Math.max(0,Math.abs(j-31.5)/32-.22)/.78,q=Math.max(0,1-Math.hypot(u,v));g.data.set([12,8,5,255*.42*q*q*(3-2*q)],(j*64+i)*4)}c.putImageData(g,0,0)}),transparent:true,depthWrite:false,toneMapped:false})
const roomSizes={daylight:4,pane:4,tube:4,walls:4,seat:3}
for(const q of roomsToLight)q.lanterns=q.bulbs.filter(k=>k[3]===.55)
// The shell of a room is lit by the lamps of the furniture in it.
for(const q of roomsToLight)if(q.o.shell)for(const p of roomsToLight)if(!p.o.shell&&p.o.b===q.o.b&&p.o.f===q.o.f)for(const [x,y,z,e] of p.bulbs)if(x>q.o.rect[0]-.1&&x<q.o.rect[2]+.1&&z>q.o.rect[1]-.1&&z<q.o.rect[3]+.1)q.bulbs.push([x,y,z,e])
// The furniture in turn is lit by the lanterns the plan draws.
for(const q of roomsToLight)if(!q.o.shell&&!q.o.plain)for(const p of roomsToLight)if(p.o.shell&&p.o.b===q.o.b&&p.o.f===q.o.f)for(const k of p.lanterns)if(k[0]>q.o.rect[0]&&k[0]<q.o.rect[2]&&k[2]>q.o.rect[1]&&k[2]<q.o.rect[3])q.bulbs.push(k)
const furnishedAt=o=>roomList.some(p=>!p.plain&&p.b===o.b&&p.f===o.f&&p.rect[0]<o.rect[2]-.3&&p.rect[2]>o.rect[0]+.3&&p.rect[1]<o.rect[3]-.3&&p.rect[3]>o.rect[1]+.3)
for(const entry of roomsToLight){const {o,group,bulbs}=entry;entry.lit=()=>{
 const [x0,z0,x1,z1]=o.rect,mid=[(x0+x1)/2,(z0+z1)/2],suns=windowsOf(o),roof=o.id==='court'?99:group.position.y+clearAt(o.b,...mid)
 // Lamps are measured from the room's floor. A tube runs along the wall it hangs on.
 const tubes=bulbs.map(([x,y,z,e])=>({x,y,z,e,along:Math.min(Math.abs(z-z0),Math.abs(z-z1))<Math.min(Math.abs(x-x0),Math.abs(x-x1))}))
 const m=new T.Matrix4(),at=new T.Vector3(),box=new T.Box3(),floor=group.position.y,meshes=group.children.filter(q=>q.isInstancedMesh&&q.material.userData.room),boards=[],low=[],broad=[]
 for(const q of meshes){q.geometry.computeBoundingBox();if(q.geometry===unit.cube||q.geometry===unit.rod||q.geometry.userData.board)for(let i=0;i<q.count;i++){
  q.getMatrixAt(i,m);box.copy(q.geometry.boundingBox).applyMatrix4(m);const w=box.max.x-box.min.x,d=box.max.z-box.min.z
  if(w>.2&&d>.12&&box.max.y>.1&&box.max.y<2.2&&box.max.y-box.min.y<.9)boards.push([box.max.y,box.min.x,box.min.z,box.max.x,box.max.z,q.material.color])
  // Legs and other small feet on the floor.
  if(box.min.y<.02&&Math.min(w,d)<.16&&Math.max(w,d)<.95&&box.max.y>.02)low.push([(box.min.x+box.max.x)/2,(box.min.z+box.max.z)/2,w,d])}}
 low.push(...o.feet??[])
 const packed=c=>{const [r,g,b]=[c.r,c.g,c.b].map(v=>Math.round(Math.min(1,v)*255));return r+g*256+b*65536}
 for(const q of meshes){
  const plate=q.geometry===unit.face,g=q.geometry=shellOf(q.geometry),out={daylight:[],pane:[],tube:[],walls:[],seat:[]};if(!g.boundingSphere)g.computeBoundingSphere()
  for(let i=0;i<q.count;i++){
   q.getMatrixAt(i,m);box.copy(g.boundingBox).applyMatrix4(m);at.copy(g.boundingSphere.center).applyMatrix4(m);const {x,y,z}=at
   lightAt(suns,tubes,x,y,z,out)
   out.walls.push(...(o.plain?[x-2.2,z-2.2,x+2.2,z+2.2]:[Math.min(x0,x-.05),Math.min(z0,z-.05),Math.max(x1,x+.05),Math.max(z1,z+.05)]))
   let best=null;for(const b of boards)if(b[0]<=box.min.y+.03&&(!best||b[0]>best[0])&&x>b[1]&&x<b[3]&&z>b[2]&&z<b[4])best=b
   out.seat.push(roof,best?packed(best[5]):0,floor+(best&&box.min.y-best[0]<1.1?best[0]:0))
  }
  // Heights in the model, as the shader reads them.
  for(let i=0;i<q.count;i++){out.pane[i*4+1]+=floor;out.tube[i*4+1]+=floor}
  for(const k in roomSizes)g.setAttribute(k,new T.InstancedBufferAttribute(Float32Array.from(out[k]),roomSizes[k]))
  if(g.type==='BoxGeometry'&&q.geometry.attributes.position.count===24)g.setAttribute('squared',new T.BufferAttribute(new Float32Array(24).fill(1),1))
  if(plate)g.setAttribute('squared',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1),1))
 }
 // A small, dark shadow where each foot meets the floor, and a wide faint one under the pieces listed in broad.
 for(const [list,m,out] of [[broad,blotMaterial,.10],[low,footMaterial,.075]])if(list.length){const q=new T.InstancedMesh(unit.flat,m,list.length),t=new T.Object3D();list.forEach(([x,z,w,d],i)=>{t.position.set(x,m===footMaterial?.0075:.0066,z);t.scale.set(w+out,1,d+out);t.updateMatrix();q.setMatrixAt(i,t.matrix)});q.renderOrder=1;group.add(q)}
 const panes=suns.filter(s=>s.area>1.2);if(!panes.length||o.shell&&furnishedAt(o))return
 const q=new T.InstancedMesh(unit.face,dayMaterial,panes.length),t=new T.Object3D()
 panes.forEach((s,i)=>{t.position.set(s.x-s.nx*.12,SILL,s.z-s.nz*.12);t.scale.set(s.area/(HEAD-SILL)-.02,HEAD-SILL,1);t.rotation.set(0,Math.atan2(s.nx,s.nz),0);t.updateMatrix();q.setMatrixAt(i,t.matrix)})
 // The glow is light, not furniture, so it has its own group. steady.js shows it with the room.
 o.glow=new T.Group();o.glow.position.copy(group.position);o.glow.add(q);scene.add(o.glow);o.glow.updateMatrixWorld(true)
};if(!o.make)entry.lit()}
// One small piece of every finish, never shown, so that all of them are ready before the first picture.
{const all=new T.Group();all.visible=false;for(const m of new Set([...roomMaterials,dayMaterial,footMaterial,blotMaterial,haloMaterial,...Object.values(M)]))all.add(new T.InstancedMesh(unit.cube,m,1));scene.add(all)}
