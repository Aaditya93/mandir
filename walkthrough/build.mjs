import fs from 'node:fs'
import {build} from 'esbuild'
const js=await build({entryPoints:['main.js'],bundle:true,minify:true,write:false})
fs.writeFileSync('../Paras Vatika.html',fs.readFileSync('shell.html','utf8').replace('PLAN_IMAGE','data:image/png;base64,'+fs.readFileSync('plan.png').toString('base64')).replace('APP_CODE',()=>js.outputFiles[0].text.replaceAll('</script','<\\/script')))
