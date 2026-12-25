import type { Walkthrough } from '@/engine/walkthrough'

// The running engine, shared between the loader and the joystick. The import above is types only.
export const handle: { current: Walkthrough | null } = { current: null }
