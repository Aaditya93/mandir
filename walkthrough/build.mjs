// Builds the Paras Vatika walkthrough from the sources in src/.
//
// The page is composed as text: source files are cut at marker strings and exact substrings
// are replaced, so the files in src/ must never be reformatted, linted or tidied.
//
//   node build.mjs            ../exports/Paras Vatika - preview.html, without 360 views
//   node build.mjs --tour     ../exports/Paras Vatika.html, with the 360 views in assets/panoramas
//   node build.mjs --bake     render/trace.html, which exposes window.model for the bake scripts
//   node build.mjs --profile  also exposes window.dbg on the page
//   node build.mjs --web      ../website/src/engine/walkthrough.js and ../website/model-src
//
// Environment: OUT_HTML overrides the HTML output path (relative to the current directory is fine),
// LIGHT overrides the lightmap (default assets/lightmap.jpg).
// Every path is resolved from this file, so the build works from any directory.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {sheets} from './src/carved/measures.mjs'
import {carveTemple,carveCampus,carvePlants,carveLight,returned,RISE,DECKTOP,BRIDGE,GATE,ROAD_GATE,DOOR,ENTRY,SHIP} from './src/carved/carve.mjs'

const FLAGS=['--tour','--bake','--profile','--web']
const unknown=process.argv.slice(2).filter(a=>!FLAGS.includes(a))
if(unknown.length){
 console.error(`unknown option: ${unknown.join(' ')}\nusage: node build.mjs [--tour] [--bake] [--profile] [--web]`)
 process.exit(2)
}
const flag=f=>process.argv.includes(f)
const tour=flag('--tour'),baking=flag('--bake'),profile=flag('--profile'),web=flag('--web')

// Folders.
const at=p=>fileURLToPath(new URL(p,import.meta.url))
const BASE=at('src/base/'),CARVED=at('src/carved/'),ASSETS=at('assets/'),TOUR=at('assets/panoramas/')
const EXPORTS=at('../exports/'),WEBSITE=at('../website/'),RENDER=at('render/')
// Relief in the order the lightmap pack expects. The order is part of the output, so keep it.
const RELIEF=['ashva.jpg','gaja.jpg','jala.jpg','jangha.jpg','nara.jpg','vela.jpg','padma.jpg']
const MURTI=['front.jpg','back.jpg','outline.png','depth.bin'],PICTURED=[['guru','back'],['guru','front'],['guru-white','back'],['guru-white','front'],['bhairav','figure'],['nakoda','figure'],['padmavati','figure'],['archer','figure'],['saraswati','figure'],['angi','figure'],['parshva','figure']]

const read=f=>fs.readFileSync(BASE+f,'utf8')
const readCarved=f=>fs.readFileSync(CARVED+f,'utf8')
const base64=p=>fs.readFileSync(p).toString('base64')
// The improved ship stands higher than the original, so heights in the shared files move with it.
const raise=(s,...k)=>{for(const [a,b] of k){if(!s.includes(a))throw Error('Source changed: '+a);s=s.replace(a,b)}return s}

// Data the page loads: finishes (in directory order, without the glTF), relief, murti, then the lightmap.
function assetPack(){
 const binary=web?f=>fs.readFileSync(f):base64
 const assets=Object.fromEntries(fs.readdirSync(ASSETS+'finishes').filter(f=>!f.endsWith('.gltf')).map(f=>[f,binary(ASSETS+'finishes/'+f)]))
 for(const f of RELIEF)assets[f]=binary(ASSETS+'relief/'+f)
 for(const f of MURTI)assets['murti-'+f]=binary(ASSETS+'murti/'+f)
 for(const [m,f] of PICTURED){for(const e of ['.jpg','-outline.png','-depth.bin'])assets[`${m}-${f}${e}`]=binary(ASSETS+`${m}/${f}${e}`);assets[`${m}-${f}-sides.json`]=fs.readFileSync(ASSETS+`${m}/${f}-sides.json`,'utf8')}
 for(const f of ['parshva','shyam'])assets[`side-${f}.bin`]=binary(ASSETS+`side-murtis/${f}.bin`)
 for(const f of ['bhandar.jpg','bhandar.bin'])assets[f]=binary(ASSETS+'bhandar/'+f)
 for(const f of ['a','b'])assets[`vidyadevi-${f}.bin`]=binary(ASSETS+`vidyadevi/${f}.bin`)
 assets['elephant.json']=fs.readFileSync(ASSETS+'figurehead/standing.json','utf8')
 assets['figurehead.json']=fs.readFileSync(ASSETS+'figurehead/skin.json','utf8')
 assets['murti-sides.json']=fs.readFileSync(ASSETS+'murti/sides.json','utf8')
 const light=lightFile()
 if(fs.existsSync(light))assets['lightmap.jpg']=binary(light)
 return assets
}

