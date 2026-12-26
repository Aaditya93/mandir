# Design

The design of the current study, the dimensions it uses, the constants that must stay in step, the asset licences and the known gaps. Dimensions in the code are in metres. The brief uses feet, so both are given where they matter. The build is in [architecture.md](architecture.md).

## The brief and its limits

The client's drawing marks a 150 × 60 ft reservation for a Jain Derasar. The site is in Moti Khakhar, Kutch. The Hindu temple, the accommodation façades, the elevations, the finishes, the circulation and the ornament are speculative. This is a visual study. The architecture has not been checked for structure, accessibility, fire safety or ritual suitability.

The current design is built on two facts from the drawing: a Jain Derasar on a 150 × 60 ft plot, and a water body at the centre of the second court. The rest of the design is speculative, as above.

The buildings follow the architect's floor plans. The ship, its temple, the gates and the roof terrace are design changes made since, at the client's request. The edits to the earlier scene are in `walkthrough/src/carved/carve.mjs`.

## Site and footprint

- The plot is 45.72 × 18.288 m (150 × 60 ft). `W` and `D` in `walkthrough/build.mjs` set it.
- The ship stands in a basin that fills the reservation (`src/carved/site.js`). The water mirrors the ship from the banks and the deck (`src/carved/lake.js`).
- The garden court is 94 ft 3 in (28.7 m) square, as drawn (`src/carved/site.js`). It has the drawn diagonal walks, the central water body, two raised beds and the planted edges. Steps lead into it where the walks meet the passages: from the north, the west and the east. Eleven stone benches stand in it: three face the water, and the eight the client asked for stand along the walks. Two planter strips with benches stand in the passages beside it.
- The rear boundary wall follows the sloping site line (`backLine` in `src/carved/carve.mjs`).
- The main gate stands at `GATE` (16.2 m along the road wall). The original was at 30 m. The wall opening, the forecourt, the garden beds and the walking rules follow it. A second gate stands at x = 64 m. Both gates are drawn by `src/carved/gate.js` at the same size, and each has a name plate of 16 × 4 ft (4.8768 × 1.2192 m).
- The trees and flower rings in the garden beds are placed by hand in `src/carved/site.js`.

## Buildings round the ship

The walls, doors, windows, staircases, lifts, balconies and ducts are read from the architect's drawing. `src/carved/plan.json` holds them in metres, floor by floor. `src/carved/building.js` draws them, and `src/carved/walk.js` uses the same numbers for the walking rules, so what is drawn and what can be walked always agree.

- The building round the ship has two storeys. The garden building has three. The client asked for the lower building.
- The levels are `LEVELS` in `src/carved/carve.mjs`: ground floor .45 m, then 4.05, 7.65 and 11.25 m. Each storey is 3.6 m, with a 15 cm slab and 3.45 m clear height.
- Every staircase has two flights of 12 risers. A riser is 15 cm and a tread is 25 cm. There are two staircases in the building round the ship and four in the garden building. All of them reach the roof.
- The plinth is 45 cm. Steps and ramps lead up to it at the entrances.
- Arcade rails are 1.1 m high.
- Sill and head heights (90 cm and 2.4 m), door height, finishes and ornament are not in the drawing. They are design choices.
- The west part of the garden building's upper floors is reached only from the forecourt staircase and lift, as the plan draws it.
- On the ground floor the drawing shows no way from the entrance lobbies to the garden court. One doorway at the end of the north lobby stands in until the architect decides. It is the only opening that is not on the drawing.
- The road front of the building round the ship is as drawn. On 2026-12-26 the client chose the drawing over the extra arches and windows of the earlier study. Three openings are on the drawing: both ground floor passages of the right wing, and the first floor lobby end of the left wing. The ground floor lobby end below it is a full wall on the drawing (layer WALL1); the one above is a low parapet (layer P - WALL). The pipe shaft between the two ground floor windows of the left wing is closed by the plain outer wall, as drawn; it had a pierced screen until 2026-12-26.
- The plan draws no columns. The arcade columns are a proposal. They keep clear of every ramp and flight of steps.
- Open points in the drawing are listed in [plan-questions.md](plan-questions.md).

## Furnished rooms

One room of each kind on the plan is furnished, and all four treatment rooms for men. Other repeated rooms stay empty, and carry the same name when a visitor walks in. The furniture is a proposal, because the drawing shows only names, sizes, dining tables and bathroom fittings.

The titles on the plan mix English with Gujarati and Hindi words. They were read as follows:

