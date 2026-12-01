# Issue tracker: GitHub

Issues and specs live in [GitHub Issues](https://github.com/denisibraliu003/chat/issues). Run `gh` from this repo. Verify `gh repo view --json nameWithOwner` before the first issue creation of a session; if it resolves elsewhere, target `--repo denisibraliu003/chat` explicitly.

## Issue operations

- **Publish / create**: `gh issue create --title "..." --body "..."`. Use a heredoc with `--body-file -` for multiline bodies.
- **Fetch / read**: `gh issue view <number> --json number,title,body,labels,comments`.
- **List**: `gh issue list --state open --json number,title,body,labels,comments`; use `--label` and `--state` filters as needed.
- **Comment / label**: `gh issue comment <number> --body "..."`; `gh issue edit <number> --add-label "..."` or `--remove-label "..."`.
- **Close**: Post the explanation as a comment, then run `gh issue close <number>`.
- **Sub-issues**: `gh issue create --parent <parent>` or `gh issue edit <parent> --add-sub-issue <child>` (`gh` 2.94+). On older versions use `gh api --method POST repos/denisibraliu003/chat/issues/<parent>/sub_issues -F sub_issue_id=<child-db-id>`. If unavailable, put `Part of #<parent>` in the child body.
- **Blocking**: Use native dependencies: `gh issue create --blocked-by <n>,<n>` or `gh issue edit <child> --add-blocked-by <blocker>` (`gh` 2.94+). On older versions use `gh api --method POST repos/denisibraliu003/chat/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`. Fetch database IDs with `gh api repos/denisibraliu003/chat/issues/<n> --jq .id`; issue numbers are not database IDs. If native dependencies are unavailable, record `Blocked by: #<n>, #<n>` in the child body.
- **Open blockers**: `gh api repos/denisibraliu003/chat/issues/<n> --jq .issue_dependencies_summary.blocked_by`. Start a ticket only after all blockers are closed.

## Pull requests as a triage surface

**PRs as a request surface: no.**

If enabled later, apply the same triage workflow to external PRs via `gh pr view`, `gh pr diff`, `gh pr comment`, `gh pr edit`, and `gh pr close`. GitHub shares one number space between PRs and issues.

## Wayfinding operations

- Keep the map in an issue labelled `wayfinder:map`. Link work as sub-issues labelled `wayfinder:<type>` (`research`, `prototype`, `grilling`, or `task`). If sub-issues are unavailable, maintain a task list in the map.
- Frontier: `gh api --paginate repos/denisibraliu003/chat/issues/<map>/sub_issues --jq '.[] | select(.state == "open" and (.assignees | length) == 0 and .issue_dependencies_summary.blocked_by == 0) | "#\(.number) \(.title)"'`. Pick the first open, unassigned, unblocked child in map order; apply the same criteria to the fallback task list.
- Claim via `gh issue edit <n> --add-assignee @me`. Resolve by commenting with the outcome, closing the ticket, and adding a brief summary and link to the map’s Decisions-so-far.
