# Repository Guidelines

## Project Overview

This is a bhvr TypeScript starter: a React page demonstrates a typed call to a Bun/Hono API. The current app has no chat, authentication, or persistence.

## Architecture & Data Flow

- The home route calls `client.hello.$get()` on **Call API**. The browser talks directly to Hono with CORS enabled; Vite does not proxy API requests. Set `VITE_SERVER_URL` to override `http://localhost:3000`.
- The server returns a payload typed as `ApiResponse` from `shared`. `server/client` derives its RPC types from the chained Hono app and exposes `hcWithType`. Infer response types from the RPC call in the UI rather than duplicating the contract.
- Turbo builds `shared` → `server` → `client`. The `shared` and `server/client` exports resolve to compiled JS and declarations in `dist/`; rebuild upstream packages if consumer types look stale.

## Key Directories

- `client/src/routes/` — TanStack file routes: `__root.tsx` is the layout and `index.tsx` handles `/` and the API demo.
- `server/src/` — Hono HTTP handlers and the browser-safe RPC client factory.
- `shared/src/` — cross-workspace contracts; re-export public types from `shared/src/index.ts` and import them from `shared`, not `shared/types`.

## Development Commands

Run from the repository root:

| Command | Use |
| --- | --- |
| `bun install` | Install workspaces and build `shared` and `server` on postinstall. |
| `bun run dev` | Run Vite, Hono, and the TypeScript watchers. `bun run dev:client` and `bun run dev:server` start only the selected workspace. |
| `bun run build` | Compile shared/server JS and declarations, then type-check and bundle the client. Use `bun run build:client` or `bun run build:server` for a narrower build with dependencies. |
| `bun run lint` | Run Biome lint from the root. `bun run format` rewrites files; prefer scoped formatting for small changes. |

## Code Conventions & Common Patterns

- Follow `biome.json`: tabs, double quotes, and recommended lint rules. Use `import type` for type-only dependencies, PascalCase for components/types, and named `Route` exports in route files. Style UI with Tailwind utilities.
- Register Hono endpoints in the chain that defines `app` to preserve RPC inference. Use workspace exports for cross-package imports; do not import another workspace's source or `dist/` by relative path.
- `client/src/main.tsx` provides one React Query client; the home route creates its RPC client at module scope and keeps the displayed result in local React state. There is no DI container or global app store.
- Await the RPC response, check `res.ok` before parsing JSON, and distinguish HTTP errors from thrown request failures. The demo logs both and does not expose an error to the user or reject the React Query mutation.

## Important Files

- `client/src/main.tsx` mounts React and wires up the router and Query client. `client/vite.config.ts` registers the TanStack Router plugin before React and enables Tailwind. Edit route sources, not the generated `client/src/routeTree.gen.ts`; keep it available because the client build type-checks before Vite runs.
- `server/src/index.ts` defines the Hono app and `/` and `/hello` endpoints. `server/src/client.ts` is the type-inferred RPC export; `shared/src/types/index.ts` defines `ApiResponse`.
- `package.json`, workspace manifests, `turbo.json`, and `biome.json` are authoritative for commands; README examples that reference `App.tsx`, ESLint, or `shared/types` are stale.

## Runtime/Tooling Preferences

- Use Bun for installs and to run the server. The root manifest declares `bun@1.2.4`; use the root `bun.lock`, not the nested `server/bun.lock`, for workspace dependency changes.
- The repo does not pin Node. If the Vite CLI uses Node, use Node 22.12+ for the current router tooling. Do not commit `dist/`, `node_modules/`, or `.turbo/` outputs.

## Testing & QA

- No automated project tests, CI, or coverage threshold are configured. `bun run test` and `bun run type-check` dispatch to Turbo but no workspace implements those tasks. Use the relevant build for TypeScript checking and Biome for lint.
- For an end-to-end smoke check, start `bun run dev`. `curl -fsS http://localhost:3000/hello` should return `{"message":"Hello BHVR!","success":true}`. Open the Vite URL and click **Call API**; the UI should display the message and `Success: true`.
