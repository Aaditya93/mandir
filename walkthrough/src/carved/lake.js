// The water mirrors what stands round it: the ship's lake from its banks and from the deck, and the pool of the garden court. It is drawn only while the water is close, and never when nothing moves.
const lake=new Reflector(new T.PlaneGeometry(1,1),{textureWidth:1024,textureHeight:640,multisample:0,clipBias:.0001})
lake.rotation.x=-Math.PI/2;lake.material.transparent=true;lake.material.depthWrite=false;lake.renderOrder=3
lake.material.uniforms.ripples={value:ripple};lake.material.uniforms.shown={value:1}
lake.material.uniforms.sunAt={value:sun.position.clone().sub(sun.target.position).normalize()}
lake.material.polygonOffset=true;lake.material.polygonOffsetFactor=lake.material.polygonOffsetUnits=-4
lake.material.vertexShader=mirror.material.vertexShader.replace('varying vec3 eye;','varying vec3 eye;varying vec2 at;').replace('eye=cameraPosition-wp.xyz;','eye=cameraPosition-wp.xyz;at=wp.xz;')
lake.material.fragmentShader=`
 uniform sampler2D tDiffuse,ripples;uniform float shown;uniform vec3 sunAt;varying vec4 coord;varying vec3 eye;varying vec2 at;
 void main(){
 // Two sizes of small ripples. Far off they are finer than a pixel and only blur the picture.
 vec2 n=(texture2D(ripples,at/2.9).xy+texture2D(ripples,at.yx/1.3+.37).xy-1.)*.8+(texture2D(ripples,at/.61+.13).xy-.5)*.5;
 float d=length(eye),near=1./(1.+d*.06);vec3 e=eye/d,up=normalize(vec3(n.x*.10,1.,n.y*.10));
 float tilt=max(e.y,.06);
 vec2 p=coord.xy/coord.w+n*vec2(.016,.036)*near;
 // A reflection on water is drawn out towards the eye.
 float drawn=.004+.010*(1.-near);
 vec3 c=texture2D(tDiffuse,p).rgb*.34+(texture2D(tDiffuse,p+vec2(0.,drawn)).rgb+texture2D(tDiffuse,p-vec2(0.,drawn)).rgb)*.22+(texture2D(tDiffuse,p+vec2(0.,drawn*2.2)).rgb+texture2D(tDiffuse,p-vec2(0.,drawn*2.2)).rgb)*.11;
 // Fresnel reflectance of air over water (IOR 1.333). Leave the shaded hull at its actual radiance.
 float f=.0204+.9796*pow(1.-clamp(dot(e,up),0.,1.),5.);
 // The sun glints only where the picture shows open sky.
 float glint=pow(max(dot(reflect(-e,up),sunAt),0.),1400.)*60.*smoothstep(.22,.5,dot(c,vec3(.3,.6,.1)));
 // The longer the way through the water, the more of its own colour one sees.
 float deep=.92*(1.-exp(-.42/tilt)),a=f+(1.-f)*deep;
 gl_FragColor=vec4((min(c,vec3(4.))*vec3(.95,.99,1.)*f+vec3(.014,.046,.042)*(a-f)+vec3(1.,.86,.66)*glint)/a,a*shown);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
lake.visible=false;scene.add(lake)
function lakeReflection(){
 const {x,y,z}=camera.position,pool=x>84&&z<4?waters[0]:waters[1]
 const r=roomAt(x,z),into=r?clamp(Math.min(x-r[2],r[4]-x,z-r[3],r[5]-z)/.9+.5,0,1):0
 // It fades in and out, so the water never changes at a stroke. In a room the floor has the only mirror.
 const near=(v,over)=>clamp(v/over,0,1),shown=covered||gallery||mode==='campus'||mode==='plan'?0:mode!=='walk'?1:near(deckTop+2.4-y,.8)*(pool===waters[0]?near(9-Math.hypot(x-pool.x,z-pool.z),2):near(26-z,4))*(1-into)
 lake.visible=shown>.01;lake.material.uniforms.shown.value=shown
 if(lake.visible){lake.scale.set(pool.w,pool.d,1);lake.position.set(pool.x,pool.y+.012,pool.z)}
}
