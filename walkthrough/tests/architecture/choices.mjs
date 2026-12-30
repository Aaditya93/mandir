// What the client asked for on top of the architect's plan, measured in cuts through the finished 3D model, so that no change undoes it by accident.
// The wanted numbers are in choices.json. model.mjs checks the plan; this checks the ship, the roof, the bridges, the gates and the rest.
// Usage: node tests/architecture/choices.mjs [file.html] [--self-test]   (default file: exports/Paras Vatika - preview.html)
// --self-test then breaks the model in the page (raises the deck, removes a shrine, shrinks a name plate, repaints the ship) and expects this test to notice.
import fs from 'node:fs'
import {checkWritten, checkSpans} from './written.mjs'
import {measureBuilding} from '../../tools/measure-building.mjs'
import {launch, openScene, resolveFile} from '../helpers.mjs'
import {installSection} from './section.mjs'
import {GATE, ROAD_GATE, DOOR, ENTRY, BOWSTAIR, APPROACH, BRIDGE, HOLD, SHIP, RISE} from '../../src/carved/carve.mjs'
const json = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url)))
// The rooms people live, work, teach or are treated in, by name: each needs furniture of its own.
const lived = json('rooms.json').rooms.filter(r => /^(gochari room|vaiyavach|sadhu|sadhvi|wellness room|(east|north|south) wellness room|opd|doctors room|(fe)?male treatment (room )?\d$|medical shop$|meditation|naturotherapy|bhojnalay|kitchen$|storage|office$|gyan shala$|computer classroom$|knitting and weaving room$|playschool$|vividhalakshi|changing room|reception|waiting)/i.test(r.name)).map(r => [r.id, r.floor, ...r.clear])
const args = process.argv.slice(2), self = args.indexOf('--self-test') >= 0, file = args.find(a => !a.startsWith('--'))
const plan = json('../../src/carved/plan.json'), {choices} = json('choices.json')
// Where the Rayan tree stands on the roof (RAYAN in src/carved/rayan.js). Like GATE, it only says where to look.
const TREE = {x: -20.55, z: -14.45}

