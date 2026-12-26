// What the client asked for on top of the architect's plan, measured in cuts through the finished 3D model, so that no change undoes it by accident.
// The wanted numbers are in choices.json. model.mjs checks the plan; this checks the ship, the roof, the bridges, the gates and the rest.
// Usage: node tests/architecture/choices.mjs [file.html] [--self-test]   (default file: exports/Paras Vatika - preview.html)
// --self-test then breaks the model in the page (raises the deck, removes a shrine, shrinks a name plate, repaints the ship) and expects this test to notice.
import fs from 'node:fs'
import {launch, openScene, resolveFile} from '../helpers.mjs'
import {installSection} from './section.mjs'
import {GATE, EDGE} from '../../src/carved/carve.mjs'
const json = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url)))
const args = process.argv.slice(2), self = args.indexOf('--self-test') >= 0, file = args.find(a => !a.startsWith('--'))
const plan = json('../../src/carved/plan.json'), {choices} = json('choices.json')
// Where the Rayan tree stands on the roof (RAYAN in src/carved/rayan.js). Like GATE, it only says where to look.
const TREE = {x: -20.55, z: -14.45}

// Runs in the page. GATE and EDGE only say where to look (the path of the ship's stair); every value returned is read from the model.
function measure({plan, GATE, EDGE, TREE}) {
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
 const deck = floorLevel([33, -5, 42, 5], roof + 1)
 put('deck-level', {deck, roof: floorLevel([-10, -20, 40, -15], roof + 1)})

 // The ship: everything between .6 and 6 m that hangs together round its middle, without the walkway to the gate.
 const shipCut = cut([-2.5, -12, 47, 12], 6, {reach: 5.4, step: .04}), gang = (x, z) => Math.abs(x - GATE) < 2 && z > 7.9
 const ship = pieces([-2.5, -12, 47, 12], .08, (x, z) => !gang(x, z) && x > -1.5 && x < 46 && Math.abs(z) < 9.6 && (shipCut.solid(x, z) || shipCut.level(x, z) > .65)).sort((a, b) => b.n - a.n)[0]
 put('ship-footprint', {west: ship.x0, east: ship.x1, north: ship.z0, south: ship.z1})

 // The stair inside the ship: walk it from the road side to the deck and read the floor under every step.
 {
  const edge = x => {let i = 0; while (i < EDGE.length - 2 && EDGE[i + 1][0] < x) i++; const [a, b] = [EDGE[i], EDGE[i + 1]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])}
  const rect = [4.5, 2, 18.5, 11.2], cuts = new Map()
  const at = (y, up) => {const k = (up ? 'u' : 'd') + y.toFixed(2); if (!cuts.has(k)) cuts.set(k, cut(rect, y, {up, reach: up ? 6 : 1.2})); return cuts.get(k)}
  const up2 = x => edge(x) - .86, path = [...range(3.55, 10.9, .04).reverse().map(z => [GATE, z, 1, 0]), ...range(6.4, GATE, .04).reverse().map(x => [x, 3.55, 0, 1]), ...range(3.55, up2(6.4), .04).map(z => [6.4, z, 1, 0]), ...range(6.4, 14, .04).map(x => [x, up2(x), 0, 1])]
  let h = 0, headroom = 99, stuck = null, risers = []
  const treads = []
  for (const [x, z, sx, sz] of path) {
   const v = at(Math.ceil((h + .3) * 20) / 20, false).level(x, z)
   if (isNaN(v) || v - h > .24 || h - v > .05) {if (v - h > .24 || h - v > .05) stuck ??= [x, z, v]; continue}
   if (v - h > .1) {risers.push(v - h); h = v; treads.push([x + (sz ? .14 : 0) * (x > 7 && z < 5 ? -1 : 1), z, h, sx, sz])} else h = Math.max(h, v)
   const c = at(Math.ceil((h + .3) * 20) / 20, true)
   for (const o of [-.45, 0, .45]) {const u = c.solid(x + o * sx, z + o * sz) ? .3 : c.level(x + o * sx, z + o * sz) - h; if (u < headroom) headroom = u}
  }
  // Clear width between whatever stands beside the treads, at hand, hip and head height, on a few treads of each flight.
  let width = 9
  for (const [x, z, h2, sx, sz] of treads.filter(t => t[4] === 1 && t[2] > 1 && t[2] < deck - .9).filter((_, i) => i % 5 === 2)) {
   // Looking down from 1.75 m over a tread, the first thing seen must be the tread itself. A handrail or a wall is seen first where it stands.
   const strip = [x - .04, z - 1.6, x + .04, z + 1.6], seen = cut(strip, h2 + 1.75, {reach: 2})
   const free = v => !seen.solid(x, v) && Math.abs(seen.level(x, v) - h2) < .03
   let a = z, b = z; while (a > z - 1.55 && free(a - .01)) a -= .01; while (b < z + 1.55 && free(b + .01)) b += .01
   width = Math.min(width, b - a)
  }
  put('ship-stair', {risers: risers.length, top: h, clearWidth: width, headroom})
  // The door in the hull, seen from the walkway.
  const f = .17 * 4 * deck / 8.16, door = [GATE - 2, 7.3, GATE + 2, 8.1], slices = range(.15, 2.15, .2).map(k => cut(door, f + k, {reach: .1}))
  let w = 9
  for (const z of range(7.32, 8.08, .04)) {const free = x => !slices.some(c => c.solid(x, z)); let a = GATE, b = GATE; while (a > GATE - 1.9 && free(a - .01)) a -= .01; while (b < GATE + 1.9 && free(b + .01)) b += .01; w = Math.min(w, b - a)}
  const over = cut(door, f + .3, {up: true, reach: 6})
  put('hull-door', {clearWidth: w, clearHeight: Math.min(...points([GATE - .8, 7.3, GATE + .8, 8.1], .1).map(([x, z]) => over.solid(x, z) ? .3 : over.level(x, z) - f))})
 }

 // Shrines: the raised floors on the roof, then the walls and the steps of each.
 {
  const e = extent(plan.w.roof), rect = [e.x0 - 1, e.z0 - 1, e.x1 + 1, e.z1 + 1], floors = cut(rect, roof + 1.72, {reach: 1.8, step: .04})
  const found = pieces(rect, .08, (x, z) => !(x > 0 && x < 45.72 && Math.abs(z) < 9.2) && Math.abs(floors.level(x, z) - roof - 1.688) < .02).filter(p => p.n * .0064 > 5)
  const widths = [], depths = [], steps = [], plinths = [], fronts = [], backs = []
  for (const p of found) {
   const X = (p.x0 + p.x1) / 2, Z = (p.z0 + p.z1) / 2, around = [X - 4.5, Z - 4.5, X + 4.5, Z + 4.5], walls = cut(around, roof + 1.86, {reach: .2}), levels = cut(around, roof + 1.72, {reach: 1.8})
   // The front is the side the steps go down.
   const front = [[0, 1], [1, 0], [0, -1], [-1, 0]].map(d => [d, range(1, 4.2, .02).filter(t => {const v = levels.level(X + d[0] * t + d[1] * .5, Z + d[1] * t - d[0] * .5) - roof; return v > .1 && v < 1.6}).length]).sort((a, b) => b[1] - a[1])[0][0]
   const [fx, fz] = front; fronts.push(front)
   const P = (u, v) => [X + u * fz + v * fx, Z - u * fx + v * fz]
   const last = (from, dir, len) => {let got = NaN; for (let t = 0; t < len; t += .01) if (walls.solid(...P(from[0] + dir[0] * t, from[1] + dir[1] * t))) got = t; return got}
   const mid = a => a.sort((q, r) => q - r)[a.length >> 1]
   const half = [-1, 1].map(s => mid([-.9, -.7, .7, .9].map(v => last([0, v], [s, 0], 2.6)))), back = mid([-1.7, -1.6, 1.6, 1.7].map(u => last([u, 0], [0, -1], 2))), fore = mid([-1.6, -1.5, 1.5, 1.6].map(u => last([u, 0], [0, 1], 1.7)))
   widths.push(half[0] + half[1]); depths.push(back + fore); backs.push(back)
   const seen = new Set(); for (const t of range(1.2, 4.2, .02)) {const v = levels.level(...P(.5, t)) - roof; if (v > .1 && v < 1.6) seen.add(Math.round(v / .082))} steps.push(seen.size)
   plinths.push(floors.level(X + .6 * fz, Z - .6 * fx) - roof)
  }
  const worst = (list, want) => list.length ? list.reduce((a, b) => Math.abs(b - want) > Math.abs(a - want) ? b : a) : NaN
  put('shrines', {count: found.length, width: worst(widths, 4.115), depth: worst(depths, 2.743), steps: worst(steps, 8), plinth: worst(plinths, 1.688)})
  // The base of each is a mound of black rock: a level look from the side, across the way the shrine faces, half a metre above the roof, must meet a dark one.
  const ray = new T.Raycaster(), hsl = {}, all = []; scene.traverse(o => {if (o.isMesh && !furniture.has(o.parent) && o.material.color && !o.material.transparent) all.push(o)})
  let black = 0; for (const [i, f] of found.entries()) {const X = (f.x0 + f.x1) / 2, Z = (f.z0 + f.z1) / 2, [fx, fz] = fronts[i]; ray.set(new T.Vector3(X + 3.2 * fz, roof + .5, Z - 3.2 * fx), new T.Vector3(-fz, 0, fx)); ray.far = 3.2; const h = ray.intersectObjects(all, false)[0]; if (h && h.object.material.color.getHSL(hsl, T.SRGBColorSpace).l < .27) black++}
  // The height of the rock: the same look, raised half a centimetre at a time until it meets the pale stone of the slab that lies on it.
  const rocks = found.map((f, i) => {const X = (f.x0 + f.x1) / 2, Z = (f.z0 + f.z1) / 2, [fx, fz] = fronts[i]; ray.far = 3.2; for (const y of range(.5, 1.8, .005)) {ray.set(new T.Vector3(X + 3.2 * fz, roof + y, Z - 3.2 * fx), new T.Vector3(-fz, 0, fx)); const h = ray.intersectObjects(all, false)[0]; if (h && h.object.material.color.getHSL(hsl, T.SRGBColorSpace).l > .6) return y} return NaN})
  put('black-bases', {count: black, rockHeight: worst(rocks, 1.524)})
  // The passage behind the ship's door: a pale stone ceiling.
  {
   const look = (from, to) => {const a = new T.Vector3(...from), d = new T.Vector3(...to).sub(a); ray.far = d.length() + .2; ray.set(a, d.normalize()); return ray.intersectObjects(all, false)[0]}
   const above = look([GATE, 1.7, 6], [GATE, 4, 6]), f = .17 * 4 * deck / 8.16 + 1.65
   // The lower mandir inside the hull: its size between the walls, the height of the ceiling beside the dome, and the idol.
   const reach = (from, [x, y, z]) => {const h = look(from, [from[0] + x, from[1] + y, from[2] + z]); return h ? h.distance : NaN}
   const statue = [], one = new T.Box3(), t = new T.Matrix4(); scene.traverse(o => {if (!o.isInstancedMesh || !o.material.userData.statue || furniture.has(o.parent)) return; o.geometry.computeBoundingBox(); for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, t); one.copy(o.geometry.boundingBox).applyMatrix4(t.premultiply(o.matrixWorld)); if (one.max.y < deck - 1 && one.min.y > 0 && Math.abs(one.min.z) < 8 && one.min.x > 1 && one.max.x < 44) statue.push(one.clone())}})
   // The idol itself is only drawn near by, so the sight line is tested instead: from the middle of the hall to its head, chest and hands, nothing in between.
   statue.sort((a, b) => a.min.z - b.min.z); const tall = statue.map(s => s.max.y - s.min.y), midZ = statue.map(s => (s.min.z + s.max.z) / 2), midX = statue.map(s => (s.min.x + s.max.x) / 2)
   let seen = 0; for (const [i, {min, max}] of statue.entries()) for (const v of [.97, .6, .3]) {const h = look([GATE - 4, f, midZ[i]], [midX[i], min.y + v * tall[i], midZ[i]]); if (!h || h.object.material.userData.statue || h.point.x < max.x) seen++}
   put('ship-passage', {ceilingPale: !!above && above.object.material.color.getHSL(hsl, T.SRGBColorSpace).l > .8, ceilingHeight: above ? above.point.y - f + 1.65 : 0})
   const hall = [25.6, 2.3, -1.42]
   put('lower-mandir', {idols: statue.length, mainHeight: tall[1], sideHeights: Math.min(tall[0], tall[2]), sidesAlike: Math.abs(tall[0] - tall[2]) < .01, sameWall: Math.max(...midX) - Math.min(...midX), wallX: Math.min(...statue.map(s => s.min.x)), mainZ: midZ[1], spacing: Math.min(midZ[1] - midZ[0], midZ[2] - midZ[1]), idolSeen: seen, length: reach([22, 2.3, -4.72], [-20, 0, 0]) + 14.4 + reach([36, 2.3, -1.42], [20, 0, 0]) - .4, depth: reach(hall, [0, 0, -9]) + reach(hall, [0, 0, 9]), ceiling: reach([25.6, 2.3, -5.2], [0, 9, 0]) + reach([25.6, 2.3, -5.2], [0, -9, 0])})
   const mast = [4.2, 4.6, 5, 5.4].filter(z => look([-1, 9.6, z], [6, 9.6, z])).length; put('no-ship-flag', {found: mast})
  }
  // The large boulders of each mound, counted in the rock bedded round it (the small stones and the blocks beside the steps are left out).
  const at = new T.Matrix4(), c = new T.Vector3(), size = new T.Vector3(), turn = new T.Quaternion(), large = []
  scene.traverse(o => {if (o.isInstancedMesh && !furniture.has(o.parent) && o.material.userData.rock && o.geometry.type !== 'BoxGeometry') for (let i = 0; i < o.instanceMatrix.count; i++) {o.getMatrixAt(i, at); at.premultiply(o.matrixWorld).decompose(c, turn, size); if (size.y > .4) large.push([c.x, c.z])}})
  const stones = found.map(f => large.filter(([x, z]) => Math.hypot(x - (f.x0 + f.x1) / 2, z - (f.z0 + f.z1) / 2) < 3.8))
  put('large-stones', {fewest: Math.min(...stones.map(s => s.length)), most: Math.max(...stones.map(s => s.length)), narrowest: Math.min(...stones.map(s => Math.max(...[0, 1].map(k => Math.max(...s.map(p => p[k])) - Math.min(...s.map(p => p[k])))))), leftBehind: Math.min(...stones.flatMap((s, i) => {const X = (found[i].x0 + found[i].x1) / 2; return X < -10 ? [X - Math.min(...s.map(p => p[0]))] : []}))})
  // Where the left wing's row stands: the back of each of its shrines, measured from the walls.
  const rear = found.map((f, i) => fronts[i][0] === 1 ? (f.x0 + f.x1) / 2 - backs[i] : null).filter(v => v !== null)
  const places = {back: 0, left: 0, right: 0}
  for (const p of found) {const x = (p.x0 + p.x1) / 2; places[x > 40 ? 'right' : x < -8 ? 'left' : 'back']++}
  put('shrine-places', {...places, leftRowBack: worst(rear, -16.53)})
 }

 // Temple and idol: the idol is the picture-faced mesh in the sanctum.
 {
  const box = new T.Box3(), one = new T.Box3(); let idol = 0
  scene.traverse(o => {if (!o.isMesh || o.isInstancedMesh || !o.material.isMeshBasicMaterial || !o.material.map || !o.visible) return; o.geometry.computeBoundingBox(); one.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if (one.min.y > deck && one.max.y < deck + 5 && one.min.x > 8 && one.max.x < 14 && one.getSize(new T.Vector3()).y > 1) {box.union(one); idol++}})
  const at = idol ? box.getCenter(new T.Vector3()) : new T.Vector3(10, 0, 0), walls = cut([6, -7, 18, 7], deck + 2.5, {reach: .1})
  const wallsRound = [[-1, 0], [0, 1], [0, -1]].filter(([dx, dz]) => range(.3, 5, .02).some(t => walls.solid(at.x + dx * t, at.z + dz * t))).length
  const top = cut([8, -6, 33, 6], deck + 20, {reach: 19, step: .08})
  put('temple', {idolFound: idol > 0, idolHeight: box.max.y - box.min.y, idolX: at.x, idolZ: at.z, idolFoot: box.min.y - deck, wallsRound, spireAboveDeck: Math.max(...points([8, -6, 33, 6], .12).map(([x, z]) => top.level(x, z)).filter(v => !isNaN(v))) - deck})
  // The platform at the height of its carved band, from the middle outwards to where the stone ends.
  const base = cut([7, -5.5, 34, 5.5], deck + .3, {reach: .1}), out = (x, z, dx, dz) => {let t = 0; while (t < 14 && base.solid(x + dx * (t + .01), z + dz * (t + .01))) t += .01; return t}
  const west = out(20, 0, -1, 0), east = out(20, 4.2, 1, 0), north = out(20, 0, 0, -1), south = out(20, 0, 0, 1)
  put('mandir-size', {length: west + east, width: north + south})
 }

 // The hull: the colours a level look from either side meets first, against the project's own, and the oars as ridges along it.
 {
  const ray = new T.Raycaster(), box = new T.Box3(), near = [], region = new T.Box3(new T.Vector3(5, .7, -9.3), new T.Vector3(40, 7.5, 9.3))
  const own = {marble: [0xe4ded3], sandstone: [0xd19a7a, 0xcb9272], green: [0x1f7276], indigo: [0x27336f], brass: [0xd9a35e]}
  const name = c => {const h = c.getHex(); return Object.keys(own).find(k => own[k].some(w => [16, 8, 0].every(b => Math.abs((h >> b & 255) - (w >> b & 255)) <= 3)))}
  scene.traverse(o => {if (o.isMesh && !furniture.has(o.parent) && o.material.color && !o.material.transparent && box.setFromObject(o).intersectsBox(region)) near.push(o)})
  const look = (s, x, y) => {ray.set(new T.Vector3(x, y, s * 9.3), new T.Vector3(0, 0, -s)); ray.far = 8; const hit = ray.intersectObjects(near, false)[0]; return hit && (name(hit.object.material.color) ?? 'other')}
  // The walkway to the gate stands in front of the hull on the road side, so that stretch is left out there.
  const seen = [-1, 1].flatMap(s => range(5, 40, 1.25).filter(x => s < 0 || Math.abs(x - GATE) > 2).flatMap(x => range(.8, 7.4, .55).map(y => look(s, x, y)))).filter(Boolean)
  const share = (...k) => seen.filter(v => k.includes(v)).length / seen.length
  const medallion = [-1, 1].map(s => range(21.8, 23.6, .2).flatMap(x => range(4.7, 6.5, .2).map(y => look(s, x, y))))
  const sides = k => medallion.filter(l => l.filter(v => v === k).length > 2).length
  // The carving is a skin over the solid hull, so its surface counts as well as solid stone.
  const oars = s => {
   let most = 0
   for (const y of [2.8, 3, 3.2, 3.4]) {
    const c = cut([3, -9, 42, 9], y, {reach: .1}), reach = range(4, 41, .04).map(x => {let z = 9; while (z > 3 && !c.solid(x, s * z) && isNaN(c.level(x, s * z))) z -= .02; return z})
    let n = 0, on = false; reach.forEach((z, i) => {const low = Math.min(...reach.slice(Math.max(0, i - 14), i + 15)), proud = z - low > .06; if (proud && !on) n++; on = proud}); most = Math.max(most, n)
   }
   return most
  }
  put('ship-colours', {paletteShare: share(...Object.keys(own)), marbleShare: share('marble'), sandstoneShare: share('sandstone'), greenShare: share('green'), medallionIndigo: sides('indigo'), medallionBrass: sides('brass'), oarsNorth: oars(-1), oarsSouth: oars(1)})
 }

 // Bridges: a clear, even floor along the centre line.
 {
  let walkable = 0, high = -9, low = 9, width = 9
  for (const [a, b] of [[-3.4, 2.2], [43.2, 46.1]]) {
   const rect = [a - .1, -2, b + .1, 2], floor = cut(rect, roof + .6, {reach: 1}); let ok = true
   for (const z of [-.9, -.45, 0, .45, .9]) for (const x of range(a, b, .04)) {const v = floor.level(x, z) - roof; if (floor.solid(x, z) || !(v > -.1 && v < .2)) ok = false; else {high = Math.max(high, v); low = Math.min(low, v)}}
   const high2 = cut(rect, roof + .9, {reach: .1}), x = (a + b) / 2, free = z => !high2.solid(x, z) && Math.abs(floor.level(x, z) - roof - .05) < .05
   let p = 0, q = 0; while (p > -1.9 && free(p - .01)) p -= .01; while (q < 1.9 && free(q + .01)) q += .01
   width = Math.min(width, q - p); if (ok) walkable++
  }
  put('bridges', {walkable, highestAboveRoof: high, lowestAboveRoof: low, clearWidth: width})
 }

 // Open sky over the ground in a band .55 m wide along both sides of the hull, leaving out the ends with the bridges and horns, and the walkway.
 {
  const up = cut([-2.5, -12, 47, 12], 2, {up: true, reach: 25, step: .04}), seen = cut([-2.5, -12, 47, 12], deck + 1.3, {reach: deck + .6, step: .04})
  // The hull flares outward up to the deck, so the band starts outside the widest outline, rail included: taken column by column.
  let n = 0, open = 0
  for (const x of range(1.5, 44, .1)) {
   const zs = range(-9.1, 9.1, .02).filter(z => !gang(x, z) && (seen.solid(x, z) || seen.level(x, z) > .7)); if (!zs.length) continue
   for (const [edge, side] of [[zs[0], -1], [zs[zs.length - 1], 1]]) for (const d of [.1, .25, .4, .55]) {const z = edge + side * d; if (Math.abs(z) < 3 && (x < 8 || x > 38) || gang(x, z) || side > 0 && Math.abs(x - GATE) < 2.2) continue; n++; if (!up.solid(x, z) && isNaN(up.level(x, z))) open++}
  }
  put('open-passage', {openShare: open / n})
 }

 // Railing: along every outer edge of the top storey something stands at .45 m above the roof. The bridges' openings are left out.
 {
  const cover = (b, f, y) => {
   const edges = plan.floors[b + f].edges, e = extent(edges), c = cut([e.x0 - 1, e.z0 - 1, e.x1 + 1, e.z1 + 1], y + .45, {reach: .1}); let n = 0, yes = 0
   for (const [x0, z0, x1, z1, side] of edges) for (const t of range(.2, Math.max(x1 - x0, z1 - z0) - .2, .05)) {
    const alongZ = side % 2, x = alongZ ? x0 : x0 + t, z = alongZ ? z0 + t : z0
    if (b === 'w' && alongZ && (Math.abs(x + 3.2) < .1 || Math.abs(x - 45.8) < .2) && Math.abs(z) < 1.7) continue
    n++; if (range(-.45, .45, .02).some(d => c.solid(x + (alongZ ? d : 0), z + (alongZ ? 0 : d)))) yes++
   }
   return yes / n
  }
  put('roof-railing', {ringCovered: cover('w', 1, roof), gardenCovered: cover('e', 2, gardenRoof)})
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
   if (o.material.vertexColors && !o.isInstancedMesh) {box.setFromObject(o); if (box.max.y - box.min.y > 3 && [roof, gardenRoof, deck].some(h => Math.abs(box.min.y - h) < .6)) count++}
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

 // Garden benches: pieces of stone the size of a bench whose top is at seat height, over the lawn or over the terrace by the water.
 {
  const rect = [90, -26.5, 117.8, 1.2], seen = cut(rect, 1, {reach: .8, step: .04})
  const found = [.48, .78].flatMap(y => pieces(rect, .04, (x, z) => Math.abs(seen.level(x, z) - y) < .012)).map(p => p.n * .0016).filter(a => a > .5 && a < .9)
  put('garden-benches', {count: found.length, smallest: Math.min(...found), largest: Math.max(...found)})
 }

 // Gates and name plates: the plates say where the gates are.
 {
  const m = new T.Matrix4(), box = new T.Box3(), plates = [], water = []
  scene.traverse(o => {
   if (!o.isMesh) return
   o.geometry.computeBoundingBox()
   if (o.material.userData.water) water.push({box: o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld), color: o.material.color})
   if (o.geometry.type !== 'PlaneGeometry' || !o.material.map) return
   for (let i = 0; i < (o.isInstancedMesh ? o.instanceMatrix.count : 1); i++) {if (o.isInstancedMesh) {o.getMatrixAt(i, m); m.premultiply(o.matrixWorld)} else m.copy(o.matrixWorld); box.copy(o.geometry.boundingBox).applyMatrix4(m); const s = box.getSize(new T.Vector3()), c = box.getCenter(new T.Vector3()); if (c.z > 18.3 && c.z < 19.3 && c.y > 5 && s.x > 2 && s.z < .05) plates.push({x: c.x, w: s.x, h: s.y})}
  })
  plates.sort((a, b) => a.x - b.x)
  const worst = (key, want) => plates.length ? plates.map(p => p[key]).reduce((a, b) => Math.abs(b - want) > Math.abs(a - want) ? b : a) : NaN
  put('name-plates', {count: plates.length, width: worst('w', 4.877), height: worst('h', 1.219)})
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
  put('gates', {count: gates.length, mainX: a?.x, secondX: b?.x, mainClearWidth: a?.width, secondClearWidth: b?.width, mainClearHeight: a?.height, secondClearHeight: b?.height, difference: any ? differ / any : 1})
  const basin = water.filter(w => {const c = w.box.getCenter(new T.Vector3()); return c.x > 0 && c.x < 45.72 && Math.abs(c.z) < 9}), hsl = {}
  basin[0]?.color.getHSL(hsl, T.SRGBColorSpace)
  const s = basin[0]?.box.getSize(new T.Vector3())
  put('basin-water', {hue: (hsl.h ?? 0) * 360, coversBasin: s ? s.x * s.z / ((45.72 - .84) * (18.288 - .84)) : 0})
 }

 // Swans and stern: what rises high above the deck beside the bridges, on both sides. The roof's own railing and lamps are lower than that.
 {
  const end = (a, b, over) => {
   const top = cut([a, -4, b, 4], deck + 5, {reach: 4, step: .02})
   const sides = [-1, 1].map(s => points([a, 1.7, b, 3.6], .04).map(([x, z]) => [x, top.level(x, s * z) - deck]).filter(q => q[1] > over))
   return {n: sides.filter(l => l.length > 15).length, top: Math.min(...sides.map(l => Math.max(0, ...l.map(q => q[1])))), east: Math.max(...sides.flat().map(q => q[0]))}
  }
  const stern = end(-1.5, 3.6, 1.5), swans = end(41.5, 47, 2.4)
  put('prow-and-stern', {swans: swans.n, swanTop: swans.top, swanEast: swans.east, stern: stern.n, sternTop: stern.top})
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

// From the walkway outside the ship's door into the lower mandir, before the idol and into its far corners. Counts the places that cannot be reached.
function walkIn(x) {
 document.getElementById('walk').click(); viewAt(x, 8.3)
 return {shut: [[x, 0], [x, -3], [10.7, -1.42], [10.7, -3.7], [10.7, .9], [12, -5.4], [27, -5.8], [35.8, 0], [34, -4.3], [34, 4.3], [19, 5.8], [27, 5.8]].filter(p => !viewRoute(...p)).length}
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
 const on = (p, size) => what === 'raise the deck' ? p.x > 1 && p.x < 44.5 && Math.abs(p.z) < 8.5 && p.y > 7.3 && p.y < 7.9
  : what === 'remove a shrine' ? Math.abs(p.x + 2.8) < 3 && Math.abs(p.z + 20.4) < 3 && p.y > 7.7
  : size && size.x > 4 && p.z > 18.5 && p.x < 30 && p.y > 7
 let n = 0
 // The ship's white marble turned to a colour the project does not use.
 if (what === 'repaint the ship') {scene.traverse(o => {if (o.isMesh && o.material.color?.getHex() === 0xe4ded3) {o.material.color.setHex(0x8a2be2); n++}}); return n}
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
 const run = async () => {const got = await page.evaluate(measure, {plan, GATE, EDGE, TREE}); Object.assign(got['rayan-tree'], await page.evaluate(walkRound, TREE)); Object.assign(got['lower-mandir'], await page.evaluate(walkIn, GATE)); return {...got, 'first-view': {opensInOrbit: first.orbit, walkX: +walk.x.toFixed(2), walkZ: +walk.z.toFixed(2), eye: +walk.y.toFixed(2)}}}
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
