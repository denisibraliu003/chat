import * as fs from "node:fs";
import {
	type OutputObjectDefinition,
	type RunOptions,
	type RunResult,
	run,
} from "@ai-hero/sandcastle";

export interface RunWithExtractionOptions<T> extends Omit<RunOptions, "output"> {
	/** Structured output, applied only to the extraction pass. */
	readonly output: OutputObjectDefinition<T>;
	/** Prompt file for the extraction pass. Must contain the output's opening tag literal. */
	readonly extractionPromptFile: string;
}

/**
 * Run an agent in two phases so a malformed `<output>` block never costs the
 * work it describes.
 *
 * 1. **Produce**: run the prompt with no `output`, so extraction cannot throw
 *    after the agent has committed or posted anything.
 * 2. **Extract**: resume that session with the extraction prompt and the
 *    `output` definition. Set `maxRetries` on the definition to let Sandcastle
 *    resume the failed extraction with feedback.
 *
 * Returns the produce run (commits, branch) with the extraction's `output`.
 * For side-effect-free scripts where the output is the work, call `run()`
 * with `output` directly instead.
 */
export async function runWithExtraction<T>(
	options: RunWithExtractionOptions<T>,
): Promise<RunResult & { output: T }> {
	const { output, extractionPromptFile, ...produceOptions } = options;
	const produce = await run(produceOptions);

	const sessionId = produce.iterations.at(-1)?.sessionId;
	if (!sessionId) {
		throw new Error(
			"runWithExtraction: the produce run returned no sessionId, so the extraction pass cannot resume it.",
		);
	}

	// Sandcastle accepts promptArgs only alongside promptFile; the extraction
	// prompt is passed inline and needs no substitution.
	const { promptFile: _promptFile, promptArgs: _promptArgs, ...shared } = produceOptions;
	const extraction = await run({
		...shared,
		name: `${produceOptions.name ?? "run"} (extract)`,
		prompt: fs.readFileSync(extractionPromptFile, "utf8"),
		resumeSession: sessionId,
		output,
	});

	return { ...produce, output: extraction.output };
}
