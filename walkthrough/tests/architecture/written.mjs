// Written dimensions requested by the client. Values in inches, in plan x,z order.
// A null axis is checked separately by the original room/plan tests.
export function writtenTargets(id) {
 if (/^e0-opd-(west|east)-[1-4]-1$/.test(id)) return [158, 117]
 if (/^e[01]-w-c-(north|south|east)-[1-6](-1)?$|^e2-(north|south|east)-w-c-[1-6]-1$/.test(id)) return id.includes('east') ? [55, 48] : [48, 55]
 if (/^e0-w-c-(nw|ne|[we]-second)-1$|^e1-w-c-north-west-[1-4]$/.test(id)) return [114, id.startsWith('e0') ? 87 : 81]
 if (/^e2-w-c-(west|east)-[12]$/.test(id)) return [113, 82]
 if (/^e1-bath-treatment-[1-4]-1$/.test(id)) return [null, 84]
 if (/^w1-wc-4x4-(north-1|middle-2|south-1)$/.test(id)) return [48, 48]
 if (id === 'w0-gochari-room-10') return [138, 156]
 if (id === 'w1-stage-1' || id === 'w1-vividhalakshi-hall-1') return [357, null]
 if (id === 'w1-6-0-lobby-incl-open-south-end-1') return [72, null]
}

// Use the same independent targets for a plan check and for ray measurements of the scene.
export function checkWritten(rooms, floors) {
 const errors = [], cursor = {}, stats = {rooms: 0, axes: 0}
 for (const r of rooms) {
  const index = cursor[r.floor] ?? 0
  cursor[r.floor] = index + 1
  const targets = writtenTargets(r.id)
  if (!targets) continue
  stats.rooms++
  const measured = floors?.[r.floor].rooms[index]
  const rect = floors ? measured.rect : r.clear
  for (const [i, inches] of targets.entries()) {
   if (inches === null) continue
   stats.axes++
   const want = inches * .0254, got = rect[i + 2] - rect[i], axis = i ? 'depth' : 'width'
   if (Math.abs((r.printed?.[i] ?? 0) * 12 - inches) > .001) errors.push(r.id + ' written ' + axis + ' changed')
   if (measured?.open && (i ? /[ns]/ : /[we]/).test(measured.open)) errors.push(r.id + ' missing wall for ' + axis)
   if (!(Math.abs(got - want) <= .001)) errors.push(r.id + ' ' + axis + ' measured ' + got.toFixed(4) + ' m, expected ' + want.toFixed(4) + ' m')
  }
 }
 return {...stats, errors}
}

import {returnId} from '../../src/carved/room-spans.mjs'

export function checkSpans(rooms, plan, floors) {
 const errors = [], byId = new Map(), indices = {}
 for (const r of rooms) {
  const index = indices[r.floor] ?? 0
  indices[r.floor] = index + 1
  byId.set(r.id, floors ? floors[r.floor].rooms[index].rect : r.clear)
 }
 const lobby = byId.get('e0-north-lobby-1'), ground = plan.floors.e0
 const edges = floors ? floors.e0.slabs : ground.edges
 if (!lobby || !edges.some(q => Math.abs(q[3]-lobby[3]) < .001 && q[0] < 75 && q[2] > 75) ||
     Math.abs(lobby[3]-lobby[1]-1.8288) > .001 || !ground.walls.some(q => !q[0] && Math.abs(q[2]-lobby[1]) < .001 && q[3]<75 && q[4]>75))
  errors.push('Ground north lobby must measure six feet from the wall to the slab edge')
 let returns = 0, zones = 0
 for (const r of rooms) {
  const other = returnId(r.id), zone = plan.floors[r.floor].zones?.find(z => z.id === r.id)
  if (!other && !zone) continue
  const q = byId.get(r.id), p = byId.get(other)
  if (other && !p) {errors.push(r.id + ' missing return'); continue}
  const rect = zone ? zone.rect : [Math.min(q[0], p[0]), Math.min(q[1], p[1]), Math.max(q[2], p[2]), Math.max(q[3], p[3])]
  if (zone) {
   zones++
   if (floors && !floors[r.floor].zones?.some(z => z.id === r.id && z.rect.every((v,i) => Math.abs(v-rect[i]) < .001))) errors.push(r.id + ' missing floor marking')
   if (rect.some((v,i) => (i < 2 ? q[i] - v : v - q[i]) > .001)) errors.push(r.id + ' marking outside the floor')
  } else returns++
  for (const [i, ft] of r.printed.entries()) {
   if (ft === null) continue
   const delta = rect[i + 2] - rect[i] - ft * .3048
   if (!(Math.abs(delta) <= (zone ? .001 : .05))) errors.push(r.id + ' overall span differs from label by ' + delta.toFixed(4) + ' m')
  }
 }
 if (zones !== 9 || returns !== 16) errors.push('Expected nine marked zones and sixteen L-shaped rooms')
 return errors
}
