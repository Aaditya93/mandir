{
   // Courtyard floor: 90 cm marble in two soft tones, rose diamonds on the corners, a lotus in every third tile.
   vec2 q=(wPos.xz+vec2(.45,.45))/.9,id=floor(q),c=fract(q)-.5,n=.5-abs(c);
   float px=max(length(fwidth(wPos.xz))*.7,.0005),near=clamp(.045/px-.25,0.,1.),h=fract(sin(dot(id,vec2(41.3,289.1)))*4375.5);
   vec3 pale=diffuseColor.rgb,rose=pale*vec3(.60,.27,.19),line=pale*vec3(.20,.15,.13);
   // In both mandirs all slabs are white, after the pictures of their interiors.
   bool holy=abs(wPos.y-DECK_FLOOR)<.2&&wPos.x<23.6&&wPos.x>7.5&&abs(wPos.z)<4.||abs(wPos.y-HULL_FLOOR)<.2&&abs(wPos.z)<6.6;
   vec3 col=pale*(holy?1.12:1.)*mix(vec3(1.),holy?vec3(.95,.94,.925):vec3(.86,.77,.66),mix(.5,mod(id.x+id.y,2.),near))*mix(1.,.93+.12*h,near);
   if(mod(id.x,3.)<.5&&mod(id.y,3.)<.5){
    float r=length(c)*.9,a=atan(c.y,c.x),w=abs(cos(a*4.)),R=.10+.20*sqrt(w),v=.05+.09*sqrt(abs(sin(a*4.)));
    vec3 f=mix(col,line,1.-smoothstep(.007,.007+px,abs(r-.345)));
    f=mix(f,line,1.-smoothstep(R,R+px,r));f=mix(f,rose,1.-smoothstep(R-.012-px,R-.012,r));
    f=mix(f,pale,1.-smoothstep(v-px,v,r));f=mix(f,rose,1.-smoothstep(.035-px,.035,r));
    col=mix(mix(col,rose,.22),f,near);
   }
   float joint=(1.-smoothstep(.003,.003+px,min(n.x,n.y)*.9))*clamp(.01/px,0.,1.);
   col=mix(col,line*1.6,joint*.7);
   float d=(n.x+n.y)*.6364;
   col=mix(col,line,mix(.012,1.-smoothstep(.118,.118+px,d),near));
   col=mix(col,rose,mix(.026,1.-smoothstep(.104-px,.104,d),near));
   // The client asked for slightly darker tiles. The same .78 is in festival.js for the galleries and the garden.
   diffuseColor.rgb=col*.78;
  }
