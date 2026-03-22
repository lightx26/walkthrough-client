// ─────────────────────────────────────────────────────────────────────────────
// diff-header-row.tsx
// Renders the @@ hunk-header row inside the diff table.
// Shows the range info (e.g. "@@ -12,7 +12,9 @@ function foo()") in blue.
// ─────────────────────────────────────────────────────────────────────────────

interface DiffHeaderRowProps {
  /** Raw content of the @@ header line from the patch. */
  content: string;
}

/** A full-width table row styled for the unified-diff hunk header. */
export function DiffHeaderRow({ content }: DiffHeaderRowProps) {
  return (
    <tr className="bg-blue-50 dark:bg-blue-950/30">
      <td
        colSpan={3}
        className="px-3 py-1 text-blue-600 dark:text-blue-400 select-none"
      >
        {content}
      </td>
    </tr>
  );
}

