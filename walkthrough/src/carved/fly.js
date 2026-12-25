
// Moving through space in the Orbit, Campus and Plan views: the keys or on-screen arrows carry the camera and its pivot together.
const flight=new T.Vector3(),heading=new T.Vector3(),shift=new T.Vector3()
function fly(dt){
 const on=(...k)=>Number(k.some(c=>keys[c])),plan=mode==='plan'
 let r=on('KeyD','ArrowRight')-on('KeyA','ArrowLeft'),f=on('KeyW','ArrowUp')-on('KeyS','ArrowDown'),u=plan?0:on('KeyE')-on('KeyQ')
 if(typing())r=f=u=0
 // The further out, the faster, so the picture always moves at the same rate.
 const v=clamp(camera.position.distanceTo(controls.target)*.35,4,45)*(on('ShiftLeft','ShiftRight')?2.2:1)/Math.max(1,Math.hypot(r,f,u))
 heading.setFromMatrixColumn(camera.matrix,0).setY(0).normalize()
 shift.set((heading.x*r+heading.z*f)*v,u*v,(heading.z*r-heading.x*f)*v)
 flight.lerp(shift,1-Math.exp(-dt*9))
 if(!r&&!f&&!u&&flight.length()<v*.004){flight.set(0,0,0);return false}
 // Stay within reach of the site and above the ground.
 const t=controls.target,p=camera.position
 shift.set(clamp(t.x+flight.x*dt,-60,170)-t.x,clamp(t.y+flight.y*dt,0,60)-t.y,clamp(t.z+flight.z*dt,-80,80)-t.z)
 if(p.y+shift.y<1)shift.y=Math.max(0,1-p.y)
 t.add(shift);p.add(shift);return true
}
