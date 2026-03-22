"use client";

import { useState } from "react";
import type { FileChange } from "@/types/github";
import { Badge } from "@/components/ui/badge";

const statusColors: Record<string, string> = {
  added: "text-green-600",
  removed: "text-red-600",
  modified: "text-yellow-600",
  renamed: "text-blue-600",
  copied: "text-blue-600",
  changed: "text-yellow-600",
  unchanged: "text-muted-foreground",
};

const statusLabels: Record<string, string> = {
  added: "Added",
  removed: "Removed",
  modified: "Modified",
  renamed: "Renamed",
  copied: "Copied",
  changed: "Changed",
  unchanged: "Unchanged",
};

function parsePatch(patch: string) {
  const lines: { type: "add" | "delete" | "context" | "header"; content: string; oldLine?: number; newLine?: number }[] = [];
  let oldLine = 0;
  let newLine = 0;

  for (const line of patch.split("\n")) {
    if (line.startsWith("@@")) {
      const match = line.match(/@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
      if (match) {
        oldLine = parseInt(match[1], 10);
        newLine = parseInt(match[2], 10);
      }
      lines.push({ type: "header", content: line });
    } else if (line.startsWith("+")) {
      lines.push({ type: "add", content: line.slice(1), newLine });
      newLine++;
    } else if (line.startsWith("-")) {
      lines.push({ type: "delete", content: line.slice(1), oldLine });
      oldLine++;
    } else {
      lines.push({ type: "context", content: line.startsWith(" ") ? line.slice(1) : line, oldLine, newLine });
      oldLine++;
      newLine++;
    }
  }

  return lines;
}

export function FileDiff({ file }: { file: FileChange }) {
  const [expanded, setExpanded] = useState(true);
  const lines = file.patch ? parsePatch(file.patch) : null;

  return (
    <div className="rounded-lg border overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between gap-3 bg-muted/50 px-4 py-2 text-left text-sm hover:bg-muted/80"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className={`shrink-0 text-xs font-medium ${statusColors[file.status] ?? "text-muted-foreground"}`}>
            {statusLabels[file.status] ?? file.status}
          </span>
          <span className="truncate font-mono text-xs">{file.filename}</span>
          {file.previousFilename && (
            <span className="truncate text-xs text-muted-foreground">
              &larr; {file.previousFilename}
            </span>
          )}
        </div>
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
          <span className="text-xs text-muted-foreground">{expanded ? "▼" : "▶"}</span>
        </div>
      </button>

      {expanded && lines && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs font-mono border-collapse">
            <tbody>
              {lines.map((line, i) => {
                if (line.type === "header") {
                  return (
                    <tr key={i} className="bg-blue-50 dark:bg-blue-950/30">
                      <td colSpan={3} className="px-3 py-1 text-blue-600 dark:text-blue-400 select-none">
                        {line.content}
                      </td>
                    </tr>
                  );
                }

                const bgColor =
                  line.type === "add"
                    ? "bg-green-50 dark:bg-green-950/20"
                    : line.type === "delete"
                      ? "bg-red-50 dark:bg-red-950/20"
                      : "";

                return (
                  <tr key={i} className={bgColor}>
                    <td className="w-12 px-2 py-0 text-right text-muted-foreground/60 select-none border-r border-border/50">
                      {line.oldLine ?? ""}
                    </td>
                    <td className="w-12 px-2 py-0 text-right text-muted-foreground/60 select-none border-r border-border/50">
                      {line.newLine ?? ""}
                    </td>
                    <td className="px-3 py-0 whitespace-pre">
                      <span
                        className={
                          line.type === "add"
                            ? "text-green-700 dark:text-green-400"
                            : line.type === "delete"
                              ? "text-red-700 dark:text-red-400"
                              : ""
                        }
                      >
                        {line.type === "add" ? "+" : line.type === "delete" ? "-" : " "}
                        {line.content}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {expanded && !lines && (
        <div className="px-4 py-6 text-center text-xs text-muted-foreground">
          Binary file or no diff available
        </div>
      )}
    </div>
  );
}
