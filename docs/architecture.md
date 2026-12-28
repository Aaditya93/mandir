# Architecture

This page explains how the walkthrough is built, why its source must stay unformatted, how the light is baked, and how the website gets its engine. The design itself is in [design.md](design.md). The commands are in [workflow.md](workflow.md).

## One build, three source layers

`walkthrough/build.mjs` is the only build. It reads the Three.js source as text, changes it, and writes the output. There are three layers of source:

| Layer | Folder | Role |
| --- | --- | --- |
| Base | `walkthrough/src/base/` | The original courtyard scene: plan, walls, pillars, lights, navigation, tour, shell page. |
| Surat | `walkthrough/src/surat/` | Stone temple parts and materials that the current design reuses. |
| Carved | `walkthrough/src/carved/` | The current design. `carve.mjs` edits the base text at build time. Other files hold the new parts. |

Shared inputs live in `walkthrough/assets/`: finishes, relief carvings, the murti images, `lightmap.jpg`, `plan.png` and `panoramas/`. Scripts that make the light and the 360 views are in `walkthrough/render/`. One-off asset makers are in `walkthrough/tools/`.

The Drawing button of the preview shows every plan of the architect's drawing. Those pictures are client material, so they stay in the git-ignored `reference/plans/`, made by `reference/plan-extract/sheets.py`. Without them the window shows only `plan.png`. The website shows only `plan.png`.

## How the build composes the source

1. `build.mjs` reads the base files (`main.js`, `temple.js`, `campus.js`, `daylight.js`, and others) as text.
2. It applies literal replacements to the base text. These set colours and sizes, and they can add lines.
3. It cuts the base text at marker strings, such as `const ground=`, `const stone=` and `let mode,yaw`. Each cut picks out one part: the live scene, the navigation, the input code, or the first temple's build function.
4. `carve.mjs` exports `carveTemple`, `carveCampus`, `carvePlants` and `carveLight`. Each takes a piece of the base text and returns a new one. Two helpers do the edits:
   - `swap(s, old, new)` replaces one exact string.
   - `cut(s, from, to, new)` replaces everything between two markers.
   Both throw `Source changed: ...` when the old text is not found, so the build stops instead of writing a wrong model.
5. `raise()` in `build.mjs` does the same for the few heights in shared files that move with the deck (`DECK`). It throws in the same way.
6. The result is bundled with esbuild. For the HTML build, the assets are embedded as base64 and the file is written to `exports/`.

The buildings are the exception. `plan.json` holds the measured floor plans, `building.js` draws them, and `walk.js` holds all the walking rules. They replace the base wings instead of editing them.

Each carved edit names the original line it refines. When a base file changes, the build fails and points at the line that no longer matches. Fix the edit to the new text. Do not work around it.

## Why nothing in `src/` may be reformatted

The match strings in `carve.mjs` are exact copies of the base text. They include spaces, line breaks and statement order. Some span several lines, for example the match that starts with `for(let x of X)for(let z of Z){` followed by a line break. A formatter or linter would change that text, and the next build would fail with `Source changed`.

For the same reason:

- `.editorconfig` turns off whitespace trimming and the final-newline rule for `walkthrough/src/`.
- Nobody runs Prettier, Biome, ESLint or any reformatter on `walkthrough/src/`.

## Light

### Baked light

`src/base/lightmap.js` gives every opaque surface a rectangle in one square atlas. The atlas size is `LM_SIZE`: 4096 pixels in the base scene. `build.mjs` sets it to 5120 for the current design, and sets the texel size `LM_TEXEL` to .102 m. Rectangles are packed on shelves, tallest first.

Each rectangle is tied to the surface's place in the scene order. Any change to geometry, materials, the sun, or the order in which surfaces are created moves the layout. An old `lightmap.jpg` then no longer lines up with the model. Re-bake after any of these changes.

The bake, from `render/bake.sh`:

