// The seated figure is one continuous carved surface: rounded volumes blended together, then meshed.
// Metres. f points out of the sanctum, y is up, s is sideways.
const statue=new T.MeshStandardMaterial({color:0xf6f2ea,roughness:.34,vertexColors:true});statue.userData.statue=true
const figure=(()=>{
 const blend=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25}
 const ball=(f,y,s,F,Y,S)=>(a,b,c)=>{const u=(a-f)/F,v=(b-y)/Y,w=(c-s)/S,U=u/F,V=v/Y,W=w/S,k=Math.sqrt(u*u+v*v+w*w),g=Math.sqrt(U*U+V*V+W*W);return g<1e-6?-Math.min(F,Y,S):k*(k-1)/g}
 const limb=(a,b,p,q)=>{const d=b.map((v,i)=>v-a[i]),l=d[0]**2+d[1]**2+d[2]**2;return (f,y,s)=>{const u=f-a[0],v=y-a[1],w=s-a[2],t=Math.max(0,Math.min(1,(u*d[0]+v*d[1]+w*d[2])/l));const X=u-t*d[0],Y=v-t*d[1],Z=w-t*d[2];return Math.sqrt(X*X+Y*Y+Z*Z)-p-(q-p)*t}}
 const both=fn=>(f,y,s)=>fn(f,y,Math.abs(s))
 const torso=[[ball(-.01,.15,0,.19,.16,.27),.05],[ball(0,.39,0,.122,.2,.178),.09],[ball(0,.65,0,.145,.19,.225),.09],[limb([-.01,.795,-.23],[-.01,.795,.23],.08,.08),.08],[both(ball(.088,.70,.095,.055,.065,.085)),.05],[limb([0,.84,0],[.005,1.0,0],.066,.058),.045]]
 const legs=[[both(limb([-.02,.14,.15],[.15,.115,.49],.128,.098)),.05],[limb([.17,.105,.5],[.33,.105,-.12],.088,.055),.03],[limb([.17,.105,-.5],[.31,.17,.12],.088,.052),.028],[both(ball(.255,.196,.215,.062,.040,.12)),.03]]
 const arms=[[both(limb([-.01,.782,.292],[-.02,.485,.365],.074,.062)),.05],[both(limb([-.02,.485,.365],[.24,.272,.10],.060,.040)),.05],[ball(.275,.236,0,.075,.034,.135),.03],[ball(.28,.274,0,.064,.024,.115),.014]]
 const face=[[ball(0,1.10,0,.098,.128,.092),.03],[ball(.018,1.035,0,.076,.078,.07),.04],[ball(.072,.99,0,.024,.02,.026),.03],[limb([.094,1.118,0],[.112,1.074,0],.007,.0135),.014],[both(ball(.100,1.071,.012,.010,.008,.009)),.01],[ball(.0945,1.043,0,.0135,.0068,.030),.005],[ball(.0920,1.030,0,.0135,.0080,.024),.005],[both(ball(.080,1.112,.036,.0155,.0115,.023)),.006],[both(limb([.090,1.139,.014],[.074,1.138,.062],.0045,.003)),.01],[both(ball(-.004,1.065,.096,.02,.066,.0115)),.008],[both(ball(-.002,1.005,.098,.012,.024,.013)),.012]]
 const hair=[[ball(-.012,1.158,0,.1,.088,.1),.006],[ball(-.012,1.25,0,.046,.036,.046),.018]]
 const parts=[...torso,...legs,...arms,...face,...hair]
 const field=(f,y,s,list)=>{let d=9;for(let i=0;i<list.length;i++)d=blend(d,list[i][0](f,y,s),list[i][1]);return d}
 // Naive surface nets.
 function mesh(lo,hi,h,list,smooth){
  const n=lo.map((v,i)=>Math.ceil((hi[i]-v)/h)+1),at=(i,j,k)=>(k*n[1]+j)*n[0]+i,D=new Float32Array(n[0]*n[1]*n[2]),V=new Int32Array(D.length).fill(-1),pos=[],col=[],nor=[],idx=[]
  // Only the places near the surface matter. A block of 5 x 5 x 5 places whose middle is far outside or inside is filled in one go.
  for(let K=0;K<n[2];K+=5)for(let J=0;J<n[1];J+=5)for(let I=0;I<n[0];I+=5){
   const middle=field(lo[0]+(I+2)*h,lo[1]+(J+2)*h,lo[2]+(K+2)*h,list),k1=Math.min(n[2],K+5),j1=Math.min(n[1],J+5),i1=Math.min(n[0],I+5),far=Math.abs(middle)>12*h
   for(let k=K;k<k1;k++)for(let j=J;j<j1;j++)for(let i=I;i<i1;i++)D[at(i,j,k)]=far?middle:field(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h,list)
  }
  for(let k=0;k<n[2]-1;k++)for(let j=0;j<n[1]-1;j++)for(let i=0;i<n[0]-1;i++){
   // A cube wholly inside or outside the stone has no surface.
   const O=at(i,j,k),X=n[0],XY=n[0]*n[1],under=(D[O]<0)+(D[O+1]<0)+(D[O+X]<0)+(D[O+X+1]<0)+(D[O+XY]<0)+(D[O+XY+1]<0)+(D[O+XY+X]<0)+(D[O+XY+X+1]<0);if(!under||under===8)continue
   let c=0,x=0,y=0,z=0
   for(let e=0;e<12;e++){
    const ax=e>>2,u=e&1,v=e>>1&1,A=[0,0,0];A[(ax+1)%3]=u;A[(ax+2)%3]=v;const B=[...A];B[ax]=1
    const a=D[at(i+A[0],j+A[1],k+A[2])],b=D[at(i+B[0],j+B[1],k+B[2])];if(a<0===b<0)continue
    const t=a/(a-b);x+=A[0]+t*(B[0]-A[0]);y+=A[1]+t*(B[1]-A[1]);z+=A[2]+t*(B[2]-A[2]);c++
   }
   if(!c)continue
   const f=lo[0]+(i+x/c)*h,Y=lo[1]+(j+y/c)*h,s=lo[2]+(k+z/c)*h,e=h*.6
   let g=[field(f+e,Y,s,list)-field(f-e,Y,s,list),field(f,Y+e,s,list)-field(f,Y-e,s,list),field(f,Y,s+e,list)-field(f,Y,s-e,list)];const l=Math.hypot(...g)||1;g=g.map(q=>q/l)
   // Nearby stone darkens the folds.
   let o=1;for(const [r,w] of [[.03,.5],[.08,.3]])o-=w*Math.max(0,1-Math.max(0,field(f+g[0]*r,Y+g[1]*r,s+g[2]*r,list))/r)
   V[at(i,j,k)]=pos.length/3;pos.push(-f/.59,Y/.73,s/.59);const m=[-g[0]*.59,g[1]*.73,g[2]*.59],q=Math.hypot(...m);nor.push(m[0]/q,m[1]/q,m[2]/q);col.push(o,o*.985+.0,o*.96)
  }
  for(let k=1;k<n[2]-1;k++)for(let j=1;j<n[1]-1;j++)for(let i=1;i<n[0]-1;i++){
   const a=D[at(i,j,k)]<0
   for(let ax=0;ax<3;ax++){
    const q=[i,j,k];q[ax]++;if(a===D[at(...q)]<0)continue
    const U=[0,0,0],W=[0,0,0];U[(ax+1)%3]=1;W[(ax+2)%3]=1
    const p=(u,w)=>V[at(i-u*U[0]-w*W[0],j-u*U[1]-w*W[1],k-u*U[2]-w*W[2])],[A,B,C,E]=[p(0,0),p(1,0),p(1,1),p(0,1)]
    if(Math.min(A,B,C,E)<0)continue
    // The figure is mirrored front to back when it is placed, so the winding is swapped.
    a?idx.push(A,C,B,A,E,C):idx.push(A,B,C,A,C,E)
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setIndex(idx);return g
 }
 // Only the small shrines use it; the main murti is in murti.js.
 return {small:mesh([-.26,-.03,-.64],[.46,1.34,.64],.0125,parts)}
})()
