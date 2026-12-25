import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
const files=ASSET_PACK
function bytes(name){if(Uint8Array.fromBase64)return Uint8Array.fromBase64(files[name]).buffer;const raw=atob(files[name]),arr=new Uint8Array(raw.length);for(let i=0;i<arr.length;i++)arr[i]=raw.charCodeAt(i);return arr.buffer}
const envData=new HDRLoader().parse(bytes('sky.hdr'))
const env=new T.DataTexture(envData.data,envData.width,envData.height,T.RGBAFormat,envData.type)
env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.LinearSRGBColorSpace
env.flipY=true;env.magFilter=env.minFilter=T.LinearFilter;env.needsUpdate=true
scene.environment=scene.background=env
scene.environmentIntensity=.075;scene.backgroundIntensity=.46
scene.backgroundRotation.y=scene.environmentRotation.y=1.88
renderer.toneMapping=T.AgXToneMapping;renderer.toneMappingExposure=1.07
sun.intensity=5.45;sun.color.set(0xffe1af)
scene.children.find(o=>o.isHemisphereLight).intensity=.43
sun.shadow.radius=2.2;sun.shadow.normalBias=.012
const loading=new T.LoadingManager()
const loader=new T.TextureLoader(loading)
let texCache={},sources={}
function photo(name,u=1,v=1,raw=false){
 const id=name+':'+u+':'+v
 if(!texCache[id]){
 const t=sources[name]?.clone()??loader.load('data:image/jpeg;base64,'+files[name+'.jpg'])
 sources[name]??=t
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(u,v);t.anisotropy=6
 if(!raw)t.colorSpace=T.SRGBColorSpace
 texCache[id]=t
 }
 return texCache[id]
}
function finish(name,u,v,color,roughness,relief=0){
 let m=new T.MeshStandardMaterial({map:photo(name,u,v),color,roughness})
 if(relief){m.normalMap=photo(name+'_n',u,v,true);m.normalScale.setScalar(relief)}
 return m
}
function plaster(color){
 const mat=surface(color)
 mat.map=photo('white_plaster_02')
 mat.color.multiplyScalar(2.62)
 mat.bumpMap=mat.map;mat.bumpScale=.002
 mat.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 wPos;\n'+s.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
 vec4 wp=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 wp=instanceMatrix*wp;
 #endif
 wPos=(modelMatrix*wp).xyz;`)
 s.fragmentShader='varying vec3 wPos;\n'+s.fragmentShader.replace('#include <map_fragment>',`
 vec3 n=abs(normalize(cross(dFdx(wPos),dFdy(wPos))));
 vec2 q=n.y>.7?wPos.xz:(n.x>.7?wPos.zy:wPos.xy);
 vec3 pat=texture2D(map,q*.27).rgb;
 diffuseColor.rgb*=mix(vec3(.37),pat,.36);`)
 }
 return mat
}
// Use the four meshes from the original glTF with matching cutout masks.
const plantData=PLANT_DATA,plantBuffer=bytes('plant.bin')
function attribute(i){
 const a=plantData.accessors[i],b=plantData.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3}[a.type]
 return new T.BufferAttribute(new (a.componentType===5123?Uint16Array:Float32Array)(plantBuffer,(b.byteOffset||0)+(a.byteOffset||0),a.count*n),n)
}
const plants=plantData.meshes.map(({primitives:[p]})=>{
 const g=new T.BufferGeometry()
 g.setIndex(attribute(p.indices))
 for(let [key,i] of Object.entries(p.attributes))g.setAttribute(key==='TEXCOORD_0'?'uv':key.toLowerCase(),attribute(i))
 return g
})
const foliage=new T.MeshStandardMaterial({map:photo('plant'),alphaMap:photo('alpha',1,1,true),side:T.DoubleSide,alphaTest:.43,roughness:.86,color:0x9abe69})
foliage.map.flipY=foliage.alphaMap.flipY=false
