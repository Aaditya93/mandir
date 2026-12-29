import { assets } from '@/engine/assets'
import { handle } from './walkthrough-handle'

export type BootState =
  | { phase: 'loading'; progress: number; label: string }
  | { phase: 'error'; message: string; offerLow?: boolean }

const NO_WEBGL = 'This browser cannot show 3D graphics. Update Safari or Chrome, or turn on hardware acceleration, then try again.'
const NO_FRAME = 'The browser could not draw the first view. Try again with fewer graphics effects.'
const BROKEN = 'This version of the walkthrough has an error and cannot start. Your browser is fine. Try again after the next update.'
const NO_DOWNLOAD = 'The walkthrough did not finish downloading. Check your connection and try again.'
// Share of the bar given to each stage.
const DATA = 0.55
const ENGINE = 0.62
const TEXTURES = 0.95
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

// Progress only ever moves forward. A long silence is reported instead of leaving a frozen bar.
function progress(value: number, label: string) {
  if (state.phase === 'error' || state.progress === 1) return
  window.clearTimeout(stallTimer)
  stallTimer = window.setTimeout(() => {
    if (!document.body.classList.contains('loading')) return
    if (value >= TEXTURES) renderFailed()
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

async function download(urls: Record<string, string>) {
  const names = assets.binary
  let complete = 0
  const packed = 'DecompressionStream' in window
  const entries = await Promise.all(
    names.map(async (name) => {
      const response = await fetch(packed ? urls[name] + '.pack' : urls[name])
      if (!response.ok || !response.body) throw new Error(`${name}: ${response.status}`)
      // Inflate as bytes arrive, without holding a second copy of the download in a Blob.
      const plain = packed ? new Response(response.body.pipeThrough(new DecompressionStream('gzip'))) : response
      const data = name.endsWith('.json') ? await plain.text() : await plain.arrayBuffer()
      progress((++complete / names.length) * DATA, 'Loading the model')
      return [name, data] as const
    }),
  )
  return Object.fromEntries(entries)
}

// Two frames: one to apply the change, one to be sure it has been painted.
const painted = () => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())))

async function run(host: HTMLElement) {
  if (!document.createElement('canvas').getContext('webgl2')) return fail(NO_WEBGL)
  const low = isLowPower()
  const urls = low ? assets.low : assets.full
  progress(0, 'Loading the model')

  let data: Record<string, string | ArrayBuffer>
  let engine: typeof import('@/engine/walkthrough')
  try {
    ;[data, engine] = await Promise.all([download(urls), import('@/engine/walkthrough')])
  } catch (error) {
    return fail(NO_DOWNLOAD, error)
  }

  // Start the largest shared images before synchronous geometry construction blocks the main thread.
  for (const name of ['lightmap.jpg', 'plant.jpg', 'white_marble.jpg', 'dressed_stone.jpg', 'grass_ground.jpg']) {
    if (urls[name]) {
      const image = new Image()
      image.src = urls[name]
    }
  }
  progress(ENGINE, 'Building the temple')
  await painted()
  try {
    handle.current = engine.start({
      host,
      files: { ...urls, ...data },
      low,
      onProgress: (done, all) => {
        if (done === all) progress(TEXTURES, 'Drawing the first view')
        else progress(ENGINE + (TEXTURES - ENGINE) * (done / all), 'Loading stone, wood and water')
      },
      onFirstFrame: () => {
        // A slow draw can still succeed after the stall warning has appeared.
        window.clearTimeout(stallTimer)
        set({ phase: 'loading', progress: 1, label: 'Ready' })
      },
      onRenderError: renderFailed,
    })
  } catch (error) {
    renderFailed(error)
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
