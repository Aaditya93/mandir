// Reuse the same plan gate, lock and publication step as a manual update.
import {spawn} from 'node:child_process'
import {watch} from 'node:fs'
import {fileURLToPath} from 'node:url'

const live = fileURLToPath(new URL('./live.mjs', import.meta.url))
const walkthrough = new URL('../../walkthrough/', import.meta.url)
let timer, running = false, pending = false

function update() {
  if (running) {
    pending = true
    return
  }
  running = true
  const child = spawn(process.execPath, [live], {stdio: 'inherit'})
  child.on('exit', (code) => {
    running = false
    if (code) console.error('Update failed. Watching for the next save.')
    if (pending) {
      pending = false
      update()
    }
  })
}

function changed() {
  clearTimeout(timer)
  timer = setTimeout(update, 250)
}

for (const dir of ['src/', 'assets/']) {
  watch(new URL(dir, walkthrough), {recursive: true}, (_, name) => {
    if (!name || !name.split('/').some(part => part.startsWith('.'))) changed()
  })
}
watch(walkthrough, (_, name) => { if (!name || name === 'build.mjs') changed() })
watch(new URL('./', import.meta.url), (_, name) => { if (!name || name === 'assets.mjs') changed() })
console.log('Watching walkthrough source and assets. Press Ctrl+C to stop.')
update()
