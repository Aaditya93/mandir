// ---- The finished picture: everything between the scene and the screen.
// The scene is drawn as light into a picture of 10 bits per colour with four samples per pixel. pack() squeezes the light into it; a half-float picture cost 1 ms a frame more and looked the same. One last pass adds contact shade and the glow of lamps, and turns light into screen colours with the AgX look of tone.js.
// Phones, and chips without such pictures, draw straight to the screen as tone.js prepared it. A test can ask for that with window.plainPicture.
const gl=renderer.getContext(),lowTier=typeof LOW!=='undefined'&&LOW
const POST=!lowTier&&!window.plainPicture&&renderer.extensions.has('EXT_color_buffer_float')&&renderer.extensions.has('OES_texture_float_linear')&&gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGB10_A2,gl.SAMPLES)?.[0]>=4
// Strengths. 0 switches a part off, and with every part off the picture is the plain tone-mapped scene.
const grade={lines:1,shafts:1,shade:1,bloom:1,vignette:1,grain:1,exposure:1,penumbra:1}
const pass=(uniforms,fragmentShader,o={})=>new T.ShaderMaterial({uniforms,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader,depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending,...o})
const sheet=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))),sheetScene=new T.Scene(),sheetCamera=new T.Camera();sheet.frustumCulled=false;sheetScene.add(sheet);sheetScene.matrixWorldAutoUpdate=false
function fill(material,target){sheet.material=material;renderer.setRenderTarget(target);renderer.render(sheetScene,sheetCamera)}
const half=(w,h,o={})=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:false,...o})

// How light is kept in the picture. pack() is a curve close to the screen's own, so edges, glass and glow blend as they do on a screen and a bright edge stays smooth; unpack() gives the light back exactly.
// undoTone() is the light that the last pass turns into a given screen colour. Pictures that must keep their colours (toneMapped:false) are stored that way.
const packing=`
 vec3 pack(vec3 w){w=pow(max(w,0.),vec3(1.0284));return pow(w/(w+.25057),vec3(.78004));}
 vec3 unpack(vec3 g){g=min(pow(max(g,0.),vec3(1.28198)),vec3(.9992));return pow(.25057*g/(1.-g),vec3(.97238));}
`,OUTSET=new T.Matrix3().set(1.1271005818144368,-.11060664309660323,-.016493938717834573,-.1413297634984383,1.157823702216272,-.016493938717834257,-.14132976349843826,-.11060664309660294,1.2519364065950405)
if(POST&&!T.ShaderChunk.colorspace_pars_fragment.includes('undoTone')){
 const C=T.ShaderChunk,s=C.tonemapping_pars_fragment,i=s.indexOf('vec3 AgXToneMapping('),j=s.indexOf('color *= toneMappingExposure;',i),k=s.indexOf('color = max( color, 1e-10',j),e=s.indexOf('return color;',k)
 if(i<0||j<0||k<0||e<0)throw Error('AgX changed in Three.js')
 const open=s.indexOf('{',i)+1,constants=s.slice(open,j)
 // The same steps in two halves: agxLight() to the light AgX works on, exposure included, and agxScreen() to the colour on the screen.
 C.tonemapping_pars_fragment=s.slice(0,i)+`vec3 agxLight(vec3 color){${constants}${s.slice(j,k)}return color;}\nvec3 agxScreen(vec3 color){${constants}${s.slice(k,e)}return color;}\nvec3 AgXToneMapping(vec3 color){return agxScreen(agxLight(color));}\n`+s.slice(s.indexOf('}',e)+1)
 C.colorspace_pars_fragment+=packing+`
 vec3 undoTone(vec3 c){
  c=pow(max(mat3(.6274,.0691,.0164,.3293,.9195,.0880,.0433,.0113,.8956)*c,0.),vec3(1./2.2));c=mat3(${OUTSET.clone().invert().elements.map(v=>v.toFixed(8)).join()})*c;
  vec3 x=clamp(((log2(unpack(c)+1e-6)+2.474)*1.2+10.)/16.5,.02,1.);
  for(int i=0;i<5;i++){vec3 q=x*x,r=q*q;x=clamp(x-(15.5*r*q-40.14*r*x+31.96*r-6.868*q*x+.4298*q+.1191*x-.00232-c)/(93.*r*x-200.7*r+127.84*q*x-20.604*q+.8596*x+.1191),0.,1.);}
  return exp2((x*16.5-10.)/1.2-2.474);
 }
 `
 C.tonemapping_fragment='#ifdef TONE_MAPPING\n gl_FragColor.rgb=agxLight(gl_FragColor.rgb);\n#define TONED\n#endif'
 // The alpha has two bits, for a mark: a third is plain solid, and one takes no contact shade and no glow: pictures of murtis, nameplates and leaves. What is drawn see-through adds to it.
 C.colorspace_fragment=`
 #ifdef TONED
 if(ON_SCENE)gl_FragColor.rgb=pack(gl_FragColor.rgb);else gl_FragColor=sRGBTransferOETF(vec4(agxScreen(gl_FragColor.rgb),gl_FragColor.a));
 #else
 if(ON_SCENE)gl_FragColor.rgb=pack(undoTone(gl_FragColor.rgb));else gl_FragColor=linearToOutputTexel(gl_FragColor);
 #endif
 #if !defined(SEE_THROUGH)&&!defined(USE_ALPHATEST)
 if(ON_SCENE)gl_FragColor.a=
 #ifdef TONED
 .3334;
 #else
 1.;
 #endif
 #endif
 `
}
// The colour space of the scene's picture: light in Rec. 2020 primaries. It also tells the shaders which picture they draw.
if(POST){
 const M=T.ColorManagement,S=M.spaces[T.LinearSRGBColorSpace],to=new T.Matrix3().set(.6274,.3293,.0433,.0691,.9195,.0113,.0164,.0880,.8956)
 M.define({'scene-light':{...S,fromXYZ:to.clone().multiply(S.fromXYZ),toXYZ:S.toXYZ.clone().multiply(to.clone().invert())}})
}
const screenSize=new T.Vector2(),lens={value:new T.Vector4()},fullSize={value:new T.Vector2()}
const canvasPicture=POST&&(()=>{
 const t=new T.WebGLRenderTarget(4,4,{type:'UNSIGNED_INT_2_10_10_10_REV',internalFormat:'RGB10_A2',samples:4,generateMipmaps:false,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)})
 t.texture.colorSpace='scene-light'
 t.isXRRenderTarget=true // three.js then prepares materials for tone mapping, as it does for the screen.
 t.storeMultisampledDepthBuffer=false;return t
})()
const depthAt=`uniform highp sampler2D depths;uniform vec4 lens;uniform vec2 full;
 float far(ivec2 p){return 1./(texelFetch(depths,clamp(p,ivec2(0),ivec2(full)-1),0).r*lens.z+lens.w);}`
