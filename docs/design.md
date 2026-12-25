# Design

The design of the current study, the dimensions it uses, the constants that must stay in step, the asset licences and the known gaps. Dimensions in the code are in metres. The brief uses feet, so both are given where they matter. The build is in [architecture.md](architecture.md).

## The brief and its limits

The client's drawing marks a 150 × 60 ft reservation for a Jain Derasar. The site is in Moti Khakhar, Kutch. The Hindu temple, the accommodation façades, the elevations, the finishes, the circulation and the ornament are speculative. This is a visual study. The architecture has not been checked for structure, accessibility, fire safety or ritual suitability.

The current design is built on two facts from the drawing: a Jain Derasar on a 150 × 60 ft plot, and a water body at the centre of the second court. Everything else follows from those.

The current design keeps the plan, the footprint, the pillar grid and the wings of the earlier courtyard scene. It refines them rather than replacing them. The edits are in `walkthrough/src/carved/carve.mjs`.

## Site and footprint

- The plot is 45.72 × 18.288 m (150 × 60 ft). `W` and `D` in `walkthrough/build.mjs` set it.
- The ship stands in a basin that fills the reservation (`src/carved/site.js`). The water mirrors the ship from the banks and the deck (`src/carved/lake.js`).
- The second court is 27 × 23 m (`src/carved/site.js`). It follows the architect's drawing: diagonal walks, a central water body, planted edges. Its ground-floor galleries can be walked.
- The main gate stands at `GATE` (16.2 m along the road wall). The original was at 30 m. The wall opening, the forecourt, the garden beds and the walking rules follow it. A second gate stands at x = 64 m. Both gates are drawn by `src/carved/gate.js` at the same size, and each has a name plate of 16 × 4 ft (4.8768 × 1.2192 m).
- The trees and flower rings in the garden beds are placed by hand in `src/carved/site.js`.
- Four lobby and passage ends stay open on both floors. They are listed as `passages` in `src/carved/arcade.js`.
- Outer walls share one plinth (`footing`), one window (`bay`) and one corner pier (`pier`), all in `src/carved/arcade.js`.

## Buildings round the ship

- The buildings round the ship have two storeys (8 m). The garden court has three storeys. `storeys` in `facade` and `H` in `wing` (both in `src/carved/carve.mjs`) set these heights.
- A deep sloping eave (chhajja) shades the colonnade.
- The roof is a frame with two openings, so the domes can be seen from below.

## The hall

- The hall has fewer, heavier pillars than the earlier scene. The outer rows carry the long beams, a ring of pillars stands round the main dome, and the nave is clear. `pillarPlan` in `src/carved/carve.mjs` sets their positions.
- Dome interiors and bracket figures are in `src/carved/temple-extra.js`. The seated figure of the small shrines is in `src/carved/idol.js`. These are placeholders for the sculptor's work.
- The spans have not been checked by an engineer.

## The ship and its deck

- The deck is at `DECK`, 8.16 m. The original was 3.4 m. The deck is level with the roof terrace of the two-storey building. The hull, the rail and the trims follow it.
- The door in the hull is on the gate's centre line (`DOOR`), 2.4 m wide.
- The hull is built from solid layers. Each layer leaves out what the hall, the door and the deck opening need.
- The platform of the ship follows the walls (`P` in `src/carved/marble.js`), so the deck around it stays free. Only the open porch has a rail.
- There is no planting on the ship, at the client's request.
- The lamps of the earlier hall are removed. The new lamps burn paler, so the marble reads white indoors (`src/carved/marble.js`).

### The stair inside the ship

`src/carved/stair.js` is the staircase inside the ship. It has a walkway over the water, a door in the hull, two flights and a railed opening on the deck.

- The curved wall and the parapet are single sheet faces. The handrails are tubes. Nothing is jointed along the curve.
- `WELL` and `DOOR` in `carve.mjs` set its plan. `EDGE` is the curve of its outer wall, worked out from the ship's rail and hull.
- The hull layers, the walking rules (`stairY`, level `'stair'`) and the foot of the steps (`WELL.foot`) must stay in step with these.

## The main temple on the ship

`src/carved/marble.js` models the main temple on the ship, from the client's photograph. It has white marble, a ribbed spire, a stepped roof of bells, an arched porch and pink stone doors.

The earlier temple's code still runs. `add()` in `src/base/temple.js` draws only the sanctum figure (`drawn`). The obstacles, the floor heights and the roof group are replaced in `marble.js`.

## The bridge and the roof terrace

- `src/carved/bridge.js` joins the bow and the stern to the roof terrace, on the ship's centre line. Each end has a pair of carved horns.
- The roof, the bridge and the deck share one walking mode, `gallery === 'top'`. `aboard` and `onBridge` in `carve.mjs` define it.
- `src/carved/terrace.js` holds the roof terrace. It has nine small shrines, an open marble walk and stone benches. The whole terrace is one open floor, patterned like the courtyard.
- The shrines follow the client's sketch: five along the back and two on each side. They were first drawn at 9 × 6 ft (2.743 × 1.829 m). `BIG` (1.5) enlarges them to 13.5 × 9 ft. `TALL` (1.4) raises their walls and spires.
- The base and the steps keep their height, so the climb stays easy. Everything above them grows. The moulded base is 2 ft higher than a single plinth.
- The stair and lift rooms (`roofRoom`) stand where the plan draws the staircases, on both buildings. The terrace is drawn from its own floor up and raised as one piece by `lift`.
- `terrace.free` holds the terrace's walking rules.
- The roof loads, for the marble and the spires, have not been checked by an engineer.