// The 360 views: X.jpg with its X.detail.jpg, keyed by X. Only --tour embeds them.
function tourViews(){
 const files=fs.existsSync(TOUR)?fs.readdirSync(TOUR):[]
 const embed=keep=>Object.fromEntries(files.filter(keep).map(f=>[f.split('.')[0],base64(TOUR+f)]))
 const panoramas=embed(f=>f.endsWith('.jpg')&&!f.endsWith('.detail.jpg'))
 if(!Object.keys(panoramas).length){console.error(`--tour needs 360 views in ${TOUR}: X.jpg, with X.detail.jpg beside it`);process.exit(1)}
 return {details:embed(f=>f.endsWith('.detail.jpg')),panoramas}
}

// The temple, retuned for the carved design: colours and details are replaced here, not in the source.
function shrineSource(){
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
 // The relief is drawn inside the temple's own loop, so it goes in before the carving.
 temple=temple.replace('for(const {geo,m,top,items}',()=>read('relief.js')+'\nfor(const {geo,m,top,items}')
 return carveTemple(temple)
}

// The light picture, and the mark of the layout it was baked for (lightmap.js). Without a mark nothing is checked.
const lightFile=()=>process.env.LIGHT??(ASSETS+'lightmap.jpg')
const lightMark=()=>{const f=lightFile().replace(/\.[^.\/]+$/,'.mark');return !baking&&fs.existsSync(f)?fs.readFileSync(f,'utf8').trim():''}
// First entry builds the lit scene: lightmap, baked light, reflections, drawing and steady tuning.
function liveSource(baseSource,start,navigation){
 const lightmap=raise(read('lightmap.js'),['return Math.min(max,Math.max(min,Math.ceil(metres/(metres>30?.16:LM_TEXEL))))','return 2*Math.ceil(Math.min(max,Math.max(min,Math.ceil(metres/(metres>30?.16:LM_TEXEL))))/2)'],['const hidden=flat&&depth>.01','const hidden=flat&&depth>.01&&!g.shown'],['if(box)dims.set([texels(v.x,2,900),texels(v.y,2,240),texels(v.z,2,900)],i*3)','if(box){const q=o.material.userData.coarse??1;dims.set([texels(v.x*q,2,900),texels(v.y*q,2,240),texels(v.z*q,2,900)],i*3)}'],['c.rotatedUp=g.rotatedUp;','c.rotatedUp=g.rotatedUp;c.shown=g.shown;'],['H=texels(l,Math.min(24,pts.length*2),64)}','H=texels(l,Math.min(24,pts.length*2),64)}\n // Even sizes, so the half-size lightmap for phones never mixes two pieces.'])
 const reflections=raise(read('reflections.js'),['if(!gallery){mirror','if(!gallery||gallery==="top"){mirror'],['(gallery||','(gallery===true||'],['y>5.65&&x>6.8&&x<32.8','y>deckTop+2.25&&x>13.18&&x<30.18'],['25.72,8.31,1','21.92,8.32,1'],['19.89,4.077,0','19.08,deckTop+.677,0'])
 const batches=raise(read('live-batches.js'),['||g===roundel)','||g===roundel||g.near)'],['limit:','limit:g.near??'],
  // Tiles are as large as useful: each one costs a draw call. Trees beyond the site share very large ones.
  ["Math.floor(e[12]/(g.isPlant?15:20))+','+Math.floor(e[14]/14)","(far=>far?'far'+Math.floor(e[12]/90)+','+Math.floor(e[14]/90):Math.floor(e[12]/(g.isPlant?26:42))+','+Math.floor(e[14]/(g.isPlant?22:34)))(Math.abs(e[14])>46||e[12]<-42||e[12]>144)"],['const {g,m,items} of','const {g,m,items,top} of'],['scene.add(mesh)','(top?temple.roof:scene).add(mesh);mesh.userData.crown=top===1'])+readCarved('settle.js')
 const live=(baseSource.slice(start,navigation)+lightmap+read('surface.js')+read('probes.js')+carveLight(read('baked.js')).replaceAll('SHADOW_W',baking?'2048':web?'(LOW?3072:6144)':'6144')+reflections+readCarved('lake.js')+read('draw.js').replace('shrine.traverse','temple.roof.traverse').replace(/\/\/ Skip work[^]*?(?=\/\/ The blurred floor)/,'')+read('post.js')+readCarved('steady.js').replaceAll('BAKING',String(baking))+readCarved('prepare.js')).replaceAll('LIGHT_MARK',"'"+lightMark()+"'")
 .replace(/for\(const \{g,m,items\} of batches.values\(\)\)\{[^]*?\n\}/,()=>batches)
 .replace('new Set([foliage,...leafCards])','new Set([foliage,...leafCards,...blooms,...roomMaterials,temple.materials.statue,seated])')
 .replace('LM_SIZE=4096','LM_SIZE=5120').replace('LM_TEXEL=.1,','LM_TEXEL=.1055,')
 .replace('const count=r>1?10:4','const count=r>1?5:2')
 .replace('new T.SphereGeometry(1,10,7),batches','new T.SphereGeometry(1,7,5),batches')
 .replace('profileLine),66,.035,5','profileLine),36,.035,4')
 .replace('.088,.027,6,20','.088,.027,4,12')
 .replace('const loader=new T.TextureLoader(loading)','loading.onLoad=()=>{sceneReady=true;invalidate()};const loader=new T.TextureLoader(loading)')
 return live
}

