# Rules for this repo

Paras Vatika is a public speculative design study with a Three.js walkthrough and a Next.js site. Read [docs/workflow.md](docs/workflow.md) before a build, bake or deploy, and [docs/architecture.md](docs/architecture.md) before changing code under `walkthrough/src/`.

## Work on main

- Work directly on `main`. Do not create branches or pull requests unless the user asks for one.
- Commit and push to `main` when the user asks.

## One version, one link

The user looks at one local version: http://localhost:3150. Every session updates that version.

- When a change works, run `pnpm live`. It builds the source in this folder into the site, starts the server if it is down, and any open tab reloads by itself.
- Give the user this link and no other. Never hand over an HTML file, and never save a new named copy in `exports/`, unless the user asks for an offline copy.
- The preview HTML is only a file for the tests. A trial build goes to your scratch folder through `OUT_HTML`. Delete it when you are done.
- Work done in a worktree must be merged into this folder before you run `pnpm live`. Do not run it while your own edit is half done.
- After a geometry change, bake a draft light first, or tell the user that the light does not fit yet.
- `pnpm live` changes nothing online. The public website changes only when the user asks for a deploy.

## Commands

- Run everything from the repo root with `pnpm <script>`. The list is in `package.json` and README.md.
- `pnpm bake:draft` while the design changes. `pnpm bake` and `pnpm tour` only when the design is approved.
- `pnpm test` before you report a walkthrough change done. Use `pnpm site:typecheck` and `pnpm site:test` for website changes.

## The architect's plan is locked

This building is meant to be built. The plan data must match the architect's drawing.

- `walkthrough/src/carved/plan.json` and the files in `walkthrough/tests/architecture/` hold the approved plan, every room, and the changes the client asked for. Do not change them to make a test pass.
- Move, add or remove a wall, door, window, room, staircase, lift or level only when the user asks for it. Say what the drawing shows first. Then run `node tests/architecture/plan.mjs --approve "who asked and why"` in `walkthrough/`.
- `pnpm test:plan` takes seconds. Run it after every change under `walkthrough/src/carved/`. It also runs before each build and deploy.
- `pnpm test:model` measures the finished 3D model against the plan. Run it before you report a walkthrough change done. `pnpm test` includes it.
- When a test fails, fix the model. Never loosen a tolerance, delete a check or add an exception without the user's word.
- What the client asked for wins over the drawing. When the client asks for a design change, add a check for it in the same change: `tests/architecture/choices.json`, which is measured in the 3D model. Read it before you rebuild anything from the drawing.
- When the drawing and a client choice disagree, or a change removes something that was there, tell the user before you change it.
- If the drawing contradicts itself, do not guess. Add it to the open questions in [docs/plan-questions.md](docs/plan-questions.md) and tell the user.

## Code and generated files

- Never format or lint `walkthrough/src/`. `carve.mjs` matches its text exactly, so any reflow breaks the build.
- Never edit generated files by hand: `exports/`, `walkthrough/render/trace.html`, `website/src/engine/`, `website/public/model/`, `website/model-src/`. Change the source and rebuild.
- When the user asks to update the public website, run `pnpm live`, `pnpm site:build`, then `pnpm site:deploy`.

## Design

- Refine the existing design on its footprint: the 150 x 60 ft reservation, plan and walls. Do not replace the structure.
- While the design changes, draft light and link fast. Use the full bake only when asked.

## Shared machine

- Run Blender only through `~/.local/bin/one-blender`, one job at a time. A bake peaks near 6 GB.
- Run one browser at a time for screenshots and tests.
- Do not copy the repo or `node_modules` into scratch folders. Use one `git worktree` and symlink `node_modules`.

## Client material and privacy

- Client documents stay out of git. `reference/` and `exports/` are git-ignored; keep it that way.
- Never copy text from client documents, personal names or email addresses into docs, code comments or commit messages.
- Docs use plain sentences, sentence-case headings, no emoji and no em dashes.
