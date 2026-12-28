// The finished 3D model against the plan: every wall, door, window, room, staircase and lift is measured in cuts through the model.
// Usage: node tests/architecture/model.mjs [file.html] [--pictures folder]   (default file: exports/Paras Vatika - preview.html)
// tests/architecture/plan.mjs checks the plan itself against the sizes printed on the architect's drawing. Together they cover drawing > plan > model.
import fs from 'node:fs'
import {launch, openScene, resolveFile} from '../helpers.mjs'
import {installSection} from './section.mjs'
const at = f => new URL(f, import.meta.url), json = f => JSON.parse(fs.readFileSync(at(f)))
const args = process.argv.slice(2), k = args.indexOf('--pictures'), pictures = k < 0 ? null : args.splice(k, 2)[1]
const plan = json('../../src/carved/plan.json'), {rooms} = json('rooms.json'), rules = json('rules.json')

// Runs in the page, one storey at a time. Returns the problems it found, in plain words.
function measure({floor, F, stairs, lifts, rooms, R, picture}) {
 const b = floor[0], f = +floor[1], y = R.levels[f], out = [], say = (what, where, text) => out.push({what, where: where.map(v => +v.toFixed(2)), text})
 const all = [...F.walls.map(rectOf), ...F.plan], rect = [Math.min(...all.map(q => q[0])) - 1, Math.min(...all.map(q => q[1])) - 1, Math.max(...all.map(q => q[2])) + 1, Math.max(...all.map(q => q[3])) + 1].map((v, i) => i < 2 ? Math.floor(v) : Math.ceil(v))
 // The block with storeys of 15 ft is cut at the same heights above its own floor, so everything below reads as if there were one level. Only the ceilings are higher.
 const up = R.raised, high15 = (x, z) => b === up.building && x < 64 && up.west.some(([p, q, c]) => z >= p && z < q && x >= c - .01), extra = up.storey - 3.6, lift = f * extra
 const cut = (h, o) => {const a = section.cut(rect, y + h, o); if (b !== up.building || !f) return a; const c = section.cut(rect, y + h + lift, o); return {...a, solid: (x, z) => (high15(x, z) ? c : a).solid(x, z), level: (x, z) => high15(x, z) ? c.level(x, z) - lift : a.level(x, z)}}
 // The railing along the edge of that block, on the storeys where the floors differ.
 const brink = (x, z) => b === up.building && f > 0 && [[.3, 0], [-.3, 0], [0, .3], [0, -.3]].some(([a, c]) => high15(x + a, z + c) !== high15(x, z))
 const low = cut(.55), mid = cut(1.3), slit = cut(2.0), high = cut(2.28), top = cut(2.6), stairTop = cut(3.55), over = cut(1.3, {up: true})
 function rectOf([ax, c0, c1, lo, hi]) {return ax ? [c0, lo, c1, hi] : [lo, c0, hi, c1]}
 // Share of the points in a rectangle where test(x,z) holds, on a grid of about 4 cm.
 const share = ([x0, z0, x1, z1], test) => {let n = 0, yes = 0; const p = Math.max(1, Math.round((x1 - x0) / .04)), q = Math.max(1, Math.round((z1 - z0) / .04)); for (let i = 0; i < p; i++) for (let j = 0; j < q; j++) {n++; if (test(x0 + (x1 - x0) * (i + .5) / p, z0 + (z1 - z0) * (j + .5) / q)) yes++} return yes / n}
 const inset = ([x0, z0, x1, z1], a, c = a) => [x0 + a, z0 + c, x1 - a, z1 - c], pct = v => Math.round(v * 100) + '%'
 // A strip along the middle of a wall, door or window: `end` is left out at both ends.
 const core = ([ax, c0, c1, lo, hi], end) => {const t = (c1 - c0) * .3; return rectOf([ax, c0 + t, c1 - t, lo + end, hi - end])}
 const stairWell = (x, z) => stairs.some(s => x > s.head[0] - .3 && x < s.head[2] + .3 && z > s.head[1] - .3 && z < s.head[3] + .3)

 // The plan draws no columns. The arcades along the open passages have them, within this distance of the edge.
 const beside = F.edges.filter(e => e[5]).map(e => [Math.min(e[0], e[2]) - .75, Math.min(e[1], e[3]) - .75, Math.max(e[0], e[2]) + .75, Math.max(e[1], e[3]) + .75]), arcade = (x, z) => beside.some(q => x > q[0] && x < q[2] && z > q[1] && z < q[3])

 for (const w of F.walls) {
  const holes = F.win.filter(q => q[0] === w[0] && Math.abs((q[1] + q[2] - w[1] - w[2]) / 2) < .1 && q[3] > w[3] - .05 && q[4] < w[4] + .05), [x0, z0, x1, z1] = rectOf(w)
  if (w[4] - w[3] < .06) continue
  if (R.counters.some(q => q[0] === floor && Math.abs(q[1] - x0) < .1 && Math.abs(q[2] - z0) < .1)) continue
  if (w[5]) {if (share(core(w, .03), low.solid) < .97 && share(core(w, .03), cut(.3).solid) < .97) say('parapet missing', [x0, z0, x1, z1], 'the plan has a low wall here'); continue}
  const inHole = (x, z) => holes.some(q => {const v = w[0] ? z : x; return v > q[3] - .06 && v < q[4] + .06})
  for (const [name, c] of [['0.55 m', low], ['1.3 m', mid], ['2.28 m', high]]) {const got = share(core(w, .02), (x, z) => c.solid(x, z) || (c !== low && inHole(x, z)) || c === low && stairWell(x, z) && inHole(x, z)); if (got < .97) {say('wall missing', [x0, z0, x1, z1], `only ${pct(got)} of this wall is there at ${name}`); break}}
 }
 for (const d of F.doors) {
  const q = rectOf(d), c = core(d, .1), clear = share(c, (x, z) => !mid.solid(x, z) && !low.solid(x, z))
  if (R.closedDoors.some(e => e[0] === floor && Math.abs(e[1] - (q[0] + q[2]) / 2) < .3 && Math.abs(e[2] - (q[1] + q[3]) / 2) < .3)) continue
  if (clear < .99) say('door blocked', q, `a wall fills ${pct(1 - clear)} of this doorway`)
  if (share(c, high.solid) < .97) say('wall above door missing', q, 'nothing over the doorway at 2.28 m')
  const a = share(c, (x, z) => Math.abs(mid.level(x, z) - y) < .02)
  if (a < .97) say('door threshold', q, `the floor in this doorway is not level with the storey (${pct(1 - a)} is off)`)
 }
 for (const w of F.win) {
  const q = rectOf(w), wide = w[4] - w[3], t = w[2] - w[1]
  if (stairWell((q[0] + q[2]) / 2, (q[1] + q[3]) / 2)) continue
  const open = wide < 1 ? slit : mid, faces = [.18, .5, .82].map(s => {const c = w[1] + t * s; return share(rectOf([w[0], c - .01, c + .01, w[3] + .06, w[4] - .06]), (x, z) => !open.solid(x, z))})
  // Glass and bars stand in the middle of a wall, so one free line along the opening is enough.
  if (Math.max(...faces) < .97) say('window blocked', q, `only ${pct(Math.max(...faces))} of this window is open`)
  if (share(core(w, .05), low.solid) < .97) say('window sill missing', q, 'no wall under this window')
  if (share(core(w, .05), top.solid) < .97) say('window head missing', q, 'no wall above this window')
 }
 // Room sizes are measured only where the plan has a plain wall at that place, not at a window, a door or an open side.
 const inAny = (list, x, z, e) => list.some(q => x > q[0] - e && x < q[2] + e && z > q[1] - e && z < q[3] + e), wallRects = F.walls.filter(w => !w[5]).map(rectOf), openings = [...F.win, ...F.doors].map(rectOf), plain = (x, z) => inAny(wallRects, x, z, 0) && !inAny(openings, x, z, .2)
 let measured = 0
 for (const r of rooms) {
  const [x0, z0, x1, z1] = r.clear, X = (x0 + x1) / 2, Z = (z0 + z1) / 2, name = r.id
  // Carved panels and door frames stand up to 12 cm in front of a wall.
  const free = inset(r.clear, Math.min(.12, Math.min(x1 - x0, z1 - z0) / 4)), empty = share(free, (x, z) => !mid.solid(x, z) || r.stairs || arcade(x, z)); if (empty < .995) say('something stands in the room', r.clear, `${name}: a wall or pillar takes ${pct(1 - empty)} of it`)
  if (!r.stairs) {
   const level = share(free, (x, z) => arcade(x, z) || brink(x, z) || Math.abs(mid.level(x, z) - y) < .02 || mid.level(x, z) - y > .02 && mid.level(x, z) - y < 1); if (level < .99) say('floor level', r.clear, `${name}: ${pct(1 - level)} of the floor is not at +${y.toFixed(2)} m`)
   const seen = []; for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) {const v = over.level(x0 + (x1 - x0) * i / 12, z0 + (z1 - z0) * j / 12); seen.push(isNaN(v) ? 99 : v - y)} seen.sort((p, q) => p - q)
   const h = seen[seen.length >> 1]; const want = R.clearHeight + (high15(X, Z) ? extra : 0); if (Math.abs(h - want) > .02) say('ceiling height', r.clear, `${name}: ${h > 50 ? 'no ceiling' : h.toFixed(2) + ' m'}, expected ${want.toFixed(2)} m`)
  }
  // Clear width and depth: from the middle outwards on 15 lines each way, to the first solid thing near the expected wall.
  for (const [ax, lo, hi, a, c, from] of [['width', x0, x1, z0, z1, X], ['depth', z0, z1, x0, x1, Z]]) {
   const ends = [lo, hi].map((want, side) => {const got = []; for (let i = 0; i < 25; i++) {const v = a + (c - a) * (i + .5) / 25, back = want + (side ? .05 : -.05); if (!(ax === 'width' ? plain(back, v) : plain(v, back))) continue; for (let s = -.15; s < .25; s += .005) {const u = want + (side ? s : -s); if (ax === 'width' ? mid.solid(u, v) : mid.solid(v, u)) {got.push(u); break}}} got.sort((p, q) => p - q); return got.length > 2 ? got[got.length >> 1] : null})
   const [p, q] = ends; if (p === null || q === null) {if (!r.open?.includes(ax)) say('room is not closed', r.clear, `${name}: no wall found on the ${ax === 'width' ? (p === null ? 'left' : 'right') : (p === null ? 'back' : 'front')}`); continue}
   measured++; if (Math.abs(q - p - (hi - lo)) > R.tolerance || Math.abs(p - lo) > R.tolerance || Math.abs(q - hi) > R.tolerance) say('room size', r.clear, `${name}: ${ax} is ${(q - p).toFixed(2)} m in the model, ${(hi - lo).toFixed(2)} m on the plan`)
  }
 }
 // Anything solid where the plan has nothing.
 const known = [...F.walls.map(rectOf), ...F.doors.map(rectOf), ...F.duct, ...lifts.map(l => l.slice(1, 5)), ...stairs.map(s => s.head), ...(b === up.building ? up.steps.filter(s => s[0] === f).map(([, x0, x1, z0, z1]) => [x0, z0, x1, z1]) : [])].map(q => inset(q, -.08))
 const lines = F.edges.filter(e => !e[5]).map(e => [Math.min(e[0], e[2]) - .6, Math.min(e[1], e[3]) - .6, Math.max(e[0], e[2]) + .6, Math.max(e[1], e[3]) + .6]), lot = new Map()
 for (const p of F.plan) for (let x = p[0] + .02; x < p[2]; x += .04) for (let z = p[1] + .02; z < p[3]; z += .04) {if (!mid.solid(x, z) || arcade(x, z) || known.some(q => x > q[0] && x < q[2] && z > q[1] && z < q[3]) || lines.some(q => x > q[0] && x < q[2] && z > q[1] && z < q[3])) continue; const g = Math.floor(x) + ',' + Math.floor(z); lot.set(g, (lot.get(g) ?? 0) + 1)}
 for (const [g, n] of lot) if (n > 6) {const [x, z] = g.split(',').map(Number); say('not on the plan', [x, z, x + 1, z + 1], `something solid at 1.3 m that the plan does not have (${(n * 16)} cm2)`)}
 // Staircases: every tread at its height, depth and width.
 for (const s of stairs) {
  const n = R.risers / 2, P = (l, t) => s.ax ? [l, t] : [t, l], where = s.head
  for (const [part, start] of [['a', s.a], ['d', s.d]]) for (let i = 1; i < n; i++) for (const e of [.04, .125, .21]) for (const l of [start[0] + .2, (start[0] + start[1]) / 2, start[1] - .2]) {
   const [x, z] = P(l, start[2] + s.s * ((i - 1) * R.tread + e)), want = y + (part === 'a' ? i : R.risers - i) * R.riser, got = stairTop.level(x, z)
   if (!(Math.abs(got - want) < .012)) {say('stair tread', where, `flight ${part}, tread ${i}: ${isNaN(got) ? 'nothing' : '+' + got.toFixed(2)} instead of +${want.toFixed(2)}`); i = n; break}
  }
  const m = (s.a[2] + s.s * (n - 1) * R.tread + s.end) / 2; for (const l of [(s.a[0] + s.a[1]) / 2, (s.d[0] + s.d[1]) / 2]) {const got = stairTop.level(...P(l, m)); if (!(Math.abs(got - y - R.riser * n) < .012)) say('stair landing', where, `at ${isNaN(got) ? 'nothing' : '+' + got.toFixed(2)}, expected +${(y + R.riser * n).toFixed(2)}`)}
 }
 for (const [, x0, z0, x1, z1] of lifts) if (share([x0 + .2, z0 + .2, x1 - .2, z1 - .2], (x, z) => !mid.solid(x, z)) < .99) say('lift shaft', [x0, z0, x1, z1], 'the shaft is not free')
 let url = null
 if (picture) {const c = document.createElement('canvas'), q = 2; c.width = Math.floor(mid.W / q); c.height = Math.floor(mid.H / q); const g = c.getContext('2d'), m = g.createImageData(c.width, c.height); for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) {const x = rect[0] + (i * q + .5) * .02, z = rect[1] + (j * q + .5) * .02, v = mid.solid(x, z) ? 0 : low.solid(x, z) ? 150 : 255, o = (j * c.width + i) * 4; m.data[o] = m.data[o + 1] = m.data[o + 2] = v; m.data[o + 3] = 255} g.putImageData(m, 0, 0); g.strokeStyle = '#e00'; g.lineWidth = 3; for (const p of out) {const [a, d, u, w] = p.where.map((v, i) => (v - rect[i % 2]) * 50 / q); g.strokeRect(a - 6, d - 6, u - a + 12, w - d + 12)} url = c.toDataURL('image/png')}
 return {out, url, checked: {walls: F.walls.length, doors: F.doors.length, windows: F.win.length, rooms: rooms.length, stairs: stairs.length, lifts: lifts.length, 'room widths and depths': measured}}
}