// Head of the page script (up to the ground), the temple and the campus. Drawing starts at
// 'const stone=', and the navigation code starts at 'let mode,yaw' in campus.js and runs to the end.
function baseSourceText(main,daylight,temple){
 return main.split('const ground=')[0].replace('x,49,-38','x,39,32').replace('lighting(-34)','lighting(62)').replace('0xc9b89d,1.55','0xdac7ac,1.3').replace('0xfff4de,2.7','0xfff0da,2.7').replace('0xfffaff','0xe2edff').replace('left:-56,right:56,top:49,bottom:-49','left:-68,right:68,top:58,bottom:-58')+
 'function buildShrine(shrine){\n'+temple+'\nreturn {roof,solid,height,materials:{clay,cream,rose,dark,wood,polish,gold'+returned+'}}}\n'+daylight+
 carveCampus(read('campus.js')).replace(/\bROAD_GATE\b/g,ROAD_GATE).replace(/\bGATE\b/g,GATE).replace(/\bSHIP\b/g,`(${SHIP})`).replace(/\bDOOR\.(\w+)/g,(_,k)=>DOOR[k]).replace(/\bENTRY\.(\w+)/g,(_,k)=>ENTRY[k]).replace('/* PLANTS */',carvePlants(read('planting.js')))
}

// The measurements of the model: dimension lines on the 3D view and measured plans. The website and the preview both have them.
const measuring=()=>`
const SHEETS=${JSON.stringify(sheets())}
let feet=true
const inches=m=>{const n=Math.round(m/.0254);return n<12?n+' in':n%12?Math.floor(n/12)+' ft '+n%12+' in':n/12+' ft'},size=m=>feet?inches(m):m.toFixed(2)+' m',sq=a=>feet?Math.round(a/.09290304).toLocaleString('en-IN')+' sq ft':a.toFixed(1)+' sq m'
// The kinds of measurement, with their colours: the same in the 3D view and on the plans.
const KINDS=[['overall','Overall','#a3201d'],['rooms','Rooms','#3a3a3a'],['heights','Heights','#6b4a91'],['walls','Walls','#6a4d2c'],['doors','Doors','#a34a08'],['windows','Windows','#1d5f8a']],kindColour=Object.fromEntries(KINDS.map(([id,,c])=>[id,c]))
`+(fs.existsSync(CARVED+'drawing.js')?readCarved('drawing.js'):'function openMeasured(){}')+'\n'+readCarved('tape.js')
const SITE=',courtHeight,inPool,inBasin,terrace,STAIRS,LEVELS,floorAt,stepRise,solids,slopes,roofSolids,inPlan,onRoof,within,backLine,roomList,prepareShaders'
const assets=assetPack()
const views=tour?tourViews():{details:{},panoramas:{}}
const main=read('main.js')
const daylight=read('daylight.js').replace('ASSET_PACK',()=>web?'options.files':JSON.stringify(assets)).replace('PLANT_DATA',fs.readFileSync(ASSETS+'finishes/plant.gltf','utf8'))
const baseSource=baseSourceText(main,daylight,shrineSource())
const start=baseSource.indexOf('const stone=')
const navigation=baseSource.indexOf('let mode,yaw')
const live=liveSource(baseSource,start,navigation)

