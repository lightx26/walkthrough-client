
/** Represents a single parsed line from a unified diff patch. */
export interface ParsedLine {
  /** "add" = green (+), "delete" = red (−), "context" = unchanged, "header" = @@ hunk header */
  type: "add" | "delete" | "context" | "header";
  /** The line content (without the leading +/−/space prefix character). */
  content: string;
  /** Line number in the old (left) side — undefined for pure additions. */
  oldLine?: number;
  /** Line number in the new (right) side — undefined for pure deletions. */
  newLine?: number;
}

export function parsePatch(patch: string): ParsedLine[] {
  const lines: ParsedLine[] = [];
  let oldLine = 0;
  let newLine = 0;

  for (const line of patch.split("\n")) {
    if (line.startsWith("@@")) {
      // Hunk header: extract starting line numbers from "@@ -old +new @@"
      const match = line.match(/@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
      if (match) {
        oldLine = parseInt(match[1], 10);
        newLine = parseInt(match[2], 10);
      }
      lines.push({ type: "header", content: line });
    } else if (line.startsWith("+")) {
      // Added line — only has a new-side line number
      lines.push({ type: "add", content: line.slice(1), newLine });
      newLine++;
    } else if (line.startsWith("-")) {
      // Deleted line — only has an old-side line number
      lines.push({ type: "delete", content: line.slice(1), oldLine });
      oldLine++;
    } else {
      // Context line — present on both sides; strip the leading space if present
      lines.push({
        type: "context",
        content: line.startsWith(" ") ? line.slice(1) : line,
        oldLine,
        newLine,
      });
      oldLine++;
      newLine++;
    }
  }

  return lines;
}