// Runs in the page. GATE, DOOR, ENTRY, BOWSTAIR and HOLD only say where to look (the ship's door, the mandir's side door, the path of the stair, its walls); every value returned is read from the model.
// SHIP is how far the ship stands from where it was first drawn: x + SHIP is a place on the ship as first drawn.
// RISE is how high the rock under the ship is: y + RISE is a height on the ship over its own foot. The height of the rock itself is measured (ship-rock).
async function measure({plan, GATE, ROAD_GATE, DOOR, ENTRY, BOWSTAIR, APPROACH, BRIDGE, HOLD, TREE, SHIP, RISE, lived, named}) {
 const PORT = DOOR.x
 const {T, scene, rooms} = viewModel(), furniture = new Set(rooms.map(r => r.group)), out = {}
 const round = v => typeof v === 'number' ? +v.toFixed(3) : v
 const put = (id, o) => out[id] = Object.fromEntries(Object.entries(o).map(([k, v]) => [k, round(v)]))
 const cut = (r, y, o) => section.cut(r, y, o), mode = list => {const n = new Map(); for (const v of list) {const k = Math.round(v * 200) / 200; n.set(k, (n.get(k) ?? 0) + 1)} return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? NaN}
 const range = (a, b, s) => Array.from({length: Math.max(0, Math.floor((b - a) / s + 1e-6) + 1)}, (_, i) => a + i * s)
 const points = ([x0, z0, x1, z1], s) => range(x0 + s / 2, x1 - s / 2, s).flatMap(x => range(z0 + s / 2, z1 - s / 2, s).map(z => [x, z]))
 // Cells that hold `test`, joined into pieces: [{n, x0, z0, x1, z1, cells}].
 const pieces = ([x0, z0, x1, z1], s, test) => {
  const W = Math.round((x1 - x0) / s), H = Math.round((z1 - z0) / s), on = new Uint8Array(W * H), found = []
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) on[j * W + i] = test(x0 + (i + .5) * s, z0 + (j + .5) * s) ? 1 : 0
  for (let k = 0; k < W * H; k++) {
   if (!on[k]) continue
   const todo = [k], p = {cells: []}; on[k] = 0
   while (todo.length) {const q = todo.pop(), i = q % W, j = (q - i) / W; p.cells.push([x0 + (i + .5) * s, z0 + (j + .5) * s]); for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (a >= 0 && b >= 0 && a < W && b < H && on[b * W + a]) {on[b * W + a] = 0; todo.push(b * W + a)}}
   const X = p.cells.map(c => c[0]), Z = p.cells.map(c => c[1]); p.n = p.cells.length; p.x0 = Math.min(...X) - s / 2; p.x1 = Math.max(...X) + s / 2; p.z0 = Math.min(...Z) - s / 2; p.z1 = Math.max(...Z) + s / 2; found.push(p)
  }
  return found
 }
 const extent = list => ({x0: Math.min(...list.map(q => q[0])), z0: Math.min(...list.map(q => q[1])), x1: Math.max(...list.map(q => q[2])), z1: Math.max(...list.map(q => q[3]))})
 const floorLevel = (rect, y) => {const c = cut(rect, y, {reach: 2, step: .05}); return mode(points(rect, .25).map(([x, z]) => c.level(x, z)).filter(v => !isNaN(v)))}

 // Storeys: the surface seen from above over each building's roof.
 const roofOf = b => {const list = plan[b].roof, e = extent(list), c = cut([e.x0, e.z0, e.x1, e.z1], 14, {reach: 13, step: .1}); return mode(list.flatMap(q => points(q, .4)).map(([x, z]) => c.level(x, z)).filter(v => !isNaN(v)))}
 const roof = roofOf('w'), gardenRoof = roofOf('e'), ground = .45, storey = 3.6
 put('storeys', {ringRoof: roof, ringStoreys: Math.round((roof - ground) / storey), gardenRoof, gardenStoreys: Math.round((gardenRoof - ground) / storey)})
 const deck = floorLevel([33 + SHIP, -5, 42 + SHIP, 5], roof + RISE + 1), sill = RISE + .17 * 4 * (deck - RISE) / 8.16 // the floor behind the ship's door
 put('deck-level', {deck, roof: floorLevel([-10, -20, 40, -15], roof + 1), deckAboveRoof: deck - roof})

 // The roof of the block with storeys of 15 ft.
 const blockRoof = floorLevel([49, -20, 57, 5], roof + 3.4)

 // The ship: everything between .6 and 6 m that hangs together round its middle, without the walkway to the gate.
 const shipCut = cut([-2.5, -12, 47, 12], RISE + 6, {reach: 5.4, step: .04}), outer = 2.4, gang = (x, z) => Math.abs(x - PORT) < 2 && z > 7.9 || Math.abs(x - PORT) < outer + .3 && z > APPROACH.z1 + .06 // the way in and the staircase outside
 const ship = pieces([-2.5, -12, 47, 12], .08, (x, z) => !gang(x, z) && x > -1.5 && x < 46 && Math.abs(z) < 9.6 && (shipCut.solid(x, z) || shipCut.level(x, z) > RISE + .65)).sort((a, b) => b.n - a.n)[0]
 put('ship-footprint', {west: ship.x0, east: ship.x1, north: ship.z0, south: ship.z1})

 // The stair inside the ship: walk it from the hall of the lower mandir to the deck and read the floor under every step.
 {
  const rect = [ENTRY.x - 1.9, -3.2, Math.max(BOWSTAIR.out, BOWSTAIR.far) + 1, 11.2], cuts = new Map()
  // Upwards it takes in what begins within 4 m, far more than a head needs: a carved figure on the deck above has a skin that is open in places, and the place under it would count as solid.
  const at = (y, up) => {const k = (up ? 'u' : 'd') + y.toFixed(2); if (!cuts.has(k)) cuts.set(k, cut(rect, y, {up, reach: up ? 4 : 1.2})); return cuts.get(k)}
  // From the hall through the mandir's side door, up along the hull over a level stretch, round on the landing at the bow, back up beside the second room, through the passage over the first flight, and along the railing to the deck, towards the bow.
  const aisle = (HOLD.mouth[0] + HOLD.mouth[1]) / 2, lane = (BOWSTAIR.side[0] + BOWSTAIR.side[1]) / 2, near = (BOWSTAIR.top1 + BOWSTAIR.far) / 2, nook = (BOWSTAIR.cross + BOWSTAIR.land1) / 2, tight = 5.5, last = BOWSTAIR.west + .72
  // The last flight is curved round (cx, cz), along the ship's railing: `on` gives the place s metres up along its middle line and o metres to the side, with the direction across the way.
  const {cx, cz, r: bend, a0, dir, length: rise16, half: gap} = BOWSTAIR.well, on = (s, o = 0) => {const a = a0 + dir * s / bend; return [cx + (bend + o) * Math.sin(a), cz + (bend + o) * Math.cos(a), Math.sin(a), Math.cos(a)]}
  const stops = [[ENTRY.x, 3.6], [ENTRY.x, aisle], [near, aisle], [near, lane], [nook, lane], [nook, tight], [last, tight], [last, on(-.3)[1]], on(-.3).slice(0, 2)]
  // Each point with the direction across the way (sx along x, sz along z), so that the places beside it are checked too. On the flights sz says which way they climb.
  const path = stops.slice(1).flatMap(([c, d], i) => {const [a, b] = stops[i], l = Math.hypot(c - a, d - b); return range(0, l, .04).map(t => [a + (c - a) * t / l, b + (d - b) * t / l, ...(Math.abs(c - a) > Math.abs(d - b) ? [0, Math.sign(c - a)] : [1, 0])])}).concat(range(-.3, rise16 + .8, .04).map(s => {const p = on(s); return [p[0], p[1], p[2], dir * p[3], true]}))
  let h = sill, headroom = 99, stuck = null, risers = [], gone = 0, before = path[0], first = null, travel = 0 // travel: metres walked inside, from the first step to the last
  const treads = []
  for (const [x, z, sx, sz, last] of path) {
   gone += Math.hypot(x - before[0], z - before[1]); before = [x, z]
   const v = at(Math.ceil((h + .3) * 20) / 20, false).level(x, z)
   if (isNaN(v) || v - h > .24 || h - v > .05) {if (v - h > .24 || h - v > .05) stuck ??= [x, z, v]; continue}
   if (v - h > .1) {first ??= gone; travel = gone - first; risers.push(v - h); h = v; treads.push([x + .14 * sz, z - (last ? .14 * sx : 0), h, sx, sz, last])} else h = Math.max(h, v)
   const c = at(Math.ceil((h + .3) * 20) / 20, true)
   for (const o of [-.45, 0, .45]) {const u = c.solid(x + o * sx, z + o * sz) ? .3 : c.level(x + o * sx, z + o * sz) - h; if (u < headroom) headroom = u}
  }
  // Clear width between whatever stands beside the treads, at hand, hip and head height, on a few treads of each flight.
  let width = 9, lastWidth = 9
  for (const [x, z, h2, sx, sz, last] of treads.filter(t => t[4] && t[2] > RISE + 1 && t[2] < deck - .9).filter((_, i) => i % 5 === 2)) {
   // Looking down from 1.75 m over a tread, the first thing seen must be the tread itself. A handrail or a wall is seen first where it stands.
   // Across the way: along z on the straight flights, and square to the curve on the last one.
   const strip = [x - .5, z - 1.6, x + .5, z + 1.6], seen = cut(strip, h2 + 1.75, {reach: 2})
   const free = v => {const p = x + v * sx, q = z + v * Math.abs(sz); return !seen.solid(p, q) && Math.abs(seen.level(p, q) - h2) < .03}
   let a = 0, b = 0; while (a > -1.55 && free(a - .01)) a -= .01; while (b < 1.55 && free(b + .01)) b += .01
   if (last) lastWidth = Math.min(lastWidth, b - a); else width = Math.min(width, b - a)
  }
  // The opening in the deck, looked at from above: how far its middle is from the middle of the ship.
  const above = cut([BOWSTAIR.open - .6, 3.2, BOWSTAIR.out + .6, 8.6], deck + .06, {reach: .4}), shaft = s => {const free = o => {const [x, z] = on(s, o); return isNaN(above.level(x, z)) && !above.solid(x, z)}; let a = 0, b = 0; while (a > -1.6 && free(a - .01)) a -= .01; while (b < 1.6 && free(b + .01)) b += .01; return [a, b]}, wide = shaft(rise16 / 2), broad = shaft(1) // where the handrails are still under the deck
  // The marble edge of the opening, 5 cm wide, meets the foot of the ship's railing all the way: whatever of the deck shows between the two, from the open end to the bow end, at the height of the screens. And how far the flight turns.
  const rails = cut([BOWSTAIR.open - .6, 3.2, BOWSTAIR.out + .6, 8.8], deck + .16, {reach: .2, step: .01}), bare = Math.max(...range(.3, rise16 - .2, .3).map(s => {let run = 0, most = 0; for (const o of range(gap + .05, gap + .25, .005)) {const [x, z] = on(s, o); run = rails.solid(x, z) || rails.level(x, z) > deck + .05 ? 0 : run + .005; most = Math.max(most, run)} return most}))
  const mids = [.4, rise16 / 2, rise16 - .4].map(s => {const w = shaft(s), o = (w[0] + w.at(-1)) / 2; return [...on(s, o), o]}), way = (p, q) => Math.atan2(p[1] - q[1], q[0] - p[0]) * 180 / Math.PI
  put('stair-on-railing', {gap: bare, turned: 2 * (way(mids[1], mids[2]) - way(mids[0], mids[1])), stray: Math.max(...mids.map(m => Math.abs(m[4])))})
  put('ship-stair', {travel, openingAt: on(rise16 / 2, (wide[0] + wide.at(-1)) / 2)[1], openingWidth: broad[1] - broad[0], topAt: treads.at(-1)?.[0], footAt: treads[0]?.[0] - .14, risers: risers.length, top: h, clearWidth: width, lastWidth, facing: Math.sign(treads.at(-1)?.[4]), headroom})
  // The door in the hull, seen from the walkway.
  const f = sill, door = [PORT - 2, 7.3, PORT + 2, 8.1], slices = range(.15, 2.15, .2).map(k => cut(door, f + k, {reach: .1}))
  let w = 9
  for (const z of range(7.32, 8.08, .04)) {const free = x => !slices.some(c => c.solid(x, z)); let a = PORT, b = PORT; while (a > PORT - 1.9 && free(a - .01)) a -= .01; while (b < PORT + 1.9 && free(b + .01)) b += .01; w = Math.min(w, b - a)}
  const over = cut(door, f + .3, {up: true, reach: 6})
  const mid = (() => {const free = x => !slices.some(c => c.solid(x, 7.7)); let a = PORT, b = PORT; while (free(a - .01) && a > PORT - 1.9) a -= .01; while (free(b + .01) && b < PORT + 1.9) b += .01; return (a + b) / 2})()
  put('hull-door', {middle: mid, fromGate: mid - ROAD_GATE, clearWidth: w, clearHeight: Math.min(...points([PORT - .8, 7.3, PORT + .8, 8.1], .1).map(([x, z]) => over.solid(x, z) ? .3 : over.level(x, z) - f))})
 }

 // The staircase outside: walked down from the sill of the ship's door, straight towards the main gate, to the ground.
 {
  // The flight is curved: `on` gives the place so many metres down along its middle line and to the side of it, `beside` the reverse.
  const {z1: z0, half, radius, cx} = APPROACH, on = (s, off = 0) => [cx - (radius + off) * Math.cos(s / radius), z0 + (radius + off) * Math.sin(s / radius)], beside = (x, z) => Math.abs(Math.hypot(cx - x, z - z0) - radius), seen = new Map(), at = y => {const k = y.toFixed(1); if (!seen.has(k)) seen.set(k, cut([PORT - 1.4, z0 - .1, PORT + 5, 18], +k + .4, {reach: 1.2})); return seen.get(k)}
  let h = sill, n = 0, most = 0, width = 9, foot = NaN, turned = 0
  for (const s of range(-.1, 6.6, .04)) {const [x, z] = s < 0 ? [PORT, z0 + s] : on(s), v = at(h).level(x, z); if (isNaN(v)) {h = NaN; break} if (h - v > .05) {n++; most = Math.max(most, h - v); foot = s; turned = Math.atan2(z - z0, cx - x) * 180 / Math.PI; if (n % 6 === 3) {const c = at(v + .5), free = off => {const q = on(s + .06, off); return !c.solid(...q) && Math.abs(c.level(...q) - v) < .05}; let a = 0, b = 0; while (a > -1.4 && free(a - .01)) a -= .01; while (b < 1.4 && free(b + .01)) b += .01; width = Math.min(width, b - a)}; h = v}}
  // Nothing is left of the flights along the ship, on either side, under the branches of the trees.
  const along = [-1, 1].map(s => {const r = [PORT + s * (outer + .3), PORT + s * (outer + 7)].sort((a, b) => a - b), c = cut([r[0], z0, r[1], 10.8], 3.4, {reach: 3.2, step: .05}); return points([r[0], z0 + .3, r[1], 10.4], .2).filter(([x, z]) => c.solid(x, z) || c.level(x, z) > .75).length})
  // No landing before the door: beside the flight, in front of the frame of the door, nothing stands as high as a floor there or its posts.
  const landing = [-1, 1].map(s => {const r = [PORT + s * (half + .15), PORT + s * (outer + .3)].sort((a, b) => a - b), c = cut([r[0], z0, r[1], 11], sill + .3, {reach: 3.2, step: .05}); return points([r[0], z0 + .3, r[1], 10.6], .1).filter(([x, z]) => beside(x, z) > half + .15 && (c.solid(x, z) || c.level(x, z) > .75)).length}).reduce((a, b) => a + b)
  // The two lamp pillars behind the main gate and the garlands between them are gone.
  {const r = [GATE - 4.3, 15, GATE + 4.3, 16], c = cut(r, 7, {reach: 7.2, step: .05}); put('open-forecourt', {standing: points(r, .1).filter(([x, z]) => c.solid(x, z) || c.level(x, z) > .5).length})}
  put('outside-stair', {risers: n, foot: Math.abs(h), footAt: foot, turned, highestStep: most, clearWidth: width, alongShip: along[0] + along[1], landing})
  // Its look: the inlay is one piece with two triangles for each riser; the railing and the handrail are one piece on each side.
  {const seen = {'stair inlay': 0, 'stair iron': 0, 'stair gold': 0, 'stair handrail': 0}; let inlaid = 0, s0 = 99, s1 = -99; const m = new T.Matrix4()
   scene.traverse(o => {const k = o.geometry?.userData.part; if (!o.isInstancedMesh || !(k in seen) || !o.visible) return; for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, m); m.premultiply(o.matrixWorld); seen[k]++; if (k === 'stair inlay') {inlaid += o.geometry.attributes.position.count / 6; const p = o.geometry.attributes.position, q = new T.Vector3(); for (let j = 0; j < p.count; j++) {q.fromBufferAttribute(p, j).applyMatrix4(m); const s = Math.atan2(q.z - z0, cx - q.x) * radius; s0 = Math.min(s0, s); s1 = Math.max(s1, s)}}}})
   put('stair-look', {inlaid, length: s1 - s0, iron: seen['stair iron'], gold: seen['stair gold'], handrails: seen['stair handrail']})}
 }

 // Shrines: the raised floors on the roof (the cross of the sanctum and its three porches), and the steps of each.
 {
  const FLOOR = .6, e = extent(plan.w.roof), rect = [e.x0 - 1, e.z0 - 1, e.x1 + 1, e.z1 + 1], floors = cut(rect, roof + 1.05, {reach: .9, step: .04})
  const found = pieces(rect, .08, (x, z) => !(x > 0 && x < 45.72 && Math.abs(z) < 9.2) && x < 44.8 && (Math.abs(floors.level(x, z) - roof - FLOOR) < .02 || floors.solid(x, z))).filter(p => p.n * .0064 > 9 && p.x1 - p.x0 < 8 && p.z1 - p.z0 < 8 && points([p.x0, p.z0, p.x1, p.z1], .1).filter(([x, z]) => Math.abs(floors.level(x, z) - roof - FLOOR) < .02).length * .01 > 5)
  // The same search on the roof of the 15 ft block, which has to stay empty. The rail round that roof has the same height but is far larger than a shrine.
  const high = cut([44.8, e.z0 - 1, e.x1 + 1, e.z1 + 1], blockRoof + 1.05, {reach: .9, step: .04}), onBlock = pieces([44.8, e.z0 - 1, e.x1 + 1, e.z1 + 1], .08, (x, z) => Math.abs(high.level(x, z) - blockRoof - FLOOR) < .02).filter(p => p.n * .0064 > 5 && p.x1 - p.x0 < 8 && p.z1 - p.z0 < 8).length
  const worst = (list, want) => list.length ? list.reduce((a, b) => Math.abs(b - want) > Math.abs(a - want) ? b : a) : NaN
  const widths = [], depths = [], steps = [], plinths = [], fronts = [], sculpture = new Map(), stone = {rock: 0}, one = new T.Matrix4(), spot = new T.Vector3()
  // Carved parts carry a name (userData.part); each belongs to the shrine it stands on. Rock is counted anywhere on the roof.
  const near = (x, z) => found.findIndex(p => x > p.x0 - 1.2 && x < p.x1 + 1.2 && z > p.z0 - 1.2 && z < p.z1 + 1.2)
  scene.traverse(o => {
   if (!o.isMesh || furniture.has(o.parent)) return
   const {part} = o.geometry.userData, rocky = o.material.userData.rock || o.material.userData.hill || o.material.userData.looseRock
   if (!part && !rocky) return
   for (let i = 0; i < (o.isInstancedMesh ? o.instanceMatrix.count : 1); i++) {
    if (o.isInstancedMesh) o.getMatrixAt(i, one); else one.identity()
    spot.setFromMatrixPosition(one.premultiply(o.matrixWorld)); if (spot.y < roof - .2 || spot.y > roof + 12) continue
    if (rocky) {stone.rock++; continue}
    const k = near(spot.x, spot.z) + ' ' + part; sculpture.set(k, (sculpture.get(k) ?? 0) + 1)
   }})
  const each = part => found.map((_, i) => sculpture.get(i + ' ' + part) ?? 0), pillars = []
  for (const p of found) {
   const X = (p.x0 + p.x1) / 2, Z = (p.z0 + p.z1) / 2, far = 5, around = [X - far, Z - far, X + far, Z + far], levels = cut(around, roof + FLOOR + .05, {reach: FLOOR + .03})
   // The front is the side the steps go down.
   const count = d => {const seen = new Set(); for (const t of range(1.2, far - .3, .02)) {const v = levels.level(X + d[0] * t, Z + d[1] * t) - roof; if (v > .1 && v < FLOOR - .05) seen.add(Math.round(v / .15))} return seen.size}
   const front = [[0, 1], [1, 0], [0, -1], [-1, 0]].map(d => [d, count(d)]).sort((a, b) => b[1] - a[1])[0], [fx] = front[0]
   fronts.push(front[0]); steps.push(front[1]); widths.push(fx ? p.z1 - p.z0 : p.x1 - p.x0); depths.push(fx ? p.x1 - p.x0 : p.z1 - p.z0); plinths.push(floors.level(X + front[0][0], Z + front[0][1]) - roof)
   // The free pillars, cut at half their height: small separate pieces, away from the walls of the sanctum.
   const mid = cut(around, roof + 1.95, {reach: .1}); pillars.push(pieces([p.x0 - .1, p.z0 - .1, p.x1 + .1, p.z1 + .1], .04, (x, z) => mid.solid(x, z)).filter(q => q.x1 - q.x0 > .24 && q.x1 - q.x0 < .4 && q.z1 - q.z0 > .24 && q.z1 - q.z0 < .4).length)
  }
  put('shrines', {count: found.length + onBlock, width: worst(widths, 5.7), depth: worst(depths, 4.3), steps: worst(steps, 3), plinth: worst(plinths, .6)})
  put('shrine-design', {pillars: worst(pillars, 6), elephants: worst(each('elephant'), 6), gables: worst(each('gable'), 3), spires: worst(each('spire'), 18), height: worst(found.map(p => {const top = cut([p.x0, p.z0, p.x1, p.z1], roof + 14, {reach: 13, step: .04}); return Math.max(...points([p.x0, p.z0, p.x1, p.z1], .08).map(([x, z]) => top.level(x, z)).filter(v => !isNaN(v))) - roof}), 11)})
  put('no-shrine-rock', {found: stone.rock})
  const ray = new T.Raycaster(), hsl = {}, all = []; scene.traverse(o => {if (o.isMesh && !furniture.has(o.parent) && o.material.color && !o.material.transparent) all.push(o)})
  // The house roofs over the lifts and staircases: every one drawn, matched to the room it stands on, and no spire, ribbed stone or brass pot of the mandir over them.
  {
   const tops = [], b = new T.Box3(), t = new T.Matrix4(); scene.traverse(o => {if (!o.isInstancedMesh || o.geometry.userData.part !== 'houseRoof') return; o.geometry.computeBoundingBox(); for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, t); tops.push(b.clone().copy(o.geometry.boundingBox).applyMatrix4(t.premultiply(o.matrixWorld)))}})
   const over = rects => rects.filter(([x0, z0, x1, z1]) => tops.some(p => Math.abs((p.min.x + p.max.x - x0 - x1) / 2) < .05 && Math.abs((p.min.z + p.max.z - z0 - z1) / 2) < .05 && p.max.x - p.min.x > .85 * (x1 - x0) && p.max.z - p.min.z > .85 * (z1 - z0))).length
   // Turned pieces (pots, ribbed stones, finials) whose middle is over a room and above the foot of its roof.
   let turned = 0; const rooms = [...plan.lifts.map(l => l.slice(1, 5)), ...plan.stairs.map(s => s.head)], c = new T.Vector3()
   scene.traverse(o => {if (!o.isInstancedMesh || o.geometry.type !== 'LatheGeometry') return; o.geometry.computeBoundingBox(); for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, t); b.copy(o.geometry.boundingBox).applyMatrix4(t.premultiply(o.matrixWorld)).getCenter(c); if (rooms.some(([x0, z0, x1, z1]) => c.x > x0 && c.x < x1 && c.z > z0 && c.z < z1 && tops.some(p => p.min.x < c.x && p.max.x > c.x && p.min.z < c.z && p.max.z > c.z && c.y > p.min.y))) turned++}})
   put('house-roofs', {count: tops.length, turned, lifts: over(plan.lifts.map(l => l.slice(1, 5))), stairs: over(plan.stairs.map(s => s.head)), lowest: Math.min(...tops.map(p => p.max.y - p.min.y)), highest: Math.max(...tops.map(p => p.max.y - p.min.y))})
  }
  // The passage behind the ship's door: a pale stone ceiling.
  {
   const look = (from, to) => {const a = new T.Vector3(...from), d = new T.Vector3(...to).sub(a); ray.far = d.length() + .2; ray.set(a, d.normalize()); return ray.intersectObjects(all, false)[0]}
   const above = look([PORT, RISE + 1.7, 6.9], [PORT, RISE + 4, 6.9]), f = sill + 1.65
   // The lower mandir inside the hull: its size between the walls, the height of the ceiling beside the dome, and the idol.
   const reach = (from, [x, y, z]) => {const h = look(from, [from[0] + x, from[1] + y, from[2] + z]); return h ? h.distance : NaN}
   // The seven murtis made from pictures, each measured over all its solid sides. Places count from the left as one faces the wall of the idols.
   const made = Object.fromEntries(['nakoda', 'archer', 'padmavati', 'guru', 'guru-white', 'saraswati', 'bhairav'].map(n => [n, {layers: 0, box: new T.Box3()}]))
   const turn = b => Math.atan2((b.min.z + b.max.z) / 2, 14 - (b.min.x + b.max.x) / 2) // the way to look from the middle of the hall
   const inOrder = () => Object.entries(made).filter(([, m]) => m.layers).sort(([, a], [, b]) => turn(b.box) - turn(a.box)).map(([n]) => n).join(' ')
   const statue = [], one = new T.Box3(), t = new T.Matrix4(); scene.traverse(o => {if (made[o.userData.murti]) {const m = made[o.userData.murti]; if (!m.layers++) statue.push(m.box); m.box.expandByObject(o)} if (!o.isInstancedMesh || !o.material.userData.statue || furniture.has(o.parent)) return; o.geometry.computeBoundingBox(); for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, t); one.copy(o.geometry.boundingBox).applyMatrix4(t.premultiply(o.matrixWorld)); if (one.max.y < deck - 1 && one.min.y > RISE && Math.abs(one.min.z) < 8 && one.min.x > 1 && one.max.x < 44) statue.push(one.clone())}})
   // The idol itself is only drawn near by, so the sight line is tested instead: from the middle of the hall to its head, chest and hands, nothing in between.
   // The five on the back wall come first, the largest third; the ones on the side walls are told apart by their distance from that wall.
   const sides = statue.filter(s => (s.min.x + s.max.x) / 2 > 9.2 + SHIP), total = statue.length; for (const s of sides) statue.splice(statue.indexOf(s), 1)
   let sidesSeen = 0; for (const {min, max} of sides) {const p = [(min.x + max.x) / 2, min.y + .9 * (max.y - min.y), (min.z + max.z) / 2], h = look([12.6, f, 0], p); if (!h || h.object.material.userData.statue || h.object.userData.murti || Math.hypot(h.point.x - p[0], h.point.z - p[2]) < .3) sidesSeen++}
   statue.sort((a, b) => a.min.z - b.min.z); const tall = statue.map(s => s.max.y - s.min.y), midZ = statue.map(s => (s.min.z + s.max.z) / 2), midX = statue.map(s => (s.min.x + s.max.x) / 2)
   let seen = 0; for (const [i, {min, max}] of statue.entries()) for (const v of [.97, .6, .3]) {const h = look([12.6, f, 0], [midX[i], min.y + v * tall[i], midZ[i]]); if (!h || h.object.material.userData.statue || h.object.userData.murti || h.point.x < max.x) seen++}
   // The plate over the ship's door, seen from the forecourt just inside the main gate (nearer to the ship the landing of the staircase hides it) and from the road in front of the main gate, at its middle and its corners.
   const piers = [], signs = [], words = [], piece = new T.Box3(), q = new T.Matrix4(); let gateTop = 0, crown = 0, lintel = 0
   scene.traverse(o => {if (!o.isInstancedMesh || furniture.has(o.parent)) return; const sign = o.material.userData.sign === 'Mandir'; if (!sign && o.geometry.type !== 'BoxGeometry') return; o.geometry.computeBoundingBox(); for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, q); piece.copy(o.geometry.boundingBox).applyMatrix4(q.premultiply(o.matrixWorld)); if (sign) {signs.push(piece.clone()); words.push(o.material.userData.text)} else if (piece.max.y - piece.min.y > 3 && piece.min.y < RISE + .1 && piece.max.z > 8.7 && piece.max.z < 8.8 && Math.abs((piece.min.x + piece.max.x) / 2 - PORT) < 2.5) piers.push(Math.max(Math.abs(piece.min.x - PORT), Math.abs(piece.max.x - PORT))); else if (Math.abs((piece.min.x + piece.max.x) / 2 - PORT) < .05 && piece.max.z > 8.6 && piece.max.z < 9.1 && piece.max.x - piece.min.x > 3 && piece.max.x - piece.min.x < 6) {const w = piece.max.x - piece.min.x; gateTop = Math.max(gateTop, piece.max.y); if (piece.min.y > RISE + 4.8) crown = Math.max(crown, w); else if (piece.max.y < RISE + 4.2) lintel = Math.max(lintel, w)}}})
   {const b = signs[0]; let n = 0; if (b) for (const [X, y, z] of [[PORT, 1.65, 16], [ROAD_GATE, 1.65, 21]]) for (const [u, v] of [[.5, .5], [.04, .06], [.96, .06], [.04, .94], [.96, .94]]) {const e = [X, y, z], h = look(e, [b.min.x + u * (b.max.x - b.min.x), b.min.y + v * (b.max.y - b.min.y), b.max.z]); if (h && h.object.material.userData.sign === 'Mandir') n++}
    put('ship-door-plate', {count: signs.length, text: words[0], middle: b ? (b.min.x + b.max.x) / 2 : NaN, width: b ? b.max.x - b.min.x : NaN, height: b ? b.max.y - b.min.y : NaN, bottom: b ? b.min.y - RISE : NaN, outerPillars: piers.length, pillarsReach: Math.min(...piers), gateTop: gateTop - RISE, cornice: crown, lintel, seen: n})}
   put('ship-passage', {ceilingPale: !!above && above.object.material.color.getHSL(hsl, T.SRGBColorSpace).l > .8, ceilingHeight: above ? above.point.y - f + 1.65 : 0})
   const hall = [25.6 + SHIP, RISE + 2.3, 0]
   // Both halves of that end mirror each other: what stands on one side stands as far from the axis, and from the back wall, on the other.
   const mid = (b, k) => (b.min[k] + b.max[k]) / 2, AXIS = 0
   // The two on the sides stand flat against their walls: `offWall` is how far the back of each is from its wall, and `unevenBack` how much one half of its back stands further out than the other. `clear` is the open space between two neighbours, over their solid sides.
   const pts = n => {const l = [], p = new T.Vector3(); scene.traverse(o => {if (o.userData.murti === n) for (let i = 0; i < o.geometry.attributes.position.count; i++) {p.fromBufferAttribute(o.geometry.attributes.position, i).applyMatrix4(o.matrixWorld); l.push([p.x, p.z])}}); return l}
   const plan_ = Object.fromEntries(Object.keys(made).map(n => [n, pts(n)])), left = ['archer'], right = ['guru-white']
   const clear = (a, b) => {const thin = l => l.filter((_, i) => i % 7 === 0); let d = 9; for (const p of thin(plan_[a])) for (const q of thin(plan_[b])) d = Math.min(d, Math.hypot(p[0] - q[0], p[1] - q[1])); return d}
   // The side walls run from the wall of the idols outwards with the hull: `along` that wall, and `out` from it.
   const [wx, wz] = HOLD.room[1], [vx, vz] = HOLD.room[0], wl = Math.hypot(vx - wx, vz - wz), co = (vx - wx) / wl, si = (vz - wz) / wl
   const fromWall = n => plan_[n].map(([x, z]) => [(x - wx) * co + (Math.abs(z) - wz) * si, (x - wx) * si - (Math.abs(z) - wz) * co]), least = l => Math.min(...l.map(p => p[1]))
   const uneven = n => {const l = fromWall(n), us = l.map(p => p[0]), x = (Math.min(...us) + Math.max(...us)) / 2; return Math.abs(least(l.filter(p => p[0] < x)) - least(l.filter(p => p[0] >= x)))}
   const pair = (a, b) => [Math.abs((made[a].box.max.z + made[b].box.min.z) / 2 - AXIS), Math.abs(mid(made[a].box, 'x') - mid(made[b].box, 'x'))]
   const gaps = [['nakoda', 'padmavati'], ['bhairav', 'saraswati'], ['padmavati', 'guru'], ['guru', 'bhairav']].map(([a, b]) => made[a].box.min.z - made[b].box.max.z)
   // The altar reaches from wall to wall: its top is found by looking down just before the carved wall on either side.
   const altarEnds = [-1, 1].filter(s => {const h = look([9 + SHIP, f + .6, s * 4.55], [9 + SHIP, f - 1.65, s * 4.55]); return h && Math.abs(h.point.y - (f - 1.65) - 1.219) < .03}).length, altarTop = look([9.42 + SHIP, f + .6, 2.8], [9.42 + SHIP, f - 1.65, 2.8]), altarHeight = altarTop ? altarTop.point.y - (f - 1.65) : 0
   // The mandap of the main murti: its two front pillars, and how far its roof stands out from the back wall where the frames beside it have ended. Heights are from the mandir's own zero, .68 below the floor.
   const ahead = (y, z) => {const Y = f - 1.65 - .68 + y, h = look([11 + SHIP, Y, z], [7.8 + SHIP, Y, z]); return h ? h.point.x - 8 - SHIP : 0}
   const mandapPillars = [-1.12, 1.12].filter(z => {const v = ahead(2.9, z); return v > 1.2 && v < 1.5}).length
   {const out = [-2.895, 2.895].map(z => ahead(3.4, z)); put('murti-partitions', {count: out.filter(v => v > .4).length, standsOut: Math.min(...out)})}
   // One marble top under all the murtis of a mandir: from the front of the back wall's altar round both corners and past the shrines on the side walls, every 5 cm. `lowest` and `highest` are its height over the floor; a place without a top counts as 0.
   const topAlong = (path, floor, want) => {const hs = []; for (let i = 1; i < path.length; i++) {const [a, b] = [path[i - 1], path[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .05); for (let k = 0; k <= n; k++) {ray.far = 3; ray.set(new T.Vector3(a[0] + (b[0] - a[0]) * k / n, floor + 1.9, a[1] + (b[1] - a[1]) * k / n), new T.Vector3(0, -1, 0)); const h = ray.intersectObjects(all, false).map(q => q.point.y - floor).sort((p, q) => Math.abs(p - want) - Math.abs(q - want))[0]; hs.push(h !== undefined && Math.abs(h - want) < .1 ? h : 0)}} return [Math.min(...hs), Math.max(...hs)]}
   const round_ = s => {const on = (a, e) => [wx + a * co + e * si, s * (wz + a * si - e * co)]; return [[wx + 1.42, 0], [wx + 1.42, s * 3.9], on(1.258, .84), on(2.75, .84)]}
   const deckRound = s => [[10.99 + SHIP, 0], [10.99 + SHIP, s * 2.2], [13.2 + SHIP, s * 2.2]]
   const boatTop = [-1, 1].flatMap(s => topAlong(round_(s), f - 1.65, 1.219)), deckTop_ = [-1, 1].flatMap(s => topAlong(deckRound(s), deck + .66, .762))
   // The niches of the carved wall by their arches, and how far each murti beside the main one stands from the middle of its own.
   {const at = [], g = new T.Matrix4(), b = new T.Box3(); scene.traverse(o => {if (!o.isInstancedMesh || o.geometry.userData.part !== 'gokhla') return; o.geometry.computeBoundingBox(); for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, g); at.push(b.copy(o.geometry.boundingBox).applyMatrix4(g.premultiply(o.matrixWorld)).getCenter(new T.Vector3()))}})
    const own = []; scene.traverse(o => {const u = o.userData; if (u.sideMurti && o.material.vertexColors || u.murti === 'angi' || u.murti === 'parshva') {const q = own.find(q => q.n === u.murti); if (u.murti && q) q.expandByObject(o); else own.push(Object.assign(new T.Box3().setFromObject(o), {n: u.murti}))}}); for (const n in made) if (n !== 'guru') own.push(made[n].box)
    const off = own.map(q => {const c = q.getCenter(new T.Vector3()); return Math.min(...at.filter(p => p.y > c.y && p.y < c.y + 2).map(p => Math.hypot(p.x - c.x, p.z - c.z)))})
    put('murti-niches', {boat: at.filter(p => p.y < deck).length, deck: at.filter(p => p.y > deck).length, murtis: own.length, offMiddle: Math.max(...off)})}
   // The carved pillars of the niches near each back corner, by their tall panels of vines.
   {const near = [0, 0], g = new T.Matrix4(), at = new T.Vector3(), turn = new T.Quaternion(), size = new T.Vector3(); scene.traverse(o => {if (!o.isInstancedMesh || o.geometry.type !== 'BoxGeometry') return; for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, g); g.premultiply(o.matrixWorld).decompose(at, turn, size); if (size.y > 1 && size.y < 2.4 && size.x > .05 && size.x < .5 && size.z < .04 && at.y > f - 1.65 && at.y < f + 3 && Math.hypot(at.x - wx, Math.abs(at.z) - wz) < 1.15) near[at.z > 0 ? 0 : 1]++}}); put('corner-pillar', {left: near[0], right: near[1]})}
   put('one-marble-top', {boatLowest: Math.min(...boatTop), boatHighest: Math.max(...boatTop), deckLowest: Math.min(...deckTop_), deckHighest: Math.max(...deckTop_), beside: Math.max(clear('archer', 'nakoda'), clear('saraswati', 'guru-white'))})
   put('murti-places', {altarEnds, altarHeight, onBackWall: Object.values(made).filter(m => m.box.min.x < 8.4 + SHIP && Math.abs(mid(m.box, 'z') - AXIS) < 3.8).length, onEachSide: left.filter(n => mid(made[n].box, 'z') > .5).length === 1 && right.filter(n => mid(made[n].box, 'z') < -3.4).length === 1 ? 1 : 0, archerHeight: made.archer.box.max.y - made.archer.box.min.y, saraswatiHeight: made.saraswati.box.max.y - made.saraswati.box.min.y, guruWhiteHeight: made['guru-white'].box.max.y - made['guru-white'].box.min.y,
    offWall: Math.max(...[...left, ...right].map(n => least(fromWall(n)))), unevenBack: Math.max(...[...left, ...right].map(uneven)), between: Math.min(clear('archer', 'nakoda'), clear('saraswati', 'guru-white')), gapLeast: Math.min(...gaps), gapMost: Math.max(...gaps.slice(0, 2)), besideMain: Math.max(...gaps.slice(2)), mandapPillars, mandapRoof: ahead(4.95, 0), besideRoof: Math.max(ahead(4.4, 3), ahead(4.4, -3)),
    offMirror: Math.max(Math.abs(mid(made.guru.box, 'z') - AXIS), Math.abs((mid(made.padmavati.box, 'z') + mid(made.bhairav.box, 'z')) / 2 - AXIS), ...pair('archer', 'guru-white'), Math.abs((mid(made.nakoda.box, 'z') + mid(made.saraswati.box, 'z')) / 2 - AXIS))})
   // The width at the idols is measured outwards from either side of the mandap in the middle, which is 2.84 m wide.
   put('lower-mandir', {idols: total, fromLeft: inOrder(), bhairavHeight: made.bhairav.box.max.y - made.bhairav.box.min.y, nakodaHeight: made.nakoda.box.max.y - made.nakoda.box.min.y, onLeftWall: statue.length, onNorthSide: sides.filter(s => (s.min.z + s.max.z) / 2 < -3.5).length, onSouthSide: sides.filter(s => (s.min.z + s.max.z) / 2 > .5).length, smallSeen: sidesSeen, mainHeight: tall[2], sideHeights: Math.min(tall[1], tall[3]), sidesAlike: Math.abs(tall[1] - tall[3]) < .01, sameWall: Math.max(...midX) - Math.min(...midX), wallX: Math.min(...statue.map(s => s.min.x)), mainZ: midZ[2], spacing: Math.min(midZ[2] - midZ[1], midZ[3] - midZ[2]), outerSpacing: Math.min(midZ[1] - midZ[0], midZ[4] - midZ[3]), idolSeen: seen, length: reach([22 + SHIP, RISE + 4.33, 4.3], [-20, 0, 0]) + reach([22 + SHIP, RISE + 4.33, 4.3], [20, 0, 0]), depth: reach([14.22 + SHIP, RISE + 2.3, 0], [0, 0, -9]) + reach([14.22 + SHIP, RISE + 2.3, 0], [0, 0, 9]), depthBesidePassage: reach(hall, [0, 0, -9]) + reach(hall, [0, 0, 9]), widthAtIdols: 3.2 + reach([8.3 + SHIP, RISE + 4.4, 1.6], [0, 0, 9]) + reach([8.3 + SHIP, RISE + 4.4, -1.6], [0, 0, -9]), ceiling: reach([25.6 + SHIP, RISE + 2.3, -5.6], [0, 9, 0]) + reach([25.6 + SHIP, RISE + 2.3, -5.6], [0, -9, 0])})
   // The two rooms at the bow end: open floor of each at hip height, and their doors from the hall. Then the way to the stair: closed from the hall, with a passage of its own behind the mandir's side door. The south room is the way in: the passage of the ship's door is not counted with it.
   {
    const F = RISE + BOWSTAIR.low, eye = section.cut([27.6 + SHIP, -7, 39.6 + SHIP, 7], F + 1.2, {reach: 1.3, step: .025}), step = .05, open = (x, z) => !(z > DOOR.back && Math.abs(x - PORT) < DOOR.half + .2) && !eye.solid(x, z) && Math.abs(eye.level(x, z) - F) < .05
    const all_ = pieces([28.45 + SHIP, -6.6, 39.55 + SHIP, 7], step, open), at = (x, z) => all_.find(p => p.cells.some(c => Math.hypot(c[0] - x, c[1] - z) < .08)), parts = [...new Set([at(30 + SHIP, -2), at(30 + SHIP, 2)])].filter(Boolean)
    const door = s => {let n = 0; for (const z of s < 0 ? range(-5, -2.8, .01) : range(-1.45, 1.45, .01)) if (open(28.3 + SHIP, z)) n++; return n * .01}
    const areas = parts.map(p => p.n * step * step), tall = s => {const z = s < 0 ? -3 : 1.4; return reach([33.2 + SHIP, RISE + 2.3, z], [0, 9, 0]) + reach([33.2 + SHIP, RISE + 2.3, z], [0, -9, 0])} // the second lane of the stair lies beside the south room
    put('ship-rooms', {rooms: parts.length, smaller: Math.min(...areas), unequal: Math.max(...areas) - Math.min(...areas), door: door(-1), gate: door(1), gateOffCentre: (() => {const l = range(-1.45, 1.45, .01).filter(z => open(28.3 + SHIP, z)); return Math.abs(l[0] + l.at(-1)) / 2})(), ceiling: Math.min(tall(-1), tall(1)), eastOfIdols: Math.min(...parts.map(p => p.x0)) - Math.max(...Object.values(made).map(m => m.box.max.x))})
    // Narrowest place between the walls of the stair, over the flights and the landing, and along the gallery to the bow, at chest height over the steps.
    let clear = 9; const {foot, land0, land1, top1, tread, rise, side: [w0, w1]} = BOWSTAIR, Y = RISE + BOWSTAIR.mid, V = RISE + BOWSTAIR.turnY, [z0, z1] = HOLD.mouth, across = p => reach(p, [0, 0, 3]) + reach(p, [0, 0, -3])
    for (const u of [.7, 1.2]) {for (const x of range(foot + .2, land0 - .1, .3)) clear = Math.min(clear, across([x, F + rise * (1 + (x - foot) / tread) + u, (z0 + z1) / 2])); for (const x of range(land1 + .1, top1 - .1, .3)) clear = Math.min(clear, across([x, Y + rise * (1 + (x - land1) / tread) + u, (z0 + z1) / 2]), across([x, V + rise * (1 + (top1 - x) / tread) + u, (w0 + w1) / 2]))}
    // The passage beside the last flight, where it is tightest: at chest height, along the mandir's hall.
    const beside = Math.min(...range(BOWSTAIR.open + .2, BOWSTAIR.cross - .1, .2).map(x => across([x, RISE + BOWSTAIR.high + 1.2, 5.5])))
    // Looks from the hall and the rooms at the walls of the stair, and out of the hall at the place of the older way to it: how many go through.
    const shut = [.4, 1.1, 1.9].flatMap(y => [...range(ENTRY.x + 1.7, HOLD.end - .06, .3).map(x => look([x, F + y, 3.6], [x, F + y, 5.9])).filter(h => !h || h.point.z > z0), ...range(HOLD.end + .5, BOWSTAIR.far - .1, .3).map(x => look([x, F + y, 1.4], [x, F + y, 5.9])).filter(h => !h || h.point.z > w0)]).length
    const holes = shut
    put('stair-passage', {narrowest: clear, beside, footFromDoor: foot - ENTRY.x, ceiling: reach([foot - .03, RISE + 2.3, 5.9], [0, 9, 0]) + reach([foot - .03, RISE + 2.3, 5.9], [0, -9, 0]), holesInWalls: holes})
   }
   const mast = [4.2, 4.6, 5, 5.4].filter(z => look([-1, RISE + 9.6, z], [6 + SHIP, RISE + 9.6, z])).length; put('no-ship-flag', {found: mast})
  }
  // Where the left wing's row stands: the back edge of each base.
  const rear = found.flatMap((f, i) => fronts[i][0] === 1 ? [f.x0] : [])
  const places = {back: 0, left: 0, right: onBlock}
  for (const p of found) {const x = (p.x0 + p.x1) / 2; places[x > 40 ? 'right' : x < -8 ? 'left' : 'back']++}
  put('shrine-places', {...places, leftRowBack: worst(rear, -16.6)})
 }

 // The trees of the public plot at the west end: every trunk, and how far it stands from the compound wall on the road, the west and the back.
 {
  const trunks = pieces([-70, -29, -28, 17.8], .06, (() => {const c = cut([-70, -29, -28, 17.8], 1.2, {reach: .1}); return (x, z) => c.solid(x, z)})()).map(p => [(p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2, p.x1 - p.x0, p.z1 - p.z0]).filter(([x, z, w, d]) => w > .2 && w < 1.4 && d > .2 && d < 1.4)
  const toWall = ([x, z]) => Math.min(18 - z, x + 63.9 - (z - 18) * .15, z + 15.62 + .23905 * (x + 78.23)), inPlot = trunks.filter(t => toWall(t) > .6)
  put('plot-trees', {trees: inPlot.length, farthestFromWall: Math.max(...inPlot.map(toWall))})
 }

 // The car gate of the public plot: the way between its posts, measured clear of the leaves on their road side, and the leaves between them.
 {
  const mid = -48.5, c = cut([mid - 4, 17.5, mid + 4, 18.5], 1.45, {reach: .1, step: .02}); let a = mid, b = mid
  while (a > mid - 4 && !c.solid(a, 18.2)) a -= .01; while (b < mid + 4 && !c.solid(b, 18.2)) b += .01
  const leaves = new T.Box3(), one = new T.Box3(), m = new T.Matrix4()
  scene.traverse(o => {if (!o.isInstancedMesh || o.material.color?.getHex() !== 0x7a2320) return; o.geometry.computeBoundingBox(); for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, m); one.copy(o.geometry.boundingBox).applyMatrix4(m.premultiply(o.matrixWorld)); if (one.min.x > a - .2 && one.max.x < b + .2 && one.min.z > 17.8 && one.max.z < 18.2) leaves.union(one)}})
  put('plot-car-gate', {middle: (a + b) / 2, clearWidth: b - a, leavesWidth: leaves.max.x - leaves.min.x, leavesHeight: leaves.max.y})
 }

 // Temple and idol: the idol is the picture-faced mesh in the sanctum.
 {
  const box = new T.Box3(), one = new T.Box3(); let idol = 0
  scene.traverse(o => {if (!o.isMesh || o.isInstancedMesh || !o.material.isMeshBasicMaterial || !o.material.map || !o.visible || o.userData.murti) return; o.geometry.computeBoundingBox(); one.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if (one.min.y > deck && one.max.y < deck + 5 && one.min.x > 8 + SHIP && one.max.x < 14 + SHIP && one.getSize(new T.Vector3()).y > 1) {box.union(one); idol++}})
  const at = idol ? box.getCenter(new T.Vector3()) : new T.Vector3(10, 0, 0), walls = cut([6 + SHIP, -7, 18 + SHIP, 7], deck + 2.5, {reach: .1})
  const wallsRound = [[-1, 0], [0, 1], [0, -1]].filter(([dx, dz]) => range(.3, 5, .02).some(t => walls.solid(at.x + dx * t, at.z + dz * t))).length
  const top = cut([8 + SHIP, -6, 33 + SHIP, 6], deck + 20, {reach: 19, step: .08})
  // The tip of a kalash is thin, so it is looked for on a fine grid.
  const crest = (x, r) => {const fine = cut([x - r, -r, x + r, r], deck + 16, {reach: 12, step: .01}); return Math.max(...points([x - r, -r, x + r, r], .01).map(([a, b]) => fine.level(a, b)).filter(v => !isNaN(v))) - deck}
  put('temple', {idolFound: idol > 0, idolHeight: box.max.y - box.min.y, idolX: at.x, idolZ: at.z, idolFoot: box.min.y - deck, wallsRound, spireAboveDeck: Math.max(...points([8 + SHIP, -6, 33 + SHIP, 6], .12).map(([x, z]) => top.level(x, z)).filter(v => !isNaN(v))) - deck, hallRoofAboveDeck: crest(19.7 + SHIP, .3), porchRoofAboveDeck: crest(28.45 + SHIP, .4)})
  // The platform at the height of its carved band, from the middle outwards to where the stone ends.
  const base = cut([7 + SHIP, -5.5, 34 + SHIP, 5.5], deck + .3, {reach: .1}), out = (x, z, dx, dz) => {let t = 0; const stone = t => [0, .04].some(o => base.solid(x + dx * t + o * dz, z + dz * t + o * dx)); while (t < 14 && stone(t + .01)) t += .01; return t} // two rows side by side: one alone can run exactly along a seam of the carving
  const west = out(20 + SHIP, 0, -1, 0), east = out(20 + SHIP, 4.2, 1, 0), north = out(17.5 + SHIP, 0, 0, -1), south = out(17.5 + SHIP, 0, 0, 1) /* beside the steps of the side gates */
  put('mandir-size', {length: west + east, width: north + south})
  // The room under the spire and the hall: the width over the moulded foot of the walls, which runs on without windows or pillars, and the free width of the sanctum.
  {
   const foot = cut([6 + SHIP, -7, 18 + SHIP, 7], deck + 1.5, {reach: .1}), low = xs => [-1, 1].reduce((n, s) => n + Math.max(...xs.map(x => range(0, 2.8, .01).map(d => 5.6 - d).find(z => foot.solid(x, s * z)) ?? 0)), 0)
   const sanctum = low(range(9.2 + SHIP, 13.4 + SHIP, .1)), hall = low(range(14.8 + SHIP, 15.6 + SHIP, .1)), free = s => {let z = .1; while (z < 5 && !walls.solid(12.2 + SHIP, s * z)) z += .01; return z}
   put('mandir-back-room', {narrower: hall - sanctum, inside: free(-1) + free(1)})
  }
  // The rail of the ship: the highest point across it, at each place along both sides away from the bridge and the side porches.
  {
   const tops = []
   for (const [a, b] of [[7 + SHIP, 15.5 + SHIP], [24 + SHIP, 40 + SHIP]]) for (const s of [-1, 1]) {const r = s < 0 ? [a, -8.8, b, -4] : [a, 4, b, 8.8], c = cut(r, deck + 1.55, {reach: 1, step: .03}), hull = cut(r, deck - .3, {reach: .1, step: .03})
    for (const x of range(a + .2, b - .2, .25)) {let z = 8.7; while (z > 4 && !hull.solid(x, s * z)) z -= .02; tops.push(Math.max(...range(z - .5, z + .1, .02).map(v => c.level(x, s * v)).filter(v => !isNaN(v))) - deck)}}
   put('ship-rail', {lowest: Math.min(...tops)})
  }
  // Three murtis, each behind its own door: a level look from the hall, and the free width of the openings in the wall between.
  {
   const ray = new T.Raycaster(), all = [], sides = new Map(); scene.traverse(o => {if (o.isMesh && o.visible && !furniture.has(o.parent)) all.push(o); if (o.userData.sideMurti && o.material.vertexColors) {o.geometry.computeBoundingBox(); const q = sides.get(o.userData.sideMurti) ?? new T.Box3(); q.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); sides.set(o.userData.sideMurti, q)}})
   const wall = cut([13.6 + SHIP, -4, 14.9 + SHIP, 4], deck + 2.2, {reach: .1}), across = z0 => {const free = z => !range(13.9 + SHIP, 14.25 + SHIP, .1).some(x => wall.solid(x, z)); let a = z0, b = z0; while (b - a < 5 && free(a - .01)) a -= .01; while (b - a < 5 && free(b + .01)) b += .01; return [b - a, (a + b) / 2]}
   const at = [...sides.values()].map(q => (q.min.z + q.max.z) / 2), doors = at.map(z => across(1.85 * Math.sign(z)))
   put('mandir-three-murtis', {sideMurtis: sides.size, middleDoor: across(0)[0], sideDoors: Math.min(...doors.map(d => d[0])), doorsAlike: Math.abs(Math.abs(doors[0][1]) - Math.abs(doors[1][1]))})
   // All three from one place, just inside the front door of the hall, and the main one from the middle of the hall too: the share of the points on the front outline of each murti before which no wall, door or pillar stands. Its own shrine ends at x 11.3. The outline is that of its solid sides, because the picture on its face is a much wider sheet, clear round the figure.
   const share = (own, from = 24) => {const eye = new T.Vector3(from + SHIP, deck + 2.31, 0); let n = 0, hit = 0; const p = new T.Vector3(); for (const o of own) {const at = o.geometry.attributes.position; for (let k = 0; k < at.count; k += Math.max(1, 4 * Math.floor(at.count / 1200))) {p.fromBufferAttribute(at, k).applyMatrix4(o.matrixWorld); ray.set(eye, p.sub(eye).normalize()); const h = ray.intersectObjects(all, false)[0]; n++; if (!h || h.point.x < 12.9 + SHIP) hit++}} return n ? hit / n : 0}
   const main = new T.Box3(), own = []; scene.traverse(o => {if (o.isMesh && !o.isInstancedMesh && o.visible && !o.userData.sideMurti && !o.userData.murti && o.material.isMeshBasicMaterial && o.material.map && o.material.vertexColors) {o.geometry.computeBoundingBox(); const q = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); if (q.min.y > deck && q.max.y < deck + 5 && q.min.x > 8 + SHIP && q.max.x < 14 + SHIP) {main.union(q); own.push(o)}}})
   const views = [-1, 1].map(k => share(all.filter(o => o.userData.sideMurti === k && o.material.vertexColors)))
   // The bands round the three doors are gold: how far the paint of the hall begins behind the face of their wall.
   let band = 99, paint = ''; const g = new T.Matrix4(); scene.traverse(o => {if (o.isInstancedMesh && /wPos\.x>.*gild=.7/.test(o.material.userData.paint ?? '')) {paint = o.material.userData.paint; for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, g); g.premultiply(o.matrixWorld); const [x, y, z] = g.elements.slice(12); if (x > 14.2 + SHIP && x < 15 + SHIP && y > deck + 1 && y < deck + 3.9 && Math.abs(z) < 2.8) band = Math.min(band, x)}}})
   const from = Number(/wPos\.x>\(abs\(wPos\.z\)<[\d.]+\?([\d.]+)/.exec(paint)?.[1] ?? 99)
   put('mandir-murtis-from-hall', {goldBands: band < 99 && from < band, sideShown: Math.min(...views), mainShown: share(own), mainFromMiddle: share(own, 20.1)})
   const fronts = [main, ...sides.values()].map(q => q.max.x)
   // The carved slab under each murti: a plain top whose upper face is at the foot of the murti (the main one is set 2 cm into it), over a carved band no higher than .15 m.
   const seats = [], blocks = [], b = new T.Box3(); let shrineSeats = 0, altarSlabs = 0
   scene.traverse(o => {if (o.userData.murti && o.userData.murti !== 'picture') {const q = seats.find(s => s.n === o.userData.murti) ?? (seats.push({n: o.userData.murti, box: new T.Box3()}), seats.at(-1)); q.box.expandByObject(o)}})
   seats.push({n: 'main', box: main}, ...[...sides.values()].map(box => ({n: 'side', box})))
   scene.traverse(o => {if (!o.isInstancedMesh || o.geometry.type !== 'BoxGeometry' || furniture.has(o.parent)) return; o.geometry.computeBoundingBox(); const c = o.material.color, pale = c && Math.min(c.r, c.g, c.b) > .6, vines = /gild=.7/.test(o.material.userData.paint ?? ''); if (!pale) return; for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, g); g.premultiply(o.matrixWorld); const e = g.elements, w = Math.hypot(e[0], e[1], e[2]), h = Math.hypot(e[4], e[5], e[6]), d = Math.hypot(e[8], e[9], e[10]); b.copy(o.geometry.boundingBox).applyMatrix4(g); if (e[13] > 8 && Math.abs(w - 1.7) < .02 && Math.abs(h - .36) < .02 && Math.abs(d - .85) < .02) shrineSeats++; if (c.r > .99 && c.g > .99 && c.b > .99 && h > .15 && h < .7 && Math.min(w, d) > .05 && Math.min(w, d) < .06) altarSlabs++; if (h < .15) blocks.push({box: b.clone(), vines, inv: g.clone().invert()})}})
   const thick = [], past = [], upstairs = []; for (const {n, box: m} of seats) {
    // The main one is measured under the front of its throne, because its box also holds the deep picture behind it.
    const X = n === 'main' ? m.max.x - .3 : (m.min.x + m.max.x) / 2, Z = (m.min.z + m.max.z) / 2, on = q => {const p = new T.Vector3(X, (q.box.min.y + q.box.max.y) / 2, Z).applyMatrix4(q.inv); return Math.abs(p.x) <= .5 && Math.abs(p.z) <= .5}
    const near = blocks.filter(q => q.box.max.y < m.min.y + .03 && q.box.max.y > m.min.y - .32 && on(q)).sort((p, q) => q.box.max.y - p.box.max.y), top = near.find(q => !q.vines && Math.abs(q.box.max.y - m.min.y) < .03), band = near.find(q => q.vines), foot = top && band && near.find(q => !q.vines && Math.abs(q.box.max.y - band.box.min.y) < .02)
    if (foot) {const t = top.box.max.y - foot.box.min.y; thick.push(t); if (n === 'main' || n === 'side') upstairs.push(t); past.push(top.box.max.x - m.max.x)}
   }
   put('murti-slabs', {count: thick.length, thinnest: Math.min(...thick), thickest: Math.max(...thick), platforms: upstairs.filter(t => t > .28).length, past: Math.min(...past), altarSlabs, shrineSeats})
   // How far the backs of the side murtis stand from the end of the room, whose wall is at x 9.2 in the temple's own units.
   put('mandir-murtis-back', {fromEnd: Math.max(...[...sides.values()].map(q => q.min.x)) - (8.12)})
   // The gadis upstairs by their gilt bands of vines, the front of the altar as the furthest wide block of its height, and the spires in the room.
   {
    const gadis = blocks.filter(q => q.vines && q.box.min.y > deck + .9 && q.box.max.y < deck + 1.6 && q.box.min.x > 8 + SHIP && q.box.max.x < 13 + SHIP && q.box.max.z - q.box.min.z > .8 && q.box.max.z - q.box.min.z < 3).sort((p, q) => p.box.min.z - q.box.min.z), size = new T.Vector3(); let front = -99, spires = 0
    scene.traverse(o => {if (!o.isInstancedMesh || furniture.has(o.parent)) return; o.geometry.computeBoundingBox(); for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, g); g.premultiply(o.matrixWorld); b.copy(o.geometry.boundingBox).applyMatrix4(g); b.getSize(size); if (b.min.x < 8 + SHIP || b.max.x > 13 + SHIP || b.min.y < deck + .6 || b.max.y > deck + 5) continue; if (size.z > 5.5 && Math.abs(b.max.y - deck - 1.422) < .02) front = Math.max(front, b.max.x); if (o.geometry.type !== 'BoxGeometry' && size.y > .8 && size.y < 1.1 && Math.max(size.x, size.z) > .6 && Math.max(size.x, size.z) < .85) spires++}})
    put('mandir-altar-wall', {gap: gadis.length === 3 ? Math.min(gadis[1].box.min.z - gadis[0].box.max.z, gadis[2].box.min.z - gadis[1].box.max.z) : -1, sideOverhang: Math.max(gadis[0].box.max.x, gadis.at(-1).box.max.x) - front, spires})
   }
   // The side murtis: which is white and which is black by the middle tone of their colours, and how high they are.
   {
    const tone = k => {let n = 0, t = 0; for (const o of all) if (o.userData.sideMurti === k) {const c = o.geometry.attributes.color; for (let i = 0; i < c.count; i++) {n++; t += (c.getX(i) + c.getY(i) + c.getZ(i)) / 3}} return n ? t / n : -1}, tall = k => {const q = sides.get(k); return q ? q.max.y - q.min.y : 0}
    const turn = k => {let best = 0, at = -1; for (const o of all) if (o.userData.sideMurti === k) {const p = o.geometry.attributes.position, c = o.geometry.attributes.color; for (let i = 0; i < p.count; i++) {const x = p.getX(i) - .2, y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); if (y > .672 && y < .682 && x > .045 && r < .11 && r > best && c.getX(i) - c.getZ(i) < .12) {best = r; at = Math.atan2(-k * z, x) * 180 / Math.PI}}} return at}
    put('mandir-side-murtis', {leftTone: tone(1), rightTone: tone(-1), leftHeight: tall(1), rightHeight: tall(-1), leftTurn: turn(1), rightTurn: turn(-1)})
   }
   // The murtis on the side walls: the whole room holds five. Each stands on a gilt gadi, faces its opposite wall and leaves the way through the side doors free.
   {
    const wall = new Map(); scene.traverse(o => {const n = o.userData.murti; if (n === 'angi' || n === 'parshva') {const q = wall.get(n) ?? {n, q: new T.Box3()}; q.q.expandByObject(o); wall.set(n, q)}})
    const two = [...wall.values()], span = (q, k) => q.max[k] - q.min[k], centre = (q, k) => (q.min[k] + q.max[k]) / 2, height = Math.max(...[...sides.values()].map(q => q.max.y - q.min.y))
    const fromLeft = [...two].sort((a, b) => centre(b.q, 'z') - centre(a.q, 'z')).map(q => q.n).join(' ')
    const gadi = two.filter(({q}) => blocks.some(k => k.vines && Math.abs(centre(k.box, 'x') - centre(q, 'x')) < .05 && Math.abs(centre(k.box, 'z') - centre(q, 'z')) < .15 && q.min.y - k.box.max.y > 0 && q.min.y - k.box.max.y < .2)).length
    const low = cut([10 + SHIP, -3, 13.7 + SHIP, 3], deck + .8, {reach: .05}), way = Math.min(...two.map(({q}) => {const s = Math.sign(centre(q, 'z')); let z = 0; while (z < 3 && !low.solid(centre(q, 'x'), s * z)) z += .01; return z}))
    put('mandir-five-murtis', {murtis: (own.length ? 1 : 0) + sides.size + wall.size, onSideWalls: two.filter(({q}) => Math.max(-q.min.z, q.max.z) > 2.85).length, gadis: gadi, sameHeight: Math.max(...two.map(({q}) => Math.abs(span(q, 'y') - height))), sameFoot: Math.max(...two.map(({q}) => Math.abs(q.min.y - Math.min(...[...sides.values()].map(k => k.min.y))))), opposite: two.length === 2 ? Math.abs(centre(two[0].q, 'x') - centre(two[1].q, 'x')) : 9, fromLeft, wayFree: way})
   }
   put('mandir-murtis-in-line', {fronts: Math.max(...fronts) - Math.min(...fronts), mainHeight: main.max.y - main.min.y})
   // The pillars between the doors, by their guardians, the wall left between two openings, and the clear width between the round pillars of the hall at their foot.
   const m = new T.Matrix4(), between = [0, 0], half = across(0)[0] / 2, inner = Math.min(...doors.map(d => Math.abs(d[1]) - d[0] / 2))
   scene.traverse(o => {if (o.isInstancedMesh && o.geometry.userData.part === 'dvarapala') for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, m); m.premultiply(o.matrixWorld); const [x, , z] = m.elements.slice(12); if (x < 16 + SHIP && Math.abs(z) > half && Math.abs(z) < inner) between[z < 0 ? 0 : 1]++}})
   const foot = cut([16 + SHIP, -3.9, 23.5 + SHIP, 3.9], deck + .75, {reach: .05}), clear = Math.min(...[17, 22.4].map(x0 => {const x = 20.13 + SHIP + (x0 - 20.13) * (1 - .3048 / 24.14); return [-1, 1].reduce((n, s) => {let z = .1; while (z < 3.9 && !foot.solid(x, s * z)) z += .01; return n + z}, 0)}))
   put('mandir-door-pillars', {left: between[1], right: between[0], apart: inner - half, hallPillars: clear})
  }
  // The door leaves on the long sides of the hall: upright slabs as tall as a door, by side.
  {
   const slabs = [], b = new T.Box3(), t = new T.Matrix4(); scene.traverse(o => {if (!o.isInstancedMesh || o.geometry.type !== 'BoxGeometry' || furniture.has(o.parent)) return; o.geometry.computeBoundingBox(); for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, t); b.copy(o.geometry.boundingBox).applyMatrix4(t.premultiply(o.matrixWorld)); const w = b.max.x - b.min.x, h = b.max.y - b.min.y, x = (b.min.x + b.max.x) / 2, z = (b.min.z + b.max.z) / 2; if (x > 14.5 + SHIP && x < 25 + SHIP && Math.abs(z) > 4 && Math.abs(z) < 5 && b.min.y > deck && b.min.y < deck + 1 && h > 2 && h < 2.8 && w > .9 && w < 4 && b.max.z - b.min.z < .2) slabs.push({x, z, w, h})}})
   const north = slabs.filter(s => s.z < 0), south = slabs.filter(s => s.z > 0), far = Math.max(...slabs.map(s => Math.abs(s.x - 19.7 - SHIP)))
   let crests = 0; const inBoat = {}, made = {gateCrest: 0, dvarapala: 0, lion: 0, lattice: 0, 'tree door': 0, 'brass tree': 0}; scene.traverse(o => {const k = o.geometry?.userData.part; if (o.isInstancedMesh && k in made) for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, t); t.premultiply(o.matrixWorld); if (t.elements[13] < deck) {inBoat[k] = (inBoat[k] ?? 0) + 1; continue} made[k]++; if (k === 'gateCrest') {if (Math.abs(t.elements[14]) > 4) crests++}}})
   // The gate of the mandir inside the boat, and its clear way at hip height between the jambs and between the open leaves.
   {const look = (a, b) => {const p = new T.Vector3(...a), d = new T.Vector3(...b).sub(p), r = new T.Raycaster(p, d.clone().normalize(), .001, d.length()); return r.intersectObject(scene, true).find(h => h.object.visible && h.object.isMesh)}, F = RISE + BOWSTAIR.low, way = z => {const p = [ENTRY.x, F + 1.1, z]; const l = look(p, [ENTRY.x - 3, F + 1.1, z]), r = look(p, [ENTRY.x + 3, F + 1.1, z]); return (r?.point.x ?? 99) - (l?.point.x ?? -99)}, up = look([ENTRY.x, F + 1.1, HOLD.door], [ENTRY.x, F + 5, HOLD.door])
    put('boat-mandir-gate', {crests: inBoat.gateCrest ?? 0, guardians: inBoat.dvarapala ?? 0, treeLeaves: inBoat['tree door'] ?? 0, clearWidth: way(HOLD.door), betweenLeaves: way(HOLD.door - .7), clearHeight: (up?.point.y ?? 99) - F})}
   put('mandir-gate-design', {crests: made.gateCrest, guardians: made.dvarapala, lionFaces: made.lion, latticeHalves: made.lattice, treeHalves: made['brass tree'], treeBoards: made['tree door']})
   put('mandir-side-gates', {crests, north: north.length, south: south.length, offMiddle: far, narrowest: Math.min(...slabs.map(s => s.w)), widest: Math.max(...slabs.map(s => s.w)), height: Math.min(...slabs.map(s => s.h))})
  }
  // The porch over each side gate: its pillars on the deck, the height over the people who walk under it, and the width of the way between platform and pillars.
  {
   const ray = new T.Raycaster(), stone = [], ways = []; let pillars = [], low = 99
   scene.traverse(o => {if (o.isMesh && !furniture.has(o.parent) && !o.material.transparent) stone.push(o)})
   const waist = cut([16 + SHIP, -9, 23.4 + SHIP, 9], deck + 1.41, {reach: .02}) /* above the ship's rail, through the square foot of the pillars: round shafts do not count in a cut */, foot = cut([16 + SHIP, -9, 23.4 + SHIP, 9], deck + .3, {reach: .1})
   for (const s of [-1, 1]) {
    pillars.push(pieces(s < 0 ? [16 + SHIP, -9, 23.4 + SHIP, -5.2] : [16 + SHIP, 5.2, 23.4 + SHIP, 9], .04, (x, z) => waist.solid(x, z)).filter(p => p.n > 20).length)
    for (const x of [17.9 + SHIP, 21.5 + SHIP]) {const open = range(4.4, 8.3, .01).filter(z => !foot.solid(x, s * z)); ways.push(open.length * .01)}
    for (const [x, z] of [17.9 + SHIP, 19.7 + SHIP, 21.5 + SHIP].flatMap(x => [5.45, 6.4, 7.2].map(z => [x, z]))) {ray.set(new T.Vector3(x, deck + 1, s * z), new T.Vector3(0, 1, 0)); ray.far = 9; low = Math.min(low, (ray.intersectObjects(stone, false)[0]?.distance ?? -9) + 1)}
   }
   // The steps before each side gate: from the deck up to the floor of the mandir along the middle of the gate, their free width between the side walls, and the way left between them and the edge pillars.
   {
    const top = cut([16 + SHIP, -9, 23.4 + SHIP, 9], deck + 1, {reach: 1.2, step: .01}), X = 19.7 - .3048 / 24.14 * (19.7 - 20.13) + SHIP, up = [], free = [], left = [], off = []
    for (const s of [-1, 1]) {
     const h = range(4.62, 5.9, .02).map(z => top.level(X, s * z) - deck).filter(v => !isNaN(v)), levels = [...new Set(h.map(v => Math.round(v * 50) / 50))].filter(v => v > .05 && v < .6); up.push(levels.length)
     const wide = d => {let t = 0; while (t < 3 && top.level(X + d * t, s * 5.4) - deck < .5) t += .01; return t}, a = wide(-1), b = wide(1); free.push(a + b); off.push(Math.abs(a - b) / 2)
     left.push(range(4.7, 8.3, .01).filter(z => ![-1.21, 0, 1.21].some(u => foot.solid(X + u, s * z) || top.level(X + u, s * z) - deck > .1) && ![17.9 + SHIP, 21.5 + SHIP].some(x => foot.solid(x, s * z))).length * .01)
    }
    put('mandir-side-steps', {north: up[0], south: up[1], width: Math.min(...free), offMiddle: Math.max(...off), wayBeside: Math.min(...left)})
   }
   put('mandir-side-porches', {north: pillars[0], south: pillars[1], headroom: low, wayUnder: Math.min(...ways)})
  }
  // The sides of the front porch: places on the deck beside it where a step stands, and places along its edge without a rail.
  {
   const top = cut([26 + SHIP, -7, 31.5 + SHIP, 7], deck + 1.8, {reach: 2, step: .02}); let blocked = 0, gaps = 0
   for (const s of [-1, 1]) for (const x of range(26.2 + SHIP, 31 + SHIP, .1)) {
    for (const z of [4.85, 5.1, 5.4]) {const h = top.level(x, s * z) - deck; if (h > .05 && h < .75) blocked++}
    if (!(Math.max(...range(4.3, 4.65, .02).map(z => top.level(x, s * z)).filter(v => !isNaN(v))) - deck > 1.3)) gaps++
   }
   put('mandir-porch-sides', {blocked, gaps})
  }
  // The front wall, behind the porch: closed doors standing flat against it, and the open leaves of the middle door.
  {
   let closed = 0, leaves = 0; const b = new T.Box3(), t = new T.Matrix4(), c = new T.Vector3(), s = new T.Vector3()
   scene.traverse(o => {if (!o.isInstancedMesh || o.geometry.type !== 'BoxGeometry' || furniture.has(o.parent)) return; o.geometry.computeBoundingBox(); for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, t); b.copy(o.geometry.boundingBox).applyMatrix4(t.premultiply(o.matrixWorld)); b.getCenter(c); b.getSize(s); if (b.min.y < deck || b.min.y > deck + 1 || s.y < 2 || s.y > 2.8 || Math.abs(c.z) > 4) continue; if (c.x > 25 + SHIP && c.x < 26 + SHIP && s.x < .2 && s.z > .9) closed++; if (c.x > 23.7 + SHIP && c.x < 24.8 + SHIP && s.z < .2 && s.x > .8) leaves++}})
   put('mandir-front-door', {closed, leaves})
  }
 }

 // The hull: what a level look from either side meets first below the painted band, the portholes, and the one rock under the ship.
 {
  const ray = new T.Raycaster(), box = new T.Box3(), near = [], region = new T.Box3(new T.Vector3(5 + SHIP, RISE + .7, -9.3), new T.Vector3(40 + SHIP, RISE + 7.5, 9.3))
  const own = {timber: [0xc5ad93, 0xe7d0b3], glass: [0x18212a], gilt: [0xc18a45, 0xb67f3e, 0xd9a35e]}
  const name = c => {const h = c.getHex(); return Object.keys(own).find(k => own[k].some(w => [16, 8, 0].every(b => Math.abs((h >> b & 255) - (w >> b & 255)) <= 3)))}
  scene.traverse(o => {if (o.isMesh && !furniture.has(o.parent) && o.material.color && !o.material.transparent && box.setFromObject(o).intersectsBox(region)) near.push(o)})
  const look = (s, x, y) => {ray.set(new T.Vector3(x, y, s * (s > 0 && x > PORT - outer - .3 && x < PORT + outer + .3 ? APPROACH.z1 + .11 : 9.3)), new T.Vector3(0, 0, -s)); ray.far = 8; const hit = ray.intersectObjects(near, false)[0]; return hit && (name(hit.object.material.color) ?? 'other ' + hit.object.material.color.getHexString())}
  // Behind the staircase outside, the look starts between it and the hull. The door's frame stands in front of the hull on the road side, so that stretch is left out there.
  const seen = [-1, 1].flatMap(s => range(5 + SHIP, 39 + SHIP, 1.25).filter(x => s < 0 || Math.abs(x - PORT) > 3).flatMap(x => range(.8, 7.4, .3).map(y => look(s, x, RISE + y)))).filter(Boolean)
  const share = k => seen.filter(v => v === k).length / seen.length
  let portholes = 0, rocks = 0; const painted = new Set(), t = new T.Matrix4(), one = new T.Box3()
  scene.traverse(o => {
   if (!o.isMesh) return; if (o.geometry.userData.part === 'porthole') portholes += o.isInstancedMesh ? o.instanceMatrix.count : 1
   if (o.material.userData.shipRock || o.material.userData.looseRock) rocks++
  })
  // The rock: from the ground to the foot of the ship, and how far it stands out from the lowest planks, looking level from both sides.
  {
   const rock = new T.Box3(), parts = []; scene.traverse(o => {if (o.isMesh && o.material.userData.shipRock) {parts.push(o); rock.union(new T.Box3().setFromObject(o))}})
   const hull = [], low = new T.Box3(new T.Vector3(2, RISE + .02, -9.3), new T.Vector3(44, RISE + .1, 9.3)); scene.traverse(o => {if (o.isMesh && !furniture.has(o.parent) && !parts.includes(o) && !['hill mandir', 'hill tree', 'pilgrim'].includes(o.geometry.userData.part) && o.material.color && !o.material.transparent && box.setFromObject(o).intersectsBox(low)) hull.push(o)})
   const hit = (list, s, x, y) => {ray.set(new T.Vector3(x, y, s * 9.3), new T.Vector3(0, 0, -s)); ray.far = 9; return ray.intersectObjects(list, false)[0]?.distance ?? NaN}
   const out = [-1, 1].flatMap(s => range(9 + SHIP, 36 + SHIP, 1).filter(x => s < 0 || Math.abs(x - PORT) > 3.6).map(x => {const edge = hit(hull, s, x, RISE + .06); return Math.max(...range(.5, 3, .25).map(y => edge - hit(parts, s, x, y)).filter(v => !isNaN(v)))}))
   // The strip of water left between the rock and the stone rim of the lake (its inner face is 8.724 m from the middle).
   const water = Math.min(...[-1, 1].flatMap(s => range(6, 40, 1).filter(x => s < 0 || Math.abs(x - PORT) > 3.6).flatMap(x => range(.4, 3.4, .5).map(y => hit(parts, s, x, y) - 9.3 + 8.724))).filter(v => !isNaN(v)))
   let falls = 0; scene.traverse(o => {if (o.isMesh && o.geometry.userData.part === 'waterfall') {o.geometry.computeBoundingBox(); if (o.geometry.boundingBox.min.z > 0) falls++}})
   put('ship-rock', {falls, foot: rock.min.y, height: rock.max.y, standsOut: Math.max(...out), water})
  }
  put('ship-colours', {timberShare: share('timber'), giltShare: share('gilt'), portholes, rocks, others: [...new Set(seen.filter(v => v.startsWith('other')))].join(' ')})
 }


 // The bridge: steps on the centre line, from the roof up to the deck of the ship. Read from above, so a rail counts as higher ground.
 {
  const rect = [BRIDGE.foot - .9, -2, 1.2, 2], floor = cut(rect, deck + .9, {reach: deck - roof + 1.2, step: .02}), xs = range(BRIDGE.foot - .5, .9, .02), line = z => xs.map(x => floor.level(x, z))
  let walkable = 1, steps = 0, highest = 0, width = 9
  for (const z of [-.9, -.45, 0, .45, .9]) {
   const l = line(z), up = l.slice(1).map((v, i) => v - l[i]); if (l.some(isNaN) || up.some(v => v > .18 || v < -.06) || Math.abs(l[0] - roof) > .03 || Math.abs(l.at(-1) - deck) > .06) walkable = 0
   if (z === .9) {steps = up.filter(v => v > .1).length; highest = Math.max(...up)}
  }
  for (const x of range(BRIDGE.foot + .5, .4, .25)) {const h = floor.level(x, 0), free = z => Math.abs(floor.level(x, z) - h) < .03; let p = 0, q = 0; while (p > -1.9 && free(p - .01)) p -= .01; while (q < 1.9 && free(q + .01)) q += .01; width = Math.min(width, q - p)}
  // At the bow there is none: open air between the ship's rail and the block, and a rail across the end of the deck.
  const gap = cut([44.7 + SHIP, -1, 45.6, 1], roof + .9, {reach: 1.4, step: .04}), rail = cut([42.8 + SHIP, -1, 45 + SHIP, 1], deck + .45, {reach: .1})
  const bowOpen = points([44.75 + SHIP, -.9, 45.55, .9], .08).filter(([x, z]) => !gap.solid(x, z) && isNaN(gap.level(x, z))).length / points([44.75 + SHIP, -.9, 45.55, .9], .08).length
  const bowRail = range(-.9, .9, .05).filter(z => range(42.9 + SHIP, 44.9 + SHIP, .02).some(x => rail.solid(x, z))).length / range(-.9, .9, .05).length
  put('bridges', {walkable, steps, highestStep: highest, clearWidth: width, bowOpen, bowRail})
 }

 // Open sky over the ground in a band .55 m wide along both sides of the hull, leaving out the ends with the bridges and horns, and the walkway.
 {
  const up = cut([-2.5, -12, 47, 12], 2, {up: true, reach: 25, step: .04}), seen = cut([-2.5, -12, 47, 12], deck + 1.3, {reach: deck + .6, step: .04})
  // The hull flares outward up to the deck, so the band starts outside the widest outline, rail included: taken column by column.
  let n = 0, open = 0
  for (const x of range(1.5 + SHIP, 44 + SHIP, .1)) {
   const zs = range(-9.1, 9.1, .02).filter(z => !gang(x, z) && (seen.solid(x, z) || seen.level(x, z) > .7)); if (!zs.length) continue
   for (const [edge, side] of [[zs[0], -1], [zs[zs.length - 1], 1]]) for (const d of [.1, .25, .4, .55]) {const z = edge + side * d; if (Math.abs(z) < 3 && (x < 8 + SHIP || x > 38 + SHIP) || gang(x, z) || side > 0 && Math.abs(x - PORT) < 2.2) continue; n++; if (!up.solid(x, z) && isNaN(up.level(x, z))) open++}
  }
  put('open-passage', {openShare: open / n})
 }

 // Railing: along every outer edge of the top storey something stands at .45 m above the roof. The bridges' openings are left out.
 {
  // The block with storeys of 15 ft has its own roof level, and an edge of its own over the lower roof.
  const cover = (b, f, y, edges) => {
   const e = extent(edges), c = cut([e.x0 - 1, e.z0 - 1, e.x1 + 1, e.z1 + 1], y + .45, {reach: .1}); let n = 0, yes = 0
   for (const [x0, z0, x1, z1, side] of edges) for (const t of range(.2, Math.max(x1 - x0, z1 - z0) - .2, .05)) {
    const alongZ = side % 2, x = alongZ ? x0 : x0 + t, z = alongZ ? z0 + t : z0
    if (b === 'w' && alongZ && Math.abs(x + 3.2) < .1 && Math.abs(z) < 1.7) continue
    n++; if (range(-.45, .45, .02).some(d => c.solid(x + (alongZ ? d : 0), z + (alongZ ? 0 : d)))) yes++
   }
   return yes / n
  }
  const ring = plan.floors.w1.edges, onBlock = ([x0, , x1]) => x0 > 44.8 && x1 > 44.8, own = [[44.88, -28.56, 44.88, -19.7, 3], [44.88, -19.7, 45.72, -19.7, 0], [45.72, -19.7, 45.72, -9.99, 3]]
  put('roof-railing', {ringCovered: cover('w', 1, roof, ring.filter(q => !onBlock(q))), blockCovered: cover('w', 1, blockRoof, [...ring.filter(onBlock), ...own]), gardenCovered: cover('e', 2, gardenRoof, plan.floors.e2.edges)})
  // That block: the height of its two storeys, floor to floor and floor to ceiling, and the steps that lead up to it.
  const box = [50, -8, 57, -2], first = floorLevel(box, 6.4), clear = y => {const c = cut(box, y + 2.6, {up: true, reach: 4, step: .05}); return mode(points(box, .25).map(([x, z]) => c.level(x, z)).filter(v => !isNaN(v))) - y}
  const risers = (x0, from, to) => {const c = cut([x0 - .5, -15.6, 46.4, -15.1], to + 1, {reach: to - from + 1.5}), seen = []; for (const x of range(x0 - .4, 46.2, .02)) {const v = c.level(x, -15.34); if (!seen.length || Math.abs(v - seen.at(-1)) > .05) seen.push(v)} return {n: seen.length - 1, most: Math.max(...seen.slice(1).map((v, i) => v - seen[i])), foot: seen[0], top: seen.at(-1)}}
  // On the lower roof in front of the block the floor is bare where the steps to its roof stood.
  const bare = cut([42.4, -17.9, 45.4, -12.8], roof + 2.2, {reach: 2.3, step: .05}), spots = points([42.4, -17.9, 45.4, -12.8], .1), roofClear = spots.filter(([x, z]) => Math.abs(bare.level(x, z) - roof) < .03).length / spots.length
  const a = risers(44.22, 4.05, first)
  put('block-of-15-ft', {groundToFirst: first - ground, firstToRoof: blockRoof - first, groundClear: clear(ground), firstClear: clear(first), higherThanRest: blockRoof - roof, innerRisers: a.n, innerRise: a.most, innerTop: a.top - first, roofClear})
 }

 // Plants: leaf cards or anything green, bigger than a bead, standing on a roof or on the deck. The Rayan tree and its bed are the one exception.
 {
  const m = new T.Matrix4(), box = new T.Box3(), size = new T.Vector3(); let plants = 0
  const on = (x, y, z) => [['w', roof], ['e', gardenRoof]].some(([b, h]) => y > h - .1 && y < h + 2 && plan[b].roof.some(([a, c, d, e]) => x > a && x < d && z > c && z < e)) || y > deck - .1 && y < deck + 2 && x > 1 && x < 44.5 && Math.abs(z) < 8
  scene.traverse(o => {
   if (!o.isMesh || furniture.has(o.parent) || o.material.isMeshBasicMaterial || !o.material.color) return
   const c = o.material.color, green = c.g > c.r * 1.15 && c.g > c.b * 1.1, cards = o.material.alphaTest > 0 && !o.material.alphaMap
   if (!green && !cards) return
   o.geometry.computeBoundingBox()
   for (let i = 0; i < (o.isInstancedMesh ? o.instanceMatrix.count : 1); i++) {if (o.isInstancedMesh) {o.getMatrixAt(i, m); m.premultiply(o.matrixWorld)} else m.copy(o.matrixWorld); box.copy(o.geometry.boundingBox).applyMatrix4(m); box.getSize(size); if (Math.hypot((box.min.x + box.max.x) / 2 - TREE.x, (box.min.z + box.max.z) / 2 - TREE.z) < 5.2) continue; if (Math.max(size.x, size.y, size.z) > .2 && on((box.min.x + box.max.x) / 2, box.min.y, (box.min.z + box.max.z) / 2)) plants++}
  })
  put('no-gardens', {plants})
 }

 // The Rayan tree: its wood, crown and fruit, the round kerb and the railing on it.
 {
  const {x: X, z: Z} = TREE, box = new T.Box3(), m = new T.Matrix4(), c = new T.Vector3()
  const polar = (r, a) => [X + r * Math.cos(a), Z + r * Math.sin(a)]
  // Trees: wood (a mesh coloured corner by corner) more than 3 m tall that starts on a roof or on the deck. Fruit: yellow beads high in the crown.
  let count = 0, fruit = 0
  scene.traverse(o => {
   if (!o.isMesh || furniture.has(o.parent)) return
   if (o.material.vertexColors && !o.isInstancedMesh && !o.material.userData.hill && !o.material.userData.figurehead && !o.userData.welcome) {box.setFromObject(o); if (box.max.y - box.min.y > 3 && [roof, gardenRoof, deck].some(h => Math.abs(box.min.y - h) < .6)) count++}
   if (o.isInstancedMesh && [0xf2b21c, 0xf0a010].includes(o.material.color?.getHex())) for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, m); c.setFromMatrixPosition(m.premultiply(o.matrixWorld)); if (c.y > roof + 2 && Math.hypot(c.x - X, c.z - Z) < 5.2) fruit++}
  })
  const wide = [X - 4.2, Z - 4.2, X + 4.2, Z + 4.2], above = cut(wide, roof + 12, {reach: 9})
  const height = Math.max(...points(wide, .08).map(([x, z]) => above.level(x, z)).filter(v => !isNaN(v))) - roof
  // Trunks: what stands clear of the earth inside the kerb, in one piece.
  const low = cut([X - 2, Z - 2, X + 2, Z + 2], roof + .8, {reach: .34})
  const trunks = pieces([X - 2, Z - 2, X + 2, Z + 2], .04, (x, z) => Math.hypot(x - X, z - Z) < 1.6 && (low.solid(x, z) || !isNaN(low.level(x, z)))).filter(p => p.n * .0016 > .1).length
  // Kerb: from outside inwards to the first stone, a quarter of a metre above the roof, on both ends of each diameter.
  const stone = cut([X - 3, Z - 3, X + 3, Z + 3], roof + .25, {reach: .1}), edge = a => {let r = 2.8; while (r > 0 && !stone.solid(...polar(r, a))) r -= .01; return r}
  const across = range(0, 11, 1).map(i => edge(i * Math.PI / 12) + edge(i * Math.PI / 12 + Math.PI)).sort((a, b) => a - b)
  // Railing: in every direction something stands about 1.2 m above the roof over the kerb.
  const rail = cut([X - 3, Z - 3, X + 3, Z + 3], roof + 1.4, {reach: .4}), tops = range(0, 143, 1).map(i => Math.max(0, ...range(1.75, 2.15, .01).map(r => {const q = polar(r, i * Math.PI / 72); return rail.solid(...q) ? 1.4 : rail.level(...q) - roof}).filter(v => !isNaN(v))))
  put('rayan-tree', {count, trunks, height, fruit, kerbSmallest: across[0], kerbLargest: across[across.length - 1], railCovered: tops.filter(v => v > 1.1).length / tops.length, railHeight: [...tops].sort((a, b) => a - b)[tops.length >> 1]})
 }

 // Garden benches: pieces of stone the size of a bench whose top is at seat height, over the lawn or over the terrace by the water. A bench is 1.5 m long, so a longer piece is the coping of a raised bed.
 {
  const rect = [90, -26.5, 117.8, 1.2], seen = cut(rect, 1, {reach: .8, step: .04})
  const found = [.48, .78].flatMap(y => pieces(rect, .04, (x, z) => Math.abs(seen.level(x, z) - y) < .012)).filter(p => p.x1 - p.x0 < 1.7 && p.z1 - p.z0 < 1.7).map(p => p.n * .0016).filter(a => a > .5 && a < .9)
  put('garden-benches', {count: found.length, smallest: Math.min(...found), largest: Math.max(...found)})
 }

 // Gates and name plates: the plates say where the gates are.
 {
  const m = new T.Matrix4(), box = new T.Box3(), plates = [], water = [], office = [], plot = []
  scene.traverse(o => {
   if (!o.isMesh) return
   o.geometry.computeBoundingBox()
   if (o.material.userData.water) water.push({box: o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld), color: o.material.color})
   if (o.material.userData.sign === 'Public plot') for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, m); plot.push(box.copy(o.geometry.boundingBox).applyMatrix4(m.premultiply(o.matrixWorld)).clone())}
   if (o.material.userData.sign === 'Trust office') for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, m); box.copy(o.geometry.boundingBox).applyMatrix4(m.premultiply(o.matrixWorld)); office.push(box.clone())}
   if (o.geometry.type !== 'PlaneGeometry' || !o.material.map) return
   for (let i = 0; i < (o.isInstancedMesh ? o.instanceMatrix.count : 1); i++) {if (o.isInstancedMesh) {o.getMatrixAt(i, m); m.premultiply(o.matrixWorld)} else m.copy(o.matrixWorld); box.copy(o.geometry.boundingBox).applyMatrix4(m); const s = box.getSize(new T.Vector3()), c = box.getCenter(new T.Vector3()); if (c.z > 18.3 && c.z < 19.3 && c.y > 5 && s.x > 2 && s.z < .05) plates.push({x: c.x, w: s.x, h: s.y})}
  })
  {const b = plot[0], c = b?.getCenter(new T.Vector3()); put('public-plot-plate', {faces: plot.length, x: c?.x ?? NaN, z: c?.z ?? NaN, bottom: b?.min.y ?? NaN, top: b?.max.y ?? NaN})}
  // The trust office's plate: how much of it a visitor sees from the forecourt, 4 m in front and at eye height, at its middle and corners.
  {
   const eye = new T.Vector3(59.1, 1.65, 13.4), all = [], ray = new T.Raycaster(); scene.traverse(o => {if (o.isMesh && !furniture.has(o.parent)) all.push(o)}); let clear = 0; const b = office[0]
   if (b) for (const [u, v] of [[.5, .5], [.03, .05], [.97, .05], [.03, .95], [.97, .95]]) {const p = new T.Vector3(b.min.x + u * (b.max.x - b.min.x), b.min.y + v * (b.max.y - b.min.y), b.max.z), d = p.clone().sub(eye); ray.far = d.length() - .01; ray.set(eye, d.normalize()); if (!ray.intersectObjects(all, false).length) clear++}
   // Looking straight at the wall over the passage, from where the curve of the arch begins up to its crown: is anything but the plate and its frame in front?
   let archSeen = 0; ray.far = 20; for (const x of range(58.35, 59.8, .1)) for (const y of range(3.6, 4.5, .1)) {ray.set(new T.Vector3(x, y, 12), new T.Vector3(0, 0, -1)); if (!(ray.intersectObjects(all, false)[0]?.point.z > 9.6)) archSeen++}
   // The two columns beside it: every band, panel and base on their south faces, by height. The largest difference between a piece of one and its twin on the other.
   const parts = [56.89, 60.085].map(X => {const seen = []; scene.traverse(o => {if (!o.isInstancedMesh || furniture.has(o.parent) || o.geometry.type !== 'BoxGeometry') return; for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, m); box.copy(o.geometry.boundingBox).applyMatrix4(m.premultiply(o.matrixWorld)); if (Math.abs((box.min.x + box.max.x) / 2 - X) < .12 && box.max.x - box.min.x < .7 && box.max.x - box.min.x > .29 && box.max.z > 9.5 && box.min.z > 8.9 && box.max.z < 9.8 && box.min.y > .46 && box.max.y < 4.5 && box.max.y - box.min.y < 3) seen.push([box.min.y, box.max.y])}}); return [...new Map(seen.map(q => [q.map(v => v.toFixed(3)).join(), q])).values()].sort((p, q) => p[0] - q[0])})
   const apart = parts[0].length && parts[0].length === parts[1].length ? Math.max(...parts[0].flatMap((q, i) => q.map((v, k) => Math.abs(v - parts[1][i][k])))) : NaN
   put('trust-office-plate', {columns: parts.filter(q => q.length).length, columnsApart: apart, count: office.length, x: b ? (b.min.x + b.max.x) / 2 : NaN, front: b ? b.max.z : NaN, bottom: b ? b.min.y : NaN, width: b ? b.max.x - b.min.x : NaN, height: b ? b.max.y - b.min.y : NaN, archSeen, seen: clear})
  }
  // The dining hall's gate, on the east side: its plate, the width and height of the way through, and two carved pink piers, one on either side.
  {
   const found = [], piers = [], v = new T.Vector3(), ray = new T.Raycaster(), all = []; scene.traverse(o => {if (!o.isMesh || furniture.has(o.parent)) return; all.push(o); if (o.material.userData.sign === 'Bhojanshala') for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, m); box.copy(o.geometry.boundingBox).applyMatrix4(m.premultiply(o.matrixWorld)); found.push(box.clone())}})
   const c = -12.87, rect = [59.9, -16, 60.8, -10], through = [.9, 1.5, 2.2].map(y => cut(rect, y, {reach: .1})), free = z => !through.some(q => range(59.95, 60.75, .1).some(x => q.solid(x, z)))
   let a = c, d = c; while (a > c - 2.5 && free(a - .01)) a -= .01; while (d < c + 2.5 && free(d + .01)) d += .01
   const over = cut([60, c - .2, 60.7, c + .2], 2, {up: true, reach: 6}), height = Math.min(...points([60.1, c - .15, 60.6, c + .15], .1).map(([x, z]) => over.level(x, z)).filter(q => !isNaN(q))) - .45
   for (const s of [-1, 1]) {let solid = 0; for (const y of [1, 2, 3, 4]) if (cut([60, c - 2.4, 60.8, c + 2.4], y, {reach: .1}).solid(60.35, c + s * 1.9)) solid++; if (solid === 4) piers.push(s)}
   const f = found[0], eye = new T.Vector3(66, 1.65, c); let seen = 0
   if (f) for (const [u, w] of [[.5, .5], [.03, .05], [.97, .05], [.03, .95], [.97, .95]]) {v.set(f.max.x, f.min.y + w * (f.max.y - f.min.y), f.min.z + u * (f.max.z - f.min.z)).sub(eye); ray.far = v.length() - .02; ray.set(eye, v.normalize()); if (!ray.intersectObjects(all, false).length) seen++}
   put('bhojanshala-gate', {count: found.length, width: f ? f.max.z - f.min.z : NaN, height: f ? f.max.y - f.min.y : NaN, middle: f ? (f.min.z + f.max.z) / 2 : NaN, seen, piers: piers.length, openingWidth: d - a, openingHeight: height})
  }
  plates.sort((a, b) => a.x - b.x)
  // The gate in the common lobby: its plate, then a cut across the lobby on the line of its pillars.
  {
   const boards = []; scene.traverse(o => {if (!o.isInstancedMesh || o.geometry.type !== 'PlaneGeometry' /* the lettered face, not its brass rim */ || furniture.has(o.parent)) return; for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, m); box.copy(o.geometry.boundingBox).applyMatrix4(m.premultiply(o.matrixWorld)); if (box.min.x > 66 && box.max.x < 78 && box.min.z > -12 && box.max.z < -3 && box.max.x - box.min.x < .01 && box.max.z - box.min.z > 2) boards.push(box.clone())}})
   const f = boards[0], x = 67.386, z = f ? (f.min.z + f.max.z) / 2 : -7.85, rect = [x - .6, -14.4, x + .6, -1.3], low = cut(rect, 1, {reach: .1}), row = range(-13.8, -1.9, .01).map(v => low.solid(x, v)) /* between the two corner columns of the building */, runs = []
   for (let i = 0; i < row.length; i++) {if (i && row[i] === row[i - 1]) runs[runs.length - 1].n++; else runs.push({solid: row[i], n: 1})}
   // The columns round the lobby: where the face towards the court stands on each floor, for the corner column and the two beside it on either side.
   const faces = [.45, 4.05, 7.65].map(y => {const [low, high] = [1.6, 3].map(h => cut([67.2, -15.6, 76.6, -.1], y + h, {reach: .1})); return [[67.5, low], [71.753, high], [76.207, high]].flatMap(([u, c]) => [range(0, 1.8, .01).map(d => -13.7 - d), range(0, 1.8, .01).map(d => -2 + d)].map(l => l.find(v => c.solid(u, v)) ?? NaN))}) // the round shafts do not count in a cut, their capitals do
   put('lobby-columns', {columns: faces.flat().filter(v => !isNaN(v)).length, apart: Math.max(...faces[0].map((v, i) => Math.max(v, faces[1][i], faces[2][i]) - Math.min(v, faces[1][i], faces[2][i])))})
   const over = cut(rect, 3, {up: true, reach: 5}), top = cut([x - .6, -11, x + .6, -4.7], 10.5, {reach: 10, step: .04}), gaps = runs.filter(q => !q.solid).map(q => q.n * .01)
   let ownPlate = 0; scene.traverse(o => {if (o.isInstancedMesh && o.material.userData.sign === 'Lobby gate') ownPlate += o.instanceMatrix.count})
   // Anything green-blue or indigo within the gate's own outline.
   const own = new T.Box3(new T.Vector3(66, 0, -14.2), new T.Vector3(68.8, 9, -1.5)), part = new T.Box3(), turn = new T.Matrix4(); let blue = 0
   scene.traverse(o => {if (!o.isMesh || furniture.has(o.parent) || ![0x1f7276, 0x27336f].includes(o.material.color?.getHex())) return; o.geometry.computeBoundingBox(); for (let i = 0; i < (o.isInstancedMesh ? o.instanceMatrix.count : 1); i++) {if (o.isInstancedMesh) {o.getMatrixAt(i, turn); turn.premultiply(o.matrixWorld)} else turn.copy(o.matrixWorld); part.copy(o.geometry.boundingBox).applyMatrix4(turn); if (own.containsBox(part)) blue++}})
   put('lobby-gate', {count: boards.length, ownPlate, blue, x: f ? f.min.x + .5775 /* the plate stands .77 m in front of the pillars' line, at .75 of the size */ : NaN, z, plateWidth: f ? f.max.z - f.min.z : NaN, pillars: runs.filter(q => q.solid).length, clearWidth: gaps[2] ?? NaN, clearHeight: Math.min(...range(x - .3, x + .3, .05).map(u => over.level(u, z)).filter(v => !isNaN(v))), height: Math.max(...points([x - .5, -10.9, x + .5, -4.8], .04).map(([u, v]) => top.level(u, v)).filter(v => !isNaN(v))), besideNorth: gaps[0] ?? NaN, besideSouth: gaps[4] ?? NaN})
  }
  {const tint = {maroon: [0, 0], indigo: [0, 0]}, one = new T.Matrix4(), at = new T.Vector3()
   scene.traverse(o => {const k = {0x7a2320: 'maroon', 0x27336f: 'indigo'}[o.material?.color?.getHex()]; if (!k || !o.isInstancedMesh || furniture.has(o.parent)) return; for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, one); at.setFromMatrixPosition(one.premultiply(o.matrixWorld)); if (Math.abs(at.z - 18) < 1.2) for (const [n, x] of [ROAD_GATE, 63.77].entries()) if (Math.abs(at.x - x) < (n ? 8 : 5)) tint[k][n]++}})
   let green = 0; scene.traverse(o => {for (const m of [o.material ?? []].flat()) if ([0x1f7276, 0x2d6e6a, 0x1c5a48].includes(m.color?.getHex()) || /vec3\(\.012,\.155,\.165\)|vec3\(\.008,\.17,\.17\)/.test(m.userData.paint ?? '')) green++})
   put('gate-colours', {green, maroonMain: tint.maroon[0], maroonSecond: tint.maroon[1], indigoMain: tint.indigo[0], indigoSecond: tint.indigo[1]})}
  // The interiors after the client's pictures of 2026-12-29.
  {
   const levels = {w0: 0, w1: 1, e0: 0, e1: 1, e2: 2}, empty = [], m = new T.Matrix4(), art = new Set()
   const pieces = rooms.filter(r => !r.plain).map(r => {const at = []; r.group.traverse(o => {if (!o.isInstancedMesh || !o.material.userData.room) return; for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, m); at.push([m.elements[12], m.elements[14]])}}); return {b: r.b, f: r.f, at}})
   for (const [id, floor, x0, z0, x1, z1] of lived) {let n = 0; for (const r of pieces) if (r.b === floor[0] && r.f === levels[floor]) for (const [x, z] of r.at) if (x > x0 && x < x1 && z > z0 && z < z1) n++; if (n < 12) empty.push(id)}
   scene.traverse(o => {const q = o.material?.userData?.room?.art; if (q) art.add(q)})
   if (empty.length) console.log('Rooms without furniture: ' + empty.join(', '))
   // The name boards over the doors: each door of the plan between two rooms that has one, by where it stands, and the boards that another piece of furniture covers.
   {
    const box = new T.Box3(), size = new T.Vector3(), boards = [], others = [], levelOf = r => r.b + r.f, inside = new Map(rooms.map(r => [r, /^boards/.test(r.id)]))
    for (const r of rooms) r.group.traverse(o => {
     if (!o.isInstancedMesh || !o.material.userData.room) return
     o.geometry.computeBoundingBox()
     for (let i = 0; i < o.instanceMatrix.count; i++) {
      o.getMatrixAt(i, m); m.premultiply(o.matrixWorld); box.copy(o.geometry.boundingBox).applyMatrix4(m).getSize(size)
      if (inside.get(r)) {if (size.y > .2 && Math.min(size.x, size.z) > .02) boards.push([levelOf(r), box.clone()])} else if (box.max.y - r.group.position.y > 2.2 && Math.max(size.x, size.z) < 4) others.push([levelOf(r), box.clone()])
     }
    })
    const main = /^(vaiyavach|gochari|sadhu|sadhvi|office|kitchen$|storage|bhojnalay|gyan shala$|computer classroom$|playschool$|knitting and weaving room$|changing|vividhalakshi|opd|(fe)?male treatment (room )?\d$|medical shop$|meditation|naturotherapy|doctors room)|wellness room/i, bare = []
    for (const {id, floor, name, clear: [x0, z0, x1, z1]} of named) {
     if (!main.test(name)) continue
     const near = boards.some(([k, b]) => {const x = (b.min.x + b.max.x) / 2, z = (b.min.z + b.max.z) / 2; return k === floor && x > x0 - .4 && x < x1 + .4 && z > z0 - .4 && z < z1 + .4 && !(x > x0 + .05 && x < x1 - .05 && z > z0 + .05 && z < z1 - .05)})
     if (!near) bare.push(id)
    }
    const covered = boards.filter(([k, b]) => others.some(([q, c]) => k === q && b.clone().expandByScalar(-.006).intersectsBox(c)) || boards.some(([q, c]) => c !== b && k === q && b.intersectsBox(c)))
    if (bare.length) console.log('Rooms without a name board over a door: ' + bare.join(', '))
    if (covered.length) console.log('Covered boards at ' + covered.map(([k, b]) => k + ' ' + b.min.toArray().map(v => v.toFixed(2))).join('; '))
    put('door-boards', {boards: boards.length, bare: bare.length, covered: covered.length})
   }
   // The care rooms: mattresses (as long and thick as one of a single bed), and free-standing cupboards (a body or panel taller than 1.5 m).
   {
    const care = lived.filter(([id]) => /vaiyavach/.test(id)).map(([id, floor, ...rect]) => ({id, floor, rect, beds: [], tall: 0})), box = new T.Box3(), size = new T.Vector3(), mid = new T.Vector3()
    for (const r of rooms.filter(r => !r.plain)) r.group.traverse(o => {
     if (!o.isInstancedMesh || !o.material.userData.room) return
     o.geometry.computeBoundingBox()
     for (let i = 0; i < o.instanceMatrix.count; i++) {
      o.getMatrixAt(i, m); box.copy(o.geometry.boundingBox).applyMatrix4(m).getSize(size); box.getCenter(mid)
      const q = care.find(q => q.floor[0] === r.b && levels[q.floor] === r.f && mid.x > q.rect[0] && mid.x < q.rect[2] && mid.z > q.rect[1] && mid.z < q.rect[3]); if (!q) continue
      const long = Math.max(size.x, size.z), wide = Math.min(size.x, size.z)
      if (long > 1.75 && long < 1.95 && wide > .8 && wide < .95 && size.y > .12 && size.y < .3) q.beds.push(box.clone())
      if (size.y > 1.5 && wide > .3) q.tall++
     }
    })
    const apart = care.map(({beds: [a, b]}) => a && b ? Math.max(a.min.x - b.max.x, b.min.x - a.max.x, a.min.z - b.max.z, b.min.z - a.max.z) : 0), odd = care.filter(q => q.beds.length !== 2 || q.tall)
    if (odd.length) console.log('Care rooms without two beds or with a cupboard: ' + odd.map(q => `${q.id} (${q.beds.length} beds, ${q.tall} tall)`).join(', '))
    put('care-room-beds', {rooms: care.length, fewestBeds: Math.min(...care.map(q => q.beds.length)), mostBeds: Math.max(...care.map(q => q.beds.length)), apart: Math.min(...apart), cupboards: care.reduce((n, q) => n + q.tall, 0)})
   }
   // Sinks let into a table, at the end of each basin passage of the hall for nuns: the bowl, and the table top round it.
   {
    const box = new T.Box3(), size = new T.Vector3(), bowls = {west: [], east: []}, tops = {west: [], east: []}
    for (const r of rooms.filter(r => !r.plain && r.b === 'w' && r.f === 0)) r.group.traverse(o => {
     if (!o.isInstancedMesh || !o.material.userData.room) return
     o.geometry.computeBoundingBox()
     for (let i = 0; i < o.instanceMatrix.count; i++) {
      o.getMatrixAt(i, m); box.copy(o.geometry.boundingBox).applyMatrix4(m).getSize(size)
      if (box.min.z < -21.9 || box.max.z > -20.28) continue
      const side = box.min.x > 24.4 && box.max.x < 27.52 ? 'west' : box.min.x > 35.02 && box.max.x < 38.13 ? 'east' : null; if (!side) continue
      if (size.y > .12 && size.y < .2 && size.z > .4 && size.z < .6 && size.x > .3 && size.x < .45) bowls[side].push(box.clone())
      if (size.y > .02 && size.y < .06 && size.z > 1.2 && size.x > .45) tops[side].push(box.clone())
     }
    })
    const sunk = side => bowls[side].filter(b => tops[side].some(t => b.min.x > t.min.x && b.max.x < t.max.x && b.min.z > t.min.z && b.max.z < t.max.z && Math.abs(b.max.y - t.max.y) < .01 && b.min.y < t.min.y - .08))
    put('sadhvi-sinks', {west: sunk('west').length, east: sunk('east').length, wayBeside: Math.min(...tops.west.map(t => 26.06 - t.max.x), ...tops.east.map(t => t.min.x - 36.47))})
   }
   put('interiors', {rooms: lived.length, empty: empty.length, paintings: [...art].filter(q => /^mural_/.test(q)).length, medallion: art.has('floor_medallion'), inlay: art.has('inlay_diamond'), prints: art.has('print_maroon') && art.has('print_indigo')})
  }
  // What the client added with pictures on 2026-12-29: the river floor, the gilded railing, the seats on the plot and the name plates on the wall.
  {
   const boxes = (hex, test) => {const m = new T.Matrix4(), b = new T.Box3(), s = new T.Vector3(), c = new T.Vector3(), found = []; scene.traverse(o => {if (!o.isInstancedMesh || o.geometry.type !== 'BoxGeometry' || o.material.color?.getHex() !== hex || furniture.has(o.parent)) return; for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, m); b.copy(new T.Box3(new T.Vector3(-.5, -.5, -.5), new T.Vector3(.5, .5, .5))).applyMatrix4(m.premultiply(o.matrixWorld)); b.getSize(s); b.getCenter(c); if (test(s, c)) found.push(c.clone())}}); return found}
   let river = 0, vines = 0, plates = 0; scene.traverse(o => {if (!o.isMesh) return; if (/LAP=vec3/.test(o.material.userData?.paint ?? '')) river = (o.material.userData.paint.match(/side=wPos/) ? 2 : 1); if (o.geometry.userData.part === 'leaf railing') vines += o.isInstancedMesh ? o.instanceMatrix.count : 1; if (o.material.userData?.sign === 'Paras Vatika') plates += o.isInstancedMesh ? o.instanceMatrix.count : 1})
   // The flower mandir in the front yard. The cut lies above the foot of the wall and below the edge of the plinth.
   {
    const n = {}, rail = new T.Box3(), one = new T.Box3(), m = new T.Matrix4(); scene.traverse(o => {const k = o.geometry?.userData.part; if (!o.isMesh || !/^(flower (dome|spire|railing)|petal bed|lotus niche)$/.test(k)) return; n[k] = (n[k] ?? 0) + (o.isInstancedMesh ? o.instanceMatrix.count : 1); if (k !== 'flower railing') return; o.geometry.computeBoundingBox(); for (let i = 0; i < (o.isInstancedMesh ? o.instanceMatrix.count : 1); i++) {m.identity(); if (o.isInstancedMesh) o.getMatrixAt(i, m); rail.union(one.copy(o.geometry.boundingBox).applyMatrix4(m.premultiply(o.matrixWorld)))}})
    const c = cut([-14, 9, -3.6, 18.4], .5, {what: 'all'}), holesAt = Object.fromEntries([1.3, 1.9, 2.5].map(y => [y, cut([-14.3, 9, -3.3, 9.3], y)])), xs = range(-13.4, -4.2, .1), wall = Math.min(...range(16, 18.2, .02).filter(z => c.solid(-8.78, z)))
    const signs = []; scene.traverse(o => {if (o.isMesh && o.material.userData?.sign === 'Palitana Taleti') for (let i = 0; i < (o.isInstancedMesh ? o.instanceMatrix.count : 1); i++) {m.identity(); if (o.isInstancedMesh) o.getMatrixAt(i, m); {m.premultiply(o.matrixWorld); signs.push({x: m.elements[12], y: m.elements[13], z: m.elements[14], h: Math.hypot(m.elements[4], m.elements[5], m.elements[6]), w: Math.hypot(m.elements[0], m.elements[1], m.elements[2])})}}})
    const foil = {n: 0, cover: 0, gold: 0}; scene.traverse(o => {if (!o.isMesh || o.geometry.userData.part !== 'foil layer') return; foil.n++; const p = o.geometry.attributes.position, k = o.geometry.attributes.color, seen = new Set(); let gold = 0; for (let i = 0; i < p.count; i++) {seen.add(Math.floor((p.getX(i) + 23.9) / .1) + ',' + Math.floor(p.getZ(i) / .1)); if (k.getZ(i) < .6 * k.getX(i)) gold++} foil.cover = Math.min(1, seen.size / (96 * 14.5)); foil.gold = gold / p.count})
    const board = signs.find(q => Math.abs(q.z - 9.32) < .1) ?? {x: NaN, y: NaN, w: NaN, h: NaN}, holes = range(-14.2, -3.4, .1).filter(x => [1.3, 1.9, 2.5].some(y => !holesAt[y].solid(x, 9.10))).length
    // Rose petals over the leaf (share of the cells of 10 cm they reach), and no red garland: flower heads on the bed in front of the wheels.
    const roses = {n: 0, cells: new Set(), malas: 0}; scene.traverse(o => {
     if (!o.isMesh) return
     if (o.geometry.userData.part === 'rose petals') {roses.n++; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) roses.cells.add(Math.floor((p.getX(i) + 23.9) / .1) + ',' + Math.floor(p.getZ(i) / .1))}
     if (o.isInstancedMesh && o.instanceColor) for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, m); m.premultiply(o.matrixWorld); const [x, y, z] = m.elements.slice(12, 15); if (x > -13.6 && x < -4 && y > .1 && y < 1 && z > 11.3 && z < 12.3) roses.malas++}
    })
    put('flower-shrine', {rosePetals: roses.n, roseCover: Math.min(1, roses.cells.size / (96 * 14.5)), malas: roses.malas, foil: foil.n, foilCover: foil.cover, gold: foil.gold, boards: signs.length, boardWidth: board.w, boardMiddle: board.x, boardBottom: board.y - board.h / 2, boardTop: board.y + board.h / 2, windows: holes, middle: (rail.min.x + rail.max.x) / 2, domes: n['flower dome'] ?? 0, spires: n['flower spire'] ?? 0, niches: n['lotus niche'] ?? 0, bed: n['petal bed'] ?? 0, railing: n['flower railing'] ?? 0, touching: xs.filter(x => range(9.1, 10.6, .02).every(z => c.solid(x, z))).length / xs.length, wayLeft: wall - rail.max.z})
   }
   let rooms = 0; scene.traverse(o => {if (o.isInstancedMesh && o.material.userData?.sign === 'Lift room') rooms += o.instanceMatrix.count}); put('lift-room-plates', {count: rooms})
   put('roof-river', {painted: Math.min(1, river), panels: river}); put('tree-railing', {vines}); put('wall-plates', {count: plates}); put('plot-seats', {mats: boxes(0x5a1420, (s, c) => Math.abs(s.x - 2.3) < .01 && Math.abs(s.z - 1.5) < .01 && c.x < -28).length})
  }
  // The pieces made after the client's pictures of 2026-12-29, by the names their shapes carry.
  {
   const n = {}, m = new T.Matrix4(); let hull = 0, inside = 0, white = 0, wine = 0, orange = 0, flower = 0, wide = 0
   const inCourt = (x, z) => x > 89.6 && x < 118.3 && z > -27 && z < 1.7
   scene.traverse(o => {
    if (!o.isMesh) return; const part = o.geometry.userData.part, c = o.material.color?.getHex(), count = o.isInstancedMesh ? o.instanceMatrix.count : 1; if (part) n[part] = (n[part] ?? 0) + count
    if (o.userData.part === 'deck flower') {flower++; wide = 2 * o.geometry.parameters.radius}
    const wineLeaf = !!o.material.userData.wine, bloom = [0xf07c12, 0xf8bd22, 0xfaf5ea].indexOf(c), ring = part === 'ship window'
    if (o.isInstancedMesh && (wineLeaf || bloom >= 0 || ring)) for (let i = 0; i < count; i++) {o.getMatrixAt(i, m); m.premultiply(o.matrixWorld); const [x, y, z] = m.elements.slice(12)
     if (ring) z > 6.7 && z < 6.85 && x < BOWSTAIR.top1 ? inside++ : hull++
     // The gold hearts of the lotuses in the pool, beads of less than 3.5 cm, are not flowers of their own.
     else if (inCourt(x, z) && y < 2 && !(bloom === 1 && m.getMaxScaleOnAxis() < .035)) wineLeaf ? wine++ : bloom === 2 ? white++ : orange++}
   })
   put('ship-windows', {onHull: hull}); put('stair-windows', {count: Math.min(inside, n['stair window'] ?? 0), pools: n['sun pool'] ?? 0}); put('stairwell-railing', {screens: n['stair screen'] ?? 0, balusters: n['stair baluster'] ?? 0, newels: n['stair newel'] ?? 0}); put('deck-flower', {count: flower, width: wide})
   {const plates = []; scene.traverse(o => {if (o.isMesh && o.material.userData?.sign === 'Vividhalakshi Hall') for (let i = 0; i < (o.isInstancedMesh ? o.instanceMatrix.count : 1); i++) {m.identity(); if (o.isInstancedMesh) o.getMatrixAt(i, m); m.premultiply(o.matrixWorld); const e = m.elements; plates.push([e[12], e[13], e[14], Math.hypot(e[0], e[1], e[2])])}}); const [x, y, z, width] = plates[0] ?? [NaN, NaN, NaN, NaN]; put('hall-plate', {count: plates.length, x, y, front: z, width})}
   // The three shrines in the walls of the stair: how far each murti and the back lie behind the face of the wall, how far the frame stands out into the way, and whether there is stone right behind it.
   {const parts = [], idols = new Set(); scene.traverse(o => {if (!o.isMesh || !(o.userData.stairShrine || o.userData.stairMurti)) return; o.geometry.computeBoundingBox(); parts.push([o, o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)])})
    let count = 0, deep = 0, out = 0, behindFace = 0, backed = 0
    for (const q of BOWSTAIR.niches) {
     const w = new T.Vector3(Math.sin(q.a), 0, Math.cos(q.a)), foot = new T.Vector3(q.x, RISE + q.y, q.z), face = foot.dot(w), near = parts.filter(([, b]) => b.distanceToPoint(foot.clone().addScaledVector(w, -q.deep / 2).setY(foot.y + q.tall / 2)) < q.half + .3)
     const reach = b => {const l = [b.min, b.max].map(v => v.x * w.x + v.z * w.z); return [Math.min(...l), Math.max(...l)]}
     if (near.some(([o]) => o.userData.stairShrine)) count++
     for (const [o, b] of near) {const [lo, hi] = reach(b); deep = Math.max(deep, face - lo); out = Math.max(out, hi - face); if (o.userData.stairMurti) {idols.add(o.userData.stairMurti + q.x); if (hi < face) behindFace++}}
     const from = foot.clone().addScaledVector(w, -q.deep - .02).setY(foot.y + q.tall / 2), all = []; scene.traverse(o => {if (o.isMesh && !parts.some(([p]) => p === o)) all.push(o)}); if (new T.Raycaster(from, w.clone().negate(), 0, .2).intersectObjects(all, false).length) backed++
    }
    const meshes = parts.filter(([o]) => o.userData.stairMurti).length; put('stair-shrines', {count, murtis: idols.size, inside: behindFace === meshes, deep, standsOut: out, backed})}
   // Lamps and carved panels inside the two mandirs. The globes on the walls are larger than those round a hanging lamp.
   {const n = {hangingAbove: 0, hangingBelow: 0, wallAbove: 0, wallBelow: 0, endPanels: 0}; scene.traverse(o => {const k = o.geometry?.userData.part; if (!o.isInstancedMesh) return; for (let i = 0; i < o.instanceMatrix.count; i++) {
     o.getMatrixAt(i, m); const e = m.elements, where = e[13] > RISE + 7.4 ? 'Above' : 'Below'
     if (k === 'hanging lamp') n['hanging' + where]++; else if (k === 'lamp globe' && Math.abs(e[5] - .085) < .005) n['wall' + where]++
     else if (o.geometry.type === 'BoxGeometry' && Math.abs(e[5] - 1.7) < .001 && Math.abs(e[0] - .1125) < .004 /* .12 less the 6 mm of settle.js */ && e[13] > RISE + 7.4) n.endPanels++}}); put('mandir-interiors', n)}
   // The walls of the last flight are one smooth face each, and the second flight has lamps of its own: globes on its wall, between the two landings.
   {const n = {smoothWalls: 0, lampsOnSecondFlight: 0}; scene.traverse(o => {if (!o.isMesh) return; const k = o.geometry.userData.part; if (k === 'stair lining') n.smoothWalls++
     if (k === 'lamp globe' && o.isInstancedMesh) for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, m); const e = m.elements; if (e[14] > BOWSTAIR.side[0] && e[14] < BOWSTAIR.side[1] && e[12] > BOWSTAIR.land1 && e[12] < BOWSTAIR.top1 && Math.abs(e[5] - .085) < .005) n.lampsOnSecondFlight++}}); put('stair-finish', n)}
   {const n = {pendant: 0, shells: 0, flowers: 0, fans: 0, figure: 0, frieze: 0}, b = new T.Box3(); let stone = null; scene.traverse(o => {if (!o.isInstancedMesh || o.material.customProgramCacheKey() !== 'hall-ceiling') return; stone = o.material; const part = o.geometry.userData.part?.split(' ')[1]; if (part in n) n[part] += o.instanceMatrix.count; if (!['figure', 'stalk', 'rim'].includes(part)) return; o.computeBoundingBox(); b.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld))})
    // The lowest point is the tip of the pendant or the rim; the height is measured from there down to the floor, beside the middle. White: the colour of the open faces is pale and hardly tinted.
    const face = stone && (() => {const s = {vertexShader: '', fragmentShader: '#include <color_fragment>', uniforms: {}}; stone.onBeforeCompile(s); return s.fragmentShader.match(/face=vec3\(([^)]+)\)/)[1].split(',').map(Number)})()
    const ray = new T.Raycaster(new T.Vector3((b.min.x + b.max.x) / 2 + 1, b.min.y - .02, .6), new T.Vector3(0, -1, 0), 0, 8), all = []; scene.traverse(o => {if (o.isMesh && !furniture.has(o.parent)) all.push(o)})
    // Looking straight up all over the hall, 4.8 m to either end and 3.75 m to either side: wherever the eye reaches the height of the flat ceiling, it must meet carving. Pillars and lamps end lower and do not count.
    let bare = 0; if (stone) {const mid = (b.min.x + b.max.x) / 2, hall = new T.Box3(new T.Vector3(mid - 5, b.min.y - .1, -3.9), new T.Vector3(mid + 5, b.max.y + .5, 3.9)), q = new T.Box3(), near = all.filter(o => {const g = o.isInstancedMesh ? o : o.geometry; g.computeBoundingBox(); return q.copy(g.boundingBox).applyMatrix4(o.matrixWorld).intersectsBox(hall)})
     for (let i = 0; i < 12; i++) for (let j = 0; j < 9; j++) {const hit = new T.Raycaster(new T.Vector3(mid - 4.8 + i * 9.6 / 11, b.min.y - .02, -3.75 + j * 7.5 / 8), new T.Vector3(0, 1, 0), 0, 3).intersectObjects(near, false)[0]; if (!hit || hit.point.y > b.min.y + .6 && hit.object.material.customProgramCacheKey() !== 'hall-ceiling') bare++}}
    put('hall-ceiling', {bare, pendant: n.pendant, shells: n.shells, flowers: n.flowers, fans: n.fans, figures: n.figure, frieze: n.frieze, white: !!face && Math.min(...face) > .55 && Math.max(...face) / Math.min(...face) < 1.6, width: b.max.x - b.min.x, headroom: stone ? ray.intersectObjects(all, false)[0]?.distance ?? NaN : NaN})}
   {const boxes = [], b = new T.Box3()
    scene.traverse(o => {if (o.userData.lowerBhandar) boxes.push(o)})
    if (boxes.length) b.setFromObject(boxes[0])
    const c = b.getCenter(new T.Vector3())
    const ray = new T.Raycaster(new T.Vector3(c.x, b.max.y + .1, c.z), new T.Vector3(0, -1, 0))
    const hit = ray.intersectObjects(boxes, true)[0]
    put('lower-bhandar', {opening: !!hit?.object.userData.lowerMoneySlot && hit.distance > .15, count: boxes.length, offset: Math.hypot(c.x - (11.3 + SHIP), c.z - HOLD.axis), width: b.max.z - b.min.z, foot: b.min.y - RISE - BOWSTAIR.low})}
   {const all = [], b = new T.Box3(), r = new T.Box3(); let round = null, slots = 0; scene.traverse(o => {if (o.userData.moneySlot) slots++; if (o.userData.bhandar) all.push(o); if (o.geometry?.type === 'CircleGeometry' && o.position.y > RISE + 7.4 && (!round || o.position.x < round.position.x)) round = o})
    if (all[0]) b.setFromObject(all[0]); if (round) r.setFromObject(round); put('bhandar', {count: all.length, slots: slots, offMiddle: Math.abs(b.min.z + b.max.z) / 2, fromCircle: r.min.x - b.max.x, length: b.max.z - b.min.z, onFloor: b.min.y - r.min.y})}
   put('sanctum-lights', {pools: n['sanctum pool'] ?? 0}); put('moon-garden', {white, wine, orange})
   // The canopy in the garden pool: its dome, the arches between its eight pillars, and the water that is left round its lowest step.
   {const dome = new T.Box3(), one = new T.Box3(), pool = new T.Box3(); scene.traverse(o => {if (!o.isMesh) return; const part = o.geometry.userData.part; if (part === 'moon dome') {o.geometry.computeBoundingBox(); o.getMatrixAt(0, m); dome.copy(o.geometry.boundingBox).applyMatrix4(m.premultiply(o.matrixWorld))} else if (o.material.userData.water && !furniture.has(o.parent)) {one.setFromObject(o); if (one.min.x > 89.6 && one.max.x < 118.3 && one.min.z > -27) pool.copy(one)}})
    const c = pool.getCenter(new T.Vector3()), steps = cut([pool.min.x + .3, pool.min.z + .3, pool.max.x - .3, pool.max.z - .3], .5, {reach: .1}); let half = 0
    for (let d = 0; d < 2.1; d += .02) if (steps.solid(c.x + d, c.z)) half = d
    put('moon-canopy', {domes: n['moon dome'] ?? 0, arches: n['moon arch'] ?? 0, domeWidth: dome.max.x - dome.min.x, domeTop: dome.max.y, offPool: Math.hypot((dome.min.x + dome.max.x) / 2 - c.x, (dome.min.z + dome.max.z) / 2 - c.z), waterBeside: (pool.max.x - pool.min.x) / 2 - half, lanterns: n['moon lantern'] ?? 0})}
   put('roof-edges', {gables: n.roofEdge ?? 0})
   // These landmarks are horizontal pixels in the generated frieze. Verify the loaded artwork before
   // projecting them through its actual UVs, so replacing the image or shifting it off the mountain fails.
   const carving = {gatewayLeft: 0, templesRight: 0, mandirs: 0, trees: 0, pilgrims: 0, illustrated: false}
   let mountain; scene.traverse(o => {if (o.material?.userData.shipRock) mountain = o})
   const map = mountain?.material.map, uv = mountain?.geometry.attributes.uv1
   if (uv && map?.channel === 1 && mountain.material.normalMap?.channel === 1 && map.image?.width === 4096) {
    const data = await (await fetch(map.image.src)).arrayBuffer()
    const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data)), v => v.toString(16).padStart(2, '0')).join('')
    carving.illustrated = digest === 'f02d6733e06609067ab7396f9dff45203c97c55070c93a93b3c3dc6f50a41a6f'
    const marks = {
     gateway: [214], mandirs: [742, 1177, 1601, 1985],
     // Trees with a visible trunk, excluding the crown behind the first temple.
     trees: [120, 325, 370, 525, 820, 934, 994, 1083, 1300, 1368, 1446, 1720, 1775, 1830, 1997],
     pilgrims: [107, 187, 212, 237, 311, 353, 396, 452, 500, 541, 593, 647, 695, 735, 774, 807, 838, 874, 904, 930, 965, 998, 1031, 1063, 1089, 1358, 1405, 1448, 1484, 1512, 1693, 1726, 1756, 1782, 1810, 1854, 2106]
    }
    const pos = mountain.geometry.attributes.position, point = new T.Vector3()
    // The depth of the rock along the middle third of its height, from the furthest in to the furthest out, on the straight north side.
    {const out = []; for (let i = 0; i < pos.count; i++) if (pos.getZ(i) < 0 && pos.getX(i) > 12 && pos.getX(i) < 32 && Math.abs(pos.getY(i) - .8) < .05) out.push(-pos.getZ(i)); carving.relief = Math.max(...out) - Math.min(...out)}
    let prev = -Infinity
    for (let i = 0; i < uv.count; i++) {
     if (Math.abs(uv.getY(i) - .5) > .0001) continue
     const u = uv.getX(i)
     point.fromBufferAttribute(pos, i).applyMatrix4(mountain.matrixWorld)
     for (const [kind, cols] of Object.entries(marks)) for (const col of cols) {
      const at = Math.floor(u - col / 4096) + col / 4096
      if (!Number.isFinite(prev) || at <= prev) continue
      if (kind !== 'gateway') carving[kind]++
      if (point.z > 0 && point.x < DOOR.x && point.x > DOOR.x - 8 && kind === 'gateway') carving.gatewayLeft++
      if (point.z > 0 && point.x > DOOR.x && point.x < DOOR.x + 12 && kind === 'mandirs') carving.templesRight++
     }
     prev = u
    }
   }
   put('carved-mountain', carving)
  }
  // The dress of the façades: its pieces by name, and a look straight through the middle of every full window and door on the ground floor and in the garden building.
  {
   const n = {}, dress = []; scene.traverse(o => {
    if (!o.isInstancedMesh || !o.material.userData.facade) return; dress.push(o)
    for (const k of new Set([o.geometry.userData.part, o.material.userData.facade])) n[k] = (n[k] ?? 0) + o.instanceMatrix.count
   })
   const ray = new T.Raycaster(); let blocked = 0
   for (const k of ['w0', 'e0', 'e1', 'e2']) for (const [list, up] of [[plan.floors[k].win, 1.7], [plan.floors[k].doors, 1.2]]) for (const [ax, c0, c1, lo, hi] of list) {
    if (hi - lo < 1 && up > 1.5) continue
    const c = (c0 + c1) / 2, m = (lo + hi) / 2 + .12, y = .45 + 3.6 * k[1] + up, from = new T.Vector3(ax ? c - .6 : m, y, ax ? m : c - .6)
    if (up > 1.5 && plan.stairs.some(s => s.ax !== ax && Math.abs(c - s.end) < .5)) continue
    ray.set(from, new T.Vector3(ax ? 1 : 0, 0, ax ? 0 : 1)); ray.near = 0; ray.far = 1.2; if (ray.intersectObjects(dress, false).length) blocked++
   }
   // The open ends of the lobbies and passages (OPEN_ENDS in building.js) stay open up to their arch: [storey, axis, wall line, from, to, heights over the floor].
   for (const [f, ax, c, lo, hi, ups] of [[1, 0, 11.17, -16.44, -14.51, [1.7, 2.6]], [0, 0, 9.43, 45.87, 48.92, [1.7, 3.3]], [0, 0, 9.43, 58.22, 59.96, [1.7, 3.3]], ...[0, 1, 2].flatMap(f => [[f, 1, 67.3, -16.16, -14.29, [1.7, 2.6]], [f, 1, 67.3, -1.44, .72, [1.7, 2.6]]])]) for (const up of ups) for (const t of [.35, .5, .65]) {
    const m = lo + (hi - lo) * t, y = .45 + 3.6 * f + up; ray.set(new T.Vector3(ax ? c - .6 : m, y, ax ? m : c - .6), new T.Vector3(ax ? 1 : 0, 0, ax ? 0 : 1)); ray.near = 0; ray.far = 1.2; if (ray.intersectObjects(dress, false).length) blocked++
   }
   put('facade-dress', {arches: n['cusped arch'] ?? 0, trees: n['tree of life'] ?? 0, bands: n['painted band'] ?? 0, kalashes: n['parapet kalash'] ?? 0, lanterns: n['wall lantern'] ?? 0, blocked})
  }
  put('name-plates', {count: plates.length, width: plates[0]?.w ?? NaN, secondWidth: plates[1]?.w ?? NaN, height: plates[0]?.h ?? NaN, secondHeight: plates[1]?.h ?? NaN})
  const gates = plates.map(({x}) => {
   const rect = [x - 4.5, 16.9, x + 4.5, 19.1], slices = [1, 2, 3].map(y => cut(rect, y, {reach: .1})); let width = 9
   for (const z of range(17.4, 18.6, .05)) {const free = u => !slices.some(c => c.solid(u, z)); let a = x, b = x; while (a > x - 4.4 && free(a - .01)) a -= .01; while (b < x + 4.4 && free(b + .01)) b += .01; width = Math.min(width, b - a)}
   const over = cut(rect, 3.5, {up: true, reach: 8})
   const height = Math.min(...range(17.4, 18.6, .05).map(z => over.solid(x, z) ? 3.5 : over.level(x, z)).filter(v => !isNaN(v)))
   const shape = []; for (const y of [.9, 2.5, 4.2, 5.2, 6, 7, 8]) {const c = cut(rect, y, {reach: .1}); for (const [u, v] of points([-4.45, 16.95, 4.45, 19.05], .05)) shape.push(c.solid(x + u, v))}
   return {x, width, height, shape}
  })
  const [a, b] = gates; let differ = 0, any = 0
  if (a && b) a.shape.forEach((v, i) => {if (v || b.shape[i]) {any++; if (v !== b.shape[i]) differ++}})
  // The second gate piece by piece. Its widest maroon band in the middle is the roof (cornice). Sloping roofs, which the client had replaced, would be meshes of their own.
  // A stepped canopy has a square maroon step above its pier.
  let eaves = 0, slopes = 0; const steps = []
  if (b) scene.traverse(o => {
   const maroon = o.material?.color?.getHex() === 0x7a2320
   if (!o.isMesh || furniture.has(o.parent)) return
   if (!o.isInstancedMesh) {const q = new T.Box3().setFromObject(o); if (maroon && q.min.z > 16 && q.max.z < 20 && Math.abs((q.min.x + q.max.x) / 2 - b.x) < 8) slopes++; return}
   for (let i = 0; i < o.instanceMatrix.count; i++) {
    o.getMatrixAt(i, m); box.copy(o.geometry.boundingBox ?? (o.geometry.computeBoundingBox(), o.geometry.boundingBox)).applyMatrix4(m.premultiply(o.matrixWorld))
    const u = (box.min.x + box.max.x) / 2 - b.x, w = box.max.x - box.min.x, d = box.max.z - box.min.z, y = (box.min.y + box.max.y) / 2
    if (Math.abs((box.min.z + box.max.z) / 2 - 18) > .05 || Math.abs(u) > 7.6) continue
    if (maroon && Math.abs(u) < .1) eaves = Math.max(eaves, w)
    if (maroon && Math.abs(w - d) < .01 && w > 1 && y > 5.5) steps.push(u)
   }
  })
  // The main gate from outside to outside: every solid part of it above the road wall, columns, mouldings, cornice and canopies.
  let total = 0
  if (a) for (const y of [3.5, 6.19, 7.1, 7.35, 7.5, 7.75, 8.75, 9.2]) {const c = cut([a.x - 6, 17, a.x + 6, 19], y, {reach: .1}); for (const z of range(17.2, 18.8, .1)) for (const u of range(-6, 6, .02)) if (c.solid(a.x + u, z)) total = Math.max(total, 2 * Math.abs(u))}
  // The body of a pillar of the main gate, at a height where neither a panel nor a moulding stands out.
  const body = [NaN, NaN]; if (a) {const c = cut([a.x - 4, 16.8, a.x - 1.5, 19.2], 3.83, {reach: .1}), us = range(-3.9, -1.6, .005).filter(u => c.solid(a.x + u, 18)), vs = us.length ? range(16.9, 19.1, .005).filter(z => c.solid(a.x + (us[0] + us.at(-1)) / 2, z)) : []; if (vs.length) {body[0] = us.at(-1) - us[0]; body[1] = vs.at(-1) - vs[0]}}
  put('gates', {pillarWidth: body[0], pillarDepth: body[1], mainTotalWidth: total, count: gates.length, mainX: a?.x, secondX: b?.x, mainClearWidth: a?.width, secondClearWidth: b?.width, mainClearHeight: a?.height, secondClearHeight: b?.height, sameDesign: any > 0 && differ / any < .01})
  // The second gate: how many separate pillars stand under its eaves, the width of each side passage, and the height of the whole.
  if (b) {
   const rect = [b.x - 8.4, 16.9, b.x + 8.4, 19.1], low = cut(rect, 1, {reach: .1}), row = range(-7.15, 7.15, .01).map(u => low.solid(b.x + u, 18)), runs = []
   for (let i = 0; i < row.length; i++) {if (i && row[i] === row[i - 1]) runs[runs.length - 1].n++; else runs.push({solid: row[i], n: 1})}
   const gaps = runs.filter((q, i) => !q.solid && i && i < runs.length - 1).map(q => q.n * .01), top = cut(rect, 14, {reach: 13, step: .04}), up = cut(rect, 2.5, {up: true, reach: 8})
   put('torana', {middleRoof: eaves, pillars: runs.filter(q => q.solid).length, passages: gaps.length, sidePassage: Math.min(gaps[0] ?? NaN, gaps[2] ?? NaN), sideArch: Math.min(...[-5.25, 5.25].map(u => up.level(b.x + u, 18))), slopes, canopies: new Set(steps.map(u => Math.round(u))).size, height: Math.max(...points(rect, .04).map(([x, z]) => top.level(x, z)).filter(v => !isNaN(v)))})
  } else put('torana', {slopes: NaN, canopies: 0, middleRoof: 0, pillars: 0, passages: 0, sidePassage: NaN, sideArch: NaN, height: NaN})
  const basin = water.filter(w => {const c = w.box.getCenter(new T.Vector3()); return c.x > 0 && c.x < 45.72 && Math.abs(c.z) < 9.5})
  const hsl = {}, s = basin[0]?.box.getSize(new T.Vector3()); basin[0]?.color.getHSL(hsl, T.SRGBColorSpace)
  let jets = 0; const t = new T.Matrix4(), at = new T.Vector3(); scene.traverse(o => {if (!o.isInstancedMesh || o.geometry.userData.part !== 'jet') return; for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, t); at.setFromMatrixPosition(t.premultiply(o.matrixWorld)); if (at.x > 0 && at.x < 45.72 && Math.abs(at.z) < 9.144) jets++}})
  put('ship-lake', {waters: basin.length, hue: (hsl.h ?? 0) * 360, coversBasin: s ? s.x * s.z / ((45.72 - .84) * (18.288 - .84)) : 0, jets, gardenPool: water.length - basin.length})
 }

 // Stern and bow: the horns, the elephants and the flags.
 {
  // Horns: what stands 1.5 m above the deck beside the bridge and beside the elephant, at either end.
  const horns = [[-2.7, 8 + SHIP], [37.5 + SHIP, 45.5]] /* the building in front of the bow starts beyond */.map(([a, b]) => {
   const rect = [a, -3.2, b, 3.2], c = cut(rect, deck + 1.5, {reach: .1}), high = cut(rect, deck + 5, {reach: 4, step: .02}), found = pieces(rect, .04, (x, z) => Math.abs(z) > 1.75 && c.solid(x, z)).filter(p => p.n > 15)
   return {n: found.length, top: Math.min(...found.map(p => Math.max(...points([p.x0 - .8, p.z0 - .2, p.x1 + .8, p.z1 + .2], .05).map(([x, z]) => high.level(x, z)).filter(v => !isNaN(v)))))}
  })
  // The standing pair at the bridge: how many, how far each stands from the bridge's middle line, their height, and the clear way between their plinths.
  // The small pair on top of the main gate, by their place on it.
  {const at = [], one = new T.Box3(); scene.traverse(o => {if (o.isMesh && o.userData.onGate && o.geometry.userData.part === 'standing elephant') {one.setFromObject(o); at.push({x: (one.min.x + one.max.x) / 2 - ROAD_GATE, h: one.max.y - one.min.y, feet: one.min.y, out: (one.max.z - 18.6) / (one.max.z - one.min.z), road: new T.Vector3(1, 0, 0).transformDirection(o.matrixWorld).z})}})
   const x = at.map(a => a.x).sort((a, b) => a - b); put('gate-elephants', {count: at.length, left: x[0], right: x[1], height: Math.min(...at.map(a => a.h)), feet: Math.min(...at.map(a => a.feet)), outside: Math.min(...at.map(a => a.out)), facingRoad: Math.min(...at.map(a => a.road))})}
  // The pair at the front steps of the main mandir: the skin of each, its head forward of its middle when it looks towards the bow.
  {const at = [], one = new T.Box3(); scene.traverse(o => {if (o.isMesh && o.userData.welcome && o.geometry.userData.part === 'standing elephant') {one.setFromObject(o); at.push({z: (one.min.z + one.max.z) / 2, inner: Math.min(Math.abs(one.min.z), Math.abs(one.max.z)), h: one.max.y - one.min.y, feet: one.min.y - deck, x0: one.min.x, x1: one.max.x, east: new T.Vector3(1, 0, 0).transformDirection(o.matrixWorld).x})}})
   const all = f => at.map(f), z = all(a => a.z)
   put('welcome-elephants', {count: at.length, uneven: Math.abs(z[0] + z[1]), height: Math.min(...all(a => a.h)), feet: Math.min(...all(a => a.feet)), west: Math.min(...all(a => a.x0)), east: Math.max(...all(a => a.x1)), wayBetween: 2 * Math.min(...all(a => a.inner)), facing: Math.min(...all(a => a.east))})}
  {const at = [], one = new T.Box3(), size = new T.Vector3(); scene.traverse(o => {if (o.isMesh && !o.userData.welcome && !o.userData.onGate && o.geometry.userData.part === 'standing elephant') {one.setFromObject(o); one.getSize(size); at.push([(one.min.z + one.max.z) / 2, size.y, one.min.x, one.max.x, one.min.y - roof])}})
   way = Math.min(...range(BRIDGE.foot, -3.45, BRIDGE.tread).filter(x => x > -4.7).map(x0 => {
    // One cut for each step between the two, .25 m over the tread, where a person's legs pass.
    const low = cut([x0, -3, x0 + BRIDGE.tread, 3], roof + BRIDGE.rise * (1 + Math.round((x0 - BRIDGE.foot) / BRIDGE.tread)) + .25, {reach: .02, step: .04}), x = x0 + BRIDGE.tread / 2
    let a = 0, b = 0; while (a > -2.9 && !low.solid(x, a)) a -= .02; while (b < 2.9 && !low.solid(x, b)) b += .02; return b - a}))
   put('bridge-elephants', {count: at.length, north: Math.min(...at.map(q => q[0])), south: Math.max(...at.map(q => q[0])), height: Math.min(...at.map(q => q[1])), east: Math.max(...at.map(q => q[3])), feet: Math.min(...at.map(q => q[4])), way})}
  // Flags: how many hang, how many staffs carry them, and how much longer than wide the flag is.
  {let flags = 0, staffs = 0, slim = 9; scene.traverse(o => {if (!o.isInstancedMesh) return; const {part} = o.geometry.userData, n = o.instanceMatrix.count; if (part === 'staff') staffs += n; if (part === 'dhwaja' && o.material.userData.dhwaja) {flags += n; const b = o.geometry.boundingBox ?? (o.geometry.computeBoundingBox(), o.geometry.boundingBox); slim = (b.max.y - b.min.y) / (b.max.x - b.min.x)}})
   put('temple-flags', {flags, staffs, slim})}
  // The elephant on the bow, without the standing ones, which wear the same materials: its box, and the open air left in front of it, up to the building behind.
  {const box = new T.Box3(), one = new T.Box3(); let skins = 0; scene.traverse(o => {if (!o.isMesh || !o.material.userData.figurehead || o.parent.position.x < 43 + SHIP) return; box.union(one.setFromObject(o)); if (o.geometry.userData.part === 'figurehead') skins++})
   const ray = new T.Raycaster(), all = []; scene.traverse(o => {if (o.isMesh && !furniture.has(o.parent) && !o.material.userData.figurehead) all.push(o)})
   const free = Math.min(...[.4, 1, 1.6, 2.2, 2.8, 3.1].flatMap(y => [-.4, 0, .4].map(z => {ray.set(new T.Vector3(box.max.x, deck + y, z), new T.Vector3(1, 0, 0)); return ray.intersectObjects(all, false)[0]?.distance ?? 9})))
   put('bow-elephant', {count: skins, aboveDeck: box.max.y - deck, east: box.max.x, middle: Math.abs(box.min.z + box.max.z) / 2, free})}
  put('horns', {west: horns[0].n, east: horns[1].n, topAboveDeck: Math.min(...horns.map(h => h.top)) - deck})
 }
 return out
}

