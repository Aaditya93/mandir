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
scene.environmentIntensity=scene.backgroundIntensity=.42
scene.environmentRotation.y=scene.backgroundRotation.y=pi
renderer.toneMappingExposure=.88
sun.intensity=6.2;sun.color.setRGB(1,.89,.73)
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
 if(k){m.map=surfaceSet(k.type).map;m.normalMap=null;m.color.copy(k.color);m.roughness=k.rough;m.metalness=k.metal??m.metalness}
 else if(m.map===stone)m.map=null
 // How a kind reads its set at a place at in metres.
 const read=(at,dx,dy,wide=k.wide??.5)=>surfaceRead(k.type,'fin',{at,dx,dy,metres:1/k.repeat,hue:k.hue,wide,grain:k.type==='white_marble'?k.strength*.55:k.strength}),bump=glslNum((k?.bump??1)*(k?.type==='white_marble'||k?.type==='brass'?.25:1))
 m.defines={...m.defines,...(mode==='box'?{LM_BOX:''}:mode.startsWith('shape')?{LM_SHAPE:'',LM_MANY:''}:{LM_SHAPE:''}),...(k&&!k.pictured?{SOLID:''}:{})}
 m.customProgramCacheKey=()=>'surat'+mode+(k?JSON.stringify([k.type,k.repeat,k.strength,k.hue,k.relief,k.tile,k.joint])+JSON.stringify({...k,color:0,map:0}):'')
 m.onBeforeCompile=s=>{
  s.uniforms.lmTex=lmUniform;probeUniforms(s);const finish=k?surfaceUniforms(s,k.type,'fin'):'';if(k?.relief)s.uniforms.carving={value:photo(k.relief,1,1,true)}
  s.vertexShader=`

  // own: the middle of the piece, and in w its number on the atlas (0 to 5 for the faces of a box) plus a random part between 0 and 1.
  #define centre own.xyz
  #define vary fract(own.w)
  #define faceId floor(own.w)
  #ifdef LM_BOX
  #define bandH (2.*boxHalf.y)
  #else
  #define bandH 1.
  #endif
  varying vec3 wPos;varying vec3 wNor;varying vec2 rUv;flat varying vec4 own;varying vec2 lmUv;flat varying vec4 lmCell;
  #ifdef LM_SHAPE
  attribute vec2 luv;attribute vec4 lcell;
  #endif
  #if defined(LM_MANY)||defined(LM_BOX)
  attribute vec2 lmOrigin;
  #endif
  #ifdef LM_BOX
  attribute vec3 lmDims,metres;attribute float lmFace;
  flat varying vec3 boxHalf,axisX,axisY,axisZ;
  #endif
  `+(k?.lapped?s.vertexShader.replace('#include <shadowmap_vertex>',T.ShaderChunk.shadowmap_vertex.replace('directionalLightShadows[ i ].shadowNormalBias',glslNum(k.lapped))):s.vertexShader).replace('#include <project_vertex>',`#include <project_vertex>
  mat4 full=modelMatrix;
  #ifdef USE_INSTANCING
  full=modelMatrix*instanceMatrix;
  #endif
  wPos=(full*vec4(transformed,1.)).xyz;
  // Inverse transpose, so stretched instances keep the right facing.
  wNor=normalize(transpose(inverse(mat3(full)))*objectNormal);
  rUv=uv;vec3 seedAt=floor(full[3].xyz*31.);own=vec4(0.,0.,0.,.99*fract(sin(dot(seedAt,vec3(12.98,78.23,37.71)))*43758.5));
  #ifdef LM_BOX
  centre=full[3].xyz;own.w+=lmFace;
  float w=lmDims.x,h=lmDims.y,d=lmDims.z,side=mod(lmFace,2.);
  vec2 at,size;
  if(lmFace<2.){size=vec2(d,h);at=w>=d?vec2(w,side*h):vec2(0.,side*h);}
  else if(lmFace<4.){size=vec2(w,d);at=w>=d?vec2(0.,2.*h+side*d):vec2(side*w,2.*h);}
  else{size=vec2(w,h);at=w>=d?vec2(0.,side*h):vec2(d,side*h);}
  at+=lmOrigin;lmUv=at+uv*size;lmCell=vec4(at,at+size);
  boxHalf=metres*.5;
  mat3 turn=mat3(viewMatrix*full);axisX=normalize(turn[0]);axisY=normalize(turn[1]);axisZ=normalize(turn[2]);
  #else
  lmUv=luv;lmCell=lcell;
  #ifdef LM_MANY
  lmUv+=lmOrigin;lmCell+=lmOrigin.xyxy;
  #endif
  #endif`)
  s.fragmentShader=`

  // own: the middle of the piece, and in w its number on the atlas (0 to 5 for the faces of a box) plus a random part between 0 and 1.
  #define centre own.xyz
  #define vary fract(own.w)
  #define faceId floor(own.w)
  #ifdef LM_BOX
  #define bandH (2.*boxHalf.y)
  #else
  #define bandH 1.
  #endif
  varying vec3 wPos;varying vec3 wNor;varying vec2 rUv;flat varying vec4 own;varying vec2 lmUv;flat varying vec4 lmCell;uniform sampler2D lmTex;
  #ifdef LM_BOX
  vec3 boxPt;flat varying vec3 boxHalf,axisX,axisY,axisZ;
  #endif
  uniform sampler2D carving;
  float cavity=1.,farRough=0.;
  ${surfaceGLSL}${probeGLSL}${finish}
  Finish fin=Finish(vec3(1.),vec2(0.),0.,1.,1.,0.);vec3 finBend=vec3(0.);float bumpiness=${bump};
  `+s.fragmentShader.replace('void main() {',`void main() {
  #ifdef LM_BOX
  // The place on the piece in its own axes, in metres. Worked out here, so the corners carry less.
  vec3 boxMid;{mat3 q=mat3(viewMatrix),r=mat3(axisX,axisY,axisZ);boxMid=(q*centre)*r;boxPt=(q*(wPos-centre))*r;}
  #endif`).replace('#include <map_fragment>',k?`
  // Every slab of a floor or a clad wall is cut from another place of the block and laid another way round. The jump between two slabs hides in the joint.
  mat2 lay=mat2(1.);vec2 slab=vec2(0.);
  #define CUT(q) {slab=fract(sin(vec2(dot(q,vec2(41.3,289.1)),dot(q,vec2(127.1,61.7))))*4375.5)*7.;float t=slab.x*3.7+slab.y;lay=mat2(cos(t),sin(t),-sin(t),cos(t));}
  ${k.joint&&k.type==='white_marble'?`if(abs(wNor.y)>.4){vec2 q=${k.joint==='court'?'(wPos.xz+.45)/.9':'wPos.xz/vec2(1.2,.8)'};${k.joint==='court'?'':'q.x+=.5*mod(floor(q.y),2.);'}q=floor(q);CUT(q)}`:''}
  ${k.slabs?`
  #ifdef LM_BOX
  vec2 half2=faceId<1.5?boxHalf.zy:faceId<3.5?boxHalf.xz:boxHalf.xy,on=faceId<1.5?boxPt.zy:faceId<3.5?boxPt.xz:boxPt.xy,count=max(vec2(1.),floor(2.*half2/vec2(1.15,.75)+.5)),inSlab=(on/half2*.5+.5)*count;
  bool clad=min(half2.x,half2.y)>.32&&max(half2.x,half2.y)>.6;{vec2 q=(clad?floor(inSlab):vec2(0.))+vary*17.;CUT(q)}
  #endif`:''}
  #ifdef LM_BOX
  // One flat projection in the box's own axes: grain follows the piece, and boxes in line continue each other.
  {vec3 p=boxPt+boxMid${k.apart?'+vary*vec3(7.3,3.1,5.7)':''};vec2 at,e;vec3 u,v;
   if(faceId<1.5){at=p.zy;u=axisZ;v=axisY;e=boxHalf.zy;}else if(faceId<3.5){at=p.xz;u=axisX;v=axisZ;e=boxHalf.xz;}else{at=p.xy;u=axisX;v=axisY;e=boxHalf.xy;}
   ${k.along?'if(e.x>e.y){at=at.yx;vec3 t=u;u=v;v=t;}':''}
   fin=${k.type==='white_marble'?read('lay*at+slab','lay*dFdx(at)','lay*dFdy(at)'):read('at')};fin.slope=fin.slope*lay;finBend=u*fin.slope.x+v*fin.slope.y;}
  #else
  ${k.at?`{vec2 at=${k.at};fin=${read('at')};vec3 up=vec3(0.,1.,0.),u=normalize(cross(up,wNor)+1e-4);finBend=(viewMatrix*vec4(${k.along?'up*fin.slope.x+u*fin.slope.y':'u*fin.slope.x+up*fin.slope.y'},0.)).xyz;}`:`
  // Curved pieces blend up to three projections. Explicit gradients avoid seams where one of them starts.
  {vec3 a=abs(normalize(wNor));a=max(a-.45,0.);a*=a;a/=a.x+a.y+a.z;vec3 p=wPos,dx=dFdx(p),dy=dFdy(p),b=vec3(0.);Finish f;
   fin=Finish(vec3(0.),vec2(0.),0.,0.,0.,0.);
   #define ADD(w) fin.tint+=w*f.tint;fin.wear+=w*f.wear;fin.hollow+=w*f.hollow;fin.metal+=w*f.metal;fin.blur+=w*f.blur;
   if(a.x>.02){f=${read('p.zy','dx.zy','dy.zy',0)};ADD(a.x)b.zy+=a.x*f.slope;}
   if(a.y>.02){f=${read('p.xz+slab','dx.xz','dy.xz',0)};ADD(a.y)b.xz+=a.y*f.slope;}
   if(a.z>.02){f=${read('p.xy','dx.xy','dy.xy',0)};ADD(a.z)b.xy+=a.z*f.slope;}
   #undef ADD
   finBend=(viewMatrix*vec4(b,0.)).xyz;}`}
  #endif
  ${k.slabs?`
  #ifdef LM_BOX
  // Large faces are clad in slabs with fine joints; every slab is a little different.
  {vec2 e=half2,c=on;
   if(clad){vec2 n=count,q=inSlab,id=floor(q),s=2.*e/n,d2=(.5-abs(fract(q)-.5))*s;float px=max(length(fwidth(c)),.0004);
    vec2 inner=step(vec2(.01),min(c+e,e-c));float d=min(inner.x>0.?d2.x:9.,inner.y>0.?d2.y:9.),h=fract(sin(dot(id+vary*17.,vec2(41.3,289.1)))*4375.5);
    diffuseColor.rgb*=(.965+.07*h)*(1.-.34*(1.-smoothstep(.0012,.0012+px,d))*clamp(.005/px,0.,1.));}}
  #endif`:''}
  ${k.shown?`diffuseColor.rgb*=${glslVec(k.shown.toArray().map((v,i)=>v/m.color.toArray()[i]))};`:''}
  diffuseColor.rgb*=fin.tint*mix(1.,fin.hollow,.35)*${k.vary?`(${glslNum(1-k.vary/2)}+${glslNum(k.vary)}*vary)`:'(.95+.10*vary)'};
  ${k.joint?`{
   vec3 g=normalize(wNor);vec2 cellSize=${k.joint==='wall'?'vec2(1.05,.40)':'vec2(1.2,.8)'},q;
   if(abs(g.y)<.5)q=vec2(dot(wPos,normalize(cross(vec3(0.,1.,0.),g))),wPos.y)/cellSize;else q=wPos.xz/cellSize;
   float px=max(length(fwidth(wPos)),.0005);
   q.x+=.5*mod(floor(q.y),2.);vec2 id=floor(q),e=(.5-abs(fract(q)-.5))*cellSize;float d=min(e.x,e.y);
   float h=fract(sin(dot(id,vec2(41.3,289.1)))*4375.5),fade=clamp(.02/px,0.,1.);
   diffuseColor.rgb*=mix(1.,${k.fine?'.97+.06*h':'.90+.2*h'},fade);diffuseColor.rgb*=1.-${k.fine?'.24':'.42'}*fade*(1.-smoothstep(${k.fine?'.0008,.0024':'.0025,.0045'}+px,d));
  }`:''}
  `:'#include <map_fragment>')
  .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
  vec3 smoothN=normal;
  #ifdef LM_BOX
  // Slightly eased edges catch the light, as cut stone does, and are rubbed a little paler.
  {
   vec3 gap=boxHalf-abs(boxPt);
   float r=min(.013,.16*min(boxHalf.x,min(boxHalf.y,boxHalf.z))),px=max(length(dFdx(boxPt)),length(dFdy(boxPt)));
   vec3 t=clamp(1.-gap/r,0.,1.);t*=t*clamp(r/(px+1e-5),0.,1.);
   vec3 g=sign(boxPt)*t;
   normal=normalize(normal+.8*(axisX*g.x+axisY*g.y+axisZ*g.z));
   ${k&&!k.metal?'diffuseColor.rgb*=1.+.09*max(t.x*t.y,max(t.y*t.z,t.x*t.z));':''}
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
    bool upright=false;float inside=1.;
    ${/vela|jala/.test(k.relief)?'':`
    #ifdef LM_BOX
    // The thin edges of a carved slab stay plain. Only a sliver of the pattern would fit there.
    if((abs(dot(smoothN,axisX))>.7?boxHalf.z:boxHalf.x)<.16*bandH&&bandH<8.*max(boxHalf.x,boxHalf.z))inside=0.;
    #endif`}
    ${k.relief==='jangha'?`
    #ifdef LM_BOX
    // A panel a little wider than one niche shows that niche alone, on a plain margin, and not a strip of the next ones.
    {float wide=2.*(abs(dot(smoothN,axisX))>.7?boxHalf.z:boxHalf.x)/(.25*tile);if(wide<1.55){float u=(q.x-.125)*4./clamp(wide*.985,.8,1.12);inside*=step(abs(u),.5);q.x=.125+u*.25;}}
    #endif`:''}
    ${round?'q.x=rUv.x*6.;':''}
    ${k.relief==='vela'?`
    #ifdef LM_BOX
    // Vines climb narrow posts and door jambs instead of stretching across them.
    float across=2.*(abs(dot(smoothN,axisX))>.7?boxHalf.z:boxHalf.x);
    if(bandH>2.*across){upright=true;q=vec2(wPos.y/(across*${k.aspect.toFixed(1)}),rUv.x);}
    #endif`:''}
    vec2 dx=dFdx(q),dy=dFdy(q);
    vec3 c=mix(vec3(.5,.5,1.),${mode==='box'?'texture2D(carving,q)':'textureGrad(carving,q,dx,dy)'}.xyz,inside);vec2 v=(c.xy*2.-1.)*1.25;cavity=c.z;if(upright)v=v.yx;
    // Carving finer than a pixel turns into roughness, so gilded bands do not sparkle from afar.
    {float fine=smoothstep(.004,.03,max(length(dx),length(dy)));v*=1.-.45*fine;farRough=.30*fine;}
    vec3 T1=normalize((viewMatrix*vec4(t,0.)).xyz),B1=normalize((viewMatrix*vec4(bt,0.)).xyz);
    normal=normalize(smoothN*sqrt(max(.06,1.-min(dot(v,v),.94)))+T1*v.x+B1*v.y);
    material_tint
   }
  }`.replace('material_tint','diffuseColor.rgb*=mix(1.,.5+.5*cavity,.8);'):''}
  ${k?'normal=normalize(normal+finBend*bumpiness);':''}`)
  .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
  roughnessFactor=roughWith(roughnessFactor,fin,${glslNum(k?.spread??1)});${k?.metal?'metalnessFactor*=fin.metal;':''}`)
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  // The atlas of phones has half the texels, so the middle of its outer texel lies twice as far in. Nearer to the edge the next surface's light would mix in.
  vec2 lo=lmCell.xy+${LITE?'1.':'.5'},hi=lmCell.zw-${LITE?'1.':'.5'},lmPx=clamp(lmUv,lo,hi);vec3 baked;
  {
   // Close up, four reads give a smooth curve through the 10 cm texels. Far away one read is enough.
   float near=max(length(dFdx(lmUv)),length(dFdy(lmUv)));
   #define LM(q) texture2D(lmTex,clamp(q,lo,hi)/${LM_SIZE}.).rgb
   ${LITE?'if(false)':'if(near<.35)'}{
    vec2 q=lmPx-.5,f=fract(q),i=floor(q)+.5,f2=f*f,f3=f2*f;
    vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3,a=w0+w1,b=w2+w3,p=i-1.+w1/a,r=i+1.+w3/b;
    baked=(LM(vec2(p.x,p.y))*a.x+LM(vec2(r.x,p.y))*b.x)*a.y+(LM(vec2(p.x,r.y))*a.x+LM(vec2(r.x,r.y))*b.x)*b.y;
   }else baked=LM(lmPx);
   #undef LM
  }
  baked*=baked*${RANGE.toFixed(1)};
  #if defined(USE_NORMALMAP_TANGENTSPACE)||defined(LM_BOX)
  baked*=clamp(1.+.9*dot(normal-smoothN,(viewMatrix*vec4(0.,1.,0.,0.)).xyz),.5,1.6);
  #endif
  baked*=mix(1.,cavity,.75);${k?.least?`baked=max(baked,vec3(${typeof k.least==='string'?k.least:glslNum(k.least)}));`:''}${k?.lamps?`if(wNor.y>.4){float q=max(dot(baked,vec3(.3,.6,.1)),.02);baked=(baked/q*.3+vec3(.735,.69,.63))*pow(q/${glslNum(k.lamps)},.26)*${glslNum(k.lamps)};}`:''}
  ${k?.relief?'baked*=clamp(1.+.55*dot(normal-smoothN,(viewMatrix*vec4(.35,.9,.3,0.)).xyz),.5,1.5);':''}
  reflectedLight.indirectDiffuse=baked*material.diffuseContribution;${k?.sunlit?`reflectedLight.directDiffuse*=${glslNum(k.sunlit)};`:''}
  // Sky reflections fade where the bake shows that the sky is hidden, and local light takes over.
  float open=smoothstep(.05,.42,dot(baked,vec3(.21,.72,.07)));
  // Indoors the surface mirrors the room: its own light, brighter from above, sharper on polish, and stronger at a low angle.
  vec3 eye=normalize(vViewPosition),mirrored=inverseTransformDirection(reflect(-eye,normal),viewMatrix),F0=material.specularColorBlended;float sharp=1.-material.roughness;
  vec3 F=F0+(max(vec3(sharp),F0)-F0)*pow(1.-clamp(dot(normal,eye),0.,1.),5.)*(1.-metalnessFactor);
  vec3 local=baked*mix(1.,.62+.85*smoothstep(-.35,.75,mirrored.y)+.35*smoothstep(.55,.95,sin(atan(mirrored.x,mirrored.z)*3.)),sharp*sharp);
  // Painted plaster (dull) is too rough to mirror anything, so it does not read the picture at all.
  // Close by, the picture of the room itself (probes.js) takes over from this estimate, and it hides the sky too.
  vec4 room=${k?.dull?'vec4(0.)':`roomProbe(wPos,mirrored,min(1.,material.roughness+${k?.relief?'.22*metalnessFactor':'0.'}))`};
  // Worn gilding mirrors the room softly. Its own colour already warms the reflection, so the warm part of the room is held back.
  room.rgb=mix(room.rgb,vec3(dot(room.rgb,vec3(.21,.72,.07))),.5*metalnessFactor);
  // Rubbed gold takes most of its light from all round and mirrors only a trace of single things, so a dark door or gap leaves no black patch on it. The hollows are lit by gold alone and turn redder.
  float mirrors=1.-metalnessFactor*mix(.10,${k?.relief?'.75':'.45'},smoothstep(.26,.46,material.roughness));
  // Indoor gold keeps its warm hue under white lamps, also where little light falls: there it would turn olive.
  float shine=smoothstep(.06,.5,dot(baked,vec3(.21,.72,.07)));${k?.soften?`reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(1.,.97,1.12)/(1.+${glslNum(k.soften)}*dot(baked,vec3(.21,.72,.07))),room.a);`:''}
  F*=mix(vec3(1.),mix(vec3(1.12,.95,.66),vec3(1.04,.97,.84),shine)*mix(1.35,.68,shine),metalnessFactor*max(1.-open,room.a));${k?.relief?'local*=mix(vec3(1.),mix(vec3(.76,.56,.36),vec3(1.),cavity),metalnessFactor);':''}
  reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,mix(local,room.rgb,room.a*mirrors)*F,max(1.-open,room.a)); // light.js looks for the end of this line.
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

