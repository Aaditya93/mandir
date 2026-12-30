// Lets the website build the scene in short slices. makeScene is one long run of statements. This puts a pause between them, so that the page can
// download pictures and move its loading bar while the scene is built. The order of the statements stays the same, so the model does too.
// A statement that names a model file (or a figure made of such files) waits for it first. `needs` lists these files in the order of use.
import ts from 'typescript'

export function sliced(code, names) {
  const file = ts.createSourceFile('walkthrough.js', code, ts.ScriptTarget.ESNext, true, ts.ScriptKind.JS)
  let scene
  const find = (n) => { if (ts.isFunctionDeclaration(n) && n.name?.text === 'makeScene') scene = n; else if (!scene) ts.forEachChild(n, find) }
  find(file)
  if (!scene) throw new Error('slices.mjs: makeScene is not in the built engine')
  const puts = [], loop = (s) => ts.isForStatement(s) || ts.isForOfStatement(s) || ts.isForInStatement(s)
  const needs = []
  // "guru" stands for guru-depth.bin and guru-sides.json, and "guru-back" for those of that layer.
  const wants = (text) => {
    const words = new Set([...text.matchAll(/["'`]([\w.-]+)["'`]/g)].map((m) => m[1]))
    return names.filter((n) => !needs.includes(n) && (words.has(n) || words.has(n.replace(/-(depth|sides)\.\w+$/, ''))))
  }
  const walk = (list, depth) => {
    for (const s of list) {
      if (ts.isFunctionDeclaration(s) || ts.isReturnStatement(s)) continue
      if (ts.isBlock(s) && depth < 3) { walk(s.statements, depth + 1); continue }
      const at = s.getStart(), text = code.slice(at, s.end)
      const now = wants(text)
      if (now.length) { needs.push(...now); puts.push([at, `await options.ready(${JSON.stringify(now)});`]) }
      puts.push([at, 'PAUSE'])
      // A pass through a long loop may also stop between two rounds.
      if (loop(s) && ts.isBlock(s.statement)) puts.push([s.statement.getStart() + 1, 'PAUSE'])
    }
  }
  walk(scene.body.statements, 0)
  const total = puts.length
  let out = '', from = 0
  puts.map(([at, put], i) => [at, put === 'PAUSE' ? `if(performance.now()>sliceEnd)await pause(${(i / total).toFixed(3)});` : put])
    .sort((a, b) => a[0] - b[0])
    .forEach(([at, put]) => { out += code.slice(from, at) + put; from = at })
  const forgotten = names.filter((n) => !needs.includes(n))
  if (forgotten.length) throw new Error('slices.mjs: no statement of the scene names ' + forgotten.join(', '))
  return out + code.slice(from) + `\nexport const needs = ${JSON.stringify(needs)}\n`
}
