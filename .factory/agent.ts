import { execSync, spawn } from "node:child_process";
import * as fs from "node:fs";
import { createInterface } from "node:readline";

import { z } from "zod";

import { required, sh } from "./lib";

/** The model every factory script runs. */
const MODEL = "claude-sonnet-5-5";
/** Kill the agent after this long without a stream event. */
const IDLE_TIMEOUT_MS = 10 * 60 * 1000;
/** Each `` !`command` `` in a prompt must finish within this. */
const PROMPT_COMMAND_TIMEOUT_MS = 30 * 1000;
/** Resumes allowed for correcting a malformed `<output>` block. */
const OUTPUT_RETRIES = 2;

const PLACEHOLDER = /\{\{\s*([A-Za-z_]\w*)\s*\}\}/g;
/** A `` !`command` `` block or a `{{KEY}}` placeholder, matched in one pass. */
const PROMPT_TOKEN = /!`([^`]+)`|\{\{\s*([A-Za-z_]\w*)\s*\}\}/g;

export type PromptArgs = Readonly<Record<string, string>>;

export interface AgentOptions {
  /** Label for this run in the workflow log. */
  readonly name: string;
  readonly promptFile: string;
  /** Values for the prompt's `{{KEY}}` placeholders. */
  readonly promptArgs?: PromptArgs;
}

export interface OutputOptions<S extends z.ZodType> {
  /** Schema for the JSON in the agent's last `<output>` block. */
  readonly output: S;
  /**
   * Ask for the `<output>` block in a second turn of the same session, using
   * this prompt file. Use it when the main prompt commits or posts, so a
   * malformed block never costs the work it describes.
   */
  readonly extractionPromptFile?: string;
}

export interface AgentResult {
  /** Commits added on top of HEAD while the agent ran. */
  readonly commits: number;
}

interface Turn {
  readonly sessionId: string;
  /** Every text block the agent wrote in this turn. */
  readonly text: string;
}

/**
 * Run Claude Code headless on the GitHub Actions runner. The ephemeral runner
 * is the sandbox, so tool permissions are bypassed; without that, headless
 * Claude denies every edit and shell call.
 *
 * With `output`, the JSON in the agent's last `<output>` block is validated
 * against the schema; on failure the session is resumed with the error, up to
 * `OUTPUT_RETRIES` times.
 */
export async function runAgent(options: AgentOptions): Promise<AgentResult>;
export async function runAgent<S extends z.ZodType>(
  options: AgentOptions & OutputOptions<S>,
): Promise<AgentResult & { output: z.output<S> }>;
export async function runAgent(
  options: AgentOptions & Partial<OutputOptions<z.ZodType>>,
): Promise<AgentResult & { output?: unknown }> {
  required("CLAUDE_CODE_OAUTH_TOKEN");
  const { name, output, extractionPromptFile } = options;

  const startHead = sh("git rev-parse HEAD").trim();
  let turn = await invokeClaude(
    name,
    renderPrompt(
      fs.readFileSync(options.promptFile, "utf8"),
      options.promptArgs ?? {},
    ),
  );
  const commits = Number(sh(`git rev-list --count ${startHead}..HEAD`).trim());
  if (!output) {
    return { commits };
  }

  if (extractionPromptFile) {
    turn = await invokeClaude(
      `${name} (extract)`,
      renderPrompt(fs.readFileSync(extractionPromptFile, "utf8"), {}),
      turn.sessionId,
    );
  }

  for (let retriesLeft = OUTPUT_RETRIES; ; retriesLeft--) {
    const parsed = parseOutput(turn.text, output);
    if (parsed.ok) {
      return { commits, output: parsed.value };
    }
    if (retriesLeft === 0) {
      throw new Error(`${name}: ${parsed.error}`);
    }
    turn = await invokeClaude(
      `${name} (output retry)`,
      `Your previous response did not produce valid structured output.

Retries remaining after this attempt: ${retriesLeft - 1}.

Problem:
${parsed.error}