| Title on the plan | Meaning |
| --- | --- |
| Upashray and Vihar Dham | A hall where travelling Jain monks or nuns stay, pray and teach |
| Sadhu Bhagwant, Sadhvi Bhagwant | Monks, nuns |
| Gochari | Food that monks and nuns collect as alms, eaten in the gochari room |
| Vaiyavach Kendra | A care room, where volunteers serve monks and nuns |
| Bhojnalay | Dining hall |
| Mohri | Wash-up area beside the kitchen |
| Gyan Shala | School for religious study |
| Vividhalakshi Hall | Multipurpose hall |
| OPD | Consulting room for outpatients |

- The rooms are in `src/carved/rooms/`. `kit.js` has the furniture, the palette and `room()`. `monks.js`, `dining.js`, `school.js`, `clinic.js` and `wellness.js` furnish the rooms.
- Each room gives its storey, its rectangle, where a visitor stands and what they look at. The Rooms list in the viewer is made from these.
- `names.json` holds the name of every room on the plan, for the label at the bottom left.
- Furniture takes no place in the light atlas (`light.js` lights it), so a change needs no new bake. It is drawn only near its room.
- `fixtures.js` finishes the small spaces behind doorways in every room, furnished or not: niches are closed cupboards, pipe shafts have service doors, and toilets and baths have fittings. `node tools/cells.mjs` finds these spaces; run it again after `plan.json` changes.
- `r.solid()` marks what people walk round. Keep doors clear. `node tools/room-plan.mjs` lists the doors, windows and lamps of a rectangle.
- `node tools/room.mjs <file.html> <prefix> all` takes a picture of every furnished room.

## The hall

- The hall has fewer, heavier pillars than the earlier scene. The outer rows carry the long beams, a ring of pillars stands round the main dome, and the nave is clear. `pillarPlan` in `src/carved/carve.mjs` sets their positions.
- Dome interiors and bracket figures are in `src/carved/temple-extra.js`. The seated figure of the small shrines is in `src/carved/idol.js`. These are placeholders for the sculptor's work.
- The spans have not been checked by an engineer.

## The ship and its deck

- The deck is at `DECK`, 7.65 m (25 ft 1 in), level with the roof terrace of the two-storey building. The hull, the rail and the trims follow it.
- The door in the hull is on the gate's centre line (`DOOR`), 2.4 m wide.
- The hull is built from solid layers. Each layer leaves out what the hall, the door and the deck opening need.
- The platform of the ship follows the walls (`P` in `src/carved/marble.js`), so the deck around it stays free. Only the open porch has a rail.
- There is no planting on the ship, at the client's request.
- The lamps of the earlier hall are removed. The new lamps burn paler, so the marble reads white indoors (`src/carved/marble.js`).

### The carved ship

On 2026-12-26 the client sent a reference picture and asked for its boat and its mountain. The mandir was to stay the same, 1 ft shorter and 1 ft narrower. Later that day the client had the mountain removed again, so the mandir stands on the deck.

- `src/carved/ship.js` gives the hull its carved arches and oars, the round medallion, the wave base and the raised stern. The flag of the picture was taken out at the client's request. The door, the stair and the deck level are as before.
- The picture is in white marble, and the ship was first coloured that way. On 2026-12-26 the client asked for the boat to take the colours of the whole project, so that it blends in. The shapes are unchanged.
- The picture has one swan at the bow. The bridge lands on the centre line there, so the model has a pair, one on either side of the bridge. From the side they read as one. The stern is in two halves for the same reason.

| Colour | Where on the ship | Where it comes from in the project |
| --- | --- | --- |
| White marble | Upper hull, arches, oar shafts, wave crests, swans | The mandir |
| Sandstone | Lower hull below the ledge, rim under the deck, oar blades | The carved bands of the buildings |
| Carved vine in a deeper sandstone | Frieze under the deck | The cornices of the buildings |
| Peacock green | Niches inside the arches, wave base | The doors |
| Indigo | Ground of the round medallion | The painted ceilings |
| Brass | Lion, scrolls, knobs, rims, the swans' crests and beaks | The lamps and finials |

The `ship-colours` check in `tests/architecture/choices.json` measures these colours on the finished model.

### The stair inside the ship

`src/carved/stair.js` is the staircase inside the ship. It has a walkway over the water, a door in the hull, two flights and a railed opening on the deck. The passage behind the door has a white marble ceiling.

- The curved wall and the parapet are single sheet faces. The handrails are tubes. Nothing is jointed along the curve.
- It has 48 risers of 15.9 cm. Nothing over the steps is lower than 2.1 m. `WELL.o1` sets how far the deck opening reaches over the upper flight, and `inWell` in `walk.js` repeats it. The stair is drawn for a deck of 8.16 m and scaled to `DECK` by `K`.
- `WELL` and `DOOR` in `carve.mjs` set its plan. `EDGE` is the curve of its outer wall, worked out from the ship's rail and hull.
- The hull layers, the walking rules (`stairY`, level `'stair'`) and the foot of the steps (`WELL.foot`) must stay in step with these.

