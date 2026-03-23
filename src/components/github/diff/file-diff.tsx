"use client";

import { useState, useMemo } from "react";
import type { FileChange } from "@/types/github";
import type { ThemedToken } from "shiki";
import {
  useSyntaxHighlight,
  getLanguageFromFilename,
} from "@/hooks/use-syntax-highlight";
import { parsePatch } from "../../../utils/diff-types";
import { DiffFileHeader } from "./diff-file-header";
import { DiffTable } from "./diff-table";

// ─────────────────────────────────────────────────────────────────────────────
// buildHighlightMap
// Runs Shiki on the new-side and old-side code blocks separately to get proper
// multi-line highlighting context, then merges the results into a single map
// keyed by the original line index so DiffTable can look up tokens by index.
// ─────────────────────────────────────────────────────────────────────────────
function buildHighlightMap(
  lines: ReturnType<typeof parsePatch>,
  lang: string,
  highlightCode: (
    code: string,
    lang: string,
  ) => { lines: ThemedToken[][] } | null,
): Map<number, ThemedToken[]> | null {
  // Collect new-side lines: context + added
  const newSideLines: { index: number; content: string }[] = [];
  // Collect old-side lines: context + deleted
  const oldSideLines: { index: number; content: string }[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.type === "context" || line.type === "add") {
      newSideLines.push({ index: i, content: line.content });
    }
    if (line.type === "context" || line.type === "delete") {
      oldSideLines.push({ index: i, content: line.content });
    }
  }

  const newResult = highlightCode(
    newSideLines.map((l) => l.content).join("\n"),
    lang,
  );
  const oldResult = highlightCode(
    oldSideLines.map((l) => l.content).join("\n"),
    lang,
  );

  if (!newResult && !oldResult) return null;

  const tokenMap = new Map<number, ThemedToken[]>();

  // New-side tokens take priority (context lines appear in both)
  if (newResult) {
    newSideLines.forEach((sl, idx) => {
      if (idx < newResult.lines.length) {
        tokenMap.set(sl.index, newResult.lines[idx]);
      }
    });
  }

  // Old-side tokens fill in deleted lines not covered by new-side
  if (oldResult) {
    oldSideLines.forEach((sl, idx) => {
      if (idx < oldResult.lines.length && !tokenMap.has(sl.index)) {
        tokenMap.set(sl.index, oldResult.lines[idx]);
      }
    });
  }

  return tokenMap;
}

// ─────────────────────────────────────────────────────────────────────────────
// FileDiff
// ─────────────────────────────────────────────────────────────────────────────
export function FileDiff({ file }: { file: FileChange }) {
  // Expand / collapse state — default open so the diff is immediately visible
  const [expanded, setExpanded] = useState(true);

  // Parse the raw unified-diff patch into typed lines once per file
  const lines = useMemo(
    () => (file.patch ? parsePatch(file.patch) : null),
    [file.patch],
  );

  // Syntax highlighting
  const { highlightCode } = useSyntaxHighlight();
  const lang = getLanguageFromFilename(file.filename);

  // Build the token map; recomputed only when lines, lang, or highlightCode changes
  const highlighted = useMemo(() => {
    if (!lines || !lang) return null;
    return buildHighlightMap(lines, lang, highlightCode);
  }, [lines, lang, highlightCode]);

  return (
    // Each card is anchor-linked so the file-explorer sidebar can scroll to it
    <div
      id={`diff-${encodeURIComponent(file.filename)}`}
      className="scroll-mt-20 rounded-lg border overflow-hidden"
    >
      {/* ── Collapsible header bar ── */}
      <DiffFileHeader
        file={file}
        expanded={expanded}
        onToggle={() => setExpanded((prev) => !prev)}
      />

      {/* ── Diff body: shown only when expanded ── */}
      {expanded && (
        <>
          {lines ? (
            // Normal case: render the syntax-highlighted diff table
            <DiffTable lines={lines} highlighted={highlighted} />
          ) : (
            // Edge case: binary files or patches not provided by the API
            <div className="px-4 py-6 text-center text-xs text-muted-foreground">
              Binary file or no diff available
            </div>
          )}
        </>
      )}
    </div>
  );
}
