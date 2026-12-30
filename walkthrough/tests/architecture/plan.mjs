// The plan against the architect's drawing, without a browser. plan.json is measured against the sizes printed on the drawing
// (rooms.json), against the rules a building has to keep, and against the approved copy (approved.json).
// Usage: node tests/architecture/plan.mjs [--self-test] [--approve "reason"]
// tests/architecture/model.mjs checks the finished 3D model against the plan. Together they cover drawing > plan > model.
import fs from 'node:fs'
import {checkWritten, checkSpans} from './written.mjs'
import crypto from 'node:crypto'
import {fileURLToPath} from 'node:url'

const FT = .3048, LEVELS = [.45, 4.05, 7.65, 11.25], STOREYS = {w: 2, e: 3}
const SIDES = ['left', 'back', 'right', 'front'] // -x, -z, +x, +z. Front is toward the road.
const rectOf = ([ax, c0, c1, lo, hi]) => ax ? [c0, lo, c1, hi] : [lo, c0, hi, c1]
const over = (a, b) => [Math.min(a[2], b[2]) - Math.max(a[0], b[0]), Math.min(a[3], b[3]) - Math.max(a[1], b[1])]
const hit = (a, b, e = .005) => over(a, b).every(v => v > e)
const holds = (q, x, z, e = 0) => x > q[0] - e && x < q[2] + e && z > q[1] - e && z < q[3] + e
const centre = q => [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2]
const m = v => (+v).toFixed(2), at = q => `x ${m(q[0])}..${m(q[2])}, z ${m(q[1])}..${m(q[3])}`
const union = spans => {let total = 0, end = -1e9; for (const [a, b] of spans.sort((p, q) => p[0] - q[0])) if (b > end) {total += b - Math.max(a, end); end = b} return total}
const stairRects = s => {
 const P = (l0, l1, t0, t1) => s.ax ? [l0, Math.min(t0, t1) * s.s, l1, Math.max(t0, t1) * s.s] : [Math.min(t0, t1) * s.s, l0, Math.max(t0, t1) * s.s, l1]
 const fix = q => [Math.min(q[0], q[2]), Math.min(q[1], q[3]), Math.max(q[0], q[2]), Math.max(q[1], q[3])], going = 11 * .25
 const lo = Math.min(s.a[0], s.d[0]), hi = Math.max(s.a[1], s.d[1]), A = s.s * s.a[2], D = s.s * s.d[2], E = s.s * s.end
 return {a: fix(P(s.a[0], s.a[1], A, A + going)), d: fix(P(s.d[0], s.d[1], D, D + going)), landing: fix(P(lo, hi, A + going, E))}
}
// The strip of floor, 1.1 m wide and 1.2 m deep, in front of a lift door. Door sides: 0 +z, 1 +x, 2 -z, 3 -x.
const liftFront = ([, x0, z0, x1, z1, n]) => {const [x, z] = centre([x0, z0, x1, z1]), w = .55; return [[x - w, z1, x + w, z1 + 1.2], [x1, z - w, x1 + 1.2, z + w], [x - w, z0 - 1.2, x + w, z0], [x0 - 1.2, z - w, x0, z + w]][n]}

// A grid whose lines are all the edges of all the rectangles, so every cell is wholly in or wholly out of each.
function grid(rects, pad = 1) {
 const axis = i => {const v = [...new Set(rects.flatMap(q => [q[i], q[i + 2]]).map(v => Math.round(v * 1000)))].sort((a, b) => a - b).map(v => v / 1000); return [v[0] - pad, ...v, v.at(-1) + pad]}
 const X = axis(0), Z = axis(1), W = X.length - 1, H = Z.length - 1, ix = new Map(X.map((v, i) => [Math.round(v * 1000), i])), iz = new Map(Z.map((v, i) => [Math.round(v * 1000), i]))
 const cells = q => {const out = []; for (let j = iz.get(Math.round(q[1] * 1000)); j < iz.get(Math.round(q[3] * 1000)); j++) for (let i = ix.get(Math.round(q[0] * 1000)); i < ix.get(Math.round(q[2] * 1000)); i++) out.push(j * W + i); return out}
 return {W, H, X, Z, mark: (list, a = new Uint8Array(W * H), v = 1) => {for (const q of list) for (const c of cells(q)) a[c] = v; return a}, cells,
  box: c => [X[c % W], Z[c / W | 0], X[c % W + 1], Z[(c / W | 0) + 1]], next: c => [c % W ? c - 1 : -1, c % W < W - 1 ? c + 1 : -1, c - W, c + W < W * H ? c + W : -1].filter(n => n >= 0)}
}

