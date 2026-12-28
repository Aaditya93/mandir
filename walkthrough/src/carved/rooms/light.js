// Furniture is lit as the rooms' walls are: soft light from the ceiling and the floor, darker near the ground, and a little gloss.
{
 const timber=photo('oak_wood_planks')
 for(const m of roomMaterials){
  const {rough,metal,grain}=m.userData.room;m.roughness=rough;m.metalness=metal;m.envMapIntensity=.55;m.defines={...m.defines,STANDARD:'',...(metal>.6?{POLISHED:''}:{})}
  m.customProgramCacheKey=()=>'room'+grain+!!m.map+(metal>.6)
  m.onBeforeCompile=s=>{
   s.uniforms.timber={value:timber}
   s.vertexShader='varying vec3 roomAt,roomUp,ownAt,ownUp;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   {mat4 q=modelMatrix;
   #ifdef USE_INSTANCING
   q=modelMatrix*instanceMatrix;
   #endif
   vec3 k=vec3(length(q[0].xyz),length(q[1].xyz),length(q[2].xyz));
   roomAt=(q*vec4(transformed,1.)).xyz;roomUp=normalize(mat3(q)*(objectNormal/(k*k)));ownAt=transformed*k+q[3].xyz*.37;ownUp=normalize(objectNormal/k);
   // Grain runs along the longest side.
   #ifdef USE_INSTANCING
   if(k.y>k.x&&k.y>k.z){ownAt=ownAt.yxz;ownUp=ownUp.yxz;}else if(k.z>k.x){ownAt=ownAt.zyx;ownUp=ownUp.zyx;}
   #endif
   }`)
   s.fragmentShader='varying vec3 roomAt,roomUp,ownAt,ownUp;uniform sampler2D timber;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   ${grain==='wood'?`{vec3 a=abs(ownUp);vec2 q=a.y>a.x&&a.y>a.z?ownAt.xz:a.z>a.x?ownAt.xy:ownAt.zy;vec3 t=texture2D(timber,q.yx*.9).rgb/${means.oak_wood_planks};diffuseColor.rgb*=mix(vec3(1.),t,.75);}`:grain==='weave'?`{vec2 q=(abs(roomUp.y)>.6?roomAt.xz:abs(roomUp.x)>.6?roomAt.zy:roomAt.xy)*420.;float f=clamp(1.-length(fwidth(q))*.35,0.,1.);diffuseColor.rgb*=1.+f*.12*(sin(q.x)*sin(q.y));}`:''}`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   {vec3 n=normalize(roomUp)*(gl_FrontFacing?1.:-1.);float h=mod(roomAt.y-.449,roomAt.x>44.9&&roomAt.x<61.?4.572:3.6),low=mix(.5,1.,smoothstep(0.,.75,h+max(n.y,0.)*.35));
   vec3 l=vec3(1.,.90,.76)*(.31+.15*n.y+.045*n.x+.025*n.z)*low;
   reflectedLight.indirectDiffuse=l*material.diffuseContribution;
   reflectedLight.indirectSpecular=reflectedLight.indirectSpecular*.22+l*material.specularColorBlended*1.5;
   // Metal and mirrors show a simple room: bright ceiling, dim walls, a dark line where the floor begins.
   #ifdef POLISHED
   vec3 away=reflect(normalize(roomAt-cameraPosition),n);float e=away.y;
   float room=.10+.42*smoothstep(.12,.75,e)+.16*smoothstep(-.02,-.6,e)+.10*exp(-pow((e-.03)*5.,2.))+.05*sin(atan(away.x,away.z)*3.);
   reflectedLight.indirectSpecular=vec3(1.,.95,.87)*room*material.specularColorBlended*mix(.75,1.,low);
   #endif
   }`)
  }
 }
}
