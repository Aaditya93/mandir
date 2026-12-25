# Paras Vatika walkthrough

A Next.js site around the Three.js walkthrough. `CONTRACT.md` explains how the generated engine, the page markup and the assets fit together.

## Run

```sh
pnpm install
pnpm dev                      # http://localhost:3000
pnpm build && pnpm start      # production build
pnpm typecheck
pnpm test                     # site checks in tests/
```

Add `?quality=low` or `?quality=high` to the address to override the automatic choice (phones and tablets get the lighter version).

## Refresh the model after a design change

```sh
pnpm assets && pnpm build
```

`pnpm assets` rebuilds `src/engine/` and `public/model/` from `../walkthrough`. Do not edit those by hand.

## Deploy

The page is fully static. On Vercel, import this folder as a Next.js project (or run `vercel --prod` from it). `.vercelignore` leaves out the model sources and tests, so `src/engine/` and `public/model/` must already be generated. The page asks search engines not to index it; anyone with the link can still open it.
