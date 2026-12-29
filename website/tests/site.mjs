// Regression checks for the website against the single-file walkthrough.
// node tests/site.mjs [baseURL] [--only=startup,retry,visual,walk,ui,mobile]     (default http://localhost:3140)
// Exit code 1 on any failure. Failed pictures are saved side by side in OUT (default: the temp folder).
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const REF = pathToFileURL(path.resolve(root, '../exports/Paras Vatika - preview.html')).href + '?debug'
const args = process.argv.slice(2)
const base = (args.find((a) => !a.startsWith('--')) ?? 'http://localhost:3140').replace(/\/$/, '')
const SITE = base.startsWith('file:') ? base : base + '/?debug'
const only = args.find((a) => a.startsWith('--only='))?.slice(7).split(',')
const OUT = process.env.OUT ?? path.join(os.tmpdir(), 'mandir-site-tests')
fs.mkdirSync(OUT, {recursive: true})

const assetsSource = fs.readFileSync(path.join(root, 'src/engine/assets.ts'), 'utf8')
const assets = JSON.parse(assetsSource.slice(assetsSource.indexOf('= {') + 2))
const shell = fs.readFileSync(path.join(root, 'model-src/shell.html'), 'utf8').split('APP_CODE')[0].replace(/<style>[\s\S]*?<\/style>/g, '')
const ALL_IDS = [...shell.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
const KEYS = [...shell.matchAll(/data-key="([^"]+)"/g)].map((m) => m[1])
const PLACES = ['orbit', 'walk', 'campus', 'plan', 'garden', 'gf', 'roof', 'ff']

let failed = 0
const t0 = Date.now()
const check = (name, ok, detail = '') => {
  if (!ok) failed++
  console.log(`${ok ? 'pass' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`)
  return ok
}
const note = (text) => console.log('      ' + text)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const browser = await chromium.launch({channel: 'chrome', args: ['--use-angle=metal']})

// ---- page helpers ----
async function open(url, options = {viewport: {width: 1280, height: 800}}, {before, wait = true} = {}) {
  const context = await browser.newContext(options), page = await context.newPage()
  const errors = [], requests = []
  page.on('pageerror', (e) => errors.push('page: ' + e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push('console: ' + m.text() + ' ' + (m.location().url ?? '')))
  page.on('request', (r) => requests.push(r.url()))
  page.on('requestfailed', (r) => errors.push('request failed: ' + r.url() + ' ' + r.failure()?.errorText))
  page.on('response', (r) => r.status() >= 400 && errors.push(`HTTP ${r.status()}: ${r.url()}`))
  await before?.(page, context)
  await page.goto(url, {waitUntil: 'commit'})
  const p = {page, context, errors, requests, close: () => context.close()}
  if (wait) await ready(page)
  return p
}
async function ready(page, timeout = 45000) {
  await page.waitForFunction(() => window.viewState && document.body, null, {timeout, polling: 100})
  if (await page.locator('body.tour').count()) await page.click('#continue')
  await page.waitForFunction(() => window.viewState().ready && !document.body.classList.contains('loading'), null, {timeout, polling: 50})
}
const state = (page) => page.evaluate(() => window.viewState())
// Frames are drawn on demand: wait until none has been drawn for `quiet` ms.
async function settle(page, quiet = 450, limit = 8000) {
  const end = Date.now() + limit
  let last = -1, since = Date.now()
  while (Date.now() < end) {
    const f = (await state(page)).frames
    if (f !== last) { last = f; since = Date.now() } else if (Date.now() - since >= quiet) return
    await sleep(60)
  }
}
const press = (page, id) => page.evaluate((id) => document.getElementById(id).click(), id)

// ---- pictures ----
const HIDE_UI = 'body *{visibility:hidden!important;transition:none!important;animation:none!important}canvas:not(#chart){visibility:visible!important}'
async function shoot(page, hide) {
  const style = hide && await page.addStyleTag({content: HIDE_UI})
  const png = await page.screenshot({scale: 'css'})
  if (style) await style.evaluate((e) => e.remove())
  return png
}
async function compare(a, b) {
  const [x, y] = await Promise.all([a, b].map((i) => sharp(i).removeAlpha().raw().toBuffer({resolveWithObject: true})))
  const {width: w, height: h} = x.info
  if (w !== y.info.width || h !== y.info.height) return {mean: 255, p99: 255, block: 255}
  const hist = new Uint32Array(256), B = 40, bw = Math.ceil(w / B), blocks = new Float64Array(bw * Math.ceil(h / B))
  let sum = 0
  for (let i = 0, p = 0; p < w * h; p++, i += 3) {
    const r = Math.abs(x.data[i] - y.data[i]), g = Math.abs(x.data[i + 1] - y.data[i + 1]), bl = Math.abs(x.data[i + 2] - y.data[i + 2])
    sum += r + g + bl
    hist[Math.max(r, g, bl)]++
    blocks[Math.floor(p / w / B) * bw + Math.floor((p % w) / B)] += (r + g + bl) / (3 * B * B)
  }
  let seen = 0, p99 = 0
  while (p99 < 255 && (seen += hist[p99]) < w * h * 0.99) p99++
  return {mean: sum / (w * h * 3), p99, block: Math.max(...blocks)}
}
const fmt = (d) => `mean ${d.mean.toFixed(2)}  p99 ${d.p99}  worst 40px block ${d.block.toFixed(1)}`
async function sideBySide(name, a, b) {
  const meta = await sharp(a).metadata(), file = path.join(OUT, name.replace(/[^\w.-]+/g, '_') + '.png')
  const diff = await sharp(a).composite([{input: b, blend: 'difference'}]).removeAlpha().linear(6, 0).png().toBuffer()
  await sharp({create: {width: meta.width * 3, height: meta.height, channels: 3, background: '#000'}})
    .composite([a, b, diff].map((input, i) => ({input, left: i * meta.width, top: 0}))).png().toFile(file)
  note(`saved ${file} (reference | site | difference x6)`)
}

// ---- visual ----
const VIEWS = [
  ['gate', 'walk', [20.9, 30, 0, 0.1]], ['forecourt', 'walk', [20.9, 12, 0, 0.05]], ['garden', 'garden'], ['gallery', 'gf'],
  ['roof-north', 'roof', [30, -18, 3.14, 0]], ['roof-deck', 'roof', [36, -3, 1.57, 0]], ['roof-hall', 'roof', [19.7, 0, 1.57, 0.03]],
  ['idol', 'roof', [13.2, 0, 1.57, 0.05]], ['staircase', 'walk', [20.9, 8.3], [41.6, -0.9, 1.7, 0]],
  ['orbit', 'orbit'], ['campus', 'campus'], ['plan', 'plan'],
]
// The reference against itself gives 0 (printed by every run); the re-encoded textures give mean <= 0.2, p99 1,
// worst block <= 0.6. A missing or shifted texture is far above these.
const LIMIT = {mean: 0.6, p99: 4, block: 3}
async function views(page, list) {
  const out = {}
  for (const [name, button, ...at] of list) {
    const go = () => page.evaluate(([button, at]) => {
      document.getElementById(button).click()
      for (const a of at) window.viewAt(...a)
    }, [button, at])
    await go()
    await settle(page)
    await go() // textures that arrived during the first draw are in this one
    await settle(page)
    out[name] = await shoot(page, true)
  }
  return out
}
async function visual() {
  // The two pages render side by side: nothing here is timed.
  const [ref, site] = await Promise.all([open(REF), open(SITE)])
  await site.page.waitForLoadState('networkidle')
  const [[a, again], b] = await Promise.all([
    views(ref.page, VIEWS).then(async (a) => [a, await views(ref.page, [VIEWS[1], VIEWS[7]])]),
    views(site.page, VIEWS),
  ])
  await ref.close()
  for (const [n, png] of Object.entries(again)) note(`noise (reference vs itself) ${n}: ${fmt(await compare(a[n], png))}`)
  for (const [name] of VIEWS) {
    const d = await compare(a[name], b[name])
    const ok = check(`visual ${name}`, d.mean <= LIMIT.mean && d.p99 <= LIMIT.p99 && d.block <= LIMIT.block, fmt(d))
    if (!ok) await sideBySide(name, a[name], b[name])
  }
  check('visual: no page, console or request errors', !site.errors.length, site.errors.slice(0, 4).join(' | '))
  await site.close()
}

// ---- walk (the routes of walkthrough/tests/routes.mjs) ----
function routes() {
  const ground = {gate: [20.9, 21], forecourt: [20.9, 12], west: [-2, 0], east: [46.9, 0], basinW: [-1.5, 8], rear: [22, -11.5], court: [103.98, -2], arcade: [88, -10]}
  const deck = {foredeck: [36, -3], sideN: [22, -7], sideS: [22, 7], stern: [4, 0], beside: [12.5, 5.4], porch: [28.5, 0], hall: [19.7, 0], sanctum: [15.2, 0]}
  const out = {}
  const test = (set, name, mode = 'walk') => { const bad = []; for (const a in set) for (const c in set) if (a !== c) { document.getElementById(mode).click(); window.viewAt(...set[a]); if (!window.viewRoute(...set[c])) bad.push(a + '>' + c) } out[name] = bad }
  test(ground, 'ground'); test(deck, 'deck'); test({...deck, roofWalk: [-8, 1.8], eastWalk: [52.2, 0], smallShrine: [-13.7, -1.9]}, 'bridge', 'roof')
  const roof = {start: [22, -16], s1: [-2.8, -19.2], s2: [5, -19.2], s3: [12.8, -19.2], s4: [20.6, -19.2], s5: [28.4, -19.2], s6: [36.2, -19.2], l1: [-13.7, -9.7], l2: [-13.7, -1.9], l3: [-13.7, 5.9], r1: [55.2, -5], r2: [55.2, 5.9], edge: [22, -14], back: [10, -22.3], west: [-16.7, -1], east: [59.1, 0]}, bad = []
  for (const c in roof) for (const a of ['start', 'west']) { if (a === c) continue; document.getElementById('roof').click(); window.viewAt(...roof[a]); if (!window.viewRoute(...roof[c])) bad.push(a + '>' + c) }
  out.roof = bad; document.getElementById('roof').click(); out.roofLabel = document.getElementById('level').textContent + ' ' + window.viewState().y.toFixed(2)
  const climb = (name, legs) => { const bad = []; legs.forEach(([x, z], i) => { if (i && !window.viewRoute(x, z)) bad.push(legs[i - 1] + '>' + [x, z]); window.viewAt(x, z) }); out[name] = bad.concat(document.getElementById('level').textContent + ' ' + window.viewState().y.toFixed(2)) }
  document.getElementById('walk').click(); climb('up', [[20.9, 12], [20.9, 9.3], [20.9, 8.3], [20.9, 3], [27, 0], [31, 0], [32.3, -0.9], [39.8, -0.97], [41.6, 0], [39.8, 0.97], [37.7, 0.97], [35.6, 1], [36, -3]])
  document.getElementById('walk').click(); climb('down', [[36, -3], [35.6, 1], [39.9, 0.97], [41.6, 0], [39.8, -0.97], [32.3, -0.9], [31, 0], [27, 0], [20.9, 3], [20.9, 9.3], [20.9, 12]])
  document.getElementById('walk').click(); out.heights = {}; for (const [n, x, z] of [['forecourt', 20.9, 12], ['basin', 20.9, 8.8], ['deck', 36, -3], ['hall', 19.7, 0]]) { window.viewAt(x, z, 0, 0, 0); out.heights[n] = +window.viewState().y.toFixed(3) }
  const labels = {}; for (const id of ['walk', 'gf', 'ff', 'garden']) { document.getElementById(id).click(); labels[id] = document.getElementById('level').textContent + ' ' + window.viewState().y.toFixed(2) }
  document.getElementById('walk').click(); window.viewAt(36, -3); labels.deck = document.getElementById('level').textContent; out.labels = labels
  return out
}
async function walk() {
  const [a, b] = await Promise.all([REF, SITE].map(async (url, i) => {
    const p = await open(url), result = await p.page.evaluate(routes)
    if (i) check('walk: no page errors', !p.errors.length, p.errors.slice(0, 3).join(' | '))
    await p.close()
    return result
  }))
  for (const key of Object.keys(a)) check(`walk ${key} identical to reference`, JSON.stringify(a[key]) === JSON.stringify(b[key]),
    JSON.stringify(a[key]) === JSON.stringify(b[key]) ? JSON.stringify(a[key]) : `reference ${JSON.stringify(a[key])} site ${JSON.stringify(b[key])}`)
}

// ---- ui (desktop) ----
// Everything that is measured here is returned, so the same script can run on both pages and be compared.
async function drive({page}) {
  const r = {}
  const snap = () => page.evaluate(() => {
    const s = window.viewState()
    return {
      body: ['walk', 'tour', 'loading'].filter((c) => document.body.classList.contains(c)).join(' '),
      level: document.getElementById('level').textContent,
      active: [...document.querySelectorAll('button.active')].map((b) => b.id).sort().join(' '),
      pose: [s.x, s.y, s.z, s.yaw, s.pitch, s.fov].map((v) => +v.toFixed(1)).join(' '),
    }
  })
  const click = async (id) => {
    try { await page.click('#' + id, {timeout: 2500}) } catch (e) { r['click #' + id] = 'not clickable: ' + e.message.split('\n').find((l) => /intercepts|not visible|outside/.test(l))?.trim(); return false }
    await settle(page, 250, 4000)
    return true
  }
  for (const id of PLACES) if (await click(id)) r['button ' + id] = await snap()
  await click('walk')
  for (const id of ['plus', 'minus', 'minus', 'reset']) if (await click(id)) r[`walk ${id}${r['walk ' + id] ? ' again' : ''}`] = await snap()
  await click('orbit')
  for (const id of ['plus', 'minus']) if (await click(id)) r['orbit ' + id] = await snap()
  for (const [id, dialog] of [['source', '#map'], ['info', '#notes'], ['roomlist', '#rooms']]) {
    if (!await click(id)) continue
    const opened = await page.evaluate((d) => document.querySelector(d).open, dialog)
    const picture = dialog === '#map' ? await page.evaluate(() => { const i = document.querySelector('#map img'); return i.decode().then(() => `${i.naturalWidth}x${i.naturalHeight}`, () => 'broken') }) : ''
    await page.click(dialog + ' button', {timeout: 1500}).catch(() => {})
    r['dialog ' + dialog] = {opened, picture, closed: !await page.evaluate((d) => document.querySelector(d).open, dialog)}
    await page.evaluate((d) => document.querySelector(d).close(), dialog)
  }
  // Every furnished room on the list, and the place the visitor is put.
  await click('roomlist')
  r.rooms = await page.evaluate(() => [...document.querySelectorAll('#roomgrid button')].map((b) => b.textContent))
  await page.evaluate(() => document.querySelector('#rooms').close())
  for (let i = 0; i < r.rooms.length; i++) {
    await page.evaluate((i) => { document.getElementById('roomlist').click(); document.querySelectorAll('#roomgrid button')[i].click() }, i)
    await sleep(80)
    r['room ' + r.rooms[i]] = await snap()
  }
  // Keys: direction of the change, from the same starting pose.
  const at = () => page.evaluate(() => { document.getElementById('walk').click(); window.viewAt(20.9, 14, 0, 0) })
  const hold = async (key, ms = 450) => {
    await at(); await settle(page, 200, 3000)
    const a = await state(page)
    await page.keyboard.down(key); await sleep(ms); await page.keyboard.up(key)
    await settle(page, 300, 3000)
    const b = await state(page), sign = (v) => (Math.abs(v) < 0.15 ? 0 : Math.sign(v))
    return `dx ${sign(b.x - a.x)} dz ${sign(b.z - a.z)} dyaw ${sign(b.yaw - a.yaw)}`
  }
  for (const key of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) r['key ' + key] = await hold(key)
  // Drag to look, wheel to zoom, click the floor to walk.
  await at(); await settle(page, 200, 3000)
  const vp = page.viewportSize(), cx = vp.width / 2, cy = vp.height / 2
  let a = await state(page)
  await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx + 200, cy + 40, {steps: 12}); await sleep(120); await page.mouse.up()
  await settle(page, 300, 3000)
  let b = await state(page)
  r.drag = `yaw ${(b.yaw - a.yaw).toFixed(1)} pitch ${(b.pitch - a.pitch).toFixed(1)}`
  a = b
  await page.mouse.wheel(0, -300)
  await sleep(100); await settle(page, 300, 3000)
  b = await state(page)
  r.wheel = `fov ${a.fov.toFixed(0)} > ${b.fov.toFixed(0)}`
  await at(); await settle(page, 200, 3000)
  a = await state(page)
  await page.mouse.click(cx, vp.height * 0.72)
  await sleep(1800)
  b = await state(page)
  r['click floor walks'] = a.z - b.z > 0.5
  if (KEYS.length) {
    await click('orbit')
    a = await state(page)
    const pad = page.locator(`[data-key="${KEYS[0]}"]`)
    if (await pad.isVisible()) {
      await pad.hover(); await page.mouse.down(); await sleep(400); await page.mouse.up(); await settle(page, 300, 3000)
      b = await state(page)
      r['pad button moves'] = Math.hypot(b.x - a.x, b.z - a.z) > 0.3
    } else r['pad button moves'] = 'hidden'
  }
  await page.mouse.move(5, 5)
  return r
}
async function lock(page) {
  await page.bringToFront()
  await press(page, 'walk')
  await page.click('#mouselook', {timeout: 2500}).catch(() => {})
  await sleep(250)
  const locked = await page.evaluate(() => !!document.pointerLockElement)
  await page.evaluate(() => document.exitPointerLock())
  return locked
}
async function ui() {
  const [ref, site] = await Promise.all([open(REF), open(SITE)])
  const counts = await site.page.evaluate(([ids, keys]) => ({
    ids: ids.filter((i) => document.querySelectorAll(`[id="${i}"]`).length !== 1),
    keys: keys.filter((k) => document.querySelectorAll(`[data-key="${k}"]`).length !== 1),
  }), [ALL_IDS, KEYS])
  check('ui: every id and data-key of shell.html exists exactly once', !counts.ids.length && !counts.keys.length, [...counts.ids, ...counts.keys].join(' '))
  // Pointer lock belongs to one window at a time, so it is tried afterwards, one page after the other.
  const [a, b] = await Promise.all([drive(ref), drive(site)])
  for (const [page, r] of [[ref.page, a], [site.page, b]]) r.mouselook = await lock(page)
  await ref.close()
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = JSON.stringify(a[key]), y = JSON.stringify(b[key])
    // Dialogs are judged on the site alone: in the single-file version the notes' close button cannot be clicked.
    if (key.startsWith('dialog')) {
      check(`ui ${key} opens and closes`, !!(b[key]?.opened && b[key]?.closed && b[key]?.picture !== 'broken'), x === y ? '' : `(differs from reference: ${x} site ${y})`)
      continue
    }
    const broken = key.startsWith('click #')
    check(`ui ${key}`, !broken && x === y, broken || x !== y ? `reference ${x} site ${y}` : '')
  }
  check('ui: no page errors, console errors or failed requests', !site.errors.length, site.errors.slice(0, 5).join(' | '))
  await site.close()
}

