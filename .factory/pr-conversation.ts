import { execFileSync } from "node:child_process";

import { z } from "zod";

import { required, safeSh, sh } from "./lib";

/** A new review comment anchored to a right-hand line of the PR diff. */
export const InlineComment = z.object({
  path: z.string().min(1),
  line: z.coerce.number().int().positive(),
  body: z.string().min(1),
});

/** A reply inside an existing unresolved review thread. */
export const ThreadReply = z.object({
  commentId: z.string().min(1),
  body: z.string().min(1),
});

const Author = z.object({ login: z.string() }).nullable().optional();

const PrView = z.object({
  body: z.string().nullable(),
  comments: z.array(
    z.object({
      author: Author,
      body: z.string(),
      createdAt: z.string().optional(),
    }),
  ),
});

const Reviews = z.array(
  z.object({
    user: Author,
    body: z.string().nullable(),
    state: z.string(),
    submitted_at: z.string().nullable().optional(),
  }),
);

const Threads = z.object({
  data: z.object({
    repository: z.object({
      pullRequest: z.object({
        reviewThreads: z.object({
          nodes: z.array(
            z.object({
              id: z.string(),
              isResolved: z.boolean(),
              comments: z.object({
                nodes: z.array(
                  z.object({
                    id: z.string(),
                    path: z.string().nullable(),
                    line: z.number().nullable(),
                    originalLine: z.number().nullable(),
                    body: z.string(),
                    author: Author,
                  }),
                ),
              }),
            }),
          ),
        }),
      }),
    }),
  }),
});

const THREADS_QUERY = `
query($owner:String!,$repo:String!,$number:Int!) {
  repository(owner:$owner,name:$repo) {
    pullRequest(number:$number) {
      reviewThreads(first:100) {
        nodes {
          id
          isResolved
          comments(first:50) {
            nodes { id path line originalLine body author { login } }
          }
        }
      }
    }
  }
}`;

export interface PrConversation {
  /** Prompt arguments shared by the review and implement-pr prompts. */
  readonly promptArgs: {
    ISSUE_NUMBER: string;
    ISSUE_TITLE: string;
    LINKED_ISSUE: string;
    PR_COMMENTS_JSON: string;
  };
  /** Comment ids of unresolved review threads; replies to anything else are dropped. */
  readonly threadCommentIds: ReadonlySet<string>;
}

/**
 * Fetch the PR's linked issue (`Closes #N` in the body) and its unresolved
 * conversation: top-level comments, review summaries, and unresolved inline
 * threads.
 */
export function fetchPrConversation(prNumber: string): PrConversation {
  const prView = PrView.parse(
    JSON.parse(sh(`gh pr view ${prNumber} --json body,comments`)),
  );
  const reviews = Reviews.parse(
    JSON.parse(sh(`gh api repos/{owner}/{repo}/pulls/${prNumber}/reviews`)),
  );
  const [owner, repo] = required("GH_REPO").split("/");
  const threads = Threads.parse(
    JSON.parse(
      execFileSync(
        "gh",
        [
          "api",
          "graphql",
          "-F",
          `owner=${owner}`,
          "-F",
          `repo=${repo}`,
          "-F",
          `number=${prNumber}`,
          "-f",
          `query=${THREADS_QUERY}`,
        ],
        { encoding: "utf8" },
      ),
    ),
  ).data.repository.pullRequest.reviewThreads.nodes.filter(
    (t) => !t.isResolved,
  );

  const reviewThreads = threads.flatMap((t) =>
    t.comments.nodes.map((c) => ({
      commentId: c.id,
      threadId: t.id,
      path: c.path,
      line: c.line ?? c.originalLine,
      author: c.author?.login ?? "unknown",
      body: c.body,
    })),
  );

  const comments = {
    issue_comments: prView.comments.map((c) => ({
      author: c.author?.login ?? "unknown",
      body: c.body,
      createdAt: c.createdAt,
    })),
    review_summaries: reviews
      .filter((r) => r.body?.trim())
      .map((r) => ({
        author: r.user?.login ?? "unknown",
        state: r.state,
        body: r.body,
        submittedAt: r.submitted_at,
      })),
    review_threads: reviewThreads,
  };

  const issueNumber = prView.body?.match(
    /(?:closes|fixes|resolves)\s+#(\d+)/i,
  )?.[1];
  const issueText = issueNumber
    ? safeSh(`gh issue view ${issueNumber} --comments`)
    : "";

  return {
    promptArgs: {
      ISSUE_NUMBER: issueNumber ?? "(none)",
      ISSUE_TITLE: issueNumber
        ? safeSh(`gh issue view ${issueNumber} --json title --jq .title`).trim()
        : "(no linked issue)",
      LINKED_ISSUE: issueText || "(no linked issue)",
      PR_COMMENTS_JSON: JSON.stringify(comments, null, 2),
    },
    threadCommentIds: new Set(reviewThreads.map((c) => c.commentId)),
  };
}

/** Keep only replies addressed to a thread the agent was shown. */
export function repliesToKnownThreads<R extends { commentId: string }>(
  replies: readonly R[],
  conversation: PrConversation,
): R[] {
  return replies.filter((r) => {
    const known = conversation.threadCommentIds.has(r.commentId);
    if (!known) {
      console.warn(
        `Dropping reply for commentId=${r.commentId}: not in fetched threads.`,
      );
    }
    return known;
  });
}
