# Queued Promotion

The `agent:queued` label marks an issue as "ready for agent work, but waiting on its blockers." When the last blocker closes, `.github/workflows/agent-promote-queued.yml` flips the label to `agent:implement`, which triggers the normal `agent-implement.yml` flow.

## Trigger

The workflow listens for `issues: closed` events, whether the close came from a merged PR (`Closes #N`), a manual close, or `gh issue close`. Closes with `state_reason == 'not_planned'` are skipped: a wontfix'd blocker is not a completion signal.

## Dependency model

Blockers are read from GitHub's native issue dependencies ("blocked by" / "blocking"), queried through the GraphQL `blocking` and `blockedBy` connections. The workflow does **not** parse "Blocked by #N" prose, and does not treat the sub-issue/parent relation as blocking.

## Application

A human applies `agent:queued`. Nothing downgrades `agent:implement` on a blocked issue to `agent:queued`: label an issue `agent:implement` before its blockers close and the run starts anyway.

## Behavior per dependent

When blocker `X` closes, the workflow walks `X.blocking` and, for each open dependent `Y`:

| Y's state | Action |
| --- | --- |
| Missing `agent:queued` | Silent skip. |
| Has `agent:in-progress` | Silent skip — a run is already going. |
| Is a sub-issue | Refuse: remove `agent:queued`, add `agent:blocked`, comment that the parent PRD should be labeled instead. |
| Still has other open blockers | Silent skip until the last one closes. |
| No open blockers, still `agent:queued` | Remove `agent:queued`, comment, add `agent:implement`. |

## Races

Two blockers closing together fire two runs. Instead of a concurrency group, the flip re-reads `Y`'s labels just before mutating and exits if `agent:queued` is already gone. `agent-implement.yml` also refuses when an open PR already targets `Y`.

## `AGENT_PAT`

Labels added with `GITHUB_TOKEN` do not trigger workflows. Promotion uses `AGENT_PAT` when the secret exists; otherwise `agent:implement` lands but nothing runs until a human re-adds it.
