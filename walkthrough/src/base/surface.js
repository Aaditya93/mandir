// ---- Surface library: loads the texture sets in assets/finishes and holds the shader text that every material shares.
// A set is <name>.jpg (colour, sRGB), <name>_n.jpg (normal, OpenGL) and <name>_orm.jpg (red occlusion, green roughness, blue metalness).
// Its row holds the three files, the mean colour (linear), the mean roughness and how many metres one tile covers. tools/surfaces.py makes the files and prints the numbers.
// The means let a set vary a finish without shifting the colour that was chosen for it. File names stand here in full, because the website ships only the files its engine names.
const SETS={
 white_marble:['white_marble','white_marble_n','white_marble_orm',[.7946,.7885,.7728],.301,1.8], // Polished or honed: set the roughness. Soft grey veins.
 dressed_stone:['dressed_stone','dressed_stone_n','dressed_stone_orm',[.4943,.4404,.4045],.715,.9], // Hand-dressed sandstone, for pink and pale stone.
 lime_plaster:['lime_plaster','lime_plaster_n','lime_plaster_orm',[.3427,.2639,.1875],.621,3],
 teak_veneer:['teak_veneer','teak_veneer_n','teak_veneer_orm',[.4333,.2244,.0951],.655,1], // Grain runs along the second axis of at.
 brass:['brass','brass_n','brass_orm',[.88,.62,.27],.27,.5],
 gold_leaf:['gold_leaf','gold_leaf_n','gold_leaf_orm',[.893,.6428,.2768],.324,.64],
 brushed_steel:['brushed_steel',null,'brushed_steel_orm',[.6,.605,.61],.34,.5], // Brushed along the first axis.
 linen:['linen','linen_n','linen_orm',[.2869,.4096,.6154],.659,.27], // Woven cloth. Use hue 0: the photograph is blue.
 woven_asana:['woven_asana','woven_asana_n','woven_asana_orm',[.4192,.4202,.4214],.86,.2], // Coarse basket weave of a prayer seat.
 dhurrie:['dhurrie','dhurrie_n','dhurrie_orm',[.4194,.4201,.4213],.88,.4], // Flat ribbed cotton rug. The ribs run along the first axis.
 rug_pile:['rug_pile','rug_pile_n','rug_pile_orm',[.4182,.4444,.4333],.93,.5], // Short wool pile: use hue 0.
 banner_silk:['banner_silk','banner_silk_n','banner_silk_orm',[.4199,.42,.4198],.45,.4],
 asphalt:['asphalt','asphalt_n','asphalt_orm',[.2404,.2245,.2126],.932,4.04],
 soil:['soil','soil_n','soil_orm',[.4735,.2639,.129],.92,2.07],
 bark:['bark','bark_n','bark_orm',[.1263,.1035,.0606],.902,1],
 grass_ground:['grass_ground','grass_ground_n',null,[.1582,.119,.0492],.95,2.5],
 // The first finishes: colour only.
 white_plaster_02:['white_plaster_02',null,null,[.2695,.244,.1958],.7,2],
 marble_01:['marble_01',null,null,[.4418,.3368,.1929],.4,3],
 oak_wood_planks:['oak_wood_planks',null,null,[.3628,.1821,.0889],.5,1.6],
 teak:['teak',null,null,[.2492,.2511,.2492],.45,1.2]
}
// Phones load only the colour of a set.
const LITE=typeof LOW!=='undefined'&&LOW
// Every picture in use, so that steady.js can send them to the graphics chip behind the loading screen.
const surfaceTextures=new Set()
const surfaceSet=name=>{const s=SETS[name];if(!s)throw Error('No surface set called '+name);const [c,n,o,mean,rough,metres]=s,r={map:photo(c),bumps:!LITE&&n?photo(n,1,1,true):null,orm:!LITE&&o?photo(o,1,1,true):null,mean,rough,metres};for(const t of [r.map,r.bumps,r.orm])if(t)surfaceTextures.add(t);return r}
const glslNum=v=>{const s=String(+(+v).toFixed(5));return /[.e]/.test(s)?s:s+'.'},glslVec=a=>'vec3('+a.map(glslNum).join()+')'
// Puts a set on a material that has its own shader. In onBeforeCompile(s): head+=surfaceUniforms(s,'cloth','cl') declares the textures clMap, clBumps and clOrm;
// surfaceRead('cloth','cl',{...}) is a call that returns a Finish. 
function surfaceUniforms(s,name,id){
 const t=surfaceSet(name);s.uniforms[id+'Map']={value:t.map};let g=`uniform sampler2D ${id}Map;\n`
 if(t.bumps){s.uniforms[id+'Bumps']={value:t.bumps};g+=`uniform sampler2D ${id}Bumps;\n`}
 if(t.orm){s.uniforms[id+'Orm']={value:t.orm};g+=`uniform sampler2D ${id}Orm;\n`}
 return g
}
// at: a vec2 in metres on the face. dx and dy: its screen derivatives, needed only where `at` jumps between pixels.
// hue: how much of the photograph's own colour stays (0 grey, 1 all). wide: strength of the second, 5 times larger sample that hides the repeat. grain: how strongly light and dark show.
function surfaceRead(name,id,{at,dx,dy,metres,hue=.25,wide=.5,grain=1}){
 const t=surfaceSet(name),m=glslNum(1/(metres??t.metres)),uv=`(${at})*${m}`,grad=dx?`,(${dx})*${m},(${dy})*${m}`:'',read=(s,u)=>dx?`textureGrad(${s},${u}${grad})`:`texture2D(${s},${u})`
 return `finishOf(${read(id+'Map',uv)}.rgb/${glslVec(t.mean)},${wide&&!LITE?`texture2D(${id}Map,(${at})*${glslNum(.19/(metres??t.metres))}+.37).rgb/${glslVec(t.mean)}`:'vec3(1.)'},${t.bumps?read(id+'Bumps',uv)+'.xyz':'vec3(.5,.5,1.)'},${t.orm?read(id+'Orm',uv)+'.rgb':`vec3(1.,${glslNum(t.rough)},0.)`},${glslNum(t.rough)},vec3(${[hue,wide,grain].map(glslNum)}))`
}
const surfaceGLSL=`
#ifndef FINISH
#define FINISH
// What a set says about one point: tint multiplies the chosen colour (mean 1), slope is the normal map on the face, wear is the roughness against the set's mean (mean 0), blur the roughness that far-off grain adds.
struct Finish{vec3 tint;vec2 slope;float wear,hollow,metal,blur;};
Finish finishOf(vec3 c,vec3 far,vec3 n,vec3 orm,float rough,vec3 k){
 Finish f;const vec3 L=vec3(.2126,.7152,.0722);
 float broad=1.+(dot(far,L)-1.)*.6*k.y;f.tint=max(mix(vec3(1.),mix(vec3(dot(c,L)),c,k.x),k.z)*broad,0.);
 n=n*2.-1.;f.slope=n.xy;f.wear=orm.g-rough+(1.-broad)*.25;f.hollow=orm.r;f.metal=orm.b;
 // Where the picture gets small, its bumps average out. The lost relief comes back as roughness, so nothing sparkles.
 f.blur=clamp(1.-length(n),0.,.4);return f;
}
Finish mixFinish(Finish a,Finish b,float t){return Finish(mix(a.tint,b.tint,t),mix(a.slope,b.slope,t),mix(a.wear,b.wear,t),mix(a.hollow,b.hollow,t),mix(a.metal,b.metal,t),mix(a.blur,b.blur,t));}
// Turns the normal n by a slope along the face's own axes u and v, all in one space.
vec3 tilt(vec3 n,vec3 u,vec3 v,vec2 slope){return normalize(n+u*slope.x+v*slope.y);}
// The one projection that faces the surface most: q in metres, u and v its axes. For flat pieces only; it jumps on curves.
void faceOf(vec3 p,vec3 n,out vec2 q,out vec3 u,out vec3 v){vec3 a=abs(n);
 if(a.y>=a.x&&a.y>=a.z){q=p.xz;u=vec3(1.,0.,0.);v=vec3(0.,0.,1.);}else if(a.x>a.z){q=p.zy;u=vec3(0.,0.,1.);v=vec3(0.,1.,0.);}else{q=p.xy;u=vec3(1.,0.,0.);v=vec3(0.,1.,0.);}}
float roughWith(float rough,Finish f,float k){return clamp(rough+f.wear*k+f.blur*.35,.045,1.);}
#endif
`