### The lower mandir

The client asked for one more mandir inside the boat, and chose the inside of the hull. `src/carved/lower.js` draws it.

- It opens off the stair hall. The main gate, the ship's door and the doorway stand on one line. The doorway took the place of the picture that hung on that wall.
- The client then asked for it to take up as much of the boat as possible. It grew from 11 x 7.4 m to about 28.4 x 12.8 m (93 x 42 ft) at its longest and widest, and from 3.8 to 4.6 m (15 ft) high. It follows the curve of the hull, at least 37 cm inside it. Only the stair hall and the passage behind the ship's door are kept out of it.
- Two rows of five pillars carry arches and deep beams, with four corbelled domes between them. The carving is borrowed from the main temple.
- Three seated idols of white marble stand side by side on the left-hand wall as one walks in, as the client asked, and face east. The middle one is about 1.8 m (6 ft) high and the two beside it about 1.35 m (4 ft 5 in). They are the figure of the small shrines, enlarged. The client has not yet said which Tirthankaras they should be.
- `HOLD` in `carve.mjs` holds its outline and pillars. The hull is hollowed from it, and `inHold` in `walk.js` uses it for walking.
- Not designed yet: fresh air, drainage and waterproofing below the deck, a second way out, and the columns that carry the main temple above. An engineer has to check these.

The `lower-mandir` check in `tests/architecture/choices.json` measures it on the finished model.

## The main temple on the ship

`src/carved/marble.js` models the main temple, from the client's photograph. It stands on the deck. It has white marble, a ribbed spire, a stepped roof of bells, an arched porch and pink stone doors.

The numbers in the file are the first size, 24.14 × 9.44 m over the platform. `SLIM` takes 1 ft off the length and the width, about the middle, which gives 23.835 × 9.135 m. Heights are unchanged, and the murti is not scaled.

The earlier temple's code still runs. `add()` in `src/base/temple.js` draws only the sanctum figure (`drawn`). The obstacles, the floor heights and the roof group are replaced in `marble.js`.

## The bridge and the roof terrace

- `src/carved/bridge.js` joins the bow and the stern to the roof terrace, on the ship's centre line. The swans stand on either side of it at the bow, and the halves of the stern at the other end.
- The roof, the bridge and the deck share one walking mode, `gallery === 'top'`. `aboard` and `onBridge` in `carve.mjs` define it.
- `src/carved/terrace.js` holds the roof terrace. It has nine small shrines, an open marble walk and stone benches. The whole terrace is one open floor, patterned like the courtyard.
- The shrines stand where the client asked: six along the back, three on the left wing, and none on the right wing, which stays empty. They were first drawn at 9 × 6 ft (2.743 × 1.829 m). `BIG` (1.5) enlarges them to 13.5 × 9 ft. `TALL` (1.4) raises their walls and spires. Each stands on a mound of rough black rock in red-brown mortar, 5 ft (1.524 m) high (`ROCK5`), with a slab of white marble on top (`BASE5` is the top of the slab) and eight steps of 18.6 cm (`STEPS`), as the client asked.
- The boulders of each mound are large, in two rows, and stand in a circle about 19 ft across, cut only where the steps come in. The client asked for this shape. On the left wing the circle is full. In the back row its back half is flattened (`moundOf(true)`), because the railing is 74 cm behind the slab.
- The left wing's row and its benches stand 1 ft further west than before (`SETBACK`), at the client's request.
- `BIG` and `TALL` leave the mound and the steps alone, so the climb stays easy. Everything above the slab grows.
- The stair and lift rooms (`roofRoom`) stand where the plan draws the staircases, on both buildings. The terrace is drawn from its own floor up and raised as one piece by `lift`.
- `terrace.free` holds the terrace's walking rules.
- The roof loads have not been checked by an engineer: the marble, the spires, the nine rock mounds and the tree with its earth.

### The Rayan tree

The client asked for a Rayan tree (khirni, *Manilkara hexandra*), which is sacred at Palitana, on the roof terrace. `src/carved/rayan.js` draws it on the left of the left lift and staircase. `RAYAN` sets its place (x -20.55, z -14.45) and the kerb's radius (1.95 m).

- It stands about 10.3 m (34 ft) above the roof. The client asked for 3 ft, then 5 ft, more than the first 7.9 m. `GROW` sets the height and `WIDE` the spread. The kerb keeps its size.
- It has a gnarled trunk, a crown of leaf whorls with yellow fruit, and red petals on the earth.
- A round sandstone kerb about 4 m across holds the earth. A brass railing on it reaches about 1.2 m above the roof, and a visitor can walk all round.
- It is the one exception to having no planting on the roofs.
- The depth of its soil is only drawn. No planter, drainage, waterproofing or root barrier has been designed.