// ---- Contact shade. The light atlas holds the large shade of rooms and arcades; this adds what it is too coarse for: feet of furniture, vessels, corners, carving. Half resolution, fixed samples in a 4 x 4 pattern that the next pass averages out exactly.
const SHADE_FAR=22
const shadeRaw=POST&&half(4,4,{format:T.RGFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),shadeSoft=POST&&half(4,4,{format:T.RGFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
const shadePass=POST&&pass({depths:{value:canvasPicture.depthTexture},lens,full:fullSize},depthAt+`
 vec3 spot(ivec2 p,float z){return vec3(((vec2(p)+.5)/full*2.-1.)*lens.xy*z,z);}
 vec3 spot(ivec2 p){return spot(p,far(p));}
 void main(){
  ivec2 p=ivec2(gl_FragCoord.xy)*2;float z=far(p);
  if(z>${SHADE_FAR}.){gl_FragColor=vec4(1.,60.,0.,1.);return;}
  vec3 P=spot(p,z),a=spot(p-ivec2(2,0)),b=spot(p+ivec2(2,0)),c=spot(p-ivec2(0,2)),d=spot(p+ivec2(0,2));
  vec3 X=abs(a.z-z)<abs(b.z-z)?P-a:b-P,Y=abs(c.z-z)<abs(d.z-z)?P-c:d-P,n=normalize(cross(Y,X));
  const float R=.3;float reach=min(R*full.y*.5/(lens.y*z),110.),sum=0.;
  if(reach<3.){gl_FragColor=vec4(1.,z,0.,1.);return;}
  ivec2 k=ivec2(gl_FragCoord.xy)&3;float turn=float((k.x*4+k.y*7+(k.x^k.y)*5)&15)*.0625;
  for(int i=0;i<5;i++){
   float t=(float(i)+.2+.8*turn)*.2,w=t*18.85+turn*6.2832;
   vec3 v=spot(p+ivec2(vec2(cos(w),sin(w))*(t*reach+1.5)))-P;float l=dot(v,v),f=max(0.,1.-l/(R*R));
   sum+=f*f*max(0.,(dot(v,n)-.004-.0022*z)*inversesqrt(l+2e-5)-.06);
  }
  gl_FragColor=vec4(max(0.,1.-sum*.75),z,0.,1.);
 }`)
const shadeBlur=POST&&pass({shade:{value:shadeRaw.texture}},`uniform sampler2D shade;
 void main(){ivec2 p=ivec2(gl_FragCoord.xy),e=textureSize(shade,0)-1;vec2 c=texelFetch(shade,p,0).rg,s=vec2(0.);
  if(c.g>${SHADE_FAR}.){gl_FragColor=vec4(1.,60.,0.,1.);return;}
  // On a flat surface 1/distance changes evenly over the picture, so all 16 samples of a slanted wall can count, and the pattern leaves no dots.
  float o=1./c.g;vec2 l=o-1./vec2(texelFetch(shade,max(p-ivec2(1,0),0),0).g,texelFetch(shade,max(p-ivec2(0,1),0),0).g),r=1./vec2(texelFetch(shade,min(p+ivec2(1,0),e),0).g,texelFetch(shade,min(p+ivec2(0,1),e),0).g)-o,g=vec2(abs(l.x)<abs(r.x)?l.x:r.x,abs(l.y)<abs(r.y)?l.y:r.y);
  for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 q=texelFetch(shade,clamp(p+ivec2(i,j),ivec2(0),e),0).rg;float w=max(1e-3,1.-abs(1./q.g-o-dot(g,vec2(i,j)))*c.g/.025);s+=vec2(q.r,1.)*w;}
  gl_FragColor=vec4(s.r/s.g,c.g,0.,1.);}`)
// ---- Shafts of sunlight. Dust in the air shows where the sun comes in: through doors, arches and trees. Each line of sight is followed through the shadow map of the sun at a quarter of the size, 14 steps in a 4 x 4 pattern that the next pass averages out.
// A line that is in the sun all the way gives nothing (that is haze.js), so the open air stays clear and only the border of light and shade is seen.
const beamRaw=POST&&half(4,4,{format:T.RGFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),beamSoft=POST&&half(4,4,{format:T.RGFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),dusty={value:0}
const beamPass=POST&&pass({depths:{value:canvasPicture.depthTexture},lens,full:fullSize,sunMap:{value:null},toSun:{value:new T.Matrix4()},sunWay:{value:new T.Vector3()}},depthAt+`
 uniform highp sampler2DShadow sunMap;uniform mat4 toSun;uniform vec3 sunWay;
 void main(){
  ivec2 p=ivec2(gl_FragCoord.xy)*4+1;float z=far(p),reach=min(z,28.);vec3 v=vec3(((vec2(p)+.5)/full*2.-1.)*lens.xy,-1.);
  ivec2 k=ivec2(gl_FragCoord.xy)&3;float turn=(float((k.x*4+k.y*7+(k.x^k.y)*5)&15)+.5)*.0625,lit=0.;
  vec3 o=toSun[3].xyz,d=mat3(toSun)*v*reach;
  for(int i=0;i<14;i++){vec3 s=o+d*((float(i)+turn)/14.);bool out1=any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.)));lit+=out1?1.:texture(sunMap,vec3(s.xy,s.z-.0004));}
  lit/=14.;float l=length(v),c=dot(v/l,sunWay),q=1.36-1.2*c;
  gl_FragColor=vec4(12.*(1.-exp(-reach*l/12.))*2.*lit*(1.-lit)*(.45+.55*min(.64/(q*sqrt(q)),4.)),z,0.,1.);}`)
const beamBlur=POST&&pass({beam:{value:beamRaw.texture}},`uniform sampler2D beam;
 void main(){ivec2 p=ivec2(gl_FragCoord.xy),e=textureSize(beam,0)-1;vec2 c=texelFetch(beam,p,0).rg,s=vec2(0.);
  for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 q=texelFetch(beam,clamp(p+ivec2(i,j),ivec2(0),e),0).rg;float w=max(.02,1.-abs(min(q.g,28.)-min(c.g,28.))/(.4+.12*c.g));s+=vec2(q.r,1.)*w;}
  gl_FragColor=vec4(s.r/s.g,c.g,0.,1.);}`)
// ---- Glow. Only what is brighter than sunlit marble takes part: flames, lamps, tubes, glints of the sun. Pictures, leaves and glow that is painted already are marked by their alpha.
const GLOW_FROM=5,glowSteps=POST?[8,16,32].map(d=>Object.assign(half(4,4),{d})):[]
const glowPick=POST&&pass({light:{value:canvasPicture.texture},px:{value:new T.Vector2()}},`uniform sampler2D light;uniform vec2 px;
 void main(){vec2 u=gl_FragCoord.xy*8.*px;vec4 s=vec4(0.);
  for(int i=0;i<16;i++){vec4 q=texture2D(light,u+(vec2(i&3,i>>2)*2.-3.)*px);vec3 w=unpack(q.rgb);float m=dot(w,vec3(.2627,.678,.0593)),k=1./(1.+m);s+=vec4(min(w,vec3(40.))*(1.-smoothstep(.35,.6,q.a))*smoothstep(${GLOW_FROM}.,${GLOW_FROM*2}.,m),1.)*k;}
  gl_FragColor=vec4(s.rgb/s.a,1.);}`)
const glowDown=POST&&pass({light:{value:null},px:{value:new T.Vector2()}},`uniform sampler2D light;uniform vec2 px;
 void main(){vec2 u=gl_FragCoord.xy*2.*px;gl_FragColor=texture2D(light,u)*.5+(texture2D(light,u+px*vec2(1.5,.5))+texture2D(light,u+px*vec2(-.5,1.5))+texture2D(light,u-px*vec2(1.5,.5))+texture2D(light,u-px*vec2(-.5,1.5)))*.125;}`)
const glowUp=POST&&pass({light:{value:null},px:{value:new T.Vector2()}},`uniform sampler2D light;uniform vec2 px;
 void main(){vec2 u=gl_FragCoord.xy*.5*px;gl_FragColor=(texture2D(light,u+px*.5)+texture2D(light,u-px*.5)+texture2D(light,u+px*vec2(.5,-.5))+texture2D(light,u+px*vec2(-.5,.5)))*.25;}`,{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor})
// ---- The last pass. DEPTH hands the depth of the scene to the screen, for the measuring lines that are drawn over the picture (tape.js).
const lastUniforms=POST&&{light:{value:canvasPicture.texture},depths:{value:canvasPicture.depthTexture},shade:{value:shadeSoft.texture},beam:{value:beamSoft.texture},shaft:{value:new T.Color()},glow:{value:glowSteps[0].texture},lens,full:fullSize,k:{value:new T.Vector4()},indoors:{value:0}}
const lastText=POST&&depthAt+'\n'+T.ShaderChunk.tonemapping_pars_fragment.replace('uniform float toneMappingExposure;','const float toneMappingExposure=1.;')+`
 uniform sampler2D light,shade,beam,glow;uniform vec3 shaft;uniform float indoors;uniform vec4 k; // k: shade, glow, vignette, grain
 void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);vec2 u=gl_FragCoord.xy/full;vec4 s=texelFetch(light,p,0);
  #ifdef FAR_LINES
  // From the air, rails and frames are thinner than a pixel and would twinkle as the camera moves. A pixel that differs from all four round it is drawn towards them; edges between two surfaces and flat ground stay as they are.
  {ivec2 e=textureSize(light,0)-1;vec3 a=texelFetch(light,min(p+ivec2(1,0),e),0).rgb,b=texelFetch(light,max(p-ivec2(1,0),ivec2(0)),0).rgb,c=texelFetch(light,min(p+ivec2(0,1),e),0).rgb,d=texelFetch(light,max(p-ivec2(0,1),ivec2(0)),0).rgb,mean=(a+b+c+d)*.25;
   const vec3 L=vec3(.27,.67,.06);vec4 q=vec4(dot(a,L),dot(b,L),dot(c,L),dot(d,L));float m=dot(s.rgb,L),hi=max(m,max(max(q.x,q.y),max(q.z,q.w))),lo=min(m,min(min(q.x,q.y),min(q.z,q.w)));
   float t=clamp(abs(dot(mean,L)-m)/max(hi-lo,1e-4),0.,1.);t=t*t*(3.-2.*t);s.rgb=mix(s.rgb,mean,.85*t*smoothstep(.03,.12,hi-lo));}
  #endif
  vec3 w=unpack(s.rgb);
  #ifdef SHADE
  float z=far(p);
  if(z<${SHADE_FAR}.&&s.a<.95){
   // The four nearest samples of the half-size shade, without those that lie on another surface.
   vec2 q=gl_FragCoord.xy*.5-.5;ivec2 i=ivec2(floor(q)),e=textureSize(shade,0)-1;vec2 f=q-vec2(i);float sum=0.,all=0.;
   for(int a=0;a<4;a++){ivec2 o=ivec2(a&1,a>>1);vec2 t=texelFetch(shade,clamp(i+o,ivec2(0),e),0).rg;float g=(o.x==1?f.x:1.-f.x)*(o.y==1?f.y:1.-f.y)*max(0.,1.-abs(t.g-z)/(.02+.03*z))+1e-4;sum+=t.r*g;all+=g;}
   // Sunlight does not come from all round, so it is hardly shaded.
   float dark=(1.-sum/all)*k.x*(1.-smoothstep(${(SHADE_FAR*.45).toFixed(1)},${SHADE_FAR}.,z))*(1.-smoothstep(.34,.95,s.a))*(1.-.7*smoothstep(1.4,3.,dot(w,vec3(.27,.67,.06))));
   // Light bounces about in a corner, so its shade keeps the colour of the stone.
   w*=1.-dark*(1.-.35*w/(w+.35));
  }
  #endif
  #ifdef SHAFTS
  {float z1=min(far(p),28.);vec2 q=gl_FragCoord.xy*.25-.5;ivec2 i=ivec2(floor(q)),e=textureSize(beam,0)-1;vec2 f=q-vec2(i);float sum=0.,all=0.;
   for(int a=0;a<4;a++){ivec2 o=ivec2(a&1,a>>1);vec2 t=texelFetch(beam,clamp(i+o,ivec2(0),e),0).rg;float g=(o.x==1?f.x:1.-f.x)*(o.y==1?f.y:1.-f.y)*max(.03,1.-abs(min(t.g,28.)-z1)/(.3+.10*z1))+1e-4;sum+=t.r*g;all+=g;}
   w+=shaft*(sum/all);}
  #endif
  #ifdef GLOW
  w+=texture2D(glow,u).rgb*k.y;
  #endif
   // Rooms are lit by daylight and by warm lamps together: white stays white, the light is a little golden.
  w*=mix(vec3(1.),vec3(1.05,.99,.91),indoors);
  vec2 v=(u-.5)*vec2(1.,.8);w*=1.-k.z*dot(v,v);
  vec3 c=sRGBTransferOETF(vec4(agxScreen(w),1.)).rgb;
  // The print of a photograph: a gentle S-curve and a little more colour. A room has no sun to make it lively, so it gets more of both, and its dark parts get real depth.
  float tone=dot(c,vec3(.3,.59,.11)),dip=1.-tone;vec3 curve=c*c*(3.-2.*c);
  c=mix(c,curve,.16+.26*indoors)*(1.-.24*indoors*dip*dip);c=clamp(mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.015+.035*indoors),0.,1.);
  // Fine grain that stays still, and enough of it to hide the steps between two colours.
  vec3 h=fract(vec3(gl_FragCoord.xyx)*vec3(.1031,.1030,.0973));h+=dot(h,h.yzx+33.33);h=fract((h.xxy+h.yzz)*h.zyx);
  c+=(h.x+h.y-1.)*k.w*(1.-.6*c.g)+(h.z-.5)/255.;
  gl_FragColor=vec4(c,1.);
  #ifdef DEPTH
  gl_FragDepth=texelFetch(depths,p,0).r;
  #endif
 }`
const lastPasses=new Map()
function lastPass(...on){const key=on.join();if(!lastPasses.has(key))lastPasses.set(key,pass(lastUniforms,lastText,{defines:Object.fromEntries(on.map(k=>[k,''])),...(on.includes('DEPTH')?{depthTest:true,depthWrite:true,depthFunc:T.AlwaysDepth}:{})}));return lastPasses.get(key)}
function fitPictures(){
 renderer.getDrawingBufferSize(screenSize);const {x:w,y:h}=screenSize;if(canvasPicture.width===w&&canvasPicture.height===h)return
 canvasPicture.setSize(w,h);fullSize.value.set(w,h)
 shadeRaw.setSize(w+1>>1,h+1>>1);shadeSoft.setSize(w+1>>1,h+1>>1);beamRaw.setSize(w+3>>2,h+3>>2);beamSoft.setSize(w+3>>2,h+3>>2);for(const g of glowSteps)g.setSize(Math.max(1,Math.ceil(w/g.d)),Math.max(1,Math.ceil(h/g.d)))
}
// ---- The sun's shadow: sharp where a thing touches the ground, softer the further the shade falls. The sun stands still, so the costly part is done once.
// A small map says for every 8 x 8 texels of the shadow map how near and how far the nearest and furthest things round it are, and how far, on average, the things that cast shade. With it a point under a roof needs no samples,
// and all others take 9 on a fixed grid that opens with that distance. There is no noise.
const SUN_WIDE=.007 // Half the width of the soft edge for each metre between the thing and its shadow. The real sun gives .0047 in clear air; light haze and leaves make it softer.
const sunRange=POST&&new T.WebGLRenderTarget(4,4,{type:T.FloatType,depthBuffer:false,generateMipmaps:false}),sunRaw=POST&&new T.WebGLRenderTarget(4,4,{type:T.FloatType,depthBuffer:false,generateMipmaps:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
{
 const C=T.ShaderChunk,old=C.shadowmap_pars_fragment,rim='vec2 inner=min(shadowCoord.xy,1.-shadowCoord.xy);shadow=mix(1.,shadow,clamp(min(inner.x,inner.y*.5)*22.,0.,1.));'
 // Shadows fade out at the border of the shadow map, where trees would otherwise be cut off in a straight line.
 if(!old.includes('vec2 inner=')){
  if(!old.includes('shadow/=16.;'))throw Error('Shadow code changed')
  const c=sun.shadow.camera,deep=c.far-c.near,texel=(c.right-c.left)/sun.shadow.mapSize.x
  let s=old.replace('shadow/=16.;','shadow/=16.;'+rim)
  if(POST){
   const from=s.indexOf('shadow=0.;'),to=s.indexOf(rim)
   // One straight run of samples. Asking first whether an edge is near made every surface 15 ms a frame slower.
   s=s.slice(0,from)+`
   vec3 near3=texelFetch(sunRange,ivec2(shadowCoord.xy*vec2(textureSize(sunRange,0))),0).xyz;
   if(ON_SCENE&&near3.y<shadowCoord.z-${(.45/deep).toFixed(6)})shadow=0.;
   else{
    // Mirrors and room probes are blurred anyway: one sample.
    if(!ON_SCENE)shadow=texture(shadowMap,shadowCoord.xyz);
    else{
     vec2 apart=clamp((shadowCoord.z-textureLod(sunRange,shadowCoord.xy,0.).z)*${(SUN_WIDE*deep/texel/1.6).toFixed(2)},.6,1.5)*texelSize;
     shadow=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)shadow+=float((2-abs(i))*(2-abs(j)))*texture(shadowMap,vec3(shadowCoord.xy+vec2(i,j)*apart,shadowCoord.z));shadow*=.0625;
    }
   }`+s.slice(to)
   // Leaves ask twice for the same shade. The second time it is known.
   const a='float shadow = 1.0;',b='return mix( 1.0, shadow, shadowIntensity );',i=s.indexOf(a),j=s.indexOf(b,i)
   s=s.slice(0,i)+'if(sunKnown>=0.)return sunKnown;\n'+s.slice(i,j)+'return sunKnown=mix( 1.0, shadow, shadowIntensity );'+s.slice(j+b.length)
   s=s.replace('float getShadow( sampler2DShadow','uniform highp sampler2D sunRange;float sunKnown=-1.;\nfloat getShadow( sampler2DShadow')
  }
  C.shadowmap_pars_fragment=s
 }
 if(POST){
  // Every material gets the same map. Without this mark three.js would make a copy of it for each of them.
  sunRange.texture.isTexture=false
  for(const k of ['standard','physical','lambert','phong','toon','shadow'])if(T.ShaderLib[k])T.ShaderLib[k].uniforms.sunRange={value:sunRange.texture}
 }
}
const nowhere=new T.PerspectiveCamera(1,1,.1,1),dot=new T.WebGLRenderTarget(1,1)
function sunShadow(){
 // Drawing nothing at all makes three.js draw the shadow map.
 nowhere.position.set(0,1e6,0);nowhere.rotation.x=pi/2;nowhere.layers.mask=camera.layers.mask;nowhere.updateMatrixWorld()
 const sky=scene.background;scene.background=null;renderer.setRenderTarget(dot);renderer.render(scene,nowhere);scene.background=sky
 const depths=sun.shadow.map?.depthTexture;if(!POST||!depths){renderer.setRenderTarget(null);return}
 const {x:w,y:h}=sun.shadow.mapSize,W=w>>3,H=h>>3;sunRaw.setSize(W,H);sunRange.setSize(W,H)
 const id=renderer.properties.get(depths).__webglTexture,plain=on=>{renderer.state.activeTexture(gl.TEXTURE0);renderer.state.bindTexture(gl.TEXTURE_2D,id);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,on?gl.NONE:gl.COMPARE_REF_TO_TEXTURE);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,on?gl.NEAREST:gl.LINEAR);renderer.state.unbindTexture()}
 // The depths are read as numbers here, and compared everywhere else.
 plain(true)
 const read=pass({map:{value:depths}},`uniform highp sampler2D map;
  void main(){ivec2 p=ivec2(gl_FragCoord.xy)*8;float lo=1.,hi=0.;for(int i=0;i<64;i++){float d=texelFetch(map,p+ivec2(i&7,i>>3),0).r;lo=min(lo,d);hi=max(hi,d);}
  float mid=mix(lo,hi,.5),s=0.,n=0.;for(int i=0;i<64;i++){float d=texelFetch(map,p+ivec2(i&7,i>>3),0).r;if(d<=mid){s+=d;n+=1.;}}gl_FragColor=vec4(lo,hi,n>0.?s/n:lo,1.);}`)
 fill(read,sunRaw);plain(false)
 const spread=pass({map:{value:sunRaw.texture}},`uniform highp sampler2D map;
  void main(){ivec2 p=ivec2(gl_FragCoord.xy),e=textureSize(map,0)-1;float lo=1.,hi=0.;for(int i=0;i<9;i++){vec4 q=texelFetch(map,clamp(p+ivec2(i%3-1,i/3-1),ivec2(0),e),0);lo=min(lo,q.x);hi=max(hi,q.y);}
  float mid=mix(lo,hi,.5),s=0.,n=0.;for(int i=0;i<25;i++){vec4 q=texelFetch(map,clamp(p+ivec2(i%5-2,i/5-2),ivec2(0),e),0);float w=q.z<=mid?1.:0.;s+=q.z*w;n+=w;}gl_FragColor=vec4(lo,hi,n>0.?s/n:lo,1.);}`)
 fill(spread,sunRange);read.dispose();spread.dispose();renderer.setRenderTarget(null)
}
// ---- Reflections are drawn before the scene, not in the middle of it: the chip would have to put the half-finished picture aside and fetch it again.
const softSteps=POST?[2,4,8].map(d=>half(640/d,384/d)):[]
const softFirst=POST&&pass({light:{value:mirror.getRenderTarget().texture},depths:{value:null},px:{value:new T.Vector2(1/640,1/384)},scale:{value:1}},`uniform sampler2D light;uniform highp sampler2D depths;uniform vec2 px;uniform float scale;
 void main(){vec2 u=gl_FragCoord.xy*2.*px;vec4 s=vec4(0.);for(int i=0;i<4;i++){vec2 q=u+(vec2(i&1,i>>1)-.5)*1.6*px;s+=vec4(min(texture2D(light,q).rgb,vec3(4.)),min(texture2D(depths,q).r*scale,1.));}gl_FragColor=s*.25;}`)
if(POST){
 const t=mirror.getRenderTarget();t.depthTexture=new T.DepthTexture(640,384,T.UnsignedIntType);softFirst.uniforms.depths.value=t.depthTexture
 mirror.material.defines={...mirror.material.defines,SOFT:''};softSteps.forEach((t,i)=>{mirror.material.uniforms['soft'+(i+1)].value=t.texture})
 // A flame is far brighter than the stone round it. It was held down to the brightness of paint, because nothing glowed.
 flame.color.setRGB(8,1.9,.18)
}
function softMirror(){
 // The depth is height above the floor over distance, times this slope of the picture's upper corner.
 const q=Math.tan(camera.fov*pi/360),up=camera.getWorldDirection(seenWay).y;softFirst.uniforms.scale.value=1/Math.max(.2,q*Math.sqrt(1-up*up)+Math.abs(up))
 fill(softFirst,softSteps[0]);for(let i=1;i<3;i++){const a=softSteps[i-1];glowDown.uniforms.light.value=a.texture;glowDown.uniforms.px.value.set(1/a.width,1/a.height);fill(glowDown,softSteps[i])}
 renderer.setRenderTarget(null)
}
const seenWay=new T.Vector3(),seen=new T.Frustum(),seenMatrix=new T.Matrix4()
for(const m of [mirror,lake]){m.reflect=m.onBeforeRender;m.onBeforeRender=()=>{}}
function reflections(){
 if(!mirror.visible&&!lake.visible&&(!POST||mode!=='walk'))return
 camera.updateMatrixWorld();seen.setFromProjectionMatrix(seenMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 for(const m of [mirror,lake])if(m.visible){m.updateMatrixWorld();if(seen.intersectsObject(m)){const back=lighten(m);m.reflect(renderer,scene,camera);back();if(m===mirror&&POST)softMirror()}}
 reflectPane()
}
function present(){
 const info=renderer.info,auto=info.autoReset;if(auto){info.autoReset=false;info.reset()}
 reflections();inPicture()
 if(!POST){renderer.setRenderTarget(null);renderer.render(scene,camera);info.autoReset=auto;return}
 fitPictures()
 const e=camera.projectionMatrix.elements,tape=typeof tapeOn!=='undefined'&&tapeOn,on=[],shaded=grade.shade&&mode==='walk'&&!e[2]&&!e[6]
 canvasPicture.resolveDepthBuffer=shaded||tape // Only these two read it.
 renderer.setRenderTarget(canvasPicture);renderer.render(scene,camera)
 lens.value.set(1/e[0],1/e[5],1/camera.far-1/camera.near,1/camera.near)
 // A floor cut open for measuring has a slanted near limit, so its depths mean something else.
 if(shaded){on.push('SHADE');fill(shadePass,shadeRaw);fill(shadeBlur,shadeSoft)}
 if(shaded&&grade.shafts&&sun.shadow.map?.depthTexture){on.push('SHAFTS');const u=beamPass.uniforms;u.sunMap.value=sun.shadow.map.depthTexture;u.toSun.value.multiplyMatrices(sun.shadow.matrix,camera.matrixWorld)
  u.sunWay.value.copy(sun.position).sub(sun.target.position).normalize().transformDirection(camera.matrixWorldInverse);lastUniforms.shaft.value.setRGB(1,.86,.64).multiplyScalar(grade.shafts*(.010+.032*dusty.value)*renderer.toneMappingExposure)
  fill(beamPass,beamRaw);fill(beamBlur,beamSoft)}
 if(grade.bloom){on.push('GLOW')
  glowPick.uniforms.px.value.set(1/screenSize.x,1/screenSize.y);fill(glowPick,glowSteps[0])
  for(let i=1;i<glowSteps.length;i++){const a=glowSteps[i-1];glowDown.uniforms.light.value=a.texture;glowDown.uniforms.px.value.set(1/a.width,1/a.height);fill(glowDown,glowSteps[i])}
  renderer.autoClear=false;for(let i=glowSteps.length-1;i;i--){const a=glowSteps[i];glowUp.uniforms.light.value=a.texture;glowUp.uniforms.px.value.set(1/a.width,1/a.height);fill(glowUp,glowSteps[i-1])}renderer.autoClear=true}
 if(mode!=='walk'&&grade.lines)on.push('FAR_LINES')
 if(tape)on.push('DEPTH')
 lastUniforms.k.value.set(grade.shade*(covered||gallery==='stair'?1:1-.25*lastUniforms.indoors.value),grade.bloom*.042,grade.vignette*.29,grade.grain*.006)
 fill(lastPass(...on),null);info.autoReset=auto
}
if(location.search==='?debug')window.viewLook=o=>{Object.assign(grade,o);invalidate();return {...grade,POST}}
