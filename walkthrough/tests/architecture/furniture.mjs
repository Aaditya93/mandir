// The furniture of every furnished room, measured in the finished 3D model: nothing passes through a wall, stands outside its room, floats,
// blocks a doorway or stands on a stair; a way at least 0.6 m wide leads from a door to the room's main item; and sizes are believable.
// Usage: node tests/architecture/furniture.mjs [file.html] [--self-test]   (default file: exports/Paras Vatika - preview.html)
// The model holds pieces without names. To name them, the room sources are also run here without a browser, and each piece of the model
// takes the name and source line of the call that stands at the same place. Everything that is measured comes from the model.
// --only=text checks just the rooms whose id has this text, for work on one of them. The full test has no such limit.
// --self-test then pushes a table into a wall, lifts it off the floor and puts it in a doorway, and expects each to be noticed.
import fs from 'node:fs'
import vm from 'node:vm'
import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {launch, openScene, resolveFile} from '../helpers.mjs'
import {installSection} from './section.mjs'
import {ROOM_FILES} from '../../src/carved/carve.mjs'
const at = f => new URL(f, import.meta.url), text = f => fs.readFileSync(at(f), 'utf8')
const args = process.argv.slice(2), self = args.includes('--self-test'), file = args.find(a => !a.startsWith('--')), only = args.find(a => a.startsWith('--only='))?.slice(7)
const plan = JSON.parse(text('../../src/carved/plan.json')), cells = JSON.parse(text('../../src/carved/rooms/cells.json'))
const zones = JSON.parse(text('./rooms.json')).rooms.map(q => [q.floor, q.name, ...q.clear])

// Sizes in metres: the helper that draws a piece, what is measured and the range that is believable.
const SIZES = {bed: ['length', 1.9, 2.1], bedPaat: ['length', 1.9, 2.1], table: ['top', .70, .78], desk: ['top', .70, .78],
 chair: ['seat', .40, .48], officeChair: ['seat', .40, .48], bench: ['seat', .40, .48], stool: ['seat', .40, .48], wc: ['wc', .38, .45], basin: ['rim', .78, .90],
 caneChair: ['seat', .40, .48], settee: ['cushion', .40, .48], marbleBench: ['seat', .40, .48], roundBench: ['seat', .40, .48]}
// Pieces that are meant to differ. `when` looks at what was measured.
const EXCEPT = [
 {name: 'table', when: (v, size) => size[0] * size[1] < .25, why: 'small side table'},
 {name: 'table', room: 'kitchen', when: v => v <= .9, why: 'cutting counter'},
 {name: 'table', room: 'weaving', when: v => v <= .9, why: 'cutting table'},
 {name: 'table', when: v => v >= .4 && v <= .46, why: 'coffee table'},
 {name: 'table', room: 'playschool', when: v => v >= .5, why: "children's table"},
 {name: 'table', room: 'treatment', when: v => v >= .6, why: 'low stone topped table under the oil stove'},
 {name: 'table', room: 'naturotherapy', when: (v, size) => v >= .55 && Math.max(...size) >= 1.8, why: 'massage table'},
 {name: 'stool', when: v => v < .35, why: 'low bathing stool'}
]

// Pieces that stand on the floor. A wall beside them does not hold them up.
const GROUNDED = ['table', 'desk', 'bed', 'bedPaat', 'chair', 'officeChair', 'kidChair', 'stool', 'bench', 'cupboard', 'shelf', 'bookcase', 'caneChair', 'settee', 'marbleBench', 'roundBench', 'pew', 'diwan', 'arched', 'sideboard', 'counter', 'planter', 'palm', 'urn', 'sofa', 'plant']

// Toilets and baths that a room's own source furnishes beyond its rectangle: [x0, z0, x1, z1].
const ATTACHED = {sadhu: [[-10.95, 4.9, -8.7, 8.1]], mohri: [[55.85, -35.05, 58.1, -32.1]], meditation: [[67.4, -38.15, 69.6, -33.3]]}