const browser = await launch(); let failed = 0
try {
 const {page, errors} = await openScene(browser, resolveFile(args[0]), {width: 600, height: 400})
 await page.evaluate(() => document.getElementById('walk').click()); await page.evaluate(installSection)
 for (const [floor, F] of Object.entries(plan.floors)) {
  const b = floor[0], r = await page.evaluate(measure, {floor, F, stairs: plan.stairs.filter(s => s.b === b), lifts: plan.lifts.filter(l => l[0] === b), rooms: rooms.filter(q => q.floor === floor), R: rules, picture: !!pictures})
  if (r.url) {fs.mkdirSync(pictures, {recursive: true}); fs.writeFileSync(`${pictures}/${floor}.png`, Buffer.from(r.url.split(',')[1], 'base64'))}
  const list = Object.entries(r.checked).map(([k, v]) => `${v} ${k}`).join(', ')
  console.log(`${rules.names[floor]}: ${list}. ${r.out.length ? r.out.length + ' problems' : 'All as planned'}`)
  for (const p of r.out) console.log(`  ${p.what} at x ${p.where[0]}..${p.where[2]}, z ${p.where[1]}..${p.where[3]}: ${p.text}`)
  failed += r.out.length
 }
 for (const e of errors) {console.log('page error:', e); failed++}
} finally {await browser.close()}
if (failed) {console.log(`\nModel test failed: ${failed} problems. The model must follow the plan. Fix the model, not the test.`); process.exit(1)}
console.log('Model passed')
