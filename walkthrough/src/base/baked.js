// Path-traced light for the walkable model. The atlas holds everything except direct sunlight: sky, bounce,
// lamps and contact shadow. The sun stays live, using one static shadow map, so its edges stay sharp.
const RANGE=2.5 // Must match bake.py
const lmTexture=new T.Texture();lmTexture.flipY=false;lmTexture.generateMipmaps=false;lmTexture.minFilter=T.LinearFilter
lmTexture.colorSpace=T.NoColorSpace
const lmUniform={value:lmTexture}
if(files['lightmap.jpg']){
 const done=()=>loading.itemEnd('lightmap');loading.itemStart('lightmap')
 const img=new Image();img.onload=()=>{lmTexture.image=img;lmTexture.needsUpdate=true;done()};img.onerror=done
 img.src='data:image/jpeg;base64,'+files['lightmap.jpg']
}
for(const l of scene.children.filter(o=>o.isHemisphereLight))scene.remove(l)
const lamps=[];shrine.updateMatrixWorld(true)
shrine.traverse(o=>{if(o.isPointLight)lamps.push(o.getWorldPosition(new T.Vector3()).toArray())})
shrine.children.filter(o=>o.isPointLight).forEach(l=>shrine.remove(l))
scene.environmentIntensity=scene.backgroundIntensity=.41
scene.environmentRotation.y=scene.backgroundRotation.y=pi
renderer.toneMappingExposure=1.0425
sun.intensity=5.2;sun.color.setRGB(1,.82,.59)
sun.shadow.camera.up.set(1,0,0).cross(new T.Vector3(44,41,36)).negate().normalize()
sun.target.position.set(51,2,-3);sun.position.set(51+88,2+82,-3+72)
Object.assign(sun.shadow.camera,{left:-82,right:82,top:41,bottom:-41,near:10,far:270})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(SHADOW_W,SHADOW_W/2);sun.shadow.bias=-.00012;sun.shadow.normalBias=.028;sun.shadow.radius=1.15
const kinds=new Map()
function kind(m,type,repeat,strength,color,rough){kinds.set(m,{type,map:means[type],repeat,strength,color,rough})}
// Means are linear averages of each photograph, so the texture varies the finish without shifting its colour.
const means={marble_01:'vec3(.4418,.3368,.1929)',white_plaster_02:'vec3(.2695,.2440,.1958)',oak_wood_planks:'vec3(.3628,.1821,.0889)'}
const {clay,cream,rose,dark,wood,polish}=temple.materials,gold=temple.materials.gold
for(const m of [clay,cream,rose])kind(m,'white_plaster_02',.5,.5,m.color.clone().multiplyScalar(.79),.39)
kind(dark,'white_plaster_02',.5,.4,dark.color,.35)
for(const [m,hex] of [[lime,0xf4e6ca],[trim,0xfff6e3],[sand,0xceb18c]])kind(m,'white_plaster_02',.31,.62,new T.Color(hex).multiplyScalar(.86),.72)
for(const m of [oak,wood])kind(m,'oak_wood_planks',.55,1,new T.Color(m===wood?0x743113:0x78452b),.42)
for(const m of [polish,tileDeck,corridor]){m.color.setRGB(1.12,1.16,1.24);m.roughness=.27}
for(const m of [gold,brass]){m.metalness=.86;m.roughness=.3}
glass.roughness=.07
const prepared=new Map()
function litMaterial(source,mode){
 const key=source.uuid+mode
 if(prepared.has(key))return prepared.get(key)
 const m=source.clone(),k=kinds.get(source)
 m.bumpMap=null
 if(k){m.map=photo(k.type);m.color.copy(k.color);m.roughness=k.rough}
 else if(m.map===stone)m.map=null
 m.defines={...m.defines,...(mode==='box'?{LM_BOX:''}:mode==='shape'?{LM_SHAPE:'',LM_MANY:''}:{LM_SHAPE:''}),...(k?{SOLID:''}:{})}
 m.customProgramCacheKey=()=>mode+(k?k.type+k.repeat+k.strength:'')
 m.onBeforeCompile=s=>{
  s.uniforms.lmTex=lmUniform
  s.vertexShader=`
  varying vec3 wPos;varying vec3 wNor;varying vec2 lmUv;flat varying vec4 lmCell;
  #ifdef LM_SHAPE
  attribute vec2 luv;attribute vec4 lcell;
  #endif
  #if defined(LM_MANY)||defined(LM_BOX)
  attribute vec2 lmOrigin;
  #endif
  #ifdef LM_BOX
  attribute vec3 lmDims,metres;attribute float lmFace;
  varying vec3 boxPt;flat varying vec3 boxHalf,axisX,axisY,axisZ;
  #endif
  `+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  mat4 full=modelMatrix;
  #ifdef USE_INSTANCING
  full=modelMatrix*instanceMatrix;
  #endif
  wPos=(full*vec4(transformed,1.)).xyz;
  // Inverse transpose, so stretched instances keep the right facing.
  wNor=normalize(transpose(inverse(mat3(full)))*objectNormal);
  #ifdef LM_BOX
  float w=lmDims.x,h=lmDims.y,d=lmDims.z,side=mod(lmFace,2.);
  vec2 at,size;
  if(lmFace<2.){size=vec2(d,h);at=w>=d?vec2(w,side*h):vec2(0.,side*h);}
  else if(lmFace<4.){size=vec2(w,d);at=w>=d?vec2(0.,2.*h+side*d):vec2(side*w,2.*h);}
  else{size=vec2(w,h);at=w>=d?vec2(0.,side*h):vec2(d,side*h);}
  at+=lmOrigin;lmUv=at+uv*size;lmCell=vec4(at,at+size);
  boxPt=position*metres;boxHalf=metres*.5;
  mat3 turn=mat3(viewMatrix*full);axisX=normalize(turn[0]);axisY=normalize(turn[1]);axisZ=normalize(turn[2]);
  #else
  lmUv=luv;lmCell=lcell;
  #ifdef LM_MANY
  lmUv+=lmOrigin;lmCell+=lmOrigin.xyxy;
  #endif
  #endif`)
  s.fragmentShader=`
  varying vec3 wPos;varying vec3 wNor;varying vec2 lmUv;flat varying vec4 lmCell;uniform sampler2D lmTex;
  #ifdef LM_BOX
  varying vec3 boxPt;flat varying vec3 boxHalf,axisX,axisY,axisZ;
  #endif
  // Blend three flat projections with explicit gradients. This avoids seams where the projection changes.
  vec3 solid(sampler2D t,float r){
   vec3 a=abs(normalize(wNor));a=max(a-.35,0.);a*=a;a/=a.x+a.y+a.z;
   vec3 p=wPos*r,dx=dFdx(p),dy=dFdy(p);vec3 c=vec3(0.);
   if(a.x>.01)c+=a.x*textureGrad(t,p.zy,dx.zy,dy.zy).rgb;
   if(a.y>.01)c+=a.y*textureGrad(t,p.xz,dx.xz,dy.xz).rgb;
   if(a.z>.01)c+=a.z*textureGrad(t,p.xy,dx.xy,dy.xy).rgb;
   return c;
  }
  `+s.fragmentShader.replace('#include <map_fragment>',k?`
  // Keep the photographed grain and most of its value range, but only a trace of its hue.
  vec3 pat=solid(map,${k.repeat.toFixed(3)})/${k.map};
  float tone=dot(pat,vec3(.3,.6,.1));
  vec2 far=(wPos.xz+wPos.y*vec2(.7,-.4))*.043;
  float broad=dot(texture2D(map,far).rgb/${k.map},vec3(.3,.6,.1));
  pat=mix(vec3(tone),pat,${k.type.startsWith('oak')?'1.':'.22'})*mix(1.,broad,.16);
  diffuseColor.rgb*=mix(vec3(1.),pat,${k.strength.toFixed(2)});`:'#include <map_fragment>')
  .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
  vec3 smoothN=normal;
  #ifdef LM_BOX
  // Slightly eased edges catch the light, as cut stone does.
  {
   vec3 gap=boxHalf-abs(boxPt);
   float r=min(.013,.16*min(boxHalf.x,min(boxHalf.y,boxHalf.z))),px=max(length(dFdx(boxPt)),length(dFdy(boxPt)));
   vec3 t=clamp(1.-gap/r,0.,1.);t*=t*clamp(r/(px+1e-5),0.,1.);
   vec3 g=sign(boxPt)*t;
   normal=normalize(normal+.8*(axisX*g.x+axisY*g.y+axisZ*g.z));
  }
  #endif`)
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  vec2 lmAt=clamp(lmUv,lmCell.xy+.5,lmCell.zw-.5)/${LM_SIZE}.;
  vec3 baked=texture2D(lmTex,lmAt).rgb;baked*=baked*${RANGE.toFixed(1)};
  #if defined(USE_NORMALMAP_TANGENTSPACE)||defined(LM_BOX)
  baked*=clamp(1.+.9*dot(normal-smoothN,(viewMatrix*vec4(0.,1.,0.,0.)).xyz),.5,1.6);
  #endif
  reflectedLight.indirectDiffuse=baked*material.diffuseContribution;
  // Sky reflections fade where the bake shows that the sky is hidden, and local light takes over.
  float open=smoothstep(.05,.42,dot(baked,vec3(.21,.72,.07)));
  float gloss=1.-material.roughness;
  reflectedLight.indirectSpecular=reflectedLight.indirectSpecular*open+baked*material.specularColorBlended*(1.-open)*(.55+.45*gloss);
  `)
 }
 prepared.set(key,m);return m
}
for(const {o,box} of lightmapped)o.material=litMaterial(o.material,box?'box':o.isInstancedMesh?'shape':'single')
// Distant ground fades into haze of the same tone as the horizon.
scene.fog.color.setRGB(.30,.335,.38)
// The bake already includes contact shadows.
scene.children.filter(o=>o.material===contact).forEach(o=>scene.remove(o))
// Leaves pass some sunlight through and never turn fully dark.
for(const m of plantMaterials){
 m.roughness=.72;m.envMapIntensity=.9
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  reflectedLight.directDiffuse+=.28*diffuseColor.rgb*vec3(1.,1.08,.45)*directionalLights[0].color/PI*max(0.,dot(-normal,directionalLights[0].direction))*
  #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
  getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,1.,directionalLightShadows[0].shadowBias,1.,vDirectionalShadowCoord[0]);
  #else
  1.;
  #endif
  reflectedLight.indirectSpecular*=.35;`)
 }
}

