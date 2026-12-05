# Repository Guidelines

## Project Overview

The intended product is **Unified Chat**, a shared inbox across messaging platforms. Use `GLOSSARY.md` for domain terminology. The running code is still the bhvr TypeScript starter: a React page demonstrates a typed call to a Bun/Hono API. Email/password auth (Better Auth) and Neon Postgres persistence exist on the server; chat is not implemented. The client has `/sign-in` and `/sign-up` pages, a pathless `_authenticated` layout route guard (session held only in React Query under `["session"]`), and a Sign out button on home; both pages offer Sign in with Google (`GoogleButton`), and `/sign-in` shows an `?error=` OAuth failure message. The guard also sends a User whose onboarding is pending to `/onboarding` (work details → platforms → review, a client-side draft submitted once at **Done**); completing or exiting it is final, after which `/onboarding` redirects to `/`. Option lists (`ROLE_IDS`, `TEAM_SIZE_IDS`, `PLATFORM_IDS` and their labels) live in `shared`.

## Architecture & Data Flow

- Home (`/`, under `_authenticated`) runs a React Query query that calls `client.api.hello.$get()` (client in `client/src/shared/lib/api.ts`) and shows the greeting. The browser talks directly to the CORS-enabled Hono server, not through Vite. Set `VITE_SERVER_URL` in the shell or `client/.env.local` to change the API origin from `http://localhost:3000`.
- Hono returns `ApiResponse` from `shared`. The `server/client` factory `hcWithType` derives RPC types from the exported Hono app. Both package exports resolve to compiled JS and declarations in `dist/`; rebuild upstream if the client sees stale types.

## Key Directories

- `client/src/` — layout, naming, and module rules are in `client/CODING_STANDARDS.md`. `routes/` holds thin TanStack file routes (`__root.tsx` owns the layout and router context; `_authenticated.tsx` guards its children); page components live in `modules/<feature>/pages/`, and cross-module code in `shared/` (`components/`, `hooks/`, `utils/`, and `lib/` for auth/API setup).
- `server/src/` — Hono endpoints in `index.ts`; browser-safe RPC factory in `client.ts`.
- `shared/src/` — cross-workspace contracts. Re-export public types through `shared/src/index.ts`; `shared/types` is not a package export.
- `.github/workflows/` — `test.yml` is CI; its `check` job is the required context. `agent-*.yml` and `architecture-review.yml` run Claude Code on labeled issues and PRs (see `docs/agents/triage-labels.md`).
- `.factory/` — driver scripts (`<task>/<task>.ts`, run with Bun) and prompts for those workflows. `agent.ts` runs the `claude` CLI headless (installed by each workflow) and validates its `<output>` block with Zod.

## Development Commands

Run from the repository root:

| Command | Use |
| --- | --- |
| `bun install` | Install all workspaces and build `shared` and `server` on postinstall. |
| `bun run dev` | Start Vite, Hono, and both upstream TypeScript watchers. `dev:client` and `dev:server` start only the named workspace, without upstream watchers. |
| `bun run build` | Build `shared` → `server` → `client`. Use `bun run build:client` or `bun run build:server` for narrower builds that still include dependencies. |
| `bun run lint` | Run oxlint (`lint:fix` applies fixes). It skips vendored `.agents/`, `.claude/`, and `.heroui-docs/`. |
| `bun run format` | Check formatting with oxfmt (2-space indentation, double quotes, sorted imports; JS/TS/JSON/CSS only); writes nothing. `format:fix` rewrites files. |
| `bunx turbo run //#quality` | Run lint and format checks in parallel; `//#quality:fix` runs `lint:fix` then `format:fix`. |
| `bun run check` | Lint, type-check, build, and test: the gate CI and agents run before committing. |

## Code Conventions & Common Patterns

