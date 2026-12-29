// Time the actual first draw on the local site with an empty cache and two revisits.
import {chromium} from 'playwright-core'

const browser = await chromium.launch({channel: 'chrome', args: ['--use-angle=metal']})
try {
  const page = await browser.newPage({viewport: {width: 1280, height: 800}})
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', r => { if (r.url().includes('/model/') && !r.ok()) errors.push(r.url()) })
  await page.addInitScript(() => {
    const observer = new MutationObserver(() => {
      if (!document.querySelector('#stage canvas') || document.body.classList.contains('loading')) return
      window.firstDraw = performance.now()
      observer.disconnect()
    })
    observer.observe(document, {subtree: true, attributes: true, attributeFilter: ['class']})
  })
  const rows = []
  for (const visit of ['first', 'repeat 1', 'repeat 2']) {
    await page.goto('http://localhost:3150/?quality=low', {waitUntil: 'commit'})
    await page.waitForFunction(() => window.firstDraw || document.querySelector('#loader[data-failed]'), null, {timeout: 90000})
    rows.push(await page.evaluate(visit => {
      if (!window.firstDraw) throw Error(document.getElementById('loader').innerText)
      const files = performance.getEntriesByType('resource').filter(e => e.name.includes('/model/'))
      return {visit, firstDrawMs: Math.round(window.firstDraw), modelRequests: files.length,
        modelTransferBytes: files.reduce((total, file) => total + file.transferSize, 0)}
    }, visit))
  }
  console.table(rows)
  if (errors.length) throw Error(errors.join('\n'))
} finally {
  await browser.close()
}