// ---- mobile ----
const {mobile} = await import('./mobile.mjs')

async function startup() {
  const site = await open(SITE, undefined, {wait: false, before: (page) => page.addInitScript(() => {
    // Simulate the stall timer firing between the last texture and the first render.
    const schedule = window.setTimeout
    window.setTimeout = function (fn, ms, ...args) {
      if (ms === 60000) window.expireLoading = fn
      return schedule.call(window, fn, ms, ...args)
    }
    new MutationObserver(() => {
      if (window.lastStage || !document.body?.classList.contains('loading')) return
      const status = document.querySelector('.splash-status')?.textContent
      if (status?.includes('100%') || status?.includes('Drawing the first view')) {
        window.lastStage = status
        window.expireLoading()
      }
    }).observe(document, {subtree: true, childList: true, characterData: true})
  })})
  try {
    await ready(site.page)
    const stage = await site.page.evaluate(() => window.lastStage)
    check('startup: reserves completion for the first frame', stage?.includes('Drawing the first view') && !stage.includes('100%'), stage)
    await site.page.waitForSelector('#loader', {state: 'hidden', timeout: 3000})
    await site.page.click('#walk')
    check('startup: later textures leave the first frame ready', await site.page.locator('.splash-status span').first().textContent() === 'Ready')
    check('startup: Walk works after a delayed first frame', await site.page.locator('body.walk').count() === 1 && !site.errors.length, site.errors.join(' | '))
  } finally {
    await site.close()
  }
}

