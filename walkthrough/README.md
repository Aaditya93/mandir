# Walkthrough

The Three.js walkthrough of the Paras Vatika study. The design is in [../docs/design.md](../docs/design.md). How the build works is in [../docs/architecture.md](../docs/architecture.md). The steps for a change are in [../docs/workflow.md](../docs/workflow.md).

## Folders

| Path | Contents |
| --- | --- |
| `build.mjs` | The only build. Writes the HTML, the bake page or the website engine. |
| `src/base/` | The original courtyard scene: plan, walls, pillars, light, navigation, tour and the shell page. |
| `src/surat/` | Stone temple parts and materials that the current design reuses. |
| `src/carved/` | The current design. `carve.mjs` edits the base text at build time. |
| `assets/` | Finishes, relief, murti images, `lightmap.jpg`, `plan.png` and `panoramas/`. |
| `render/` | Light bake (`bake.sh`) and 360 tour (`tour.sh`), with their Python and Node helpers. |
| `tools/` | One-off asset makers, and `shot.mjs` for screenshots. |
| `tests/` | Route, navigation, frame pacing, flicker and load checks. `helpers.mjs` is shared. |

## Commands

Run from the repo root with `pnpm <script>`, or here with `pnpm run <script>`.

| Script | What it does |
| --- | --- |
| `build` | Writes `../exports/Paras Vatika - preview.html`. |
| `build:tour` | Writes `../exports/Paras Vatika.html` with the panoramas embedded. |
| `build:web` | Writes the engine and model files for `../website`. |
| `bake` | Full light bake. Use `SPP=10 pnpm run bake` for a draft. |
| `tour` | Renders the six 360 views with Blender, then builds the tour file. |
| `test` | Route checks, building checks, then navigation checks, on the preview. |
| `test:fps` | Frame pacing at Retina size. |

## Viewer controls

- Tour: drag to look around, use the wheel to zoom, and pick a named place in the footer. "Walk from here" switches to the model. The "360° tour" button returns to the last panoramic stop.
- Modes: Orbit frames the exterior. Walk moves through the model. Plan opens the plan view. Ground and First switch the floor.
- Walk: click a floor to walk there. Routes go round pillars, walls and stairs. WASD or the arrow keys move. Q and E, or the left and right arrows, turn. Shift speeds up. Drag to look. F or the mouse-look button enables mouse look.
- Map: M hides it. Clicking the map jumps to that spot.
