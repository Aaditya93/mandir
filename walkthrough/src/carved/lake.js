
// The water mirrors what stands round it: the ship's lake from its banks and from the deck, and the pool of the garden court. It is drawn only while the water is close, and never when nothing moves.
const lake=new Reflector(new T.PlaneGeometry(1,1),{textureWidth:1024,textureHeight:640,multisample:0,clipBias:.0001})
lake.rotation.x=-Math.PI/2;lake.material.transparent=true;lake.material.depthWrite=false;lake.renderOrder=3
lake.material.uniforms.ripples={value:ripple};lake.material.uniforms.shown={value:1}
lake.material.polygonOffset=true;lake.material.polygonOffsetFactor=lake.material.polygonOffsetUnits=-4
lake.material.vertexShader=mirror.material.vertexShader.replace('varying vec3 eye;','varying vec3 eye;varying vec2 at;').replace('eye=cameraPosition-wp.xyz;','eye=cameraPosition-wp.xyz;at=wp.xz;')
lake.material.fragmentShader=`
 uniform sampler2D tDiffuse,ripples;uniform float shown;varying vec4 coord;varying vec3 eye;varying vec2 at;
 void main(){
 vec2 n=texture2D(ripples,at/2.9).xy+texture2D(ripples,at.yx/1.3+.37).xy-1.;
 float d=length(eye),near=1./(1.+d*.05);
 vec2 p=coord.xy/coord.w+n*vec2(.035,.055)*near;
 vec3 c=texture2D(tDiffuse,p).rgb*2.+texture2D(tDiffuse,p+vec2(0.,.004)).rgb+texture2D(tDiffuse,p-vec2(0.,.004)).rgb;
 float f=.06+.94*pow(1.-clamp(normalize(eye).y+n.x*.12,0.,1.),3.2);
 gl_FragColor=vec4(min(c*.25,vec3(3.))*vec3(.92,.98,.97),clamp(f*1.05,.12,.94)*shown);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
lake.visible=false;scene.add(lake)
function lakeReflection(){
 const {x,y,z}=camera.position,pool=x>84&&z<4?waters[0]:waters[1]
 // It fades in and out, so the water never changes at a stroke.
 const near=(v,over)=>clamp(v/over,0,1),shown=covered||gallery||mode==='campus'||mode==='plan'?0:mode!=='walk'?1:near(deck+2.4-y,.8)*(pool===waters[0]?near(9-Math.hypot(x-pool.x,z-pool.z),2):near(26-z,4))
 lake.visible=shown>.01;lake.material.uniforms.shown.value=shown
 if(lake.visible){lake.scale.set(pool.w,pool.d,1);lake.position.set(pool.x,pool.y+.012,pool.z)}
}
