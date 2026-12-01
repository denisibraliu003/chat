import * as path from "node:path";
import { Output } from "@ai-hero/sandcastle";
import { z } from "zod";
import { anchoredInDiff } from "../diff-lines";
import { fail, onRunner, required, safeSh, sh, writeOutput } from "../lib";
import {
	fetchPrConversation,
	InlineComment,
	repliesToKnownThreads,
	ThreadReply,
} from "../pr-conversation";
import { runWithExtraction } from "../run-with-extraction";

const PR_NUMBER = required("PR_NUMBER");
const BRANCH = required("BRANCH");

const ImplementPrOutput = z.object({
	threadReplies: z.array(ThreadReply).default([]),
	newInlineComments: z.array(InlineComment).default([]),
	topLevelComments: z.array(z.object({ body: z.string().min(1) })).default([]),
});

const conversation = fetchPrConversation(PR_NUMBER);

const result = await runWithExtraction({
	...onRunner(`implement-pr-${PR_NUMBER}`),
	promptFile: path.join(import.meta.dirname, "prompt.md"),
	promptArgs: { PR_NUMBER, BRANCH, ...conversation.promptArgs },
	output: Output.object({ tag: "output", schema: ImplementPrOutput, maxRetries: 2 }),
	extractionPromptFile: path.join(import.meta.dirname, "extraction.md"),
});

const { threadReplies, newInlineComments, topLevelComments } = result.output;
if (
	result.commits.length === 0 &&
	threadReplies.length + newInlineComments.length + topLevelComments.length === 0
) {
	fail("Agent produced no commits and no replies for the unresolved feedback.");
}

const replies = repliesToKnownThreads(threadReplies, conversation);
const inline = anchoredInDiff(newInlineComments, safeSh("git diff main...HEAD"));

writeOutput("implement_thread_replies.json", JSON.stringify(replies, null, 2));
writeOutput(
	"implement_new_inline_comments.json",
	JSON.stringify(
		{
			commit_id: sh("git rev-parse HEAD").trim(),
			comments: inline.map((c) => ({ ...c, side: "RIGHT" })),
		},
		null,
		2,
	),
);
writeOutput("implement_top_level_comments.json", JSON.stringify(topLevelComments, null, 2));
writeOutput("has_commits.txt", result.commits.length > 0 ? "true" : "false");

console.log("\nImplement-PR complete.");
console.log(`  commits this run: ${result.commits.length}`);
console.log(`  thread replies: ${replies.length}`);
console.log(`  new inline comments: ${inline.length}`);
console.log(`  top-level comments: ${topLevelComments.length}`);
