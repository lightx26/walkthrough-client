// ─────────────────────────────────────────────────────────────────────────────
// diff-code-row.tsx
// Renders a single add / delete / context code line inside the diff table.
// Handles both highlighted (Shiki tokens) and plain-text fallback rendering.
// ─────────────────────────────────────────────────────────────────────────────

import type { ThemedToken } from "shiki";
import type { ParsedLine } from "../../../utils/diff-types";
import { HighlightedLine } from "./diff-highlighted-line";

interface DiffCodeRowProps {
  line: ParsedLine;
  /** Pre-computed Shiki tokens for this line, or null if not yet highlighted. */
  tokens: ThemedToken[] | null;
}

// Tailwind background colours per line type
const ROW_BG: Record<string, string> = {
  add: "bg-green-50 dark:bg-green-950/20",
  delete: "bg-red-50 dark:bg-red-950/20",
  context: "",
};

// Plain-text foreground colours used when Shiki tokens are not available
const FALLBACK_TEXT: Record<string, string> = {
  add: "text-green-700 dark:text-green-400",
  delete: "text-red-700 dark:text-red-400",
  context: "",
};

// Gutter prefix character per line type
const PREFIX: Record<string, string> = {
  add: "+ ",
  delete: "- ",
  context: "  ",
};

/**
 * Table row for a single diff code line.
 * - Left  column : old-side line number (blank for added lines)
 * - Middle column: new-side line number (blank for deleted lines)
 * - Right column : gutter prefix + syntax-highlighted (or plain) code
 */
export function DiffCodeRow({ line, tokens }: DiffCodeRowProps) {
  const prefix = PREFIX[line.type] ?? " ";

  return (
    <tr className={ROW_BG[line.type] ?? ""}>
      {/* Old-side line number */}
      <td className="w-12 px-2 py-0.5 text-right text-muted-foreground/60 select-none border-r border-border/50">
        {line.oldLine ?? ""}
      </td>

      {/* New-side line number */}
      <td className="w-12 px-2 py-0.5 text-right text-muted-foreground/60 select-none border-r border-border/50">
        {line.newLine ?? ""}
      </td>

      {/* Code content */}
      <td className="px-3 py-0.5 whitespace-pre">
        {tokens ? (
          // Shiki-highlighted path — renders coloured tokens
          <HighlightedLine tokens={tokens} prefix={prefix} />
        ) : (
          // Fallback plain-text path — applies a single diff colour class
          <span className={FALLBACK_TEXT[line.type] ?? ""}>
            {prefix}
            {line.content}
          </span>
        )}
      </td>
    </tr>
  );
}

