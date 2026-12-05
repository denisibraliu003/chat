# Software factory

GitHub labels hand work to Claude Code. You put a label on an issue or PR; a workflow in `.github/workflows/` picks it up, runs the matching script in `.factory/` on a GitHub Actions runner, pushes commits, and talks back through comments and labels. You stay the reviewer and the one who merges.

```mermaid
flowchart LR
  idea[Idea] -->|/to-prd-project| prd[PRD issue]
  arch[architecture-review, weekdays] -->|source:architecture-review| prd
  prd -->|agent:to-issues| subs[PRD with sub-issues]
  subs -->|agent:implement| loop[one sub-issue per run on agent/prd-N-...]
  loop -->|next open sub-issue| loop
  loop -->|all closed| review[agent:review]
  issue[Single issue] -->|agent:implement| pr[draft PR on agent/issue-N-...]
  pr --> review
  review --> ready[PR ready for review]
  ready -->|your comments + agent:implement| fix[address feedback]
  fix --> ready
  ready -->|conflicts: agent:update-branch| ready
  ready -->|you merge| done[main]
```

## One-time setup

1. **`CLAUDE_CODE_OAUTH_TOKEN`** repo secret: run `claude setup-token` and paste the token. Every agent run bills to that Claude account.
2. **`AGENT_PAT`** repo secret: a fine-grained personal access token for this repo with read/write on Contents, Issues, Pull requests, and Workflows. Labels and pushes made with the default `GITHUB_TOKEN` do not trigger other workflows, so without it the chain stops at every hand-off (implement → review, sub-issue → next sub-issue, queued → implement) and you re-add the label by hand. It also lets agents push changes under `.github/workflows/`.
3. **Settings → Actions → General → Workflow permissions**: enable "Allow GitHub Actions to create and approve pull requests". The implement workflows open PRs with `GITHUB_TOKEN`.
4. **Branch ruleset on `main`**: require the `check` status and require branches to be up to date. `check` is the aggregate job in `.github/workflows/test.yml`.
5. The labels already exist. If you recreate the repo, create the eight labels listed in [agents/triage-labels.md](./agents/triage-labels.md#agent-state-labels).

## Everyday use

### A small change: one issue

1. Write an issue with enough detail for someone with no context: what to build and how to check it is done. Acceptance criteria as a checklist work well.
2. Add **`agent:implement`**.
3. The workflow labels the issue `agent:in-progress`, creates `agent/issue-<n>-<slug>` from `main`, and runs the agent. The agent writes tests first where it can, runs `bun run check`, and commits.
4. It pushes, opens a **draft PR** whose description follows the `pr` skill template (Summary, Evidence, Merge Danger) and ends with `Closes #<n>`, and adds **`agent:review`** to it.
5. The review run uses the `code-review` skill against the issue and `AGENTS.md`, commits any fixes, posts a review with inline comments, and marks the PR **ready for review**.
6. You read the PR and merge it when `check` is green. Merging closes the issue.

The run refuses (comment, label removed) if the issue is a sub-issue or if an open PR already says `Closes #<n>`.

### A feature: PRD with sub-issues

1. In a local Claude Code session, talk through the feature, then run **`/to-prd-project`**. It publishes a PRD issue: problem, solution, user stories, implementation and testing decisions, out of scope.
2. Break it into slices, either:
   - add **`agent:to-issues`** to the PRD: an agent creates ordered sub-issues (vertical slices, each doable in one session) and attaches them, or
   - run **`/to-issues-project <PRD number>`** locally to review the breakdown with Claude before it is published.
3. Check the sub-issues. Their order under the PRD is the execution order; drag to reorder.
4. Add **`agent:implement`** to the **PRD**, never to a sub-issue.
5. Each run implements the first open sub-issue on `agent/prd-<n>-<slug>`, pushes, and closes that sub-issue. The first run opens a draft PR with `Closes #<PRD>`; every run then rewrites the PR's title and description (the `pr` skill template plus a sub-issue checklist) to cover the whole branch, replacing any manual edits to them. If sub-issues remain, the run re-adds `agent:implement` to the PRD and the next run starts.
6. When none remain, it adds `agent:review` to the PR. From there it is the same as a single issue.

Nested PRDs (a PRD that is itself a sub-issue, or sub-issues that have sub-issues) are refused.

### Feedback on a PR

Leave review comments (inline threads, a review summary, or PR comments), then add **`agent:implement`** to the **PR**. The agent reads the unresolved conversation, changes code where it agrees, and replies in the threads, including where it declines and why. It does not resolve threads; you do. With nothing to act on, the run is refused.

Add **`agent:review`** again any time you want a fresh automated review.

### Merge conflicts

Add **`agent:update-branch`** to the PR. It merges the base branch in; a clean merge is pushed directly. When there are conflicts, the agent resolves them, runs `bun run check`, and posts a comment explaining each resolution. Read that comment.

### Issues that wait on other issues

Mark the dependency with GitHub's native "blocked by" relation, then add **`agent:queued`** instead of `agent:implement`. When the last blocker closes (not as "won't fix"), the issue is promoted to `agent:implement` automatically. Details: [agents/queued-promotion.md](./agents/queued-promotion.md).

### Architecture proposals

`architecture-review.yml` runs at 09:00 UTC on weekdays, and on demand from the Actions tab via "Run workflow". It proposes one refactoring PRD labeled `source:architecture-review`, skipping ideas already proposed, and does nothing while 10 or more such issues are open. Close the ones you don't want; add `agent:to-issues` to the ones you do. To turn it off, disable the workflow in the Actions tab.

## When something goes wrong

- **`agent:blocked`** means a run failed or was refused. The comment gives the reason and a link to the run. Fix the cause (clarify the issue, fix `main`, resolve a race), then add the trigger label again; `agent:blocked` is removed when the retry starts.
- **`agent:in-progress` stuck** after a cancelled run: remove it by hand.
- **Nothing happened after adding a label**: check the Actions tab. A label added by a workflow without `AGENT_PAT` never triggers anything; add it yourself.
- **"Branch advanced during … run"**: someone pushed to the PR while the agent worked. Re-add the label.
- **Workflow logs**: each run streams the full agent transcript in its "Run …" step.

## Changing the factory

- **Prompts**: `.factory/<task>/prompt.md`, and `extraction.md` for the structured result the workflow posts back. Prompt files support `{{ARG}}` placeholders filled by the script and `` !`command` `` blocks run before the agent starts; placeholders inside a command are shell-quoted.
- **Model, timeouts, output retries**: constants at the top of `.factory/agent.ts`. `runAgent()` there runs `claude --print` on the runner and, when given a schema, validates the agent's last `<output>` block, resuming the session with the error up to twice.
- **What "done" means**: `bun run check` (lint, type-check, build, test). Every agent runs it before committing and CI runs it on every PR, so adding real tests to the workspaces is the most effective way to improve what the factory ships.
- Run `bun run check` after editing `.factory/`; the scripts are typechecked, and `agent.ts` and `diff-lines` are tested.

## Safety

- Agents run with all tool permissions on a throwaway GitHub runner, with write access to this repo through the tokens above.
- PR workflows use `pull_request_target` and check out the PR's own code with secrets available. Anyone who can add labels can start a run on any PR, including one from a fork. Keep label permissions to people you trust, and read fork PRs before labeling them.
- Agents never merge. Merging stays with you, behind the `check` ruleset.