// Failures are returned. Open questions for the architect, which are not failures, are added to `questions`.
export function check(plan, {rooms}, rules, approved, questions = []) {
 const out = [], say = (floor, what, text) => out.push(`${rules.names[floor] ?? floor}: ${what}: ${text}`)
 const written = checkWritten(rooms)
 out.push(...written.errors, ...checkSpans(rooms, plan))
 if (written.rooms !== 85 || written.axes !== 163) out.push('Written target coverage changed. Check room IDs and axes.')
 const pending = rooms.filter(r => r.printed?.some((ft, i) => ft !== null && Math.abs(r.clear[i + 2] - r.clear[i] - ft * FT) > .05))
 if (pending.length) questions.push(pending.length + ' clear rectangles still differ from written dimensions by over 50 mm. The 16 L-shaped rooms and 9 marked areas are checked separately against their overall spans.')

 const floors = Object.keys(plan.floors)
 for (const b of ['w', 'e']) for (let f = 0; f < 3; f++) if (!!plan.floors[b + f] !== f < STOREYS[b]) say(b + f, 'number of storeys', `the ${b === 'w' ? 'building round the ship has 2' : 'garden building has 3'} storeys. Put plan.json back.`)

 // Levels and storey height.
 for (const [name, list] of [['rules.json', rules.levels], ['building.js', plan.levels ?? rules.levels]]) if (list.join() !== LEVELS.join()) say('all', 'levels', `${name} has ${list.join(', ')}. The drawing has +0.45, +4.05, +7.65 and roof +11.25.`)
 if (rules.risers !== 24 || rules.riser !== .15 || rules.tread !== .25) say('all', 'stair steps', `${rules.risers} risers of ${rules.riser} and treads of ${rules.tread}. The drawing has 24 risers of 0.15 and treads of 0.25.`)
 rules.levels.slice(1).forEach((y, i) => {if (Math.abs(y - rules.levels[i] - rules.risers * rules.riser) > .001) say('all', 'storey height', `+${m(rules.levels[i])} to +${m(y)} is not ${rules.risers} risers of ${rules.riser} m.`)})

 // The block the client asked to have storeys of 15 ft: the same in the code and in the rules, steps low enough to climb, and no staircase or lift that would end at the wrong height.
 {
  const R = rules.raised, high = (x, z) => R.west.some(([p, q, c]) => z >= p && z < q && x >= c - .01), extra = R.storey - 3.6
  if (Math.abs(R.storey - 15 * FT) > .001) say('all', 'storey height of the 15 ft block', `${R.storey} m is not 15 ft.`)
  if (plan.raised && JSON.stringify(plan.raised) !== JSON.stringify({storey: R.storey, west: R.west, steps: R.steps})) say('all', 'levels of the 15 ft block', 'RAISED in building.js and raised in rules.json differ.')
  for (const [f, x0, x1, , , n] of R.steps) if (f * extra / n > .165 || (x1 - x0) / n < .25) say(R.building + '1', 'steps to the 15 ft block', `${n} risers of ${m(f * extra / n)} with treads of ${m((x1 - x0) / n)} are too steep.`)
  for (const s of plan.stairs) if (s.b === R.building && high((s.head[0] + s.head[2]) / 2, (s.head[1] + s.head[3]) / 2)) say(R.building + '0', 'staircase in the 15 ft block', 'its flights are drawn for storeys of 3.6 m.')
  for (const l of plan.lifts) if (l[0] === R.building && high((l[1] + l[3]) / 2, (l[2] + l[4]) / 2)) say(R.building + '0', 'lift in the 15 ft block', 'its doors are drawn for storeys of 3.6 m.')
 }

 // The reservation stays free, and each building keeps its outline.
 const reserve = rules.reservation
 for (const [name, F] of Object.entries(plan.floors)) for (const [kind, list] of [['wall', F.walls.map(rectOf)], ['door', F.doors.map(rectOf)], ['window', F.win.map(rectOf)], ['floor', F.slab], ['shaft', F.duct]]) for (const q of list) if (hit(q, reserve, .01)) say(name, `${kind} inside the 150 x 60 ft reservation`, `${at(q)}. Nothing of the buildings may stand there.`)
 for (const b of ['w', 'e']) for (const part of ['plan', 'roof']) {
  const list = plan[b][part]; for (const q of list) if (hit(q, reserve, .01)) say(b + '0', `${part} inside the reservation`, at(q))
  const got = [Math.min(...list.map(q => q[0])), Math.min(...list.map(q => q[1])), Math.max(...list.map(q => q[2])), Math.max(...list.map(q => q[3]))], want = rules.outline[b][part]
  if (got.some((v, i) => Math.abs(v - want[i]) > .03)) say(b + '0', `building ${part} outline`, `${at(got)}, drawn ${at(want)}. Put the outline back.`)
 }

 const stairsOf = b => plan.stairs.filter(s => s.b === b), liftsOf = b => plan.lifts.filter(l => l[0] === b)
 const ids = new Set(); for (const r of rooms) {if (ids.has(r.id)) say(r.floor, r.id, 'two rooms have this id in rooms.json.'); ids.add(r.id); if (!plan.floors[r.floor]) say(r.floor, r.id, 'the floor of this room is missing from plan.json.')}

 for (const name of floors) {
  const F = plan.floors[name], b = name[0], f = +name[1], own = rooms.filter(r => r.floor === name), outline = plan[b].plan
  const walls = F.walls.map(rectOf), full = walls.filter((_, i) => !F.walls[i][5]), doors = F.doors.map(rectOf), wins = F.win.map(rectOf), ducts = F.duct, lifts = liftsOf(b).map(l => l.slice(1, 5))
  const edges = F.edges.map(([x0, z0, x1, z1]) => [Math.min(x0, x1) - .02, Math.min(z0, z1) - .02, Math.max(x0, x1) + .02, Math.max(z0, z1) + .02])
  const flights = stairsOf(b).map(stairRects), stairAll = flights.flatMap(s => [s.a, s.d, s.landing])
  const hard = [...walls.map(q => ['a wall', q]), ...doors.map(q => ['a door', q]), ...wins.map(q => ['a window', q]), ...ducts.map(q => ['a shaft', q]), ...lifts.map(q => ['a lift', q])]
  const sideList = [...walls, ...doors, ...wins, ...ducts, ...lifts, ...edges]

  // Doorways that the drawing does not have, listed in rules.json until the architect decides.
  const prov = []
  for (const e of rules.provisional.filter(e => e.floor === name)) {
   const d = F.doors.find(d => d.join() === e.door.join())
   if (d) {prov.push(d); questions.push(`${rules.names[name]}: the door at ${at(rectOf(d))} is NOT on the drawing. ${e.reason}`)}
   else say(name, `provisional door at ${at(rectOf(e.door))}`, 'rules.json lists it and plan.json does not have it. Take it off the list, or put the door back.')
  }

  // Rooms.
  const open = (r, i) => {const c = r.clear, a = i % 2, lo = c[1 - a], hi = c[3 - a]; return hi - lo - union(sideList.filter(q => q[a] <= c[i] + .03 && q[a + 2] >= c[i] - .03 && Math.min(hi, q[3 - a]) > Math.max(lo, q[1 - a])).map(q => [Math.max(lo, q[1 - a]), Math.min(hi, q[3 - a])]))}
  const count = (list, c) => list.filter(w => {
   const q = rectOf(w), a = w[0] ? 0 : 1
   return Math.min(c[3 - a], q[3 - a]) - Math.max(c[1 - a], q[1 - a]) >= .2 && [[c[a], -.03], [c[a + 2], .03]].some(([face, d]) => q[a] <= face + d + .04 && q[a + 2] >= face + d - .04)
  }).length
  for (const r of own) {
   const c = r.clear, who = `${r.name} (${r.id}) at ${at(c)}`, inner = [c[0] + .03, c[1] + .03, c[2] - .03, c[3] - .03]
   for (const [kind, q] of hard) if (hit(q, kind === 'a door' ? [c[0] + .06, c[1] + .06, c[2] - .06, c[3] - .06] : inner) && !(r.stairs && kind === 'a wall' && stairsOf(b).some(s => q[0] > s.head[0] - .01 && q[1] > s.head[1] - .01 && q[2] < s.head[2] + .01 && q[3] < s.head[3] + .01))) {say(name, who, `${kind} stands inside the room (${at(q)}). Move it back to where the drawing has it.`); break}
   for (let i = 0; i < 4; i++) {
    const got = open(r, i), want = r.gap?.[i] ?? 0
    if (got > want + .05) say(name, who, `${m(got - want)} m of the ${SIDES[i]} side has no wall, door or window. Put the wall back within 3 cm of ${'xz'[i % 2]} ${m(c[i])}.`)
    else if (got < want - .05) say(name, who, `the opening on the ${SIDES[i]} side is ${m(got)} m, drawn ${m(want)} m. Something new closes it.`)
   }
   if (r.printed) r.printed.forEach((ft, i) => {
    if (ft === null) return
    const d = c[i + 2] - c[i] - ft * FT
    if (Math.abs(d) > .05 && !r.note) say(name, who, `${i ? 'depth' : 'width'} is ${m(c[i + 2] - c[i])} m, the drawing prints ${m(ft * FT)} m. Correct the walls, or add a note if the drawing's own lines differ from its label.`)
   })
   const nd = count(F.doors.filter(d => !prov.includes(d)), c), nw = count(F.win, c)
   if (nd !== r.doors) say(name, who, `${nd} doors on its walls, the drawing has ${r.doors}.`)
   if (nw !== r.windows) say(name, who, `${nw} windows on its walls, the drawing has ${r.windows}.`)
   if (r.note && approved) {const was = approved.noted[r.id], now = [c[2] - c[0], c[3] - c[1]]; if (!was || now.some((v, i) => Math.abs(v - was[i]) > .005)) say(name, who, `this room differs from its printed size by a note, and is no longer the approved ${was?.map(m).join(' x ') ?? 'size (none approved)'}.`)}
  }
  own.forEach((r, i) => {for (const q of own.slice(0, i)) if (hit(r.clear, q.clear, .04)) say(name, `${r.name} (${r.id}) and ${q.name} (${q.id})`, `the two rooms overlap near ${at(r.clear)}.`)})

  // One grid for this floor: what is solid, what has a floor, what belongs to a room.
  const spare = rules.notRooms.filter(e => e.floor === name).map(e => e.rect)
  const probes = liftsOf(b).map(liftFront), G = grid([...sideList, ...F.slab, ...own.map(r => r.clear), ...stairAll, ...probes, ...outline, ...spare])
  const slab = G.mark(F.slab), used = G.mark([...walls, ...doors, ...wins, ...ducts, ...lifts, ...own.map(r => r.clear), ...spare]), seen = new Uint8Array(G.W * G.H)
  for (let c = 0; c < seen.length; c++) {
   if (!slab[c] || used[c] || seen[c]) continue
   const list = [c]; seen[c] = 1; let area = 0, rim = 0; const box = [1e9, 1e9, -1e9, -1e9]
   for (let k = 0; k < list.length; k++) {
    const q = G.box(list[k]), w = q[2] - q[0], h = q[3] - q[1]; area += w * h
    box[0] = Math.min(box[0], q[0]); box[1] = Math.min(box[1], q[1]); box[2] = Math.max(box[2], q[2]); box[3] = Math.max(box[3], q[3])
    for (const [n, side] of [[list[k] - 1, h], [list[k] + 1, h], [list[k] - G.W, w], [list[k] + G.W, w]]) {
     if (n < 0 || n >= seen.length || !slab[n] || used[n]) rim += side
     else if (!seen[n]) {seen[n] = 1; list.push(n)}
    }
   }
   if (area > .06 && 2 * area / rim > .09) say(name, `floor that is in no room, ${at(box)}`, `${m(area)} m2. A room has changed, or a new one is there: give it a line in reference/plan-extract/rooms.py.`)
  }

  // Walking: from the ground outside and from the staircases, through doors of 0.6 m or more.
  const narrow = F.doors.filter(d => d[4] - d[3] < .6).map(rectOf)
  const block = G.mark([...walls, ...wins, ...ducts, ...lifts, ...narrow]); G.mark(F.doors.filter(d => d[4] - d[3] >= .6).map(rectOf), block, 0)
  const reached = new Uint8Array(G.W * G.H), queue = []
  const start = c => {if (!block[c] && !reached[c]) {reached[c] = 1; queue.push(c)}}
  if (f === 0) for (let c = 0; c < reached.length; c++) if (!slab[c]) start(c)
  for (const q of stairAll) for (const c of G.cells(q)) start(c)
  for (let k = 0; k < queue.length; k++) for (const n of G.next(queue[k])) if (f === 0 || slab[n]) start(n)
  for (const r of own) {
   if (rules.unreachable.some(e => e.rooms.includes(r.id))) continue
   if (!G.cells(r.clear).some(c => reached[c])) say(name, `${r.name} (${r.id}) at ${at(r.clear)}`, 'cannot be reached on foot through doors of 0.6 m or more. Put its door back, or list it in rules.json "unreachable" with the reason from the drawing.')
  }

  // Is the floor in one piece? Rooms joined through doors on this storey alone, without the stairs.
  const parts = skip => {
   const shut = G.mark([...walls, ...wins, ...ducts, ...lifts, ...narrow]); G.mark(F.doors.filter(d => d[4] - d[3] >= .6 && !skip.includes(d)).map(rectOf), shut, 0); G.mark(skip.map(rectOf), shut, 1)
   const part = new Int32Array(G.W * G.H), walk = c => !shut[c] && (f === 0 || slab[c])
   for (let c = 0, n = 0; c < part.length; c++) {if (part[c] || !walk(c)) continue; part[c] = ++n; const list = [c]; for (let k = 0; k < list.length; k++) for (const q of G.next(list[k])) if (!part[q] && walk(q)) {part[q] = n; list.push(q)}}
   const of = new Map(); for (const r of own) {const p = G.cells(r.clear).map(c => part[c]).find(v => v); if (p) of.set(p, [...(of.get(p) ?? []), r])}
   return [...of.values()].filter(v => v.length >= 8).sort((a, b) => b.length - a.length)
  }
  const list = v => v.map(p => `${p.length} rooms (such as ${[...new Set(p.filter(r => r.printed?.[1]).map(r => r.name.replace(/( [a-z]+)? \d+$/, '')))].slice(0, 3).join(', ')})`).join(' and ')
  const whole = parts([]), bare = prov.length ? parts(prov) : whole
  if (bare.length > 1) questions.push(`${rules.names[name]}: as drawn, this storey has ${bare.length} parts with no door between them: ${list(bare)}.${!prov.length ? ' No stand-in door is used here; each part has a staircase.' : whole.length > 1 ? ` With the stand-in door it is still in ${whole.length} parts.` : ' Only the stand-in door joins them.'}`)

  // Doors.
  const solidAt = (x, z) => [...full, ...ducts].some(q => holds(q, x, z)), floorAt = (x, z) => f === 0 || F.slab.some(q => holds(q, x, z, .001))
  F.doors.forEach((d, i) => {
   const q = doors[i], where = `door at ${at(q)}`
   const liftDoor = lifts.some(l => hit(l, [q[0] - .05, q[1] - .05, q[2] + .05, q[3] + .05]))
   for (const [c, side] of [[d[1] - .06, 'one'], [d[2] + .06, 'the other']]) {
    let bad = 0, lift = 0, shaft = 0
    for (const s of [.2, .5, .8]) {const l = d[3] + (d[4] - d[3]) * s, [x, z] = d[0] ? [c, l] : [l, c]; if (ducts.some(e => holds(e, x, z))) shaft++; else if (lifts.some(e => holds(e, x, z))) lift++; else if (solidAt(x, z) || !floorAt(x, z)) bad++}
    if (shaft) say(name, where, 'it opens into a pipe shaft. Take the door out or move it back.')
    else if (lift && !liftDoor) say(name, where, 'it opens into a lift shaft.')
    else if (bad > 1) say(name, where, `on ${side} side there is a wall or no floor. A door must join two spaces.`)
   }
   for (const w of walls) {const [x, z] = over(w, q); if (x > .02 && z > .02) {say(name, where, `a wall runs through the doorway (${at(w)}). Open the door again.`); break}}
  })
  const holes = [...F.doors.map((d, i) => ['door', doors[i]]), ...F.win.map((d, i) => ['window', wins[i]])]
  holes.forEach(([kind, q], i) => {for (const [k2, p] of holes.slice(0, i)) if (hit(q, p, .02)) say(name, `${kind} at ${at(q)}`, `overlaps the ${k2} at ${at(p)}. Remove the double.`)})
  for (const q of F.leaves) {
   const long = q[2] - q[0] > q[3] - q[1], ends = long ? [[q[0], (q[1] + q[3]) / 2], [q[2], (q[1] + q[3]) / 2]] : [[(q[0] + q[2]) / 2, q[1]], [(q[0] + q[2]) / 2, q[3]]]
   if (!doors.some(d => ends.some(([x, z]) => holds(d, x, z, .25)))) say(name, `door leaf at ${at(q)}`, 'no door is beside it. Move the leaf to its door or remove it.')
  }

  // Walls meet without slits: a wall must not stop just short of the next one.
  const filled = [...walls, ...doors, ...wins, ...ducts, ...lifts]
  F.walls.forEach((w, i) => {
   const a = w[0] ? 1 : 0
   for (const [end, dir] of [[w[3], -1], [w[4], 1]]) {
    let near = 9
    for (const q of filled) if (q !== walls[i] && Math.min(w[2], q[3 - a]) - Math.max(w[1], q[1 - a]) > .02) {const d = dir > 0 ? q[a] - end : end - q[a + 2]; const reach = dir > 0 ? q[a + 2] - end : end - q[a]; if (reach > .005) near = Math.min(near, Math.max(d, 0))}
    const [x, z] = w[0] ? [(w[1] + w[2]) / 2, end + dir * .02] : [end + dir * .02, (w[1] + w[2]) / 2]
    if (near > .02 && near < .4 && !rules.slits.some(s => s.floor === name && holds([x - .3, z - .3, x + .3, z + .3], ...s.at))) say(name, `gap in a wall at x ${m(x)}, z ${m(z)}`, `${m(near)} m is open where two walls should meet. Run the wall on until they touch.`)
   }
  })

  // Windows.
  F.win.forEach((w, i) => {
   const q = wins[i], a = w[0] ? 1 : 0, where = `window at ${at(q)}`
   // It sits in a wall: wall beside both ends, or the wall runs through behind it.
   const held = [w[3] - .05, w[4] + .05].every(l => {const [x, z] = w[0] ? [(w[1] + w[2]) / 2, l] : [l, (w[1] + w[2]) / 2]; return [...full, ...doors, ...wins, ...ducts, ...lifts].some((p, k) => p !== q && holds(p, x, z, .1))}) || full.some((p, k) => p[a] <= w[3] + .05 && p[a + 2] >= w[4] - .05 && hit(p, q, .001))
   if (!held) say(name, where, 'it does not sit in a wall.')
   if (w[4] - w[3] < 1) return
   const looks = [-1, 1].some(dir => [.2, .5, .8].some(s => {
    const c = dir < 0 ? w[1] - .25 : w[2] + .25, l = w[3] + (w[4] - w[3]) * s, [x, z] = w[0] ? [c, l] : [l, c]
    if (!outline.some(p => holds(p, x, z)) || ducts.some(p => holds(p, x, z)) || !F.slab.some(p => holds(p, x, z))) return true
    return own.some(r => holds(r.clear, x, z) && /passage|lobby|pathway|balcony|gallery|verandah/i.test(r.name))
   }))
   if (!looks && !rules.innerWindows.some(e => e.floor === name && holds(q, ...e.at, .1))) say(name, where, 'a wide window that looks at neither the outside, a passage nor a shaft. Check it on the drawing.')
  })

  // Nothing across a staircase or lift, and a clear landing before each lift door.
  stairsOf(b).forEach((s, i) => {for (const [part, q] of Object.entries(flights[i])) for (const [kind, p] of [...walls.map(p => ['a wall', p]), ...ducts.map(p => ['a shaft', p])]) if (hit(p, [q[0] + .12, q[1] + .12, q[2] - .12, q[3] - .12])) {say(name, `staircase at ${at(s.head)}`, `${kind} crosses ${part === 'landing' ? 'the landing' : 'flight ' + part} (${at(p)}).`); break}})
  liftsOf(b).forEach(l => {
   const shaft = l.slice(1, 5), front = liftFront(l), where = `lift at ${at(shaft)}`
   for (const p of [...walls, ...ducts, ...wins]) if (hit(p, [front[0] + .03, front[1] + .03, front[2] - .03, front[3] - .03])) {say(name, where, `the landing in front of its door is blocked (${at(p)}). Keep 1.2 m clear.`); break}
   if (!G.cells(front).every(c => slab[c])) say(name, where, 'there is no floor in front of its door.')
   for (const p of [...walls, ...ducts]) if (hit(p, [shaft[0] + .25, shaft[1] + .25, shaft[2] - .25, shaft[3] - .25])) {say(name, where, `something stands in the lift shaft (${at(p)}).`); break}
  })

  // Head space: the floor above, and the roof over the top storey, are open over both flights.
  if (f > 0) for (const s of stairsOf(b)) for (const [part, q] of Object.entries(stairRects(s))) if (part !== 'landing' && F.slab.some(p => hit(p, q, .05))) say(name, `staircase at ${at(s.head)}`, `the floor slab covers flight ${part}. Leave the stairwell open for head space.`)
 }

 // Stairs as drawn.
 if (plan.stairs.length !== rules.stairs.length) say('all', 'staircases', `${plan.stairs.length} in plan.json, ${rules.stairs.length} drawn.`)
 rules.stairs.forEach(want => {
  const s = plan.stairs.find(s => s.b === want.b && s.ax === want.ax && Math.hypot(...centre(s.head).map((v, i) => v - centre(want.head)[i])) < 1.5), name = want.b + '0', where = `staircase at ${at(want.head)}`
  if (!s) return say(name, where, 'it is gone or moved. Put it back.')
  for (const [key, label] of [['a', 'first flight'], ['d', 'second flight'], ['head', 'stairwell']]) if (s[key].some((v, i) => Math.abs(v - want[key][i]) > .03)) say(name, where, `${label} is ${s[key].map(m).join(', ')}, drawn ${want[key].map(m).join(', ')}.`)
  if (s.s !== want.s || Math.abs(s.end - want.end) > .03) say(name, where, `the landing ends at ${m(s.end)} going ${s.s > 0 ? 'up' : 'down'} the axis, drawn ${m(want.end)}.`)
  for (const k of ['a', 'd']) if (s[k][1] - s[k][0] < want.width - .03) say(name, where, `a flight is ${m(s[k][1] - s[k][0])} m wide, drawn ${m(want.width)} m.`)
  const depth = Math.abs(s.end - (s.a[2] + s.s * 11 * rules.tread)); if (Math.abs(depth - want.landing) > .03) say(name, where, `the landing is ${m(depth)} m deep, drawn ${m(want.landing)} m.`)
 })
 // Roof open over the stairs that reach it.
 for (const b of ['w', 'e']) for (const s of stairsOf(b)) for (const part of ['a', 'd']) if (plan[b].roof.some(p => hit(p, stairRects(s)[part], .05))) say(b + (STOREYS[b] - 1), `staircase at ${at(s.head)}`, `the roof covers flight ${part}. Leave it open for head space.`)

 // Lifts where they are drawn (one shaft for all storeys, so they line up).
 if (plan.lifts.length !== rules.lifts.length) say('all', 'lifts', `${plan.lifts.length} in plan.json, ${rules.lifts.length} drawn.`)
 rules.lifts.forEach((want, i) => {const l = plan.lifts[i]; if (!l || l[0] !== want[0] || l[5] !== want[5] || [1, 2, 3, 4].some(k => Math.abs(l[k] - want[k]) > .03)) say(want[0] + '0', `lift ${at(want.slice(1, 5))}`, `plan.json has ${l ? at(l.slice(1, 5)) + ', door side ' + l[5] : 'nothing'}. Put the lift back.`)})

 // Pipe shafts run through: each one has its partner on the storey above and below. The upper sheets sit up to 7 cm off.
 const same = (p, q) => Math.abs(p[0] - q[0]) <= .06 && Math.abs(p[2] - q[2]) <= .06 && Math.abs(p[1] - q[1]) <= .1 && Math.abs(p[3] - q[3]) <= .1
 for (const b of ['w', 'e']) for (let f = 0; f + 1 < STOREYS[b]; f++) for (const [from, to] of [[f, f + 1], [f + 1, f]]) for (const q of plan.floors[b + from]?.duct ?? []) {
  if (!(plan.floors[b + to]?.duct ?? []).some(p => same(p, q)) && !rules.loneShafts.some(e => e.floor === b + from && holds(q, ...e.at))) say(b + from, `shaft at ${at(q)}`, `it has no partner on the floor ${to > from ? 'above' : 'below'}. Shafts line up from storey to storey.`)
 }

 // The approved copy.
 if (approved) {
  const now = lockOf(plan, rooms)
  for (const key of new Set([...Object.keys(now), ...Object.keys(approved.lock)])) {
   const a = approved.lock[key], c = now[key]
   if (a?.sha256 !== c?.sha256) {const [floor, kind] = key.split('.'); say(floor, `The approved plan changed: ${kind} (${a?.n ?? 0} approved, ${c?.n ?? 0} now)`, 'Only change it when the architect or the client asks for it, then run node tests/architecture/plan.mjs --approve "reason"')}
  }
 }
 return out
}

