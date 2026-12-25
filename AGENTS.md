## Solid 2.0

This site is Solid 2.0 (solid-js, @solidjs/web, @solidjs/router 2) with file routes in `src/routes`. Solid 2 drops much of Solid 1 and shares little with React: before writing or changing a component, route or data read, read `node_modules/solid-js/skills/solid-2.0/SKILL.md`. A diagnostic code printed by `pnpm dev` or a test (`STRICT_READ_UNTRACKED`, `SSR_BOUNDARY_WATERFALL`, …) maps to its repair in `node_modules/solid-js/skills/reactivity-diagnostics/SKILL.md`.

## Static build

`pnpm build` renders the site to `dist/client` by crawling links from `/` (`scripts/prerender.mjs`). A page or file reaches the deploy only when a prerendered page links to it, or when the script lists it (as it does the `/data/*.json` the browser fetches).

## Monorepo & Mobile Sync

This repository is a pnpm workspace hosting both the Solid 2.0 web app (`apps/web`) and the Expo React Native mobile app (`apps/mobile`). Keep Web and Mobile synchronized at all times (see [docs/parity.md](docs/parity.md) and [docs/mobile-architecture.md](docs/mobile-architecture.md)):

- **Shared domain logic belongs in `packages/core` (`@moingaymotdoan/core`).** Put Bible/content parsing & types, history/sync engine, auth contracts, streak/flames/share templates/reminders, reader profile, VI/EN i18n, moods, worship search/program logic, and reader helpers here — never duplicate them in `apps/web` or `apps/mobile`. Keep `packages/core/src` (non-test files) 100% platform-agnostic: zero `node:*`, `window`, `document`, `localStorage`, `solid-js`, or `react-native` imports.
- **Shared visual tokens belong in `packages/tokens` (`@moingaymotdoan/tokens`).** All 7 Quiet themes, 6 reading fonts, 3 reading scales, and motion/spacing tokens live here. If you change any theme color, font, or motion token in `apps/web/src/app.css`, update `packages/tokens/src/` in the same change — `packages/tokens/src/tokens.test.ts` enforces hex-for-hex CSS parity.
- **API & offline contracts are shared.** Any change to `functions/history` endpoints, `/data/*.json` payloads, or `scripts/build-mobile-pack.mjs` SQLite schema must preserve backward compatibility and update contract tests (`packages/core` `contract-compat.test.ts`).
- **Feature parity gate.** When adding or changing a user-facing feature in `apps/web` or `apps/mobile`, implement it on both platforms (or explicitly document an intentional platform difference in `docs/parity.md`). Use Vietnamese terminology from `GLOSSARY.md` (`đoạn`, never `chương`).
