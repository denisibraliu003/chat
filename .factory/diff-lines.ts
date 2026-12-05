/**
 * Map each file in a unified diff to the right-hand (new) line numbers that
 * GitHub accepts as review-comment anchors: added and context lines inside
 * hunks. Removed lines exist only on the left and are excluded.
 */
export function parseDiffLines(diff: string): Map<string, Set<number>> {
  const result = new Map<string, Set<number>>();
  let current: Set<number> | undefined;
  let inHunk = false;
  let rightLine = 0;

  for (const line of diff.split("\n")) {
    const fileMatch = line.match(/^diff --git a\/.+ b\/(.+)$/);
    if (fileMatch?.[1]) {
      current = result.get(fileMatch[1]) ?? new Set();
      result.set(fileMatch[1], current);
      inHunk = false;
      continue;
    }

    const hunkMatch = line.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
    if (hunkMatch?.[1]) {
      rightLine = Number(hunkMatch[1]);
      inHunk = true;
      continue;
    }

    if (!current || !inHunk) continue;

    if (line.startsWith("+") || line.startsWith(" ")) {
      current.add(rightLine);
      rightLine++;
    }
  }

  return result;
}

/** Keep only comments anchored on a right-hand diff line; GitHub rejects the rest. */
export function anchoredInDiff<C extends { path: string; line: number }>(
  comments: readonly C[],
  diff: string,
): C[] {
  const lines = parseDiffLines(diff);
  return comments.filter((c) => {
    const anchored = lines.get(c.path)?.has(c.line) ?? false;
    if (!anchored) {
      console.warn(
        `Dropping inline comment for ${c.path}:${c.line}: not on a diff line.`,
      );
    }
    return anchored;
  });
}