// Runs in the page, in roof mode: the walking rules round the tree. A ring of points 2.5 m from its middle, flooded from the east one
// without leaving a square round the tree, and the way there from the middle of the terrace.
function walkRound({x, z}) {
 const ring = Array.from({length: 36}, (_, i) => [x + 2.5 * Math.cos(i * Math.PI / 18), z + 2.5 * Math.sin(i * Math.PI / 18)])
 document.getElementById('roof').click(); viewAt(22, -16); const fromTerrace = !!viewRoute(...ring[0])
 viewAt(...ring[0]); const shut = viewReach(ring, [x - 3.4, z - 3.4, x + 3.4, z + 3.4]).length
 return {ringShut: shut, fromTerrace}
}

// From behind the ship's door, reached from the landing outside, into the lower mandir, before the idols, into its far corners and into both rooms. Counts the places that cannot be reached.
function walkIn([x, entry, SHIP]) {
 document.getElementById('walk').click(); for (const z of [9.9, 8.9, 8, 7]) viewAt(x, z)
 return {shut: [[entry, 0], [entry, -3], [10.7 + SHIP, 0], [11.4 + SHIP, -1.5], [11.4 + SHIP, 1.5], [14.4 + SHIP, -5.4], [14.4 + SHIP, 5.4], [27 + SHIP, -5.8], [27 + SHIP, 4.2], [29.5 + SHIP, -5], [35.6 + SHIP, -3.7], [29.5 + SHIP, -2], [29.5 + SHIP, 2], [29.5 + SHIP, .4], [35 + SHIP, 1.9]].filter(p => !viewRoute(...p)).length}
}