// A fingerprint of every part of the plan, by floor and kind. The order of the entries does not matter.
export function lockOf(plan, rooms) {
 const lock = {}, add = (key, list) => {const text = list.map(v => JSON.stringify(v)).sort().join('\n'); lock[key] = {n: list.length, sha256: crypto.createHash('sha256').update(text).digest('hex')}}
 for (const [name, F] of Object.entries(plan.floors)) {
  for (const [kind, key] of [['walls', 'walls'], ['doors', 'doors'], ['windows', 'win'], ['shafts', 'duct'], ['edges', 'edges'], ['slab', 'slab'], ['leaves', 'leaves'], ['lamps', 'lamps'], ['outline', 'plan']]) add(`${name}.${kind}`, F[key])
  add(`${name}.rooms`, rooms.filter(r => r.floor === name))
  for (const key of Object.keys(F)) if (!['walls', 'doors', 'win', 'duct', 'edges', 'slab', 'leaves', 'lamps', 'plan'].includes(key)) add(`${name}.${key}`, [F[key]])
 }
 for (const b of ['w', 'e']) {add(`${b}.plan`, plan[b].plan); add(`${b}.roof`, plan[b].roof)}
 add('all.stairs', plan.stairs); add('all.lifts', plan.lifts)
 return lock
}

