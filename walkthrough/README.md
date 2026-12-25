# Paras Vatika courtyard study

Open the self-contained [courtyard viewer](../Paras%20Vatika%20Courtyard.html) in a WebGL 2 browser. The default tour uses Blender Cycles panoramas. Drag to look around, use the wheel to zoom, and select a named location to change viewpoint. Walk from here switches into the interactive model. Use WASD or the arrow keys, then drag to look. Shift increases walking speed. Orbit and Campus frame the exterior. The tour button returns to the last panoramic stop.

The PDF supplies the 150 × 60 ft reservation for a Jain Derasar. The Hindu temple, accommodation façades, elevations, finishes, circulation and ornament are speculative. The project is a visual study. The architecture has not been checked for structure, accessibility, fire safety or ritual suitability.

## Rendering

- Run `node campus-build.mjs` here to embed the local assets in the HTML. No server or network is needed to use the result.
- The viewer uses the Cycles equirectangular images in `panoramas`. Optional matching perspective renders increase detail near the original viewing direction. The two images must use the same camera origin, orientation and geometry. The projected image fades at its boundaries.
- Walking uses baked light. `lightmap.js` gives every opaque surface a rectangle in one 4096-pixel atlas. `bake.py` fills it in Blender Cycles with sky light, bounced sunlight, lamps and contact shadow. `baked.js` applies it. Direct sunlight stays live through a single static shadow map, so shadow edges stay sharp.
- Run `./bake.sh` after changing geometry, material colours or the sun. The atlas layout follows the scene order, so an old `lightmap.jpg` does not fit a changed model. Set SPP to change the sample count (default 64). Expect several minutes on an M4.
- The sun direction is fixed because the light is baked. The earlier sun toggle has been removed.
- `tone.js` matches Blender's AgX Medium High Contrast look and replaces the noisy Three.js shadow filter.
- `bounce.js` and `depth.js` now serve only the panorama export build.
- Run `./rerender.sh` after geometry changes. This uses Chrome, the local npm dependencies and Blender 5.2 on macOS. Set DEVICE=CPU for CPU rendering. Intermediate geometry, diagnostic images and renders go into /tmp/pvtrace. Re-export before rendering. The Blender material overrides refer to the exported material IDs, so review these when changing the order of material creation.
- `node tour-test.mjs` checks the tour and handoff. `node campus-test.mjs` checks live modes and routes.

## Assets

The included Poly Haven materials, sky and shrub are CC0. See the in-viewer notes for the names. The source drawings and seven reference images were supplied by the client.

## Performance

The first switch from the tour to 3D builds the scene and takes a few seconds. Nothing renders while the view is still. The shadow map renders once. `draw.js` hides the roof from inside the hall and thins distant shrubs. `nav.js` caps rendering at about 60 fps. It draws at reduced pixel density during movement on Retina displays, lowers it further only after sustained slow frames, and returns to full density when the view settles.

Run `node fps-test.mjs` for frame pacing at 1440 × 900 Retina and `node perf.mjs` for load and idle figures. Both use the local GPU. Run them with nothing else using the GPU.

## Controls

Click a floor to walk there. A route is found around pillars, walls and stairs. WASD or the up and down arrows move, Q/E or the left and right arrows turn, and Shift speeds up. Drag to look. Scroll or pinch to zoom. F or the mouse button enables mouse look. M hides the map, and clicking the map jumps.

Tests: `campus-test.mjs` (views and collision routes), `walk-test.mjs` (gate to hall), `nav-test.mjs` (pointer, routing, map) and `tour-test.mjs` (360° tour).

## Surat Mandir

[Surat Mandir.html](../Surat%20Mandir.html) is a separate Māru-Gurjara temple in `surat/`. It shares the lightmap layout, tone mapping and bake scripts with the courtyard. `temple.js` holds the geometry, `baked.js` the materials, `site.js` the floor heights, limits and views, and `relief.py` paints the carving maps.

- `node surat/build.mjs` rebuilds the HTML. `surat/bake.sh` rebuilds the lighting after geometry, stone or lamp changes. The default of 256 samples took about 20 minutes on an M4. `SPP=24` gives a grainy preview in about a minute.
- `node surat/test.mjs` checks views, routes, the step-free path, collisions and controls. `node surat/fps.mjs` measures frame pacing.

## Paras Vatika Improved

[Paras Vatika Improved.html](../Paras%20Vatika%20Improved.html) is the courtyard model with richer detailing. `carved/carve.mjs` edits the original source at build time, so the plan, footprint and wings are shared. Its 360° tour is in `carved/panoramas`.

Run `node campus-build.mjs --carved` to build it and `./bake.sh --carved` to rebuild its light. `carved/tour.sh` renders the 360° tour again. Without the flag both commands produce the original.

### Improved version: status
**25 December 2026:** `../Paras Vatika Improved - preview.html` is the current design with finished light and no 360° views. `../Paras Vatika Improved.html` is an older version with six old 360° views. When the design is approved, run `carved/tour.sh`; it renders all six views (about 5 GB each) and rebuilds that file.

