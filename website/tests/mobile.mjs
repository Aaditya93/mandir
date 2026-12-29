// Phone checks for tests/site.mjs: layout, touch controls, the low tier and measured cost.
const PHONES = [
  {name: '390x844', viewport: {width: 390, height: 844}, deviceScaleFactor: 3},
  {name: '360x740', viewport: {width: 360, height: 740}, deviceScaleFactor: 2},
  {name: '844x390', viewport: {width: 844, height: 390}, deviceScaleFactor: 3},
]
const phone = (p) => ({viewport: p.viewport, screen: p.viewport, deviceScaleFactor: p.deviceScaleFactor, isMobile: true, hasTouch: true})
const SHEET = ['garden', 'gf', 'roof', 'ff']
const ALWAYS = ['orbit', 'walk', 'campus', 'roomlist', 'plan', 'source', 'info', 'reset', 'share']

// Visible controls and whether each can really be touched at its centre.
function controls() {
  const shown = (e) => {
    const r = e.getBoundingClientRect()
    if (r.width < 2 || r.height < 2 || r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) return false
    for (let a = e; a; a = a.parentElement) {
      const s = getComputedStyle(a)
      if (s.display === 'none' || +s.opacity === 0) return false
    }
    return getComputedStyle(e).visibility !== 'hidden'
  }
  const list = [...document.querySelectorAll('button, #stick, #minimap, #status, header > .row')].filter(shown).map((e) => {
    const r = e.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
    return {e, name: e.id || e.className || e.tagName, x: r.x, y: r.y, w: r.width, h: r.height, button: e.tagName === 'BUTTON', hit: !!hit && (e === hit || e.contains(hit))}
  })
  const overlaps = []
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j]
    if (a.e.contains(b.e) || b.e.contains(a.e)) continue
    const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)
    if (w > 1 && h > 1) overlaps.push(`${a.name}/${b.name} ${Math.round(w)}x${Math.round(h)}`)
  }
  return {
    list: list.map(({e, ...c}) => c), overlaps,
    outside: list.filter((c) => c.x < -0.5 || c.y < -0.5 || c.x + c.w > innerWidth + 0.5 || c.y + c.h > innerHeight + 0.5).map((c) => c.name),
    scroll: [document.documentElement.scrollWidth - innerWidth, document.body.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight],
  }
}

async function touch(context, page) {
  const cdp = await context.newCDPSession(page), points = new Map()
  const send = (type) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: [...points].map(([id, [x, y]]) => ({id, x, y}))})
  return {
    cdp,
    down: (id, x, y) => (points.set(id, [x, y]), send('touchStart')),
    async move(targets, steps = 10) {
      const from = Object.fromEntries(Object.keys(targets).map((id) => [id, points.get(+id)]))
      for (let i = 1; i <= steps; i++) {
        for (const [id, [x, y]] of Object.entries(targets)) points.set(+id, [from[id][0] + (x - from[id][0]) * i / steps, from[id][1] + (y - from[id][1]) * i / steps])
        await send('touchMove')
        await new Promise((r) => setTimeout(r, 25))
      }
    },
    up: () => (points.clear(), send('touchEnd')),
  }
}

