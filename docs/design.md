# Design

The design of the current study, the dimensions it uses, the constants that must stay in step, the asset licences and the known gaps. Dimensions in the code are in metres. The brief uses feet, so both are given where they matter. The build is in [architecture.md](architecture.md).

## The brief and its limits

The client's drawing marks a 150 × 60 ft reservation for a Jain Derasar. The site is in Moti Khakhar, Kutch. The Hindu temple, the accommodation façades, the elevations, the finishes, the circulation and the ornament are speculative. This is a visual study. The architecture has not been checked for structure, accessibility, fire safety or ritual suitability.

The current design is built on two facts from the drawing: a Jain Derasar on a 150 × 60 ft plot, and a water body at the centre of the second court. The rest of the design is speculative, as above.

The buildings follow the architect's floor plans. The ship, its temple, the gates and the roof terrace are design changes made since, at the client's request. The edits to the earlier scene are in `walkthrough/src/carved/carve.mjs`.

## Site and footprint

- The plot is 45.72 × 18.288 m (150 × 60 ft). `W` and `D` in `walkthrough/build.mjs` set it.
- The ship stands in a lake that fills the reservation, with a stone rim, lotuses, floating lamps and fountains (`src/carved/ship.js` and `src/carved/festival.js`). The client had the lake taken out for a mountain of black rock, and on 2026-12-28 asked for it back after the walkthrough film. The `ship-lake` check guards it. The pool of the garden court is on the drawing. `src/carved/lake.js` draws the mirror in both.
- The garden court is 94 ft 3 in (28.7 m) square, as drawn (`src/carved/site.js`). It has the drawn diagonal walks, the central water body, two raised beds and the planted edges. Steps lead into it where the walks meet the passages: from the north, the west and the east. Eleven stone benches stand in it: three face the water, and the eight the client asked for stand along the walks. Two planter strips with benches stand in the passages beside it.
- The rear boundary wall follows the sloping site line (`backLine` in `src/carved/carve.mjs`).
- The main gate stands at `ROAD_GATE` (22.91 m along the road wall), 6 ft (1.829 m) to the right of the door of the ship, seen from the road. The client had it pushed there on 2026-12-29, in steps of 2, 1, 1 and 2 ft, and wanted the staircase and everything else to stay, so the forecourt, the rangoli and the garden beds keep the line of the door, `GATE` (21.08 m). Before that the gate was in line with the door. The original was at 30 m. It moved with the door each time the client moved that: from 16.2 m to 19.68 m, and on 2026-12-29 first to 31.28 m and then to 21.08 m, the middle of the ship. The wall opening and the walking rules follow it. A second gate stands at x = 64 m. Both gates are drawn by `src/carved/gate.js`. The client found the main gate too big and had it made 16 ft wide in all in place of 28 ft 6 in, and then 22 ft (6.706 m), columns and cornice included. Its columns are 2.5 ft wide now, the clear way through is about 16 ft in place of 17 ft 5 in, and the height of the arch stayed at 6.5 m. Its name plate was 16 × 4 ft and is 19 × 4 ft since the top was made wider. The same file draws the Trust Office plate, a board of 2.66 × 1.16 m between the two carved columns at x = 58.46 m. It covers the arch over the passage to the office.
- `src/carved/gate.js` also draws the entrance to the dining hall from the east, facing the garden building. The client asked for the design of the outer gates there, so it has the same carved pink piers, elephant band, arch, cornice, canopies and marigolds at .55 of the size, and a plate that reads Bhojanshala. This plate and the Trust Office plate carry the trust's name in one line at the top and Paras Vatika below it (`trustLine`). The opening keeps its size: 3 m between the piers. `DINING` in `src/carved/building.js` sets its place.
- The second road gate (`torana` in `src/carved/gate.js`) has three arches, a tall one between two lower ones. It first followed the client's reference picture, with eight-sided pillars, sloping eaves, medallions and a lotus crest. The client then asked for the design of the main gate on it, so it has the same pink piers with carved panels over a band of elephants, white mouldings, flat cornice, cusped arches, stepped canopies, stepped crest with a kalash, and marigolds. The outer piers have .68 of the height. It is about 15.2 m wide, so the road wall opens further there and people can walk through the side arches too. The middle passage has the size the main gate's had before that was made narrower, 5.15 x 6.52 m. The client had asked for the middle roof and the name plate to be 2 ft wider (`MORE`), so this plate is 18 x 4 ft, with the trust's name in one line, no vine, and under it the client's own line in place of the place's name: Paras Vatika Na Sankul Na Sampurna Mukhya Data. The `torana` check guards it.
- The columns round the common lobby stand in one straight line on all floors (`IN_LINE` in `src/carved/building.js`). On the ground floor they come down to the ground beside the steps.
- The second road gate stands again at the entrance of the garden building's common lobby, in the middle of its open front and level with the corner pillars, at three quarters of the size (`LOBBY_GATE` in `src/carved/gate.js`). It faces the inner road. Its plate has three lines of the client's own: the trust's name, PARAS VATIKA in the smallest letters, and Ayurvedic Welfare Center in the largest. The client wanted no blue here, so all its painted bands are maroon (`maroonM`) where the road gate has indigo too. The tulsi planter stays in the centre of the lobby. The information board, the bins and the potted plants at the front moved inside.
- On 2026-12-29 the client tried a round stone ring as the main gate, first at 6.52 m and then at 15 ft clear height, and then had the older gate put back: carved pink piers, maroon and indigo bands, stepped canopies and marigold garlands. The `gates` and `gate-colours` checks guard this.
- The pillars of the main gate are 2.5 x 2.5 ft (.762 m) in plan, as the client asked; they were .74 x 1.38 m and then 2 x 2 ft. The way between them stays 16 ft. The client then had the top made wider: 25 ft (7.62 m) in place of 22 ft, with a name plate of 19 x 4 ft (5.791 x 1.219 m) in place of 16 x 4 ft. The pillars did not move for it, so the top reaches about 1 ft 10 in past each pillar, and the pavilions with the elephants stand further out than the pillars. All four sides carry the same panels. The cornice, the plate and the elephants keep their depth, so stepped brackets carry them out to the front, the back and the outer side. The second gate keeps its deeper piers. An engineer must check pillars this slim. The `gates` check guards the size.
- Two small elephants stand on top of the main gate, one in the pavilion on each pier, and look out to the road, at the client's request. Half of each stands out in front of the pavilion's posts, as the client asked; the feet stay on the pier. They are the dressed elephants of the bridge, about 1.19 m high since the gate was made narrower (`src/carved/figurehead.js`). The `gate-elephants` check guards this.
- A marble plate that reads PARAS VATIKA hangs on the road wall on either side of both road gates (`src/carved/yard.js`), after the client's picture. The `wall-plates` check guards it.
- The main gate's plate has the trust's name in one small line, PARAS VATIKA in the middle in the smallest letters and the client's own line below, larger: Vaiyavach Kendra, Upashray Ane Vihar Dham Sankul Na Mukhya Data. The plate over the ship's door has three lines in the same order of sizes: the trust's name in one line in middle-sized letters, PARAS VATIKA in the smallest and Adinath Jinalay Mandir Na Mukhya Data in the biggest. That gate has an outer pillar on each side, so its sides run straight down from the block that carries the plate (`src/carved/stair.js`).
- Both road gates carry maroon, the ship's indigo and brass as bands in their white mouldings, at the client's request. The maroon took the place of a peacock green, which the client had taken out everywhere: doors, window frames, the rangoli, painted motifs and the things in the rooms are maroon too, and the elephants' green trim is indigo; both gates have maroon on the canopies, the cornice and the crest too.
- The open lawn at the west end is marked as the public plot, at the client's request: a name plate on a pole reads Sarvajanik Plot on both sides (`PLOT` in `src/carved/gate.js`). The drawing does not name this lawn or show a boundary for the plot. Its trees stand along the inside of the compound wall, on the road, the west and the back, and the middle is open lawn, as the client asked. The `plot-trees` check guards this. After a picture from the client, woven mats with low tables and stone lanterns stand in the shade of the row by the road, and the trunks are painted maroon and white (`src/carved/yard.js`, `plot-seats` check). No people are drawn.
- A simple car gate stands in the road wall of the public plot, in line with its name plate, at the client's request (end of `src/carved/gate.js`). Two plain maroon metal leaves close an opening of about 5 m between the wall's own posts, and a short paved drive leads in from the road. It is drawn shut, so walk mode does not pass through it. The drawing does not show this gate. The `plot-car-gate` check guards it.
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

