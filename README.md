# Paras Vatika

A speculative design study for a Jain Derasar in the shape of a ship in a lake. The site is a 150 x 60 ft reservation in Moti Khakhar, Kutch. The study is a Three.js walkthrough with baked light. It is a visual study only. It has not been checked for structure, accessibility, fire safety or ritual suitability.

It is delivered in two forms:

- One self-contained HTML file, built into `exports/`.
- A Next.js site on Vercel: https://website-lilac-phi-31.vercel.app (not indexed by search engines).

![The ship in its basin, with the gate and garden](docs/previews/ship.jpg)

## Quick start

Needs Node 24 (see `.nvmrc`) and pnpm 12.30.1 (set in `package.json`). Blender and Google Chrome are needed only for the light bake, the 360 tour and the tests.

```sh
pnpm bootstrap        # installs the walkthrough and website packages
pnpm live         # builds the model and serves it on http://localhost:3150
```

Open http://localhost:3150 in a WebGL 2 browser. Run `pnpm live` again after a change, and the open page reloads by itself.

## Folders

| Path | Contents |
| --- | --- |
| `walkthrough/` | The Three.js walkthrough: build script, source, assets, render scripts, tools and tests. |
| `website/` | The Next.js site. Its engine and model files are generated, then committed. |
| `exports/` | Built HTML files. Git-ignored. |
| `reference/client/` | The client's PDF and zip. Git-ignored, never committed. |
| `docs/` | Design, architecture and workflow notes. `docs/previews/` holds screenshots. |

## Commands

Run from the repo root.

| Command | What it does |
| --- | --- |
| `pnpm bootstrap` | Installs both packages. |
| `pnpm live` | Updates the one local version at http://localhost:3150 and starts its server if needed. |
| `pnpm build` | Writes the preview HTML that the tests use. |
| `pnpm bake:draft` | Draft light (10 samples, about 75 s), then rebuilds the preview. Use while the design changes. |
| `pnpm bake` | Full light bake (192 samples by default). Uses Blender. |
| `pnpm build:tour` | Writes `exports/Paras Vatika.html` with the 360 panoramas embedded. |
| `pnpm tour` | Renders the six 360 views with Blender, then builds the tour HTML. |
| `pnpm measure` | Measures every room, wall, door and window, the ship, the mandirs, the shrines and the gates in the preview, then rebuilds it with the new sizes. |
| `pnpm test:plan` | The plan against the architect's drawing: every room, wall, door, window, stair and lift. Takes seconds. |
| `pnpm test` | The plan test, measurements of the finished 3D model, and walking and navigation checks on the preview. Uses Chrome. |
| `pnpm test:fps` | Frame pacing check at Retina size. |
| `pnpm site:assets` | Regenerates the website engine and model files from the walkthrough. |
| `pnpm site:build` | Production build of the website. |
| `pnpm site:start` | Serves the built website on port 3140. |
| `pnpm site:test` | Website checks. Needs `site:start` running. |
| `pnpm site:typecheck` | Type check of the website. Run after `site:build`. |
| `pnpm site:deploy` | Deploys the website to Vercel (production). |

Steps, checks and deployment are in [docs/workflow.md](docs/workflow.md). The design is in [docs/design.md](docs/design.md). How the build works is in [docs/architecture.md](docs/architecture.md).
