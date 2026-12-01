import * as path from "node:path";
import { run } from "@ai-hero/sandcastle";
import { fail, onRunner, required, sh } from "../lib";

const ISSUE_NUMBER = required("ISSUE_NUMBER");
const ISSUE_TITLE = required("ISSUE_TITLE");
const BRANCH = required("BRANCH");

const result = await run({
	...onRunner(`implement-#${ISSUE_NUMBER}`),
	promptFile: path.join(import.meta.dirname, "prompt.md"),
	promptArgs: { ISSUE_NUMBER, ISSUE_TITLE, BRANCH },
});

const commitsAhead = Number(sh("git rev-list --count main..HEAD").trim());
if (!commitsAhead) {
	fail("Agent finished but no commits were made on the branch.");
}

console.log(`\nImplementation produced ${commitsAhead} commit(s) on ${BRANCH}.`);
console.log(`  commits this run: ${result.commits.length}`);
