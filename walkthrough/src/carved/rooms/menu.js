// The list of rooms: one entry for each furnished room, by building and storey. Runs outside makeScene, with the navigation code.
const roomNames=ROOM_NAMES
const roomAt=(x,z)=>{
 if(gallery==='stair'||gallery==='top'||gallery==='high')return null
 const f=gallery===true?1:gallery===2?2:0
 return roomNames.find(q=>q[1]===f&&q[0]===(x<64?'w':'e')&&x>q[2]&&x<q[4]&&z>q[3]&&z<q[5])
}
function visitRoom(o){
 $('rooms').close();fade();change('walk');gallery=[false,true,2][o.f];climb.s=null
 const [x,z]=o.stand,[u,v]=o.look;camera.position.set(x,1.65+height(x,z),z);yaw=Math.atan2(x-u,z-v);pitch=o.tilt??-.1;look();locationLabel()
 $('walk').classList.add('active');say(`${o.name}: ${o.about}`)
}
$('roomlist').onclick=()=>{
 ensureScene()
 const box=$('roomgrid')
 if(!box.children.length)for(const [b,f,title] of [['w',0,'Ship building, ground floor'],['w',1,'Ship building, first floor'],['e',0,'Garden building, ground floor'],['e',1,'Garden building, first floor'],['e',2,'Garden building, second floor']]){
  const all=roomList.filter(o=>!o.plain&&!o.repeat&&o.b===b&&o.f===f);if(!all.length)continue
  const h=document.createElement('h3');h.textContent=title;box.append(h)
  for(const o of all){const k=document.createElement('button');k.innerHTML='<b></b><span></span>';k.children[0].textContent=o.name;k.children[1].textContent=o.english;k.onclick=()=>visitRoom(o);box.append(k)}
 }
 $('rooms').showModal()
}
if(location.search==='?debug'){window.viewRooms=()=>{ensureScene();return roomList.filter(o=>!o.plain&&!o.repeat).map(({id,b,f,rect,name})=>({id,b,f,rect,name}))};window.viewFree=(x,z)=>free(x,z,x,z);window.viewRoom=id=>visitRoom(roomList.find(o=>o.id===id))}
