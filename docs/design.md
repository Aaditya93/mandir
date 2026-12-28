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
- The main gate stands at `GATE` (19.68 m along the road wall). The original was at 30 m, and it stood at 16.2 m until the client had it put in line with the door of the ship. The wall opening, the forecourt, the garden beds and the walking rules follow it. A second gate stands at x = 64 m. Both gates are drawn by `src/carved/gate.js` with the same clear way through, and each has a name plate of 16 × 4 ft (4.8768 × 1.2192 m). The same file draws the Trust Office plate, a board of 2.66 × 1.16 m between the two carved columns at x = 58.46 m. It covers the arch over the passage to the office.
- `src/carved/gate.js` also draws the entrance to the dining hall from the east, facing the garden building. The client asked for the design of the outer gates there, so it has the same carved pink piers, elephant band, arch, cornice, canopies and marigolds at .55 of the size, and a plate that reads Bhojanshala. This plate and the Trust Office plate carry the trust's name in one line at the top and Paras Vatika below it (`trustLine`). The opening keeps its size: 3 m between the piers. `DINING` in `src/carved/building.js` sets its place.
- The second road gate (`torana` in `src/carved/gate.js`) has three arches, a tall one between two lower ones. It first followed the client's reference picture, with eight-sided pillars, sloping eaves, medallions and a lotus crest. The client then asked for the design of the main gate on it, so it has the same pink piers with carved panels over a band of elephants, white mouldings, flat cornice, cusped arches, stepped canopies, stepped crest with a kalash, and marigolds. The outer piers have .68 of the height. It is about 15.2 m wide, so the road wall opens further there and people can walk through the side arches too. The middle passage has the size of the main gate's, 5.15 x 6.52 m. The client had asked for the middle roof and the name plate to be 2 ft wider (`MORE`), so this plate is 18 x 4 ft, with the trust's name in one line, no vine, and under it the client's own line in place of the place's name: Paras Vatika Na Sankul Na Sampurna Mukhya Data. The `torana` check guards it.
- The columns round the common lobby stand in one straight line on all floors (`IN_LINE` in `src/carved/building.js`). On the ground floor they come down to the ground beside the steps.
- The second road gate stands again at the entrance of the garden building's common lobby, in the middle of its open front and level with the corner pillars, at three quarters of the size (`LOBBY_GATE` in `src/carved/gate.js`). It faces the inner road. Its plate has three lines of the client's own: the trust's name, PARAS VATIKA in the smallest letters, and Ayurvedic Welfare Center in the largest. The client wanted no blue here, so all its painted bands are maroon (`maroonM`) where the road gate has indigo too. The tulsi planter stays in the centre of the lobby. The information board, the bins and the potted plants at the front moved inside.
- Two small elephants stand on top of the main gate, one in the pavilion on each pier, and look out to the road, at the client's request. Half of each stands out in front of the pavilion's posts, as the client asked; the feet stay on the pier. They are the dressed elephants of the bridge, 1.3 m high (`src/carved/figurehead.js`). The `gate-elephants` check guards this.
- The main gate's plate has the trust's name in one small line, PARAS VATIKA in the middle in the smallest letters and the client's own line below, larger: Vaiyavach Kendra, Upashray Ane Vihar Dham Sankul Na Mukhya Data. The plate over the ship's door has three lines in the same order of sizes: the trust's name in one line in middle-sized letters, PARAS VATIKA in the smallest and Adinath Jinalay Mandir Na Mukhya Data in the biggest. That gate has an outer pillar on each side, so its sides run straight down from the block that carries the plate (`src/carved/stair.js`).
- Both road gates carry maroon, the ship's indigo and brass as bands in their white mouldings, at the client's request. The maroon took the place of a peacock green, which the client had taken out everywhere: doors, window frames, the rangoli, painted motifs and the things in the rooms are maroon too, and the elephants' green trim is indigo; both gates have maroon on the canopies, the cornice and the crest too.
- The open lawn at the west end is marked as the public plot, at the client's request: a name plate on a pole reads Sarvajanik Plot on both sides (`PLOT` in `src/carved/gate.js`). The drawing does not name this lawn or show a boundary for the plot. Its trees stand along the inside of the compound wall, on the road, the west and the back, and the middle is open lawn, as the client asked. The `plot-trees` check guards this.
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

