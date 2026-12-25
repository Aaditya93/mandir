import fs from 'node:fs'
import {build} from 'esbuild'
const read=f=>fs.readFileSync(f,'utf8')
const base=read('main.js')
let source=base.slice(0,base.indexOf('const tile='))+read('temple.js')+base.slice(base.indexOf('const passage='))
source=source.replace('x,49,-38','x,48,44').replace('0xc9b89d,1.55','0xdca77a,1.15').replace('0xfffaff','0xfff6e7').replace('0xfff4de,2.7','0xffedd2,3.25')
.replace(/function level[^]*?function change/,`function level(n){
 floor=n;groups.forEach((g,i)=>g.visible=!i&&site)
 $('level').textContent=mode==='walk'?'Entrance steps':mode==='plan'?'Open plan':'Mandir concept'
 $('gf').classList.toggle('active',site)
 renderer.shadowMap.needsUpdate=dirty=true
}
function change`)
.replace('document.body.classList','roof.visible=!plan;scene.fog.near=plan?1400:56;scene.fog.far=plan?1500:155;level(0);document.body.classList')
.replace('yaw=-.62;pitch=-.17;camera.position.set(5,1.65,24)','yaw=-Math.PI/2;pitch=.08;camera.position.set(-2,1.65,9.144)')
.replace('19,0,3','22.86,plan?0:9.3,9.144').replace('284:78','109:60').replace('381:132','232:90').replace('.30,.73,.67','-.63,.27,.8')
.replace('Site study · PDF','150 × 60 ft · Concept')
.replace(/\$\('gf'\).onclick=.*\n/,`$('gf').onclick=()=>{site=!site;level(0)}
$('ff').onclick=()=>{change('walk');camera.position.set(14,2.55,9.144);pitch=.08;look();$('level').textContent='Mandapa'}
`)
.replace(/function free.*return x>-26.*\n/,'')
.replace(/ p.y=1.65.*\n.*textContent=.*\n/,` p.y=1.65+height(p.x,p.z)
 $('level').textContent=p.y<2.54?'Approach':p.x<12?'Entrance pavilion':p.x<31?'Mandapa':Math.abs(p.z-9.144)<3.6&&p.x<40.6?'Sanctum':'Pradakshina path'
`)
.replace('camera.near=walk?.035:1.3','camera.near=walk?.035:plan?.8:.15')
const js=await build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,minify:true,write:false})
let html=read('shell.html').replace('Site study</title>','Mandir concept</title>').replace('Moti Khakher · Kutch','Speculative mandir · Kutch').replace('id="gf">Ground','id="gf">Site').replace('id="ff">First','id="ff">Inside')
.replace(/<h2>Reading[^]*?<\/dialog>/,`<h2>A speculative Hindu Mandir</h2><p>The Paras Vatika PDF reserves <b>150 × 60 ft (45.72 × 18.288 m)</b> for a Jain Derasar. Only the footprint governs this alternative Hindu temple concept. It has no architectural or religious approval.</p><p>The axial entrance, 0.9 m plinth, six risers, side approach, pillared mandapa, sanctum, circulation path, domes and clustered shikhara are proposed here. Orientation is relative to the drawing. The altar has no designated deity.</p><p>Carvings, warm sandstone, marble inlay, timber and brass are illustrative. Light and shadows are real-time approximations. Site shows nearby walls inferred from PDF linework with assumed heights and openings. Structure, accessibility, clearances and ritual requirements need design review.</p><p>Walk starts at the short end. Inside enters the prayer hall. Plan hides the upper structure. Hold Shift to move faster.</p></dialog>`)
fs.writeFileSync('../Mandir Concept.html',html.replace('PLAN_IMAGE','data:image/png;base64,'+fs.readFileSync('plan.png').toString('base64')).replace('APP_CODE',()=>js.outputFiles[0].text.replaceAll('</script','<\\/script')))