const written=[...live.matchAll(/^import .*$/gm)].join("\n")+"\n"+"import {LineSegments2} from 'three/addons/lines/LineSegments2.js'\nimport {LineSegmentsGeometry} from 'three/addons/lines/LineSegmentsGeometry.js'\nimport {LineMaterial} from 'three/addons/lines/LineMaterial.js'\n"+`const RISE=${RISE},deckTop=${DECKTOP},BRIDGE=${JSON.stringify(BRIDGE)} // The rock under the ship, and the ship's deck.\n`+read('speed.js')+read('tone.js')+read('haze.js')+baseSource.slice(0,start).replace('antialias:true','antialias:true,powerPreference:"high-performance"')+
 'let temple,deck,obstacles,beam,draw'+SITE+';function ensureScene(){if(draw)return;({temple,deck,obstacles,beam,draw'+SITE+'}=makeScene())}function makeScene(){\n'+live.replace(/^import .*$/gm,'')+
 (baking?'\nwindow.model={scene,T,lightmapped,boxCells,plantMaterials,branches,lamps,kinds,LM_SIZE}':'')+(profile?'\nwindow.lmStats=()=>({used:lightmapped.used,area:lightmapped.area,settled:scene.userData.settled,by:Object.entries(lightmapped.reduce((a,e)=>{const k=e.o.geometry.type+" "+e.o.material.color.getHexString();let t=0;for(let i=0;i<e.n;i++){if(e.box){const [w,h]=boxRect(e.dims.subarray(i*3,i*3+3));t+=w*h}else t+=e.shape.w*e.shape.h}a[k]=(a[k]??0)+t/1e6;return a},{})).sort((a,b)=>b[1]-a[1]).slice(0,22).map(([k,v])=>k+" "+v.toFixed(2)).join(" | "),n:Object.fromEntries([...new Set(lightmapped.map(e=>e.o.geometry.type))].map(t=>[t,lightmapped.filter(e=>e.o.geometry.type===t).reduce((a,e)=>a+e.n,0)]))});window.dbg={T,controls,sun,waters:typeof lake==="undefined"?null:lake,renderer,scene,camera,draw,mirror,basic:new T.MeshLambertMaterial()}':'')+'\nreturn {temple,deck,obstacles,beam,draw'+SITE+'}}\n'+
 baseSource.slice(navigation).replace('function change(m){','function change(m){resetMotion();leaveTour();if(!sceneReady)document.body.classList.add("loading");ensureScene();').replace(',dirty=true','').replaceAll('dirty=true','invalidate()')+
 raise(read('nav.js'),
  ['draw();drawMap()','tapeCut();draw();drawMap();drawTape()'],
  // No instruction bar on entering a view. Only real messages show, such as a spot that cannot be reached.
  ['function say(text){','function say(text){if(text.includes("Scroll to zoom"))text="";'],
  ['const x=M.x+i/4,z=M.z+j/4,h=','const x=M.x+i/4,z=M.z+j/4;gallery=onBridge(x,z)?"top":false;const h='],['invalidate()},200)','invalidate()},700)'],['h>4?',`h>${(DECKTOP+.5).toFixed(2)}?`],['}else if(controls.enabled&&controls.update())busy=true','}else if(controls.enabled){busy=fly(dt);if(controls.update())busy=true}'])+readCarved('fly.js')+readCarved('rooms/menu.js').replace('ROOM_NAMES',()=>JSON.stringify(JSON.parse(readCarved('rooms/names.json'))))+measuring()+
 '\nconst detailFiles='+JSON.stringify(views.details)+';const panoramaFiles='+JSON.stringify(views.panoramas)+';'+
 raise(read('tour.js'),['40,5.05,4.2',`${40+SHIP},${(DECKTOP+1.65).toFixed(3)},4.2`],['25.74,5.707,0',`${23.9+SHIP},${(DECKTOP+2.307).toFixed(3)},0`]).replace('39,5.68,-13.32','39,5.7,-11.5').replace('Math.atan2(15,-13.32)','Math.atan2(15,-11.5)').replace('102,1.65,-2','103.98,1.65,.2').replace(" ['gallery','Upper gallery'"," ['ship','Ship and lake',46.75,1.65,12.1,Math.atan2(9.55,12.1),.13],\n ['gallery','Upper gallery'").replaceAll('dirty=true','invalidate()')+
 "\nonresize();if(!stops.length)$('tour').style.display='none';if(stops.length>5)stopAt(0);else change('orbit')"
const src=written.replaceAll('Math.hypot(','hypot(') // see speed.js

// Preserve mtimes for Next's file watcher, including on a code-only rebuild.
function writeChanged(file,data){
 const bytes=Buffer.isBuffer(data)?data:Buffer.from(data)
 if(fs.statSync(file,{throwIfNoEntry:false})?.size===bytes.length&&fs.readFileSync(file).equals(bytes))return
 fs.writeFileSync(file,bytes)
}

