# Workflow

Steps for changing the design, building the preview and tour, checking the viewer, and updating the website. Run every command from the repo root. How the build works is in [architecture.md](architecture.md). The design is in [design.md](design.md).

## Setup

```sh
pnpm bootstrap
```

This installs the walkthrough and website packages. Use Node 24 (`.nvmrc`) and pnpm 12.30.1 (pinned in `package.json`).

## Change the design

1. Edit the carved source in `walkthrough/src/carved/`, or the edits in `carve.mjs`. Refine the existing design on its footprint. Do not reformat `walkthrough/src/` (see [architecture.md](architecture.md#why-nothing-in-src-may-be-reformatted)).
2. Decide whether the light changes:
   - Surface pattern only, such as `court-floor.glsl`: no bake. Run `pnpm build`.
   - Geometry, material colour, lamps, the sun, or the order in which surfaces are created: bake. The atlas layout follows scene order, so an old `lightmap.jpg` no longer fits.

## The one local version

```sh
pnpm live              # update http://localhost:3150
pnpm live:watch        # update on save until Ctrl+C
pnpm site:load         # time one low-quality visit and two reloads
pnpm live --serve      # only start the server, for example after a restart of the Mac
```

`pnpm live` runs the plan test, builds the source into the website, and starts the development server if it is down. After a successful build it writes the model version to `website/public/live.txt`. An open page reloads when the engine or asset list changes. Rebuilding identical content keeps your camera in place. The build checks the files in `website/public/model/` against hashes in `website/node_modules/.cache/model/`. A missing or changed file only requires reprocessing its own source. A new encoding script or an empty cache requires one full pass.

For a series of edits, run `pnpm live:watch` once. It groups saves that land within 250 ms and queues another update if you save during a build. It watches the walkthrough source, assets and build scripts. Next.js handles website edits. Lighting still needs a draft bake after geometry changes.

All sessions share this version. One update runs at a time, and the others wait. If a build fails, the page may keep the old version. The server log is `website/node_modules/.cache/live.log`.

## Draft and preview

While the design is still changing, use a draft light:

```sh
pnpm bake:draft        # 10 samples, about 75 s; ends by writing the preview
```

When the model has changed, run `pnpm measure`. It measures the preview and builds it again with the new sizes.

Run `pnpm live` and open http://localhost:3150. Walk the gate, the hall, the deck and the roof terrace. Then run `pnpm test`.

A draft bake replaces `walkthrough/assets/lightmap.jpg`, because that is the default `LIGHTMAP`. Before you commit, run a full `pnpm bake`, or set `LIGHTMAP` to a scratch file while you draft.

## Final quality

Use the full bake and the 360 tour only when the design is approved.

1. Run the full bake:

   ```sh
   pnpm bake
   ```

   It takes several minutes at the default 192 samples. Peak memory is about 5.9 GB. Blender runs through `~/.local/bin/one-blender` (see [Blender and memory](#blender-and-memory)).

2. Delete the old panoramas, because `tour.sh` skips views that already exist:

   ```sh
   rm walkthrough/assets/panoramas/*.jpg
   ```

3. Render the six 360 views and build the tour file:

   ```sh
   pnpm tour
   ```

   This renders ship, hall, gallery, boat, court and garden. Each view runs in its own Blender job, then `exports/Paras Vatika.html` is built. An interrupted render can simply be started again. The views that finished are kept. Set `REUSE=1` to reuse the scene from the last run instead of exporting it again. The header of `walkthrough/render/tour.py` lists the other settings (`SPP`, `WIDTH`, `DETAIL`, `KINDS`, `GPUCLEAN`, `KEEP`).

4. Check the tour: open `exports/Paras Vatika.html`, use the "360° tour" button, and visit each stop.

Before the tour render, check the known gaps in [design.md](design.md#known-gaps). The murti's images are not yet drawn in `tour.py`. If the deck height changes, update the `DECK` copy in `walkthrough/render/tour.py`.

## Light bake

`pnpm bake` runs `walkthrough/render/bake.sh`. Its steps are described in [architecture.md](architecture.md#baked-light). The environment variables are:

| Variable | Default | Meaning |
| --- | --- | --- |
| `SPP` | 192 | Samples per pixel. `SPP=10` is the draft. Earlier notes say `SPP=96` is enough for a final bake. |
| `STRIPS` | 6 | Atlas strips baked one at a time. More strips use less memory. |
| `LIGHTMAP` | `walkthrough/assets/lightmap.jpg` | Output file. The final build reads it. |
| `BAKE_DIR` | `/tmp/carved-bake` | Scratch folder for the bake, about 1 GB. Keep it while you tune the light, then delete it. |
| `LAMPS`, `WARMTH` | 1.95, `1,.87,.68` | Strength and colour of the lamps. |
| `OUT_HTML` | the preview | Where the final build goes. |
| `TRIAL` | none | `TRIAL=1` refuses to start unless `LIGHTMAP`, `BAKE_DIR` and `OUT_HTML` all lie outside the project. |
| `BLENDER` | `~/.local/bin/one-blender` | Blender launcher. |

To change only the strength or colour of the light, run `zsh walkthrough/render/bake.sh --mix` with the `BAKE_DIR` of the last bake. It takes about a minute.

## Website

The local version and the public website are the same site. The public one changes only with `pnpm site:deploy`, when the user asks.

```sh
pnpm site:assets       # runs build --web, then writes public/model and src/engine/assets.ts, with a packed copy (.pack) of every data file
pnpm site:build        # production build; writes next-env.d.ts
pnpm site:typecheck    # run after the build, because tsc reads next-env.d.ts
pnpm site:start        # in its own terminal, serves port 3140 and keeps running
pnpm site:test         # needs site:start running; tests http://localhost:3140
pnpm site:deploy       # vercel deploy --prod from the website folder
```

The website has its own copy of the page markup in `website/src/app/page.tsx`. When the walkthrough gains a button or a dialog, add it there with the same id, or the viewer stops on load. `pnpm site:test` catches a missing id and opens every furnished room.

Commit `website/src/engine/` and `website/public/model/`. Vercel uses them as they are, and `.vercelignore` leaves out `model-src/` and `tests/`. The page asks search engines not to index it, but anyone with the link can open it.

## Tests

The architecture tests come first, because the design is meant to be built:

| Command | What it checks | Time |
| --- | --- | --- |
| `pnpm test:plan` | `plan.json` against the drawing: the size printed in every room, doors, windows, wall joints, stairs, lifts, shafts, levels, a way into every room, and the approval lock. Then it breaks the plan on purpose in many ways and checks that each break is caught. No browser. | seconds |
| `pnpm test:model` | The finished 3D model, by cutting through it. `model.mjs` measures every wall, door, window, room, stair and lift against the plan. `choices.mjs` measures what the client asked for, such as the ship on its rock, the stair in the ship, the nine shrines, the 15 ft block, the bridge and the gates. `furniture.mjs` checks that furniture keeps clear of walls and doors. | about a minute |
| `pnpm test:measures` | The sizes shown in Measurements and Measured plans. Every one is measured again in the model and compared. Then both views are used in a browser: kinds, units, labels and tables. | under a minute |

`pnpm build`, `pnpm site:assets` and `pnpm site:deploy` run the plan test first and stop when it fails. GitHub runs it for every push to `main` and every pull request.

When the client asks for a design change, add a check for it in the same change, so a later rebuild cannot drop it. It goes in `choices.json`.

To change the approved plan, on the word of the client or the architect:

1. Change `plan.json`, and `rooms.json` when a room changes.
2. Run `node tests/architecture/plan.mjs` in `walkthrough/`. Read every problem it lists.
3. When only the lock is left, run `node tests/architecture/plan.mjs --approve "reason"`. The reason and the date are kept in `approved.json`.
4. Run `node tools/cells.mjs`, bake the light, and run `pnpm test`.

`node tests/architecture/model.mjs --pictures <folder>` also draws a cut of every storey, with problems outlined in red.

- `pnpm test` runs the tests above, `walkthrough/tests/routes.mjs` (walking routes, floor heights and labels), `walkthrough/tests/building.mjs` (every staircase to the roof and back, and a way into every room of the floor plans), then `walkthrough/tests/navigation.mjs` (click-to-walk, drag and glide, zoom, the minimap and idle rendering). These test the preview by default, in Chrome, through `playwright-core` with `channel: 'chrome'`.
- `pnpm test:fps` runs `walkthrough/tests/fps.mjs`. It measures frame pacing while walking, turning and zooming at 1440 × 900 with Retina pixel density. It also reports load time, heap and idle draws. Run it with nothing else on the GPU.
- Test the website with `pnpm site:test` (see [Website](#website)).

Each walkthrough test takes a built file as its first argument. Without one, it uses `exports/Paras Vatika - preview.html`.

### Pictures and frame cost

- `node tools/views.mjs <file.html> <prefix>` in `walkthrough/` takes the 12 key views, always from the same cameras. Use it to compare two builds.
- `node tools/rooms-light.mjs <file.html>` finds the rooms that look dim after a bake and prints the exposure each needs, for `DIM` in `src/carved/steady.js`.
- `node tools/cost.mjs <profile.html>` measures one frame in each of those views at a fixed picture size. `fps.mjs` lowers the picture size when frames are slow, so it can hide a costly effect. This one cannot. It needs a profiled build, as below.

### Flicker check

Flicker tests need a profiled build. Use `OUT_HTML` so the preview is not overwritten:

```sh
OUT_HTML=/tmp/paras-profile.html node walkthrough/build.mjs --profile
node walkthrough/tests/flicker.mjs /tmp/paras-profile.html list
```

`list` prints the worst pixels. "fighting" counts pixels where two surfaces fight for the same place. It should stay near zero. "flicker" also counts thin edges that shimmer when the camera moves a hair. Fix the faces that fight. `src/carved/settle.js` already steps coincident faces back by 6 mm.

## Blender and memory

- Run Blender only through `~/.local/bin/one-blender`. The bake and tour scripts already do. It waits its turn with other jobs on this Mac, and it frees the turn when Blender exits. Blender 5.2 is at `/Applications/Blender.app`.
- A bake peaks at about 5.9 GB with the default six strips. Do not start a second large Blender job while one is running.
- Each tour view runs in its own Blender job, so memory is released between views.
- Use one browser at a time for screenshots and tests.
- Do not run `pnpm test:fps` or a browser screenshot while a bake or tour render is using the GPU.

## Recover an old design

The reorganisation removed the earlier designs and their sources from the project. They are still in commit `6bed704`, so read them from there. Do not restore them into the working tree unless you mean to.

| Design | File at `6bed704` | What it is |
| --- | --- | --- |
| First site study | `Paras Vatika.html` | The site study ("Site study" in its title). |
| Mandir concept | `Mandir Concept.html` | The mandir concept on its own. |
| Courtyard | `Paras Vatika Courtyard.html` | The courtyard and mandir before the carved design. Its 360 panoramas were in `walkthrough/panoramas/`. |
| Surat Mandir | `Surat Mandir.html` | A separate Māru-Gurjara temple. Its stone parts live on in `walkthrough/src/surat/`. |
| Improved, with six 360 views | `Paras Vatika Improved.html` | The older improved version with six 360 views. |
| Improved preview | `Paras Vatika Improved - preview.html` | The preview of the carved design, without the 360 views. |
| Version 1 (domed mandir) | `Paras Vatika - Version 1 (domed mandir).html` | The earlier domed temple. The finished file is kept in `exports/`. Its sources were in `walkthrough/carved/version1/`: `README.md`, `campus-build.mjs`, `carve.mjs`, `lightmap.jpg`, `site.js`, `temple-extra.js`, `terrace.js` and `tour.py`. |

Version 2 is the design of 2026-12-26, on the architect's floor plans. Its sources are at the git tag `v2`, and its finished file is `exports/Paras Vatika - Version 2.html`. It is a preview, without the 360 views.

Version 3 is the design of 2026-12-28, with the ship on a rock mountain and the lower mandir. Its sources are at the git tag `v3`, and its finished file is `exports/Paras Vatika - Version 3.html`. It is a preview, without the 360 views.

Save one HTML file to a scratch path:

```sh
git show 6bed704:"Paras Vatika Improved.html" > /tmp/paras-improved.html
```

Extract the Version 1 sources into a scratch folder:

```sh
mkdir -p /tmp/version1-src && git archive 6bed704 walkthrough/carved/version1 | tar -x -C /tmp/version1-src
```

To run an old build with its own code, add one worktree and link the packages, instead of copying the repo:

```sh
git worktree add ../mandir-6bed704 6bed704
ln -s "$PWD/walkthrough/node_modules" ../mandir-6bed704/walkthrough/node_modules
```

Remove the worktree when you are done: `git worktree remove ../mandir-6bed704`. The old commands (`campus-build.mjs`, `--carved`, `surat/bake.sh`) exist only in that commit.
