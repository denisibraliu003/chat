import { execSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import { claudeCode } from "@ai-hero/sandcastle";
import { noSandbox } from "@ai-hero/sandcastle/sandboxes/no-sandbox";

/** Where scripts leave files for later workflow steps (`runner.temp` in CI). */
export const OUTPUT_DIR = process.env.OUTPUT_DIR ?? "/tmp";

/**
 * Run options shared by every factory script: Claude Code directly on the
 * GitHub Actions runner. The ephemeral runner is the sandbox, so tool
 * permissions are bypassed; without that, headless Claude denies every edit
 * and shell call.
 */
export function onRunner(name: string) {
	return {
		name,
		agent: claudeCode("claude-sonnet-5-5", {
			env: { CLAUDE_CODE_OAUTH_TOKEN: required("CLAUDE_CODE_OAUTH_TOKEN") },
			permissionMode: "bypassPermissions",
		}),
		sandbox: noSandbox(),
		logging: { type: "stdout" },
	} as const;
}

export function writeOutput(file: string, content: string): void {
	fs.writeFileSync(path.join(OUTPUT_DIR, file), content);
}

export function required(name: string): string {
	const value = process.env[name];
	if (!value) {
		console.error(`Missing required env var: ${name}`);
		process.exit(1);
	}
	return value;
}

/** Fail the run; the workflow's "Mark blocked" step posts the reason. */
export function fail(message: string): never {
	console.error(`\nFAILED: ${message}`);
	writeOutput("failure_reason.txt", message);
	process.exit(1);
}

export function sh(cmd: string): string {
	return execSync(cmd, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

export function safeSh(cmd: string): string {
	try {
		return sh(cmd);
	} catch {
		return "";
	}
}