// ---- The room sources, run here only to learn which call drew which piece.
function record() {
 const parts = [], items = [], frames = [], lines = []
 let code = ''
 for (const f of ['kit', ...ROOM_FILES, 'fixtures']) {
  let s = text(`../../src/carved/rooms/${f}.js`).replace(/^import .*$/gm, '')
  if (f === 'kit') {
   const swap = (a, b) => {if (!s.includes(a)) throw Error('furniture.mjs: kit.js changed, cannot find ' + a); s = s.replace(a, () => b)}
   swap('BAKING_ROOMS', 'false')
   // The repeated rooms are made when a visitor comes near. Here all of them are made at once, as viewModel() does in the page.
   swap('let dry=o.later', 'let dry=false;if(o.lazy)o.placed=true')
   swap('lots.get(k).all.push(frames.at(-1).clone().multiply(tmp.matrix))}', 'const W=frames.at(-1).clone().multiply(tmp.matrix);lots.get(k).all.push(W);REC.part(o,g,m===blotMaterial,W)}')
   swap('Object.assign(r,furniture(r));build(r)', 'Object.assign(r,furniture(r));REC.wrap(o,r);build(r)')
  }
  if (f === 'repeats' || f === 'boards') {if (!s.includes('zones=ZONES')) throw Error('furniture.mjs: ' + f + '.js changed, cannot find zones=ZONES'); s = s.replace('zones=ZONES', () => 'zones=' + JSON.stringify(zones))}
  if (f === 'fixtures') s = s.replace('CELLS', () => JSON.stringify(cells))
  const from = code.split('\n').length; code += s + '\n'; lines.push([from, f])
 }
 const where = line => {const [from, f] = lines.filter(q => q[0] <= line).at(-1); return `${f}.js:${line - from + 1}`}
 const source = code.split('\n')
 let item = null, serial = 0
 const REC = {
  wrap(o, r) {
   for (const [key, fn] of Object.entries(r)) {
    if (typeof fn !== 'function' || ['solid', 'shade', 'lathe', 'picture', 'stuff'].includes(key)) continue
    r[key] = (...a) => {
     if (item) return fn(...a)
     // The call in the room's own text: the last frame of these sources before room() itself.
     const stack = new Error().stack.split('\n'), end = stack.findIndex(l => /at room \(/.test(l)), frame = stack.slice(0, end).filter(l => l.includes('rooms.js:'))
     const read = l => {const [line, column] = l.match(/rooms\.js:(\d+):(\d+)/).slice(1).map(Number); return [line, column, source[line - 1].slice(column - 1).match(/^(?:r\.)?([A-Za-z_]\w*)/)?.[1] ?? key]}
     // repeats.js calls its pieces through helpers that only choose the place, so the piece is the next call inside them.
     const calls = frame.map(read).reverse(), [line, column, name] = (where(calls[0][0]).startsWith('repeats') && calls.find(q => !['make', 'inFrame', 'fn', 'forEach', 'for'].includes(q[2]))) || calls[0]
     item = {n: serial++, room: o.id, name: ['r', 'for', 'forEach', 'if'].includes(name) ? key : name, at: where(line), site: line + ':' + column, yaw: null}
     items.push(item)
     try {return fn(...a)} finally {item = null}
    }
   }
   const place = r.place
   r.place = (x, z, a, fn, h) => place(x, z, a, q => {if (item && item.yaw === null) item.yaw = a; fn(q)}, h)
  },
  part(o, g, shade, W) {
   if (shade) return
   parts.push({room: o.id, item, p: [W.elements[12], W.elements[13] + o.y, W.elements[14]]})
  }
 }
 // Pictures are not drawn here: a canvas that takes every stroke and gives back an empty picture.
 const pen = new Proxy({}, {get: (t, k) => k === 'getImageData' || k === 'createImageData' ? (x, y, w = x, h = y) => ({width: w, height: h, data: new Uint8ClampedArray(w * h * 4)}) : k === 'measureText' ? () => ({width: 0}) : t[k] ?? (() => pen), set: (t, k, v) => {t[k] = v; return true}})
 const page = {createElement: () => ({width: 0, height: 0, getContext: () => pen})}, picture = () => new THREE.Texture()
 const T = {...THREE}, run = vm.runInThisContext(`(function(T,RoundedBoxGeometry,pi,texture,scene,solids,LEVELS,floorAt,clearAt,REC,PLAN,sheetOf,document,texCache){${code}\n})`, {filename: 'rooms.js'})
 // The heights of building.js, with the block that has storeys of 15 ft.
 const up = JSON.parse(fs.readFileSync(new URL('rules.json', import.meta.url))).raised, high = (b, x, z) => b === up.building && x < 64 && up.west.some(([p, q, c]) => z >= p && z < q && x >= c - .01), extra = up.storey - 3.6
 const floorAt = (b, f, x, z) => [.45, 4.05, 7.65, 11.25][f] + (high(b, x, z) ? f * extra : 0), clearAt = (b, x, z) => 3.45 + (high(b, x, z) ? extra : 0)
 const limit = Error.stackTraceLimit; Error.stackTraceLimit = 40
 run(T, RoundedBoxGeometry, Math.PI, picture, {add() {}}, [[], [], []], [.45, 4.05, 7.65, 11.25], floorAt, clearAt, REC, plan, (b, f) => plan.floors[b + f], page, {})
 Error.stackTraceLimit = limit
 return parts
}

// ---- In the page: the pieces of the model, room by room.
function collect() {
 const {T, scene, rooms} = viewModel(), m = new T.Matrix4(); scene.updateMatrixWorld(true)
 return viewModel().rooms.map(r => {
  const parts = []
  r.group.children.forEach((mesh, k) => {
   const g = mesh.geometry; g.computeBoundingBox()
   // The soft shadow under a piece is not part of it.
   if (mesh.material.transparent && mesh.material.map && mesh.renderOrder === 1) return
   for (let i = 0; i < mesh.count; i++) {
    mesh.getMatrixAt(i, m); m.premultiply(mesh.matrixWorld)
    parts.push({k, i, m: m.toArray(), lo: g.boundingBox.min.toArray(), hi: g.boundingBox.max.toArray()})
   }
  })
  return {id: r.id, name: r.name, b: r.b, f: r.f, rect: r.rect, plain: r.plain, repeat: r.repeat, look: window.viewLooks?.[r.id], stand: r.stand, y: r.group.position.y, parts}
 })
}

// ---- In the page: one room, measured in cuts.
function analyse({room, parts, items, doors, stairs, main, want, cubicles, attached, grounded, walls: drawn}) {
 const {T, scene, rooms} = viewModel(), furniture = new Set(rooms.map(r => r.group)), S = .02, y = room.y, faults = [], notes = []
 const fx = v => +v.toFixed(2)
 const boxes = parts.map(p => {
  const M = new T.Matrix4().fromArray(p.m), box = new T.Box3(new T.Vector3(...p.lo), new T.Vector3(...p.hi)).applyMatrix4(M)
  const flat = p.hi.some((v, i) => v - p.lo[i] < 1e-6)
  return {...p, box, inv: flat ? null : M.clone().invert(), flat}
 })
 const all = boxes.reduce((b, p) => b.union(p.box), new T.Box3(new T.Vector3(room.rect[0], y, room.rect[1]), new T.Vector3(room.rect[2], y + 1, room.rect[3])))
 const R = [Math.floor(all.min.x - 1.4), Math.floor(all.min.z - 1.4), Math.ceil(all.max.x + 1.4), Math.ceil(all.max.z + 1.4)]
 const W = Math.round((R[2] - R[0]) / S), H = Math.round((R[3] - R[1]) / S), X = i => R[0] + (i + .5) * S, Z = j => R[1] + (j + .5) * S
 const cell = (x, z) => {const i = Math.floor((x - R[0]) / S), j = Math.floor((z - R[1]) / S); return i < 0 || j < 0 || i >= W || j >= H ? -1 : j * W + i}
 const grid = c => {const g = new Uint8Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (c.solid(X(i), Z(j))) g[j * W + i] = 1; return g}
 const cut = (h, what) => grid(section.cut(R, y + h, {what, reach: .02}))
 const itemAt = new Map(items.map(q => [q.n, q]))
 const inside = new T.Vector3()
 const holds = (p, x, h, z) => !p.flat && x >= p.box.min.x - .012 && x <= p.box.max.x + .012 && z >= p.box.min.z - .012 && z <= p.box.max.z + .012 && h >= p.box.min.y - .002 && h <= p.box.max.y + .002
 const label = q => `${q.name} at x ${fx((q.box.min.x + q.box.max.x) / 2)}, z ${fx((q.box.min.z + q.box.max.z) / 2)} (${q.at})`
 for (const q of items) {q.box = new T.Box3(); q.parts = []}
 for (const p of boxes) {const q = itemAt.get(p.item); q.box.union(p.box); q.parts.push(p)}
 // The boxes by squares of 20 cm, in their first order, so that a point asks only those that can hold it.
 const squares = new Map(), square = v => Math.floor(v / .2)
 for (const p of boxes) if (!p.flat) for (let i = square(p.box.min.x - .013); i <= square(p.box.max.x + .013); i++) for (let j = square(p.box.min.z - .013); j <= square(p.box.max.z + .013); j++) {const k = i + ',' + j; if (!squares.has(k)) squares.set(k, []); squares.get(k).push(p)}
 const itemHolding = (x, h, z) => squares.get(square(x) + ',' + square(z))?.find(p => holds(p, x, h, z))?.item

 // Walls: furniture and building cut at many heights, close enough to meet a table top or a bed frame; a cell counts when the building is solid 2 cm round it as well.
 const wallHeights = [.1, .2, .33, .45, .5, .62, .73, .86, 1.0, 1.2, 1.4, 1.6, 1.9, 2.2], building = new Map(), deepIn = new Map(), taken = new Map()
 for (const h of wallHeights) {
  const b = cut(h, 'building'), f = cut(h, 'furniture'), d = new Uint8Array(W * H); building.set(h, b)
  for (let k = W; k < W * H - W; k++) if (b[k] && b[k - 1] && b[k + 1] && b[k - W] && b[k + W]) d[k] = 1
  deepIn.set(h, d)
  for (let k = 0; k < W * H; k++) {
   if (!f[k]) continue
   const x = X(k % W), z = Z((k / W) | 0), n = itemHolding(x, y + h, z); if (n === undefined) continue
   if (!taken.has(n)) taken.set(n, [])
   taken.get(n).push([x, z, h])
  }
 }
 for (const [n, list] of taken) {
  const hit = list.filter(([x, z, h]) => deepIn.get(h)[cell(x, z)]); if (!hit.length) continue
  const q = itemAt.get(n)
  const depth = Math.max(...hit.map(([x, z, h]) => {const b = building.get(h); return Math.min(...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, c]) => {let t = S; while (t < 1 && b[cell(x + a * t, z + c * t)]) t += S; return t}))}))
  let move = null
  for (let t = .01; t <= 1.2 && !move; t += .01) for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!list.some(([x, z, h]) => deepIn.get(h)[cell(x + a * t, z + c * t)])) {move = [a * t, c * t]; break}
  const cx = (q.box.min.x + q.box.max.x) / 2, cz = (q.box.min.z + q.box.max.z) / 2, xs = hit.map(v => v[0]), zs = hit.map(v => v[1])
  // Cloth that meets only the stone sill or frame standing proud of a wall is noted, not failed.
  const proud = !hit.some(([x, z]) => drawn.some(([a, b, c, d]) => x > a && x < c && z > b && z < d)), cloth = proud && /curtain|drapes/.test(q.name)
  ;(cloth ? notes : faults).push({kind: 'through a wall', n, text: `${label(q)}: ${fx(depth)} m into ${proud ? 'stone standing proud of a wall (sill or frame)' : 'a wall'} at x ${fx(Math.min(...xs))}..${fx(Math.max(...xs))}, z ${fx(Math.min(...zs))}..${fx(Math.max(...zs))}; ${move ? `move by x ${fx(move[0])}, z ${fx(move[1])} to x ${fx(cx + move[0])}, z ${fx(cz + move[1])}` : 'no straight move within 1.2 m frees it'}`})
 }

 // Spaces: cut above the window heads, walls close every room and a doorway has wall over it.
 const walls = cut(2.6, 'building'), space = new Int32Array(W * H)
 let spaces = 0
 for (let k0 = 0; k0 < W * H; k0++) {
  if (walls[k0] || space[k0]) continue
  const todo = [k0]; space[k0] = ++spaces
  while (todo.length) {const k = todo.pop(), i = k % W; for (const q of [i ? k - 1 : -1, i < W - 1 ? k + 1 : -1, k - W, k + W]) if (q >= 0 && q < W * H && !walls[q] && !space[q]) {space[q] = spaces; todo.push(q)}}
 }
 const spaceAt = (x, z) => space[cell(x, z)] || 0, mine = new Set()
 const count = new Map(); for (let x = room.rect[0] + .15; x < room.rect[2] - .1; x += .1) for (let z = room.rect[1] + .15; z < room.rect[3] - .1; z += .1) {const s = spaceAt(x, z); if (s) count.set(s, (count.get(s) ?? 0) + 1)}
 const total = [...count.values()].reduce((a, b) => a + b, 0); for (const [s, n] of count) if (n > total * .02) mine.add(s)
 // The two sides of each doorway of this storey.
 const sides = doors.map(d => {const [ax, c0, c1, lo, hi] = d, m = (lo + hi) / 2, P = c => ax ? [c, m] : [m, c]; return {d, a: P(c0 - .12), b: P(c1 + .12)}}).map(q => ({...q, sa: spaceAt(...q.a), sb: spaceAt(...q.b)}))
 // A room's doorways are the ones at its rectangle; for fittings, the ones at a piece.
 const beside = room.plain ? boxes.map(p => [p.box.min.x, p.box.min.z, p.box.max.x, p.box.max.z]) : [room.rect, ...attached]
 const own = sides.filter(({d: [ax, c0, c1, lo, hi], sa, sb}) => {const [x0, z0, x1, z1] = ax ? [c0, lo, c1, hi] : [lo, c0, hi, c1]; return (mine.has(sa) || mine.has(sb)) && beside.some(([a, b, c, d]) => x1 > a - .4 && x0 < c + .4 && z1 > b - .4 && z0 < d + .4)})
 const next = new Set(mine); for (const q of own) {next.add(q.sa); next.add(q.sb)} next.delete(0)
 const outside = new Set()
 // Fittings close the small space they stand in, and are seen from either side.
 for (const p of room.plain ? [] : boxes) {
  const x = (p.box.min.x + p.box.max.x) / 2, z = (p.box.min.z + p.box.max.z) / 2
  let ok = false; for (const [a, b] of [[0, 0], [.08, 0], [-.08, 0], [0, .08], [0, -.08], [.2, 0], [-.2, 0], [0, .2], [0, -.2]]) {const s = spaceAt(x + a, z + b); if (s) {ok = next.has(s); break}}
  if (!ok && spaceAt(x, z) && !attached.some(([a, b, c, d]) => x > a && x < c && z > b && z < d)) outside.add(p.item)
 }
 for (const n of outside) faults.push({kind: 'outside its room', n, text: `${label(itemAt.get(n))}: stands beyond a wall of the room (room x ${room.rect[0]}..${room.rect[2]}, z ${room.rect[1]}..${room.rect[3]})`})

 // Floating: pieces that touch are one group; a group stands on the floor or touches the building.
 const near = []
 {
  // The building's own pieces do not change from room to room, so their boxes are worked out once.
  const reach = all.clone().expandByScalar(.5), size = new T.Vector3()
  if (!window.buildingBoxes) {
   const m = new T.Matrix4(), list = window.buildingBoxes = []
   scene.traverse(o => {
    if (!o.isMesh || furniture.has(o.parent) || o.material.transparent && !o.material.alphaTest) return
    o.geometry.computeBoundingBox()
    for (let i = 0; i < (o.isInstancedMesh ? o.instanceMatrix.count : 1); i++) {
     if (o.isInstancedMesh) {o.getMatrixAt(i, m); m.premultiply(o.matrixWorld)} else m.copy(o.matrixWorld)
     const b = o.geometry.boundingBox.clone().applyMatrix4(m); if (o.isInstancedMesh || b.getSize(size).length() < 12) list.push(b)
    }
   })
  }
  for (const b of window.buildingBoxes) if (b.intersectsBox(reach)) near.push(b)
 }
 // A piece is held as a whole, so a chair's back need not touch its seat. It is held by the floor, or by resting on a held piece or a step.
 // Anything that does not stand on legs may also hang from a wall or ceiling, or lean on a held piece. A shallow thing on a wall
 // (a rail with its towel) may stand a little off it, as its brackets are not drawn.
 const held = new Set(), of = items.map(q => ({q, parts: q.parts, grown: q.parts.map(p => p.box.clone().expandByScalar(.012)), bottom: Math.min(...q.parts.map(p => p.box.min.y))}))
 const under = (a, b) => b.max.y >= a.min.y - .03 && b.max.y <= a.min.y + .08 && b.max.x > a.min.x && b.min.x < a.max.x && b.max.z > a.min.z && b.min.z < a.max.z
 for (let more = true; more;) {
  more = false
  for (const {q, parts, grown, bottom} of of) {
   if (held.has(q.n)) continue
   const legs = grounded.includes(q.name), r = Math.min(q.box.max.x - q.box.min.x, q.box.max.z - q.box.min.z) <= .2 ? .08 : .035
   const low = parts.filter(p => p.box.min.y < bottom + .02)
   const ok = bottom < y + .05 || low.some(p => near.some(b => under(p.box, b)))
    || of.some(o => o.q !== q && held.has(o.q.n) && (low.some(p => o.parts.some(s => under(p.box, s.box))) || !legs && grown.some(g => o.grown.some(h => g.intersectsBox(h)))))
    || !legs && parts.some(p => {const g = p.box.clone().expandByVector(new T.Vector3(r, .035, r)); return near.some(b => b.intersectsBox(g))})
   if (ok) {held.add(q.n); more = true}
  }
 }
 const loose = new Map(); for (const {q, parts} of of) if (parts.length && !held.has(q.n)) loose.set(q.n, parts)
 for (const list of loose.values()) {
  const q = itemAt.get(list[0].item), low = Math.min(...list.map(p => p.box.min.y))
  faults.push({kind: 'floats', n: q.n, text: `${label(q)}: ${fx(low - y)} m above the floor, touching neither floor, wall nor ceiling`})
 }

 // Stairs.
 for (const p of boxes) for (const s of stairs) {
  const lat = [Math.min(s.a[0], s.d[0]), Math.max(s.a[1], s.d[1])], run = [Math.min(s.a[2], s.d[2], s.end), Math.max(s.a[2], s.d[2], s.end)], [x0, x1, z0, z1] = s.ax ? [...lat, ...run] : [...run, ...lat]
  if (p.box.min.y < y + 2 && p.box.max.x > x0 + .02 && p.box.min.x < x1 - .02 && p.box.max.z > z0 + .02 && p.box.min.z < z1 - .02 && !faults.some(f => f.kind === 'on a stair' && f.n === p.item)) faults.push({kind: 'on a stair', n: p.item, text: `${label(itemAt.get(p.item))}: stands on the stair x ${x0}..${x1}, z ${z0}..${z1}`})
 }

 // What a walker meets: furniture between .1 and 1.6 m, and walls.
 const walk = new Uint8Array(W * H)
 for (const h of [.08, .2, .35, .5, .75, 1.0, 1.3, 1.6]) {const f = cut(h, 'furniture'); for (let k = 0; k < W * H; k++) walk[k] |= f[k]}
 const disc = []; for (let a = -15; a <= 15; a++) for (let b = -15; b <= 15; b++) if (a * a + b * b < 15 * 15) disc.push([a, b])
 const widen = g => {const out = new Uint8Array(W * H); for (let k = 0; k < W * H; k++) if (g[k]) {const i = k % W, j = (k / W) | 0; for (const [a, b] of disc) if (i + a >= 0 && i + a < W && j + b >= 0 && j + b < H) out[(j + b) * W + i + a] = 1} return out}
 const flood = (starts, free) => {const seen = new Uint8Array(W * H), todo = []; for (const k of starts) if (k >= 0 && free(k)) {seen[k] = 1; todo.push(k)} while (todo.length) {const k = todo.pop(), i = k % W; for (const q of [i ? k - 1 : -1, i < W - 1 ? k + 1 : -1, k - W, k + W]) if (q >= 0 && q < W * H && !seen[q] && free(q)) {seen[q] = 1; todo.push(q)}} return seen}

 // Doorways: a clear zone .7 m deep on both sides over the door's width, with a way through at least .6 m wide. Only furniture counts here.
 for (const {d} of own) {
  const [ax, c0, c1, lo, hi] = d; if (hi - lo < .6) continue
  const P = (l, t) => ax ? [t, l] : [l, t]
  let a = c0 - .7, b = c1 + .7
  // A toilet or bath cubicle is too shallow for a clear zone, so only the side outside it is checked.
  for (const q of cubicles) if (Math.abs(q[7] - (ax ? c0 : lo)) < .1 && Math.abs(q[8] - (ax ? lo : c0)) < .1) {const inner = ((ax ? q[2] + q[4] : q[3] + q[5]) / 2) - (c0 + c1) / 2; if (inner < 0) a = c0; else b = c1}
  const from = a, to = b
  const inZone = (k, side = 0) => {const x = X(k % W), z = Z((k / W) | 0), l = ax ? z : x, t = ax ? x : z; return l >= lo + .29 - side - S && l <= hi - .29 + side + S && t >= from - S && t <= to + S}
  // Only furniture inside the zone narrows the way through it.
  const wide = new Uint8Array(W * H)
  for (let k = 0; k < W * H; k++) if (walk[k] && inZone(k, .3)) {const i = k % W, j = (k / W) | 0; for (const [u, v] of disc) wide[(j + v) * W + i + u] = 1}
  const starts = []; for (let l = lo + .29; l <= hi - .29 + S / 2; l += S / 2) starts.push(cell(...P(l, a + S / 2)))
  // The way's middle keeps .3 m from furniture, between the two jambs.
  const seen = flood(starts, k => inZone(k) && !wide[k])
  let through = false; for (let l = lo + .29; l <= hi - .29 + S / 2; l += S / 2) if (seen[cell(...P(l, b - S / 2))]) through = true
  if (through) continue
  const [x0, z0, x1, z1] = ax ? [a, lo, b, hi] : [lo, a, hi, b]
  const there = items.filter(q => q.parts.some(p => !p.flat && p.box.min.y < y + 1.7 && p.box.max.y > y + .05 && p.box.max.x > x0 && p.box.min.x < x1 && p.box.max.z > z0 && p.box.min.z < z1))
  const met = []; for (let k = 0; k < W * H; k++) if (walk[k] && X(k % W) > x0 && X(k % W) < x1 && Z((k / W) | 0) > z0 && Z((k / W) | 0) < z1) met.push([X(k % W), Z((k / W) | 0)])
  const span = i => `${fx(Math.min(...met.map(v => v[i])))}..${fx(Math.max(...met.map(v => v[i])))}`
  faults.push({kind: 'blocks a doorway', n: there[0]?.n, text: `doorway x ${fx(ax ? c0 : lo)}..${fx(ax ? c1 : hi)}, z ${fx(ax ? lo : c0)}..${fx(ax ? hi : c1)}: no .6 m way through; furniture in the clear zone at x ${span(0)}, z ${span(1)}: ${there.map(label).join('; ') || 'fittings of the space behind it'}`})
 }

 // A way from a door to the main item.
 let reached = null, mainName = null
 if (!room.plain && main !== undefined) {
  const q = itemAt.get(main); mainName = q.name + ' (' + q.at + ')'
  const solid = new Uint8Array(walk); for (const h of [.5, 1.0]) {const b = building.get(h); for (let k = 0; k < W * H; k++) solid[k] |= b[k]}
  const blocked = widen(solid), starts = []
  for (const s of own) for (const [c, sp] of [[s.a, s.sa], [s.b, s.sb]]) if (mine.has(sp)) {const [x, z] = c; for (let a = -.45; a <= .45; a += .06) for (let b = -.45; b <= .45; b += .06) if (spaceAt(x + a, z + b) === sp) starts.push(cell(x + a, z + b))}
  if (!starts.length) starts.push(cell(...room.stand))
  const seen = flood(starts, k => !blocked[k])
  reached = false
  for (let k = 0; k < W * H && !reached; k++) if (seen[k]) {const x = X(k % W), z = Z((k / W) | 0); if (x > q.box.min.x - .7 && x < q.box.max.x + .7 && z > q.box.min.z - .7 && z < q.box.max.z + .7) reached = true}
  if (!reached) faults.push({kind: 'no way to the main item', n: main, text: `no .6 m way from a door to ${label(q)}`})
 }

 // Door height, at every doorway of the room.
 if (own.length) {
  const over = section.cut(R, y + .5, {up: true, reach: 3})
  for (const {d} of own) {
   const [ax, c0, c1, lo, hi] = d, h = [.3, .5, .7].map(t => {const l = lo + (hi - lo) * t, c = (c0 + c1) / 2; return over.level(...(ax ? [c, l] : [l, c])) - y}).sort((a, b) => a - b)[1]
   if (!(Math.abs(h - 2.1) <= .05)) faults.push({kind: 'door height', text: `doorway x ${fx(ax ? c0 : lo)}..${fx(ax ? c1 : hi)}, z ${fx(ax ? lo : c0)}..${fx(ax ? hi : c1)}: ${isNaN(h) ? 'nothing over it' : fx(h) + ' m high'}, expected 2.1`})
  }
 }

 // Sizes.
 const sizes = []
 for (const q of items) {
  const rule = want[q.name]; if (!rule) continue
  const [what] = rule, a = -(q.yaw ?? 0), co = Math.cos(a), si = Math.sin(a), v = new T.Vector3()
  // Extents of every part in the piece's own frame.
  const local = q.parts.map(p => {const M = new T.Matrix4().fromArray(p.m), b = new T.Box3(); for (let i = 0; i < 8; i++) {v.set(i & 1 ? p.hi[0] : p.lo[0], i & 2 ? p.hi[1] : p.lo[1], i & 4 ? p.hi[2] : p.lo[2]).applyMatrix4(M); b.expandByPoint(new T.Vector3(v.x * co + v.z * si, v.y - y, -v.x * si + v.z * co))} return b})
  const whole = local.reduce((b, p) => b.union(p), new T.Box3()), area = b => (b.max.x - b.min.x) * (b.max.z - b.min.z)
  const size = [whole.max.x - whole.min.x, whole.max.z - whole.min.z]
  const top = (limit, least) => Math.max(...local.filter(b => area(b) >= least && b.max.y < limit).map(b => b.max.y))
  const big = limit => Math.max(...local.filter(b => b.max.y < limit).map(area))
  const value = what === 'length' ? Math.max(...size) : what === 'top' ? local.reduce((m, b) => area(b) > area(m) ? b : m).max.y
   : what === 'seat' ? top(.65, big(.65) * .6) : what === 'cushion' ? top(.65, big(.65) * .25) : what === 'wc' ? top(.6, .12) : top(1.0, .12)
  sizes.push({n: q.n, name: q.name, what, value, size, text: label(q)})
 }
 return {faults, notes, sizes, doors: own.length, mainName}
}

