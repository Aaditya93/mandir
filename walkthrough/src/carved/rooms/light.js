// The finish and the light of the furniture. Every piece is lit as the walls round it are: soft light from the ceiling and the floor, the daylight of its room's
// windows and the light of its lamps, each from where it really stands (day.js puts both on every piece). Polish and metal mirror the room: its walls, ceiling and
// floor, the nearest window, the nearest lamp and the table the piece stands on. There is one shader text with six finishes (PIECE), so few programs are made.
const PIECES={'':0,wood:1,weave:2,pile:3,metal:4,leaf:5,marble:6,pink:7}
{
 // The photographed sets of surface.js under the drawn detail: the fibre of the wood, the threads of cloth and the wool of rugs.
 const sets={1:['teak_veneer','gr',{at:'q',dx:'qx',dy:'qy',hue:.35,wide:0,grain:.8}],2:['linen','gr',{at:'q',dx:'qx',dy:'qy',hue:0,wide:0}],3:['rug_pile','gr',{at:'q',dx:'qx',dy:'qy',hue:0,wide:.5,grain:.8}],6:['white_marble','gr',{at:'q',dx:'qx',dy:'qy',hue:1,wide:0,grain:1.15}],7:['dressed_stone','gr',{at:'q',dx:'qx',dy:'qy',hue:.9,wide:0,grain:.9}]}
 const faint=typeof LOW!=='undefined'&&LOW
 const head=`
 flat varying vec4 win,bulb,hall,rest,bulk;varying vec3 roomAt,ownAt;varying vec4 lit,ownUp;uniform vec2 feel;uniform vec4 tileBy;uniform sampler2D carving;vec2 cut2=vec2(0.),cutAt=vec2(0.);
 #if PIECE==4
 #define SOFTEN .35
 #else
 #define SOFTEN 0.
 #endif
 float bump=0.;vec2 slope=vec2(0.);vec3 sideU=vec3(1.,0.,0.),sideV=vec3(0.,1.,0.);
 float dice(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float wave(vec2 p){vec2 i=floor(p),f=p-i;f*=f*(3.-2.*f);return mix(mix(dice(i),dice(i+vec2(1.,0.)),f.x),mix(dice(i+vec2(0.,1.)),dice(i+1.),f.x),f.y);}
 // Detail of period d metres fades before it becomes smaller than two pixels.
 float seen(vec3 p,float d){return clamp(1.6-3.2*max(length(dFdx(p)),length(dFdy(p)))/d,0.,1.);}
 vec2 flatten(vec3 p,vec3 n){vec3 a=abs(n);return a.y>=a.x&&a.y>=a.z?p.xz:a.x>a.z?p.zy:p.xy;}
 // Turns the normal down the slope of a height, given how much the height changes to the next pixel across and up.
 vec3 lean(vec3 n,vec3 at,float a,float b){vec3 x=dFdx(at),y=dFdy(at),u=cross(y,n),v=cross(n,x);float d=dot(x,u);return normalize(abs(d)*n-sign(d)*(a*u+b*v));}
 // The room as it is seen from p in the direction r. soft: width of the cone of a rough surface, 0 for a mirror.
 vec3 roomSeen(vec3 p,vec3 r,float rough){
  float soft=rough*rough*1.1;
  // Brushed metal spreads what it mirrors up and down, not sideways.
  float tall=soft;
  #if PIECE==4
  if(soft>.03)tall+=.22;
  #endif
  r+=vec3(1e-4);float roofY=rest.x,ground=rest.z;bool open=roofY>50.;if(open)roofY=ground+3.6;
  vec2 s=(mix(hall.xy,hall.zw,step(0.,r.xz))-p.xz)/r.xz;float t=clamp(min(s.x,s.y),.02,60.),y=p.y+r.y*t,e=.015+.6*tall*min(t,3.);vec3 h=p+r*t;
  vec3 c=vec3(.33,.30,.255)*mix(.72,1.06,smoothstep(ground,ground+2.4,y));
  c=mix(c,open?vec3(.62,.76,.98):vec3(.38,.36,.33),smoothstep(roofY-e,roofY+e,y));
  vec3 g=p+r*(p.y-ground)/max(-r.y,1e-3);float under=smoothstep(ground+e,ground-e,y),dark=.6*smoothstep(.45,.6+soft,wave(g.xz*1.1));c=mix(c,vec3(.25,.21,.16),under);
  // probes.js has a real picture of the room without its furniture. The plain one stands in while there is none.
  #if PIECE==4
  vec3 lift=vec3(0.,tall>soft?.24:0.,0.);vec4 real=.5*(roomProbe(p,normalize(r+lift),rough)+roomProbe(p,normalize(r-lift),rough));
  #else
  // Glazed tiles and enamel are never as flat as glass, and the small picture would show its dots.
  vec4 real=roomProbe(p,r,max(rough,.2));
  #endif
  c=mix(c,real.rgb/max(real.a,1e-3),min(real.a,1.));
  // Other furniture stands along the walls and on the floor: dark shapes up to the waist.
  float clutter=smoothstep(.38,.38+.12+soft,wave(vec2((h.x+h.z)*1.15,ground)));
  c=mix(c,vec3(.12,.10,.085),(PIECE==4?.35:.7)*clutter*(1.-smoothstep(ground+.85-e-SOFTEN,ground+.95+e+SOFTEN,y))*(1.-under));
  #if PIECE==4
  if(soft>.03)c*=mix(.86,1.10,smoothstep(.20,.60+soft,wave(r.xz*1.7+hall.xy*.7)));
  #endif
  c=mix(c,vec3(.09,.075,.06),dark*under*(PIECE==4?.4:1.));
  // The table or shelf under the piece, in its own colour.
  #if PIECE==4
  // On metal it runs into the floor and the wall without a line, and keeps some of the light of the room.
  if(rest.w>ground+.12){float q=max(p.y-rest.w,0.)/max(-r.y,.02);vec3 k=mod(floor(rest.y/vec3(1.,256.,65536.)),256.)/255.;k=mix(vec3(dot(k,vec3(.3,.6,.1))),k,.7);
   c=mix(c,(k*(.62+.45*lit.w)+.10)*mix(.6,1.,smoothstep(0.,.05,q)),.72*smoothstep(.12,-.75,r.y)*(1.-.75*smoothstep(.05,.9,q)));}
  #else
  if(rest.w>ground+.12&&r.y<0.){float q=max(p.y-rest.w,0.)/max(-r.y,1e-3);vec3 k=mod(floor(rest.y/vec3(1.,256.,65536.)),256.)/255.;c=mix(c,(k*(.42+.35*lit.w)+.045)*mix(.55,1.,smoothstep(0.,.06,q)),1.-smoothstep(.10,.42+soft,q));}
  #endif
  if(win.w!=0.&&real.a<1.){bool side=win.w>0.;float a=side?win.x-p.x:win.z-p.z,b=side?r.x:r.z,q=a/b;if(q>0.&&q<60.){
   vec3 k=p+r*q-win.xyz;float w=abs(win.w),v=w>.5?.75:.375,o=side?k.z:k.x,f=.012+soft*q,g=.012+tall*q;
   float m=smoothstep(f,-f,abs(o)-w)*smoothstep(g,-g,abs(k.y)-v)*min(1.,w/f)*min(1.,v/g);m*=1.-.7*(1.-smoothstep(.02,.03+f,abs(o)))*step(f,.2);
   c=mix(c,mix(vec3(.75,.90,.62),vec3(2.5,2.75,3.),smoothstep(-.3-g,.1+g,k.y/v)),m*(1.-real.a));}}
  if(bulb.w!=0.){vec3 d=bulb.xyz-p,x=bulb.w>0.?vec3(1.,0.,0.):vec3(0.,0.,1.);
   // The point of the tube nearest to the ray.
   float dx=dot(d,x),rx=dot(r,x),q=max((dot(d,r)-dx*rx)/max(1.-rx*rx,.02),.05),o=clamp(rx*q-dx,-.55,.55);vec3 k=p+r*q-(bulb.xyz+x*o);
   float w=.02+soft*q*.8,g=.02+tall*q*.8,z=dot(k.xz,k.xz)/(w*w)+k.y*k.y/(g*g);c+=vec3(1.,.96,.88)*9.*.02/g*exp(-z*1.4);}
  #if PIECE==4
  // A looking glass shows the room a little darker and cooler than it is, and darker toward the floor. That tells it from the wall.
  // The picture of the room has no furniture in it, so tall and low pieces stand along the wall behind the visitor as soft shapes.
  if(rough<.09){float run=h.x+h.z,tall=smoothstep(.56,.585,wave(vec2(run*.95,ground+3.7)))*(1.-smoothstep(ground+2.0,ground+2.04,y)),low=smoothstep(.40,.425,wave(vec2(run*1.3,ground+9.1)))*(1.-smoothstep(ground+.88,ground+.91,y));
   c=mix(c,vec3(.17,.135,.11),(1.-under)*max(.62*tall,.5*low));c*=vec3(.80,.89,.90)*mix(.62,.95,smoothstep(-.5,.5,r.y));}
  #endif
  return c;}
 `
 const finishOf=m=>{if(m.userData.done)return;m.userData.done=true
  const {rough,metal,grain,bump=0,plank=0,art,tile,carve,shift,shell}=m.userData.room,piece=PIECES[metal>.6?'metal':grain]??0;if(art)m.map=photo(art);m.roughness=rough;m.metalness=metal;m.envMapIntensity=.55
  m.defines={...m.defines,STANDARD:'',PIECE:piece,...(tile&&tile[0]?{TILED:''}:{}),...(carve?{CARVED:''}:{}),...(shell?{SHELL:''}:{}),...(faint?{FAINT:''}:{})}
  m.customProgramCacheKey=()=>'room'+piece+!!m.map+!!(tile&&tile[0])+!!carve+!!shell
  m.onBeforeCompile=s=>{
   const set=sets[piece],own=set?surfaceGLSL+surfaceUniforms(s,set[0],set[1]):''
   probeUniforms(s);s.uniforms.feel={value:new T.Vector2(bump,plank)};if(tile)s.uniforms.tileBy={value:new T.Vector4(tile[0]||1,tile[1]||1,...shift)};if(carve)s.uniforms.carving={value:photo(carve,1,1,true)}
   s.vertexShader='attribute vec4 daylight,pane,tube,walls;attribute vec3 seat;attribute float squared;flat varying vec4 win,bulb,hall,rest,bulk;varying vec3 roomAt,ownAt;varying vec4 lit,ownUp;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   {mat4 q=modelMatrix;
   #ifdef USE_INSTANCING
   q=modelMatrix*instanceMatrix;
   #endif
   vec3 k=vec3(length(q[0].xyz),length(q[1].xyz),length(q[2].xyz));
   lit=daylight;win=pane;bulb=tube;hall=walls;rest=vec4(seat.x,seat.y,modelMatrix[3].y,seat.z);
   roomAt=(q*vec4(transformed,1.)).xyz;ownAt=(transformed-vec3(0.,.5*step(.1,squared),0.))*k;ownUp=vec4(normalize(objectNormal/k),squared);
   bulk=vec4(k*.5,fract(sin(dot(floor(q[3].xyz*41.),vec3(12.98,78.23,37.71)))*43758.5));
   // Grain runs along the longest side.
   if(k.y>k.x&&k.y>k.z){ownAt=ownAt.yxz;ownUp.xyz=ownUp.yxz;bulk.xyz=bulk.yxz;}else if(k.z>k.x){ownAt=ownAt.zyx;ownUp.xyz=ownUp.zyx;bulk.xyz=bulk.zyx;}
   }`)
   s.fragmentShader=probeGLSL+own+head+s.fragmentShader.replace('#include <map_fragment>',`
   #ifdef TILED
   vec2 tq=flatten(ownAt,ownUp.xyz)/tileBy.xy+.5+tileBy.zw,tx=flatten(dFdx(ownAt),ownUp.xyz)/tileBy.xy,ty=flatten(dFdy(ownAt),ownUp.xyz)/tileBy.xy;
   #ifdef CARVED
   // A carving: two numbers for the slope and one for how deep the hollow is.
   {vec3 c=textureGrad(carving,tq,tx,ty).xyz;float fine=smoothstep(.004,.03,max(length(tx),length(ty)));cut2=(c.xy*2.-1.)*1.25*(1.-.45*fine);cutAt=tq*tileBy.xy;float k=1.-c.z;diffuseColor.rgb*=pow(vec3(1.-.74*k),vec3(.80,1.08,1.25))*1.12;}
   #else
   vec4 sampledDiffuseColor=textureGrad(map,tq,tx,ty);diffuseColor*=vec4(sampledDiffuseColor.rgb,1.);
   #endif
   #else
   #include <map_fragment>
   #endif
   float luck=bulk.w,wear=0.;
   #if PIECE==1
   // A box or a cabinet is made of boards: its broad ends have the grain across them, and never show cut wood.
   {vec3 own=ownAt,up=ownUp.xyz,body=bulk.xyz;if(abs(up.x)>.7&&min(body.y,body.z)>.1){own=own.zyx;up=up.zyx;body=body.zyx;}
    vec3 p=own;vec2 cut=vec2(0.);float joint=0.,px=max(length(dFdx(p)),length(dFdy(p)));
    // Wide boards are glued up from planks a hand wide; a floor has planks of its own width.
    if(ownUp.w>.5||feel.y>0.){float each=feel.y>0.?feel.y:.13;for(int i=0;i<2;i++){float w=i==0?body.y:body.z,o=i==0?p.y:p.z;if(w>.10&&abs(i==0?up.y:up.z)<.7){float n=max(floor(w*2./each+.5),1.),u=(o/w*.5+.5)*n,j=floor(u),e=min(fract(u),1.-fract(u))*w*2./n;if(j>.5&&fract(u)<.5||j<n-1.5&&fract(u)>.5)joint=max(joint,(1.-smoothstep(.0004,.0012+px,e))*min(1.,.0011/px));cut[i]=j+1.;o=(fract(u)-.5)*w*2./n;if(i==0)p.y=o;else p.z=o;}}}
    vec4 r=vec4(dice(cut+luck*71.),dice(cut+luck*37.+9.),dice(cut+luck*53.+17.),dice(cut+luck*19.+31.));
    p.x+=r.x*7.;
    // Rings round the heart of the tree, which lies a little beside the plank and at a slight slant: the long faces show arches, the ends show arcs.
    vec2 c=p.yz-(r.yz-.5)*vec2(.16,.10)-vec2(0.,.05+.05*r.w)*sign(r.x-.5)+vec2(.045,.03)*(p.x-r.x*7.)*(r.wy-.5);
    c+=.022*(vec2(wave(vec2(p.x*1.7,r.w*90.)),wave(vec2(p.x*1.9,r.z*90.+50.)))-.5);
    float u=length(c)/mix(.0055,.0095,r.y)+1.4*wave(vec2(p.x*2.6,length(c)*70.)),f=fract(u),clear=clamp(1.3-1.7*fwidth(u),0.,1.);
    float ring=mix(.42,smoothstep(0.,.72,f)*(1.-smoothstep(.86,1.,f)),clear);
    float end=smoothstep(.6,.8,abs(up.x));bool lid=abs(up.y)>abs(up.z);vec3 X=dFdx(own),Y=dFdy(own);vec2 q=(lid?p.zx:p.yx)+r.zw,qx=lid?X.zx:X.yx,qy=lid?Y.zx:Y.yx;
    Finish fin=${piece===1?surfaceRead(...sets[1]):'Finish(vec3(1.),vec2(0.),0.,1.,0.,0.)'};vec3 fibre=fin.tint;float pore=mix(dot(fibre,vec3(.3,.6,.1)),.72+.3*wave(p.yz*900.)*seen(ownAt,.002),end);fibre=mix(fibre,vec3(pore),end);
    float tone=1.+.20*(r.w-.5)+.12*(wave(vec2(p.x*1.1,r.x*40.+p.y*5.+p.z*5.))-.5);
    diffuseColor.rgb*=mix(vec3(1.16,1.12,1.06),vec3(.80,.72,.63),ring*.85)*fibre*tone*(1.08-.5*joint);
    wear=.6*fin.wear+.05*ring+.12*end+.3*joint;bump=(pore-1.)*.00022;}
   #elif PIECE==2||PIECE==3
   {vec3 face=cross(dFdx(roomAt),dFdy(roomAt));vec2 q=flatten(roomAt,face),qx=flatten(dFdx(roomAt),face),qy=flatten(dFdy(roomAt),face);{vec2 no;faceOf(roomAt,face,no,sideU,sideV);}
    Finish fin=${piece===2||piece===3?surfaceRead(...sets[piece]):'Finish(vec3(1.),vec2(0.),0.,1.,0.,0.)'};diffuseColor.rgb*=fin.tint*mix(1.,fin.hollow,.4);slope=fin.slope;wear=fin.wear;
    #if PIECE==2
    // Threads are thicker and thinner along their length.
    float b=seen(roomAt,.012),slub=wave(q*vec2(420.,26.))+wave(q*vec2(26.,420.)+7.)-1.,old=wave(q*3.1+luck*50.)-.5;
    diffuseColor.rgb*=1.+.14*b*slub+.08*old+.07*(luck-.5);
    #ifndef FAINT
    {float fold=wave(q*3.3+luck*11.),small=wave(q*8.+luck*30.);bump=.013*fold+.0062*(small+.3*wave(q*21.+luck*70.));diffuseColor.rgb*=.90+.10*fold+.09*small;}
    #endif
    #else
    // Pile, combed one way or the other, woven in rows.
    float b=seen(roomAt,.02),comb=wave(q*vec2(5.,2.2))-.5;
    diffuseColor.rgb*=1.+b*.14*(wave(q*115.)-.5)+.13*comb+.10*b*(wave(vec2(q.x*7.,q.y*160.))-.5);bump=b*.0014*wave(q*115.);
    #endif
   }
   #elif PIECE==6||PIECE==7
   {vec3 face=cross(dFdx(roomAt),dFdy(roomAt)),at=roomAt+floor(luck*7.)*.31;vec2 q=flatten(at,face),qx=flatten(dFdx(roomAt),face),qy=flatten(dFdy(roomAt),face);{vec2 no;faceOf(roomAt,face,no,sideU,sideV);}
    Finish fin=${piece>5?surfaceRead(...sets[piece]):'Finish(vec3(1.),vec2(0.),0.,1.,0.,0.)'};diffuseColor.rgb*=fin.tint*(1.+.05*(luck-.5));slope=fin.slope*.8;wear=fin.wear*.7;}
   #elif PIECE==4
   // Spun and brushed: fine rings round the piece, and a slow change of polish.
   {float a=seen(ownAt,.004);vec3 p=ownAt+luck*3.;float line=wave(vec2(p.y*900.,p.x*3.))+wave(vec2(p.x*900.,p.y*3.))-1.;float dull=smoothstep(.06,.2,roughness);wear=dull*(.06*(wave(p.xy*23.+p.z*17.)-.5)+a*.05*line);bump=dull*a*line*.000022;
    // Legs and frames a few centimetres wide would show a whole room squeezed into a few pixels, with ragged edges.
    float thin=dull*(1.-smoothstep(.022,.045,max(bulk.y,bulk.z)));wear+=.20*thin;bump*=1.-thin;diffuseColor.rgb*=1.+.04*line*a;}
   #elif PIECE==5
   // The round tufts of trees and bushes are cut into single leaves, three layers deep, with gaps to look through. Far away the gaps close.
   if(bulk.x<2.4*bulk.y&&bulk.x<2.4*bulk.z&&bulk.x>.02){vec3 X=dFdx(ownAt),Y=dFdy(ownAt);float each=clamp(bulk.x*.55,.02,.085),a=seen(ownAt,each*1.3),front=abs(dot(normalize(vNormal),normalize(vViewPosition)));vec2 q=flatten(ownAt,ownUp.xyz)/each;float hit=0.,tone=0.,rib=0.;
    for(int i=0;i<3;i++){vec2 c=q+float(i)*vec2(.37,.61)+luck*vec2(31.,17.),j=floor(c),f=fract(c)-.5;float z=dice(j+float(i)*13.7),g=z*6.2832,k=cos(g),m=sin(g);f=vec2(k*f.x-m*f.y,m*f.x+k*f.y);float broad=.27*(1.-f.x*f.x*4.4);
     // Fewer leaves toward the outline, so the outline is ragged.
     if(abs(f.y)<broad&&fract(z*17.3)<front*2.2+.12){hit=1.;tone=fract(z*7.31)+.18*float(i);rib=1.-smoothstep(.0,.07,abs(f.y));bump=each*(.10*f.x*(z-.5)*4.-.22*abs(f.y)+.05*float(i));}}
    if(hit<.5&&a>.2&&front<.42)discard;
    tone=mix(.6,tone,a);diffuseColor.rgb*=mix(vec3(.50,.62,.45),vec3(1.30,1.22,.85),clamp(tone,0.,1.))*(1.+.35*rib*a)*mix(.35,1.,max(hit,1.-a));wear=.12*(tone-.5);bump*=a;}
   else{float along=ownAt.x/max(bulk.x,1e-3),x=abs(ownAt.y)/max(bulk.y,1e-3),a=seen(ownAt,.012),rib=smoothstep(.09,.0,x),v=abs(fract((along*1.6-x*.55)*7.+luck)-.5)*2.,vein=(1.-smoothstep(.05,.28,v))*a*smoothstep(1.,.7,x);
    diffuseColor.rgb*=mix(vec3(.80,.90,.75),vec3(1.35,1.2,.95),luck*.6+.25*wave(ownAt.xy*30.))*(1.+.5*rib+.28*vein);wear=.12*vein;bump=-.0006*rib-.0005*vein*a+.0008*v*a*.5;}
   #else
   {vec3 p=ownAt+luck*5.;vec2 q=ownUp.w>.5?flatten(p,ownUp.xyz):vec2(p.x+.73*p.z,p.y+.61*p.z);float slow=wave(q*4.)-.5;diffuseColor.rgb*=1.+.05*slow+.05*(luck-.5);wear=roughness<.25?.02*slow:.10*(wave(q*17.)-.5)+.06*slow;
    #ifdef USE_MAP
    float tone=dot(sampledDiffuseColor.rgb,vec3(.3,.6,.1));bump=feel.x*tone;wear+=.25*step(.001,feel.x)*(.5-tone);
    #else
    bump=.00006*wave(q*260.)*seen(p,.008);
    // A moulded seat: fine leather grain, a surface that is worn smoother in the middle, and a dark seam where it meets the next part.
    if(feel.y>0.&&ownUp.w>.5){vec3 g=bulk.xyz-abs(ownAt);vec2 f=flatten(g,ownUp.xyz),e=flatten(bulk.xyz,ownUp.xyz);float near=min(f.x,f.y),wide=min(e.x,e.y);
     if(wide>.1){diffuseColor.rgb*=mix(.55,1.,smoothstep(-.002,.022,near));wear+=.14*(1.-smoothstep(0.,.05,near))+.10*(wave(q*9.)-.5);bump+=.00016*wave(q*420.)*seen(p,.006)+.0045*(1.-pow(1.-min(f.x/e.x,1.),4.))*(1.-pow(1.-min(f.y/e.y,1.),4.));}}
    #endif
   }
   #endif
   #if PIECE<2
   // Years of use: feet and lower edges are a little darker from the mop, and hands have made the tops uneven.
   #ifndef USE_MAP
   {float h=roomAt.y-rest.z,use=wave(ownAt.xz*6.+ownAt.y*5.+luck*20.);diffuseColor.rgb*=1.-.20*(1.-smoothstep(.0,.16,h))*(.5+use)-.07*use;wear+=.10*(use-.5)*step(.12,roughness);}
   #endif
   #endif
   diffuseColor.rgb=max(diffuseColor.rgb,0.);`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor+wear,.04,1.);`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {vec3 at=-vViewPosition;float edge=0.;
   // Slightly rounded edges catch the light.
   if(ownUp.w>.9){vec3 gap=bulk.xyz-abs(ownAt),a=dFdx(ownAt),b=dFdy(ownAt);float r=min(.0045,.3*min(bulk.x,min(bulk.y,bulk.z))),px=max(length(a),length(b));
    vec3 t=clamp(1.-gap/max(r,px*1.1),0.,1.);t*=step(abs(ownUp.xyz),vec3(.5));t*=t*clamp(r/(px+1e-5)*1.2-.2,0.,1.);
    #if PIECE==4
    if(max(bulk.y,bulk.z)<.03)t*=.25;
    #endif
    vec3 g=sign(ownAt)*t;edge=max(t.x,max(t.y,t.z));
    normal=lean(normal,at,-.9*dot(g,a),-.9*dot(g,b));
    #if PIECE==4
    // The cut edge of a looking glass: a band 14 mm wide that bends what it mirrors, with a bright line on its inner side.
    if(roughness<.09){vec2 f=flatten(gap,ownUp.xyz);float n=min(f.x,f.y),band=1.-smoothstep(.013,.013+px,n);
     normal=normalize(normal+band*.16*(f.x<f.y?normalize(dFdx(at)):normalize(dFdy(at))));diffuseColor.rgb*=1.+.35*band-.6*(1.-smoothstep(.0,.0022+px,n))*min(1.,.003/px);}
    #elif PIECE!=2&&PIECE!=3&&!defined(TILED)
    // Corners are rubbed: wood shows paler there, paint a little duller, and not evenly along the edge.
    diffuseColor.rgb*=1.+edge*(PIECE==1?.55:.16)*(.35+wave(ownAt.xy*31.+ownAt.z*23.+luck*40.));
    #endif
    }
   #ifdef CARVED
   // The two directions of the carving on the face, from how the picture lies on the screen.
   {vec3 a=dFdx(at),b=dFdy(at);vec2 p=dFdx(cutAt),q=dFdy(cutAt);vec3 u=cross(b,normal),v=cross(normal,a),X=u*p.x+v*q.x,Y=u*p.y+v*q.y;float k=inversesqrt(max(dot(X,X),dot(Y,Y))+1e-20);normal=normalize(normal*sqrt(max(.06,1.-min(dot(cut2,cut2),.94)))+(X*cut2.x+Y*cut2.y)*k);}
   #endif
   #if PIECE==2||PIECE==3||PIECE==6||PIECE==7
   normal=tilt(normal,(viewMatrix*vec4(sideU,0.)).xyz,(viewMatrix*vec4(sideV,0.)).xyz,slope);
   #endif
   // Where the drawing jumps to another side of a round piece there is no slope.
   {float a=dFdx(bump),b=dFdy(bump);if(bump!=0.&&max(abs(a),abs(b))<.0035)normal=lean(normal,at,a,b);}}`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   {vec3 n=inverseTransformDirection(normal,viewMatrix),eye=normalize(cameraPosition-roomAt),p=roomAt;float nv=clamp(dot(n,eye),0.,1.),ground=rest.z,h=p.y-ground;
   // The room's own light: ceiling above, floor below, less of it near the ground.
   float low=mix(.62,1.,smoothstep(0.,.7,h+max(n.y,0.)*.4));
   vec3 l=mix(vec3(.155,.137,.116),vec3(.41,.392,.36),.5+.5*n.y)*low;
   #ifdef SHELL
   // Walls and ceilings are lit by each other. The light hidden in the cornice washes the ceiling's edge and the top of the wall.
   {float roof=rest.x>50.?ground+3.45:rest.x;vec2 e=min(p.xz-hall.xy,hall.zw-p.xz);float cove=n.y<-.5?1.15*exp(-max(min(e.x,e.y),0.)*2.1):.55*exp(-max(roof-p.y,0.)*2.2)*(1.-abs(n.y));
    l=mix(vec3(.455,.412,.366),vec3(.44,.405,.36),.5+.5*n.y)*mix(.80,1.,smoothstep(0.,1.6,h))*(.90+.10*smoothstep(0.,1.1,max(min(e.x,e.y),max(min(abs(n.x)>.5?e.y:9.,abs(n.z)>.5?e.x:9.),0.)*step(abs(n.y),.5))))+vec3(.62,.38,.16)*cove;}
   #endif
   float w=0.,o=0.,b=0.;vec3 d;
   if(win.w!=0.){d=win.xyz+vec3(0.,.25,0.)-p;float q=dot(d,d),r=sqrt(q)+1e-4,a=abs(win.w)*(abs(win.w)>.5?3.:1.5);w=1.5*a*max(.04,abs(win.w>0.?d.x:d.z)/r)/(q+.8*a+.5);o=w*max(0.,.30+.70*dot(n,d)/r);}
   if(bulb.w!=0.){d=bulb.xyz-p;float q=dot(d,d),r=sqrt(q)+1e-4,e=abs(bulb.w)/(q+.6);b=e*max(0.,.30+.70*dot(n,d)/r);w+=e;o+=b;}
   w+=lit.w;o+=max(0.,.38*lit.w+.62*dot(n,lit.xyz));b/=max(o,1e-4);o*=min(w,1.6)/max(w,1e-4);
   // Lamplight is golden, daylight is not.
   l+=mix(vec3(.98,1.,1.),vec3(1.22,.93,.60),clamp(b,0.,1.))*.52*o*mix(.85,1.,low)
   #ifdef SHELL
   *.62
   #endif
   ;
   // Where a piece meets what it stands on, the light is closed off.
   float on=p.y-rest.w,shut=mix(rest.w>ground+.12?.76:.88,1.,max(smoothstep(-.01,.045,on),smoothstep(.2,.8,n.y)));l*=shut;
   #if PIECE==2||PIECE==3
   l*=1.+.45*pow(1.-nv,3.);
   #elif PIECE==5
   if(win.w!=0.)l+=vec3(.55,.75,.18)*.35*w*max(0.,-dot(n,normalize(win.xyz-p)));
   #endif
   // Rooms are shown at the same exposure as the open air. Dark and coloured pieces keep the depth of the first design; white paper and paint stay level with the walls.
   reflectedLight.indirectDiffuse=l*material.diffuseContribution*
   // A drawing keeps the contrast between its paper and its lines.
   #if defined(USE_MAP)&&PIECE==0
   1.28;
   #else
   (2.-.75*smoothstep(.25,.75,min(material.diffuseContribution.r,min(material.diffuseContribution.g,material.diffuseContribution.b))));
   #endif
   float rough=material.roughness;vec3 F=material.specularColorBlended+(max(vec3(1.-rough),material.specularColorBlended)-material.specularColorBlended)*pow(1.-nv,5.);
   #if PIECE==2||PIECE==3
   reflectedLight.indirectSpecular=l*.03;
   #else
   vec3 r=reflect(-eye,n);r=normalize(mix(r,n,rough*rough*.6));
   reflectedLight.indirectSpecular=roomSeen(p,r,rough)*F*mix(.55,1.,shut)*mix(1.,.8+.2*low,smoothstep(.2,.4,rough))*(PIECE==4?mix(1.1,1.4,smoothstep(.06,.12,rough)):mix(1.,.62,smoothstep(.12,.34,rough)));
   #endif
   }`)
  }
 }
 // Rooms that are made later bring pictures of their own.
 roomMaterials.forEach(finishOf);roomMaterials.push=(...all)=>{all.forEach(finishOf);return Array.prototype.push.apply(roomMaterials,all)}

 // The soft light of a tube on the wall behind it. The glow of post.js comes on top. The square shape of the picture never shows, because the light is worked out per pixel and ends before the edge.
 haloMaterial.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`{vec2 q=vMapUv*2.-1.,p=q*vec2(1.35,.875),d=vec2(max(abs(p.x)-.5,0.),p.y);vec2 rim=1.-q*q;diffuseColor.rgb*=.0095/(dot(d,d)+.06)*rim.x*rim.x*rim.y*rim.y;}`)}
 haloMaterial.color.setRGB(.78,.47,.19)
 // The dining hall's tables and chairs stand in the model twice. The bake sees the plain boxes of building.js, which keep light from the floor. Visitors see the pieces
 // of dining.js in their place, so the boxes are taken out here, after the light atlas is laid out.
 if(roomsToLight.length){const m=new T.Matrix4(),e=m.elements,none=new T.Matrix4().makeScale(0,0,0),of=(x,z)=>Math.floor(x)*4096+Math.floor(z),near=new Map()
  // The boxes to look for, by the square metres they can lie in.
  for(const q of standIns)for(const k of new Set([-.02,.02].flatMap(a=>[-.02,.02].map(b=>of(q[0]+a,q[2]+b)))))near.has(k)?near.get(k).push(q):near.set(k,[q])
  for(const {o,box} of lightmapped)if(box&&o.isInstancedMesh)for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);const list=near.get(of(e[12],e[14]));if(!list)continue;const x=e[12],y=e[13],z=e[14];if(list.some(q=>Math.abs(x-q[0])<.02&&Math.abs(y-q[1])<.02&&Math.abs(z-q[2])<.02)){o.setMatrixAt(i,none.setPosition(x,y,z));o.instanceMatrix.needsUpdate=true}}}
}
