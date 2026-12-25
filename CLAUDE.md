# Rules for this repo

Paras Vatika is a public speculative design study with a Three.js walkthrough and a Next.js site. Read [docs/workflow.md](docs/workflow.md) before a build, bake or deploy, and [docs/architecture.md](docs/architecture.md) before changing code under `walkthrough/src/`.

## Commands

- Run everything from the repo root with `pnpm <script>`. The list is in `package.json` and README.md.
- `pnpm bake:draft` while the design changes. `pnpm bake` and `pnpm tour` only when the design is approved.
- `pnpm test` before you report a walkthrough change done. Use `pnpm site:typecheck` and `pnpm site:test` for website changes.

## Code and generated files

- Never format or lint `walkthrough/src/`. `carve.mjs` matches its text exactly, so any reflow breaks the build.
- Never edit generated files by hand: `exports/`, `walkthrough/render/trace.html`, `website/src/engine/`, `website/public/model/`, `website/model-src/`. Change the source and rebuild.
- The website must follow the preview. After a design change, run `pnpm site:assets`, `pnpm site:build`, then `pnpm site:deploy`.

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