export async function mobile(t) {
  const {open, ready, settle, state, shoot, compare, sideBySide, fmt, check, note, sleep, press, assets, SITE} = t
  // The data files travel as packed copies, named like the plain file with .pack behind it.
  const lowSet = new Set(Object.values(assets.low).flatMap((u) => [u, u + '.pack'])), isModel = (u) => u.includes('/model/')

  // The three phones run side by side; every line names its phone.
  await Promise.all(PHONES.map(async (p) => {
    const s = await open(SITE, phone(p))
    const {page, context} = s, {width: W, height: H} = p.viewport
    await page.waitForLoadState('networkidle')
    const got = s.requests.filter(isModel).map((u) => new URL(u).pathname)
    const wrong = got.filter((u) => !lowSet.has(u))
    check(`mobile ${p.name}: loads the low tier only`, got.length > 10 && !wrong.length, `${got.length} model files${wrong.length ? ', full tier: ' + wrong.join(' ') : ''}`)
    await settle(page)

    // Layout, in walk and orbit, with the places sheet closed and open.
    const problems = {overlaps: [], outside: [], small: [], blocked: [], scroll: []}
    const seen = new Set()
    const inspect = async (label, only) => {
      const c = await page.evaluate(controls)
      const list = only ? c.list.filter((x) => only.includes(x.name)) : c.list
      for (const b of list) {
        if (!b.button) continue
        seen.add(b.name)
        if (b.w < 43.5 || b.h < 43.5) problems.small.push(`${label}:${b.name} ${Math.round(b.w)}x${Math.round(b.h)}`)
        if (!b.hit) problems.blocked.push(`${label}:${b.name}`)
      }
      // The open sheet is meant to cover the scene's controls; only its own buttons must not collide.
      problems.overlaps.push(...c.overlaps.filter((o) => !only || only.includes(o.split('/')[0]) && only.includes(o.split('/')[1].split(' ')[0])).map((o) => `${label}:${o}`))
      problems.outside.push(...c.outside.map((o) => `${label}:${o}`))
      if (c.scroll.some((v) => v > 0)) problems.scroll.push(`${label}:${c.scroll}`)
    }
    for (const mode of ['walk', 'orbit']) {
      await press(page, mode)
      await sleep(350)
      await inspect(mode)
    }
    await press(page, 'walk')
    const toggle = page.locator('.places-toggle')
    if (await toggle.isVisible()) {
      await toggle.tap()
      await sleep(300)
      await inspect('places', [...SHEET, 'places-toggle'])
      await toggle.tap()
      await sleep(250)
    }
    // Every place has to work by touch.
    const dead = []
    for (const id of ['orbit', 'campus', 'plan', 'walk', ...SHEET]) {
      try {
        if (SHEET.includes(id) && await toggle.isVisible()) { await toggle.tap({timeout: 1500}); await sleep(250) }
        await page.locator('#' + id).tap({timeout: 1500})
        await sleep(120)
        if (!await page.evaluate((id) => document.getElementById(id).classList.contains('active'), id)) dead.push(id)
      } catch { dead.push(id) }
    }
    const missing = [...ALWAYS, ...SHEET].filter((id) => !seen.has(id))
    check(`mobile ${p.name}: every view and place button works by touch`, !dead.length && !missing.length, [...dead.map((d) => 'dead ' + d), ...missing.map((m) => 'not shown ' + m)].join(' '))
    check(`mobile ${p.name}: buttons at least 44 px`, !problems.small.length, [...new Set(problems.small)].slice(0, 6).join(', '))
    check(`mobile ${p.name}: no control overlaps another`, !problems.overlaps.length, [...new Set(problems.overlaps)].slice(0, 6).join(', '))
    check(`mobile ${p.name}: nothing covered or off screen, no overflow`, !problems.blocked.length && !problems.outside.length && !problems.scroll.length,
      [...problems.blocked.map((x) => 'covered ' + x), ...problems.outside.map((x) => 'off ' + x), ...problems.scroll.map((x) => 'scroll ' + x)].slice(0, 6).join(', '))

    // Dialogs open and close by touch.
    const stuck = []
    for (const [id, dialog] of [['source', '#map'], ['info', '#notes'], ['roomlist', '#rooms']]) {
      await page.locator('#' + id).tap({timeout: 1500}).catch(() => {})
      await sleep(200)
      const opened = await page.evaluate((d) => document.querySelector(d).open, dialog)
      await page.locator(dialog + ' button').first().tap({timeout: 1500}).catch(() => {})
      await sleep(150)
      if (!opened || await page.evaluate((d) => document.querySelector(d).open, dialog)) stuck.push(dialog)
      await page.evaluate((d) => document.querySelector(d).close(), dialog)
    }
    check(`mobile ${p.name}: dialogs open and close`, !stuck.length, stuck.join(' '))

    // A room chosen from the list closes it and puts the visitor inside that room.
    await page.locator('#roomlist').tap({timeout: 1500}).catch(() => {})
    await sleep(200)
    const room = page.locator('#roomgrid button').nth(8), wanted = await room.locator('b').textContent({timeout: 1500}).catch(() => '')
    const small = await page.evaluate(() => [...document.querySelectorAll('#roomgrid button')].filter((b) => { const r = b.getBoundingClientRect(); return r.height < 43.5 || r.right > innerWidth }).length)
    await room.tap({timeout: 1500}).catch(() => {})
    await sleep(400)
    const inside = await page.evaluate(() => [document.querySelector('#rooms').open, document.getElementById('level').textContent])
    check(`mobile ${p.name}: a room from the list opens`, !!wanted && !inside[0] && inside[1].includes(wanted) && !small, `${wanted} > ${inside[1]}${small ? `, ${small} entries too small` : ''}`)

    // Stick, stick plus a looking finger, tap to walk, pinch.
    const start = async () => {
      await page.evaluate(() => { document.getElementById('walk').click(); window.viewAt(21.08, 16, 0, 0) })
      await settle(page, 250, 3000)
    }
    await page.bringToFront()
    const fingers = await touch(context, page)
    const stick = await page.locator('#stick').boundingBox()
    if (check(`mobile ${p.name}: joystick is shown`, !!stick)) {
      const sx = stick.x + stick.width / 2, sy = stick.y + stick.height / 2
      await start()
      const a = await state(page)
      await fingers.down(1, sx, sy)
      await fingers.move({1: [sx, sy - 45]}, 4)
      await sleep(500)
      const b = await state(page)
      check(`mobile ${p.name}: joystick walks`, a.z - b.z > 0.4, `moved ${(a.z - b.z).toFixed(2)} m forward`)
      await fingers.down(2, W * 0.6, H * 0.4)
      await fingers.move({2: [W * 0.6 + 100, H * 0.4]}, 10)
      await sleep(300)
      const c = await state(page)
      await fingers.up()
      check(`mobile ${p.name}: walk and look at once`, Math.abs(c.yaw - b.yaw) > 0.15 && Math.hypot(c.x - b.x, c.z - b.z) > 0.2 && Math.abs(c.fov - b.fov) < 1,
        `turned ${(c.yaw - b.yaw).toFixed(2)} rad, moved ${Math.hypot(c.x - b.x, c.z - b.z).toFixed(2)} m, fov ${b.fov.toFixed(0)}>${c.fov.toFixed(0)}`)
      await sleep(500)
      const d = await state(page)
      await sleep(350)
      const e = await state(page)
      check(`mobile ${p.name}: releasing the stick stops`, Math.hypot(e.x - d.x, e.z - d.z) < 0.02)
    }
    await start()
    let a = await state(page)
    // Low in the picture: higher up stands the rock that carries the ship, and a tap on it does nothing.
    const tapY = await page.evaluate(([x, h]) => [0.76, 0.72, 0.68, 0.62].map((f) => f * h).find((y) => document.elementFromPoint(x, y)?.tagName === 'CANVAS'), [W / 2, H])
    await page.touchscreen.tap(W / 2, tapY)
    await sleep(1500)
    let b = await state(page)
    check(`mobile ${p.name}: tap on the floor walks`, a.z - b.z > 0.5, `moved ${(a.z - b.z).toFixed(2)} m`)
    await start()
    a = await state(page)
    const y = H * 0.42
    await fingers.down(1, W / 2 - 30, y)
    await fingers.down(2, W / 2 + 30, y)
    await fingers.move({1: [W / 2 - 110, y], 2: [W / 2 + 110, y]}, 12)
    await fingers.up()
    await sleep(700)
    b = await state(page)
    const scale = await page.evaluate(() => visualViewport.scale)
    check(`mobile ${p.name}: pinch zooms the scene, not the page`, b.fov < a.fov - 8 && scale === 1, `fov ${a.fov.toFixed(0)}>${b.fov.toFixed(0)}, page scale ${scale}`)
    // A pinch on the bars must not zoom the page either.
    await fingers.down(1, W / 2 - 20, H - 30)
    await fingers.down(2, W / 2 + 20, H - 30)
    await fingers.move({1: [W / 2 - 90, H - 30], 2: [W / 2 + 90, H - 30]}, 8)
    await fingers.up()
    await sleep(200)
    check(`mobile ${p.name}: pinch on the bars leaves the page alone`, await page.evaluate(() => visualViewport.scale) === 1)
    check(`mobile ${p.name}: no page, console or request errors`, !s.errors.length, s.errors.slice(0, 4).join(' | '))
    await s.close()
  }))

  // The low tier against the full files, everything else (phone settings of the engine) being equal.
  const views = [['forecourt', 'walk', [20.9, 12, 0, 0.05]], ['idol', 'roof', [13.2, 0, 1.57, 0.05]], ['deck', 'roof', [36, 0, 1.57, 0]], ['garden', 'garden'], ['orbit', 'orbit']]
  const toFull = new Map(Object.entries(assets.low).flatMap(([n, u]) => [[u, assets.full[n]], [u + '.pack', assets.full[n] + '.pack']]))
  const pictures = await Promise.all([false, true].map(async (full) => {
    const s = await open(SITE, phone(PHONES[0]), {before: full ? (page) => page.route('**/model/**', (route) => {
      const u = new URL(route.request().url())
      u.pathname = toFull.get(u.pathname) ?? u.pathname
      return route.continue({url: u.href})
    }) : undefined})
    await s.page.waitForLoadState('networkidle')
    const out = {}
    for (const [name, button, at] of views) {
      const go = () => s.page.evaluate(([button, at]) => { document.getElementById(button).click(); if (at) window.viewAt(...at) }, [button, at])
      await go(); await settle(s.page); await go(); await settle(s.page)
      out[name] = await shoot(s.page, true)
    }
    await s.close()
    return out
  }))
  for (const [name] of views) {
    const [low, full] = pictures.map((p) => p[name])
    const d = await compare(full, low)
    if (!check(`mobile low tier close to full: ${name}`, d.mean <= 3 && d.p99 <= 30, fmt(d))) await sideBySide('low-' + name, full, low)
  }

  await cost(t)
  await slowLoad(t)
}

