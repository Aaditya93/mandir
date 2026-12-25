import {FXAAShader} from 'three/addons/shaders/FXAAShader.js'
// Screen-space contact shading in view units. Use the visible depth so foliage masks also participate.
const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:0})
target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
const post=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
const uniforms={fast:{value:false},rgb:{value:target.texture},dep:{value:target.depthTexture},inv:{value:camera.projectionMatrixInverse},sz:{value:new T.Vector2()}}
const shadePass=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:FXAAShader.fragmentShader.slice(FXAAShader.fragmentShader.indexOf('#define EDGE_STEP_COUNT'),FXAAShader.fragmentShader.lastIndexOf('void main'))+`uniform bool fast;uniform sampler2D rgb,dep;uniform mat4 inv;uniform vec2 sz;varying vec2 uv0;
 vec3 atDepth(vec2 uv){uv=(floor(uv*sz)+.5)/sz;vec4 p=inv*vec4(uv*2.-1.,texture2D(dep,uv).x*2.-1.,1.);return p.xyz/p.w;}
 void main(){
 vec3 color=ApplyFXAA(rgb,1./sz,uv0).rgb,p=atDepth(uv0);
 // Reconstruct the normal from adjacent depth texels on the same surface.
 vec2 stepUV=1./sz;
 vec3 a=atDepth(uv0+vec2(stepUV.x,0.))-p,b=p-atDepth(uv0-vec2(stepUV.x,0.));
 vec3 c=atDepth(uv0+vec2(0.,stepUV.y))-p,d=p-atDepth(uv0-vec2(0.,stepUV.y));
 vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
 float radius=clamp(-p.z*.055,.38,2.2),occ=0.;
 float span=clamp(radius*sz.y/(-2.*p.z*inv[1][1]),4.,80.);
 float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 vec2 dir=vec2(cos(noise*6.28),sin(noise*6.28));
 for(int i=0;i<20;i++){
 if(fast&&i>=6)break;
 float t=(float(i)+.65)/(fast?6.:20.);
 vec2 uv=uv0+dir*(1.5+span*t*t)/sz;
 vec3 v=atDepth(uv)-p;float l=length(v);
 occ+=max(dot(n,v)/max(.00001,l)-.095,0.)*(1.-smoothstep(.0,radius,l));
 dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
 }
 color*=exp(-occ*(fast?.39:.15));
 color*=1.-.23*dot(uv0-.5,uv0-.5);
 gl_FragColor=vec4(color,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.rgb=clamp((gl_FragColor.rgb-.48)*1.09+.48,0.,1.);
 }`})
post.add(new T.Mesh(new T.PlaneGeometry(2,2),shadePass))
function draw(moving){
 if(moving)mirror.visible=false
 else floorReflection()
 uniforms.fast.value=moving
 renderer.getDrawingBufferSize(uniforms.sz.value)
 const dims=uniforms.sz.value
 const maxArea=moving?740000:2600000
 const scale=Math.min(moving?1.:1.15,Math.sqrt(maxArea/(dims.x*dims.y)))
 dims.multiplyScalar(scale).floor().max(new T.Vector2(1,1))
 target.setSize(uniforms.sz.value.x,uniforms.sz.value.y)
 renderer.setRenderTarget(target);renderer.render(scene,camera)
 renderer.setRenderTarget(null);renderer.render(post,lens)
}

