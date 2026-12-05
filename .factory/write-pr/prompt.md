# TASK

Write the title and description for a pull request that closes issue #{{ISSUE_NUMBER}}: {{ISSUE_TITLE}}.

The implementation is already done — commits sit on branch
`{{BRANCH}}`. You are NOT implementing anything. You are NOT running
tests. You are summarising work that already exists.

# CONTEXT

Read the issue:

```
gh issue view {{ISSUE_NUMBER}} --comments
```

Read what changed on the branch:

```
git log main..{{BRANCH}} --reverse
git diff main..{{BRANCH}} --stat
git diff main..{{BRANCH}}
```

If the diff is large, focus on the commit messages and the `--stat`
summary; only `git diff` specific files when a commit message is
unclear.

# DESCRIPTION FORMAT

Read the project's **`pr` skill** (`.claude/skills/pr/SKILL.md`) and write the description with its template: **Summary**, **Evidence**, **Merge Danger**, following its guidance for each section. Then:

- **Evidence** comes from the diff alone. Show the tests this branch adds or changes as before-fails / after-passes pseudocode. If no test covers the change, say so plainly. Never claim a test run, command output, or screenshot you did not see; CI's `check` job on the PR is the execution proof.
- End the description with `Closes #{{ISSUE_NUMBER}}` on its own line, after **Merge Danger**.

# OUTPUT

Once you've read everything, emit a single `<output>` block as the **last thing** in your response:

<output>
{
  "prTitle": "feat: short imperative summary",
  "prDescription": "## Summary\n\n…\n\n## Evidence\n\n…\n\n## Merge Danger\n\n**Door:** …\n\n**Blast Radius:** …\n\nCloses #{{ISSUE_NUMBER}}"
}
</output>

- `prTitle` must be a single line, under 70 characters, conventional-commit style (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`).
- `prDescription` must follow the `pr` template above and include `Closes #{{ISSUE_NUMBER}}` so the PR closes the issue on merge.