async function retry() {
  const site = await open(base + '/?quality=high', undefined, {wait: false, before: (page) => page.addInitScript(() => {
    if (new URLSearchParams(location.search).get('quality') !== 'high') return
    WebGL2RenderingContext.prototype.linkProgram = () => { throw Error('Simulated shader failure') }
  })})
  try {
    await site.page.getByRole('button', {name: 'Try lighter graphics'}).click()
    await site.page.waitForURL(/quality=low/)
    await site.page.waitForSelector('body:not(.loading) #stage canvas', {timeout: 45000})
    await site.page.waitForSelector('#loader', {state: 'hidden'})
    await site.page.click('#walk')
    check('retry: lighter graphics opens after a rendering failure', await site.page.locator('body.walk').count() === 1 && site.requests.some(url => url.endsWith(assets.low['lightmap.jpg'])))
  } finally {
    await site.close()
  }
}

const parts = {startup, retry, visual, walk, ui, mobile: () => mobile({open, ready, settle, state, shoot, compare, sideBySide, fmt, check, note, sleep, press, assets, base, SITE, PLACES})}
const run = async (name) => {
  if (only && !only.includes(name)) return
  const start = Date.now()
  console.log(`\n== ${name}`)
  await parts[name]().catch((e) => check(`${name}: stopped`, false, e.message.split('\n').slice(0, 3).join(' ')))
  note(`${name}: ${((Date.now() - start) / 1000).toFixed(0)} s`)
}
try {
  // visual and walk do not depend on timing, so they share the wait. The others run alone.
  await Promise.all([run('visual'), run('walk')])
  await run('startup')
  await run('retry')
  await run('ui')
  await run('mobile')
} finally {
  await browser.close()
}
console.log(`\n${failed ? failed + ' FAILED' : 'all passed'} in ${((Date.now() - t0) / 1000).toFixed(0)} s`)
process.exit(failed ? 1 : 0)