- A Lefthook `pre-commit` hook (`lefthook.yml`, installed by `bun install`) runs `oxlint --fix` then `oxfmt` on staged files and re-stages the fixes; it blocks the commit on lint errors it can't fix. It runs no type-check or tests. Skip it for one commit with `LEFTHOOK=0 git commit ...`.
- Follow `.oxlintrc.json` (oxlint) for lint rules and `.oxfmtrc.json` (oxfmt) for formatting: 2-space indentation, double quotes, and sorted imports. Use PascalCase for components and types, named `Route` exports for route files, and Tailwind utilities for styling.
- Register endpoints in the chain that defines `app` so their types reach `hcWithType`. Keep the factory's `app` import type-only; use package exports for cross-workspace imports and infer client payloads from RPC rather than duplicating contracts.
- Inside `client/src` and `server/src`, import project files through `~/` (= that workspace's `src/`), e.g. `~/shared/lib/auth/session`; only same-folder siblings stay `./x`. The server's `tsc-alias` build step rewrites `~/` to relative paths in `dist/`, so the client can read the RPC types.
- `client/src/main.tsx` provides one React Query client. The home route keeps the RPC client at module scope and stores the displayed result in local React state. There is no DI container or global app store.
- Await the response and check `res.ok` before parsing JSON. `ApiResponse.success` is literally `true`, not a failure flag. The demo logs non-OK responses and thrown errors separately but leaves the previous result intact and resolves the mutation. Reject the mutation if the UI needs React Query error state.

## Important Files

- `client/src/main.tsx` mounts React and wires the router and query provider. `client/vite.config.ts` puts the TanStack Router plugin before React and enables Tailwind.
- Edit `client/src/routes/`, not `client/src/routeTree.gen.ts`. If the generated tree is missing or stale, regenerate it with `bun run dev:client` before building: the client runs `tsc -b` before Vite.
- Use the workspace manifests, `turbo.json`, `.oxlintrc.json`, and `.oxfmtrc.json` as tooling references. README examples using `App.tsx`, raw `fetch`, detached Hono route registration, ESLint, or `shared/types` are stale.

## Runtime/Tooling Preferences

- Use Bun for installs and for the server. The root manifest declares `bun@1.2.4`; make workspace dependency changes against root `bun.lock`, not the standalone `server/bun.lock`.
- The repo does not pin Node. If running Vite on Node, use a version supported by the locked router tooling (`^20.19.0 || >=22.12.0`). Keep `dist/`, `node_modules/`, and `.turbo/` out of commits.

## Testing & QA

- `bun run check` is the full gate; `.github/workflows/test.yml` runs the same scripts as parallel jobs on every PR. The `client` and `server` workspaces run their tests with Vitest (`vitest run`, `test:watch` for watch mode; the client uses happy-dom and reuses `vite.config.ts`), cached per package by `turbo test`. The build typechecks every workspace, `type-check` covers `.factory/`, and `.factory` tests run from the root `test` script. Add workspace tests with Vitest and a `test` script so Turbo picks them up.
- For asset-only changes, use `bun run build:client --force` when checking the bundle: Turbo's build inputs omit CSS, SVG, and `public/` assets.
- E2E: `bun run e2e` runs the Playwright suite (`e2e/`, Chromium only) against the built client (`vite preview` on :5173) and `server/src/testing/e2e-server.ts` (Bun, in-memory PGlite, :3000); no secrets needed. Run `bunx playwright install chromium` once in `e2e/`. It is not part of `bun run check`; CI runs it in the `e2e` job, which the required `check` job depends on.
- Smoke test: start `bun run dev` (needs `server/.env`, see `server/AGENTS.md`). `/api/hello` now requires a session: `curl -i http://localhost:3000/api/hello` returns 401; sign up and call it with the cookie as described in `server/AGENTS.md`. In the browser, open `http://localhost:5173/sign-up` and create an account (you land on `/onboarding`; **Exit setup** or **Done** takes you to `/`, greeted by name); **Sign out** returns to `/sign-in`, where the same credentials sign back in. The same flows are automated in `e2e/tests/auth.spec.ts` and `e2e/tests/onboarding.spec.ts` (`bun run e2e`).

## UI & Theming

- The UI uses HeroUI v3 (`@heroui/react`, `@heroui/styles`); the vendored docs are in `client/.heroui-docs/`.
- `next-themes` at the entry point (`client/src/main.tsx`) is the only theme controller. Don't use HeroUI's `useTheme`.
- Use theme tokens (`bg-background`, `text-muted`, `bg-default`, ...), not hard-coded colours. Tailwind's `dark:` comes from `@heroui/styles` and follows the class/`data-theme` choice.
- `client/index.html` stays script-free apart from the entry module; flash prevention is CSS-only in `index.css`.