The `rayan-tree` check in `tests/architecture/choices.json` measures it on the finished model.

## Courtyard floor

`src/carved/court-floor.glsl` draws the courtyard and the roof terrace floor. The floor is 90 cm ivory marble in two soft tones, with rose diamonds on the corners and a lotus in every third tile. The roof terraces, the deck and the mandir share the courtyard's floor.

The client asked for slightly darker tiles. The courtyard floor, the gallery floors and the garden's flagstones are drawn at 0.78 of their marble's brightness. The last two are set in `festival.js`.

It is a surface pattern, so a change to it needs no new light bake.

## Colour, flowers and cloth

`src/carved/festival.js` holds the decoration that sits on top of the architecture. It takes no place in the light atlas, so it can change without a new bake.

- Paint is a pattern in the surface's shader. Set `material.userData.paint` to shader text. `paintable` in `carve.mjs` adds it. The text can change the colour, set `gild` for gold leaf, or set `ground` for the hollows of a carving.
- Painted parts: the ceilings and gilded bands of the hall, the gallery doors and tiled dado, the forecourt rangoli and the fields around the site. The walls and pillars of the temple stay white.
- Garlands hang on both gates, the porch and the nine shrines. Some court trees are gulmohar. Date palms line the road.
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
| `DECK` 7.65 (m), equal to `LEVELS[2]` | `src/carved/carve.mjs` | The hull, rail and trims; the `raise` edits in `build.mjs`; the copy in `walkthrough/render/tour.py`. |
| `DOOR` (x = `GATE`, half 1.2 m) | `src/carved/carve.mjs` | The stair door in the hull and the deck opening. |
| `WELL`, `EDGE` | `src/carved/carve.mjs` | `stair.js`, the hull layers, `stairY`, and `WELL.foot`. |
| Name plate 16 × 4 ft | The `gate(...)` call in `src/carved/carve.mjs` | `src/carved/gate.js`. |
| `BIG` 1.5, `TALL` 1.4 | `src/carved/terrace.js` | Shrine size and height. |
| `HEAD` .82 | `walkthrough/tools/murti.py` | The murti's image in `assets/murti/`. |
| `DROP` .5 | `src/carved/murti.js` | The murti's height. |
| `LM_SIZE` 4096 or 5120 | `src/base/lightmap.js`, `build.mjs` | The atlas. Changing it needs a re-bake. |
| Settle gap 6 mm | `src/carved/settle.js` | Box faces that would coincide. |
| `LEVELS` 0, .45, 4.05, 7.65, 11.25 (m) | `src/carved/carve.mjs` | `building.js`, `terrace.js`, `walk.js`, the first-floor view in `build.mjs` and `render/tour.py`, and `tests/building.mjs`. |

## Assets and licences

- The materials and the sky are from Poly Haven. Poly Haven assets are CC0. The sources are the marble, the white plaster, the grass ground, the oak planks, the clean asphalt, the shrub (`shrub_03`, which gives `plant.gltf`, `plant.bin`, `plant.jpg` and `alpha.jpg`) and the sky (`kloppenheim_06_puresky`). `tools/finishes.py` downloads them.
- The carvings, the normal maps, the murti and the light atlas are generated by the tools and the bake.
- The client supplied the source drawings and seven reference images. The PDF and zip are in `reference/client/`, which is not in git.
- The murti's source picture, `assets/murti/source.png`, is the client's picture. Its rights, and the origin of `assets/plan.png`, have not been confirmed for publication in this public repository.

## Known gaps

- Not checked by an engineer: the spans, and the roof and terrace loads. These include the Rayan tree with its earth and the nine rock mounds (about 5 ft high) on the roof.
- The soil depth of the Rayan tree is only drawn. Whether the roof can carry it and keep water out is not designed.
- Not checked for accessibility, fire safety or ritual suitability.
- Placeholder figures: the dome interiors and bracket figures (`src/carved/temple-extra.js`), and the seated figure of the small shrines (`src/carved/idol.js`). Both wait for the sculptor's work.
- The murti is not drawn in `walkthrough/render/tour.py` yet. Add its images before the next 360 render.
- The 360 views are not rendered for the current design. `walkthrough/assets/panoramas/` is empty. Run `pnpm tour` before `pnpm build:tour` can embed them (see [workflow.md](workflow.md#final-quality)).
- The viewer's notes do not yet credit the Poly Haven materials by name.
