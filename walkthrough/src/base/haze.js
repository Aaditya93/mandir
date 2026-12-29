// ---- Haze: replaces the distance fog of Three.js with light haze that thins with height. Runs before any material is made.
// A pixel knows the way from the eye to it, so its distance and height. Standard materials carry that way already (vViewPosition); one more value per corner cost 2 to 4 ms a frame in this scene. scene.fog.near and far keep their meaning: clear up to about half of near, nearly closed at far.
// hazeLight (tone.js) turns the colour into light for the picture being drawn.
{
 if(!T.ShaderChunk.colorspace_pars_fragment.includes('hazeLight'))T.ShaderChunk.colorspace_pars_fragment+='\n#define hazeLight(c) (c)\n'
 const swap=(k,a,b)=>{const s=T.ShaderChunk[k];if(!s.includes(a))throw Error('Fog changed in Three.js: '+a);T.ShaderChunk[k]=s.replace(a,b)}
 swap('fog_pars_vertex','varying float vFogDepth;','#ifndef STANDARD\nvarying vec3 vFogWay;\n#endif')
 swap('fog_vertex','vFogDepth = - mvPosition.z;','#ifndef STANDARD\nvFogWay=mvPosition.xyz;\n#endif')
 swap('fog_pars_fragment','varying float vFogDepth;','#ifndef STANDARD\nvarying vec3 vFogWay;\n#endif')
 T.ShaderChunk.fog_fragment=`#ifdef USE_FOG
 {
  #ifdef STANDARD
  vec3 fogWay=-vViewPosition;
  #else
  vec3 fogWay=vFogWay;
  #endif
  float away=length(fogWay),x=max(0.,away-.45*fogNear)/(fogFar-.45*fogNear);
  if(x>0.){
   vec3 way=(vec4(fogWay,0.)*viewMatrix).xyz;
   // The mean density along the way. It falls by two thirds every 90 m of height. Written without exponentials, right to about 1% here.
   float rise=way.y/90.,up=max(cameraPosition.y,0.)/90.,thin=1./((1.+up+.5*up*up)*(1.+.5*rise+.0833*rise*rise));
   float haze=1.-exp(-(.00045*away+1.9*x*x)*min(thin,1.));
   // Brighter and warmer towards the sun, a little bluer away from it.
   float sunward=dot(way.xz,vec2(.774,.633))/away;
   vec3 tint=fogColor*mix(vec3(.93,.99,1.07),vec3(1.24,1.08,.90),smoothstep(-.4,1.,sunward));
   gl_FragColor.rgb=mix(gl_FragColor.rgb,hazeLight(tint),haze);
  }
 }
#endif`
}
