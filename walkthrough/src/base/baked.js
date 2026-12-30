// Path-traced light for the walkable model. The atlas holds everything except direct sunlight: sky, bounce,
// lamps and contact shadow. The sun stays live, using one static shadow map, so its edges stay sharp.
const RANGE=2.5 // Must match bake.py
const lmTexture=new T.Texture();lmTexture.flipY=false;lmTexture.generateMipmaps=false;lmTexture.minFilter=T.LinearFilter
lmTexture.colorSpace=T.NoColorSpace
const lmUniform={value:lmTexture}
if(files['lightmap.jpg']){
 const done=()=>loading.itemEnd('lightmap');loading.itemStart('lightmap')
 const img=new Image();img.onload=()=>{lmTexture.image=img;if(LIGHT_MARK&&LIGHT_MARK!==lightmapped.mark)evenLight(img);lmTexture.needsUpdate=true;done()};img.onerror=done
 // The light does not fit the model: show one even light, not patches on the wrong walls, and say so.
 function evenLight(img){
  console.error('The baked light belongs to another state of the model ('+LIGHT_MARK+', this is '+lightmapped.mark+'). Bake again: pnpm bake:draft')
  // The mean of the picture is mostly shade and drew white marble as dead grey, so this is the light of a well-lit hall: warm white, .60, .57 and .52, kept as bake-encode.py keeps light.
  const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='rgb('+[.60,.57,.52].map(v=>Math.round(255*Math.log(v/.004)/Math.log(3/.004))).join()+')';x.fillRect(0,0,64,64);lmTexture.image=c;lmTexture.evened=true
 }
 img.src='data:image/jpeg;base64,'+files['lightmap.jpg']
}
for(const l of scene.children.filter(o=>o.isHemisphereLight))scene.remove(l)
const lamps=[];shrine.updateMatrixWorld(true)
shrine.traverse(o=>{if(o.isPointLight)lamps.push(o.getWorldPosition(new T.Vector3()).toArray())})
shrine.children.filter(o=>o.isPointLight).forEach(l=>shrine.remove(l))
scene.environmentIntensity=scene.backgroundIntensity=.42
scene.environmentRotation.y=scene.backgroundRotation.y=pi
renderer.toneMappingExposure=.88
sun.intensity=6.2;sun.color.setRGB(1,.89,.73)
sun.shadow.camera.up.set(1,0,0).cross(new T.Vector3(44,41,36)).negate().normalize()
sun.target.position.set(51,2,-3);sun.position.set(51+88,2+82,-3+72)
Object.assign(sun.shadow.camera,{left:-82,right:82,top:41,bottom:-41,near:10,far:270})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(SHADOW_W,SHADOW_W/2);sun.shadow.bias=-.00012;sun.shadow.normalBias=.028;sun.shadow.radius=1.15
const kinds=new Map()
// Gives a baked material its finish. kind(m,{set,metres,color,rough,...}) names a set of surface.js; every field but set is optional.
// least: the baked light never falls below this. lamps: a floor that the lamps of its rooms light evenly, at about this strength; the bake keeps its shade, but softer. dull: a surface too rough to mirror its room. soften: takes brightness off dark wood in strong room light, so its colour stays deep.
// color: the mean colour (default the material's own). rough: the mean roughness. metres: one tile. grain, hue, wide: how the picture shows (surfaceRead). spread: how much its roughness shows. bump: how much its relief shows.
// shown: the colour to draw where the material itself must keep the colour it was given, which the tests and the bake read. pictured: the bake multiplies that colour by the picture's mean.
// sunlit: how much of the direct sun shows, for a stone that the sun would bleach. metal: 1 for metals. apart: every piece is its own block. along: grain runs along the longer side. vary: brightness between pieces. joint: 'floor', 'court' or 'wall'. relief, aspect, tile, world, turns: a carving.
// The older form kind(m,set,1/metres,grain,color,rough) still works.
function kind(m,type,repeat,strength,color,rough){
 // A file that makes a material can set m.userData.finish to the same fields. They win over the choice made here.
 const o={...(typeof type==='string'?{set:type,metres:1/repeat,grain:strength,color,rough,bump:0}:type),...m.userData.finish},{set,metres,grain=1,...rest}=o,t=SETS[set]
 if(!t)throw Error('No surface set called '+set)
 kinds.set(m,{hue:.25,...rest,type:set,map:glslVec(t[3]),repeat:1/(metres??t[5]),strength:grain,color:o.color??m.color.clone(),rough:o.rough??t[4]})
}
const {clay,cream,rose,dark,wood,polish}=temple.materials,gold=temple.materials.gold
for(const m of [clay,rose,dark])kind(m,{set:'dressed_stone',color:m.color.clone().multiplyScalar(.8),rough:.62,apart:1,bump:.8})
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

