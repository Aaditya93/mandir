import fs from 'node:fs'
import {build} from 'esbuild'
import {carveTemple,carveCampus,carvePlants,carveLight,returned,DECK,GATE,DOOR,EDGE} from './carved/carve.mjs'
// --carved builds the upgraded design into its own file. Without it, the output is the original.
const carved=process.argv.includes('--carved')
// --web writes the same scene as a module for the Next.js site in ../website, with its images beside it.
const web=process.argv.includes('--web')
const tourDir=carved?'carved/panoramas':'panoramas'
const read=f=>fs.readFileSync(f,'utf8')
const main=read('main.js')
// The improved ship stands higher than the original, so heights in the shared files move with it.
const raise=(s,...k)=>{for(const [a,b] of k){if(!s.includes(a))throw Error('Source changed: '+a);s=s.replace(a,b)}return s}
let temple=read('temple.js').split('scene.fog=')[0].replaceAll('scene','shrine')
.replace('let site=false','const W=45.72,D=18.288')
.replace('0xe6ad79','0xede8dc').replace('0xffdfb0','0xfffcf2').replace('0xcf8051','0xc1b29e').replace('0x995432','0x917450')
.replace('0xfff3dc','0xfff9ee').replace('x>30?21:19','x>30?6:4')
.replace(/function free[^]*?\n}\n/,'')
.replace('const polish=surface(0xfff9ee,marble)','const polish=finish("marble_01",12,4,0xfffbf5,.32,.18)').replace('0xffb457','0xffce80').replace('0xffbb49','0xc98a38').replace('0xffe39a','0xffdc9f')
temple=temple
.replace('turned(x,y+j*h,z,',`if(r>1.5&&j<10){
  const count=Math.max(12,Math.round(R*7))
  for(let i=0;i<count;i++){
   const a=2*pi*(i+.5*(j%2))/count
   add(cube,cream,x+R*.966*Math.cos(a),y+(j+.57)*h,z-R*.966*Math.sin(a),h*.92,h*.92,2*pi*R/count*.72,a,pi/4,true)
  }
 }
 turned(x,y+j*h,z,`)