// ---- Command line.
const read = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8'), json = f => JSON.parse(read(f))
export function load() {
 const plan = json('../../src/carved/plan.json')
 plan.levels = read('../../src/carved/building.js').match(/const LEVELS=\[([^\]]*)\]/)?.[1].split(',').map(Number) ?? []
 const raised = read('../../src/carved/building.js').match(/const RAISED=(\{.*?\}),EXTRA/)?.[1]
 plan.raised = raised ? JSON.parse(raised.replace(/(\w+):/g, '"$1":')) : {}
 return {plan, rooms: json('rooms.json'), rules: json('rules.json'), approved: fs.existsSync(new URL('approved.json', import.meta.url)) ? json('approved.json') : null}
}

// Deliberate mistakes, made in memory. Each one must be caught with the lock off.
function selfTest({plan, rooms, rules}) {
 const clean = new Set(check(plan, rooms, rules, null))
 const room = (floor, test) => rooms.rooms.find(r => r.floor === floor && test(r))
 const plain = room('w0', r => r.printed?.[1] && r.windows && r.doors && !r.note && !r.gap)
 const beside = (P, floor, kind, r) => P.floors[floor][kind].findIndex(w => {const q = rectOf(w), a = w[0] ? 0 : 1, c = r.clear; return Math.min(c[3 - a], q[3 - a]) - Math.max(c[1 - a], q[1 - a]) > .3 && (Math.abs(q[a + 2] - c[a]) < .02 || Math.abs(q[a] - c[a + 2]) < .02)})
 const wall = P => P.floors.w0.walls[beside(P, 'w0', 'walls', plain)]
 const lone = (P, floor) => P.floors[floor].walls.findIndex(w => !w[5] && w[4] - w[3] > 3)
 const bigDoor = P => P.floors.w0.doors[beside(P, 'w0', 'doors', plain)]
 const shift = (F, dx) => {for (const k of ['walls', 'doors', 'win']) for (const w of F[k]) {if (w[0]) {w[1] += dx; w[2] += dx} else {w[3] += dx; w[4] += dx}} for (const k of ['slab', 'duct', 'leaves']) for (const q of F[k]) {q[0] += dx; q[2] += dx}}
 const breaks = [
  ['move a wall 6 cm', P => {const w = wall(P), r = plain.clear, a = w[0] ? 0 : 1, d = Math.abs((w[1] + w[2]) / 2 - r[a]) < Math.abs((w[1] + w[2]) / 2 - r[a + 2]) ? -.06 : .06; w[1] += d; w[2] += d}],
  ['delete a wall', P => P.floors.w0.walls.splice(beside(P, 'w0', 'walls', plain), 1)],
  ['delete a long wall upstairs', P => P.floors.e1.walls.splice(lone(P, 'e1'), 1)],
  ['stop a wall 20 cm short', P => {const w = wall(P); w[4] = plain.clear[w[0] ? 3 : 2] - .2}],
  ['brick up a door', P => {const d = bigDoor(P); P.floors.w0.walls.push([...d.slice(0, 5)])}],
  ['remove a door', P => P.floors.w0.doors.splice(beside(P, 'w0', 'doors', plain), 1)],
  ['remove a window', P => P.floors.w0.win.splice(beside(P, 'w0', 'win', plain), 1)],
  ['narrow a door to 50 cm', (P, R) => {const r = R.rooms.find(r => r.floor === 'e0' && r.doors === 1 && /^bath/i.test(r.name)); const d = P.floors.e0.doors[beside(P, 'e0', 'doors', r)]; d[4] = d[3] + .5}],
  ['swap the stair flights', P => {const s = P.stairs[0];[s.a, s.d] = [s.d, s.a]}],
  ['narrow a stair flight', P => {P.stairs[2].a[1] -= .2}],
  ['shorten a stair landing', P => {P.stairs[1].end += .4}],
  ['remove a staircase', P => P.stairs.splice(4, 1)],
  ['move a lift', P => {P.lifts[2][1] += .3; P.lifts[2][3] += .3}],
  ['turn a lift door', P => {P.lifts[0][5] = 1}],
  ['wall across a lift landing', P => {const [x0, z0, x1, z1] = liftFront(P.lifts[3]); P.floors.e1.walls.push([0, (z0 + z1) / 2, (z0 + z1) / 2 + .15, x0, x1])}],
  ['add a wall through a room', P => {const [x0, z0, x1, z1] = plain.clear; P.floors.w0.walls.push([0, (z0 + z1) / 2, (z0 + z1) / 2 + .1, x0, x1])}],
  ['delete a room from the list', (P, R) => R.rooms.splice(R.rooms.indexOf(R.rooms.find(r => r.id === plain.id)), 1)],
  ['shift a whole floor 10 cm', P => shift(P.floors.e1, .1)],
  ['change the storey height', (P, R, U) => {U.levels = [.45, 3.95, 7.45, 10.95]}],
  ['change the height of the 15 ft block', P => {P.raised = {...P.raised, storey: 3.6}}],
  ['change a level in building.js', P => {P.levels = [.45, 4.05, 7.65, 10.65]}],
  ['change the riser', (P, R, U) => {U.riser = .175}],
  ['add a storey round the ship', P => {P.floors.w2 = structuredClone(P.floors.w1)}],
  ['floor slab over a stairwell', P => {P.floors.e1.slab.push([...P.stairs[2].head])}],
  ['roof over a stairwell', P => {P.e.roof.push([...P.stairs[3].head])}],
  ['build inside the reservation', P => P.floors.w0.walls.push([0, 0, .15, 10, 14])],
  ['stretch the building outline', P => {P.e.plan[0][2] += 9}],
  ['move a shaft on one floor', P => {const q = P.floors.e1.duct[1]; q[0] += .4; q[2] += .4}],
  ['door into a pipe shaft', P => {const [x0, z0, x1] = P.floors.e0.duct[0]; P.floors.e0.doors.push([0, z0 - .15, z0, x0 + .2, x1 - .2])}],
  ['door leaf left in the open', P => {const [x, z] = centre(plain.clear); P.floors.w0.leaves.push([x, z, x + .8, z + .03])}],
  ['the same window twice', P => P.floors.w0.win.push([...P.floors.w0.win[beside(P, 'w0', 'win', plain)]])],
  ['window outside any wall', P => {const [x, z] = centre(plain.clear); P.floors.w0.win.push([0, z, z + .15, x - .5, x + .5])}],
  ['slit where two walls meet', P => {for (const w of P.floors.e2.walls) for (const v of P.floors.e2.walls) if (w[0] !== v[0] && !w[5] && w[4] - w[3] > 1 && Math.abs(w[4] - v[1]) < .005 && v[3] < w[1] && v[4] > w[2]) {w[4] -= .1; return}}],
  ['add a door that is not drawn', P => {const w = wall(P), mid = (w[3] + w[4]) / 2; w[4] = mid - .5; P.floors.w0.walls.push([w[0], w[1], w[2], mid + .5, plain.clear[w[0] ? 3 : 2]]); P.floors.w0.doors.push([w[0], w[1], w[2], mid - .5, mid + .5])}],
  ['lose the stand-in door', P => {P.floors.e0.doors = P.floors.e0.doors.filter(d => !rules.provisional.some(e => e.door.join() === d.join()))}],
  ['restore a traced OPD depth behind a note', (P, R) => {const r = R.rooms.find(r => r.id === 'e0-opd-west-1-1'); r.clear[3] = r.clear[1] + 3.5; r.note = 'traced'}],
  ['change a written width by one centimetre', (P, R) => {R.rooms.find(r => r.id === 'e0-opd-east-1-1').clear[0] += .01}],
  ['change a printed size', (P, R) => {R.rooms.find(r => r.id === plain.id).printed[0] += .5}],
 ]
 let missed = 0
 for (const [what, make] of breaks) {
  const P = structuredClone(plan), R = structuredClone(rooms), U = structuredClone(rules)
  make(P, R, U)
  const found = check(P, R, U, null).filter(p => !clean.has(p))
  if (found.length) console.log(`caught  ${what} (${found.length})\n        by: ${found[0]}`)
  else {console.log(`MISSED  ${what}`); missed++}
 }
 console.log(`\n${breaks.length - missed} of ${breaks.length} deliberate mistakes caught, with the lock off.`)
 return missed
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
 const all = load(), args = process.argv.slice(2), k = args.indexOf('--approve')
 if (args.includes('--self-test')) process.exit(selfTest(all) ? 1 : 0)
 if (k >= 0) {
  const reason = args[k + 1]
  if (!reason || reason.startsWith('--')) {console.log('Say why: node tests/architecture/plan.mjs --approve "reason"'); process.exit(1)}
  const noted = Object.fromEntries(all.rooms.rooms.filter(r => r.note).map(r => [r.id, [r.clear[2] - r.clear[0], r.clear[3] - r.clear[1]].map(v => +v.toFixed(3))]))
  const history = [...(all.approved?.history ?? []), {date: new Date().toISOString().slice(0, 10), reason}]
  all.approved = {lock: lockOf(all.plan, all.rooms.rooms), noted, history}
  fs.writeFileSync(new URL('approved.json', import.meta.url), JSON.stringify(all.approved, null, 1) + '\n')
  console.log('Approved copy written to approved.json')
 }
 const {plan, rooms, rules, approved} = all
 const questions = [], problems = check(plan, rooms, rules, approved, questions)
 if (!approved) problems.push('approved.json is missing. Run node tests/architecture/plan.mjs --approve "reason" once the plan is right.')
 if (questions.length) console.log(`Open questions for the architect (not failures):\n${questions.map(q => '  ? ' + q).join('\n')}\n`)
 for (const p of problems) console.log(p)
 const n = Object.values(plan.floors).reduce((s, F) => s + F.walls.length + F.doors.length + F.win.length, 0)
 console.log(problems.length ? `\nPlan test failed: ${problems.length} problems. The plan must follow the drawing. Fix the plan, not the test.` : `Plan passed: ${rooms.rooms.length} rooms, ${n} walls, doors and windows`)
 process.exit(problems.length ? 1 : 0)
}
