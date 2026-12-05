import { z } from "zod";

import { type PromptArgs, runAgent } from "./agent";
import { writeOutput } from "./lib";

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
  const result = await runAgent({
    name,
    promptFile,
    promptArgs,
    output: PrMetadata,
  });

  writeOutput("pr_title.txt", result.output.prTitle);
  writeOutput("pr_description.txt", result.output.prDescription);
  console.log(`\nPR title: ${result.output.prTitle}`);
}
