const branches=new T.CylinderGeometry(.52,1,1,7)
const leafCards=[0xc6c977,0xacc162,0x89984c].map(tint=>{
 const tex=texture(512,512,c=>{
 function twig(x,y,angle,l,order){
 const dx=Math.sin(angle)*l,dy=-Math.cos(angle)*l
 c.strokeStyle='#57422d';c.lineWidth=order*1.4+.8;c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke()
 for(let i=1;i<=7;i++){
 let a=angle+(i%2?1:-1)*(.4+rand()*.9),u=x+dx*i/7,v=y+dy*i/7
 if(order>0)twig(u,v,a,l*(.33+.2*rand()),order-1)
 else{
 c.save();c.translate(u,v);c.rotate(a);c.scale(.52+rand()*.55,.7+rand()*.67)
 let light=28+rand()*54
 c.fillStyle='hsl('+(55+rand()*26)+',28%,'+light+'%)'
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-13,-8,-7,-22,0,-31);c.bezierCurveTo(12,-15,8,-6,0,0);c.fill()
 c.strokeStyle='#ffffdd66';c.lineWidth=.9;c.beginPath();c.moveTo(0,0);c.lineTo(0,-24);c.stroke();c.restore()
 }
 }
 }
 for(let i=-1;i<=1;i++)twig(256,505,i*.47,231+rand()*49,2)
 })
 tex.anisotropy=4
 return new T.MeshStandardMaterial({map:tex,alphaTest:.36,side:T.DoubleSide,color:tint,roughness:.85})
})

function shrub(x,z,r){
 const count=r>1?10:4
 for(let j=0;j<count;j++){
 const a=j*2.4,k=j?rand()*r*.78:0,s=r*(1.75+rand()*.75)
 instance(plants[j%4],foliage,x+k*Math.cos(a),.04,z+k*Math.sin(a),s*1.42,s,s*1.42,a,.25*(rand()-.5))
 }
 for(let j=0;j<20;j++)instance(spray,leafCards[j%3],x,.07,z,r,r*(1.04+rand()*.41),r,rand()*pi*2,rand()*1.32)
}
function tree(x,z,r){
 const far=Math.abs(z)>30
 instance(branches,oak,x,r*.81,z,.073*r,1.66*r,.073*r)
 for(let j=0;j<11;j++){
 const a=j*2.4,t=.22+rand()*.94,l=r*(.82+rand()*.38),y=r*(.62+j*.083)
 instance(branches,oak,x+.5*l*Math.sin(t)*Math.cos(a),y+.5*l*Math.cos(t),z-.5*l*Math.sin(t)*Math.sin(a),r*.031,l,r*.031,a,-t)
 for(let k=0;k<(far?7:22);k++){
 const h=.5+rand()*.5,u=x+h*l*Math.sin(t)*Math.cos(a),v=z-h*l*Math.sin(t)*Math.sin(a)
 const size=(far?.98:.66)*r*(.61+rand()*.54)
 instance(spray,leafCards[k%3],u,y+h*l*Math.cos(t),v,size,size,size,a+rand()*4-2,-rand()*2.12)
 }
 }
}
