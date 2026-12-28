# Open questions for the architect

These points came up when every room, wall, door, window, staircase and lift was compared with the architect's drawing. The model follows the lines of the drawing. Where the drawing contradicts itself, or leaves something out, the model does what the last column says. Nothing here is settled until the architect answers.

This list does not replace a structural, fire or code review. A structural engineer has not checked this design.

## Must be answered before building

| Place | What the drawing shows | What the model does now |
| --- | --- | --- |
| Garden building, ground floor | There is no way from the entrance lobbies to the garden court, the wellness rooms, or their three staircases. Both 6 ft lobbies end at a closed wall. The only opening in that wall is the back door of the medical shop. | One doorway, 1.20 m wide, at the end of the north lobby. It is provisional. |
| Garden building, all floors | The court side has three staircases and no exit to the outside. | As drawn. |
| Building round the ship, storey height | The levels and the landing mark give 3.60 m. The step numbers on one staircase and the 175 mm riser printed on the other give 4.20 m. | 3.60 m, with 24 risers of 150 mm. The block with the trust office, dining hall and kitchen has 4.572 m (15 ft), at the client's request. |
| Block with the trust office, dining hall and kitchen, change of level | Nothing. The 15 ft storeys are the client's change. No columns are drawn at the opening, about 10 m wide, where the levels change. | Taller walls and arcade columns, and steps 5 m wide. An engineer must check the columns, walls, opening and steps. |
| The same block, wheelchair access | Nothing. No lift or ramp serves the raised levels. | 6 steps on the first floor, which a wheelchair cannot use. The roof of the block has no way up at all, at the client's request. Ask how it is reached for maintenance. |
| Lift shafts | The printed car, 2000 × 1850 mm, does not fit in the drawn shaft, which is 1.85 m wide inside. | The shaft as drawn. |
| Road frontage | The printed frontage is 112.25 m. The drawn line measures 160.3 m. | The drawn line. |
| Site margin | The margin line cuts the back left corner of the building round the ship. | The building as drawn. |
| All floors | No columns or beams are drawn. | Arcade columns about 4 m apart along the open passages. |

## Rooms closed on all sides

- Building round the ship, ground floor: the wash basin bay next to the toilets has no door or opening.
- Building round the ship, ground floor: eight narrow cupboards beside the toilets have no door.

## Sizes that do not match their own lines

The model follows the lines. `tests/architecture/rooms.json` holds the exact numbers, with a note on each of these rooms.

- The eight OPD rooms are printed 13'2" × 9'9". They are drawn 4.01 × 3.50 m, which is 13'2" × 11'6".
- The waiting hall is printed 36'3" square. It is drawn 11.06 × 16.91 m, which is 36'3" × 55'6".
- The four garden toilets are printed 7'3" × 9'6". They are drawn 2.81 × 2.20 m.
- The lobbies printed 6'0" wide are drawn 1.49 to 2.25 m wide. 6'0" is 1.83 m.
- The passages printed 2.6 m wide are drawn 2.47 to 2.87 m wide.
- The toilets of the wellness rooms are printed 4'0" × 4'7" (1.40 m). They are drawn 1.45 m on the long side.

## Smaller points

- Building round the ship: three pipe shafts do not line up between the ground and the first floor. Two have no shaft above them, and one is 14 cm narrower upstairs.
- Garden building, first floor: two windows on the wall between the front part and the court are drawn twice, slightly shifted. The model keeps the copy that stands above the window below.
- Garden building: the columns and the front edge of the ground floor lobbies stand 60 cm further out than the floors above. At the client's request the model's columns round the common lobby stand in one line on all floors, under the upper ones. The floor edge stays as drawn.
- Staircases: the drawing does not say whether the core between two flights is solid or open. The model has a solid core.
- Garden court: levels .15, .3, .45 and 1.2 are printed on walks, with no steps or ramps. The model keeps those walks flat.
- Garden court: four walks run to the corners of the court, where no steps are drawn.
- Two rectangles in front of the east passage have no label. The model reads them as steps.
- One toilet at the north east of the ground floor has no label.
- The open passage of 150 × 30 ft in front of the ship has garden beds in the model. The drawing leaves it open.
