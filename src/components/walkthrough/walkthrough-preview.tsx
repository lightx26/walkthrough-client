"use client";

import { useMemo } from "react";
import type { BuilderChapter } from "@/types/walkthrough";
import { FileDiff } from "@/components/github/diff/file-diff";
import { MessageSquare } from "lucide-react";

interface WalkthroughPreviewProps {
  title: string;
  description: string;
  chapters: BuilderChapter[];
}

export function WalkthroughPreview({
  title,
  description,
  chapters,
}: WalkthroughPreviewProps) {
  if (chapters.length === 0) {
    return (
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        No chapters added yet. Switch to Edit mode to start building your
        walkthrough.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold">{title || "Untitled Walkthrough"}</h2>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
        <p className="mt-2 text-xs text-muted-foreground">
          {chapters.length} chapter{chapters.length !== 1 ? "s" : ""} &middot;{" "}
          {chapters.reduce((acc, ch) => acc + ch.files.length, 0)} files
        </p>
      </div>

      {/* Chapters */}
      {chapters.map((chapter, chapterIndex) => (
        <div key={chapter.tempId} className="space-y-3">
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

          {chapter.files.map((file) => (
            <div key={file.tempId} className="space-y-2">
              <FileDiff file={file.fileChange} />

              {/* Annotations displayed below the diff */}
              {file.annotations.length > 0 && (
                <div className="ml-4 space-y-2">
                  {file.annotations.map((annotation) => (
                    <div
                      key={annotation.tempId}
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
          ))}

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