// The web module: the same scene with its files handed over by the page.
if(web){
 // The page hands over ready files: image addresses, and the binary ones already fetched. LOW is the lighter version for phones.
 const code=raise(src.replace(/^import .*$/gm,''),
  ["if(Uint8Array.fromBase64)return Uint8Array.fromBase64(files[name]).buffer;",'return files[name];'],
  ["loader.load('data:image/jpeg;base64,'+files[name+'.jpg'])","(FIRST_VIEW.test(name)?atOnce:later)(files[name+'.jpg'],name)"],
  // The first view is from outside. Pictures that change nothing in it wait until it has been drawn. FIRST_VIEW was measured: each picture was blanked in turn, on a wide and a tall screen, and these changed the view. Add a new picture here when it can be seen from outside.
  ['const loader=new T.TextureLoader(loading)',`const loader=new T.TextureLoader(loading),waiting=[],FIRST_VIEW=/^(alpha|plant|grass_ground|white_marble|dressed_stone|teak_veneer|pilgrimage|asphalt|lime_plaster|gold_leaf|brass)(_n|_orm)?$|^(jala|vela|gaja|jangha|padma|nara|facade_.*|taleti_.*)$/,atOnce=url=>loader.load(url),later=(url,name='')=>{
   if(sceneReady)return atOnce(url)
   const t=new T.Texture();waiting.push([t,url])
   // Until the picture comes, a finish has a plain colour, and a flat face and an even polish in its data. A figure has nothing, so its cut-out hides it.
   if(name){const c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d');x.fillStyle=name.endsWith('_n')?'#8080ff':name.endsWith('_orm')?'#ffb000':'#b8aea0';x.fillRect(0,0,1,1);t.image=c;t.needsUpdate=true}
   return t}`],
  // Four at a time, unpacked before they reach the graphics chip, so that moving about stays smooth meanwhile. Copies of a picture (photo() with another size) share it.
  ['sceneReady=true;invalidate()',`sceneReady=true;invalidate();afterFirst=()=>{const queue=waiting.splice(0),share=async()=>{for(let next;next=queue.shift();){const [t,url]=next,image=new Image();image.crossOrigin='anonymous';image.src=url;try{await image.decode()}catch{continue}
    const all=new Set([t,...Object.values(texCache).filter(q=>q.source===t.source)]);for(const q of all)q.dispose();t.source.data=image;for(const q of all)q.needsUpdate=true;invalidate()}}
   const rest=()=>{for(let i=0;i<4;i++)share()}
   // A computer starts with the light at half size and then gets the full one.
   if(options.light){const image=new Image();image.src=options.light;image.decode().then(()=>{if(!lmTexture.evened){lmTexture.dispose();lmTexture.image=image;lmTexture.needsUpdate=true;invalidate()}},()=>{}).then(rest)}else rest()}`],
  ["img.src='data:image/jpeg;base64,'+files['lightmap.jpg']","img.src=files['lightmap.jpg']"],
  ["Uint8Array.from(atob(files['murti-depth.bin']),c=>c.charCodeAt(0))","new Uint8Array(files['murti-depth.bin'])"],
  ["Uint8Array.from(atob(files[deep]),c=>c.charCodeAt(0))","new Uint8Array(files[deep])"],
  ["Uint8Array.from(atob(files[carving]),c=>c.charCodeAt(0)).buffer","files[carving]"],
  ["Uint8Array.from(atob(files[chest]),c=>c.charCodeAt(0)).buffer","files[chest]"],
  ["Uint8Array.from(atob(files[name]),c=>c.charCodeAt(0)).buffer","files[name]"],
  ["loader.load('data:image/jpeg;base64,'+files[photo])","later(files[photo])"],
  ["loader.load('data:image/png;base64,'+files[cut])","later(files[cut])"],
  ["loader.load('data:image/'+type+';base64,'+files[name])",'later(files[name])'],
  ['document.body.prepend(canvas)','options.host.prepend(canvas)'],
  ['clamp(lmUv,lmCell.xy+.5,lmCell.zw-.5)',"clamp(lmUv,lmCell.xy+${LOW?'1.':'.5'},lmCell.zw-${LOW?'1.':'.5'})"],
  ['Math.min(devicePixelRatio,2,Math.sqrt(5200000/','Math.min(devicePixelRatio,LOW?1.75:2,Math.sqrt((LOW?1600000:5200000)/'],
  ["mirror.visible=mode==='walk'&&","mirror.visible=!LOW&&mode==='walk'&&"],
  // Let Three.js prepare only the materials in view. The offline viewer preloads every room.
  ['let warm=false','let warm=true'],
  ['if(!probe.cubes.length)probeWarm()', ''],
  ['const want=probeRoom()', 'const want=probeRoom();if(want&&!probe.cubes.length)probeWarm()'],
  ['requestAnimationFrame(frame)', 'requestAnimationFrame(firstFrame)'],
  // The scene is built in slices (website/scripts/slices.mjs) while the pictures arrive. It counts as one more thing to load, so nothing is drawn before it is whole.
  ['loading.onLoad=()=>','loading.itemStart("scene");loading.onProgress=(_,done,all)=>options.onProgress?.(done,all);loading.onLoad=()=>'],
  [/function ensureScene\(\)\{.*?makeScene\(\)\)\}function makeScene/.exec(src)[0],'function ensureScene(){}async function makeScene'],
  ['\nreturn {temple,deck,obstacles,beam,','\nloading.itemEnd("scene")\nreturn {temple,deck,obstacles,beam,'],
  ['function change(m){','function change(m){if(!draw)return;'],
  ["else change('orbit')",`else{({temple,deck,obstacles,beam,draw${SITE}}=await makeScene());change('orbit')}`],
  ['r=Number(!!keys.KeyD)-Number(!!keys.KeyA)\n','r=Number(!!keys.KeyD)-Number(!!keys.KeyA)\n f+=stick.y;r+=stick.x\n'],
  [' if(typing())r=f=u=0\n',' r+=stick.x;f+=stick.y\n if(typing())r=f=u=0\n'])
 const imports=[...new Set([...src.matchAll(/^import .*$/gm)].map(m=>m[0]))].join('\n')
 const out=await build({stdin:{contents:imports+`
export async function start(options){
const LOW=options.low,stick={x:0,y:0}
let afterFirst=null // Loads what the first view does not need.
// A slice of building lasts about a twentieth of a second. Then the browser gets a turn.
let sliceEnd=0
const turn=new MessageChannel(),turns=[];turn.port1.onmessage=()=>turns.shift()()
const pause=part=>{options.onBuild?.(part);return new Promise(done=>{turns.push(()=>{sliceEnd=performance.now()+50;done()});turn.port2.postMessage(0)})}
`+code+`
// The first draw happens asynchronously, outside start()'s try/catch.
let shadersReady=null,shadersBy=0
function firstFrame(t){
 if(!document.body.classList.contains('loading'))return frame(t)
 if(!draw){queued=false;return}
 if(renderer.getContext().isContextLost()){queued=false;options.onRenderError?.();return}
 try{
  // Reading the logs of nearly 200 shaders takes a quarter of a second. Only ?debug asks for them.
  if(!shadersReady){renderer.debug.checkShaderErrors=location.search.includes('debug');shadersReady=prepareShaders();shadersBy=performance.now()+15000}
  if(!shadersReady()&&performance.now()<shadersBy){setTimeout(()=>requestAnimationFrame(firstFrame),4);return}
  frame(t)
 }catch(error){options.onRenderError?.(error);return}
 if(renderer.getContext().isContextLost()){document.body.classList.add('loading');options.onRenderError?.();return}
 if(!document.body.classList.contains('loading')){options.onFirstFrame?.();afterFirst?.();afterFirst=null}
}
canvas.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true;invalidate()})
return {setStick(x,y){stick.x=x;stick.y=y;if(x||y){press=null;invalidate()}},redraw:invalidate}
}`,resolveDir:BASE},absWorkingDir:BASE,bundle:true,format:'esm',external:['three','three/addons/*'],write:false,charset:'utf8'})
 // Stop before the live page is touched when the code uses a name that does not exist.
 const {undeclared}=await import('../website/scripts/names.mjs'),{sliced}=await import('../website/scripts/slices.mjs'),engine=sliced(out.outputFiles[0].text,Object.keys(assets).filter(n=>/\.(bin|json|hdr)$/.test(n))),missing=undeclared(engine)
 if(missing.length){console.error('The website was not updated. The code uses names that are not declared:\n '+missing.join('\n '));process.exit(1)}
 const model=WEBSITE+'model-src/'
 fs.mkdirSync(model,{recursive:true});fs.mkdirSync(WEBSITE+'src/engine',{recursive:true})
 writeChanged(WEBSITE+'src/engine/walkthrough.js','// Generated by walkthrough/build.mjs --web. Do not edit by hand.\n'+engine)
 for(const [name,data] of Object.entries(assets))writeChanged(model+name,data)
 writeChanged(model+'plan.png',fs.readFileSync(ASSETS+'plan.png'))
}

