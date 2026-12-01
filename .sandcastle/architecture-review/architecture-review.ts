import * as path from "node:path";
import { Output } from "@ai-hero/sandcastle";
import { z } from "zod";
import { onRunner, writeOutput } from "../lib";
import { runWithExtraction } from "../run-with-extraction";

const ArchitectureReviewOutput = z.discriminatedUnion("status", [
	z.object({
		status: z.literal("proposed"),
		title: z.string().min(1).max(256),
		body: z.string().min(1),
		oneLineSummary: z.string().min(1),
		candidatesConsidered: z.array(z.string().min(1)).min(1),
	}),
	z.object({
		status: z.literal("skipped"),
		reason: z.string().min(1),
	}),
]);

const result = await runWithExtraction({
	...onRunner(`architecture-review-${new Date().toISOString().slice(0, 10)}`),
	promptFile: path.join(import.meta.dirname, "prompt.md"),
	output: Output.object({ tag: "output", schema: ArchitectureReviewOutput, maxRetries: 2 }),
	extractionPromptFile: path.join(import.meta.dirname, "extraction.md"),
});

const output = result.output;
writeOutput("architecture_review_output.json", JSON.stringify(output, null, 2));

if (output.status === "proposed") {
	writeOutput("prd_title.txt", output.title);
	writeOutput("prd_body.md", output.body);
	console.log(`\nProposed PRD: ${output.title}`);
	console.log(`  candidates considered: ${output.candidatesConsidered.length}`);
} else {
	console.log(`\nSkipped — no fresh candidates.\n  reason: ${output.reason}`);
}
