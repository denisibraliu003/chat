# TASK

Write the title and description for a pull request that delivers PRD #{{PRD_NUMBER}}: {{PRD_TITLE}}.

The PRD ships as a chain of sub-issue runs, all committing to branch
`{{BRANCH}}`. The title and description are rewritten after every
sub-issue run, so describe the **whole PRD** and everything on the
branch so far, not only the latest sub-issue. You are NOT implementing
anything. You are NOT running tests.

# CONTEXT

Read the PRD and its sub-issues:

```
gh issue view {{PRD_NUMBER}} --comments
gh api repos/$GH_REPO/issues/{{PRD_NUMBER}}/sub_issues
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

- **Summary** frames the PRD as a whole: its goal, and a visual of what the branch changes so far.
- **Evidence** comes from the diff alone. Show the tests this branch adds or changes as before-fails / after-passes pseudocode. If no test covers a change, say so plainly. Never claim a test run, command output, or screenshot you did not see; CI's `check` job on the PR is the execution proof.
- After **Merge Danger**, add a `## Sub-issues` checklist with every sub-issue in order: `- [x] #N — title` when closed, `- [ ] #N — title` when open.
- End the description with `Closes #{{PRD_NUMBER}}` on its own line.

# OUTPUT

Based on everything you just read, emit a single `<output>` block as the **last thing** in your response:

<output>
{
  "prTitle": "feat: short imperative summary of the PRD as a whole",
  "prDescription": "## Summary\n\n…\n\n## Evidence\n\n…\n\n## Merge Danger\n\n**Door:** …\n\n**Blast Radius:** …\n\n## Sub-issues\n\n- [x] #N — title\n- [ ] #M — title\n\nCloses #{{PRD_NUMBER}}"
}
</output>

Rules:

- `prTitle` must be a single line, under 70 characters, conventional-commit style (`feat:`, `fix:`, `refactor:`, etc.), framed around the PRD as a whole.
- `prDescription` must follow the `pr` template above, list every sub-issue with its number, title, and state, and end with `Closes #{{PRD_NUMBER}}` so the PR auto-closes the PRD on merge.