// The minified page script.
const js=web?null:await build({stdin:{contents:src,resolveDir:BASE},absWorkingDir:BASE,bundle:true,minify:true,write:false})

const html=read('shell.html').replace(/<button id="sun"[^]*?<\/button>/,'<button id="mouselook" title="Mouse look (F)"><svg viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 7v4"/></svg></button>').replace('<div id="hint">','<div id="fade"></div><div id="loader">Preparing the walkthrough…</div><div id="minimap" class="panel" title="Click to jump. M hides the map"><canvas id="chart" width="468" height="216"></canvas></div><div id="hint">').replace('<button id="source"','<button id="tour" class="active">360° tour</button><button id="source"').replace('<nav id="modes">','<nav id="spots"></nav><button id="continue"></button><nav id="modes">').replace('<style>','<style>'+read('tour.css')).replace('Site study</title>','Courtyard & Mandir</title>').replace('Moti Khakher · Kutch','Kutch  /  Courtyard concept').replace('id="gf">Ground','id="garden">Garden</button><button id="gf">Gallery</button><button id="roof">Terrace').replace('id="ff">First','id="ff">Inside').replace('id="plan"','id="campus">Campus</button><button id="roomlist">Rooms</button><button id="plan"').replace('</style>',`
@media(max-width:1050px){footer #modes{bottom:12px}footer{height:155px;align-items:start;padding-top:18px}#hint{bottom:148px}}
@media(max-width:560px){footer #status small{display:none}footer #status{padding:8px;max-width:112px}footer button{padding:10px 8px}#modes button{padding:11px 9px}#modes svg{display:none}}
</style>`)
.replace(/<h2>Reading[^]*?<\/dialog>/,`<h2>The garden and the vessel</h2><p>The PDF marks a 150 × 60 ft Jain Derasar reservation. This speculative Hindu Mandir interprets the seven supplied views. The vessel sits within that rectangle. The stairway extends onto the open approach. The shrine and all detailing are design proposals.</p><p>The U-shaped accommodation, second courtyard, gates and road are approximate exterior studies. Three storeys, a 3.4 m deck, gallery heights, openings, planting and finishes are illustrative. The room interiors, services, structure, fire routes and step-free access have not been designed.</p><p>Drag within the 360° tour to inspect fixed Cycles renders. Walk from here switches to interactive WebGL, with sky, bounce and lamp light baked in Cycles and simplified relief details. Click any floor to walk there, or use the map to jump. Walk through the main gate and climb the stairs. Continue up the marble steps, then turn left. Follow the front path to the opening at the second block to enter its garden. Garden opens the second courtyard. Gallery places you on the first-floor arcade. Inside opens the hall. Campus frames the full site. Plan removes the temple roof. Use WASD to move, the left and right arrows or Q and E to turn, Shift to walk faster, F for mouse look, M for the map and the wheel to zoom.</p><p>CC0 materials, sky and planting from Poly Haven · Kloppenheim 06 Pure Sky, Shrub 03, Grass Ground, Marble 01, White Plaster 02, Oak Wood Planks and Clean Asphalt.</p></dialog>`)

