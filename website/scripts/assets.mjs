// Turns model-src/ into the files the site serves: public/model/<name>.<hash>.<ext> and src/engine/assets.ts.
// Two tiers: `full` looks the same as the originals, `low` is for phones.
// Run `pnpm assets` here. It first runs `build:web` in ../walkthrough, which writes src/engine/walkthrough.js and model-src/; this script then reads them.
import fs from 'node:fs'
import path from 'node:path'
import {brotliCompressSync, constants} from 'node:zlib'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import sharp from 'sharp'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {FloatType} from 'three'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = path.join(root, 'model-src'), out = path.join(root, 'public/model')
const read = (n) => fs.readFileSync(path.join(src, n))
const engine = fs.readFileSync(path.join(root, 'src/engine/walkthrough.js'), 'utf8')

// The murtis made from pictures: each layer is a picture, an outline, a depth map and its sides.
const LAYERS = ['guru-back', 'guru-front', 'guru-white-back', 'guru-white-front', 'bhairav-figure', 'nakoda-figure', 'padmavati-figure', 'archer-figure', 'saraswati-figure', 'angi-figure', 'parshva-figure']
const BINARY = ['pilgrimage.bin', 'sky.hdr', 'plant.bin', 'murti-depth.bin', 'murti-sides.json', ...LAYERS.flatMap((n) => [n + '-depth.bin', n + '-sides.json']), 'figurehead.json', 'elephant.json', 'bhandar.bin', 'side-parshva.bin', 'side-shyam.bin', 'vidyadevi-a.bin', 'vidyadevi-b.bin']
// Used by the page, not the engine.
const PAGE = ['plan.png']
// Numbers, not pictures: carving vectors + cavity, normal maps, packed occlusion, roughness and metalness, alpha masks, the log-encoded light atlas.
const RELIEF = ['jangha', 'nara', 'padma', 'ashva', 'gaja', 'jala', 'vela'].map((n) => n + '.jpg')
const isData = (n) => RELIEF.includes(n) || /_(n|orm)\.jpg$/.test(n) || n === 'alpha.jpg' || n === 'murti-outline.png' || LAYERS.some((l) => n === l + '-outline.png') || n === 'lightmap.jpg'

// A file ships when the engine names it (directly, as photo("x"), or as the normal map of a finish with relief).
function used(n) {
  if (PAGE.includes(n)) return true
  if (n === 'shell.html') return false
  if (LAYERS.some((l) => n.startsWith(l + '.') || n.startsWith(l + '-')) && LAYERS.some((l) => n.startsWith(l) && engine.includes(`"${l}"`))) return true
  const stem = n.replace(/\.[^.]+$/, ''), has = (s) => engine.includes(`"${s}"`)
  if (has(n) || (n.endsWith('.jpg') && has(stem))) return true
  const m = stem.match(/^(.*)_n$/)
  // finish(name, u, v, color, roughness, relief): a sixth argument loads name_n.
  return !!m && new RegExp(`finish\\("${m[1]}"(?:,[^,()]*(?:\\([^()]*\\))?[^,()]*){4},[^,)]+\\)`).test(engine)
}

// 2x2 box average: tile-safe, identical to the first mip level, and charts in the light atlas do not bleed.
async function halve(input) {
  const {data, info} = await sharp(input).raw().toBuffer({resolveWithObject: true})
  const {width: W, height: H, channels: C} = info, w = W >> 1, h = H >> 1, px = Buffer.alloc(w * h * C)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < C; c++) {
    const a = (2 * y * W + 2 * x) * C + c, b = a + W * C
    px[(y * w + x) * C + c] = (data[a] + data[a + C] + data[b] + data[b + C] + 2) >> 2
  }
  return sharp(px, {raw: {width: w, height: h, channels: C}})
}
const jpeg = (img, quality, channels) => {
  if (channels === 1) img = img.toColourspace('b-w')
  return img.jpeg({quality, chromaSubsampling: '4:4:4', mozjpeg: true}).toBuffer()
}
const webp = (img, quality) => img.webp({quality, effort: 6, smartSubsample: true}).toBuffer()

async function psnr(a, b) {
  const [x, y] = await Promise.all([a, b].map((i) => sharp(i).removeAlpha().raw().toBuffer()))
  let e = 0
  for (let i = 0; i < x.length; i++) e += (x[i] - y[i]) ** 2
  return e ? 10 * Math.log10(255 * 255 * x.length / e) : 99
}

