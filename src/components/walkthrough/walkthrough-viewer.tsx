"use client";

import { useMemo } from "react";
import type { Walkthrough } from "@/types/walkthrough";
import type { FileChange } from "@/types/github";
import { FileDiff } from "@/components/github/diff/file-diff";
import { MessageSquare } from "lucide-react";

interface WalkthroughViewerProps {
  walkthrough: Walkthrough;
  fileChanges: FileChange[];
}

export function WalkthroughViewer({
  walkthrough,
  fileChanges,
}: WalkthroughViewerProps) {
  const fileChangeMap = useMemo(() => {
    const map = new Map<string, FileChange>();
    for (const fc of fileChanges) {
      map.set(fc.filename, fc);
    }
    return map;
  }, [fileChanges]);

  if (walkthrough.chapters.length === 0) {
    return (
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        This walkthrough has no chapters yet.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold">
          {walkthrough.title || "Untitled Walkthrough"}
        </h2>
        {walkthrough.description && (
          <p className="mt-1 text-sm text-muted-foreground">
            {walkthrough.description}
          </p>
        )}
        <p className="mt-2 text-xs text-muted-foreground">
          {walkthrough.chapters.length} chapter
          {walkthrough.chapters.length !== 1 ? "s" : ""} &middot;{" "}
          {walkthrough.chapters.reduce((acc, ch) => acc + ch.files.length, 0)}{" "}
          files
        </p>
      </div>

      {/* Chapters */}
      {walkthrough.chapters.map((chapter, chapterIndex) => (
        <div key={chapter.id} className="space-y-3">
          <div className="border-b pb-2">
            <h3 className="text-lg font-semibold">
              {chapterIndex + 1}. {chapter.title || "Untitled Chapter"}
            </h3>
            {chapter.description && (
              <p className="mt-0.5 text-sm text-muted-foreground">
                {chapter.description}
              </p>
            )}
          </div>

          {chapter.files.map((file) => {
            const fileChange = fileChangeMap.get(file.filename);

            return (
              <div key={file.id} className="space-y-2">
                {fileChange ? (
                  <FileDiff file={fileChange} />
                ) : (
                  <div className="rounded-lg border px-4 py-3">
                    <span className="font-mono text-xs">{file.filename}</span>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Diff not available — file may have been removed from the
                      PR.
                    </p>
                  </div>
                )}

                {/* Annotations displayed below the diff */}
                {file.annotations.length > 0 && (
                  <div className="ml-4 space-y-2">
                    {file.annotations.map((annotation) => (
                      <div
                        key={annotation.id}
                        className="flex items-start gap-2 rounded-md border-l-2 border-primary bg-primary/5 px-3 py-2"
                      >
                        <MessageSquare className="mt-0.5 size-3.5 shrink-0 text-primary" />
                        <div className="text-xs">
                          <span className="font-medium text-muted-foreground">
                            Line {annotation.startLine}
                            {annotation.endLine !== annotation.startLine &&
                              `–${annotation.endLine}`}{" "}
                            ({annotation.lineSide} side):
                          </span>{" "}
                          <span className="whitespace-pre-wrap">
                            {annotation.content}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {chapter.files.length === 0 && (
            <p className="rounded-md border border-dashed py-4 text-center text-xs text-muted-foreground">
              No files in this chapter
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