// The page explains the upgraded design, and its controls use plain sentence case.
function redesign(html){
 const notes=`<h2>The ship on the lake</h2><p>The drawing gives two facts this design is built on: a <b>Jain Derasar</b> of 150 × 60 ft, and a <b>water body</b> at the centre of the second courtyard. Here the reservation itself becomes a lake, and the temple floats on it as a ship. You can walk all the way round it.</p><p>The second courtyard follows the architect's plan: the pool, its raised terrace, the diagonal walks and the planted edges. Like the drawing, it is about 28.5 m square. The small canopy in the water is a proposal, after the water shrine at Pawapuri.</p><p>In the hall, 24 pillars replace 36. Eight of them ring the main dome, so the nave is clear from the entrance to the sanctum. Parshvanath sits beneath the seven-hooded canopy. The image, friezes and bracket figures are placeholders for a Sompura sthapati to carve. Spans, structure, fire routes and step-free access have not been engineered.</p><p>The buildings follow the architect's floor plans: a 45 cm plinth, storeys of 3.6 m, and the walls, doors, windows, staircases, lifts and balconies where they are drawn. Every room can be entered and every staircase climbed. One room of each kind is furnished; open the Rooms list to step inside. The furniture is a proposal.</p>`
 html=raise(html,['Walk through the main gate and climb the stairs. Continue up the marble steps, then turn left. Follow the front path','Walk to the door in the ship, a little to the right of the gate. It opens into the lower mandir. The two rooms are on the right. Before the door of the mandir, the staircase on the right climbs to the deck. Terrace opens the roof with its nine small shrines on an open marble floor. Bridges at the bow and stern join the roof to the ship. Follow the front path'])
 html=html.replace(/<h2>The garden and the vessel[^]*?(?=<p>Drag within)/,()=>notes).replace('Kutch  /  Courtyard concept','Jain Derasar, Moti Khakhar, Kutch')
 html=raise(html,['<button id="info"','<button id="tape" title="Sizes on the 3D model (T)"><svg viewBox="0 0 24 24"><path d="M2 8h20v8H2zM6 8v4m4-4v3m4-3v4m4-4v3"/></svg><span>Measurements</span></button><button id="measuredplans" title="Plans of the current model with all sizes"><svg viewBox="0 0 24 24"><path d="M4 9h16v11H4zM12 9v5M4 4h16M4 2v4m16-4v4"/></svg><span>Measured plans</span></button><button id="info"']).replace('<dialog id="map">','<dialog id="measured"></dialog><dialog id="map">')
 html=html.replace('<dialog id="map">',()=>roomsDialog+'<dialog id="map">')
 return html.replace('</style>',`body:not(.tour):not(.walk) #pad{display:grid;position:fixed;left:20px;bottom:110px;grid-template-columns:repeat(3,44px);touch-action:none}#pad button{background:#fdfaf5e6}small{font-size:13px;font-weight:500;letter-spacing:0;text-transform:none;opacity:.86}
header,footer,body.walk header,body.walk footer,body.tour header,body.tour footer{background:none}header>.row,body.walk header>.row,body.tour header>.row{background:#fdfaf5f2;color:inherit;text-shadow:none;padding:9px 18px 9px 13px;border-radius:13px;box-shadow:0 2px 10px #2e1a1722}
body.tour footer #spots button.active{background:#7a2430}.panel,nav,#continue{box-shadow:0 2px 10px #2e1a1722}nav,.panel{border:0;background:#fdfaf5f2}#status{background:#fdfaf5f0}dialog{background:#fdfaf5}dialog button{position:relative;z-index:1}#hint:empty{display:none}
@media(max-width:840px){small{font-size:12px;letter-spacing:0}}
</style>`)
}

