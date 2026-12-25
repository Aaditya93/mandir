import {Reflector} from 'three/addons/objects/Reflector.js'
// A single planar reflection follows the occupied floor. Blur increases at grazing angles.
const mirror=new Reflector(new T.PlaneGeometry(1,1),{textureWidth:640,textureHeight:384,multisample:0,clipBias:.0001})
mirror.rotation.x=-Math.PI/2
mirror.material.transparent=true
mirror.material.depthWrite=false
mirror.material.vertexShader=`
 uniform mat4 textureMatrix;varying vec4 coord;varying vec3 eye;
 void main(){
 coord=textureMatrix*vec4(position,1.);
 vec4 wp=modelMatrix*vec4(position,1.);eye=cameraPosition-wp.xyz;
 gl_Position=projectionMatrix*viewMatrix*wp;
 }`
mirror.material.fragmentShader=`
 uniform sampler2D tDiffuse;varying vec4 coord;varying vec3 eye;
 void main(){
 vec2 p=coord.xy/coord.w;
 float f=pow(1.-abs(normalize(eye).y),4.);
 vec2 d=vec2(.0015,.003)*(1.+f);
 vec3 c=texture2D(tDiffuse,p).rgb*2.;
 c+=texture2D(tDiffuse,p+d).rgb+texture2D(tDiffuse,p-d).rgb;
 d.x=-d.x;c+=texture2D(tDiffuse,p+d).rgb+texture2D(tDiffuse,p-d).rgb;
 gl_FragColor=vec4(min(c/6.,vec3(3.)),.06+.42*f);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
mirror.visible=false;scene.add(mirror)
function floorReflection(){
 const {x,y,z}=camera.position
 mirror.visible=mode==='walk'&&(gallery||(y>5.65&&x>6.8&&x<32.8&&Math.abs(z)<4.2))
 if(!mirror.visible)return
 if(!gallery){mirror.scale.set(25.72,8.31,1);mirror.position.set(19.89,4.077,0)}
 else if(x< -4.4||x>48.4){mirror.scale.set(2.86,24,1);mirror.position.set(x<0?-5.5:49.5,4.054,0)}
 else{mirror.scale.set(52,2.87,1);mirror.position.set(22,4.054,-13.51)}
}
