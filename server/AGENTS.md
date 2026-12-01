# Repository Guidelines

## Project Overview

This workspace is the Bun/Hono API for the bhvr TypeScript starter. It demonstrates typed HTTP calls from the React client; it does not implement chat, auth, or persistence.

## Architecture & Data Flow

- `src/index.ts` exports one Hono `app` by name and as default for Bun. Global CORS runs before the handlers: `GET /` returns text and `GET /hello` returns JSON typed as `ApiResponse`. The shared contract’s `success` field is the literal `true`, not a boolean error flag.
- `src/client.ts` derives `AppType` from the chained app and exposes `hcWithType` through `server/client`. Keep its `app` import type-only so the browser does not load server code.
- `../client/src/routes/index.tsx` calls `client.hello.$get()` directly, without a Vite proxy. The URL is `VITE_SERVER_URL` or `http://localhost:3000`. The caller checks `res.ok` before parsing JSON and infers the response type from RPC.

## Key Directories

- `src/` — HTTP handlers and the browser-safe RPC factory.
- `../shared/src/` — cross-workspace contracts, re-exported from `../shared/src/index.ts`.
- `dist/` — generated JavaScript and declarations consumed via workspace exports. Edit `src/`, not `dist/`.

## Development Commands

Run from the monorepo root (`..`):

| Command | Use |
| --- | --- |
| `bun install` | Install all workspaces; postinstall builds `shared` and `server`. |
| `bun run dev:server` | Watch the Bun entry point and emit server declarations with `tsc --watch`. This does not start the shared watcher. |
| `bun run dev` | Start the API, Vite client, and shared watcher together. |
| `bun run build:server` | Build shared first, then type-check and emit the server with `tsc`. Use `bun run build:client` to check RPC changes against the UI as well. |
| `bun run lint` | Run Biome across the repository. |

## Code Conventions & Common Patterns

- Register RPC-visible endpoints in the chain that defines `app`, with inline handlers that return `c.text` or `c.json`. Detached route registrations do not update the exported RPC type.
- Import contracts with `import type` from `shared`, not `shared/types` or sibling source paths. Use PascalCase for types, camelCase for functions, tabs, and double quotes.
- Handlers are stateless; there is no DI container, custom error envelope, or async I/O pattern. `/hello` is declared `async` but performs no I/O. Unhandled errors use Hono defaults.

## Important Files

- `package.json` — server scripts and the `server` and `server/client` export targets.
- `tsconfig.json` — extends the root strict config and emits JS plus declarations from `src/` to `dist/`.
- `../turbo.json` and `../biome.json` — workspace build ordering and lint/format rules. Prefer manifests and source over README examples when they disagree.

## Runtime/Tooling Preferences

Use Bun to install and run the API; the root manifest declares `bun@1.2.4`. Update `../bun.lock` for dependency changes, not the stale server-local `bun.lock`. Builds run `shared` → `server` → `client`; rebuild upstream packages if browser RPC types lag behind the running server. Keep generated `dist/` and `.turbo/` outputs out of commits.

## Testing & QA

- No automated tests, runner, CI workflow, or coverage threshold is configured. Root `bun run test` and `bun run type-check` have no corresponding workspace scripts; use `bun run build:server` for a TypeScript check.
- With dev running, `curl -fsS http://localhost:3000/hello` should return `{"message":"Hello BHVR!","success":true}`. For an end-to-end check, click **Call API** on the client home page and expect **Hello BHVR!** and **Success: true**.


## Hono CLI

Run `npx hono --help` first, and use the CLI instead of a dev server.