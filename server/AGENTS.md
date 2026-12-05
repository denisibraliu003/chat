# Repository Guidelines

## Project Overview

This workspace is the Bun/Hono API for the bhvr TypeScript starter. It demonstrates typed HTTP calls from the React client; it implements email/password auth (Better Auth) on Neon Postgres via Drizzle; chat is not implemented.

## Architecture & Data Flow

- `src/index.ts` validates env (`src/env/env.ts`, Zod, fails fast), builds the app with `createApp({ db, config })` from `src/createApp.ts`, and default-exports `{ port, fetch }` for Bun. The app has an `/api` base path, CORS restricted to `CLIENT_URL` with credentials, and one router per folder under `src/routes/` (`src/routes/hello/hello.ts`, file named after its folder, no index files) mounted with `.route()`. Better Auth is mounted at `/api/auth/*` (`src/auth/auth.ts`; passwords 8–64, Google as the only social provider, account linking off) and is the only public route. `createApp` registers `requireAuth(auth)` (`src/auth/requireAuth.ts`) once, after the Better Auth handler and before every router: it sets `user`/`session` or returns 401, so every other `/api` path requires a session. Build routers with `createRouter()` from the same file so handlers can read `c.var.user`; mount them after the guard and never attach the guard per router. A router that needs the database default-exports a factory taking `db` (`onboarding(db)`). `GET /api/hello` (a placeholder router) returns an `ApiResponse` greeting the User by name. `src/routes/onboarding/onboarding.ts` serves `GET /api/onboarding` (`{ status: "pending" | "skipped" | "completed" }`), `POST /api/onboarding/complete` (body validated by `completeOnboardingSchema` from `shared` via `@hono/zod-validator`) and `POST /api/onboarding/skip`; both POSTs return 409 unless the status is pending. Server code reads config only from the env module. Copy `.env.example` to `.env`. The shared contract’s `success` field is the literal `true`.
- `src/client.ts` derives `AppType` from `createApp`'s return type and exposes `hcWithType` (sends credentials) through `server/client`. Keep its import type-only so the browser does not load server code.
- `../client/src/routes/_authenticated/index.tsx` calls `client.api.hello.$get()` directly, without a Vite proxy. The URL is `VITE_SERVER_URL` or `http://localhost:3000`. The caller checks `res.ok` before parsing JSON and infers the response type from RPC.

## Database & Env

- Env keys (`.env.example`): `CLIENT_URL`, `PORT`, `DATABASE_URL` (Neon pooled, runtime, prepared statements off), `DATABASE_URL_UNPOOLED` (direct, migrations), `BETTER_AUTH_SECRET` (32+ chars), `BETTER_AUTH_URL` (API origin), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (setup: `../docs/google-oauth.md`). Never commit `.env`.
- From `server/`: `bun run auth:schema` regenerates `src/db/schema/auth-schema.ts` with the Better Auth CLI; `bun run db:generate` writes SQL into committed `drizzle/`; `bun run db:migrate` applies it. Do not use `drizzle-kit push`. After changing auth config, run `auth:schema` then `db:generate`. Our own tables live in other files under `src/db/schema/` (`profile-schema.ts`: `user_profile`, created when onboarding is completed or skipped, and `user_platform_interest`) and are merged into `schema` in `src/db/db.ts`; never add them to `auth-schema.ts`, which the CLI overwrites.

## Key Directories

- `src/` — HTTP handlers and the browser-safe RPC factory.
- `../shared/src/` — cross-workspace contracts, re-exported from `../shared/src/index.ts`.
- `dist/` — generated JavaScript and declarations consumed via workspace exports. Edit `src/`, not `dist/`.

## Development Commands

Run from the monorepo root (`..`):

| Command | Use |
| --- | --- |
| `bun install` | Install all workspaces; postinstall builds `shared` and `server`. |
| `bun run dev:server` | Watch the Bun entry point and emit server declarations with `tsc --watch` plus `tsc-alias --watch`. This does not start the shared watcher. |
| `bun run dev` | Start the API, Vite client, and shared watcher together. |
| `bun run build:server` | Build shared first, then type-check and emit the server with `tsc && tsc-alias`. Use `bun run build:client` to check RPC changes against the UI as well. |
| `bun run lint` | Run oxlint across the repository (`lint:fix` applies fixes). |

## Code Conventions & Common Patterns

- Register RPC-visible endpoints in the chain that defines `app`, with inline handlers that return `c.text` or `c.json`. Detached route registrations do not update the exported RPC type.
- Import contracts with `import type` from `shared`, not `shared/types` or sibling source paths. Use PascalCase for types, camelCase for functions, tabs, and double quotes.
- Import project files as `~/…` (= `src/`, declared in `tsconfig.json` `paths`); only same-folder siblings stay `./x`. Bun resolves `~/` at runtime and Vitest via its config alias; `tsc-alias` rewrites it to relative paths in `dist/` because the client reads those declarations for RPC types.
- Handlers are stateless; there is no DI container. `createApp`'s `onError` passes `HTTPException` responses through and turns any other thrown error into a logged `{ "message": "Internal Server Error" }` JSON 500.

## Important Files

- `package.json` — server scripts and the `server` and `server/client` export targets.
- `tsconfig.json` — extends the root strict config, declares the `~/*` path alias, and emits JS plus declarations from `src/` to `dist/` (post-processed by `tsc-alias`).
- `../turbo.json`, `../.oxlintrc.json` and `../.oxfmtrc.json` — workspace build ordering, lint rules and formatter config. Prefer manifests and source over README examples when they disagree.

## Runtime/Tooling Preferences

Use Bun to install and run the API; the root manifest declares `bun@1.2.4`. Update `../bun.lock` for dependency changes, not the stale server-local `bun.lock`. Builds run `shared` → `server` → `client`; rebuild upstream packages if browser RPC types lag behind the running server. Keep generated `dist/` and `.turbo/` outputs out of commits.

## Testing & QA

- Vitest (`vitest run` on Node, via Turbo in `bun run check`; `bun run test:watch` in `server/` for watch mode, config in `vitest.config.ts`, which resolves `~/`) builds the app with `createTestApp()` (`src/testing/testApp.ts`): PGlite migrated from `drizzle/` and a fixed config, so no network or secrets. Assert over `app.request()`.
- Smoke test with dev running: `curl -i http://localhost:3000/api/hello` returns 401. Sign up with `curl -c jar -H 'Content-Type: application/json' -H 'Origin: http://localhost:5173' -d '{"name":"Ada","email":"a@example.com","password":"password123"}' http://localhost:3000/api/auth/sign-up/email`, then `curl -b jar http://localhost:3000/api/hello` returns `{"message":"Hello Ada!","success":true}`.

## Hono CLI

Run `npx hono --help` first, and use the CLI instead of a dev server.