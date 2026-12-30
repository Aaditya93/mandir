import { assets } from '@/engine/assets'
import { handle } from './walkthrough-handle'

export type BootState =
  | { phase: 'loading'; progress: number; label: string }
  | { phase: 'error'; message: string; offerLow?: boolean }

const NO_WEBGL = 'This browser cannot show 3D graphics. Update Safari or Chrome, or turn on hardware acceleration, then try again.'
const NO_FRAME = 'The browser could not draw the first view. Try again with fewer graphics effects.'
const BROKEN = 'This version of the walkthrough has an error and cannot start. Your browser is fine. Try again after the next update.'
const NO_DOWNLOAD = 'The walkthrough did not finish downloading. Check your connection and try again.'
// Share of the bar given to each kind of work. The three run at the same time.
const DATA = 0.35
const BUILD = 0.4
const PICTURES = 0.2
const TEXTURES = DATA + BUILD + PICTURES
const STALL_MS = 60_000

let state: BootState = { phase: 'loading', progress: 0, label: 'Loading the model' }
let started = false
const listeners = new Set<() => void>()

export const getState = () => state
export const serverState = state

export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function set(next: BootState) {
  state = next
  listeners.forEach((listener) => listener())
}

let stallTimer: number | undefined

const done = { data: 0, build: 0, pictures: 0 }

function advance(part: keyof typeof done, share: number) {
  done[part] = Math.max(done[part], share)
  const label = done.data < 1 ? 'Loading the model' : done.build < 1 ? 'Building the temple' : done.pictures < 1 ? 'Loading stone, wood and water' : 'Drawing the first view'
  progress(done.data * DATA + done.build * BUILD + done.pictures * PICTURES, label)
}

// Progress only ever moves forward. A long silence is reported instead of leaving a frozen bar.
function progress(value: number, label: string) {
  if (state.phase === 'error' || state.progress === 1) return
  window.clearTimeout(stallTimer)
  stallTimer = window.setTimeout(() => {
    if (!document.body.classList.contains('loading')) return
    if (value >= TEXTURES - 1e-6) renderFailed()
    else set({ phase: 'error', message: NO_DOWNLOAD })
  }, STALL_MS)
  set({ phase: 'loading', progress: Math.max(state.progress, Math.min(1, value)), label })
}

function fail(message: string, error?: unknown) {
  window.clearTimeout(stallTimer)
  if (error) console.error(error)
  set({ phase: 'error', message })
}

function renderFailed(error?: unknown) {
  window.clearTimeout(stallTimer)
  if (error) console.error(error)
  // A mistake in the code is not a graphics problem, so lighter graphics would not help.
  if (error instanceof ReferenceError || error instanceof TypeError) return set({ phase: 'error', message: BROKEN })
  const offerLow = !isLowPower()
  set({ phase: 'error', message: offerLow ? NO_FRAME : NO_WEBGL, offerLow })
}

function isLowPower() {
  const quality = new URLSearchParams(location.search).get('quality')
  if (quality === 'low') return true
  if (quality === 'high') return false
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  return (
    matchMedia('(pointer: coarse)').matches ||
    Math.min(screen.width, screen.height) < 600 ||
    (memory !== undefined && memory <= 4)
  )
}

type Files = Record<string, string | ArrayBuffer>

// Downloads the model files, a few at a time and in the order in which the engine needs them. They land in `files`.
// The function it returns waits for the files named, or for all of them.
function download(urls: Record<string, string>, files: Files, order: Promise<readonly string[]>) {
  // Packed copies carry Content-Encoding: br, so the browser unpacks them. It does so only on secure pages and localhost.
  const packed = window.isSecureContext
  let complete = 0
  const fetchOne = async (name: string) => {
    const response = await fetch(packed ? urls[name] + '.pack' : urls[name])
    if (!response.ok || !response.body) throw new Error(`${name}: ${response.status}`)
    const value = name.endsWith('.json') ? await response.text() : await response.arrayBuffer()
    Object.defineProperty(files, name, { value, enumerable: true })
    advance('data', ++complete / assets.binary.length)
  }
  // A weak connection can drop one file of many. It gets three more tries, after 1, 2 and 4 seconds.
  const fetchAgain = async (name: string) => {
    for (let wait = 1000; ; wait *= 2) {
      try {
        return await fetchOne(name)
      } catch (error) {
        if (wait > 4000) throw error
        await new Promise((next) => setTimeout(next, wait))
      }
    }
  }
  const waits = new Map<string, Promise<void>>()
  const settle = new Map<string, () => void>()
  for (const name of assets.binary) {
    // Reading a file before it has arrived is a mistake in the build (scripts/slices.mjs), so it says so.
    Object.defineProperty(files, name, { configurable: true, enumerable: true, get() { throw new TypeError(`${name} was used before it arrived`) } })
    waits.set(name, new Promise<void>((done, fail) => settle.set(name, () => fetchAgain(name).then(done, fail))))
  }
  // The engine asks for these two at once, so they come along with its code.
  for (const name of FIRST) settle.get(name)?.()
  const all = Promise.all(waits.values())
  // The error is reported where the file is awaited.
  all.catch(() => {})
  // Resolves when every file has arrived. Pictures would only slow them down before that.
  const asked = order.then(async (needs) => {
    const queue = [...new Set([...needs, ...assets.binary])].filter((name) => waits.has(name) && !FIRST.includes(name))
    const lane = async () => {
      for (let name = queue.shift(); name; name = queue.shift()) {
        settle.get(name)?.()
        await waits.get(name)?.catch(() => {})
      }
    }
    // The build cannot begin without the first two, so nothing shares the line with them.
    await Promise.all(FIRST.map((name) => waits.get(name))).catch(() => {})
    await Promise.all([1, 2].map(lane))
  })
  return { asked, ready: (names: string[]) => Promise.all(names.map((name) => waits.get(name))) }
}

