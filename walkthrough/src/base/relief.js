// Radiating relief below each ceiling, using the same dimensions as ornament.py.
for(const [x,r] of [[21,6],[9,3.54],[29,2.04]]){
 for(const [radius,count,depth] of [[.69,48,.058],[.51,32,.10],[.32,24,.15],[.14,16,.21]]){
  for(let i=0;i<count;i++){
   const a=i*2*pi/count
   orb(x+r*radius*Math.cos(a),(3.99-depth*.52)/.73,-r*radius*Math.sin(a),r*.124,depth/.73,r*radius*2.48/count,cream,true,a,.105)
  }
 }
 for(let radius of [.21,.41,.605,.79]){
 const R=r*radius
 turned(x,5.27,0,[[R-.031,.03],[R,0],[R+.031,.03],[R,.06],[R-.031,.03]],gold,72,true)
 }
 orb(x,5.11,0,.37,.31,.37,cream,true)
}
for(let x of X)for(let z of Z){
 if(x===21||x>29&&x<44&&Math.abs(z)===2)continue
 for(let y of [2.31,3.99])turned(x,y-.02,z,[[.31,.018],[.335,0],[.356,.018],[.335,.036],[.31,.018]],gold,20)
}
