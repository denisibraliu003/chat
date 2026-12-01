import { Output, type PromptArgs, run } from "@ai-hero/sandcastle";
import { z } from "zod";
import { onRunner, writeOutput } from "./lib";

const PrMetadata = z.object({
	prTitle: z.string().min(1).max(256),
	prDescription: z.string().min(1),
});

/** Draft a PR title and description, and leave them for the "Open PR" step. */
export async function writePrMetadata(
	name: string,
	promptFile: string,
	promptArgs: PromptArgs,
): Promise<void> {
	const result = await run({
		...onRunner(name),
		promptFile,
		promptArgs,
		output: Output.object({ tag: "output", schema: PrMetadata, maxRetries: 2 }),
	});

	writeOutput("pr_title.txt", result.output.prTitle);
	writeOutput("pr_description.txt", result.output.prDescription);
	console.log(`\nPR title: ${result.output.prTitle}`);
}
