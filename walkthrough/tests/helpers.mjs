// Shared by the walkthrough tests: finds the built file, launches Chrome, and opens the scene with its ?debug hooks.
import {chromium} from 'playwright-core'
import path from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'

// The design the tests check by default: <repo>/exports/Paras Vatika - preview.html
export const defaultFile = fileURLToPath(new URL('../../exports/Paras Vatika - preview.html', import.meta.url))

// The file argument, or the default. A relative path is taken from the current folder.
export const resolveFile = file => path.resolve(file ?? defaultFile)

// System Chrome with Metal, the setup the scenes were tuned on. Close the browser in a finally block.
export const launch = () => chromium.launch({channel: 'chrome', args: ['--use-angle=metal']})

// Opens a built file with the debug hooks (window.viewState, viewAt, viewRoute) and waits until the scene is ready.
// Records page errors and console errors in the returned array. onError is called for each page error as it happens.
export async function openScene(browser, file, {width = 1100, height = 720, dpr = 1, onError} = {}) {
 const page = await browser.newPage({viewport: {width, height}, deviceScaleFactor: dpr}), errors = []
 page.setDefaultTimeout(20000)
 page.on('pageerror', e => {errors.push(e.message); onError?.(e.message)})
 page.on('console', m => {if (m.type() === 'error') errors.push(m.text().slice(0, 400))})
 // pathToFileURL keeps spaces, # and % in the path intact.
 await page.goto(pathToFileURL(resolveFile(file)).href + '?debug')
 // Builds that open in the 360 tour need the walk button first. Builds that open in orbit go straight on.
 if (await page.locator('body.tour').count()) await page.click('#continue')
 await page.waitForFunction(() => window.viewState?.().ready, null, {polling: 200})
 return {page, errors}
}