## Courtyard floor

`src/carved/court-floor.glsl` draws the courtyard and the roof terrace floor. The floor is 90 cm ivory marble in two soft tones, with rose diamonds on the corners and a lotus in every third tile. The roof terraces, the deck and the mandir share the courtyard's floor.

It is a surface pattern, so a change to it needs no new light bake.

## Colour, flowers and cloth

`src/carved/festival.js` holds the decoration that sits on top of the architecture. It takes no place in the light atlas, so it can change without a new bake.

- Paint is a pattern in the surface's shader. Set `material.userData.paint` to shader text. `paintable` in `carve.mjs` adds it. The text can change the colour, set `gild` for gold leaf, or set `ground` for the hollows of a carving.
- Painted parts: the bands on the hull, the ceilings and gilded bands of the hall, the gallery doors and tiled dado, the forecourt rangoli and the fields around the site. The walls and pillars of the temple stay white.
- The banners and pennants use the five colours of the Jain flag.
- Garlands hang on both gates, the porch and the nine shrines. Bougainvillea grows on the railings and the road wall. Some court trees are gulmohar. Date palms line the road.
- The basin has jets, lotus and floating lamps. The jets do not move, because the viewer draws only when the view changes.

## Carving, figures and the murti

- The stone reliefs (vase, lotus and petal carvings) come from `tools/relief-base.py`, then `tools/relief.py`. `relief.py` overrides the Surat carvings of the same name. The relief images are in `assets/relief/`.
- The main murti is made from the client's picture. `tools/murti.py` turns `assets/murti/source.png` into a colour image, an outline and a depth map. `HEAD` (.82) sets the size of the head against the body. Run it with `uv run --with opencv-python-headless --with numpy tools/murti.py`.
- `src/carved/murti.js` builds the murti with its altar, two standing lamps and a rail. `DROP` (.5) sets how low it sits.
- The murti carries the picture's own light (`MeshBasicMaterial`, not tone-mapped), so the light bake leaves it out.

## Light and materials

- The light is baked. The sun direction is therefore fixed. There is no sun toggle. The bake is described in [architecture.md](architecture.md#baked-light).
- The sky is the Poly Haven HDRI `kloppenheim_06_puresky`.
- Surfaces use Poly Haven materials, with normal maps where the finish has one. The list is in `tools/finishes.py`.

## Constants to keep in step

Each row is a value that appears in more than one place. Change the value in the first place, and bring the others up to date.

| Constant | Where it is set | Also used in |
| --- | --- | --- |
| `W` 45.72, `D` 18.288 (m) | `walkthrough/build.mjs` | The 150 × 60 ft reservation and the basin in `site.js`. |
| `GATE` 16.2 (m) | `src/carved/carve.mjs` | `gate.js`, wall opening, forecourt and beds in `site.js`, walking rules, the ship's door, portholes, floor medallions and street trees. |
| `DECK` 8.16 (m) | `src/carved/carve.mjs` | The hull, rail and trims; the `raise` edits in `build.mjs`; the copy in `walkthrough/render/tour.py`. |
| `DOOR` (x = `GATE`, half 1.2 m) | `src/carved/carve.mjs` | The stair door in the hull and the deck opening. |
| `WELL`, `EDGE` | `src/carved/carve.mjs` | `stair.js`, the hull layers, `stairY`, and `WELL.foot`. |
| Name plate 16 × 4 ft | The `gate(...)` call in `src/carved/carve.mjs` | `src/carved/gate.js`. |
| `BIG` 1.5, `TALL` 1.4 | `src/carved/terrace.js` | Shrine size and height. |
| `HEAD` .82 | `walkthrough/tools/murti.py` | The murti's image in `assets/murti/`. |
| `DROP` .5 | `src/carved/murti.js` | The murti's height. |
| `LM_SIZE` 4096 or 5120 | `src/base/lightmap.js`, `build.mjs` | The atlas. Changing it needs a re-bake. |
| Settle gap 6 mm | `src/carved/settle.js` | Box faces that would coincide. |
| Wing height 8 m or 12 m | `src/carved/carve.mjs` | Elevations on either side of x = 64. |

## Assets and licences

- The materials and the sky are from Poly Haven. Poly Haven assets are CC0. The sources are the marble, the white plaster, the grass ground, the oak planks, the clean asphalt, the shrub (`shrub_03`, which gives `plant.gltf`, `plant.bin`, `plant.jpg` and `alpha.jpg`) and the sky (`kloppenheim_06_puresky`). `tools/finishes.py` downloads them.
- The carvings, the normal maps, the murti and the light atlas are generated by the tools and the bake.
- The client supplied the source drawings and seven reference images. The PDF and zip are in `reference/client/`, which is not in git.
- The murti's source picture, `assets/murti/source.png`, is the client's picture. Its rights, and the origin of `assets/plan.png`, have not been confirmed for publication in this public repository.

## Known gaps

- Not checked by an engineer: spans, roof and terrace loads, and the dome supports.
- Not checked for accessibility, fire safety or ritual suitability.
- Placeholder figures: the dome interiors and bracket figures (`src/carved/temple-extra.js`), and the seated figure of the small shrines (`src/carved/idol.js`). Both wait for the sculptor's work.
- The murti is not drawn in `walkthrough/render/tour.py` yet. Add its images before the next 360 render.
- The 360 views are not rendered for the current design. `walkthrough/assets/panoramas/` is empty. Run `pnpm tour` before `pnpm build:tour` can embed them (see [workflow.md](workflow.md#final-quality)).
- The viewer's notes do not yet credit the Poly Haven materials by name.