// The way to the stair: open from the ship's door through the south room and the hall, up to the landing between its two flights, and shut from the hall and the two rooms when one stays on the side towards the bow, clear of the mandir's door.
function walkPassage([x, foot, land, SHIP]) {
 document.getElementById('walk').click(); for (const z of [9.9, 8.9, 8, 7]) viewAt(x, z); const fromDoor = !!viewRoute(land + .6, 5.9)
 viewAt(25 + SHIP, 0); const box = [foot, -7, 40 + SHIP, 7], inside = viewReach([[29.5 + SHIP, -3.9], [29.5 + SHIP, 1.9]], box).length === 0, throughHall = viewReach([[land + .6, 5.9]], box).length === 0
 return {fromDoor, throughHall: inside ? throughHall : null}
}

// Under both side porches of the main mandir: along the deck through the two end arches, close to the mandir, in the middle and close to the rail. Counts the ways that are shut.
function walkUnder(SHIP) {
 let shut = 0
 for (const s of [-1, 1]) {
  const box = (a, b, c, d) => s > 0 ? [a, b, c, d] : [a, -d, c, -b]
  for (const z of [6.3, 6.85, 7.4]) {document.getElementById('walk').click(); viewAt(19.7 + SHIP, s * z); shut += viewReach([[15.8 + SHIP, s * z], [23.6 + SHIP, s * z]], box(15 + SHIP, z - .3, 24.4 + SHIP, z + .3)).length}
 }
 return {shut}
}