- `carved/terrace.js` holds the roof terrace: nine 13.5 x 9 ft shrines (9 x 6 ft enlarged by `BIG`; `shrines`: five at the back, two on each side, from the client's sketch; bases raised 2 ft, with steps that can be climbed), the open marble walk and benches. The stair and lift rooms (`roofRoom`) stand where the plan draws the staircases, on both buildings. It is drawn from its own floor up and raised by `lift`. `terrace.free` holds its walking rules; the Terrace button opens it. Roof loads (marble, spires) have not been checked by an engineer.
- `carved/marble.js` is the main temple on the ship, modelled on the client's photo: white marble, ribbed spire, stepped roof of bells, arched porch, pink stone doors. No planting on the ship, at the client's request. The first temple's code still runs, but `add()` in `temple.js` draws only the sanctum figure (`drawn`). Its obstacles, floor heights and roof group are replaced there. Lamps may carry a colour: `[x,y,z,watts,r,g,b]`.
- `carved/bridge.js` joins bow and stern to the roof terrace, on the ship's centre line, with a pair of carved horns at each end. Roof, bridge and deck share one walking mode (`gallery==='top'`; `aboard`, `onBridge` in `carve.mjs`).
- `carved/gate.js` draws both gates, the same size, each with a 16 x 4 ft name plate. The main one stands at `GATE` in `carved/carve.mjs` (metres along the road wall). Wall opening, lamp pillars, garden beds and walking rules follow it; the trees and flower rings in the beds are placed by hand in `site.js`.
- `carved/court-floor.glsl` draws the courtyard and roof terrace floor: ivory marble, rose diamonds, lotus tiles. It is a surface pattern, so changing it needs no new light bake.
- `carved/version1/` keeps the sources and lighting of the earlier domed temple. The finished file is `Paras Vatika - Version 1 (domed mandir).html`.

Other recent changes, all in `carved/carve.mjs`:
- `carved/stair.js` is the staircase inside the ship: walkway over the water, door in the hull, two flights, railed opening on the deck. The curved wall and parapet are single `sheet` faces and the handrails are tubes (`handrail`), so nothing is jointed along the curve. `WELL` and `DOOR` in `carved/carve.mjs` set its plan, and `EDGE` is the curve of its outer wall, worked out from the ship's rail and hull; the hull layers, the walking rules (`stairY`, level `'stair'`) and the foot of the steps (`WELL.foot`) must stay in step with them.
- The deck is at 8.16 m, level with the roof terrace of the two-storey building (`DECK`; keep the copy in `carved/tour.py` in step). Hull, rail and trims follow it. The shared files are adjusted at build time by `raise` in `campus-build.mjs`.
- The building round the ship has two storeys; the garden court has three (`storeys` in `facade`, `H` in `wing`).

`node carved/check.mjs file.html` checks walking routes, floor heights and labels.

`../Paras Vatika Improved.html` is the 25 December 2026 redesign on the same footprint. `Paras Vatika Courtyard.html` is the untouched earlier version.

- The ship stands in a basin that fills the 150 x 60 ft reservation (`carved/site.js`), with a mirrored water surface (`carved/lake.js`).
- The hall has 24 pillars instead of 36. The main dome rests on a ring of eight (`pillarPlan` in `carved/carve.mjs`). Spans have not been checked by an engineer.
- The second court follows the architect's drawing: diagonal walks, central water body, planted edges, fitted to 27 x 23 m. Its ground-floor galleries can be walked.
- Dome interiors and bracket figures are in `carved/temple-extra.js`; the seated figure of the small shrines is in `carved/idol.js`. They are placeholders for the sculptor's work.
- The main murti is made from the client's picture: `carved/murti.py` (run with `uv run --with opencv-python-headless --with numpy carved/murti.py`) turns `carved/murti/source.png` into colour, outline and depth (`HEAD` sets the size of the head against the body); `carved/murti.js` builds it with its altar, lamps and rail (`DROP` sets how low it sits). It carries the picture's own light (`MeshBasicMaterial`, not tone-mapped), so the light bake leaves it out. `carved/tour.py` does not draw it yet: add its images before the next 360 render.

- `carved/settle.js` runs at load and stops box faces sharing a plane (the cause of flickering patches and scratch lines). Carved faces win, then larger ones; the other steps back 3 mm. Boxes can therefore be placed flush without checking.
- `carved/relief.py` paints the vase, lotus and petal carvings into `carved/relief`, which override files of the same name in `surat/relief`. Run it with Blender's Python (it needs numpy).
- `passages` in `carved/arcade.js` lists the four lobby and passage ends that the plan runs out to the front. They stay open on both floors.
- Outer walls share one base (`footing`), one window (`bay`) and one corner pier (`pier`), all in `carved/arcade.js`.

After changing the model: delete `carved/panoramas/*.jpg`, run `./bake.sh --carved` (SPP=96 is enough), then `carved/tour.sh`. The tour skips views that already exist, so an interrupted render can simply be started again.

Blender runs through `~/.local/bin/one-blender` so it waits its turn with other jobs (set `BLENDER` to override). The bake works in strips (`STRIPS`, default 4) and peaks near 5.5 GB.

Try a change without touching the finished file: `OUT_HTML=/path/dev.html LIGHT=/path/light.jpg node campus-build.mjs --carved`. Never build without `--carved`; that overwrites the earlier version.

- The mandir's platform follows the walls (`P` in `carved/marble.js`), so the deck around it stays free. Only the open porch has a rail.

## Steady picture and website (25 December 2026)

- `carved/steady.js` decides what is drawn each frame: nothing smaller than a pixel, lighter shapes in the distance, plants that thin out leaf by leaf, and a depth range that follows the camera. `carved/settle.js` keeps box faces at least 6 mm apart.
- To look for flicker: `OUT_HTML=/tmp/p.html node campus-build.mjs --carved --profile`, then `node carved/flicker.mjs /tmp/p.html list`. "fighting" should stay near zero.
- The bake works in 6 strips (`STRIPS`) and peaks at about 5.9 GB.
- `../website` is the Next.js site. After a design change run `pnpm assets && pnpm build && pnpm test` there (with `pnpm start -p 3140` running), then `vercel deploy --prod`.