### The dress of the façades

On 2026-12-29 the client asked for the exterior to be designed from generated pictures, in the theme of the project, and for the model to follow them. The brief, the pictures and the artwork are in the git-ignored `reference/exterior/`. They were made with GPT-6.3 Astra from screenshots of the model, so that every wall and opening stayed where the plan has it. `src/carved/facade.js` draws the result. The idea: the ship has come into harbour, and the two buildings are the carved street of that harbour.

- The ground storey is faced with coursed pink sandstone, 2.4 cm thick, cut round every opening.
- Full windows are jharokhas: two colonnettes, a cusped arch with a lotus vine, a pierced apron, a sill and a sloping eave on brackets. Small windows have a small cusped frame.
- Each open balcony has one wide cusped arch of pierced stone between two slim columns. The arches of the galleries wear the same lace.
- Blank walls between two pilasters carry a tree of life in pink stone under a cusped arch. The stair towers carry the tree on a square slab.
- The painted band of lotuses, triangles and gold runs along every floor, along the parapet and under the coping of the compound wall. Round the common lobby it is maroon, because the client wants no blue there.
- A bracketed cornice runs under the parapet, and every post of the parapet has a white lotus with a brass kalash.
- Every third post of the compound wall has a brass lantern in place of its finial. A footpath of pink stone, 1.5 m wide, runs along the road wall and stops at the gates.
- `dress` and `arcadeSide` in `building.js` record the faces and bays (`FACES`, `BAYS`), and `facade.js` hangs everything on them. It moves no wall and takes no place in the light atlas, so a change needs no new bake.
- The `facade-dress` check counts the pieces and looks through the middle of the windows and doors, to make sure that none is covered.
- The eaves, brackets and stone facing are not checked by an engineer, and the drawing does not show them.

## Furnished rooms

Every room on the plan is furnished, and so are the lobbies and passages. The Rooms list in the viewer has one room of each kind, and all four treatment rooms for men. The furniture is a proposal, because the drawing shows only names, sizes, dining tables and bathroom fittings.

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

- The rooms are in `src/carved/rooms/`. `kit.js` has the furniture, the palette and `room()`. `monks.js`, `dining.js`, `school.js`, `clinic.js` and `wellness.js` furnish one room of each kind.
- On 2026-12-29 the client asked for interiors in every room, lobby and passage, drawn first as pictures (made with GPT-6.3 Astra) and then built to match them. The pictures and the painted panels are kept in `reference/interiors/`, which is not in git. `tools/interiors.py` turns the panels into the files in `assets/finishes/`.
- All rooms share one set: white marble dado between pink sandstone rails, a band of inlaid diamonds, a carved cornice with a line of warm light, a ceiling with ribs, a floor border, brass lamps and teak. Colours are maroon, indigo, gold and cream. Rooms of monks and nuns stay plain. `shell.js` lays this out in every room from `plan.json`.
- `pieces.js` holds the pieces that many rooms use, such as benches, palms, rugs and mural frames. `repeats.js` furnishes the rooms that repeat (guest rooms, consulting rooms, gochari rooms, offices) and the lobbies and passages.
- Shells and repeated rooms are `lazy`: their pieces are made when a visitor comes near.
- The last pass of `post.js` makes the light a little golden indoors. The marble floor takes part of its light from the lamps (`lamps` in `kind()`), because the bake is older than the interiors.
- Each room gives its storey, its rectangle, where a visitor stands and what they look at. The Rooms list in the viewer is made from these.
- `names.json` holds the name of every room on the plan, for the label at the bottom left.
- Furniture takes no place in the light atlas (`light.js` lights it), so a change needs no new bake. It is drawn only near its room.
- On 2026-12-29 the client agreed to change the shapes of the furniture, the marigolds and the grass, because the plain boxes were the largest gap to a real photograph. Places, sizes and counts stay as they were.
- Shaped parts are made in `kit.js`: `limb` (a bent or tapered leg, rail or arm), `board` and `lipped` (a board or table top with a rounded edge), `cushion`, `shell` (a moulded seat), `spun` (a turned part) and `blade` (a leaf). `r.shape(key, make, material, x, height, z)` makes a shape once and repeats it. Phones get fewer points.
- Pieces of one kind are never set out quite alike. `r.luck(x,z)` gives a small turn and shift that is always the same at the same place.
- The 24 tables of the dining hall stand in the model twice. `building.js` keeps plain boxes for the bake, and `dining.js` draws the shaped tables and chairs that visitors see at the same places. `light.js` takes the boxes out when the page starts.
- `fixtures.js` finishes the small spaces behind doorways in every room, furnished or not: niches are closed cupboards, pipe shafts have service doors, and toilets and baths have fittings. `node tools/cells.mjs` finds these spaces; run it again after `plan.json` changes.
- `r.solid()` marks what people walk round. Keep doors clear. `node tools/room-plan.mjs` lists the doors, windows and lamps of a rectangle.
- `node tools/room.mjs <file.html> <prefix> all` takes a picture of every furnished room.

## The hall

- The hall has fewer, heavier pillars than the earlier scene. The outer rows carry the long beams, a ring of pillars stands round the main dome, and the nave is clear. `pillarPlan` in `src/carved/carve.mjs` sets their positions.
- Dome interiors and bracket figures are in `src/carved/temple-extra.js`. The seated figure of the small shrines is in `src/carved/idol.js`. These are placeholders for the sculptor's work.
- The spans have not been checked by an engineer.

## The ship and its deck

