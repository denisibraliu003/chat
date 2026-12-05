# TASK

You are running the scheduled architecture-review pass. Find one fresh
deepening opportunity in this codebase and draft it as a PRD.

This is an unattended CI run. There is no user to grill, no HTML report to
write. Your job is:

1. List prior proposals labelled `source:architecture-review` (open and
   closed) so you don't re-propose them.
2. Explore the codebase.
3. Pick **one** top candidate.
4. Draft its PRD in the `/to-prd-project` template. The workflow publishes
   the issue and applies the `source:architecture-review` label.

The full process — including the methodology (deletion test, deepening,
glossary), the loose-duplicate rule, the PRD shape, and the exact `<output>`
schema — is documented in the project skill
`improve-codebase-architecture-project`. Follow it.

# CONTEXT

Read `AGENTS.md`, `GLOSSARY.md`, and any relevant ADRs under `docs/adr/`
before proposing anything. Treat ADRs as binding — do not propose changes
that contradict a recorded decision.

# RULES

- Read-only everywhere. No commits, no edits to `GLOSSARY.md`, ADRs, or
  source files, no `gh issue create`, no `gh issue edit`.
- One PRD per run. If every reasonable candidate is already covered by a
  prior `source:architecture-review` proposal, emit a `skipped` output and
  stop.
- No questions to a user — there is none. Make the call.