// ---- Radiance HDR ----
function parseHdr(buf) {
  const loader = new HDRLoader()
  loader.type = FloatType
  return loader.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))
}
function rleChannel(line, out) {
  let i = 0
  const n = line.length
  while (i < n) {
    // Find the next run of at least 4 equal bytes; everything before it is written literally.
    let run = i, len = 0
    while (run < n) {
      len = 1
      while (run + len < n && len < 127 && line[run + len] === line[run]) len++
      if (len >= 4) break
      run += len
      len = 0
    }
    while (i < run) {
      const k = Math.min(128, run - i)
      out.push(k)
      for (let j = 0; j < k; j++) out.push(line[i + j])
      i += k
    }
    if (len >= 4) {
      out.push(128 + len, line[run])
      i += len
    }
  }
}
// Averages 2x2 pixels in linear light. Uses three's convention (value = byte * 2^(e-128) / 255) both ways.
function halveHdr(buf) {
  const {data, width: W, height: H} = parseHdr(buf), w = W >> 1, h = H >> 1
  const bytes = [...Buffer.from(`#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${h} +X ${w}\n`)]
  const lines = [0, 1, 2, 3].map(() => new Uint8Array(w))
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const at = (2 * y * W + 2 * x) * 4
      const rgb = [0, 1, 2].map((c) => (data[at + c] + data[at + 4 + c] + data[at + W * 4 + c] + data[at + W * 4 + 4 + c]) / 4)
      const max = Math.max(...rgb)
      if (max < 1e-32) { for (const l of lines) l[x] = 0; continue }
      let e = Math.ceil(Math.log2(max))
      if (max * 255 / 2 ** e > 255.49) e++
      for (let c = 0; c < 3; c++) lines[c][x] = Math.min(255, Math.round(rgb[c] * 255 / 2 ** e))
      lines[3][x] = e + 128
    }
    bytes.push(2, 2, w >> 8, w & 255)
    for (const l of lines) rleChannel(l, bytes)
  }
  return Buffer.from(bytes)
}

// ---- one file, both tiers ----
async function tiers(name) {
  const original = read(name), ext = path.extname(name).slice(1)
  const keep = {data: original, ext}
  if (name === 'sky.hdr') return {full: keep, low: {data: halveHdr(original), ext: 'hdr'}}
  if (name === 'plan.png') {
    const small = {data: await sharp(original).webp({lossless: true, effort: 6}).toBuffer(), ext: 'webp'}
    const best = small.data.length < original.length * 0.9 ? small : keep
    return {full: best, low: best}
  }
  if (BINARY.includes(name) || name === 'murti-outline.png' || LAYERS.some((l) => name === l + '-outline.png')) return {full: keep, low: keep} // the mask is tiny and its edge shows
  const {channels} = await sharp(original).metadata()

  let full = keep, low
  if (name === 'lightmap.jpg') {
    low = {data: await jpeg(await halve(original), 90, 3), ext: 'jpg'}
  } else if (isData(name)) {
    // Normal maps come at about q99: re-encoding without subsampling at q95 is far smaller and still very close.
    const again = await jpeg(sharp(original), 95, channels)
    if (again.length < original.length * 0.7 && await psnr(original, again) >= 40) full = {data: again, ext: 'jpg'}
    low = {data: await jpeg(await halve(original), /_(n|orm)\.jpg$/.test(name) ? 95 : 92, channels), ext: 'jpg'}
  } else {
    for (const q of [92, 95]) {
      const data = await webp(sharp(original), q)
      if (data.length < original.length * 0.8 && await psnr(original, data) >= 36) { full = {data, ext: 'webp'}; break }
    }
    low = {data: await webp(await halve(original), 88), ext: 'webp'}
  }
  if (low.data.length >= full.data.length) low = full
  return {full, low}
}

// Cache the output metadata, keeping the actual bytes in public/model only.
// Validate both tiers and their packed copies so a checkout or missing file repairs itself.
const cache = path.join(root, 'node_modules/.cache/model'), kept = new Set()
const recipe = createHash('sha256').update(fs.readFileSync(fileURLToPath(import.meta.url))).digest()
const digest = data => createHash('sha256').update(data).digest('hex')
function matches(file, hash) {
  const target = path.join(out, file)
  return fs.existsSync(target) && digest(fs.readFileSync(target)) === hash
}

async function gpu(name, data) {
  if (name === 'sky.hdr') { const h = parseHdr(data); return h.width * h.height * 8 } // half float RGBA, no mipmaps
  if (!/\.(jpg|png)$/.test(name) || PAGE.includes(name)) return 0
  const {width, height} = await sharp(data).metadata()
  return width * height * 4 * (name === 'lightmap.jpg' ? 1 : 4 / 3)
}

const names = fs.readdirSync(src).filter((n) => !n.startsWith('.')).sort()
const ship = names.filter(used), unused = names.filter((n) => !ship.includes(n) && n !== 'shell.html')
// Every file the engine asks for by name has to be there.
for (const m of engine.matchAll(/files\["([^"]+)"\]|bytes\("([^"]+)"\)|photo\("([^"]+)"/g)) {
  const n = m[1] ?? m[2] ?? (m[3].includes('.') ? m[3] : m[3] + '.jpg')
  if (!names.includes(n)) throw new Error(`the engine loads ${n}, which is not in model-src/`)
}