- The client had the whole ship pushed back towards its stern by 2 ft and then by 2 ft more (`SHIP`, 1.22 m), for more open space in front of the bow. Everything on it and in it moved along, and so did the main gate, which was in line with the ship's door then. The lake, the roof end of the bridge and the buildings stayed. The stern now stands about .5 m over the west edge of the 150 x 60 ft reservation, trims included, high above the rim of the lake. The `ship-footprint` and `bow-elephant` checks guard this.
- On 2026-12-29 the client had the whole ship lifted onto a rock, first by 10 ft, then by 15 ft, and later the same day by 10 ft again (`RISE`, 3.048 m). The mountain follows the hull at the top and the lake outline at the foot. The rock first followed a photograph of a cliff. The client then gave a picture of dark weathered boulders and asked for it to stand out from the boat by 1 ft, then for the whole rock to go 1 ft further out, and then as far out as possible without covering the lake. Its outline is now a rounded rectangle in the lake (`SHORE` in `src/carved/hill.js`) that leaves about half a metre of water along the sides and room for the fountains in the corners. The client then gave a picture of the mountain as one warm sandstone carving, which took the place of the boulders and the grass in them, and asked for it to be as close to the picture as possible (`src/carved/hill.js`): crags of cut stone, four mandirs with ribbed spires and flags, broad trees, a gateway, and a path on which pilgrims walk. The generated procession and mountain landscape form a continuous band. `walkthrough/tools/pilgrimage.mjs` compiles the two images into colour, surface normals and a height field for the mesh. As seen from the entrance, the carved gateway is to the left of the door and the four mandirs rise to its right. The sides that the picture does not show repeat the long row. The two falls of water and the rows of jets along the sides are gone, and the lake is dark green, as in the picture; the crowns of jets in the corners stay. Only the ledge under the frame of the ship's door goes further out. The figures are part of the illustrated relief. The `carved-mountain` check guards the carving. The ship itself did not change. The `ship-rock` and `deck-level` checks guard this.
- `DECK`, 7.65 m (25 ft 1 in), is the height of the deck over the foot of the ship. The deck itself is at `DECKTOP`, 10.7 m, 10 ft over the roof terrace of the two-storey building. The hull, the rail and the trims follow it. The rail round the deck is 1.35 m (4 ft 5 in) high to the top of its handrail; the client had it made 1 ft higher. The rail of the bridge keeps its height. The `ship-rail` check guards this.
- The door in the hull (`DOOR`) was straight behind the main gate, as the client asked, until the client had the gate alone pushed 6 ft to the right. On 2026-12-29 the client had it moved towards the bow, and then to the middle of the ship, with the main gate and the staircase outside. The door of the lower mandir (`ENTRY`) is right behind it, so one walks straight into the hall. The foot of the stair to the deck lies between the two, on the side towards the bow. One pillar of the hall stands about 2.4 m behind the door, a little to the right. The `hull-door` check guards the place. The door is 2.4 m wide and 3.06 m (10 ft) high. It was 2.3 m high until the client asked for a taller one. Its stone frame stands in front of the hull's scalloped ledge, about 5.2 m (17 ft) high to its cornice, with a lintel 5.2 m and a cornice 5.4 m wide (`LINTEL` and `CROWN` in `stair.js`), and carries the main gate's name plate over the opening, drawn longer, 4 m wide (`trustPlate` in `src/carved/gate.js`). Nothing stands between the main gate and the staircase, so the way to the door is open and the plate is seen from the road. The garden bed beside the forecourt starts behind the door.
- The hull is built from solid layers. Each layer leaves out what the hall, the rooms, the door, the stair and the deck opening need.
- The platform of the ship follows the walls (`P` in `src/carved/marble.js`), so the deck around it stays free. Only the open porch has a rail. On 2026-12-29 the client had the wide steps on the left and right of the porch removed. The rail runs on there without a gap, and people enter by the front steps or the side gates. The `mandir-porch-sides` check guards this.
- There is no planting on the ship, at the client's request.
- The lamps of the earlier hall are removed. The new lamps burn paler, so the marble reads white indoors (`src/carved/marble.js`).

### The outside of the ship

On 2026-12-28 the client asked for the first boat again, as it is in the walkthrough film, with everything on the deck and inside the hull left as it was. It took the place of the white marble boat and of the rock mountain, both made after a reference picture. Those are kept at the git tag `v3`. The rock that came back on 2026-12-29 is only a base under this boat.

- `src/carved/ship.js` draws it: teak planks, gilded strakes with carved vine and elephants, two rows of portholes with brass rims, a painted eye on each side of both ends, a stem at each end, and a pair of curled horns at the stern, beside the bridge. The painting on the planks is in `src/carved/festival.js`: oxblood at the water, a row of white and red teeth, and a band of gold lotuses on indigo.
- The bands stop at the stone frame of the door, which is larger than in the film because the client had it made taller for the name plate. The two portholes nearest to it are left out for the same reason.
- The client asked for open space at the front of the boat, so the bow is still .8 m shorter than the first one (`BOW` in `src/carved/carve.mjs`). Below the rail about 2 m is open between it and the block.
- An elephant stands on the bow, after a photograph from the client. The client had the pair of horns beside it taken out, because they hid it: its head is thrown back, its trunk curls up over the brow, and it wears a crown and a breastplate that tapers down over the tip of the hull (`src/carved/figurehead.js`). `tools/figurehead.mjs` sculpts its skin as one surface and writes `assets/figurehead/skin.json`; the anatomy follows photographs of Asian elephants. The client asked for it a little bigger, so it is drawn at 1.2 times its first size. The figure is about 3.95 m above the deck and is a placeholder for the sculptor's work. An engineer must check how it is fixed to the bow. The rail runs round the bow and passes through its chest. The `bow-elephant` check guards it.
- The mandir is 1 ft shorter and 1 ft narrower than the first one, at the client's request.
- The `ship-colours`, `horns` and `ship-lake` checks in `tests/architecture/choices.json` measure all this on the finished model.
- The floor of the lower mandir and of its rooms is about 38 cm above the water. The hull stands in the lake, and its waterproofing has not been designed; an engineer must do so.

### The stair inside the ship

`src/carved/stair.js` holds the way in and the staircase: the door in the hull, the passage behind it with a white marble ceiling, and the stair along the hull. The stair starts beside the ship's door.

