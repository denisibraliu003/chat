import { execFileSync } from "node:child_process";
import * as path from "node:path";
import { Output } from "@ai-hero/sandcastle";
import { z } from "zod";
import { fail, onRunner, required, sh, writeOutput } from "../lib";
import { runWithExtraction } from "../run-with-extraction";

const PR_NUMBER = required("PR_NUMBER");
const BRANCH = required("BRANCH");
const BASE_REF = required("BASE_REF");

execFileSync("git", ["fetch", "origin", BASE_REF], { stdio: "inherit" });

const preMergeSha = sh("git rev-parse HEAD").trim();
const baseSha = sh(`git rev-parse origin/${BASE_REF}`).trim();

if (sh(`git merge-base HEAD origin/${BASE_REF}`).trim() === baseSha) {
	finish(
		`\`agent:update-branch\`: branch is already up to date with \`origin/${BASE_REF}\`. No merge needed.`,
		false,
	);
}

const conflicts = tryMerge();
if (conflicts.length === 0) {
	finish(
		`\`agent:update-branch\`: merged \`origin/${BASE_REF}\` (\`${baseSha.slice(0, 7)}\`) into \`${BRANCH}\` cleanly — no conflicts.`,
		true,
	);
}

console.log(`Merge produced conflicts in ${conflicts.length} file(s) — invoking agent.`);

const result = await runWithExtraction({
	...onRunner(`update-branch-pr-${PR_NUMBER}`),
	promptFile: path.join(import.meta.dirname, "prompt.md"),
	promptArgs: { PR_NUMBER, BRANCH, BASE_REF },
	output: Output.object({
		tag: "output",
		schema: z.object({ comment: z.string().min(1) }),
		maxRetries: 2,
	}),
	extractionPromptFile: path.join(import.meta.dirname, "extraction.md"),
});

if (sh("git rev-parse HEAD").trim() === preMergeSha) {
	fail("Agent produced no commits — branch still at pre-merge HEAD.");
}
const unresolved = sh("git diff --name-only --diff-filter=U").trim();
if (unresolved) {
	fail(`Agent left unresolved conflicts in:\n${unresolved}`);
}

finish(result.output.comment, true);

/** Returns the conflicting files; empty when the merge completed cleanly. */
function tryMerge(): string[] {
	try {
		execFileSync("git", ["merge", `origin/${BASE_REF}`, "--no-edit"], { stdio: "inherit" });
		return [];
	} catch {
		const files = sh("git diff --name-only --diff-filter=U").split("\n").filter(Boolean);
		if (files.length === 0) {
			fail("git merge failed but no conflicts reported — aborting.");
		}
		return files;
	}
}

function finish(comment: string, push: boolean): never {
	writeOutput("comment.md", comment);
	writeOutput("should_push.txt", String(push));
	console.log(comment);
	process.exit(0);
}