Emit only a corrected <output> block. Do not change files or run commands.`,
      turn.sessionId,
    );
  }
}

/**
 * Fill `{{KEY}}` placeholders and replace each `` !`command` `` block with the
 * command's stdout, in a single pass over the template: argument values and
 * command output are inserted verbatim, never scanned for further blocks.
 * Placeholders inside a command are shell-quoted.
 */
export function renderPrompt(template: string, args: PromptArgs): string {
  const arg = (key: string): string => {
    const value = Object.hasOwn(args, key) ? args[key] : undefined;
    if (value === undefined) {
      throw new Error(`Prompt placeholder {{${key}}} has no value`);
    }
    return value;
  };
  return template.replace(
    PROMPT_TOKEN,
    (_token, command: string | undefined, key: string | undefined) =>
      command === undefined
        ? arg(key ?? "")
        : execSync(
            command.replace(PLACEHOLDER, (_placeholder, k: string) =>
              shellQuote(arg(k)),
            ),
            {
              encoding: "utf8",
              stdio: ["ignore", "pipe", "pipe"],
              timeout: PROMPT_COMMAND_TIMEOUT_MS,
            },
          ).trimEnd(),
  );
}

/** Parse and validate the JSON inside the last `<output>…</output>` block. */
export function parseOutput<S extends z.ZodType>(
  text: string,
  schema: S,
): { ok: true; value: z.output<S> } | { ok: false; error: string } {
  const end = text.lastIndexOf("</output>");
  const start = end === -1 ? -1 : text.lastIndexOf("<output>", end);
  if (start === -1) {
    return {
      ok: false,
      error: "No <output>…</output> block found in your response.",
    };
  }
  const raw = text.slice(start + "<output>".length, end).trim();
  const json = raw.match(/^```(?:json)?\s*\n([\s\S]*?)\n\s*```$/)?.[1] ?? raw;

  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch (err) {
    return {
      ok: false,
      error: `The <output> block is not valid JSON (${(err as Error).message}):\n${raw}`,
    };
  }
  const result = schema.safeParse(value);
  return result.success
    ? { ok: true, value: result.data }
    : {
        ok: false,
        error: `The <output> block failed schema validation:\n${z.prettifyError(result.error)}\n\nBlock:\n${raw}`,
      };
}

function shellQuote(value: string): string {
  return `'${value.replaceAll("'", `'\\''`)}'`;
}

type ContentBlock =
  | { type: "text"; text: string }
  | { type: "tool_use"; name: string; input: Record<string, unknown> }
  | { type: string };

type StreamEvent =
  | { type: "assistant"; message: { content: ContentBlock[] } }
  | {
      type: "result";
      subtype: string;
      is_error: boolean;
      result?: string;
      session_id: string;
      num_turns?: number;
      total_cost_usd?: number;
    }
  | { type: string };

/** One `claude --print` process; streams the transcript to stdout. */
async function invokeClaude(
  name: string,
  prompt: string,
  resumeSession?: string,
): Promise<Turn> {
  console.log(`\n=== ${name} ===`);
  const args = [
    "--print",
    "--verbose",
    "--output-format",
    "stream-json",
    "--permission-mode",
    "bypassPermissions",
    "--model",
    MODEL,
  ];
  if (resumeSession) {
    args.push("--resume", resumeSession);
  }

  const child = spawn("claude", args, { stdio: ["pipe", "pipe", "inherit"] });
  const {
    promise: exited,
    resolve,
    reject,
  } = Promise.withResolvers<number | null>();
  child.on("error", reject);
  child.on("close", resolve);
  // A failed spawn also fails this write; `exited` reports the real error.
  child.stdin.on("error", () => {});
  child.stdin.end(prompt);

  let idle = false;
  const idleTimer = setTimeout(() => {
    idle = true;
    child.kill();
  }, IDLE_TIMEOUT_MS);

  let text = "";
  let result: Extract<StreamEvent, { type: "result" }> | undefined;
  for await (const line of createInterface({ input: child.stdout })) {
    idleTimer.refresh();
    if (!line.startsWith("{")) {
      continue;
    }
    const event = JSON.parse(line) as StreamEvent;
    if (event.type === "assistant" && "message" in event) {
      for (const block of event.message.content) {
        if ("text" in block) {
          text += `${block.text}\n`;
          console.log(block.text);
        } else if ("input" in block) {
          console.log(`→ ${block.name} ${describeToolInput(block.input)}`);
        }
      }
    } else if (event.type === "result" && "session_id" in event) {
      result = event;
    }
  }
  clearTimeout(idleTimer);
  const code = await exited;

  if (idle) {
    throw new Error(
      `${name}: agent produced no output for ${IDLE_TIMEOUT_MS / 60_000} minutes.`,
    );
  }
  if (!result || result.is_error || code !== 0) {
    throw new Error(
      `${name}: claude exited with code ${code}${result ? ` (${result.subtype}): ${result.result ?? ""}` : " without a result"}`,
    );
  }
  console.log(
    `=== ${name}: done in ${result.num_turns ?? "?"} turns, $${result.total_cost_usd?.toFixed(2) ?? "?"} ===`,
  );
  return { sessionId: result.session_id, text };
}

/** The one argument worth showing for a tool call, on one line. */
function describeToolInput(input: Record<string, unknown>): string {
  const detail =
    input.command ??
    input.file_path ??
    input.pattern ??
    input.description ??
    "";
  return (String(detail).split("\n", 1)[0] ?? "").slice(0, 200);
}
