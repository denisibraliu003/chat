# Triage Labels

When a skill refers to a canonical triage role, use the corresponding GitHub label.

| Canonical role | Label in our tracker | Meaning |
| --- | --- | --- |
| `needs-triage` | `needs-triage` | Maintainer needs to evaluate the issue. |
| `needs-info` | `needs-info` | Waiting on the reporter for more information. |
| `ready-for-agent` | `ready-for-agent` | Fully specified and ready for an agent. |
| `ready-for-human` | `ready-for-human` | Requires human implementation. |
| `wontfix` | `wontfix` | Will not be acted on. |

If tracker labels change, update the second column; keep the canonical roles unchanged.

## Agent state labels

The `agent:*` labels drive the GitHub Actions workflows in `.github/workflows/agent-*.yml` and track an issue's or PR's position in the AFK-agent flow. `ready-for-agent` is a triage state only; adding `agent:implement` is what starts a run.

| Label | Applies to | Meaning |
| --- | --- | --- |
| `agent:implement` | Issue, PRD, PR | Trigger. On an issue: implement it on `agent/issue-<n>-…` and open a draft PR. On a PRD (an issue with sub-issues): implement the next open sub-issue on `agent/prd-<n>-…`, then re-label itself until none remain. On a PR: address the unresolved review conversation. |
| `agent:to-issues` | PRD | Trigger. Break the PRD into ordered native sub-issues. |
| `agent:review` | PR | Trigger. Run the `code-review` skill, commit fixes, post a review, mark the PR ready. Added automatically when an implement run opens or finishes a PR. |
| `agent:update-branch` | PR | Trigger. Merge the base branch into the PR and resolve conflicts. |
| `agent:queued` | Issue | Waiting on native "blocked by" issues. Becomes `agent:implement` when the last blocker closes; see [queued-promotion.md](./queued-promotion.md). |
| `agent:in-progress` | Issue, PRD, PR | A run is active. Removed when the run ends. |
| `agent:blocked` | Issue, PRD, PR | A run failed or was refused; the comment says why. Fix the cause, then re-add the trigger label. |
| `source:architecture-review` | PRD | Proposed by the scheduled architecture-review workflow. Review it, then add `agent:to-issues`. |
