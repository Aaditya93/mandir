import {Reflector} from 'three/addons/objects/Reflector.js'
// A single planar reflection follows the occupied floor. Blur increases at grazing angles.
const mirror=new Reflector(new T.PlaneGeometry(1,1),{textureWidth:1024,textureHeight:640,multisample:0,clipBias:.0001})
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
 uniform sampler2D tDiffuse;uniform float water;uniform vec3 origin;varying vec4 coord;varying vec3 eye;
 void main(){
 if(water>.5){
  vec3 w=cameraPosition-eye;vec2 g=vec2(0.);
  for(int i=0;i<5;i++){float f=float(i),a=f*2.1+.4,k=1.7*pow(1.75,f);vec2 d=vec2(cos(a),sin(a));g+=d*cos(dot(w.xz,d)*k+f*1.9+sin(w.x*.6+f)*1.3)*.0042;}
  float c=max(normalize(eye).y,.02),fr=.05+.95*pow(1.-c,3.2);
  vec3 m=texture2D(tDiffuse,coord.xy/coord.w+g).rgb;
  gl_FragColor=vec4(mix(vec3(.030,.052,.040),min(m,vec3(3.))*.94,clamp(fr,.0,.96)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  return;
 }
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
mirror.material.uniforms.water={value:0}
mirror.visible=false;mirror.renderOrder=2;scene.add(mirror)
// Still water seen from places where the live mirror is busy elsewhere.
const pond=new T.Mesh(new T.PlaneGeometry(14.2,12.2),new T.MeshStandardMaterial({color:0x26352c,roughness:.06,envMapIntensity:1.6}))
pond.rotation.x=-pi/2;pond.position.set(0,WATER-.02,KZ);scene.add(pond)
for(const [x,y,z,r] of waterDiscs){const o=new T.Mesh(new T.CircleGeometry(r,48),pond.material);o.rotation.x=-pi/2;o.position.set(x,y,z);scene.add(o)}
function floorReflection(){
 const {x,y,z}=camera.position,inside=mode==='walk'&&y>5.6&&Math.abs(x)<12&&z<9
 const u=mirror.material.uniforms.water
 if(inside){mirror.visible=z>-17;u.value=0;mirror.scale.set(22.4,18.6,1);mirror.position.set(0,P+.012,-7)}
 else{mirror.visible=mode!=='plan'&&z>12;u.value=1;mirror.scale.set(14.2,12.2,1);mirror.position.set(0,WATER,KZ)}
 mirror.updateMatrixWorld()
}
