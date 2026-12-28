# Design

The design of the current study, the dimensions it uses, the constants that must stay in step, the asset licences and the known gaps. Dimensions in the code are in metres. The brief uses feet, so both are given where they matter. The build is in [architecture.md](architecture.md).

## The brief and its limits

The client's drawing marks a 150 × 60 ft reservation for a Jain Derasar. The site is in Moti Khakhar, Kutch. The Hindu temple, the accommodation façades, the elevations, the finishes, the circulation and the ornament are speculative. This is a visual study. The architecture has not been checked for structure, accessibility, fire safety or ritual suitability.

The current design is built on two facts from the drawing: a Jain Derasar on a 150 × 60 ft plot, and a water body at the centre of the second court. The rest of the design is speculative, as above.

The buildings follow the architect's floor plans. The ship, its temple, the gates and the roof terrace are design changes made since, at the client's request. The edits to the earlier scene are in `walkthrough/src/carved/carve.mjs`.

## Site and footprint

- The plot is 45.72 × 18.288 m (150 × 60 ft). `W` and `D` in `walkthrough/build.mjs` set it.
- The ship rests on a mountain of black rock on the reservation. The client had the lake round it taken out, with its rim, lotuses, floating lamps and fountains; the ground there is paved like the rest. The `no-lake` check guards this. The pool of the garden court is on the drawing and stays; its mirror is `src/carved/lake.js`.
- The garden court is 94 ft 3 in (28.7 m) square, as drawn (`src/carved/site.js`). It has the drawn diagonal walks, the central water body, two raised beds and the planted edges. Steps lead into it where the walks meet the passages: from the north, the west and the east. Eleven stone benches stand in it: three face the water, and the eight the client asked for stand along the walks. Two planter strips with benches stand in the passages beside it.
- The rear boundary wall follows the sloping site line (`backLine` in `src/carved/carve.mjs`).
- The main gate stands at `GATE` (16.2 m along the road wall). The original was at 30 m. The wall opening, the forecourt, the garden beds and the walking rules follow it. A second gate stands at x = 64 m. Both gates are drawn by `src/carved/gate.js` with the same clear way through, and each has a name plate of 16 × 4 ft (4.8768 × 1.2192 m). The same file draws the Trust Office plate, a board of 2.66 × 1.16 m between the two carved columns at x = 58.46 m. It covers the arch over the passage to the office.
- `src/carved/gate.js` also draws the entrance to the dining hall from the east, facing the garden building. The client asked for the design of the outer gates there, so it has the same carved pink piers, elephant band, arch, cornice, canopies and marigolds at .55 of the size, and a plate that reads Bhojanshala. This plate and the Trust Office plate carry the trust's name in one line at the top and Paras Vatika below it (`trustLine`). The opening keeps its size: 3 m between the piers. `DINING` in `src/carved/building.js` sets its place.
- The second road gate is a torana after the client's reference picture (`torana` in `src/carved/gate.js`): four carved pillars, a tall scalloped arch between two lower ones, green eaves, carved parapets, a medallion over each side arch and a lotus crest. It is about 15.4 m wide instead of 9.25 m, so the road wall opens further there and people can walk through the side arches too. The middle passage kept its size, 5.15 x 6.52 m. The client then asked for the middle roof and the name plate to be 2 ft wider (`MORE`), so this plate is 18 x 4 ft, with the trust's name in one line, no vine, and under it the client's own line in place of the place's name: Paras Vatika Na Sankul Na Sampurna Mukhya Data. It has no garlands, so that the arches show. The `torana` check guards it.
- The columns round the common lobby stand in one straight line on all floors (`IN_LINE` in `src/carved/building.js`). On the ground floor they come down to the ground beside the steps.
- The second road gate stands again at the entrance of the garden building's common lobby, in the middle of its open front and level with the corner pillars, at three quarters of the size (`LOBBY_GATE` in `src/carved/gate.js`). It faces the inner road and has the same plate. The tulsi planter stays in the centre of the lobby. The information board, the bins and the potted plants at the front moved inside.
- The main gate's plate has the trust's name in one small line, PARAS VATIKA in the middle in the smallest letters and the client's own line below, larger: Vaiyavach Kendra, Upashray Ane Vihar Dham Sankul Na Mukhya Data. The plate over the ship's door has three lines in the same order of sizes: the trust's name in one line in middle-sized letters, PARAS VATIKA in the smallest and Jinalay Mandir Na Mukhya Data in the biggest. That gate has an outer pillar on each side, so its sides run straight down from the block that carries the plate (`src/carved/stair.js`).
- Both road gates carry the ship's peacock green, indigo and brass as bands in their white mouldings, at the client's request; the main gate has them on the canopies and the crest too (`gate` in `src/carved/gate.js`).
- The open lawn at the west end is marked as the public plot, at the client's request: a name plate on a pole reads Sarvajanik Plot on both sides (`PLOT` in `src/carved/gate.js`). The drawing does not name this lawn or show a boundary for the plot.
- The trees and flower rings in the garden beds are placed by hand in `src/carved/site.js`.