.replace("['#713821','#f2c281','#412e24','#a24a26']","['#88664b','#dfcbaa','#524a43','#ab8160']")
.replace("i%2?'#803d21':'#ffe5ac'","i%2?'#93654a':'#f8e8cf'")
if(!process.argv.includes('--trace'))temple=temple.replace('for(const {geo,m,top,items}',()=>read('relief.js')+'\nfor(const {geo,m,top,items}')
if(carved)temple=carveTemple(temple)
const assets=Object.fromEntries(fs.readdirSync('finishes').filter(f=>!f.endsWith('.gltf')).map(f=>[f,fs.readFileSync('finishes/'+f).toString('base64')]))
if(carved)for(const f of new Set([...fs.readdirSync('surat/relief'),...fs.readdirSync('carved/relief')]))assets[f]=fs.readFileSync((fs.existsSync('carved/relief/'+f)?'carved':'surat')+'/relief/'+f).toString('base64')
if(carved)for(const f of ['front.jpg','back.jpg','outline.png','depth.bin'])assets['murti-'+f]=fs.readFileSync('carved/murti/'+f).toString('base64')
if(carved)assets['murti-sides.json']=fs.readFileSync('carved/murti/sides.json','utf8')
const lightFile=process.env.LIGHT??(carved?'carved/lightmap.jpg':'lightmap.jpg')
if(fs.existsSync(lightFile))assets['lightmap.jpg']=fs.readFileSync(lightFile).toString('base64')
const daylight=read('daylight.js').replace('ASSET_PACK',()=>web?'options.files':JSON.stringify(assets)).replace('PLANT_DATA',read('finishes/plant.gltf'))
const baseSource=main.split('const ground=')[0].replace('x,49,-38','x,39,32').replace('lighting(-34)','lighting(62)').replace('0xc9b89d,1.55','0xdac7ac,1.3').replace('0xfff4de,2.7','0xfff0da,2.7').replace('0xfffaff','0xe2edff').replace('left:-56,right:56,top:49,bottom:-49','left:-68,right:68,top:58,bottom:-58')+
'function buildShrine(shrine){\n'+temple+'\nreturn {roof,solid,height,materials:{clay,cream,rose,dark,wood,polish,gold'+(carved?returned:'')+'}}}\n'+daylight+(carved?carveCampus(read('campus.js')).replace(/\bGATE\b/g,GATE).replace(/\bDOOR\.(\w+)/g,(_,k)=>DOOR[k]).replaceAll('EDGE_DATA',JSON.stringify(EDGE)):read('campus.js')).replace('/* PLANTS */',carved?carvePlants(read('planting.js')):read('planting.js'))+read('bounce.js')+read('reflections.js')+read('depth.js')+
main.slice(main.indexOf('function look()'),main.indexOf("for(let name of ['orbit','plan','walk'])$(name).onclick"))+
main.slice(main.indexOf("$('source').onclick"),main.indexOf('function free(')).replace("sun.position.x<0?78:-34","sun.position.x<0?78:-29")+
main.slice(main.indexOf("controls.addEventListener('change'")).replace(/ p.y=1.65.*\n.*textContent=.*\n/,' p.y=1.65+height(p.x,p.z);locationLabel()\n').replace('renderer.render(scene,camera)','draw()').replace("onresize();level(0);change('orbit')","onresize();change('orbit')")
const details=Object.fromEntries(fs.readdirSync(tourDir).filter(f=>f.endsWith('.detail.jpg')).map(f=>[f.split('.')[0],fs.readFileSync(tourDir+'/'+f).toString('base64')]))
const panoramas=Object.fromEntries(fs.readdirSync(tourDir).filter(f=>f.endsWith('.jpg')&&!f.endsWith('.detail.jpg')).map(f=>[f.split('.')[0],fs.readFileSync(tourDir+'/'+f).toString('base64')]))
// Keep the full-resolution export unchanged. Build the interactive scene only on first entry.
const start=baseSource.indexOf('const stone=')
const navigation=baseSource.indexOf('let mode,yaw')
const effects=baseSource.indexOf('// Approximate warmer')
const input=baseSource.indexOf('function look()')
const baking=process.argv.includes('--bake')
const live=(baseSource.slice(start,navigation)+(carved?raise(read('lightmap.js'),['return Math.min(max,Math.max(min,Math.ceil(metres/(metres>30?.16:LM_TEXEL))))','return 2*Math.ceil(Math.min(max,Math.max(min,Math.ceil(metres/(metres>30?.16:LM_TEXEL))))/2)'],['const hidden=flat&&depth>.01','const hidden=flat&&depth>.01&&!g.shown'],['c.rotatedUp=g.rotatedUp;','c.rotatedUp=g.rotatedUp;c.shown=g.shown;'],['H=texels(l,Math.min(24,pts.length*2),64)}','H=texels(l,Math.min(24,pts.length*2),64)}\n // Even sizes, so the half-size lightmap for phones never mixes two pieces.']):read('lightmap.js'))+(carved?carveLight(read('baked.js')):read('baked.js')).replaceAll('SHADOW_W',baking?'2048':web?'(LOW?3072:6144)':'6144')+(carved?raise(read('reflections.js'),['if(!gallery){mirror','if(!gallery||gallery==="top"){mirror'],['(gallery||','(gallery===true||'],['y>5.65&&x>6.8&&x<32.8','y>deck+2.25&&x>14.4&&x<31.5'],['25.72,8.31,1','22.2,8.6,1'],['19.89,4.077,0','20.3,deck+.677,0']):read('reflections.js'))+(carved?read('carved/lake.js')+read('draw.js').replace('shrine.traverse','temple.roof.traverse').replace(/\/\/ Skip work[^]*?(?=\/\/ The blurred floor)/,'')+read('carved/steady.js').replaceAll('BAKING',String(baking)):read('draw.js')))
 .replace(/for\(const \{g,m,items\} of batches.values\(\)\)\{[^]*?\n\}/,()=>(carved?raise(read('live-batches.js'),['||g===roundel)','||g===roundel||g.near)'],['limit:','limit:g.near??'],
  // Tiles are as large as useful: each one costs a draw call. Trees beyond the site share very large ones.
  ["Math.floor(e[12]/(g.isPlant?15:20))+','+Math.floor(e[14]/14)","(far=>far?'far'+Math.floor(e[12]/90)+','+Math.floor(e[14]/90):Math.floor(e[12]/(g.isPlant?26:42))+','+Math.floor(e[14]/(g.isPlant?22:34)))(Math.abs(e[14])>46||e[12]<-42||e[12]>144)"],['const {g,m,items} of','const {g,m,items,top} of'],['scene.add(mesh)','(top?temple.roof:scene).add(mesh);mesh.userData.crown=top===1']):read('live-batches.js'))+(carved?read('carved/settle.js'):''))
 .replace('new Set([foliage,...leafCards])',carved?'new Set([foliage,...leafCards,...blooms,temple.materials.statue,seated])':'new Set([foliage,...leafCards])')
 .replace('LM_SIZE=4096',carved?'LM_SIZE=5120':'LM_SIZE=4096')
 .replace('const count=r>1?10:4','const count=r>1?5:2')
 .replace('new T.SphereGeometry(1,10,7),batches','new T.SphereGeometry(1,7,5),batches')
 .replace('profileLine),66,.035,5','profileLine),36,.035,4')
 .replace('.088,.027,6,20','.088,.027,4,12')
 .replace('const loader=new T.TextureLoader(loading)','loading.onLoad=()=>{sceneReady=true;invalidate()};const loader=new T.TextureLoader(loading)')