// Up every staircase to the roof and out of its room: `open` counts the staircases whose top step leads to the free roof through the doorway, and `inRailing` the door leaves that stand within 40 cm of the roof's edge, where the railing is.
function walkRoof(plan) {
 const out = [[-12.8, -14], [43, -21], [103, -28.5], [105, 3.5], [122, -16], [82.5, -4]], {T, scene} = viewModel(), t = new T.Matrix4(), b = new T.Box3(); let open = 0, inRailing = 0, leaves = 0
 plan.stairs.forEach((s, i) => {
  const P = (l, t) => s.ax ? [l, t] : [t, l], a = (s.a[0] + s.a[1]) / 2, d = (s.d[0] + s.d[1]) / 2
  const legs = [P(a, s.a[2] - s.s * .6), P(a, s.a[2] + s.s), P(a, s.end - s.s * .5), P(d, s.end - s.s * .5), P(d, s.d[2] + s.s), P(d, s.d[2] - s.s * .6)]
  document.getElementById('walk').click(); for (let k = 0; k < (s.b === 'w' ? 2 : 3); k++) for (const q of legs) viewAt(...q)
  const [x, z] = legs[5], [u, v] = out[i], top = viewState().y - 1.65 > (s.b === 'w' ? 7.6 : 11.2)
  if (top && !viewReach([[u, v]], [Math.min(x, u) - 4, Math.min(z, v) - 4, Math.max(x, u) + 4, Math.max(z, v) + 4]).length) open++
 })
 const within = (b, x, z) => plan[b].plan.some(([p, q, r, s]) => x >= p && x <= r && z >= q && z <= s)
 scene.traverse(o => {if (!o.isInstancedMesh || !o.material.userData.joinery) return; o.geometry.computeBoundingBox(); for (let i = 0; i < o.instanceMatrix.count; i++) {
  o.getMatrixAt(i, t); b.copy(o.geometry.boundingBox).applyMatrix4(t.premultiply(o.matrixWorld)); const e = b.min.x > 64 ? 'e' : 'w', roof = e === 'e' ? 11.25 : 7.65, x = (b.min.x + b.max.x) / 2, z = (b.min.z + b.max.z) / 2
  if (b.min.y < roof || b.min.y > roof + .1 || b.max.y < roof + 2 || b.max.y > roof + 2.2 || !plan.stairs.some(({b: k, head: h}) => k === e && x > h[0] - 1 && x < h[2] + 1 && z > h[1] - 1 && z < h[3] + 1)) continue
  leaves++; if (![b.min.x - .4, b.max.x + .4].every(x => [b.min.z - .4, b.max.z + .4].every(z => within(e, x, z)))) inRailing++
 }})
 return {open, leaves, inRailing}
}