- The client had the whole ship pushed back towards its stern by 2 ft and then by 2 ft more (`SHIP`, 1.22 m), for more open space in front of the bow. Everything on it and in it moved along, and so did the main gate, which stays in line with the ship's door. The lake, the roof end of the bridge and the buildings stayed. The stern now stands about .5 m over the west edge of the 150 x 60 ft reservation, trims included, high above the rim of the lake. The `ship-footprint` and `bow-elephant` checks guard this.
- The deck is at `DECK`, 7.65 m (25 ft 1 in), level with the roof terrace of the two-storey building (the 15 ft block's roof is higher). The hull, the rail and the trims follow it. The rail round the deck is 1.35 m (4 ft 5 in) high to the top of its handrail; the client had it made 1 ft higher. The rail of the bridge keeps its height. The `ship-rail` check guards this.
- The door in the hull (`DOOR`) is straight behind the main gate, as the client asked. Behind it lie the mandir's own door, straight ahead, and the passage to the stair, on the right. When the client chose the layout of the lower mandir, the main gate moved 4.7 m along the road wall to stay in line with it. The door is 2.4 m wide and 3.06 m (10 ft) high. It was 2.3 m high until the client asked for a taller one. Its stone frame stands in front of the hull's scalloped ledge, about 5.2 m (17 ft) high to its cornice, with a lintel 5.2 m and a cornice 5.4 m wide (`LINTEL` and `CROWN` in `stair.js`), and carries the main gate's name plate over the opening, drawn longer, 4 m wide (`trustPlate` in `src/carved/gate.js`). The two lamp pillars of the forecourt stand near the gate and the garland between them hangs nearly straight, so the way to the door is open and the plate is seen from the road. The garden bed beside the forecourt starts behind the door.
- The hull is built from solid layers. Each layer leaves out what the hall, the rooms, the door, the stair and the deck opening need.
- The platform of the ship follows the walls (`P` in `src/carved/marble.js`), so the deck around it stays free. Only the open porch has a rail.
- There is no planting on the ship, at the client's request.
- The lamps of the earlier hall are removed. The new lamps burn paler, so the marble reads white indoors (`src/carved/marble.js`).

### The outside of the ship

On 2026-12-28 the client asked for the first boat again, as it is in the walkthrough film, with everything on the deck and inside the hull left as it was. It took the place of the white marble boat and of the rock mountain, both made after a reference picture. Those are kept at the git tag `v3`.

- `src/carved/ship.js` draws it: teak planks, gilded strakes with carved vine and elephants, two rows of portholes with brass rims, a painted eye on each side of both ends, a stem at each end, and a pair of curled horns at the stern, beside the bridge. The painting on the planks is in `src/carved/festival.js`: oxblood at the water, a row of white and red teeth, and a band of gold lotuses on indigo.
- The bands stop at the stone frame of the door, which is larger than in the film because the client had it made taller for the name plate. The two portholes nearest to it are left out for the same reason.
- The client asked for open space at the front of the boat, so the bow is still .8 m shorter than the first one (`BOW` in `src/carved/carve.mjs`). Below the rail about 2 m is open between it and the block.
- An elephant stands on the bow, after a photograph from the client. The client had the pair of horns beside it taken out, because they hid it: its head is thrown back, its trunk curls up over the brow, and it wears a crown and a breastplate that tapers down over the tip of the hull (`src/carved/figurehead.js`). `tools/figurehead.mjs` sculpts its skin as one surface and writes `assets/figurehead/skin.json`; the anatomy follows photographs of Asian elephants. The figure is about 3.3 m above the deck and is a placeholder for the sculptor's work. An engineer must check how it is fixed to the bow. The rail runs round the bow and passes through its chest. The `bow-elephant` check guards it.
- The mandir is 1 ft shorter and 1 ft narrower than the first one, at the client's request.
- The `ship-colours`, `horns` and `ship-lake` checks in `tests/architecture/choices.json` measure all this on the finished model.
- The floor of the lower mandir and of its rooms is about 38 cm above the water. The hull stands in the lake, and its waterproofing has not been designed; an engineer must do so.

### The stair inside the ship

`src/carved/stair.js` holds the way in and the staircase: steps and a landing, the door in the hull, and the stair in the bow. The entrance behind the door has a white marble ceiling.

- The stair stands in the bow, behind the two rooms, at the client's choice. The client then asked for its opening in the deck in the middle of the ship and as far back as possible, so the last flight runs on the ship's centre line, in line with the steps of the main mandir and the elephant on the bow.
- On 2026-12-28 the client asked for a way of its own to the stair, closed off from the inside of the mandir. A passage starts between the ship's door and the mandir's own door and runs along the hull to the bow (`inner` and `outer` in `HOLD`). It is about 1.32 m (4 ft 4 in) wide between the mouldings and 3.3 m high. The hull is narrow at floor level, so the outline of the passage comes within 19 cm of its outside. The old opening from the hall to the stair is a wall. The `stair-passage` check guards this.
- The client also had the stair pushed back to make the rooms larger. It now begins in the bow, goes up the middle towards the stern to a half landing, back along the north side to the landing in the bow, and over the first flight onto the deck. Its west end moved 3.3 m (11 ft) towards the bow. A parapet between the lower flights lets the light from the deck opening reach the foot.
- It takes 8.0 x 3.66 m (26 ft 5 in x 12 ft). Each flight is about 1.75 m (5 ft 9 in) wide between the walls and at least 5 ft between the handrails. The outer corner of the landing in the bow is cut off, because the hull narrows there.
- It has 48 risers of 15.9 cm: 4 outside the door, then 10, 18 and 16. The treads are 28 cm. Nothing over the steps is lower than 2.1 m. The flight of 18 is long; an architect must check it against the local building rules.
- The opening in the deck is 4.2 x 1.8 m, with a rail on three sides. This is as far from the mandir as it goes: beyond that the landing comes through the hull (the build stops when it does), and a higher landing has no headroom under the deck. A small inlaid mandala, 2.6 m wide, lies between the top of the stair and the steps of the mandir.
- The last flight passes over the first one, so in the walking rules the level `'stair'` holds the lower flights and the level `'top'` the last one (`lastFlight` in `walk.js`).
- `BOWSTAIR` in `carve.mjs` holds all its sizes. The hull layers, the drawing and the walking rules (`stairLevel` and `inWell`) read them from there. An engineer must check the opening in the deck.

### The lower mandir

The client asked for one more mandir inside the boat, and chose the inside of the hull. `src/carved/lower.js` draws it.

- The client asked for a new layout that keeps the idols where they were, on the left as one walks in, puts two rooms on the opposite side, and wastes no space. The stair and the door were free to move. Seven layouts were drawn and the client chose the sixth. The shoe room and the store of the first drawings were left out at the client's request, so that the idols have the space.
- The hall is about 20.2 x 12.8 m (66 x 42 ft) and 4.6 m (15 ft) high. Its idols' end mirrors itself about the ship's middle line. From its door to the rooms it is 1.4 m (4 ft 8 in) less deep, because the passage to the stair runs between that wall and the hull. One walks in between two pillars of the south side and has the idols on the left and the rooms on the right.
- Two rows of four pillars carry arches and deep beams, with three corbelled domes between them. The carving is borrowed from the main temple.
- The two rooms are equal, about 33 square metres (355 sq ft) each by their outlines; they were about 30 before the client asked for larger ones. Each has a double door from the hall, 1.4 m wide. What the rooms are for is not decided, so they are finished but empty. The `ship-rooms` check guards them.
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

Each long side of the hall has one gate in its middle (`SIDE_GATE` in `src/carved/dvara.js`), 5 ft (1.524 m) wide and 2.4 m high. The client first asked for one wide gate in place of two narrower doors and the column between them; it was 2.47 m wide until the client asked for 5 ft only. Both gates are closed, as the doors were: the wall behind them is solid and there are no steps in front. The `mandir-side-gates` check guards this.

All the gates of the main mandir follow a photograph of a carved temple door that the client sent, in the colours of this project: the two side gates, the front door and the way into the sanctum. `dvara` in `src/carved/dvara.js` draws them. A band of vines runs round the opening. On each side stands a pillar of small niches with dancers, on a guardian under an arch of leaves. The lintel has a seated figure in its middle, and over the eave stands a crest of nine small shrines with a brass pot. The leaves are pink stone with sunk lotus panels, brass studs, a pierced brass lattice, two rings and a bolt. The front door stands open and wears the same leaves. The sanctum has the frame only, so that the idol is seen from the hall. The side gates also have a threshold: a round lotus step between two lion faces on the edge of the platform. The figures are placeholders for the sculptor's work. They are lit live and take no place in the light atlas; `dvaraLight` gives them the tone of the baked marble. The `mandir-gate-design` check guards this.

A porch stands over each side gate, at the client's request (`SIDE_PORCH`). It has two pillars only, 3.6 m apart. They stand at the edge of the ship, over two posts of its rail, because the client wanted as much room to walk as there is. A cusped arch joins them, after the client's photograph, and one at each end spans the deck to the wall. People walk below it on the whole width of the deck, about 3.2 m. The eaves and the parapet of the mandir run on round the porch, with a small stepped roof on top and a painted ceiling below. The gates behind are still closed. An engineer has to check the load of the pillars on the deck. The `mandir-side-porches` check guards this.

Two elephants stand at the front steps, one on either side, to welcome the people, at the client's request. They are the dressed elephants of the bridge (`src/carved/figurehead.js`) at a larger size, about 3.07 m (10 ft) high to the top of the trunk, on plinths of .5 m (they were 3 ft lower until the client asked for bigger ones), and look towards the bow, where people come up onto the deck. The steps stay free over their whole width. The `welcome-elephants` check guards this.

The front wall behind the porch has one door, in the middle, and it stands open. The client had the closed door on either side of it removed. They were carving on a solid wall, so no way in was lost. The carved niches of the other walls run on in their place. The `mandir-front-door` check guards this.

The room under the spire is narrower than the hall, by about 2.1 m. The client had it made as wide as the hall, saw it, and asked for the smaller room back. The `mandir-back-room` check guards this.

The room holds three murtis, and the wall between it and the hall has three carved doors, one for each murti, at the client's request (`TRIO` in `marble.js`). The main murti stays in the middle. The client asked for it to be bigger: it is 1.2 times its first size, 3.32 m high with its surround (`BIG` in `murti.js`), and the ceiling of the room is raised by .68 m to the roof slab. That is as big as the middle door still shows whole from the hall. The two on the sides are the same figure at .56 of its first size until the client sends their pictures. To make room, the side walls became thinner from the inside, .3 m instead of .8 m; the outside did not change. The middle door became 1.84 m wide instead of 2.52 m and later 1.7 m, the side doors are 1.07 m wide, and the side doors took the place of two carved panels. One carved pillar stands between the middle door and each side door (`TRIO.one`), because the client did not want two that touch; the side doors moved towards the middle for it. The client then asked to see all three murtis from the middle of the hall. The lines of sight spread behind the doors, so the side murtis stand further out than their doors (`TRIO.murti`). The client wanted all three in one line, so they stand before one flat wall, 2.2 m before the end of the room (`TRIO.fore`), with the fronts of their thrones and altars level. The main murti is deeper, so its picture stands in a recess of that wall. The rail before it is straight and low. The `mandir-murtis-in-line` check guards this. About 1 m of floor is left between the rail and the doors; and the wall with the doors is .45 m thick instead of .85 m. An engineer has to check that wall too. The `mandir-murtis-from-hall` check guards the view. The two pairs of round pillars in the hall moved .5 m towards the side walls, so that nothing hides the doors. The `mandir-door-pillars` check guards this. An engineer has to check the thinner walls under the spire. The `mandir-three-murtis` check guards this.

The numbers in the file are the first size, 24.14 × 9.44 m over the platform. `SLIM` takes 1 ft off the length and the width, about the middle, which gives 23.835 × 9.135 m. Heights are unchanged, and the murti is not scaled.

The earlier temple's code still runs. `add()` in `src/base/temple.js` draws only the sanctum figure (`drawn`). The obstacles, the floor heights and the roof group are replaced in `marble.js`.

## The bridge and the roof terrace

- `src/carved/bridge.js` joins the stern to the roof terrace, on the ship's centre line, between the two halves of the stern. The client had the bridge at the bow removed when the block behind it grew taller, and the ship's rail now closes the bow. The deck is reached by the stern bridge and the ship's stair.
- The roof, the bridge and the deck share one walking mode, `gallery === 'top'`. `aboard` and `onBridge` in `src/carved/walk.js` define it.
- `src/carved/terrace.js` holds the roof terrace. It has nine small shrines, an open marble walk and stone benches. The whole terrace is one open floor, patterned like the courtyard.
- The shrines stand where the client asked: six along the back, three on the left wing, and none on the right wing, which stays empty. The client had all the rock under them taken out: the mounds of the back row and the hill of the left wing. All nine now stand at one height, on a carved base of 60 cm (`PLINTH`) with three steps. The `no-shrine-rock` check guards this.
- Their design follows the client's photograph (`smallShrine` in `src/carved/terrace.js`). Each has a sanctum under a cluster of coursed spires with a ribbed crown, a gilt pot and a flag. An open porch stands on the front and on either side, with six carved pillars, cusped arches and a deep flat eave. Above the eaves are a pierced parapet, an elephant on each outer corner and a pierced gable over each porch. A miniature shrine stands in each front corner. The base is 5.7 m wide and 4.3 m deep, and the shrine is about 11 m high. The colours are those of the main mandir: white marble, pink stone and brass. The `shrine-design` check guards this.
- Because of the 60 cm base a wheelchair user cannot enter a shrine without a ramp. The study does not show one.
- The two columns beside the trust office's board have the same width and their bases, carved panels and caps at the same heights (`PAIR` and `cornerPier` in `src/carved/building.js`), as the client asked.
- The main mandir and the nine shrines carry the same flag, after the client's photograph (`banner` in `src/carved/marble.js`): a brass staff with collars and a square fluted cap, a chain with a bell at each corner, and a long red and white dhwaja that hangs from an arm. It is embroidered with a flower, the crescent, the swastika with four dots and a lamp. The photograph also shows letters that cannot be read, so they are left out. The `temple-flags` check guards this.
- The left wing's row stands 1 ft further west than before (`SETBACK`), at the client's request.
- Two elephants stand on top of the bridge's posts at the roof end, one on either side, at the client's request (end of `src/carved/figurehead.js`). They have the head and the crown of the one on the bow, with a cloth on the back and anklets. Each is about 1.2 m high and stands on a carved pier of 1.27 m, which takes the place of the post and its lamp. The same tool sculpts them. The `bridge-elephants` check guards them. An engineer must include them in the loads and design how they are fixed, since they stand above head height beside a walkway.
- The stair and lift rooms (`roofRoom`) stand where the plan draws the staircases, on both buildings. The terrace is drawn from its own floor up and raised as one piece by `lift`.
- The client asked for a roof over every lift and staircase: first a stepped pyramid, then a house roof that does not look like the mandir. `houseRoof` in `src/carved/terrace.js` draws two slopes of clay tiles in the rust of the floors, a ridge along the longer side, deep eaves with a white edge, and plain gable ends with a wooden vent. There are twelve: six lift rooms and six staircase rooms. An engineer has to check their weight on the rooms.
- `terrace.free` holds the terrace's walking rules.
- The roof loads have not been checked by an engineer: the marble, the nine shrines with their spires, and the tree with its earth.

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
- The altars follow a photograph from the client: plain white marble fronts of flat slabs under a moulded top (`altarFront` in `src/carved/marble.js`). The altars in the ship are 4 ft (1.219 m) high. Every murti has a gadi on it, a seat of white marble with a gilt band of vines (`murtiSlab` with `bold`).
- Under every murti lies a carved marble slab (`murtiSlab` in `src/carved/marble.js`): a foot, a band of vines, a gilt line, a row of lotus petals and a plain top. Upstairs it is a platform that shows from the hall, as the client asked: .34 m high under the main murti and .30 m under the side ones, in brighter marble with a gilt band. It is cut from the height of the altars, and only the main murti stands higher for it, by 6 cm. The rail before it is 9 cm lower. The seats in the roof shrines have the same vines in white marble.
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
| `SHIP` -1.22 (m) | `src/carved/carve.mjs` | Where the whole ship stands along its length, counted from where it was first drawn. `GATE`, `DOOR`, `HOLD` and `BOWSTAIR` follow it. |
| `GATE` 19.68 (m) | `src/carved/carve.mjs` | `gate.js`, wall opening, forecourt and beds in `site.js`, walking rules, portholes, floor medallions and street trees. |
| `DECK` 7.65 (m), equal to `LEVELS[2]` | `src/carved/carve.mjs` | The hull, rail and trims; the `raise` edits in `build.mjs`; the copy in `walkthrough/render/tour.py`. |
| `DOOR` (x = 19.68, half 1.2 m) | `src/carved/carve.mjs` | The door in the hull and its gate, the garden bed beside the forecourt, the jets and lamps of the lake, and the walking rules. |
| `BOWSTAIR`, `HOLD` | `src/carved/carve.mjs` | `stair.js`, `lower.js`, the hull layers, the walking rules and the checks. |
| Name plates, 16 × 4 ft and 18 × 4 ft | The `gate(...)` call in `src/carved/carve.mjs`, and `W` and `H` in `torana` | `src/carved/gate.js`. |
| `PLINTH` 0.6, `STEPS` 3 | `src/carved/terrace.js` | Height of the shrines' base and the number of steps. |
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