const site=carved?',courtHeight,inPool,inBasin,terrace':''
const src=[...live.matchAll(/^import .*$/gm)].join("\n")+"\n"+read('tone.js')+baseSource.slice(0,start).replace('antialias:true','antialias:true,powerPreference:"high-performance"')+
 'let temple,deck,obstacles,beam,draw'+site+';function ensureScene(){if(draw)return;({temple,deck,obstacles,beam,draw'+site+'}=makeScene())}function makeScene(){\n'+live.replace(/^import .*$/gm,'')+
 (baking?'\nwindow.model={scene,T,lightmapped,boxCells,plantMaterials,branches,lamps,kinds,LM_SIZE}':'')+(process.argv.includes('--profile')?'\nwindow.dbg={T,controls,sun,waters:typeof lake==="undefined"?null:lake,renderer,scene,camera,draw,mirror,basic:new T.MeshLambertMaterial()}':'')+'\nreturn {temple,deck,obstacles,beam,draw'+site+'}}\n'+
 baseSource.slice(navigation,effects).replace('function change(m){','function change(m){resetMotion();leaveTour();if(!sceneReady)document.body.classList.add("loading");ensureScene();').replace(',dirty=true','').replaceAll('dirty=true','invalidate()')+
 (carved?raise(read('nav.js'),
  // No instruction bar on entering a view. Only real messages show, such as a spot that cannot be reached.
  ['function say(text){','function say(text){if(text.includes("Scroll to zoom"))text="";'],
  ['const x=M.x+i/4,z=M.z+j/4,h=','const x=M.x+i/4,z=M.z+j/4;gallery=onBridge(x,z)?"top":false;const h='],['let quality=Math.min(1,1.6/baseRatio())','let quality=1'],['invalidate()},200)','invalidate()},700)'],['quick>260','quick>1500'],['h>4?',`h>${DECK+.57}?`],['}else if(controls.enabled&&controls.update())busy=true','}else if(controls.enabled){busy=fly(dt);if(controls.update())busy=true}'])+read('carved/fly.js'):read('nav.js'))+'\nconst detailFiles='+JSON.stringify(details)+';const panoramaFiles='+JSON.stringify(panoramas)+';'+(carved?raise(read('tour.js'),['40,5.05,4.2',`40,${DECK+1.65},4.2`],['25.74,5.707,0',`23.9,${DECK+2.307},0`]).replace(" ['gallery','Upper gallery'"," ['ship','Ship and basin',46.75,1.65,12.1,Math.atan2(9.55,12.1),.13],\n ['gallery','Upper gallery'"):read('tour.js')).replaceAll('dirty=true','invalidate()')+
 "\nonresize();if(!stops.length)$('tour').style.display='none';if(stops.length"+(carved?'>5':'')+")stopAt(0);else change('orbit')"
