// ---- The seven murtis of the lower mandir, made from the client's pictures (tools/guru.py, bhairav.py, nakoda.py, padmavati.py, archer.py, saraswati.py) in the same way as the one upstairs: carved layers
// with the picture's own colours and light, each with solid sides behind its outline and round its openings. The gurus have two, the throne and the figure on its lotus.
// S is picture pixels to the metre, (x,y,z) the foot of the murti on its axis, on the panel, and yaw the way it faces: 0 is +z, a quarter turn is +x.
const layerFiles=n=>[n+'.jpg',n+'-outline.png',n+'-depth.bin',n+'-sides.json'],GURU=['guru-back','guru-front'],GURU_WHITE=['guru-white-back','guru-white-front'],BHAIRAV=['bhairav-figure'],NAKODA=['nakoda-figure'],PADMAVATI=['padmavati-figure'],ARCHER=['archer-figure'],SARASWATI=['saraswati-figure'],ANGI=['angi-figure'],PARSHVA=['parshva-figure']
// These two stand free of the wall: above their base their sides run back only this many pixels, and further towards the base, which starts at the second number.
const FREE={'bhairav-figure':[75,1195],'padmavati-figure':[95,1080]}
// The picture brings its own light. A lamp above and before the murti adds what a flat picture cannot: soft shade round the forms, and a shine on polished marble and gold that moves as one walks past.
function polished(m,x,y,z){
  y+=uplift // It is called while the ship is being drawn.
 m.onBeforeCompile=s=>{
  s.uniforms.lampAt={value:new T.Vector3(x,y,z)}
  s.vertexShader='varying vec3 vAt,vOut;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvAt=(modelMatrix*vec4(transformed,1.)).xyz;vOut=mat3(modelMatrix)*normal;')
  s.fragmentShader='uniform vec3 lampAt;varying vec3 vAt,vOut;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`{
   vec3 n=normalize(vOut),e=normalize(cameraPosition-vAt),l=normalize(lampAt-vAt);if(dot(n,e)<0.)n=-n;
   float lit=max(dot(n,l),0.),shine=pow(max(dot(n,normalize(l+e)),0.),70.),bright=dot(outgoingLight,vec3(.3,.6,.1));
   outgoingLight=outgoingLight*(.92+.17*lit)+(outgoingLight*.5+.12)*shine*smoothstep(.02,.4,bright);
  }
  #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>'polished';return m
}
// flat makes the relief flatter for a murti that people first see from the side.
function murtiFrom(layers,name,S,x,y,z,yaw,flat=1){
 const co=Math.cos(yaw),si=Math.sin(yaw)
 for(const [photo,cut,deep,edge] of layers.map(layerFiles)){
  const {w,h,mid,foot,step,nx,ny,rings}=JSON.parse(files[edge]),depth=Uint8Array.from(atob(files[deep]),c=>c.charCodeAt(0)),at=(px,py,d)=>{const u=(px-mid)/S,v=d/S*flat;return [x+u*co+v*si,y+(foot-py)/S,z-u*si+v*co]}
  const map=loader.load('data:image/jpeg;base64,'+files[photo]),mask=loader.load('data:image/png;base64,'+files[cut]);map.colorSpace=T.SRGBColorSpace;map.anisotropy=mask.anisotropy=8
  const show=(pos,uv,idx,k,col)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(col)g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,polished(new T.MeshBasicMaterial({toneMapped:false,fog:false,...k}),x+2.2*si,y+3.2,z+2.2*co));m.castShadow=false;scene.add(m);return m}
  {
   const pos=[],uv=[],idx=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){pos.push(...at(i*step,j*step,depth[j*nx+i]*2));uv.push(i*step/w,1-j*step/h)}
   for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,q=[a,a+1,a+nx,a+nx+1];if(q.every(k=>depth[k]))idx.push(q[0],q[2],q[1],q[1],q[2],q[3])}
   show(pos,uv,idx,{map,alphaMap:mask,alphaTest:.5,alphaToCoverage:true}).userData.murti='picture'
  }
  const tone=new T.Color(),free=FREE[photo.replace('.jpg','')];for(const ring of rings){const pos=[],uv=[],col=[],idx=[],n=ring.length;ring.forEach(([X,Y,d,R,G,B])=>{const back=free?Math.max(0,d-free[0]-Math.max(0,Y-free[1])*5):0;tone.setRGB(R/255,G/255,B/255,T.SRGBColorSpace);for(const [t,k] of [[1,.92],[.8,.78],[.5,.6],[0,.42]]){pos.push(...at(X,Y,back+(d-back)*t));uv.push(0,0);col.push(tone.r*k,tone.g*k*.98,tone.b*k*.94)}})
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){const a=i*4+j,b=(i+1)%n*4+j;idx.push(a,b,a+1,b,b+1,a+1)}
  show(pos,uv,idx,{vertexColors:true,side:T.DoubleSide},col).userData.murti=name}
 }
}
// The two on the side walls of the main mandir on the deck, after the client's pictures (tools/deck-pair.py): on the left as one faces the altar the crowned Jina in jewelled ornaments, on the right the white Parshvanath under a hood of blue serpents.
// Both are 1.3 m high, like the two beside the main murti. The places come from murti.js.
for(const {s,x,y,z,yaw} of DECK_SIDES)s>0?murtiFrom(ANGI,'angi',574,x,y,z,yaw,.8):murtiFrom(PARSHVA,'parshva',607,x,y,z,yaw,.8)