- On 2026-12-29 the client had the opening in the deck moved from the bow to the place beside the porch of the main mandir, where the wide steps of the porch had been. Then the client had the door moved to the middle of the ship. A straight stair from there to the bow would come out through the hull, so the stair is folded.
- The first flight has 14 risers and runs along the hull towards the bow. After a landing, 14 more risers go on in the same lane to a landing at the bow. There one turns round and walks back on the level, over the rooms and over the first landing. The last 16 risers go up along the ship's railing, towards the bow, and reach the deck beside the porch.
- On 2026-12-29 the client had the last flight curved to follow the ship's railing, then had its opening pushed 2 m and one more foot towards the stern and turned round, so that one comes out facing the bow. Before that one came out facing the stern, and the second flight lay in the lane beside the first. The `stair-on-railing` check guards the curve and that no strip of deck is left between the opening and the railing.
- The first two flights are 6 ft (1.83 m) wide between the walls, less the handrails. The client chose a last flight 5 ft (1.52 m) wide, to leave room for the passage beside it, which is 1.5 m wide at its tightest.
- The stair is closed off from the mandir and from the rooms by walls, as the client asked on 2026-12-28. The `stair-passage` check guards this, the width and the place of the first step, 1.55 m from the middle of the door.
- It has 44 risers of 15.9 cm and treads of 28 cm (28.6 cm on the middle line of the curved flight). Nothing over the steps is lower than 2.1 m, but the ceiling over the first landing is only just that high, because the passage lies over it. The upper level has a low ceiling, so its lamps are on the walls. An architect must check the flights against the local building rules.
- The opening in the deck is about 4.3 x 1.5 m, open towards the bow. The ship's own railing guards it along the hull; a slim brass railing guards the other side and the closed end (`stairwell-railing`). The inlaid flower before the front steps of the mandir stayed where it was.
- `BOWSTAIR` in `carve.mjs` holds its sizes, `BOWSTAIR.well` the curved flight, and `inner`, `outer` and `upper` in `HOLD` its walls and the floor of the passage. The hull layers, the drawing and the walking rules read them from there. In the walking rules `aloft` tells whether the walker is on the stair past its first flight, `over` whether they are on the passage that lies over the first flight, and the level `'top'` takes over on the last flight. An engineer must check the opening in the deck and the floor of the passage.

### The staircase outside

On 2026-12-29 the client asked for a staircase from the forecourt to the ship's door. `src/carved/approach.js` draws it and `APPROACH` in `carve.mjs` holds its sizes.

- One curved flight of 20 risers comes down from the sill of the door, as the client asked with a picture. It starts towards the main gate and turns 55 degrees towards the bow, so that one turns to the right on the way up. It first went down along the ship, with a landing halfway, and then straight from a landing before the door. The client had that landing taken out and the flight pushed back to the ship, and then asked for the staircase to be as short as possible. That made it 4.75 m (15 ft 7 in) long; it was 6.44 m, with 24 risers. The client then asked for 17 ft, so it is 5.18 m long now, and last for the curve; the 17 ft run along the middle of the steps. People walk past it on either side, but no car can drive in through the main gate. It covers part of the rangoli in the forecourt.
- It climbs 3.7 m (12 ft). The risers are 18.5 cm and the treads 27.3 cm along the middle, about 23 cm at the inner railing and 32 cm at the outer one. Rules for public buildings often ask for lower risers and deeper treads, so the architect must confirm them. The clear width between the railings is 6 ft (1.83 m), as the client asked.
- Its look follows a picture from the client: white marble steps with flowers in coloured stone laid into every riser, a railing of black iron scrolls with gold leaves, and a wooden handrail that ends in a scroll. The first step is wider than the flight and round at both ends. The `stair-look` check guards it.
- The upper half of the flight is open below, over the lake and the walk beside it. In the viewer one walks round the foot of the stair, not under it.
- Two lamp pillars with garlands stood between the gate and the stair. The client had them taken out, and the `open-forecourt` check keeps the place clear. The gate keeps its own garlands.
- The `outside-stair` check guards it. Its structure has not been designed; an engineer must do so.

### The lower mandir

The client asked for one more mandir inside the boat, and chose the inside of the hull. `src/carved/lower.js` draws it.

- The client asked for a new layout that keeps the idols where they were, on the left as one walks in, puts two rooms on the opposite side, and wastes no space. The stair and the door were free to move. Seven layouts were drawn and the client chose the sixth. The shoe room and the store of the first drawings were left out at the client's request, so that the idols have the space.
- The hall is about 20.2 x 12.8 m (66 x 42 ft) and 4.6 m (15 ft) high. Its idols' end mirrors itself about the ship's middle line. From its door to the rooms it is 1.75 m (5 ft 9 in) less deep, because the stair runs between that wall and the hull. One walks in from the ship's door in the middle of the long side and has the idols on the left.
- Two rows of four pillars carry arches and deep beams, with three corbelled domes between them. The carving is borrowed from the main temple.
- Two rooms lie at the bow end, about 49 square metres (525 sq ft) each by their outlines. For a while on 2026-12-29 the south one was the way in from the ship's door; since the door moved to the middle of the ship both are rooms again. They were about 30 and then 33 before the stair left the bow and they took its place. The south room lost a strip to the second lane of the stair. Each has a double door from the hall. The gate of the south room is on the middle line of the ship, 1.9 m wide with a gable, and faces the main murti. The wall between the rooms moved 1.35 m to the north for it, and the open floor of the smaller room is about 32 square metres. The door of the north room is 1.4 m wide. What the rooms are for is not decided, so both are finished but empty. The `ship-rooms` check guards them.
- Seven idols stand at the west end, each after a picture the client sent and in the order the client gave, from the left as one faces them. The gilded archer is on the left side wall. Five are on the back wall: Nakoda Bhairav, the goddess under seven serpent hoods, the guru under the painted arch, the standing murti with the dog, and Saraswati. The same guru on his white throne is on the right side wall. The client asked for a symmetrical design in the colours of the project. An early row of five with maroon backs was turned down for three on the back wall and two on each side; later the client asked for five on the back wall again and chose Nakoda Bhairav and Saraswati to join the three. The west end is a chancel that mirrors itself about the hall's axis. It was 6.74 m wide; in the chosen layout it is 9.7 m (32 ft) at the idols and opens out with the hull to the full width of the hall.
- The client then asked for clear space between all seven and a better layout. The client then had the three on the back wall joined: they stand side by side and touch, on one altar under one wide frame. With five on the wall the client asked for a gap of 1 ft between them and for the entire wall to be used: the gaps are 30 to 37 cm, and the altar runs from wall to wall. The client then asked for the main murti to have a mandap of its own. It stands on the altar on a plinth, with four carved pillars, cusped arches and a stepped roof. The other four stand two and two in lower frames beside it. The gaps next to the main murti are about 2 ft, because the pillars stand there; the other two are still about 1 ft. The two on the sides stand in shrines of their own (`niches` in `HOLD`), with open floor round them. They were turned 45 degrees to the hall for a while; the client asked for them flat against the wall. A murti made from a picture looks right only from near its front, so these two look stretched from the entrance and right from before them. The frames are white marble with sandstone backs, each side murti has one small lamp, and a lotus is inlaid in the floor.
- The middle one is a seated guru in a yellow robe, on a lotus, with a marble throne and a painted gold arch behind him. The client sent the picture and asked for it in the main spot, where Adinath in crown and ornaments stood before. It is about 2.39 m (7 ft 10 in) high with its slab and arch; the seated figure alone is about 1.6 m on its lotus. `tools/guru.py` turns `assets/guru/source.png` into two layers, the arch and the figure, each with a colour image, an outline and a depth map, and `src/carved/murtis.js` draws them. They carry the picture's own light, so the light bake leaves them out. The files of the earlier Adinath stay in `assets/adinath/` with `tools/adinath.py`, and the model does not load them.
- The murti with the dog has four arms, a sword and a trident and looks like Bhairav; it is 1.65 m (5 ft 5 in) high. Nakoda Bhairav is about 1.34 m (4 ft 5 in) high on a marble plinth, because the picture is cut off below his seat. The two beside the middle one are 1.65 m (5 ft 5 in) high.
- The client asked for two more places and then sent their pictures: a gilded archer, about 1.3 m (4 ft 3 in) high, and Saraswati with the veena, about 1.5 m (4 ft 11 in). `tools/archer.py` and `tools/saraswati.py` make them. The archer's picture stops at the crown and a seller's label covers his waist, so the top of the crown is modelled and the gold is carried across the label.
- The client asked for sharper and more realistic murtis. `tools/layers.py` makes each picture larger with Real-ESRGAN, up to 2304 px high, and adds the small forms of the face, hands and folds to the depth with Depth Anything V2. Both run on this computer, and the top of the file says how to set them up. `polished` in `src/carved/murtis.js` adds soft shade and a shine that moves as one walks past. The enlargement draws fine detail that a small photo does not hold, so a larger photo is always better.
- `tools/bhairav.py`, `tools/nakoda.py`, `tools/padmavati.py` and `tools/guru.py` (with `WHITE=1` for the white throne) make them, and `tools/layers.py` holds what they share.
- `HOLD` in `carve.mjs` holds its outline, its rooms, its pillars and the places of the two shrines on the side walls. The hull is hollowed from it, and `inHold` in `walk.js` uses it for walking.
- Not designed yet: fresh air, drainage and waterproofing below the deck, a second way out, and the columns that carry the main temple above. An engineer has to check these.