// ---- Self-test: move one piece of the model by (dx, dy, dz).
function shift({room, list, by}) {
 const {T, rooms} = viewModel(), group = rooms.find(r => r.id === room).group, m = new T.Matrix4()
 for (const {k, i} of list) {const mesh = group.children[k]; mesh.getMatrixAt(i, m); m.elements[12] += by[0]; m.elements[13] += by[1]; m.elements[14] += by[2]; mesh.setMatrixAt(i, m); mesh.instanceMatrix.needsUpdate = true}
}

const started = Date.now(), recorded = record(), byPlace = new Map()
const key = p => p.map(v => Math.round(v * 20)).join()
for (const p of recorded) {const k = p.room + '|' + key(p.p); if (!byPlace.has(k)) byPlace.set(k, []); byPlace.get(k).push(p)}

const browser = await launch(); let failed = 0
try {
 const {page, errors} = await openScene(browser, resolveFile(file), {width: 600, height: 400}); page.setDefaultTimeout(120000)
 // The rooms are shared between three pages of one browser, because one page measures on a single core. Each page holds the whole model.
 const ready = async page => {page.setDefaultTimeout(120000); await page.evaluate(() => document.getElementById('walk').click()); await page.evaluate(installSection); return page}
 await ready(page)
 const more = only ? [] : await Promise.all([1, 2].map(() => openScene(browser, resolveFile(file), {width: 600, height: 400}).then(async q => {await ready(q.page); await q.page.evaluate(() => viewModel().scene.updateMatrixWorld(true)); return q})))
 const pages = [page, ...more.map(q => q.page)]
 // Where the visitor looks in each room, taken from the sources.
 const looks = {}; for (const f of ROOM_FILES) for (const m of text(`../../src/carved/rooms/${f}.js`).matchAll(/room\(\{id:'([^']+)'[^\n]*?look:\[([-\d.]+),([-\d.]+)\]/g)) looks[m[1]] = [+m[2], +m[3]]
 const rooms = await page.evaluate(collect)
 let unnamed = 0
 const prepare = room => {
  const items = [], index = new Map()
  room.look = looks[room.id]
  for (const p of room.parts) {
   const [x, y, z] = [p.m[12], p.m[13], p.m[14]], K = key([x, y, z])
   let best = null, bd = .03
   for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) {const q = K.split(',').map(Number); for (const r of byPlace.get(room.id + '|' + [q[0] + a, q[1] + b, q[2] + c].join()) ?? []) {const d = Math.hypot(r.p[0] - x, r.p[1] - y, r.p[2] - z); if (d < bd) {bd = d; best = r}}}
   const src = best?.item ?? {n: 'unnamed', name: 'unnamed piece', at: 'not found in the sources', site: '', yaw: null}
   if (!best) unnamed++
   if (!index.has(src.n)) {index.set(src.n, items.length); items.push({n: items.length, name: src.name, at: src.at, site: src.site, yaw: src.yaw})}
   p.item = index.get(src.n)
  }
  // Calls from one line of a helper that draws a piece in several strokes are one piece when they touch.
  const box = items.map(() => [[9e9, 9e9, 9e9], [-9e9, -9e9, -9e9]])
  const boxOf = p => new THREE.Box3(new THREE.Vector3(...p.lo), new THREE.Vector3(...p.hi)).applyMatrix4(new THREE.Matrix4().fromArray(p.m))
  for (const p of room.parts) {const b = box[p.item], q = boxOf(p); q.min.toArray().forEach((v, i) => b[0][i] = Math.min(b[0][i], v)); q.max.toArray().forEach((v, i) => b[1][i] = Math.max(b[1][i], v))}
  const up = items.map((_, i) => i), root = i => {while (up[i] !== i) i = up[i]; return i}
  items.forEach((a, i) => items.forEach((b, j) => {if (j > i && a.site === b.site && a.yaw === null && b.yaw === null && [0, 1, 2].every(k => box[i][0][k] <= box[j][1][k] + .03 && box[j][0][k] <= box[i][1][k] + .03)) up[root(j)] = root(i)}))
  for (const p of room.parts) p.item = root(p.item)
  const used = items.filter((_, i) => root(i) === i)
  // The main item: a piece on the floor, at least .3 m across both ways, nearest to what the visitor is shown.
  let main, md = 9e9
  if (room.look) for (const q of used) {
   const b = room.parts.filter(p => p.item === q.n).reduce((b, p) => b.union(boxOf(p)), new THREE.Box3())
   if (b.min.y > room.y + .4 || b.max.y - room.y < .15 || b.max.x - b.min.x < .3 || b.max.z - b.min.z < .3 || /rug|asan|floor|curtain|plant/.test(q.name)) continue
   const d = Math.hypot(Math.max(b.min.x - room.look[0], 0, room.look[0] - b.max.x), Math.max(b.min.z - room.look[1], 0, room.look[1] - b.max.z))
   if (d < md) {md = d; main = q.n}
  }
  const floor = plan.floors[room.b + room.f]
  // Niches and pipe shafts are closed with doors on purpose: they are not doorways.
  const shut = cells.filter(c => c[0] === room.b + room.f && (c[1] === 'niche' || c[1] === 'shaft'))
  const doors = floor.doors.filter(([ax, c0, c1, lo, hi]) => {const x = ax ? (c0 + c1) / 2 : (lo + hi) / 2, z = ax ? (lo + hi) / 2 : (c0 + c1) / 2; return !shut.some(c => x > c[7] - .2 && x < c[9] + .2 && z > c[8] - .2 && z < c[10] + .2)})
  return {cubicles: cells.filter(c => c[0] === room.b + room.f && (c[1] === 'wc' || c[1] === 'bath')), attached: ATTACHED[room.id] ?? [], room: {...room, parts: undefined}, parts: room.parts, items: used, doors, stairs: plan.stairs.filter(s => s.b === room.b), main, want: SIZES, grounded: GROUNDED, walls: [...floor.walls, ...floor.win].map(([ax, c0, c1, lo, hi]) => ax ? [c0, lo, c1, hi] : [lo, c0, hi, c1]).concat(floor.duct)}
 }
 const check = async (data, on = page) => {
  const r = await on.evaluate(analyse, data)
  for (const s of r.sizes) {
   const [, lo, hi] = SIZES[s.name]; if (s.value >= lo - .006 && s.value <= hi + .006) continue
   if (EXCEPT.some(e => e.name === s.name && (!e.room || e.room === data.room.id) && e.when(s.value, s.size))) continue
   r.faults.push({kind: 'size', n: s.n, text: `${s.text}: ${s.what} ${+s.value.toFixed(3)} m, expected ${lo} to ${hi}`})
  }
  return r
 }
 // The middle of a repeated room is what a visitor is shown.
 for (const r of rooms) if (r.repeat) looks[r.id] ??= [(r.rect[0] + r.rect[2]) / 2, (r.rect[1] + r.rect[3]) / 2]
 const data = rooms.filter(r => !only || r.id.includes(only)).map(prepare), furnished = data.filter(d => !d.room.plain), other = data.filter(d => d.room.plain)
 console.log(`${furnished.length} furnished rooms and ${other.length} groups of fittings; ${unnamed} pieces without a name`)
 // Every page takes the next room that waits. The results keep the order of the rooms.
 const measured = new Map(), waiting = [...furnished, ...other]
 await Promise.all(pages.map(async on => {for (let d; (d = waiting.shift());) measured.set(d, await check(d, on))}))
 for (const d of furnished) {
  const r = measured.get(d)
  console.log(`${d.room.id} (${d.room.name}, ${d.room.b}${d.room.f}): ${d.items.length} pieces, ${r.doors} doorways, ${r.sizes.length} sizes, way to ${r.mainName ?? 'nothing'}: ${r.faults.length ? r.faults.length + ' faults' : 'ok'}`)
  for (const f of r.faults) console.log(`  ${f.kind}: ${f.text}`)
  if (r.notes.length) console.log(`  note, not failed: ${r.notes.length} curtain pieces cross a window's stone sill or frame, which stands up to 8 cm proud of the wall`)
  failed += r.faults.length
 }
 const rest = []
 let noted = 0
 for (const d of other) {const r = measured.get(d); for (const f of r.faults) rest.push(`  ${d.room.b}${d.room.f} ${f.kind}: ${f.text}`)}
 // Neighbouring groups see the same doorway.
 const once = [...new Set(rest.map(l => l))]
 console.log(`fittings in the small spaces: ${once.length ? once.length + ' faults' : 'ok'}`); for (const l of once) console.log(l)
 failed += once.length
 for (const e of [...errors, ...more.flatMap(q => q.errors)]) {console.log('page error:', e); failed++}

 if (self) {
  console.log('\nSelf-test: moving one table in the model.')
  let found = null
  for (const d of furnished) {
   const q = d.items.find(q => q.name === 'table' || q.name === 'desk'), r = q && await check(d)
   if (q && r.doors && !r.faults.some(f => f.n === q.n)) {found = {d, q, r}; break}
  }
  const {d, q, r} = found, list = d.parts.filter(p => p.item === q.n), before = new Set(r.faults.map(f => f.kind + f.text))
  const cx = list.reduce((a, p) => a + p.m[12], 0) / list.length, cz = list.reduce((a, p) => a + p.m[14], 0) / list.length, [x0, z0, x1, z1] = d.room.rect
  const door = d.doors.map(([ax, c0, c1, lo, hi]) => ax ? [(c0 + c1) / 2, (lo + hi) / 2] : [(lo + hi) / 2, (c0 + c1) / 2]).filter(([x, z]) => x > x0 - .4 && x < x1 + .4 && z > z0 - .4 && z < z1 + .4)[0]
  const wallX = cx - x0 < x1 - cx ? x0 - .1 : x1 + .1
  const tries = [['into a wall', [wallX - cx, 0, 0], 'through a wall'], ['half a metre up', [0, .5, 0], 'floats'], ['into a doorway', [door[0] - cx, 0, door[1] - cz], 'blocks a doorway']]
  for (const [what, by, kind] of tries) {
   await page.evaluate(shift, {room: d.room.id, list, by})
   const moved = d.parts.map(p => {if (p.item !== q.n) return p; const m = [...p.m]; m[12] += by[0]; m[13] += by[1]; m[14] += by[2]; return {...p, m}})
   const now = await check({...d, parts: moved}), seen = now.faults.filter(f => f.kind === kind && !before.has(f.kind + f.text))
   console.log(`  ${d.room.id} ${q.name} (${q.at}) ${what}: ${seen.length ? 'noticed, ' + seen[0].text : 'NOT NOTICED'}`)
   if (!seen.length) failed++
   await page.evaluate(shift, {room: d.room.id, list, by: by.map(v => -v)})
  }
 }
} finally {await browser.close()}
console.log(`${((Date.now() - started) / 1000).toFixed(0)} s`)
if (failed) {console.log(`\nFurniture test failed: ${failed} faults.`); process.exit(1)}
console.log('Furniture passed')
