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