The `lower-mandir` check in `tests/architecture/choices.json` measures it on the finished model.

## The main temple on the ship

`src/carved/marble.js` models the main temple, from the client's photograph. It stands on the deck. It has white marble, a ribbed spire, a stepped roof of bells, an arched porch and pink stone doors. The client asked for the spire and the two stepped roofs to be 5 ft (1.524 m) taller. `TALLER` sets it. The walls below keep their height. An engineer has to check the added weight on the deck.

Each long side of the hall has one gate in its middle (`SIDE_GATE` in `src/carved/dvara.js`), 5 ft (1.524 m) wide and 2.4 m high. The client first asked for one wide gate in place of two narrower doors and the column between them; it was 2.47 m wide until the client asked for 5 ft only. Both gates are closed, as the doors were: the wall behind them is solid. The `mandir-side-gates` check guards this.

The client then asked for steps in front of both side gates, like those in front of the porch (`GATE_STEPS` in `src/carved/marble.js`): three steps up from the deck to the edge of the platform, 2.03 m wide between two side walls with rosettes. With the side walls they are as wide as the carved frame of the gate. They leave about 2.1 m (7 ft) to walk between them and the pillars at the edge of the ship. The `mandir-side-steps` check guards this.

All the gates of the main mandir follow a photograph of a carved temple door that the client sent, in the colours of this project: the two side gates, the front door and the way into the sanctum. `dvara` in `src/carved/dvara.js` draws them. A band of vines runs round the opening. On each side stands a pillar of small niches with dancers, on a guardian under an arch of leaves. The lintel has a seated figure in its middle, and over the eave stands a crest of nine small shrines with a brass pot. The leaves first had sunk lotus panels, studs, a pierced brass lattice, two rings and a bolt. After a second picture from the client (Tree doors) they are rose stone with a brass tree of life that grows across both leaves, an elephant and scrolls under it, a cusped arch over it and a long handle on each (`treeOf`). The front door stands open and wears the same leaves. The sanctum has the frame only, so that the idol is seen from the hall. The side gates had a threshold with a round lotus step between two lion faces. The steps took its place, and the lion faces now stand at the front ends of their side walls. The figures are placeholders for the sculptor's work. They are lit live and take no place in the light atlas; `dvaraLight` gives them the tone of the baked marble. The `mandir-gate-design` check guards this.

A porch stands over each side gate, at the client's request (`SIDE_PORCH`). It has two pillars only, 3.6 m apart. They stand at the edge of the ship, over two posts of its rail, because the client wanted as much room to walk as there is. A cusped arch joins them, after the client's photograph, and one at each end spans the deck to the wall. People walk below it on the whole width of the deck, about 3.2 m, and about 2.1 m in front of the steps of the gate. The eaves and the parapet of the mandir run on round the porch, with a small stepped roof on top and a painted ceiling below. The gates behind are still closed. An engineer has to check the load of the pillars on the deck. The `mandir-side-porches` check guards this.

Two elephants stand at the front steps, one on either side, to welcome the people, at the client's request. They are the dressed elephants of the bridge (`src/carved/figurehead.js`) at a larger size, about 3.07 m (10 ft) high to the top of the trunk, on plinths of .5 m (they were 3 ft lower until the client asked for bigger ones), and look towards the bow, where people come up onto the deck. The steps stay free over their whole width. The `welcome-elephants` check guards this.

The front wall behind the porch has one door, in the middle, and it stands open. The client had the closed door on either side of it removed. They were carving on a solid wall, so no way in was lost. The carved niches of the other walls run on in their place. The `mandir-front-door` check guards this.

The room under the spire is narrower than the hall, by about 2.1 m. The client had it made as wide as the hall, saw it, and asked for the smaller room back. The `mandir-back-room` check guards this.

The room holds five murtis: three on the back wall and one on each side wall. The wall between it and the hall has three carved doors, one for each murti of the back wall, at the client's request (`TRIO` in `marble.js`). The main murti stays in the middle. The client asked for it to be bigger: it is 1.1 times its first size, 3.05 m high with its surround (`BIG` in `murti.js`; it was 1.2 until the client allowed a slightly smaller one for a better altar wall), and the ceiling of the room is raised by .68 m to the roof slab. The client chose the two on the sides from photographs: on the visitor's left a white Parshvanath under a gilt hood of nine serpents with two attendants, on the right a black Jina with a gold crown before a carved black arch. Both are sculpted by `tools/side-murtis.py` and not made from the photographs, and they carry their light in their colours, so they need no bake. The client then asked that their faces look straight at the visitor, so each figure turns 28 degrees on its throne towards the middle of the room, while the thrones stay in line. The `mandir-side-murtis` check guards them. To make room, the side walls became thinner from the inside, .3 m instead of .8 m; the outside did not change. The middle door became 1.84 m wide instead of 2.52 m and later 1.7 m, the side doors are 1.07 m wide, and the side doors took the place of two carved panels. One carved pillar stands between the middle door and each side door (`TRIO.one`), because the client did not want two that touch; the side doors moved towards the middle for it. The client then asked to see all three murtis from the middle of the hall. The lines of sight spread behind the doors, so the side murtis stand further out than their doors (`TRIO.murti`). The client wanted all three in one line, so they stand before one flat wall, with the fronts of their thrones and altars level. The main murti is deeper, so its picture stands in a recess of that wall. The rail before it is straight and low. The `mandir-murtis-in-line` check guards this. The wall with the doors is .45 m thick instead of .85 m. The flat wall first stood 2.2 m before the end of the room (`TRIO.fore`), so that the side murtis showed whole from the middle of the hall. The client did not want to lose the space behind it, so it now stands .87 m before the end, of which the recess takes .84 m. About 2.5 m of floor is left between the rail and the doors. All three murtis show whole from just inside the front door of the hall; from its middle the pillars of the doors hide about a third of each side one, which the client accepted. The `mandir-murtis-back` check guards the place. An engineer has to check that wall too. The `mandir-murtis-from-hall` check guards the view. The two pairs of round pillars in the hall moved .5 m towards the side walls, so that nothing hides the doors. The `mandir-door-pillars` check guards this. An engineer has to check the thinner walls under the spire. The `mandir-three-murtis` check guards this.

