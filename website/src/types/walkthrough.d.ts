// The engine is generated JavaScript. See CONTRACT.md for what each option does.
declare module '@/engine/walkthrough' {
  export type Walkthrough = {
    setStick(x: number, y: number): void
    redraw(): void
  }
  export function start(options: {
    host: HTMLElement
    files: Record<string, string | ArrayBuffer>
    low: boolean
    onFirstFrame?(): void
    onRenderError?(error?: unknown): void
    onProgress?(done: number, all: number): void
  }): Walkthrough
}