1. `node build.mjs --bake` writes `walkthrough/render/trace.html`.
2. `render/bake-export.mjs` opens that page in Chrome and saves the atlas data to `BAKE_DIR`.
3. `render/bake.py` runs in Blender. It bakes sky light, bounced sunlight, lamps and contact shadow. It works in `STRIPS` strips, so Cycles never holds the whole atlas at once.
4. `render/bake-encode.py` runs in Blender's own Python, which has NumPy. It cleans the atlas and writes `LIGHTMAP`, which defaults to `walkthrough/assets/lightmap.jpg`.
5. `node build.mjs` runs again with `LIGHT` set to that file, so the build embeds the new light.

Environment variables are listed in [workflow.md](workflow.md#light-bake).

### Live light

`baked.js` applies the atlas to each surface. Direct sunlight is not baked. A single static shadow map carries it, rendered once, so shadow edges stay sharp. The sun direction is fixed because the light is baked. There is no sun toggle.

`tone.js` matches the AgX Medium High Contrast look of Blender. It also replaces the noisy shadow filter that Three.js uses by default.

Two kinds of surface are not baked:

- The murti uses its own light (`MeshBasicMaterial` with `toneMapped: false`), so the bake leaves it out.
- `src/carved/court-floor.glsl` is a surface pattern. Changing it needs no new bake.

## Panorama tour

`render/tour.sh` renders six Cycles views: ship, hall, gallery, boat, court and garden. Each view has two images in `walkthrough/assets/panoramas/`:

- An equirectangular panorama. `tour.py` renders it at `WIDTH` (6144 pixels by default).
- A perspective detail image, `<view>.detail.jpg`, rendered at `DETAIL` (2560 pixels wide by default). It adds detail near the view's original direction.

The two images share one camera origin, orientation and geometry. The viewer fades the detail image at its boundaries. `render/tour-export.mjs` saves the scene with its finishes and relief coordinates for `tour.py`, which reads them from `/tmp/carved-tour`.

## The viewer at run time

- The tour opens first. The first switch to the 3D model builds the scene, which takes a few seconds. Nothing renders while the view is still.
- `src/carved/steady.js` decides what each frame draws. It skips anything smaller than a pixel, uses lighter shapes in the distance, thins plants leaf by leaf, and fits the depth range to the camera.
- `src/base/draw.js` hides the roof from inside the hall and skips sub-pixel detail far away.
- `src/carved/settle.js` runs at load. When two box faces would coincide, the later one steps back 6 mm. Carved faces win, then larger faces. Boxes can therefore sit flush without checks.
- `src/base/nav.js` draws only when something changes (`invalidate()`). While the view moves, it draws at reduced pixel density, which matters most on Retina displays. After sustained slow frames it lowers the density further. A short timer sharpens the picture again once the view settles.
- `src/carved/lake.js` is the mirror in the pool of the garden court. The mirror is drawn only while the water is close, and never when nothing moves.
- The phone tier (`low`) uses a smaller shadow map, a pixel ratio cap of 1.75, and no floor reflection.

## Measurements

The preview shows the sizes of the current model in two ways. Measurements (or the T key) draws dimension lines on the 3D view. Measured plans opens a dimensioned drawing of every floor, the main mandir, the mandir inside the ship and the whole site. The website does not have them.

Both views show the same six kinds, in the same colours: overall, rooms, heights, walls, doors and windows. Each kind can be switched on or off, in each view on its own. The unit, feet and inches or metres, is shared. A plan can be zoomed, printed and saved as an SVG file.

- `tools/measure.mjs` measures the finished model and writes `src/carved/measured.json`. No size is typed in by hand. Run `pnpm measure` after any change to the model. The build warns when the buildings have changed since they were measured, and `pnpm test:measures` fails when a size no longer matches.
- `tools/measure-building.mjs` is the part for the two buildings. It casts rays against the boxes that the walls and slabs are made of, so it is exact. `plan.json` and `rooms.json` only tell it what to look for. It finds walls by a mark on their material (`masonry`) and measures the faces as they were before `settle.js` moves them 6 mm apart.
- The ship, both mandirs, the shrines and the gates are carved shapes. They are measured in cuts on squares of 2 cm, so those sizes are good to about 2 cm.
- A side of a room with no wall, such as the open side of a passage, has nothing to measure. It keeps the line of the approved plan, and the room carries `open` in the data.
- `src/carved/measures.mjs` makes one sheet of data per floor at build time. Both views read it, so they cannot differ. It also adds up the areas and gives each size of door and window a mark, such as D1 or W3, which is the same on every floor.
- The covered area is taken to the outside of the walls, with stairs and shafts and without courtyards. The area of rooms and passages is the sum of their clear areas.
- `src/carved/tape.js` draws the lines in 3D. They are in a scene of their own, drawn over the finished picture, so the model and its light do not change.
- With one floor chosen, the 3D view from outside is cut open 2 m above the floor, and the cut walls are filled in. The cut moves the near limit of the camera onto a level plane. Do not use the clipping planes of Three.js for this. They make it prepare every material again, which took 20 seconds.
- `src/carved/drawing.js` draws the plans and their window.

## Website engine

The website does not contain the walkthrough code. It gets it from the build:

1. `node build.mjs --web` (or `pnpm site:assets`, which runs it) writes `website/src/engine/walkthrough.js`. That file is an esbuild bundle that exports `start({host, files, low, onProgress})`.
2. The same run writes `website/model-src/`: the page markup, `plan.png`, the images and the binary files.
3. `website/scripts/assets.mjs` reads `model-src/`. It writes `public/model/<name>.<hash>.<ext>` in two tiers, `full` and `low`, and `src/engine/assets.ts`.
4. The page fetches the binary files, then calls `start()` in the browser only.

The exact interface and the rules for the markup are in [website/CONTRACT.md](../website/CONTRACT.md).

## Build outputs

| Command | Output | Notes |
| --- | --- | --- |
| `node walkthrough/build.mjs` | `exports/Paras Vatika - preview.html` | Uses `assets/lightmap.jpg`. `OUT_HTML` and `LIGHT` override the output and the light. |
| `--tour` | `exports/Paras Vatika.html` | Embeds `assets/panoramas/`. |
| `--bake` | `walkthrough/render/trace.html` | Input for the bake. Git-ignored. |
| `--profile` | The file named by `OUT_HTML` | Exposes internals for `tests/flicker.mjs`. Set `OUT_HTML`, or the preview is overwritten. |
| `--web` | `website/src/engine/walkthrough.js`, `website/model-src/` | Input for `pnpm site:assets`. |

The scripts resolve their paths from their own file, so they run from any directory.

## Generated files

| Path | Made by | In git |
| --- | --- | --- |
| `exports/*.html` | `build.mjs` | No. Git-ignored. |
| `exports/Paras Vatika - Version 1 (domed mandir).html` | An earlier build, kept as a finished file | No. Git-ignored. |
| `exports/Paras Vatika - Version 2.html` | The preview saved as version 2 on 2026-12-26, kept as a finished file | No. Git-ignored. |
| `exports/Paras Vatika - Version 3.html` | The preview saved as version 3 on 2026-12-28, kept as a finished file | No. Git-ignored. |
| `walkthrough/render/trace.html` | `build.mjs --bake` | No. Git-ignored. |
| `walkthrough/assets/lightmap.jpg` | `render/bake.sh` | Yes. |
| `walkthrough/assets/panoramas/*.jpg` | `render/tour.sh` | No. None are tracked yet. |
| `walkthrough/assets/finishes/`, `relief/`, `murti/` | `tools/*.py`, `tools/finishes.py` | Yes. Re-run a tool only when its source changes. |
| `walkthrough/pnpm-lock.yaml` | `pnpm` | Yes. |
| `website/src/engine/walkthrough.js`, `website/src/engine/assets.ts` | `build.mjs --web`, `pnpm site:assets` | Yes. Vercel needs them. |
| `website/public/model/*` | `pnpm site:assets` | Yes. Vercel needs them. |
| `website/model-src/` | `build.mjs --web` | No. Git-ignored. |
| `website/next-env.d.ts`, `website/.next/`, `*.tsbuildinfo`, `website/.vercel/` | Next.js, Vercel CLI | No. Git-ignored. |
| `BAKE_DIR` (default `/tmp/carved-bake`) and `/tmp/carved-tour` | Bake and tour scripts | No. Scratch. Delete when done. |

Generated files are never edited by hand. Change the source and run the command that makes them.
