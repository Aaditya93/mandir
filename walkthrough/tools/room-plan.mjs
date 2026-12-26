// What the plan has in and around a rectangle: walls, doors, windows, door leaves, lamps and shafts, in the model's metres.
// Usage: node tools/room-plan.mjs w0|w1|e0|e1|e2 x0 z0 x1 z1
import fs from 'node:fs'
const [k,...n]=process.argv.slice(2),[x0,z0,x1,z1]=n.map(Number),F=JSON.parse(fs.readFileSync(new URL('../src/carved/plan.json',import.meta.url))).floors[k]
const hit=([a,b,c,d],m=.3)=>c>=x0-m&&a<=x1+m&&d>=z0-m&&b<=z1+m
const line=([ax,c0,c1,lo,hi])=>ax?[c0,lo,c1,hi]:[lo,c0,hi,c1],say=(t,l)=>{console.log(t);for(const q of l)console.log('  ',q)}
const show=l=>l.filter(w=>hit(line(w))).map(w=>w[0]?`x ${w[1]}..${w[2]} (runs along z), z ${w[3]}..${w[4]}${w[5]===1?' low railing':''}`:`z ${w[1]}..${w[2]} (runs along x), x ${w[3]}..${w[4]}${w[5]===1?' low railing':''}`)
say('walls',show(F.walls));say('door openings, 2.1 m high (keep clear, and 0.8 m in front)',show(F.doors));say('windows, sill 0.9 m, head 2.4 m (under 1 m wide: sill 1.65 m)',show(F.win))
say('open door leaves (keep clear) x0,z0,x1,z1',F.leaves.filter(q=>hit(q)).map(q=>q.join(', ')));say('hanging lamps x,z (bowl at 2.95 m; keep fans 1 m away)',F.lamps.filter(q=>hit([q[0],q[1],q[0],q[1]],0)).map(q=>q.slice(0,2).join(', ')));say('closed shafts',F.duct.filter(q=>hit(q)).map(q=>q.join(', ')))
