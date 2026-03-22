// ─────────────────────────────────────────────────────────────────────────────
// diff-table.tsx
// Renders the scrollable code table containing all diff lines.
// Delegates each row to DiffHeaderRow or DiffCodeRow based on line type.
// ─────────────────────────────────────────────────────────────────────────────

import type { ThemedToken } from "shiki";
import type { ParsedLine } from "../../../utils/diff-types";
import { DiffHeaderRow } from "./diff-header-row";
import { DiffCodeRow } from "./diff-code-row";

interface DiffTableProps {
  lines: ParsedLine[];
  /**
   * Map from line index → Shiki token array.
   * Lines missing from the map fall back to plain-text rendering.
   */
  highlighted: Map<number, ThemedToken[]> | null;
}

/**
 * Horizontally scrollable table that renders every line of a unified diff.
 * Header rows (@@ …) and code rows (add / delete / context) are each handled
 * by their own dedicated row component.
 */
export function DiffTable({ lines, highlighted }: DiffTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs font-mono border-collapse">
        <tbody>
          {lines.map((line, i) => {
            // Hunk header row (@@ -old +new @@)
            if (line.type === "header") {
              return <DiffHeaderRow key={i} content={line.content} />;
            }

            // Regular add / delete / context code row
            const tokens = highlighted?.get(i) ?? null;
            return <DiffCodeRow key={i} line={line} tokens={tokens} />;
          })}
        </tbody>
      </table>
    </div>
  );
}