// Prints one line for each choice; returns the ids that are off.
function judge(got, quiet) {
 const off = []
 for (const {id, about, want, tolerance = .02} of choices) {
  const bad = [], list = Object.entries(want).map(([k, w]) => {
   const v = got[id]?.[k], ok = Array.isArray(w) ? v >= w[0] - 1e-6 && v <= w[1] + 1e-6 : typeof w === 'number' ? Math.abs(v - w) <= tolerance + 1e-6 : v === w
   if (!ok) bad.push(k)
   return `${k} ${v} (${Array.isArray(w) ? w[0] + '..' + w[1] : w})`
  })
  if (bad.length) off.push(id)
  if (!quiet) console.log(`${bad.length ? 'OFF ' : 'ok  '}${id}: ${about}. Measured (wanted): ${list.join(', ')}${bad.length ? '. Wrong: ' + bad.join(', ') : ''}`)
 }
 return off
}

// Breaks the model in the page, for the self-test. Instances are moved by their middles, other meshes corner by corner.
function damage(what) {
 const {T, scene, rooms} = viewModel(), furniture = new Set(rooms.map(r => r.group)), m = new T.Matrix4(), box = new T.Box3(), c = new T.Vector3(), s = new T.Vector3()
 const on = (p, size) => what === 'raise the deck' ? p.x > 1 && p.x < 44.5 && Math.abs(p.z) < 8.5 && p.y > 10.35 && p.y < 10.95
  : what === 'remove a shrine' ? Math.abs(p.x + 2.8) < 3 && Math.abs(p.z + 20.4) < 3 && p.y > 7.7
  : size && size.x > 4 && p.z > 18.5 && p.x < 30 && p.y > 7
 let n = 0
 // The ship's teak turned to a colour the project does not use.
 if (what === 'repaint the ship') {scene.traverse(o => {if (o.isMesh && o.material.color?.getHex() === 0xc5ad93) {o.material.color.setHex(0x8a2be2); n++}}); return n}
 scene.traverse(o => {
  if (!o.isMesh || furniture.has(o.parent) || what === 'shrink a name plate' && o.geometry.type !== 'PlaneGeometry') return
  if (o.isInstancedMesh) {
   o.geometry.computeBoundingBox()
   for (let i = 0; i < o.instanceMatrix.count; i++) {
    o.getMatrixAt(i, m); box.copy(o.geometry.boundingBox).applyMatrix4(m); box.getCenter(c); box.getSize(s)
    if (!on(c, s)) continue
    if (what === 'raise the deck') m.elements[13] += .3
    else if (what === 'remove a shrine') m.makeScale(0, 0, 0)
    else m.scale(new T.Vector3(.8, 1, 1))
    o.setMatrixAt(i, m); o.instanceMatrix.needsUpdate = true; n++
   }
  } else if (what !== 'shrink a name plate') {
   const p = o.geometry.attributes.position
   for (let i = 0; i < p.count; i++) {
    c.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (!on(c)) continue
    if (what === 'raise the deck') p.setY(i, p.getY(i) + .3); else p.setXYZ(i, 0, -100, 0)
    p.needsUpdate = true; n++
   }
  }
 })
 return n
}

