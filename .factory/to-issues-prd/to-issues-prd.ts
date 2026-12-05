import { execFileSync } from "node:child_process";
import * as path from "node:path";

import { z } from "zod";

import { runAgent } from "../agent";
import { required } from "../lib";

const PRD_NUMBER = required("PRD_NUMBER");
const PRD_TITLE = required("PRD_TITLE");
const GH_REPO = required("GH_REPO");

const Slice = z.object({
  title: z.string().min(1).max(200),
  whatToBuild: z.string().min(1),
  acceptanceCriteria: z.array(z.string().min(1)).min(1),
});

const result = await runAgent({
  name: `to-issues-prd-#${PRD_NUMBER}`,
  promptFile: path.join(import.meta.dirname, "prompt.md"),
  promptArgs: { PRD_NUMBER, PRD_TITLE },
  output: z.object({ slices: z.array(Slice).min(1) }),
});

const { slices } = result.output;
const created: number[] = [];

for (const [i, slice] of slices.entries()) {
  let url: string;
  try {
    url = gh([
      "issue",
      "create",
      "--title",
      slice.title,
      "--body",
      renderBody(slice),
    ]);
  } catch (err) {
    console.error(`Failed to create sub-issue ${i + 1} ("${slice.title}").`);
    console.error(
      `Created so far: ${created.map((n) => `#${n}`).join(", ") || "(none)"}`,
    );
    throw err;
  }

  const subIssueNumber = Number(url.match(/\/issues\/(\d+)$/)?.[1]);
  if (!subIssueNumber) {
    throw new Error(
      `Could not parse an issue number from \`gh issue create\` output: ${url}`,
    );
  }
  created.push(subIssueNumber);

  // The sub-issues API takes the REST id, not the issue number.
  const subIssueId = gh([
    "api",
    `repos/${GH_REPO}/issues/${subIssueNumber}`,
    "--jq",
    ".id",
  ]);
  gh([
    "api",
    "-X",
    "POST",
    `repos/${GH_REPO}/issues/${PRD_NUMBER}/sub_issues`,
    "-F",
    `sub_issue_id=${subIssueId}`,
  ]);

  console.log(
    `  [${i + 1}/${slices.length}] created #${subIssueNumber} — ${slice.title}`,
  );
}

console.log(`\nAttached ${created.length} sub-issue(s) to PRD #${PRD_NUMBER}.`);

function gh(args: string[]): string {
  return execFileSync("gh", args, { encoding: "utf8" }).trim();
}

// No `Closes` directive: the implement-prd workflow closes each sub-issue, and
// the merged PR closes the PRD.
function renderBody(slice: z.infer<typeof Slice>): string {
  return `## Parent PRD

#${PRD_NUMBER}

## What to build

${slice.whatToBuild}

## Acceptance criteria

${slice.acceptanceCriteria.map((c) => `- [ ] ${c}`).join("\n")}
`;
}