// Frame time, memory and draw cost while walking where there is most to draw.
async function cost({open, state, settle, check, note, sleep, SITE}) {
  const s = await open(SITE, phone(PHONES[0]))
  const {page, context} = s
  await settle(page)
  const spots = [['walk', 20.9, 30, 0], ['walk', 20.9, 12, 0], ['walk', -2, 0, -1.57], ['walk', 46.9, 0, 1.57], ['garden', 102, -2, 0.24], ['roof', 36, -3, 1.57], ['roof', 55, 7, 1.2], ['roof', -16.7, -1, -1.57], ['gf', 39, -13.32, 2.31]]
  let heavy = null
  for (const [button, x, z, yaw] of spots) {
    await page.evaluate(([button, x, z, yaw]) => { document.getElementById(button).click(); window.viewAt(x, z, yaw, 0) }, [button, x, z, yaw])
    await settle(page, 250, 3000)
    const v = await state(page)
    if (!heavy || v.tris > heavy.tris) heavy = {button, x, z, yaw, tris: v.tris, calls: v.calls}
  }
  await page.evaluate(({button, x, z, yaw}) => { document.getElementById(button).click(); window.viewAt(x, z, yaw, 0) }, heavy)
  await settle(page, 300, 3000)
  const cdp = await context.newCDPSession(page)
  const measure = () => page.evaluate(() => new Promise((done) => {
    // Turning keeps every frame drawing without depending on where walking leads.
    const times = [], first = window.viewState().frames
    let last = performance.now()
    const begin = last
    dispatchEvent(new KeyboardEvent('keydown', {code: 'KeyQ'}))
    const step = (now) => {
      times.push(now - last)
      last = now
      if (now - begin < 2500) return requestAnimationFrame(step)
      dispatchEvent(new KeyboardEvent('keyup', {code: 'KeyQ'}))
      times.sort((a, b) => a - b)
      const v = window.viewState()
      done({mean: (now - begin) / times.length, p95: times[Math.floor(times.length * 0.95)], worst: times.at(-1), renders: v.frames - first, quality: v.quality, tris: v.tris, calls: v.calls})
    }
    requestAnimationFrame(step)
  }))
  const fast = await measure()
  await cdp.send('Emulation.setCPUThrottlingRate', {rate: 4})
  const slow = await measure()
  await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1})
  await cdp.send('HeapProfiler.collectGarbage')
  const {usedSize} = await cdp.send('Runtime.getHeapUsage')
  note(`heaviest view: ${heavy.button} ${heavy.x},${heavy.z} yaw ${heavy.yaw}`)
  for (const [label, m] of [['this Mac', fast], ['CPU slowed 4x', slow]]) note(`${label}: frame ${m.mean.toFixed(1)} ms mean, ${m.p95.toFixed(1)} ms p95, ${m.worst.toFixed(0)} ms worst; resolution scale ${m.quality.toFixed(2)}; ${(m.tris / 1e6).toFixed(2)} M triangles, ${m.calls} calls`)
  note(`JS heap ${(usedSize / 1048576).toFixed(0)} MB (390x844, DPR 3, low tier)`)
  check('mobile: walking view holds 30 fps on this Mac (not a phone GPU)', fast.p95 <= 34, `p95 ${fast.p95.toFixed(1)} ms`)
  await s.close()
}

