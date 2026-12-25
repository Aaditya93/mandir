// Approximate warmer bounced light under the stone canopy and around recessed corridors.
// The Cycles panoramas remain independent of these real-time material adjustments.
const tuned=new Set()
scene.traverse(o=>{
 const m=o.material
 if(!m?.isMeshStandardMaterial||m.alphaTest||tuned.has(m))return
 tuned.add(m)
 const original=m.onBeforeCompile,previous=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>previous+'courtyard3'
 m.onBeforeCompile=function(shader,gl){
 original.call(this,shader,gl)
 shader.vertexShader='varying vec3 buildingPt;\n'+shader.vertexShader.replace('#include <project_vertex>',`
 #include <project_vertex>
 vec4 localPt=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 localPt=instanceMatrix*localPt;
 #endif
 buildingPt=(modelMatrix*localPt).xyz;`)
 shader.fragmentShader='varying vec3 buildingPt;\n'+shader.fragmentShader.replace('#include <lights_fragment_end>',`
 #include <lights_fragment_end>
 vec3 pt=buildingPt;
 vec3 nh=inverseTransformDirection(normal,viewMatrix);
 float hall=(1.-smoothstep(3.4,4.6,abs(pt.z)))*(1.-smoothstep(11.,13.,abs(pt.x-19.55)))*step(3.9,pt.y)*(1.-smoothstep(7.3,7.8,pt.y));
 float back=clamp((-pt.z-11.75)/3.3,0.,1.);
 float edge=clamp((abs(pt.x-22.)-25.8)/3.25,0.,1.);
 float shadow=max(back,edge)*step(-15.3,pt.z)*step(pt.z,12.2)*step(-7.25,pt.x)*step(pt.x,51.25)*step(pt.y,12.);
 float low=1.-smoothstep(0.,.62,mod(pt.y,4.));
 vec3 bounce=vec3(.103,.061,.032)*hall*(.68-.44*nh.y);
 reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(.70,.57,.43),shadow);
 reflectedLight.indirectDiffuse*=1.-.30*low*(shadow+hall);
 reflectedLight.indirectDiffuse+=diffuseColor.rgb*(bounce+vec3(.045,.032,.017)*max(-nh.y,0.));
 `)
 }
})