The client asked for the shrine of the white Parshvanath once more on both side walls. Each stands in the middle of the free part of its wall, in the place of two carved vase panels, with the same gadi, arch, eave, diyas and lamps. Its altar is .8 m deep instead of .96, so that the way through the side doors stays free. The two figures look straight into the room. They use the sculpture file of the first one (`sculpture` in `murti.js`). The `mandir-five-murtis` check guards this.

The altar wall is one design. The client found the first one badly shaped: the side shrines were flat boards, their seats stood out over the middle altar, and the wall panels were cut off behind them. Now one altar runs from wall to wall with a low pierced rail before it. The main murti sits in a recess between two pillars, under a cornice with a crest of gables. Each side murti has its own shrine: a pedestal, a gadi, two small pillars with a cusped arch before a pink wall, a gilt halo and an eave. The client had the spires over the small shrines taken off. The murtis sit back in the wall, and the sides of their bodies are plain marble instead of the drawn-out edge of the picture. The panels on the side walls end before the altar. The `mandir-altar-wall` check guards this.

The numbers in the file are the first size, 24.14 × 9.44 m over the platform. `SLIM` takes 1 ft off the length and the width, about the middle, which gives 23.835 × 9.135 m. Heights are unchanged, and the murti is not scaled.

The earlier temple's code still runs. `add()` in `src/base/temple.js` draws only the sanctum figure (`drawn`). The obstacles, the floor heights and the roof group are replaced in `marble.js`.

## The bridge and the roof terrace

- `src/carved/bridge.js` joins the stern to the roof terrace, on the ship's centre line, between the two halves of the stern. Since the ship stands on its rock it is a flight of 19 steps up from the roof (26 while the rock was 15 ft high), as the client chose (`BRIDGE` in `carve.mjs`). The client had the bridge at the bow removed when the block behind it grew taller, and the ship's rail now closes the bow. The deck is reached by the stern bridge and the ship's stair.
- The roof, the bridge and the deck share one walking mode, `gallery === 'top'`. `aboard` and `onBridge` in `src/carved/walk.js` define it.
- `src/carved/terrace.js` holds the roof terrace. It has nine small shrines, an open marble walk and stone benches. The whole terrace is one open floor, patterned like the courtyard.
- The insides of both mandirs follow pictures made for this project in `reference/interiors/concepts/` (`mandir-deck`, `mandir-lower`), at the client's request. The walls, friezes and elephants are white carved marble with thin gilt lines and an inlaid band of maroon and indigo stones. The end walls of the hall on the deck, which were bare, carry the same panels as its long sides, and its front door has a carved frame inside. In both mandirs hang brass lamps with bowls of lit glass, and small lamps stand on the walls. The lower mandir has gilt edges on its arches, rings on its pillars, a strip of warm light under its ceiling and maroon walls with gilt lotuses behind the idols. The floor inside both is all white marble with the rose lozenges. The pieces are in `src/carved/marble.js` and `src/carved/lower.js`, the painted bands in `src/carved/festival.js`. The `mandir-interiors` check guards them.
- A partition stands between the two murtis in each frame beside the main murti of the lower mandir, at the client's request: a slim carved marble wall with a foot and a capital, so that each murti has a niche of its own (`DIVIDE` in `src/carved/lower.js`, `murti-partitions` check).
- The ceiling of the hall in the main mandir is carved in white marble after the client's photograph of an old temple ceiling (`src/carved/hall-ceiling.js`). From the middle outwards: a stepped pendant of cusped cups, 26 ribbed shells, 28 hanging flowers, 16 fans of small shells, 16 figures on brackets, two courses of sunk panels and a frieze of 96 small seated figures. The client then asked for the entire ceiling to be carved, with no tiles, so leaf scrolls, lotuses and two borders fill the flat part and a cove of leaves runs along the top of the walls. It took the place of a lotus of petals with coloured light and hangs under the old stone shell. Its shader works out the light from the two lamps of the hall, so it needs no bake. The figures are sculpted by `tools/vidyadevi.py` into `assets/vidyadevi/`. They are placeholders for the sculptor's work and do not name a goddess. The weight has not been checked by an engineer. The `hall-ceiling` check guards it.
- The lift room and the staircase room beside it, near the Rayan tree, each carry a plate that reads LIFT ROOM over the door, as the client asked for both (`liftPlate` in `src/carved/terrace.js`). The `lift-room-plates` check guards it.
- The shrines stand where the client asked: six along the back, three on the left wing, and none on the right wing, which stays empty. The client had all the rock under them taken out: the mounds of the back row and the hill of the left wing. All nine now stand at one height, on a carved base of 60 cm (`PLINTH`) with three steps. The `no-shrine-rock` check guards this.
- Their design follows the client's photograph (`smallShrine` in `src/carved/terrace.js`). Each has a sanctum under a cluster of coursed spires with a ribbed crown, a gilt pot and a flag. An open porch stands on the front and on either side, with six carved pillars, cusped arches and a deep flat eave. Above the eaves are a pierced parapet, an elephant on each outer corner and a pierced gable over each porch. A miniature shrine stands in each front corner. The base is 5.7 m wide and 4.3 m deep, and the shrine is about 11 m high. The colours are those of the main mandir: white marble, pink stone and brass. The `shrine-design` check guards this.
- Because of the 60 cm base a wheelchair user cannot enter a shrine without a ramp. The study does not show one.
- The two columns beside the trust office's board have the same width and their bases, carved panels and caps at the same heights (`PAIR` and `cornerPier` in `src/carved/building.js`), as the client asked.
- The main mandir and the nine shrines carry the same flag, after the client's photograph (`banner` in `src/carved/marble.js`): a brass staff with collars and a square fluted cap, a chain with a bell at each corner, and a long red and white dhwaja that hangs from an arm. It is embroidered with a flower, the crescent, the swastika with four dots and a lamp. The photograph also shows letters that cannot be read, so they are left out. The `temple-flags` check guards this.
- The left wing's row stands 1 ft further west than before (`SETBACK`), at the client's request.
- Two elephants stand on top of the bridge's posts at the roof end, one on either side, at the client's request (end of `src/carved/figurehead.js`). They have the head and the crown of the one on the bow, with a cloth on the back and anklets. Each is about 1.2 m high and stands on a carved pier of 1.27 m, which takes the place of the post and its lamp. The same tool sculpts them. The `bridge-elephants` check guards them. An engineer must include them in the loads and design how they are fixed, since they stand above head height beside a walkway.
- The stair and lift rooms (`roofRoom`) stand where the plan draws the staircases, on both buildings. The terrace is drawn from its own floor up and raised as one piece by `lift`.
- The client asked for a roof over every lift and staircase: first a stepped pyramid, then a house roof that does not look like the mandir. `houseRoof` in `src/carved/terrace.js` draws two slopes of clay tiles in the rust of the floors, a ridge along the longer side, deep eaves with a white edge, and plain gable ends with a wooden vent. After a picture from the client (Roof silhouettes) a narrow scalloped edge of terracotta hangs from the eaves and gables (`lace` and `gableLace`; `roof-edges` check). There are twelve: six lift rooms and six staircase rooms. An engineer has to check their weight on the rooms.
- Every staircase room has a doorway onto the free roof beside its top step, and a railing before the drop next to that step. The architect's drawing has no sheet of the roof, so the places of these doorways are a design choice. Four of them are not in the middle of a side (`ROOF_DOORS` in `src/carved/terrace.js`), all on the garden building. One opened into the roof's railing, 34 cm away, and now opens beside its lift. Three were half covered by the lift room before them. The `roof-doors` check guards this.
- `terrace.free` holds the terrace's walking rules.
- The roof loads have not been checked by an engineer: the marble, the nine shrines with their spires, and the tree with its earth.

