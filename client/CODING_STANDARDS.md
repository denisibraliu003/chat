# Client Coding Standards

Rules for how `client/src` is laid out and named. They apply to every new or moved file.

## Folder layout

```
src/
  assets/                  imported assets (Vite-processed)
  lib/                     app-wide non-UI setup shared by modules and routes
    api.ts                 typed RPC client for the Hono server
    auth/                  Better Auth client and session query
    query-keys.ts          every React Query key
  modules/                 one folder per feature
    <module>/
      pages/               page components the routes render, one folder each
      components/          components owned by this module
      hooks/               hooks owned by this module, one file each (use-enter-app.ts)
      utils/               non-UI helpers, schemas, and their tests
  routes/                  TanStack file routes (thin, see below)
  shared/                  feature-agnostic code used by more than one module
    components/
      form/                form kit: create-form.tsx, form-context.ts, types.ts
        form-input/form-input.tsx
        …
      theme-toggle/theme-toggle.tsx
    hooks/                 shared hooks, one file each
    utils/                 shared non-UI helpers
```

Create `pages/`, `components/`, `hooks/`, or `utils/` inside a module or `shared/` only when it holds a file; git does not keep empty folders.

## Naming

- File and folder names are kebab-case: `form-input.tsx`, `auth-errors.ts`, `sign-in-page/`.
- Component, type, and hook identifiers keep their usual casing: `FormInput`, `useSession`.
- Tests sit next to the file they test and add `.test`: `auth-errors.test.ts`.
- Route files follow TanStack's file-routing names (`__root.tsx`, `_authenticated.tsx`, `sign-in.tsx`).

## Components

- One component per file. A helper component used by only one other component still gets its own file.
- Each component lives in its own folder named after it: `google-button/google-button.tsx`.
- Compound components: the root file defines the root and attaches the parts with `Object.assign`. Each part lives in its own sub-folder of the root's folder:

  ```
  auth-layout/
    auth-layout.tsx                        AuthLayout = Object.assign(AuthLayoutRoot, { Header, Title, … })
    auth-layout-header/auth-layout-header.tsx
    auth-layout-title/auth-layout-title.tsx
  ```

  Prefer composing parts (`<AuthLayout.Title>…</AuthLayout.Title>`) over passing content through many props.
- Feature-agnostic components used by two or more modules go in `shared/components/` (hooks in `shared/hooks/`, helpers in `shared/utils/`). A feature component another module needs stays in its module and is imported by path (home renders `~/modules/auth/components/sign-out-button/sign-out-button`).

## Conditional rendering

Render conditional JSX with [`@commonkit/conditional`](https://github.com/Denis-Ibraliu/commonkit/blob/main/packages/conditional/README.md), not `&&` or ternaries between elements.

- One branch: `<If condition={…}>…</If>`.
- Two or more branches: `<Switch>` with `<Switch.Case condition={…}>` per branch and exactly one `<Switch.Default>`. The first true case renders.

```tsx
<If condition={error !== null}>
	<p role="alert">{error}</p>
</If>

<Switch>
	<Switch.Case condition={greeting.isPending}>Loading…</Switch.Case>
	<Switch.Case condition={greeting.isError}>Could not load your greeting.</Switch.Case>
	<Switch.Default>{greeting.data?.message}</Switch.Default>
</Switch>
```

- `condition` is a `boolean`: write `Boolean(description)` or `error !== null`, not the bare value.
- Children are evaluated even when the condition is false. Keep them safe for that case: use optional chaining (`greeting.data?.message`), and never read a property that only exists when the condition holds (`user.name` behind `condition={user !== null}`).
- Ternaries that pick a prop value stay as they are: `aria-label={revealed ? "Hide password" : "Show password"}`.
- An early `return null` before the JSX is fine (`FormError`).

## Modules

- A module is one feature (`auth`, `home`). Everything that only that feature uses lives inside it.
- There is no module entry or barrel file. Routes import pages by path: `~/modules/auth/pages/sign-in-page/sign-in-page`.
- Pages stay thin: they compose the module's components and hold no data fetching, mutations, or form logic. `SignInPage` is `AuthLayout` + `GoogleButton` + `SignInForm`; the form owns submission, and logic reused by several components lives in a hook (`useEnterApp`).
- Setup shared across modules (the Better Auth client, the session query, the API client) lives in `lib/`, not in a module.
- Queries and mutations live in hooks (`useGreeting`), not inline in components. Their keys come from `queryKeys` in `~/lib/query-keys`; never write a key array inline. Add new keys there.

## Routes

Route files hold only route configuration: `beforeLoad` guards, `validateSearch`, `head`, and `component`. The component is a page from `modules/<module>/pages/`. Components read route data with `getRouteApi("/path")`, not through the route file's `Route` export.

## Imports

- No `index.ts`, `index.tsx`, or other re-export-only files. Import the file itself: `~/shared/components/form/create-form`.
- Import project files through `~/` (= `src/`). Only same-folder siblings use `./x`.
