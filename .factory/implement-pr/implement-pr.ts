import * as path from "node:path";

import { z } from "zod";

import { runAgent } from "../agent";
import { anchoredInDiff } from "../diff-lines";
import { fail, required, safeSh, sh, writeOutput } from "../lib";
import {
  fetchPrConversation,
  InlineComment,
  repliesToKnownThreads,
  ThreadReply,
} from "../pr-conversation";

const PR_NUMBER = required("PR_NUMBER");
const BRANCH = required("BRANCH");

const ImplementPrOutput = z.object({
  threadReplies: z.array(ThreadReply).default([]),
  newInlineComments: z.array(InlineComment).default([]),
  topLevelComments: z.array(z.object({ body: z.string().min(1) })).default([]),
});

const conversation = fetchPrConversation(PR_NUMBER);

const result = await runAgent({
  name: `implement-pr-${PR_NUMBER}`,
  promptFile: path.join(import.meta.dirname, "prompt.md"),
  promptArgs: { PR_NUMBER, BRANCH, ...conversation.promptArgs },
  output: ImplementPrOutput,
  extractionPromptFile: path.join(import.meta.dirname, "extraction.md"),
});

const { threadReplies, newInlineComments, topLevelComments } = result.output;
if (
  result.commits === 0 &&
  threadReplies.length + newInlineComments.length + topLevelComments.length ===
    0
) {
  fail("Agent produced no commits and no replies for the unresolved feedback.");
}

const replies = repliesToKnownThreads(threadReplies, conversation);
const inline = anchoredInDiff(
  newInlineComments,
  safeSh("git diff main...HEAD"),
);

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
writeOutput(
  "implement_top_level_comments.json",
  JSON.stringify(topLevelComments, null, 2),
);
writeOutput("has_commits.txt", result.commits > 0 ? "true" : "false");

console.log("\nImplement-PR complete.");
console.log(`  commits this run: ${result.commits}`);
console.log(`  thread replies: ${replies.length}`);
console.log(`  new inline comments: ${inline.length}`);
console.log(`  top-level comments: ${topLevelComments.length}`);
