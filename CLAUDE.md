@AGENTS.md

## Agent skills

### Issue tracker

Issues and specs live in GitHub Issues for `denisibraliu003/chat`. See `docs/agents/issue-tracker.md` before reading or publishing tickets.

### Triage labels

Use the five default triage labels. See `docs/agents/triage-labels.md` when mapping a triage role to a tracker label, and for the `agent:*` labels that drive the agent workflows.

### Agent workflows

GitHub Actions run Claude Code on labeled issues and PRs: `.github/workflows/agent-*.yml` hold the label state machine, `.sandcastle/<task>/` hold the driver scripts and prompts. A PRD flows `/to-prd-project` → `agent:to-issues` (or `/to-issues-project`) → `agent:implement` → `agent:review` → human merge. `bun run check` is the gate both agents and CI run. Usage and setup: `docs/software-factory.md`.

### Domain docs

This repo uses a single-context layout. See `docs/agents/domain.md` before exploring domain terminology or architectural decisions.