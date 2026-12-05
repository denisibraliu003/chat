import { execSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";

/** Where scripts leave files for later workflow steps (`runner.temp` in CI). */
export const OUTPUT_DIR = process.env.OUTPUT_DIR ?? "/tmp";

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
