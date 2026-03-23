// ─────────────────────────────────────────────────────────────────────────────
// diff-file-header.tsx
// Collapsible header bar shown at the top of every FileDiff card.
// Displays: file status badge · filename · rename arrow · +/- counters · chevron
// Clicking anywhere on the bar toggles the diff body open / closed.
// ─────────────────────────────────────────────────────────────────────────────

import type { FileChange } from "@/types/github";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, ChevronDown } from "lucide-react";
import { statusTextColors, statusLabels } from "@/constants/constants";

interface DiffFileHeaderProps {
  file: FileChange;
  expanded: boolean;
  onToggle: () => void;
}

/**
 * Clickable header bar for a single file diff.
 * Uses a <button> so it is keyboard-accessible and semantically correct.
 */
export function DiffFileHeader({
  file,
  expanded,
  onToggle,
}: DiffFileHeaderProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex w-full items-center justify-between gap-3 bg-muted/50 px-4 py-2 text-left text-sm hover:bg-muted/80"
    >
      {/* ── Left side: status label + filename + optional rename arrow ── */}
      <div className="flex items-center gap-2 min-w-0">
        {/* Colour-coded status label (Added / Modified / Deleted / Renamed …) */}
        <span
          className={`shrink-0 text-xs font-medium ${
            statusTextColors[file.status] ?? "text-muted-foreground"
          }`}
        >
          {statusLabels[file.status] ?? file.status}
        </span>

        {/* Current filename */}
        <span className="truncate font-mono text-xs">{file.filename}</span>

        {/* Previous filename shown for renamed / moved files */}
        {file.previousFilename && (
          <span className="truncate text-xs text-muted-foreground">
            &larr; {file.previousFilename}
          </span>
        )}
      </div>

      {/* ── Right side: addition / deletion counters + expand chevron ── */}
      <div className="flex items-center gap-2 shrink-0">
        {file.additions > 0 && (
          <Badge variant="outline" className="text-green-600 text-xs">
            +{file.additions}
          </Badge>
        )}
        {file.deletions > 0 && (
          <Badge variant="outline" className="text-red-600 text-xs">
            -{file.deletions}
          </Badge>
        )}

        {/* Chevron icon indicates current expanded / collapsed state */}
        <span className="text-xs text-muted-foreground">
          {expanded ? <ChevronDown /> : <ChevronRight />}
        </span>
      </div>
    </button>
  );
}
