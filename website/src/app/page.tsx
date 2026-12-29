import { Engine } from '@/components/engine'
import { Joystick } from '@/components/joystick'
import { LiveReload } from '@/components/live-reload'
import { MapToggle } from '@/components/map-toggle'
import { Mark } from '@/components/mark'
import { PageBehaviour } from '@/components/page-behaviour'
import { Places } from '@/components/places'
import { ShareButton } from '@/components/share-button'
import { assets } from '@/engine/assets'

// The markup follows model-src/shell.html. The engine finds these ids and binds them itself,
// so nothing here may re-render them or appear twice.
export default function Page() {
  return (
    <>
      <div id="stage" />
      <header><div className="row"><Mark id="mark" /><div><h1>Paras Vatika</h1><small>Jain Derasar, Moti Khakhar, Kutch</small></div></div><nav>
      <button id="tour" className="active">360° tour</button>
      <button id="source" aria-label="Original drawing"><svg viewBox="0 0 24 24"><path d="M3 4h18v16H3zM10 4v10H3m7-5h11m-5 0v6"/></svg><span>Drawing</span></button>
      <button id="tape" aria-label="Measurements" title="Sizes on the 3D model (T)"><svg viewBox="0 0 24 24"><path d="M2 8h20v8H2zM6 8v4m4-4v3m4-3v4m4-4v3"/></svg><span>Measurements</span></button>
      <button id="measuredplans" aria-label="Measured plans" title="Plans of the current model with all sizes"><svg viewBox="0 0 24 24"><path d="M4 9h16v11H4zM12 9v5M4 4h16M4 2v4m16-4v4"/></svg><span>Measured plans</span></button>
      <button id="info" aria-label="Study notes"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/></svg><span>Study notes</span></button>
      <ShareButton /></nav></header>
      <aside className="panel">
      <button id="plus" title="Zoom in" aria-label="Zoom in"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
      <button id="minus" title="Zoom out" aria-label="Zoom out"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button>
      <button id="reset" title="Reset view"><svg viewBox="0 0 24 24"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/></svg></button>
      <button id="mouselook" title="Mouse look (F)"><svg viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 7v4"/></svg></button>
      </aside>
      <footer id="dock"><div id="status"><div id="level">Ground floor</div><small id="meta">Site study · PDF</small></div><nav id="spots"></nav>
      <button id="continue"></button>
      <nav id="modes">
      <button id="orbit"><svg viewBox="0 0 24 24"><path d="m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10"/></svg>Orbit</button>
      <button id="walk"><svg viewBox="0 0 24 24"><circle cx="14" cy="4" r="2"/><path d="m5 13 2-4 5-1 4 5h4m-8-5-2 7 5 2 1 5M10 15l-2 4-4 3"/></svg>Walk</button>
      <button id="campus"><svg viewBox="0 0 24 24"><path d="M3 21V10l5-4 5 4v11m0-7h8v7M2 21h20M7 21v-5h2v5" /></svg>Campus</button>
      <button id="roomlist"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V3h14v18M2 21h20M9 21V7h6v14m-2.5-7v.5"/></svg>Rooms</button>
      <button id="plan"><svg viewBox="0 0 24 24"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15m6-12v15"/></svg>Plan</button>
      </nav><Places><nav id="places-list">
      <button id="garden">Garden</button>
      <button id="gf">Gallery</button>
      <button id="roof">Terrace</button>
      <button id="ff">Inside</button>
      </nav></Places></footer>
      <div id="fade" />
      <Engine />
      <MapToggle>
        <div id="minimap" className="panel" title="Click to jump. M hides the map">
          <canvas id="chart" width={468} height={216} />
        </div>
      </MapToggle>
      <div id="hint" />
      <div id="pad"><i></i>
      <button data-key="KeyW">↑</button>
      <i></i>
      <button data-key="KeyA">←</button>
      <button data-key="KeyS">↓</button>
      <button data-key="KeyD">→</button>
      </div>
      <Joystick />
      <dialog id="notes"><form method="dialog">
      <button aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
      </form><h2>The ship on the garden's water</h2><p>The drawing gives two facts this design is built on: a <b>Jain Derasar</b> of 150 × 60 ft, and a <b>water body</b> at the centre of the second courtyard. Here the reservation itself becomes a basin, and the temple floats on it as a ship. You can walk all the way round it.</p>
      <p>The second courtyard follows the architect's plan: the pool, its raised terrace, the diagonal walks and the planted edges. Like the drawing, it is about 28.5 m square. The small canopy in the water is a proposal, after the water shrine at Pawapuri.</p>
      <p>In the hall, 24 pillars replace 36. Eight of them ring the main dome, so the nave is clear from the entrance to the sanctum. Parshvanath sits beneath the seven-hooded canopy. The image, friezes and bracket figures are placeholders for a Sompura sthapati to carve. Spans, structure, fire routes and step-free access have not been engineered.</p>
      <p>The buildings follow the architect&apos;s floor plans: a 45 cm plinth, storeys of 3.6 m, and the walls, doors, windows, staircases, lifts and balconies where they are drawn. Every room can be entered and every staircase climbed. One room of each kind is furnished; open the Rooms list to step inside. The furniture is a proposal.</p>
      <p>The walkthrough is interactive WebGL, with sky, bounce and lamp light baked in Cycles and simplified relief details.</p>
      <h3>Getting around</h3>
      <p>Click any floor to walk there, or use the map to jump. From the gate, walk straight ahead over the small walkway and through the door in the ship. The mandir is straight ahead, with the murtis on the left and two rooms on the right. Before its door, the staircase starts on the right and climbs along the hull to the deck. Follow the front path to the opening at the second block to enter its garden.</p>
      <p><b>Garden</b> opens the second courtyard, <b>Gallery</b> the first-floor arcade and <b>Inside</b> the hall. <b>Terrace</b> opens the roof with its nine small shrines on an open marble floor; bridges at the bow and stern join it to the ship. <b>Campus</b> frames the full site and <b>Plan</b> removes the temple roof.</p>
      <dl className="keys">
      <dt>W A S D</dt><dd>Move</dd>
      <dt>Arrows, Q, E</dt><dd>Turn left and right</dd>
      <dt>Shift</dt><dd>Walk faster</dd>
      <dt>F</dt><dd>Mouse look</dd>
      <dt>M</dt><dd>Show or hide the map</dd>
      <dt>Wheel</dt><dd>Zoom</dd>
      </dl>
      <p className="credit">CC0 materials, sky and planting from Poly Haven · Kloppenheim 06 Pure Sky, Shrub 03, Grass Ground, Marble 01, White Plaster 02, Oak Wood Planks and Clean Asphalt.</p></dialog>
      <dialog id="rooms"><form method="dialog">
      <button aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
      </form><h2>Rooms</h2><p>Every room on the architect&apos;s plan is furnished. The list has one of each kind, and all four treatment rooms for men. Choose one to step inside. The furniture is a proposal.</p>
      {/* The engine fills this list when it first opens. */}
      <div id="roomgrid" /></dialog>
      {/* The engine fills this dialog when it first opens. */}
      <dialog id="measured" />
      <dialog id="map"><form method="dialog">
      <button aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
      </form><h2>Ground floor · Western block</h2><img alt="Ground floor drawing from the supplied PDF" src={assets.full['plan.png']} loading="lazy" />
      <p className="full-size"><a href={assets.full['plan.png']} target="_blank" rel="noopener">Open full size</a></p></dialog>
      <PageBehaviour />
      {process.env.NODE_ENV === 'development' && <LiveReload />}
    </>
  )
}