// The dialog that lists the furnished rooms.
const roomsDialog='<dialog id="rooms"><button onclick="this.parentElement.close()">✕</button><h2>Rooms</h2><p>Every room on the architect’s plan is furnished. The list has one of each kind, and all four treatment rooms for men. Choose one to step inside. The furniture is a proposal.</p><div id="roomgrid"></div></dialog><style>#roomgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px}#roomgrid h3{grid-column:1/-1;margin:14px 0 2px;font-size:15px}#roomgrid button{display:block;float:none;position:static;text-align:left;width:100%;padding:11px 13px;background:#f3ece1;border-radius:9px}#roomgrid button:hover,#roomgrid button:focus-visible{background:#e9dccb}#roomgrid span{display:block;font-size:13px;font-weight:400;opacity:.8;margin-top:2px}#hint{white-space:normal;max-width:min(92vw,640px);text-align:center}</style>'
// The dialog with every plan of the architect's drawing, one at a time; a click makes it larger. The pictures are client material: they come from the
// git-ignored reference/plans/ (made by reference/plan-extract/sheets.py) and go into the preview only. Without them it shows the one plan in assets/.
const plansDialog=()=>{
 const dir=path.join(EXPORTS,'../reference/plans/'),named=[['1-site','Whole site','Ground floor · Whole site'],['2-ship-ground','Mandir side, ground','Ground floor · Building round the mandir'],['4-ship-first','Mandir side, first','First floor · Building round the mandir'],['3-garden-ground','Garden side, ground','Ground floor · Garden building'],['5-garden-first','Garden side, first','First floor · Garden building'],['6-garden-second','Garden side, second','Second floor · Garden building']].map(([f,...t])=>[dir+f+'.png',...t]).filter(([f])=>fs.existsSync(f))
 const plans=named.length?named:[[ASSETS+'plan.png','Ground floor','Ground floor · Western block']],on=i=>i?'':' aria-pressed="true"'
 return `<dialog id="map"><button onclick="this.parentElement.close()" aria-label="Close">✕</button><h2>${plans[0][2]}</h2><div id="planlist">${plans.map(([,b,t],i)=>`<button data-title="${t}"${on(i)}>${b}</button>`).join('')}</div><div id="planview">${plans.map(([f,,t],i)=>`<img alt="${t}, from the architect’s drawing" src="data:image/png;base64,${base64(f)}"${i?' hidden':''}>`).join('')}</div><p>Click the plan to make it larger, then scroll. These are the architect’s drawings. Changes made to the 3D model later are not on them.</p></dialog><style>#map{width:min(94vw,1240px);max-width:94vw;max-height:94vh}#planlist{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}#planlist button{float:none;padding:10px 14px;background:#f3ece1;border-radius:9px}#planlist button:hover{background:#e9dccb}#planlist button[aria-pressed]{background:#7a2430;color:#fff}#planview{overflow:auto;height:calc(94vh - 270px);background:#fff;border-radius:8px}#planview img{display:block;width:100%;height:100%;max-height:none;object-fit:contain;cursor:zoom-in}#planview img[hidden]{display:none}#planview.large img{width:auto;height:auto;max-width:none;max-height:none;cursor:zoom-out}#map p{margin:12px 0 0}</style><script>{const view=document.getElementById('planview'),list=document.getElementById('planlist')
list.onclick=e=>{const b=e.target.closest('button');if(!b)return;[...list.children].forEach((o,i)=>{o===b?o.setAttribute('aria-pressed','true'):o.removeAttribute('aria-pressed');view.children[i].hidden=o!==b});view.className='';document.querySelector('#map h2').textContent=b.dataset.title}
view.onclick=e=>{if(e.target===view)return;const r=e.target.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;view.classList.toggle('large');view.scrollTo(x*view.scrollWidth-view.clientWidth/2,y*view.scrollHeight-view.clientHeight/2)}}</script>`
}
if(web)writeChanged(WEBSITE+'model-src/shell.html',redesign(html))
else{
 const out=process.env.OUT_HTML??(baking?RENDER+'trace.html':tour?EXPORTS+'Paras Vatika.html':EXPORTS+'Paras Vatika - preview.html')
 fs.mkdirSync(path.dirname(out),{recursive:true})
 fs.writeFileSync(out,redesign(html).replace(/<dialog id="map">[^]*?<\/dialog>/,plansDialog).replace('APP_CODE',()=>js.outputFiles[0].text.replaceAll('</script','<\\/script')))
}