### Pieces after the client's pictures of 2026-12-29

The client picked these from a set of concept pictures. Each has a check in `choices.json`.

- Ship windows: a broad brass ring with studs and an engraved lotus on all 24 portholes (`src/carved/pools.js`, `ship-windows`).
- Porthole sundial: five round windows in the hull wall of the stair, with pale splayed rims and pools of sunlight on both walls (`src/carved/stair.js`, `stair-windows`). They took the place of the carved panels on that wall. They stand at eye level of the steps, so they do not line up with the portholes outside, which stand in two level rows. This is open: windows that really let in the sun need openings of their own in the hull. The pools do not move.
- Stairwell lantern: the rail round the stair's opening in the deck was pierced marble screens with soft light inside. The client had it taken out on 2026-12-29, because its pillars took too much room, for a slim brass railing (`stairwell-railing`).
- Flower at landfall: the medallion in the deck is a compass of petals, the longest towards the porch (`src/carved/site.js`, `deck-flower`). The hall keeps the round mandala.
- Three pools of light: a hidden warm lamp for each door of the sanctum (`src/carved/marble.js`, `sanctum-lights`).
- White marble light: inside both mandirs the shader lifts the baked light towards that of a well-lit hall (`inMandir` in `src/carved/carve.mjs`), because the film curve draws white stone as grey at the strength of the lamps. It needs no bake. When the light does not fit the model, the even light that stands in for it is warm white as well (`evenLight` in `src/base/baked.js`).
- Donation chest: a painted bhandar after the client's picture, 1.45 m long, on the middle line of the hall on the deck, just outside the circle and before the doors of the sanctum (`src/carved/murti.js`, made by `tools/bhandar.py`, check `bhandar`). At the client's request its lid has a silver plate with a slit for the money.
- Moon garden: white flowers along the walks of the garden court and round its trees, wine-red leaves behind them (`moon-garden`). The marigolds and pink flowers of the court are gone; the red flowering trees stay.

### The river floor

The passage on the roof between the row of small mandirs and the ship has a floor of glass mosaic after the client's picture: a river in blues and white with gold lines, and a white lotus in every bend. It is painted on the marble by the shader (`RIVER` in `src/carved/festival.js`), so it needs no picture file. The client then asked for it on the passage before the left row of small mandirs too (`SIDE_RIVER`): a second panel with its own border. Marble eggs stand on the railing beside it and three brass bowls between the mandirs (`src/carved/terrace.js`). The `roof-river` check guards it.

### The Rayan tree

The client asked for a Rayan tree (khirni, *Manilkara hexandra*), which is sacred at Palitana, on the roof terrace. `src/carved/rayan.js` draws it on the left of the left lift and staircase. `RAYAN` sets its place (x -20.55, z -14.45) and the kerb's radius (1.95 m). After a picture from the client the railing is made of gilded vines with leaves, the kerb has lotus panels, and a ring of golden lotuses is laid in the floor round it (`tree-railing` check).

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
- Painted parts: the ceilings of the porches, the gilded bands of the hall, the gallery doors and tiled dado, the forecourt rangoli and the fields around the site. The walls and pillars of the temple stay white.
- Garlands hang on the main gate, the porch and the nine shrines. Some court trees are gulmohar. Date palms line the road.
- The pool of the garden court has jets and lotus. The jets do not move, because the viewer draws only when the view changes.

## Carving, figures and the murti

- The stone reliefs (vase, lotus and petal carvings) come from `tools/relief-base.py`, then `tools/relief.py`. `relief.py` overrides the Surat carvings of the same name. The relief images are in `assets/relief/`.
- The main murti is made from the client's picture. `tools/murti.py` turns `assets/murti/source.png` into a colour image, an outline and a depth map. `HEAD` (.82) sets the size of the head against the body. Run it with `uv run --with opencv-python-headless --with numpy tools/murti.py`.
- `src/carved/murti.js` builds the murti with its altar, two standing lamps and a rail. `DROP` (.5) sets how low it sits.
- The altars follow a photograph from the client: plain white marble fronts of flat slabs under a moulded top (`altarFront` in `src/carved/marble.js`). The altars in the ship are 4 ft (1.219 m) high. Every murti has a gadi on it, a seat of white marble with a gilt band of vines (`murtiSlab` with `bold`).
- Under every murti lies a carved marble slab (`murtiSlab` in `src/carved/marble.js`): a foot, a band of vines, a gilt line, a row of lotus petals and a plain top. Upstairs it is a platform that shows from the hall, as the client asked: .34 m high under the main murti and .30 m under the side ones, in brighter marble with a gilt band. It is cut from the height of the altars, and only the main murti stands higher for it, by 6 cm. The rail before it is 9 cm lower. The seats in the roof shrines have the same vines in white marble.
- The murti carries the picture's own light (`MeshBasicMaterial`, not tone-mapped), so the light bake leaves it out.

## Light and materials

