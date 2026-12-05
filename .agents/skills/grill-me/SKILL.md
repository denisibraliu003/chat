---
name: grill-me
description: A relentless, read-only interview to sharpen a plan or design. Changes nothing; ends by suggesting which skill to run next.
disable-model-invocation: true
---

Call the Skill tool with "grilling", and run it under the rules below. They override any instruction in "grilling" to act once the user confirms.

## Read-only

The whole session is read-only, including any sub-agents you dispatch:

- **Allowed:** reading files, searching, read-only commands, fetching tracker or web content to find facts.
- **Forbidden:** creating, editing, or deleting files (scratch notes included); state-changing git commands (commit, stash, checkout, branch, …); creating, commenting on, labelling, or closing tracker issues; invoking skills that change state.

Tell every sub-agent it is read-only. If the user asks for a change mid-session, name the skill that would make it and do not act.

## Closing the session

When the frontier is empty and the user confirms you have reached a shared understanding:

1. Summarise the settled decisions in a short list.
2. Suggest the next skill(s) to run, your recommendation first, each with a one-line reason tied to this session's outcome. Pick from:
   - `/to-spec`, then `/to-tickets`: the decision is ready to build.
   - `/prototype`: a design question is still open and a throwaway would answer it.
   - `/research`: the plan rests on facts that need primary sources.
   - `/domain-modeling`: new terms or ADR-worthy decisions surfaced (`/grill-with-docs` is the stateful alternative next time).
   - `/to-questionnaire`: the plan is blocked on someone else's knowledge.
   - `/wayfinder`: the effort is too large for one session.
3. Stop. Do not invoke the suggested skill; the user runs it.
