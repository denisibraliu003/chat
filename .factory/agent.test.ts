import { describe, expect, test } from "vitest";
import { z } from "zod";

import { parseOutput, renderPrompt } from "./agent";

describe("renderPrompt", () => {
  test("fills placeholders and runs command blocks", () => {
    expect(
      renderPrompt("PR #{{ N }}: !`printf %s-%s {{N}} ok`", { N: "7" }),
    ).toBe("PR #7: 7-ok");
  });

  test("inserts argument values verbatim, never running blocks they contain", () => {
    const hostile = "!`echo pwned` {{N}}";
    expect(renderPrompt("{{BODY}}", { BODY: hostile })).toBe(hostile);
  });

  test("shell-quotes placeholders inside a command", () => {
    const value = "a b'; echo pwned";
    expect(renderPrompt("!`printf %s {{V}}`", { V: value })).toBe(value);
  });

  test("rejects a placeholder with no value", () => {
    expect(() => renderPrompt("{{MISSING}}", {})).toThrow("{{MISSING}}");
  });

  test("fails on a command that exits non-zero", () => {
    expect(() => renderPrompt("!`exit 3`", {})).toThrow(/Command failed/);
  });
});

describe("parseOutput", () => {
  const Schema = z.object({
    n: z.number(),
    tags: z.array(z.string()).default([]),
  });

  test("parses the last block, unwrapping a json fence and applying defaults", () => {
    const text =
      '<output>{"n": 1}</output>\nlater:\n<output>\n```json\n{"n": 2}\n```\n</output>';
    expect(parseOutput(text, Schema)).toEqual({
      ok: true,
      value: { n: 2, tags: [] },
    });
  });

  test("reports a missing block", () => {
    expect(parseOutput("no block here", Schema)).toMatchObject({ ok: false });
  });

  test("reports invalid JSON and schema failures with the block", () => {
    const bad = parseOutput("<output>{n: 1}</output>", Schema);
    expect(bad.ok || bad.error).toContain("not valid JSON");
    const wrong = parseOutput('<output>{"n": "x"}</output>', Schema);
    expect(wrong.ok || wrong.error).toContain('"x"');
  });
});
