// Compile the two front-facing relief renders into one repeating colour, normal and height set.
// node walkthrough/tools/pilgrimage.mjs procession.png hills.png
import sharp from '../../website/node_modules/sharp/lib/index.js'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
const out=fileURLToPath(new URL('../assets/finishes/pilgrimage',import.meta.url))
const W=4096,H=724,A=2172,fade=64,raw={width:W,height:H,channels:3}
const read=(name,w)=>sharp(name).resize(w,H,{fit:'fill'}).removeAlpha().raw().toBuffer()
const art=await read(process.argv[2],A),rock=await read(process.argv[3],W-A+2*fade)
const pixels=Buffer.alloc(W*H*3)
for(let x=0;x<W;x++){
 const t=Math.max(0,Math.min(1,x/fade,(A-1-x)/fade)),a=t*t*(3-2*t)
 const r=(x+W-A+fade)%W
 for(let y=0;y<H;y++)for(let c=0;c<3;c++){
  const stone=rock[3*(y*(W-A+2*fade)+r)+c]
  pixels[3*(y*W+x)+c]=Math.round(a*(art[3*(y*A+x)+c]??0)+(1-a)*stone)
 }
}
const colour=sharp(pixels,{raw}).modulate({saturation:.73})
await colour.clone().jpeg({quality:94,chromaSubsampling:'4:4:4'}).toFile(out+'.jpg')
const height=colour.clone().greyscale()
fs.writeFileSync(out+'.bin',await height.clone().resize(512,96,{fit:'fill'}).blur(1).raw().toBuffer())
const l=await height.blur(1.5).raw().toBuffer(),normal=Buffer.alloc(pixels.length)
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const i=y*W+x,dx=(l[y*W+(x+W-1)%W]-l[y*W+(x+1)%W])/85,dy=(l[Math.min(H-1,y+1)*W+x]-l[Math.max(0,y-1)*W+x])/85
 const k=127/Math.hypot(dx,dy,1)
 normal[3*i]=128+k*dx;normal[3*i+1]=128+k*dy;normal[3*i+2]=128+k
}
await sharp(normal,{raw}).jpeg({quality:90,chromaSubsampling:'4:4:4'}).toFile(out+'_n.jpg')
