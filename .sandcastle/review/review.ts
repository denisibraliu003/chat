import * as path from "node:path";
import { Output } from "@ai-hero/sandcastle";
import { z } from "zod";
import { anchoredInDiff } from "../diff-lines";
import { onRunner, required, safeSh, sh, writeOutput } from "../lib";
import {
	fetchPrConversation,
	InlineComment,
	repliesToKnownThreads,
	ThreadReply,
} from "../pr-conversation";
import { runWithExtraction } from "../run-with-extraction";

const PR_NUMBER = required("PR_NUMBER");
const BRANCH = required("BRANCH");

const ReviewOutput = z.object({
	summary: z.string().min(1),
	inlineComments: z.array(InlineComment).default([]),
	replies: z.array(ThreadReply).default([]),
});

const conversation = fetchPrConversation(PR_NUMBER);

const result = await runWithExtraction({
	...onRunner(`review-pr-${PR_NUMBER}`),
	promptFile: path.join(import.meta.dirname, "prompt.md"),
	promptArgs: { PR_NUMBER, BRANCH, ...conversation.promptArgs },
	output: Output.object({ tag: "output", schema: ReviewOutput, maxRetries: 2 }),
	extractionPromptFile: path.join(import.meta.dirname, "extraction.md"),
});

const inline = anchoredInDiff(result.output.inlineComments, safeSh("git diff main...HEAD"));
const replies = repliesToKnownThreads(result.output.replies, conversation);

writeOutput(
	"review_payload.json",
	JSON.stringify(
		{
			commit_id: sh("git rev-parse HEAD").trim(),
			event: "COMMENT",
			body: result.output.summary,
			comments: inline.map((c) => ({ ...c, side: "RIGHT" })),
		},
		null,
		2,
	),
);
writeOutput("replies.json", JSON.stringify(replies, null, 2));

console.log("\nReview complete.");
console.log(`  verdict: ${result.commits.length > 0 ? "improved" : "clean"}`);
console.log(`  commits: ${result.commits.length}`);
console.log(`  inline comments: ${inline.length}`);
console.log(`  replies: ${replies.length}`);
