// Match Blender's "AgX - Medium High Contrast" look: log contrast of 1.2 around middle grey.
T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('color = ( color - AgxMinEv )','color = ( color + 2.474 ) * 1.2 - 2.474;\n\tcolor = ( color - AgxMinEv )')
// Fine ordered dither hides banding in smooth shade.
T.ShaderChunk.dithering_fragment+='\n gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;'
// A fixed tent filter replaces the per-pixel random rotation, which left grain and lines along shadow edges.
{
 const a=T.ShaderChunk.shadowmap_pars_fragment,from=a.indexOf('float phi ='),to=a.indexOf(') * 0.2;',from)
 if(from<0||to<0)throw Error('Shadow filter changed in Three.js')
 T.ShaderChunk.shadowmap_pars_fragment=a.slice(0,from)+`
 shadow=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)
 shadow+=float((2-abs(i))*(2-abs(j)))*texture(shadowMap,vec3(shadowCoord.xy+vec2(i,j)*radius,shadowCoord.z));
 shadow/=16.;`+a.slice(to+') * 0.2;'.length)
}
// Haze belongs to the scene's light, so it is mixed in before tone mapping and not after it. hazeLight() gives the fog colour as light in every pass: three.js hands it over in the colour space of the picture being drawn.
{
 const C=T.ShaderChunk,fog='#include <fog_fragment>',tone='#include <tonemapping_fragment>'
 for(const l of Object.values(T.ShaderLib)){const f=l.fragmentShader;if(f?.includes(fog)&&f.indexOf(fog)>f.indexOf(tone))l.fragmentShader=f.replace(fog,'').replace(tone,fog+'\n'+tone)}
 if(!C.colorspace_pars_fragment.includes('hazeLight'))C.colorspace_pars_fragment+=`
 // Which picture a shader draws: the scene's own (light, in the wide primaries of AgX), the screen, or a mirror (plain light). All three are constants, so the compiler removes the rest.
 #define ON_SCENE (linearToOutputTexel(vec4(1.,0.,0.,1.)).g>.03)
 #define ON_SCREEN (linearToOutputTexel(vec4(.5)).r>.6)
 #define hazeLight(c) (ON_SCENE?mat3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187)*(c):ON_SCREEN?sRGBTransferEOTF(vec4(c,1.)).rgb:(c))
 `
 C.fog_fragment=C.fog_fragment.replace('fogColor, fogFactor','hazeLight(fogColor), fogFactor')
}
