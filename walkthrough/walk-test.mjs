import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
try{
 const page=await browser.newPage({viewport:{width:850,height:590}})
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
 await page.goto(new URL('../Paras Vatika Courtyard.html',import.meta.url).href)
 await page.click('#continue')
 await page.click('#walk')
 await page.keyboard.down('Shift')
 await page.keyboard.down('w')
 for(const label of ['Processional stair','Temple deck','Mandapa']){
  await page.waitForFunction(name=>document.getElementById('level').textContent===name,label,{timeout:20000})
  console.log(label)
 }
 await page.keyboard.up('w')
 await page.keyboard.up('Shift')
 await page.waitForTimeout(550)
 assert.equal(await page.locator('#level').textContent(),'Mandapa')
 const before=await page.screenshot()
 await page.keyboard.down('q')
 await page.waitForTimeout(600)
 await page.keyboard.up('q')
 await page.waitForTimeout(550)
 assert(!before.equals(await page.screenshot()))
 assert.deepEqual(errors,[])
 console.log('Live stair climb and keyboard turn passed')
}finally{await browser.close()}
