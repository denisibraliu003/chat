# Repository Guidelines

## Project Overview

The intended product is **Unified Chat**, a shared inbox across messaging platforms. Use `GLOSSARY.md` for domain terminology. The running code is still the bhvr TypeScript starter: a React page demonstrates a typed call to a Bun/Hono API. Chat, auth, and persistence are not implemented.

## Architecture & Data Flow

- **Call API** on `/` triggers a React Query mutation that calls `client.hello.$get()`. The browser talks directly to the CORS-enabled Hono server, not through Vite. Set `VITE_SERVER_URL` in the shell or `client/.env.local` to change the API origin from `http://localhost:3000`.
- Hono returns `ApiResponse` from `shared`. The `server/client` factory `hcWithType` derives RPC types from the exported Hono app. Both package exports resolve to compiled JS and declarations in `dist/`; rebuild upstream if the client sees stale types.

## Key Directories

- `client/src/routes/` — TanStack file routes: `__root.tsx` owns the layout; `index.tsx` owns `/` and the API demo.
- `server/src/` — Hono endpoints in `index.ts`; browser-safe RPC factory in `client.ts`.
- `shared/src/` — cross-workspace contracts. Re-export public types through `shared/src/index.ts`; `shared/types` is not a package export.

## Development Commands

Run from the repository root:

| Command | Use |
| --- | --- |
| `bun install` | Install all workspaces and build `shared` and `server` on postinstall. |
| `bun run dev` | Start Vite, Hono, and both upstream TypeScript watchers. `dev:client` and `dev:server` start only the named workspace, without upstream watchers. |
| `bun run build` | Build `shared` → `server` → `client`. Use `bun run build:client` or `bun run build:server` for narrower builds that still include dependencies. |
| `bun run lint` | Run Biome. `bun run format` rewrites the repo; format only edited source files to avoid touching generated routes. |

## Code Conventions & Common Patterns

- Follow `biome.json`: tabs, double quotes, recommended lint rules, and import organization. Use PascalCase for components and types, named `Route` exports for route files, and Tailwind utilities for styling.
- Register endpoints in the chain that defines `app` so their types reach `hcWithType`. Keep the factory's `app` import type-only; use package exports for cross-workspace imports and infer client payloads from RPC rather than duplicating contracts.
- `client/src/main.tsx` provides one React Query client. The home route keeps the RPC client at module scope and stores the displayed result in local React state. There is no DI container or global app store.
- Await the response and check `res.ok` before parsing JSON. `ApiResponse.success` is literally `true`, not a failure flag. The demo logs non-OK responses and thrown errors separately but leaves the previous result intact and resolves the mutation. Reject the mutation if the UI needs React Query error state.

## Important Files

- `client/src/main.tsx` mounts React and wires the router and query provider. `client/vite.config.ts` puts the TanStack Router plugin before React and enables Tailwind.
- Edit `client/src/routes/`, not `client/src/routeTree.gen.ts`. If the generated tree is missing or stale, regenerate it with `bun run dev:client` before building: the client runs `tsc -b` before Vite.
- Use the workspace manifests, `turbo.json`, and `biome.json` as tooling references. README examples using `App.tsx`, raw `fetch`, detached Hono route registration, ESLint, or `shared/types` are stale.

## Runtime/Tooling Preferences

- Use Bun for installs and for the server. The root manifest declares `bun@1.2.4`; make workspace dependency changes against root `bun.lock`, not the standalone `server/bun.lock`.
- The repo does not pin Node. If running Vite on Node, use a version supported by the locked router tooling (`^20.19.0 || >=22.12.0`). Keep `dist/`, `node_modules/`, and `.turbo/` out of commits.

## Testing & QA

- No first-party tests, test runner, CI workflow, or coverage requirement is configured. The root `test` and `type-check` scripts call Turbo, but no workspace implements either task. Use the narrowest relevant build for TypeScript checks and Biome for lint.
- For asset-only changes, use `bun run build:client --force` when checking the bundle: Turbo's build inputs omit CSS, SVG, and `public/` assets.
- Smoke test: start `bun run dev`, then run `curl -fsS http://localhost:3000/hello` and expect `{"message":"Hello BHVR!","success":true}`. Open the URL printed by Vite and click **Call API**; expect `Message: Hello BHVR!` and `Success: true`.