fs.mkdirSync(out, {recursive: true})

const maps = {full: {}, low: {}}, bytes = {full: 0, low: 0}, memory = {full: 0, low: 0}, rows = []
for (const name of ship) {
  const original = read(name)
  const key = createHash('sha256').update(recipe).update(name).update('\0').update(original).digest('hex')
  const record = path.join(cache, key)
  kept.add(key)
  let row
  try { row = JSON.parse(fs.readFileSync(record, 'utf8')) } catch (error) {
    if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) throw error
  }
  if (!row || !Object.entries(row.hashes).every(([file, hash]) => matches(file, hash))) {
    const t = await tiers(name)
    row = {name, hashes: {}}
    const save = (file, data) => {
      const hash = digest(data)
      if (!matches(file, hash)) fs.writeFileSync(path.join(out, file), data)
      row.hashes[file] = hash
    }
    for (const tier of ['full', 'low']) {
      const {data, ext} = t[tier]
      const file = `${name.replace(/\.[^.]+$/, '')}.${digest(data).slice(0, 8)}.${ext}`
      row[tier + 'File'] = file
      if (tier === 'low' && row.fullFile === file) {
        for (const field of ['', 'Gpu', 'Note']) row['low' + field] = row['full' + field]
        continue
      }
      save(file, data)
      let sent = data.length
      if (BINARY.includes(name)) {
        const small = brotliCompressSync(data, {params: {[constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_LGWIN]: 24, [constants.BROTLI_PARAM_SIZE_HINT]: data.length}})
        save(file + '.pack', small)
        sent = small.length
      }
      row[tier] = sent
      row[tier + 'Gpu'] = await gpu(name, data)
      row[tier + 'Note'] = data.equals(original) ? 'original' : ext
    }
    fs.mkdirSync(cache, {recursive: true})
    fs.writeFileSync(record, JSON.stringify(row))
  }
  for (const tier of ['full', 'low']) {
    maps[tier][name] = '/model/' + row[tier + 'File']
    bytes[tier] += row[tier]
    memory[tier] += row[tier + 'Gpu']
  }
  rows.push(row)
}

const manifest = path.join(root, 'src/engine/assets.ts')
const source = `// Generated by scripts/assets.mjs. Do not edit by hand.
export const assets: { full: Record<string, string>; low: Record<string, string>; binary: readonly string[]; bytes: { full: number; low: number } } = ${JSON.stringify({...maps, binary: BINARY, bytes}, null, 2)}
`
if (!fs.existsSync(manifest) || fs.readFileSync(manifest, 'utf8') !== source) fs.writeFileSync(manifest, source)

// Remove only what an earlier run wrote: <stem of a source file>.<8 hex>.<ext>. This comes last, so an open page never loses its files.
const stems = new Set(names.map((n) => n.replace(/\.[^.]+$/, '')))
const current = new Set([...Object.values(maps.full), ...Object.values(maps.low)].map((f) => path.basename(f)))
for (const f of fs.readdirSync(out)) {
  const m = f.match(/^(.+)\.[0-9a-f]{8}\.(webp|jpg|png|hdr|bin|json)(\.pack)?$/)
  if (m && stems.has(m[1]) && !current.has(f.replace(/\.pack$/, ''))) fs.rmSync(path.join(out, f))
}
for (const f of fs.existsSync(cache) ? fs.readdirSync(cache) : []) if (!kept.has(f)) fs.rmSync(path.join(cache, f), {recursive: true})

const kb = (n) => (n / 1024).toFixed(0).padStart(7) + ' KB', mb = (n) => n ? (n / 1048576).toFixed(1).padStart(6) + ' MB' : '      –  '
console.log('name'.padEnd(24), 'full'.padStart(10), 'low'.padStart(10), 'GPU full'.padStart(10), 'GPU low'.padStart(10), '  full / low as')
for (const r of rows) console.log(r.name.padEnd(24), kb(r.full), kb(r.low), mb(r.fullGpu).padStart(10), mb(r.lowGpu).padStart(10), ' ', r.fullNote, '/', r.lowNote)
console.log('TOTAL'.padEnd(24), kb(bytes.full), kb(bytes.low), mb(memory.full).padStart(10), mb(memory.low).padStart(10))
console.log(`download: full ${(bytes.full / 1e6).toFixed(2)} MB, low ${(bytes.low / 1e6).toFixed(2)} MB (plan.png included, loaded only with the drawing dialog)`)
console.log('not shipped:', unused.join(', ') || 'nothing')
