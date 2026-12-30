// Faster versions of small things that the scene does millions of times while it is built. They give the same numbers.
// Math.hypot guards against numbers far larger than any building, and takes ten times as long as this. build.mjs puts this one in its place.
function hypot(a,b=0,c=0){return arguments.length>3?Math['hypot'](...arguments):Math.sqrt(a*a+b*b+c*c)}
// The library reads every corner of a shape through small function calls. A phone spends seconds on that while the page opens, so
// plain shapes take these shorter ways to the same numbers. Anything unusual still goes through the library.
{
 const plain=a=>a&&a.isBufferAttribute&&!a.isInterleavedBufferAttribute&&a.array instanceof Float32Array&&a.itemSize===3,G=T.BufferGeometry.prototype,normals=G.computeVertexNormals,sphere=G.computeBoundingSphere,box=G.computeBoundingBox
 const lowest=[0,0,0],highest=[0,0,0]
 const bounds=p=>{lowest.fill(Infinity);highest.fill(-Infinity);const a=p.array,n=p.count*3;for(let i=0;i<n;i+=3)for(let k=0;k<3;k++){const v=a[i+k];if(v<lowest[k])lowest[k]=v;if(v>highest[k])highest[k]=v;if(v!==v)return false}return n>0}
 if(!G.quick)Object.assign(G,{quick:true,
  computeVertexNormals(){
   const p=this.attributes.position,old=this.attributes.normal,index=this.index?.array;if(!plain(p)||old&&!plain(old))return normals.call(this)
   const a=p.array,fresh=!old||old.count!==p.count,o=fresh?new Float32Array(p.count*3):old.array,count=index?this.index.count:p.count;if(!fresh)o.fill(0)
   for(let i=0;i<count;i+=3){
    const A=3*(index?index[i]:i),B=3*(index?index[i+1]:i+1),C=3*(index?index[i+2]:i+2),bx=a[B],by=a[B+1],bz=a[B+2],cx=a[C]-bx,cy=a[C+1]-by,cz=a[C+2]-bz,ax=a[A]-bx,ay=a[A+1]-by,az=a[A+2]-bz,x=cy*az-cz*ay,y=cz*ax-cx*az,z=cx*ay-cy*ax
    // Read all three first: a flat triangle may use one corner twice.
    const ox=o[A]+x,oy=o[A+1]+y,oz=o[A+2]+z,px=o[B]+x,py=o[B+1]+y,pz=o[B+2]+z,qx=o[C]+x,qy=o[C+1]+y,qz=o[C+2]+z
    o[A]=ox;o[A+1]=oy;o[A+2]=oz;o[B]=px;o[B+1]=py;o[B+2]=pz;o[C]=qx;o[C+1]=qy;o[C+2]=qz
   }
   if(fresh)this.setAttribute('normal',new T.BufferAttribute(o,3))
   this.normalizeNormals();this.attributes.normal.needsUpdate=true
  },
  computeBoundingBox(){
   const p=this.attributes.position;if(!plain(p)||this.morphAttributes.position||!bounds(p))return box.call(this)
   this.boundingBox??=new T.Box3();this.boundingBox.min.fromArray(lowest);this.boundingBox.max.fromArray(highest)
  },
  computeBoundingSphere(){
   const p=this.attributes.position;if(!plain(p)||this.morphAttributes.position||!bounds(p))return sphere.call(this)
   const s=this.boundingSphere??=new T.Sphere(),x=(lowest[0]+highest[0])*.5,y=(lowest[1]+highest[1])*.5,z=(lowest[2]+highest[2])*.5,a=p.array;let most=0
   for(let i=0,n=p.count*3;i<n;i+=3){const u=x-a[i],v=y-a[i+1],w=z-a[i+2],d=u*u+v*v+w*w;if(d>most)most=d}
   s.center.set(x,y,z);s.radius=Math.sqrt(most)
  },
  normalizeNormals(){
   const a=this.attributes.normal;if(!plain(a)){for(let i=0,v=new T.Vector3();i<a.count;i++){v.fromBufferAttribute(a,i);v.normalize();a.setXYZ(i,v.x,v.y,v.z)}return}
   const o=a.array;for(let i=0,n=a.count*3;i<n;i+=3){const x=o[i],y=o[i+1],z=o[i+2],k=1/(Math.sqrt(x*x+y*y+z*z)||1);o[i]=x*k;o[i+1]=y*k;o[i+2]=z*k}
  }})
}
// Works out where a piece stands. Every piece takes a matrix from it and leaves it for the next one.
const SPOT=new T.Object3D()
// Bytes that are written as text.
const unpacked=text=>{if(Uint8Array.fromBase64)return Uint8Array.fromBase64(text);const raw=atob(text),out=new Uint8Array(raw.length);for(let i=0;i<out.length;i++)out[i]=raw.charCodeAt(i);return out}
