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
const lamps=lampPositions
scene.environmentIntensity=scene.backgroundIntensity=.41
scene.environmentRotation.y=scene.backgroundRotation.y=pi
renderer.toneMappingExposure=1.0425
sun.intensity=5.2;sun.color.setRGB(1,.82,.59)
sun.shadow.camera.up.set(1,0,0).cross(new T.Vector3(44,41,36)).negate().normalize()
sun.target.position.set(0,4,2);sun.position.set(110,4+102.5,2+90)
Object.assign(sun.shadow.camera,{left:-62,right:62,top:50,bottom:-50,near:20,far:310})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(SHADOW_W,SHADOW_H);sun.shadow.bias=-.00012;sun.shadow.normalBias=.028;sun.shadow.radius=1.15
const kinds=new Map(),means={white_plaster_02:'vec3(.2695,.2440,.1958)',marble_01:'vec3(.4418,.3368,.1929)',oak_wood_planks:'vec3(.3628,.1821,.0889)',grass_ground:'vec3(.1561,.1190,.0489)'}
function kind(m,type,repeat,strength,rough,o={}){kinds.set(m,{type,map:means[type],repeat,strength,color:m.color,rough,hue:.2,...o})}
for(const m of [pink,rose,cream])kind(m,'white_plaster_02',.55,.5,.74)
kind(ashlar,'white_plaster_02',.55,.5,.78,{joint:'wall'})
kind(paving,'white_plaster_02',.4,.42,.46,{joint:'floor'})
kind(white,'marble_01',.4,.3,.34)
const carve=(m,relief,aspect,tile,o)=>kind(m,'white_plaster_02',.55,.42,.74,{relief,aspect,tile,...o})
carve(gajaM,'gaja',4,2.8);carve(gajaS,'gaja',4,1.7);carve(ashvaM,'ashva',4,1.36);carve(naraM,'nara',4,1.72);carve(janghaM,'jangha',1.3333,3.3);carve(janghaC,'jangha',1.3333,2.9);carve(velaM,'vela',4,1.2);carve(jalaM,'jala',1,2.2,{world:1})
kind(teak,'oak_wood_planks',.6,.9,.45,{hue:1});kind(bark,'oak_wood_planks',.5,.8,.9,{hue:.5});kind(lawn,'grass_ground',.22,.75,.95,{hue:.45})
const prepared=new Map()
function litMaterial(source,mode){
 const key=source.uuid+mode,round=mode.endsWith('round')
 if(prepared.has(key))return prepared.get(key)
 const m=source.clone(),k=kinds.get(source)
 m.bumpMap=null
 if(k){m.map=photo(k.type);m.color.copy(k.color);m.roughness=k.rough}
 else if(m.map===stone)m.map=null
 m.defines={...m.defines,...(mode==='box'?{LM_BOX:''}:mode.startsWith('shape')?{LM_SHAPE:'',LM_MANY:''}:{LM_SHAPE:''}),...(k?{SOLID:''}:{})}
 m.customProgramCacheKey=()=>'surat'+mode+(k?JSON.stringify([k.type,k.repeat,k.strength,k.hue,k.relief,k.tile,k.joint]):'')
 m.onBeforeCompile=s=>{
  s.uniforms.lmTex=lmUniform;if(k?.relief)s.uniforms.carving={value:photo(k.relief,1,1,true)}
  s.vertexShader=`
  varying vec3 wPos;varying vec3 wNor;varying vec2 rUv;flat varying float vary;flat varying float bandH;flat varying vec3 centre;varying vec2 lmUv;flat varying vec4 lmCell;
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
  rUv=uv;vec3 seedAt=floor(full[3].xyz*31.);vary=fract(sin(dot(seedAt,vec3(12.98,78.23,37.71)))*43758.5);bandH=1.;centre=vec3(0.);
  #ifdef LM_BOX
  bandH=metres.y;centre=full[3].xyz;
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
  varying vec3 wPos;varying vec3 wNor;varying vec2 rUv;flat varying float vary;flat varying float bandH;flat varying vec3 centre;varying vec2 lmUv;flat varying vec4 lmCell;uniform sampler2D lmTex;
  #ifdef LM_BOX
  varying vec3 boxPt;flat varying vec3 boxHalf,axisX,axisY,axisZ;
  #endif
  uniform sampler2D carving;
  float cavity=1.;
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
  pat=mix(vec3(tone),pat,${k.hue.toFixed(2)})*mix(1.,broad,.26);
  diffuseColor.rgb*=mix(vec3(1.),pat,${k.strength.toFixed(2)});
  diffuseColor.rgb*=.93+.13*vary;
  ${k.joint?`{
   vec3 g=normalize(wNor);vec2 cellSize=${k.joint==='wall'?'vec2(1.05,.40)':'vec2(1.2,.8)'},q;
   if(abs(g.y)<.5)q=vec2(dot(wPos,normalize(cross(vec3(0.,1.,0.),g))),wPos.y)/cellSize;else q=wPos.xz/cellSize;
   float px=max(length(fwidth(wPos)),.0005);
   q.x+=.5*mod(floor(q.y),2.);vec2 id=floor(q),e=(.5-abs(fract(q)-.5))*cellSize;float d=min(e.x,e.y);
   float h=fract(sin(dot(id,vec2(41.3,289.1)))*4375.5),fade=clamp(.02/px,0.,1.);
   diffuseColor.rgb*=mix(1.,.90+.2*h,fade);diffuseColor.rgb*=1.-.42*fade*(1.-smoothstep(.0025,.0045+px,d));
  }`:''}
  `:'#include <map_fragment>')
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
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  ${k?.relief?`{
   vec3 g=normalize(wNor);
   if(abs(g.y)<.8){
    vec3 t=normalize(cross(vec3(0.,1.,0.),g)),bt=cross(g,t);
    float tile=bandH==1.?${k.tile.toFixed(3)}:bandH*${k.aspect.toFixed(4)};
    #ifdef LM_BOX
    tile=bandH*${k.aspect.toFixed(4)};
    #endif
    vec2 q=vec2(dot(wPos-centre,t)/${k.world?k.tile.toFixed(3):'tile'},${k.world?'wPos.y/'+k.tile.toFixed(3):'rUv.y'});
    #ifdef LM_BOX
    q.x+=.125;
    #endif
    bool upright=false;
    ${round?'q.x=rUv.x*6.;':''}
    ${k.relief==='vela'?`
    #ifdef LM_BOX
    // Vines climb narrow posts and door jambs instead of stretching across them.
    float across=2.*(abs(dot(smoothN,axisX))>.7?boxHalf.z:boxHalf.x);
    if(bandH>2.*across){upright=true;q=vec2(wPos.y/(across*${k.aspect.toFixed(1)}),rUv.x);}
    #endif`:''}
    vec2 dx=dFdx(q),dy=dFdy(q);
    vec3 c=textureGrad(carving,q,dx,dy).xyz;vec2 v=(c.xy*2.-1.)*1.25;cavity=c.z;if(upright)v=v.yx;
    vec3 T1=normalize((viewMatrix*vec4(t,0.)).xyz),B1=normalize((viewMatrix*vec4(bt,0.)).xyz);
    normal=normalize(smoothN*sqrt(max(.06,1.-min(dot(v,v),.94)))+T1*v.x+B1*v.y);
    material_tint
   }
  }`.replace('material_tint','diffuseColor.rgb*=mix(1.,.5+.5*cavity,.8);'):''}`)
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  vec2 lmAt=clamp(lmUv,lmCell.xy+.5,lmCell.zw-.5)/${LM_SIZE}.;
  vec3 baked=texture2D(lmTex,lmAt).rgb;baked*=baked*${RANGE.toFixed(1)};
  #if defined(USE_NORMALMAP_TANGENTSPACE)||defined(LM_BOX)
  baked*=clamp(1.+.9*dot(normal-smoothN,(viewMatrix*vec4(0.,1.,0.,0.)).xyz),.5,1.6);
  #endif
  baked*=mix(1.,cavity,.75);
  ${k?.relief?'baked*=clamp(1.+.55*dot(normal-smoothN,(viewMatrix*vec4(.35,.9,.3,0.)).xyz),.5,1.5);':''}
  reflectedLight.indirectDiffuse=baked*material.diffuseContribution;
  // Sky reflections fade where the bake shows that the sky is hidden, and local light takes over.
  float open=smoothstep(.05,.42,dot(baked,vec3(.21,.72,.07)));
  float gloss=1.-material.roughness;
  reflectedLight.indirectSpecular=reflectedLight.indirectSpecular*open+baked*material.specularColorBlended*(1.-open)*(.55+.45*gloss);
  `)
 }
 prepared.set(key,m);return m
}
for(const {o,box} of lightmapped)o.material=litMaterial(o.material,box?'box':(o.isInstancedMesh?'shape':'single')+(/Lathe/.test(o.geometry.type)?'round':''))
// Distant ground fades into haze of the same tone as the horizon.
scene.fog.color.setRGB(.30,.335,.38)
// Leaves pass some sunlight through and never turn fully dark.
for(const m of plantMaterials){
 m.roughness=.72;m.envMapIntensity=.9
 m.defines={...m.defines,...(leafCards.includes(m)?{HUB:''}:{})}
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute vec4 hub;varying vec4 fromHub;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  #ifdef HUB
  fromHub=vec4(((modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz-hub.xyz)/hub.w,1.);
  #endif`)
  s.fragmentShader='varying vec4 fromHub;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
  #ifdef HUB
  normal=normalize(mix(normal,(viewMatrix*vec4(normalize(fromHub.xyz+vec3(0.,.25,0.)),0.)).xyz,.78));
  diffuseColor.rgb*=mix(.38,1.12,smoothstep(.25,1.05,length(fromHub.xyz)));
  #endif`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  reflectedLight.directDiffuse+=.28*diffuseColor.rgb*vec3(1.,1.08,.45)*directionalLights[0].color/PI*max(0.,dot(-normal,directionalLights[0].direction))*
  #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
  getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,1.,directionalLightShadows[0].shadowBias,1.,vDirectionalShadowCoord[0]);
  #else
  1.;
  #endif
  reflectedLight.indirectSpecular*=.35;`)
 }
}

