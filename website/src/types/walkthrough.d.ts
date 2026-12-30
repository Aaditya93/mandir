// The engine is generated JavaScript. See CONTRACT.md for what each option does.
declare module '@/engine/walkthrough' {
  export type Walkthrough = {
    setStick(x: number, y: number): void
    redraw(): void
  }
  /** The model files, in the order in which start() needs them. */
  export const needs: readonly string[]
  export function start(options: {
    host: HTMLElement
    files: Record<string, string | ArrayBuffer>
    low: boolean
    /** Address of the light at full size, when `files` holds the half-size one. */
    light?: string
    ready(names: string[]): Promise<unknown>
    onBuild?(part: number): void
    onFirstFrame?(): void
    onRenderError?(error?: unknown): void
    onProgress?(done: number, all: number): void
  }): Promise<Walkthrough>
}