const browser = await launch(); let failed = 0
try {
 const {page, errors} = await openScene(browser, resolveFile(file), {width: 600, height: 400}); page.setDefaultTimeout(60000)
 const first = await page.evaluate(() => ({orbit: document.getElementById('orbit').classList.contains('active') && !document.body.classList.contains('walk')}))
 const walk = await page.evaluate(() => {document.getElementById('walk').click(); return viewState()})
 await page.evaluate(installSection)
 const writtenRooms = json('rooms.json').rooms
 const checkDimensions = async () => {
  const {floors} = await page.evaluate(measureBuilding, {plan, rooms: writtenRooms, levels: json('rules.json').levels})
  const {rooms, axes, errors} = checkWritten(writtenRooms, floors)
  errors.push(...checkSpans(writtenRooms, plan, floors))
  for (const message of errors) console.log('Written dimensions:', message)
  return {rooms, axes, failures: errors.length}
 }
 const run = async () => {const got = await page.evaluate(measure, {plan, GATE, ROAD_GATE, DOOR, ENTRY, BOWSTAIR, APPROACH, BRIDGE, HOLD, TREE, SHIP, RISE, lived, named: json('rooms.json').rooms}); Object.assign(got['rayan-tree'], await page.evaluate(walkRound, TREE)); Object.assign(got['lower-mandir'], await page.evaluate(walkIn, [DOOR.x, ENTRY.x, SHIP])); Object.assign(got['stair-passage'], await page.evaluate(walkPassage, [DOOR.x, BOWSTAIR.foot, BOWSTAIR.land0, SHIP])); Object.assign(got['mandir-side-porches'], await page.evaluate(walkUnder, SHIP)); got['roof-doors'] = await page.evaluate(walkRoof, plan); return {...got, 'written-rooms': await checkDimensions(), 'first-view': {opensInOrbit: first.orbit, walkX: +walk.x.toFixed(2), walkZ: +walk.z.toFixed(2), eye: +walk.y.toFixed(2)}}}
 const off = judge(await run())
 failed = off.length
 for (const e of errors) {console.log('page error:', e); failed++}
 if (self) {
  console.log('\nSelf-test: breaking the model in the page.')
  for (const [what, id] of [['raise the deck', 'deck-level'], ['remove a shrine', 'shrines'], ['shrink a name plate', 'name-plates'], ['repaint the ship', 'ship-colours']]) {
   const n = await page.evaluate(damage, what), now = judge(await run(), true), seen = n > 0 && now.includes(id) && !off.includes(id)
   console.log(`  ${what} (${n} pieces or corners changed): ${seen ? 'noticed' : 'NOT NOTICED'}; now off: ${now.join(', ')}`)
   if (!seen) failed++
  }
 }
} finally {await browser.close()}
if (failed) {console.log(`\nClient choices test failed: ${failed}. Fix the model, or change choices.json only if the client changed the choice.`); process.exit(1)}
console.log('Client choices passed')