## Buildings round the ship

The walls, doors, windows, staircases, lifts, balconies and ducts are read from the architect's drawing. `src/carved/plan.json` holds them in metres, floor by floor. `src/carved/building.js` draws them, and `src/carved/walk.js` uses the same numbers for the walking rules, so what is drawn and what can be walked always agree.

- The building round the ship has two storeys. The garden building has three. The client asked for the lower building.
- The levels are `LEVELS` in `src/carved/building.js`: ground floor .45 m, then 4.05, 7.65 and 11.25 m. Each storey is 3.6 m, with a 15 cm slab and 3.45 m clear height, except in the block below.
- At the client's request, the block between the ship and the garden building (trust office, dining hall, kitchen) has storeys of 15 ft (4.572 m) and 4.422 m clear height. It runs from x = 45.72 m (44.88 m behind z = -19.7) to 60.16 m. `RAISED` in `src/carved/building.js` sets it.
- The ground floor stays at .45 m. The block's first floor is at 5.022 m and its roof at 9.594 m, which is .972 m and 1.944 m above the floors beside it.
- Steps 5 m wide with brass handrails join the levels: 6 risers of 16.2 cm on the first floor from the lobby. Railings run along the rest of the edge. The client had the steps to the block's roof removed, so nothing leads up there now. Maintenance needs a way up, which is not designed.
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