- The light is baked. The sun direction is therefore fixed. There is no sun toggle. The bake is described in [architecture.md](architecture.md#baked-light).
- The sky is the Poly Haven HDRI `kloppenheim_06_puresky`.
- Surfaces use Poly Haven materials and sets made for this project. The first ones are in `tools/finishes.py`, the full sets (colour, normal, and one map for occlusion, roughness and metal) in `tools/surfaces.py`. Sources are under [assets and licences](#assets-and-licences).
- The aim is a real place filmed on a good camera. White marble is honed, so its floors reflect softly and never like a mirror. Marble in the sun must not glow. Gold and brass are metal and take their look from what they reflect.
- The ship's planks look up the sun's shadow 14 cm off the wood (`lapped` in `carve.mjs`). The shade that one plank throws on the next is too narrow for the shadow map and showed as dark scallops.
- The last step of the picture (`base/post.js`) adds a gentle S-curve and a little colour, more of both inside the rooms. Room walls are warm cream, the stone floors are mid-toned and reflect what stands on them, and the wood is dark and polished. The look targets were bright marble and rooms with real depth, not even brightness.
- Rooms are lit by lamps that are balanced most of the way to white, as a camera would do it, so painted walls read as light cream.
- Lamps and oil lamps glow a little. Nothing else in the picture does.
- Shafts of sunlight show only where light and shade meet along the line of sight: at doors, arches and trees. They come from the real shadow of the sun, so a room without sun has none.
- Gold is a natural yellow gold. It is not orange, also under the lamps of the hall.

## Constants to keep in step

Each row is a value that appears in more than one place. Change the value in the first place, and bring the others up to date.

| Constant | Where it is set | Also used in |
| --- | --- | --- |
| `W` 45.72, `D` 18.288 (m) | `walkthrough/build.mjs` | The 150 × 60 ft reservation, `basin` in `site.js`. |
| `SHIP` -1.22 (m) | `src/carved/carve.mjs` | Where the whole ship stands along its length, counted from where it was first drawn. `GATE`, `DOOR`, `HOLD` and `BOWSTAIR` follow it. |
| `GATE` 21.08 (m) | `src/carved/carve.mjs` | The line of the ship's door: forecourt and beds in `site.js`, floor medallions and street trees. |
| `ROAD_GATE` (`GATE` + 1.829 m) | `src/carved/carve.mjs` | The main gate with its garlands and elephants, the wall opening, the walking rules and the place where walk mode starts. |
| `DECK` 7.65 (m), equal to `LEVELS[2]` | `src/carved/carve.mjs` | The hull, rail and trims; the `raise` edits in `build.mjs`; the copy in `walkthrough/render/tour.py`. |
| `DOOR` (x = `GATE`, half 1.2 m), `ENTRY` (x = `GATE`) | `src/carved/carve.mjs` | The door in the hull and its gate, the door of the lower mandir behind it, the garden bed beside the forecourt, the jets and lamps of the lake, and the walking rules. |
| `BOWSTAIR`, `HOLD` | `src/carved/carve.mjs` | `stair.js`, `lower.js`, the hull layers, the walking rules and the checks. |
| Name plates, 19 × 4 ft and 18 × 4 ft, and the total width of the main gate | The `gate(...)` call in `src/carved/carve.mjs`, and `W` and `H` in `torana` | `src/carved/gate.js`. |
| `PLINTH` 0.6, `STEPS` 3 | `src/carved/terrace.js` | Height of the shrines' base and the number of steps. |
| `HEAD` .82 | `walkthrough/tools/murti.py` | The murti's image in `assets/murti/`. |
| `DROP` .5 | `src/carved/murti.js` | The murti's height. |
| `LM_SIZE` 4096 or 5120 | `src/base/lightmap.js`, `build.mjs` | The atlas. Changing it needs a re-bake. |
| `LM_TEXEL` .103 (m) | `build.mjs` (.1 in `src/base/lightmap.js`) | The atlas. Changing it needs a re-bake. |
| `RAISED` (15 ft block) | `src/carved/building.js` | `raised` in `tests/architecture/rules.json`; the x range of the taller storey in `src/carved/rooms/light.js`. |
| Settle gap 6 mm | `src/carved/settle.js` | Box faces that would coincide. |
| `LEVELS` .45, 4.05, 7.65, 11.25 (m) | `src/carved/building.js` | `terrace.js`, `walk.js`, the first-floor view in `build.mjs` and `render/tour.py`, and `tests/building.mjs`. |

## Assets and licences

- The first materials and the sky are from Poly Haven. Poly Haven assets are CC0. The sources are the marble, the white plaster, the grass ground, the oak planks, the clean asphalt, the shrub (`shrub_03`, which gives `plant.gltf`, `plant.bin`, `plant.jpg` and `alpha.jpg`) and the sky (`kloppenheim_06_puresky`). `tools/finishes.py` downloads them.
- `tools/surfaces.py` makes these sets from Poly Haven photographs, also CC0:

  | Set in `assets/finishes/` | Poly Haven asset |
  | --- | --- |
  | `lime_plaster` | `beige_wall_001` |
  | `teak_veneer` | `teak_veneer` |
  | `asphalt` | `asphalt_04` |
  | `soil` | `dirt_floor` |
  | `bark` | `bark_brown_02` |
  | `linen` | `rough_linen` |

- `white_marble`, `dressed_stone`, `gold_leaf`, `brass` and `brushed_steel` are drawn by the same script from noise. They have no outside source.
- `facade_*` start from pictures made for this project with an image model (GPT-6.3 Astra). `tools/facades.py` works out their relief.
- `woven_asana`, `dhurrie`, `rug_pile` and `banner_silk` start from pictures made for this project with an image model (GPT-6.2 Sol). The script works out their relief and roughness. The two framed pictures without text in the rooms, `art_lotus.jpg` and `art_landscape.jpg`, come from the same model. No murti, face of a deity, name plate, religious symbol or text was generated. The first pictures are not in git, so keep the finished files.
- The carvings, the normal maps, the murti and the light atlas are generated by the tools and the bake.
- The client supplied the source drawings and seven reference images. The PDF and zip are in `reference/client/`, which is not in git.
- The murti's source picture, `assets/murti/source.png`, is the client's picture. Its rights, and the origin of `assets/plan.png`, have not been confirmed for publication in this public repository. The same goes for `assets/adinath/source.png`, which is cut from a video still the client sent. It also goes for `assets/guru/source.png`, a picture the client sent. `assets/bhairav/source.png`, `assets/nakoda/source.png`, `assets/archer/source.png` and `assets/saraswati/source.png` come from sellers' product pages, and the origin of `assets/padmavati/source.png` is not known, so they need the owner's permission or own photos before publication.

## Known gaps

- Not checked by an engineer: the spans, and the roof and terrace loads. These include the Rayan tree with its earth and the nine marble shrines on the roof.
- The soil depth of the Rayan tree is only drawn. Whether the roof can carry it and keep water out is not designed.
- Not checked by an engineer: the columns and walls of the 15 ft block, the opening about 10 m wide at its change of level, where no columns are drawn, and its steps.
- A wheelchair cannot reach the raised first floor or roof of that block. There is no lift or ramp up its steps.
- Not checked for accessibility, fire safety or ritual suitability.
- Placeholder figures: the dome interiors and bracket figures (`src/carved/temple-extra.js`), and the seated figure of the small shrines (`src/carved/idol.js`). Both wait for the sculptor's work.
- The murti is not drawn in `walkthrough/render/tour.py` yet. Add its images before the next 360 render.
- The 360 views are not rendered for the current design. `walkthrough/assets/panoramas/` is empty. Run `pnpm tour` before `pnpm build:tour` can embed them (see [workflow.md](workflow.md#final-quality)).
- The viewer's notes do not yet credit the Poly Haven materials by name.
