import { assets } from '@/engine/assets'
import { handle } from './walkthrough-handle'

export type BootState =
  | { phase: 'loading'; progress: number; label: string }
  | { phase: 'error'; message: string }

const NO_WEBGL = 'This browser cannot show 3D graphics. Update Safari or Chrome, or turn on hardware acceleration, then try again.'
const NO_DOWNLOAD = 'The walkthrough did not finish downloading. Check your connection and try again.'
// Share of the bar given to each stage.
const DATA = 0.55
const ENGINE = 0.62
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
  if (state.phase === 'error') return
  window.clearTimeout(stallTimer)
  stallTimer = window.setTimeout(() => {
    if (document.body.classList.contains('loading')) set({ phase: 'error', message: NO_DOWNLOAD })
  }, STALL_MS)
  set({ phase: 'loading', progress: Math.max(state.progress, Math.min(1, value)), label })
}

function fail(message: string, error?: unknown) {
  window.clearTimeout(stallTimer)
  if (error) console.error(error)
  set({ phase: 'error', message })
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
  const share = names.map(() => 0)
  const report = () => progress((share.reduce((a, b) => a + b, 0) / names.length) * DATA, 'Loading the model')

  const entries = await Promise.all(
    names.map(async (name, i) => {
      const response = await fetch(urls[name])
      if (!response.ok || !response.body) throw new Error(`${name}: ${response.status}`)
      // With compression the length is smaller than what arrives, so the share is capped.
      const length = Number(response.headers.get('content-length')) || 0
      const reader = response.body.getReader()
      const chunks: Uint8Array<ArrayBuffer>[] = []
      let received = 0
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        chunks.push(value)
        received += value.length
        if (length) {
          share[i] = Math.min(0.99, received / length)
          report()
        }
      }
      share[i] = 1
      report()
      const blob = new Blob(chunks)
      return [name, name.endsWith('.json') ? await blob.text() : await blob.arrayBuffer()] as const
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

  progress(ENGINE, 'Building the temple')
  await painted()
  try {
    handle.current = engine.start({
      host,
      files: { ...urls, ...data },
      low,
      onProgress: (done, all) => progress(ENGINE + (1 - ENGINE) * (done / all), 'Loading stone, wood and water'),
    })
  } catch (error) {
    fail(NO_WEBGL, error)
  }
}

/** Starts the engine once per page load. React strict mode calls effects twice. */
export function boot(host: HTMLElement) {
  if (started) return
  started = true
  void run(host).catch((error) => fail(NO_DOWNLOAD, error))
}
