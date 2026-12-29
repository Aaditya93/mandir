// The one local version: http://localhost:3150
// Builds the current source into the site and makes sure the local server runs. An open tab reloads by itself.
//   pnpm live            update the page, and start the server if it is not running
//   pnpm live --serve    only start the server
import {spawn, spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const URL_ = 'http://localhost:3150'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const cache = path.join(root, 'node_modules/.cache'), lock = path.join(cache, 'live.lock')
const wait = (ms) => new Promise((done) => setTimeout(done, ms))
const up = () => fetch(URL_, {signal: AbortSignal.timeout(60_000)}).then((r) => r.ok, () => false)
const alive = (pid) => { try { process.kill(pid, 0); return true } catch { return false } }

// One update at a time: several chats share this folder.
async function take() {
  fs.mkdirSync(cache, {recursive: true})
  for (let i = 0; i < 600; i++) {
    try { return fs.writeFileSync(lock, String(process.pid), {flag: 'wx'}) } catch (e) { if (e.code !== 'EEXIST') throw e }
    let pid = 0
    try { pid = Number(fs.readFileSync(lock, 'utf8')) } catch { continue }
    if (pid && !alive(pid)) fs.rmSync(lock, {force: true})
    else { if (!i) console.log('waiting for another update to finish'); await wait(1000) }
  }
  throw new Error('another update has held the lock for 10 minutes: ' + lock)
}

await take()
process.on('exit', () => fs.rmSync(lock, {force: true}))
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => process.exit(1))

if (!process.argv.includes('--serve')) {
  // Keep the plan gate, but avoid booting nested package managers for each edit.
  const walkthrough = path.resolve(root, '../walkthrough')
  for (const [cwd, ...args] of [
    [walkthrough, 'tests/architecture/plan.mjs'],
    [walkthrough, 'build.mjs', '--web'],
    [root, 'scripts/assets.mjs'],
  ]) {
    const r = spawnSync(process.execPath, args, {cwd, stdio: 'inherit'})
    if (r.error) throw r.error
    if (r.status !== 0) { console.error('The build failed, so the page was not updated.'); process.exit(1) }
  }
  // A second update for the same model should leave the camera and GPU resources alone.
  const stamp = path.join(root, 'public/live.txt')
  const hash = createHash('sha256')
  for (const file of ['walkthrough.js', 'assets.ts']) hash.update(fs.readFileSync(path.join(root, 'src/engine', file)))
  const version = hash.digest('hex') + '\n'
  if (!fs.existsSync(stamp) || fs.readFileSync(stamp, 'utf8') !== version) {
    fs.writeFileSync(stamp + '.tmp', version)
    fs.renameSync(stamp + '.tmp', stamp)
  } else console.log('Model unchanged. Keeping the current view.')
}
if (!await up()) {
  const log = fs.openSync(path.join(cache, 'live.log'), 'w')
  spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '-p', '3150', '-H', 'localhost'], {cwd: root, detached: true, stdio: ['ignore', log, log]}).unref()
  let ok = false
  for (let i = 0; i < 60 && !ok; i++) { await wait(1000); ok = await up() }
  if (!ok) { console.error('The local server did not start. See website/node_modules/.cache/live.log'); process.exit(1) }
}
console.log(`\nLive: ${URL_}`)
