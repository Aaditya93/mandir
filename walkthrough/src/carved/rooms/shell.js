// The inner face of the building, in every room and passage of the plan: marble dado with sandstone rails, an inlaid band, a carved cornice, a coffered ceiling, an inlaid
// floor border, lanterns on the drawn lamp places and painted niches on blank passage walls. It is laid out from plan.json, so it keeps clear of every door and window.
// ZONES is the list of rooms of tests/architecture/rooms.json as [storey, name, x0, z0, x1, z1]. Like the furniture it takes no place in the light atlas.
{
 const zones=ZONES,WET=/toilet|bath|w\.?c|mohri|basin|wash|niche|duct|shaft/i,OPEN=/^(main |west |east |north |south )?stair$|^court/i,PUBLIC=/lobby|passage|gallery|landing|waiting|common/i,COOK=/kitchen|storage/i
 const area=q=>(q[4]-q[2])*(q[5]-q[3]),holds=(q,x,z)=>x>q[2]&&x<q[4]&&z>q[3]&&z<q[5]
 // What is left of a rectangle without others: a list of rectangles.
 const less=(q,others)=>others.reduce((all,[a,b,c,d])=>all.flatMap(([x0,z0,x1,z1])=>{if(a>=x1||c<=x0||b>=z1||d<=z0)return [[x0,z0,x1,z1]]
  const p=Math.max(x0,a),r=Math.min(x1,c);return [[x0,z0,p,z1],[r,z0,x1,z1],[p,z0,r,Math.max(z0,b)],[p,Math.min(z1,d),r,z1]].filter(k=>k[2]-k[0]>.03&&k[3]-k[1]>.03)}),[q])
 for(const key of ['w0','w1','e0','e1','e2']){
  const b=key[0],f=+key[1],F=sheetOf(b,f),mine=zones.filter(q=>q[0]===key).flatMap(q=>splitLevels(b,q.slice(2)).map(k=>[q[0],q[1],...k])).sort((p,q)=>area(p)-area(q)),runs=new Map(mine.map(q=>[q,[]]))
  // The faces that close a wall at its two ends, and the four walls of a lift, with its door.
  const ends=F.walls.filter(w=>!w[5]).map(([ax,c0,c1,lo,hi])=>[1-ax,lo,hi,c0,c1,0]),counter=w=>b==='w'&&!f&&!w[0]&&Math.abs(w[1]+w[2]-7.72)<.2&&w[3]>48&&w[4]<55
  const lifts=PLAN.lifts.filter(l=>l[0]===b).map(([,x0,z0,x1,z1,n])=>{const D=[],W=[];for(const [i,ax,c,lo,hi] of [[0,0,z1,x0,x1],[2,0,z0,x0,x1],[1,1,x1,z0,z1],[3,1,x0,z0,z1]]){const p=i===0||i===1?[c-.1,c]:[c,c+.1],m=(lo+hi)/2;if(i===n){W.push([ax,...p,lo,m-.55],[ax,...p,m+.55,hi]);D.push([ax,...p,m-.55,m+.55])}else W.push([ax,...p,lo,hi])}return [W,D]})
  const walls=[...F.walls.filter(w=>!counter(w)),...lifts.flatMap(l=>l[0])],doors=[...F.doors,...lifts.flatMap(l=>l[1])],solid=[...walls,...doors].filter(k=>!k[5])
  // Every face of every wall, cut into the rooms it belongs to: [side it faces, face, from, to, 1 over a door only].
  for(const [list,door] of [[walls,0],[doors,1],[ends,0]])for(const [ax,c0,c1,lo,hi,low] of list){
   if(low||hi-lo<.04)continue
   for(const s of [-1,1]){
    const c=s>0?c1:c0,p=c+s*.06,near=mine.filter(q=>ax?p>q[2]&&p<q[4]&&hi>q[3]&&lo<q[5]:p>q[3]&&p<q[5]&&hi>q[2]&&lo<q[4]);if(!near.length)continue
    const cross=[...walls.filter(w=>w[0]!==ax&&!w[5]&&w[3]<p&&w[4]>p&&w[2]>lo&&w[1]<hi).map(w=>[w[1],w[2]]),...walls.filter(w=>w[0]===ax&&!w[5]&&w[1]<p&&w[2]>p).map(w=>[w[3],w[4]])]
    // Limits lie where a room or a wall ends.
    const cuts=[lo,hi,...near.flatMap(q=>ax?[q[3],q[5]]:[q[2],q[4]]),...cross.flat()].filter(v=>v>=lo&&v<=hi).sort((a,b)=>a-b);let last=null
    for(let i=1;i<cuts.length;i++){const u=cuts[i-1],v=cuts[i],m=(u+v)/2;if(v-u<.004)continue
     const q=cross.some(([a,b])=>m>a&&m<b)?null:near.find(q=>holds(q,ax?p:m,ax?m:p))
     if(q&&last&&last[0]===q&&Math.abs(last[1][3]-u)<.01)last[1][3]=v
     else if(q){const run=[ax?(s>0?1:3):(s>0?0:2),c,u,v,door];runs.get(q).push(run);last=[q,run]}else last=null}}}
  for(const q of mine){
   const [,name,x0,z0,x1,z1]=q,A=area(q),stair=OPEN.test(name),wet=WET.test(name)&&!/lobby/i.test(name),bare=stair||A<4||wet&&A<9;if(A<.2||/duct|shaft/i.test(name))continue
   const cook=COOK.test(name)||wet||bare,wood=/upashray/i.test(name),open=PUBLIC.test(name)&&!bare,rich=!bare
   // Long passages are drawn in lengths, so that only the near ones cost anything.
   const W=x1-x0,D=z1-z0,along=W>=D,N=Math.max(1,Math.round(Math.max(W,D)/16)),inner=mine.filter(k=>k!==q&&area(k)<A&&k[2]<x1-.05&&k[4]>x0+.05&&k[3]<z1-.05&&k[5]>z0+.05).map(k=>[k[2]-.15,k[3]-.15,k[4]+.15,k[5]+.15])
   for(let n=0;n<N;n++){
    const R=along?[x0+W*n/N,z0,x0+W*(n+1)/N,z1]:[x0,z0+D*n/N,x1,z0+D*(n+1)/N],[X0,Z0,X1,Z1]=R
    room({id:'shell-'+key+'-'+x0+','+z0+(n?'-'+n:''),shell:true,lazy:true,near:15,b,f,name,rect:R,zone:[x0,z0,x1,z1]},r=>{
     // An open lotus of eight broad petals and eight behind them, seen from below.
     const rosette=(m,x,h,z,d)=>r.shape('rosette'+d,()=>{const s=new T.Shape(),n=16;for(let i=0;i<n;i++){const a=2*pi*i/n,R=i%2?.40:.5,p=(t,q)=>[Math.cos(a+t)*q,Math.sin(a+t)*q],e=pi/n;if(!i)s.moveTo(...p(-e,.27));s.bezierCurveTo(...p(-e*1.25,R*.72),...p(-e*.5,R*.92),...p(0,R));s.bezierCurveTo(...p(e*.5,R*.92),...p(e*1.25,R*.72),...p(e,.27))}return new T.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false,curveSegments:3}).scale(d,d,1).rotateX(-pi/2)},m,x,h,z)
     const {box,rod,hang:H0}=r,H=H0+.03,here=(u,v)=>u>=X0-.02&&u<=X1+.02&&v>=Z0-.02&&v<=Z1+.02
     // ---- Walls
     // Is there wall at this place, d beside the point u of the line c?
     const solidAt=(ax,c,u)=>solid.some(k=>k[0]?(ax?c>k[1]&&c<k[2]&&u>k[3]&&u<k[4]:u>k[1]&&u<k[2]&&c>k[3]&&c<k[4]):(ax?u>k[1]&&u<k[2]&&c>k[3]&&c<k[4]:c>k[1]&&c<k[2]&&u>k[3]&&u<k[4]))
     for(const [side,c,lo,hi,door] of runs.get(q)){
      const ax=side%2,from=ax?Z0:X0,to=ax?Z1:X1,near=side<2?1:-1,reach=(u,d)=>solidAt(ax,c+near*.03,u+d*.02)?u+d*.02:solidAt(ax,c-near*.03,u+d*.02)?u+d*.02:u+d*.004,u0=n&&from>lo?from:reach(lo,-1),u1=n<N-1&&to<hi?to:reach(hi,1),L=u1-u0,m=(u0+u1)/2;if(L<.03)continue
      const face=[0,pi/2,pi,-pi/2][side],sg=side===1||side===2?-1:1,wins=F.win.filter(k=>k[0]===ax&&k[1]<c+.1&&k[2]>c-.1&&k[3]<u1&&k[4]>u0).sort((p,q)=>p[3]-q[3])
      r.place(ax?c:m,ax?m:c,face,()=>{
       // Fresh lime plaster over the wall, round the windows.
       const base=door?DOOR_TOP+.02:cook?0:.9,wall=(p,q,h0,h1)=>{if(q-p>.01&&h1-h0>.01)box(M.plaster,sg*((p+q)/2-m),h0,.002,q-p,h1-h0,.004)};let from=u0
       for(const [,,,p,q] of wins){const small=q-p<1;wall(from,Math.max(from,p),base,H);if(!stair){wall(Math.max(p,u0),Math.min(q,u1),base,small?1.65:SILL);wall(Math.max(p,u0),Math.min(q,u1),HEAD,H)}from=q}
       wall(from,u1,base,H)
       if(bare)return
       // Cornice: a moulding that hides a line of warm light, a carved band of vines and a moulding under it.
       box(M.lime,0,H-.072,.18,L,.052,.36);box(M.cove,0,H-.120,.010,L,.050,.020);box(M.rib,0,H-.148,.045,L,.036,.090);box(M.rib,0,H-.165,.030,L,.025,.060);box(M.vine,0,H-.425,.016,L,.26,.032);box(M.rib,0,H-.462,.026,L,.037,.052)
       if(door||cook)return
       box(M.pink,0,0,.010,L,.11,.020);box(M.pink,0,.865,.016,L,.045,.032);box(M.marble,0,.11,.005,L,.755,.010)
       if(rich)box(M.inlay,0,.785,.007,L,.075,.014);else box(M.maroonS,0,.80,.0065,L,.022,.013)
       if(L<.5)return
       const k=Math.max(1,Math.round(L/1.3)),w=L/k
       for(let i=0;i<=k;i++)box(M.pink,-L/2+w*i+(i?i<k?0:-.035:.035),.11,.009,.07,.755,.018)
      })
      // Painted niches on long blank walls of lobbies and passages, with a small brass lamp between two of them.
      if(!open||door||L<1.7)continue
      const busy=[...F.win.filter(k=>k[0]===ax&&k[1]<c+.3&&k[2]>c-.3).map(k=>[k[3]-.35,k[4]+.35]),...wallPanels.filter(p=>p[0]===b&&p[1]===f&&Math.abs((ax?p[2]:p[3])-c)<.4).map(p=>[(ax?p[3]:p[2])-.75,(ax?p[3]:p[2])+.75]),...roomList.filter(o=>!o.plain&&!o.open&&o.b===b&&o.f===f&&(ax?Math.abs(c-(side===1?o.rect[0]:o.rect[2]))<.4&&true:Math.abs(c-(side===0?o.rect[1]:o.rect[3]))<.4)).map(o=>ax?[o.rect[1],o.rect[3]]:[o.rect[0],o.rect[2]])]
      let free=[[u0+.25,u1-.25]];for(const [p,s] of busy)free=free.flatMap(([a,d])=>[[a,Math.min(d,p)],[Math.max(a,s),d]].filter(([a,d])=>d-a>1.2))
      for(const [a,d] of free){const k=Math.max(1,Math.floor((d-a)/3.1)),w=(d-a)/k
       for(let i=0;i<k;i++){const u=a+w*(i+.5);r.niche(ax?c:u,ax?u:c,[0,pi/2,pi,-pi/2][side],['mural_tree','mural_lotus','mural_fruit','mural_herbs'][(i+side*2+Math.round(Math.abs(c)))%4])
        if(i){const v=a+w*i;r.sconce(ax?c:v,1.95,ax?v:c,[0,pi/2,pi,-pi/2][side])}}}
     }
     // Where the next room's ceiling is lower, the wall above it.
     if(b==='w')for(const [p,z2,c] of RAISED.west)if(Math.abs(x0-c)<.05)strip0(c,Math.max(Z0,p),Math.min(Z1,z2))
     function strip0(c,p,q){if(q-p>.05){const h=CLEAR-f*EXTRA;box(M.plaster,c+.002,h-.02,(p+q)/2,.004,H-h+.02,q-p);if(!bare)box(M.pink,c+.05,h-.09,(p+q)/2,.22,.13,q-p)}}
     // ---- Ceiling: panels between ribs, with a painted lotus where a lamp hangs.
     if(stair)return
     const past=(i,v)=>runs.get(q).reduce((m,[side,c])=>side===[1,0,3,2][i]&&Math.abs(c-v)<.45?(i<2?Math.min(m,c):Math.max(m,c)):m,v),wideR=[X0===x0?past(0,X0):X0,Z0===z0?past(1,Z0):Z0,X1===x1?past(2,X1):X1,Z1===z1?past(3,Z1):Z1],parts=less(wideR,inner),lamps=F.lamps.filter(([x,z])=>here(x,z)&&parts.some(p=>x>p[0]&&x<p[2]&&z>p[1]&&z<p[3])),beam=wood?M.teak:M.rib,rib=wood?.15:.13
     const step=wood?1.9:1.5,nx=Math.max(1,Math.round((X1-X0)/step)),nz=Math.max(1,Math.round((Z1-Z0)/step)),strip=(m,h,x,z,w,t,d)=>{for(const [a,b,c,e] of less([x-w/2,z-d/2,x+w/2,z+d/2],inner))box(m,(a+c)/2,h,(b+e)/2,c-a,t,e-b)}
     for(const [a,b,c,d] of parts)box(M.lime,(a+c)/2,H-.022,(b+d)/2,c-a,.02,d-b)
     for(let i=0;i<=nx;i++)if(i>0&&i<nx||n&&along&&!i)if(!bare){strip(beam,H-.095,X0+(X1-X0)*i/nx,(Z0+Z1)/2,rib,.075,Z1-Z0);strip(beam,H-.125,X0+(X1-X0)*i/nx,(Z0+Z1)/2,rib*.55,.032,Z1-Z0)}
     for(let i=0;i<=nz;i++)if(i>0&&i<nz||n&&!along&&!i)if(!bare){strip(beam,H-.092,(X0+X1)/2,Z0+(Z1-Z0)*i/nz,X1-X0,.071,rib);strip(beam,H-.122,(X0+X1)/2,Z0+(Z1-Z0)*i/nz,X1-X0,.030,rib*.55)}
     for(const [x,z] of lamps){r.lantern(x,z,rich);if(rich&&Math.min(X1-X0,Z1-Z0)>1.7){rosette(M.maroonS,x,H-.128,z,.62);rosette(M.rib,x,H-.136,z,.40)}}
     // In the garden building a small lotus is carved in every panel of the large ceilings.
     if(b==='e'&&rich&&!open&&A>14)for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=X0+(X1-X0)*(i+.5)/nx,z=Z0+(Z1-Z0)*(j+.5)/nz;if(parts.some(p=>x>p[0]+.2&&x<p[2]-.2&&z>p[1]+.2&&z<p[3]-.2)&&!lamps.some(l=>Math.hypot(l[0]-x,l[1]-z)<.7)){rosette(M.rib,x,H-.034,z,.44);rosette(M.lime,x,H-.044,z,.27)}}
     // ---- Floor: an inlaid border along the walls, round every corner, and a round lotus in the middle of a lobby.
     if(bare)return
     const e=Math.min(x1-x0,z1-z0)>1.7?.26:.15,w=rich?.16:.045,mm=rich?M.inlayF:M.maroonS
     const shut=solidAt
     for(const [side,c,lo,hi] of runs.get(q)){
      const ax=side%2,s=side<2?1:-1,from=ax?Z0:X0,to=ax?Z1:X1,end=(u,d)=>{if(n&&d<0&&u<from||n<N-1&&d>0&&u>to)return d<0?from:to;return shut(ax,c+s*.12,u+d*.05)?u-d*e:shut(ax,c-s*.05,u+d*.05)?u:u+d*(e+w)}
      const u0=end(lo,-1),u1=end(hi,1);if(u1-u0<.05||hi<from||lo>to)continue
      const t=c+s*(e+w/2);for(const [a,b,p,d] of less(ax?[t-w/2,u0,t+w/2,u1]:[u0,t-w/2,u1,t+w/2],inner))box(mm,(a+p)/2,ax?.0022:.0026,(b+d)/2,p-a,.004,d-b)}
     const wide=Math.min(X1-X0,Z1-Z0);if(open&&wide>4.4&&!inner.length&&!roomList.some(o=>o.seal&&o.b===b&&o.f===f&&holds(q,(o.rect[0]+o.rect[2])/2,(o.rect[1]+o.rect[3])/2))){const s=Math.min(2.6,wide*.36);r.disc(r.art('floor_medallion',.24),(X0+(b==='w'&&f&&X0<44&&X1>44.3?44.1:X1))/2,.0068,(Z0+Z1)/2,s)}
    })}
  }
 }
}