const tracing=process.argv.includes('--trace')
if(web){
 // The page hands over ready files: image addresses, and the binary ones already fetched. LOW is the lighter version for phones.
 const code=raise(src.replace(/^import .*$/gm,''),
  ["if(Uint8Array.fromBase64)return Uint8Array.fromBase64(files[name]).buffer;",'return files[name];'],
  ["loader.load('data:image/jpeg;base64,'+files[name+'.jpg'])","loader.load(files[name+'.jpg'])"],
  ["img.src='data:image/jpeg;base64,'+files['lightmap.jpg']","img.src=files['lightmap.jpg']"],
  ["Uint8Array.from(atob(files['murti-depth.bin']),c=>c.charCodeAt(0))","new Uint8Array(files['murti-depth.bin'])"],
  ["loader.load('data:image/'+type+';base64,'+files[name])",'loader.load(files[name])'],
  ['document.body.prepend(canvas)','options.host.prepend(canvas)'],
  ['clamp(lmUv,lmCell.xy+.5,lmCell.zw-.5)',"clamp(lmUv,lmCell.xy+${LOW?'1.':'.5'},lmCell.zw-${LOW?'1.':'.5'})"],
  ['Math.min(devicePixelRatio,2,Math.sqrt(5200000/','Math.min(devicePixelRatio,LOW?1.75:2,Math.sqrt((LOW?1600000:5200000)/'],
  ["mirror.visible=mode==='walk'&&","mirror.visible=!LOW&&mode==='walk'&&"],
  ['loading.onLoad=()=>','loading.onProgress=(_,done,all)=>options.onProgress?.(done,all);loading.onLoad=()=>'],
  ['r=Number(!!keys.KeyD)-Number(!!keys.KeyA)\n','r=Number(!!keys.KeyD)-Number(!!keys.KeyA)\n f+=stick.y;r+=stick.x\n'],
  [' if(typing())r=f=u=0\n',' r+=stick.x;f+=stick.y\n if(typing())r=f=u=0\n'])
 const imports=[...new Set([...src.matchAll(/^import .*$/gm)].map(m=>m[0]))].join('\n')
 const out=await build({stdin:{contents:imports+'\nexport function start(options){\nconst LOW=options.low,stick={x:0,y:0}\n'+code+`
canvas.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true;invalidate()})
return {setStick(x,y){stick.x=x;stick.y=y;if(x||y){press=null;invalidate()}},redraw:invalidate}
}`,resolveDir:process.cwd()},bundle:true,format:'esm',external:['three','three/addons/*'],write:false,charset:'utf8'})
 const root='../website/',model=root+'model-src/';fs.mkdirSync(model,{recursive:true});fs.mkdirSync(root+'src/engine',{recursive:true})
 fs.writeFileSync(root+'src/engine/walkthrough.js','// Generated by walkthrough/campus-build.mjs --carved --web. Do not edit by hand.\n'+out.outputFiles[0].text)
 for(const [name,data] of Object.entries(assets))fs.writeFileSync(model+name,name.endsWith('.json')?data:Buffer.from(data,'base64'))
 fs.copyFileSync('plan.png',model+'plan.png')
}
const js=web?null:await build({stdin:{contents:tracing?baseSource.split('onresize();change')[0]+';window.model={scene,T,texCache}':src,resolveDir:process.cwd()},bundle:true,minify:true,write:false})
const html=read('shell.html').replace(/<button id="sun"[^]*?<\/button>/,'<button id="mouselook" title="Mouse look (F)"><svg viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 7v4"/></svg></button>').replace('<div id="hint">','<div id="fade"></div><div id="loader">Preparing the walkthrough…</div><div id="minimap" class="panel" title="Click to jump. M hides the map"><canvas id="chart" width="468" height="216"></canvas></div><div id="hint">').replace('<button id="source"','<button id="tour" class="active">360° tour</button><button id="source"').replace('<nav id="modes">','<nav id="spots"></nav><button id="continue"></button><nav id="modes">').replace('<style>','<style>'+read('tour.css')).replace('Courtyard & Mandir','Courtyard & Mandir').replace('Site study</title>','Courtyard & Mandir</title>').replace('Moti Khakher · Kutch','Kutch  /  Courtyard concept').replace('id="gf">Ground','id="garden">Garden</button><button id="gf">Gallery'+(carved?'</button><button id="roof">Terrace':'')).replace('id="ff">First','id="ff">Inside').replace('id="plan"','id="campus">Campus</button><button id="plan"').replace('</style>',`
@media(max-width:1050px){footer #modes{bottom:12px}footer{height:155px;align-items:start;padding-top:18px}#hint{bottom:148px}}
@media(max-width:560px){footer #status small{display:none}footer #status{padding:8px;max-width:112px}footer button{padding:10px 8px}#modes button{padding:11px 9px}#modes svg{display:none}}
</style>`)
.replace(/<h2>Reading[^]*?<\/dialog>/,`<h2>The garden and the vessel</h2><p>The PDF marks a 150 × 60 ft Jain Derasar reservation. This speculative Hindu Mandir interprets the seven supplied views. The vessel sits within that rectangle. The stairway extends onto the open approach. The shrine and all detailing are design proposals.</p><p>The U-shaped accommodation, second courtyard, gates and road are approximate exterior studies. Three storeys, a 3.4 m deck, gallery heights, openings, planting and finishes are illustrative. The room interiors, services, structure, fire routes and step-free access have not been designed.</p><p>Drag within the 360° tour to inspect fixed Cycles renders. Walk from here switches to interactive WebGL, with sky, bounce and lamp light baked in Cycles and simplified relief details. Click any floor to walk there, or use the map to jump. Walk through the main gate and climb the stairs. Continue up the marble steps, then turn left. Follow the front path to the opening at the second block to enter its garden. Garden opens the second courtyard. Gallery places you on the first-floor arcade. Inside opens the hall. Campus frames the full site. Plan removes the temple roof. Use WASD to move, the left and right arrows or Q and E to turn, Shift to walk faster, F for mouse look, M for the map and the wheel to zoom.</p><p>CC0 materials, sky and planting from Poly Haven · Kloppenheim 06 Pure Sky, Shrub 03, Grass Ground, Marble 01, White Plaster 02, Oak Wood Planks and Clean Asphalt.</p></dialog>`)
// The upgraded design explains itself, and its controls use plain sentence case.
function redesign(html){
 const notes=`<h2>The ship on the garden's water</h2><p>The drawing gives two facts this design is built on: a <b>Jain Derasar</b> of 150 × 60 ft, and a <b>water body</b> at the centre of the second courtyard. Here the reservation itself becomes a basin, and the temple floats on it as a ship. You can walk all the way round it.</p><p>The second courtyard follows the architect's plan: the pool, its raised terrace, the diagonal walks and the planted edges. It is fitted to the 27 × 23 m court of this model. The small canopy in the water is a proposal, after the water shrine at Pawapuri.</p><p>In the hall, 24 pillars replace 36. Eight of them ring the main dome, so the nave is clear from the entrance to the sanctum. Parshvanath sits beneath the seven-hooded canopy. The image, friezes and bracket figures are placeholders for a Sompura sthapati to carve. Spans, structure, fire routes and step-free access have not been engineered.</p>`
 html=raise(html,['Walk through the main gate and climb the stairs. Continue up the marble steps, then turn left. Follow the front path','Walk straight ahead over the small walkway and through the door in the ship. The staircase inside climbs to the deck. Terrace opens the roof with its nine small shrines on an open marble floor. Bridges at the bow and stern join the roof to the ship. Follow the front path'])
 html=html.replace(/<h2>The garden and the vessel[^]*?(?=<p>Drag within)/,()=>notes).replace('Kutch  /  Courtyard concept','Jain Derasar, Moti Khakhar, Kutch')
 return html.replace('</style>',`body:not(.tour):not(.walk) #pad{display:grid;position:fixed;left:20px;bottom:110px;grid-template-columns:repeat(3,44px);touch-action:none}#pad button{background:#fbfcfae6}small{font-size:13px;font-weight:500;letter-spacing:0;text-transform:none;opacity:.86}
header,footer,body.walk header,body.walk footer,body.tour header,body.tour footer{background:none}header>.row,body.walk header>.row,body.tour header>.row{background:#fbfcfaf2;color:inherit;text-shadow:none;padding:9px 18px 9px 13px;border-radius:13px;box-shadow:0 2px 10px #1d2a2622}
body.tour footer #spots button.active{background:#174d46}.panel,nav,#continue{box-shadow:0 2px 10px #1d2a2622}nav,.panel{border:0;background:#fbfcfaf2}#status{background:#fbfcfaf0}dialog{background:#fbfcfa}dialog button{position:relative;z-index:1}#hint:empty{display:none}
@media(max-width:840px){small{font-size:12px;letter-spacing:0}}
</style>`)
}
if(web)fs.writeFileSync('../website/model-src/shell.html',redesign(html))
else fs.writeFileSync(tracing||baking?'trace.html':carved?process.env.OUT_HTML??'../Paras Vatika Improved.html':'../Paras Vatika Courtyard.html',(carved?redesign(html):html).replace('PLAN_IMAGE','data:image/png;base64,'+fs.readFileSync('plan.png').toString('base64')).replace('APP_CODE',()=>js.outputFiles[0].text.replaceAll('</script','<\\/script')))