// First visit on a slow connection: 10 Mbps, 40 ms, CPU slowed 4x.
async function slowLoad({open, ready, check, note, SITE}) {
  let cdp, bytes = 0
  const s = await open(SITE, phone(PHONES[0]), {wait: false, before: async (page, context) => {
    cdp = await context.newCDPSession(page)
    await cdp.send('Network.enable')
    cdp.on('Network.loadingFinished', (e) => (bytes += e.encodedDataLength))
    await cdp.send('Network.setCacheDisabled', {cacheDisabled: true})
    await cdp.send('Network.emulateNetworkConditions', {offline: false, latency: 40, downloadThroughput: 10e6 / 8, uploadThroughput: 5e6 / 8})
    await cdp.send('Emulation.setCPUThrottlingRate', {rate: 4})
    await page.addInitScript(() => {
      // The first drawn frame is when the engine removes body.loading.
      let was = false
      new MutationObserver(() => {
        const is = document.body?.classList.contains('loading')
        if (was && !is) window.firstFrame ??= performance.now()
        was ||= !!is
      }).observe(document, {subtree: true, childList: true, attributes: true, attributeFilter: ['class']})
    })
  }})
  await ready(s.page, 60000)
  const ms = await s.page.evaluate(() => ({first: window.firstFrame, paint: performance.getEntriesByName('first-contentful-paint')[0]?.startTime}))
  await s.page.waitForLoadState('networkidle')
  note(`10 Mbps + 4x CPU: first paint ${(ms.paint / 1000).toFixed(1)} s, first drawn frame of the walkthrough ${(ms.first / 1000).toFixed(1)} s, ${(bytes / 1e6).toFixed(2)} MB transferred`)
  check('mobile: walkthrough drawn within 15 s at 10 Mbps', ms.first < 15000, `${(ms.first / 1000).toFixed(1)} s`)
  await s.close()
}
