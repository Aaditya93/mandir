import fs from 'node:fs'
import path from 'node:path'
import {build} from 'esbuild'
const here=path.dirname(new URL(import.meta.url).pathname),read=f=>fs.readFileSync(path.join(here,f),'utf8'),raw=f=>fs.readFileSync(path.join(here,f)).toString('base64')
const baking=process.argv.includes('--bake')
const assets={}
for(const f of ['grass_ground.jpg','marble_01.jpg','oak_wood_planks.jpg','white_plaster_02.jpg','plant.jpg','alpha.jpg','plant.bin','sky.hdr'])assets[f]=raw('../finishes/'+f)
for(const f of fs.readdirSync(path.join(here,'relief')))assets[f]=raw('relief/'+f)
if(!baking&&fs.existsSync(path.join(here,'lightmap.jpg')))assets['lightmap.jpg']=raw('lightmap.jpg')
const base=read('../main.js').split('const ivory=')[0].replace("import floors from './walls.json'\n",'').replace('antialias:true','antialias:true,powerPreference:"high-performance"').replace('4096,4096','2048,2048')
 +"function plane(p,x,y,z,w,d,m){const o=new T.Mesh(new T.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.receiveShadow=true;p.add(o);return o}\n"
const daylight=read('../daylight.js').replace('ASSET_PACK',()=>JSON.stringify(assets)).replace('PLANT_DATA',()=>read('../finishes/plant.gltf')).replace('const loader=new T.TextureLoader(loading)','loading.onLoad=()=>{sceneReady=true;invalidate()};const loader=new T.TextureLoader(loading)')
const nav=read('nav.js')
let src=read('../tone.js')+base+daylight+read('temple.js').replace('/* PLANTS */',()=>read('planting.js'))+read('../lightmap.js')+read('baked.js').replaceAll('SHADOW_W',baking?'1024':'6144').replaceAll('SHADOW_H',baking?'1024':'4864')+read('site.js')+nav.replace("let sceneReady=false,","var sceneReady;let ")+read('reflections.js')+read('draw.js')
 +(baking?'\nwindow.model={scene,T,lightmapped,boxCells,plantMaterials,branches,lamps,kinds,LM_SIZE}':'')+"\nonresize();change('approach')"
const imports=[...new Set(src.match(/^import .*$/gm))].join('\n');src=imports+'\n'+src.replace(/^import .*$/gm,'')
const js=await build({stdin:{contents:src,resolveDir:path.join(here,'..')},bundle:true,minify:!process.argv.includes("--plain"),write:false})
const html=read('../shell.html').replace('<style>',()=>'<style>'+read('../tour.css')+read('style.css'))
 .replace(/<title>.*?<\/title>/,'<title>Surat Mandir · Māru-Gurjara concept</title>').replace(/<h1>.*?<\/h1><small>.*?<\/small>/,'<h1>Surat Mandir</h1><small>Māru-Gurjara · Concept study</small>')
 .replace(/<button id="source"[^]*?<\/button>/,'').replace(/<dialog id="map">[^]*?<\/dialog>/,'')
 .replace(/<button id="sun"[^]*?<\/button>/,'<button id="mouselook" title="Mouse look (F)"><svg viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 7v4"/></svg></button>')
 .replace('<div id="hint">','<div id="fade"></div><div id="loader">Preparing the walkthrough…</div><div id="minimap" class="panel" title="Click to jump. M hides the map"><canvas id="chart" width="360" height="444"></canvas></div><div id="hint">')
 .replace(/<nav><button id="gf">[^]*?<\/nav>/,'<nav id="stops"><button id="approach">Approach</button><button id="kund">Kund</button><button id="jagatiView">Jagati</button><button id="hall">Mandapa</button><button id="sanctum">Garbhagriha</button></nav>')
 .replace(/<dialog id="notes">[^]*?<\/dialog>/,()=>`<dialog id="notes">${read('notes.html')}</dialog>`).replace('<body','<body class="walk loading"').replace('APP_CODE',()=>js.outputFiles[0].text.replaceAll('</script','<\\/script'))
fs.writeFileSync(baking?path.join(here,'../trace.html'):path.join(here,'../../Surat Mandir.html'),html)