const AHEAD = ['lightmap.jpg', 'plant.jpg', 'grass_ground.jpg', 'grass_ground_n.jpg', 'white_marble.jpg', 'white_marble_n.jpg', 'dressed_stone.jpg', 'dressed_stone_n.jpg', 'teak_veneer.jpg', 'pilgrimage.jpg', 'pilgrimage_n.jpg', 'jala.jpg', 'asphalt.jpg', 'asphalt_n.jpg', 'vela.jpg', 'gaja.jpg', 'jangha.jpg', 'nara.jpg', 'padma.jpg', 'facade_ashlar.jpg', 'facade_ashlar_n.jpg', 'facade_frieze.jpg', 'facade_tree_n.jpg', 'facade_vine_n.jpg', 'facade_jali_n.jpg', 'facade_path.jpg']
const FIRST = ['sky.hdr', 'plant.bin']

// Two frames: one to apply the change, one to be sure it has been painted.
const painted = () => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())))

async function run(host: HTMLElement) {
  if (!document.createElement('canvas').getContext('webgl2')) return fail(NO_WEBGL)
  const low = isLowPower()
  const urls = low ? assets.low : assets.full
  progress(0, 'Loading the model')

  // The first view has the light at half size. The engine fetches the full one (`light`) after it.
  const files: Files = { ...urls, 'lightmap.jpg': assets.low['lightmap.jpg'] }
  let engine: typeof import('@/engine/walkthrough')
  let lost: unknown
  const early: HTMLImageElement[] = []
  const code = import('@/engine/walkthrough')
  const model = download(urls, files, code.then((loaded) => loaded.needs))
  const ready = (names: string[]) =>
    model.ready(names).catch((error) => {
      lost = error
      throw error
    })
  // The pictures of the first view follow the model files. The engine finds them here when it asks. It asks for the others itself, as it gets to them.
  void model.asked.then(
    () => {
      for (const name of AHEAD) {
        const image = new Image()
        // Asked for in the same way as the engine does, or the browser would fetch it twice.
        if (name !== 'lightmap.jpg') image.crossOrigin = 'anonymous'
        image.src = files[name] as string
        early.push(image)
      }
    },
    () => {},
  )
  try {
    engine = await code
  } catch (error) {
    return fail(NO_DOWNLOAD, error)
  }
  await painted()
  try {
    handle.current = await engine.start({
      host,
      files,
      low,
      light: low ? undefined : assets.full['lightmap.jpg'],
      ready,
      onBuild: (part) => advance('build', part),
      onProgress: (count, all) => {
        if (count === all) advance('build', 1)
        advance('pictures', count / all)
      },
      onFirstFrame: () => {
        // A slow draw can still succeed after the stall warning has appeared.
        window.clearTimeout(stallTimer)
        early.length = 0
        set({ phase: 'loading', progress: 1, label: 'Ready' })
      },
      onRenderError: renderFailed,
    })
  } catch (error) {
    if (lost) fail(NO_DOWNLOAD, lost)
    else renderFailed(error)
  }
}

/** Starts the engine once per page load. React strict mode calls effects twice. */
export function boot(host: HTMLElement) {
  if (started) return
  // In development a new model arrives by hot reload while the old one is still running. Load the page again instead of starting two.
  if (host.querySelector('canvas')) return location.reload()
  started = true
  void run(host).catch((error) => fail(NO_DOWNLOAD, error))
}