- The deck is at `DECK`, 7.65 m (25 ft 1 in), level with the roof terrace of the two-storey building (the 15 ft block's roof is higher). The hull, the rail and the trims follow it.
- The door in the hull is on the gate's centre line (`DOOR`), 2.4 m wide and 3.06 m (10 ft) high. It was 2.3 m high until the client asked for a taller one. Its stone frame stands in front of the hull's scalloped ledge, about 5.2 m (17 ft) high to its cornice, with a lintel 5.2 m and a cornice 5.4 m wide (`LINTEL` and `CROWN` in `stair.js`), and carries the main gate's name plate over the opening, drawn longer, 4 m wide (`trustPlate` in `src/carved/gate.js`). The garland between the two lamp pillars hangs nearly straight, so the plate is seen from the road.
- The hull is built from solid layers. Each layer leaves out what the hall, the door and the deck opening need.
- The platform of the ship follows the walls (`P` in `src/carved/marble.js`), so the deck around it stays free. Only the open porch has a rail.
- There is no planting on the ship, at the client's request.
- The lamps of the earlier hall are removed. The new lamps burn paler, so the marble reads white indoors (`src/carved/marble.js`).

### The carved ship

On 2026-12-26 the client sent a reference picture and asked for its boat and its mountain. The mandir was to stay the same, 1 ft shorter and 1 ft narrower. Later that day the client had the mountain removed again, so the mandir stands on the deck.

- `src/carved/ship.js` gives the hull its carved arches, the round medallion and the raised stern, and the mountain it rests on. The flag of the picture was taken out at the client's request. The door, the stair and the deck level are as before.
- The picture is in white marble, and the ship was first coloured that way. On 2026-12-26 the client asked for the boat to take the colours of the whole project, so that it blends in. The shapes are unchanged.
- The picture has a swan at the bow. The model had a pair, and the client had them removed, so the bow is plain, with the rail running round it. The client also asked for open space at the front of the boat: the bow is .8 m shorter than the first one (`BOW` in `src/carved/carve.mjs`), so about 2 m is open between it and the block. The stern is in two halves, one on either side of its bridge.

| Colour | Where on the ship | Where it comes from in the project |
| --- | --- | --- |
| White marble | Upper hull, arches | The mandir |
| Sandstone | Lower hull below the ledge, rim under the deck | The carved bands of the buildings |
| Carved vine in a deeper sandstone | Frieze under the deck | The cornices of the buildings |
| Peacock green | Niches inside the arches | The doors |
| Indigo | Ground of the round medallion | The painted ceilings |
| Brass | Lion, scrolls, knobs, rims | The lamps and finials |
| Black rock | The mountain under the hull | The hill under the left wing's shrines |

The `ship-colours` check in `tests/architecture/choices.json` measures these colours on the finished model.

The ship rests on a mountain of bare black rock, at the client's request. It took the place of the carved waves of the first design and shares its rock with the hill on the roof (`crag` in `src/carved/hill.js`). The client had it made twice as high as at first, had the carved oars taken out, and asked for large boulders instead of small stones. They are about 0.7 to 3 m across. The client then had it raised by 5 ft (1.524 m). Along the sides the rock is now about 5.2 m high and covers the scalloped ledge and the feet of the arches. At the bow and the stern it rises to about 7 m, just under the deck. It stays low beside the entrance, so the door frame and the name plate stand free. At the stern it spreads out, and at the bow it stays under the deck, so the open space in front of the boat remains. The boat, the deck level and the door did not move. Visitors can walk up to the foot of the rock (`onMountain` in `src/carved/ship.js`).

### The stair inside the ship

`src/carved/stair.js` is the staircase inside the ship. It has steps and a landing, a door in the hull, two flights and a railed opening on the deck. The passage behind the door has a white marble ceiling.

- The curved wall and the parapet are single sheet faces. The handrails are tubes. Nothing is jointed along the curve.
- It has 48 risers of 15.9 cm. Nothing over the steps is lower than 2.1 m. `WELL.o1` sets how far the deck opening reaches over the upper flight, and `inWell` in `walk.js` repeats it. The stair is drawn for a deck of 8.16 m and scaled to `DECK` by `K`.
- `WELL` and `DOOR` in `carve.mjs` set its plan. `EDGE` is the curve of its outer wall, worked out from the ship's rail and hull.
- The hull layers, the walking rules (`stairY`, level `'stair'`) and the foot of the steps (`WELL.foot`) must stay in step with these.

### The lower mandir

The client asked for one more mandir inside the boat, and chose the inside of the hull. `src/carved/lower.js` draws it.

- It opens off the stair hall. The main gate, the ship's door and the doorway stand on one line. The doorway took the place of the picture that hung on that wall.
- The client then asked for it to take up as much of the boat as possible. It grew from 11 x 7.4 m to about 28.4 x 12.8 m (93 x 42 ft) at its longest and widest, and from 3.8 to 4.6 m (15 ft) high. It follows the curve of the hull, at least 37 cm inside it. Only the stair hall and the passage behind the ship's door are kept out of it.
- Two rows of five pillars carry arches and deep beams, with four corbelled domes between them. The carving is borrowed from the main temple.
- Three seated idols of white marble stand side by side on the left-hand wall as one walks in, as the client asked, and face east. The two beside the middle one are about 1.35 m (4 ft 5 in) high. They and the two on the side walls are the figure of the small shrines, enlarged. The client has not yet said which Tirthankaras they should be.
- The middle one is Adinath in crown and gold ornaments, after the client's picture, about 2.1 m (7 ft) high with its cushion and crown. `tools/adinath.py` turns `assets/adinath/source.png` into a colour image, an outline and a depth map, as `tools/murti.py` does for the main temple, and `src/carved/adinath.js` draws it with a ring of light behind the crown. It carries the picture's own light, so the light bake leaves it out.
- The client then asked for idols on both sides of the three. Two on each side were tried first; the client chose one on each side, five idols in all. Each is about 1.2 m (4 ft) high and stands on its own pedestal against the side wall. They took the place of the carved flower panels there.
- `HOLD` in `carve.mjs` holds its outline, its pillars and the places of the two side idols. The hull is hollowed from it, and `inHold` in `walk.js` uses it for walking.
- Not designed yet: fresh air, drainage and waterproofing below the deck, a second way out, and the columns that carry the main temple above. An engineer has to check these.

The `lower-mandir` check in `tests/architecture/choices.json` measures it on the finished model.

## The main temple on the ship

`src/carved/marble.js` models the main temple, from the client's photograph. It stands on the deck. It has white marble, a ribbed spire, a stepped roof of bells, an arched porch and pink stone doors. The client asked for the spire and the two stepped roofs to be 5 ft (1.524 m) taller. `TALLER` sets it. The walls below keep their height. An engineer has to check the added weight on the deck.

The numbers in the file are the first size, 24.14 × 9.44 m over the platform. `SLIM` takes 1 ft off the length and the width, about the middle, which gives 23.835 × 9.135 m. Heights are unchanged, and the murti is not scaled.

The earlier temple's code still runs. `add()` in `src/base/temple.js` draws only the sanctum figure (`drawn`). The obstacles, the floor heights and the roof group are replaced in `marble.js`.

## The bridge and the roof terrace

- `src/carved/bridge.js` joins the stern to the roof terrace, on the ship's centre line, between the two halves of the stern. The client had the bridge at the bow removed when the block behind it grew taller, and the ship's rail now closes the bow. The deck is reached by the stern bridge and the ship's stair.
- The roof, the bridge and the deck share one walking mode, `gallery === 'top'`. `aboard` and `onBridge` in `src/carved/walk.js` define it.
- `src/carved/terrace.js` holds the roof terrace. It has nine small shrines, an open marble walk and stone benches. The whole terrace is one open floor, patterned like the courtyard.
- The shrines stand where the client asked: six along the back, three on the left wing, and none on the right wing, which stays empty. They were first drawn at 9 × 6 ft (2.743 × 1.829 m). `BIG` (1.5) enlarges them to 13.5 × 9 ft. `TALL` (1.4) raises their walls and spires. The six at the back stand 5 ft (1.524 m) above the roof (`LOW`) on mounds of rough black rock in red-brown mortar. The three on the left wing stand 9 ft (2.743 m) above it (`HIGH`), on one hill of black rock. Each has a slab of white marble on top (`BASE5` is the top of the slab) and steps of about 18 cm: eight at the back, fifteen on the left wing.
- The boulders of each mound are large, in two rows, and stand in a circle about 19 ft across, cut only where the steps come in. The client asked for this shape. The back half is flattened (`moundOf(true)`), because the railing is 74 cm behind the slab.
- `src/carved/hill.js` draws the hill under the left wing's three shrines, after the client's picture: black rock cliffs, a craggy top, a grey path and loose stones. Trees, bushes, green ground and brown rock were tried and changed at the client's request. It replaced three black mounds. The client then had it raised by 4 ft, with the shrines in the middle of it and rock in front of them too. The hill meets each slab at 9 ft and rises to about 15 ft in two knolls behind the shrines. It runs forward on both sides of the steps and south into the corner of the roof. The shrines went up but did not move on the plan. Their steps are longer, and their benches moved east, clear of the hill. Nobody can walk on the hill, but there is a way past it along the west railing and round the Rayan tree.
- The hill is a shape only. An engineer must decide how it is built (a light hollow shell is the usual way), and design its weight on the roof, waterproofing and drainage.
- The two columns beside the trust office's board have the same width and their bases, carved panels and caps at the same heights (`PAIR` and `cornerPier` in `src/carved/building.js`), as the client asked.
- The left wing's row stands 1 ft further west than before (`SETBACK`), at the client's request.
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
- Garlands hang on the main gate, the porch and the nine shrines. Some court trees are gulmohar. Date palms line the road.
- The pool of the garden court has jets and lotus. The jets do not move, because the viewer draws only when the view changes.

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
| `W` 45.72, `D` 18.288 (m) | `walkthrough/build.mjs` | The 150 × 60 ft reservation, `basin` in `site.js`. |
| `GATE` 16.2 (m) | `src/carved/carve.mjs` | `gate.js`, wall opening, forecourt and beds in `site.js`, walking rules, the ship's door, portholes, floor medallions and street trees. |
| `DECK` 7.65 (m), equal to `LEVELS[2]` | `src/carved/carve.mjs` | The hull, rail and trims; the `raise` edits in `build.mjs`; the copy in `walkthrough/render/tour.py`. |
| `DOOR` (x = `GATE`, half 1.2 m) | `src/carved/carve.mjs` | The stair door in the hull and the deck opening. |
| `WELL`, `EDGE` | `src/carved/carve.mjs` | `stair.js`, the hull layers, `stairY`, and `WELL.foot`. |
| Name plates, 16 × 4 ft and 18 × 4 ft | The `gate(...)` call in `src/carved/carve.mjs`, and `W` and `H` in `torana` | `src/carved/gate.js`. |
| `BIG` 1.5, `TALL` 1.4 | `src/carved/terrace.js` | Shrine size and height. |
| `HEAD` .82 | `walkthrough/tools/murti.py` | The murti's image in `assets/murti/`. |
| `DROP` .5 | `src/carved/murti.js` | The murti's height. |
| `LM_SIZE` 4096 or 5120 | `src/base/lightmap.js`, `build.mjs` | The atlas. Changing it needs a re-bake. |
| `LM_TEXEL` .102 (m) | `build.mjs` (.1 in `src/base/lightmap.js`) | The atlas. Changing it needs a re-bake. |
| `RAISED` (15 ft block) | `src/carved/building.js` | `raised` in `tests/architecture/rules.json`; the x range of the taller storey in `src/carved/rooms/light.js`. |
| Settle gap 6 mm | `src/carved/settle.js` | Box faces that would coincide. |
| `LEVELS` .45, 4.05, 7.65, 11.25 (m) | `src/carved/building.js` | `terrace.js`, `walk.js`, the first-floor view in `build.mjs` and `render/tour.py`, and `tests/building.mjs`. |

## Assets and licences

- The materials and the sky are from Poly Haven. Poly Haven assets are CC0. The sources are the marble, the white plaster, the grass ground, the oak planks, the clean asphalt, the shrub (`shrub_03`, which gives `plant.gltf`, `plant.bin`, `plant.jpg` and `alpha.jpg`) and the sky (`kloppenheim_06_puresky`). `tools/finishes.py` downloads them.
- The carvings, the normal maps, the murti and the light atlas are generated by the tools and the bake.
- The client supplied the source drawings and seven reference images. The PDF and zip are in `reference/client/`, which is not in git.
- The murti's source picture, `assets/murti/source.png`, is the client's picture. Its rights, and the origin of `assets/plan.png`, have not been confirmed for publication in this public repository. The same goes for `assets/adinath/source.png`, which is cut from a video still the client sent.

## Known gaps

- Not checked by an engineer: the spans, and the roof and terrace loads. These include the Rayan tree with its earth and the nine rock mounds (about 5 ft high) on the roof.
- The soil depth of the Rayan tree is only drawn. Whether the roof can carry it and keep water out is not designed.
- Not checked by an engineer: the columns and walls of the 15 ft block, the opening about 10 m wide at its change of level, where no columns are drawn, and its steps.
- A wheelchair cannot reach the raised first floor or roof of that block. There is no lift or ramp up its steps.
- Not checked for accessibility, fire safety or ritual suitability.
- Placeholder figures: the dome interiors and bracket figures (`src/carved/temple-extra.js`), and the seated figure of the small shrines (`src/carved/idol.js`). Both wait for the sculptor's work.
- The murti is not drawn in `walkthrough/render/tour.py` yet. Add its images before the next 360 render.
- The 360 views are not rendered for the current design. `walkthrough/assets/panoramas/` is empty. Run `pnpm tour` before `pnpm build:tour` can embed them (see [workflow.md](workflow.md#final-quality)).
- The viewer's notes do not yet credit the Poly Haven materials by name.
