"use client";

import { useMemo } from "react";
import {
  useDroppable,
  useDraggable,
} from "@dnd-kit/core";
import type { FileChange } from "@/types/github";
import type { BuilderChapter } from "@/types/walkthrough";
import { FileIcon, GripVertical } from "lucide-react";

interface UnassignedFilesPanelProps {
  allFiles: FileChange[];
  chapters: BuilderChapter[];
}

export function UnassignedFilesPanel({
  allFiles,
  chapters,
}: UnassignedFilesPanelProps) {
  const assignedFilenames = useMemo(() => {
    const set = new Set<string>();
    for (const chapter of chapters) {
      for (const file of chapter.files) {
        set.add(file.fileChange.filename);
      }
    }
    return set;
  }, [chapters]);

  const unassigned = useMemo(
    () => allFiles.filter((f) => !assignedFilenames.has(f.filename)),
    [allFiles, assignedFilenames],
  );

  const { setNodeRef } = useDroppable({ id: "unassigned-panel" });

  return (
    <div className="w-64 shrink-0">
      <div className="sticky top-4 rounded-lg border bg-card">
        <div className="border-b px-3 py-2">
          <h3 className="text-sm font-medium">
            Unassigned Files ({unassigned.length})
          </h3>
        </div>
        <div
          ref={setNodeRef}
          className="max-h-[calc(100vh-200px)] space-y-1 overflow-y-auto p-2"
        >
          {unassigned.length === 0 ? (
            <p className="py-4 text-center text-xs text-muted-foreground">
              All files assigned
            </p>
          ) : (
            unassigned.map((file) => (
              <DraggableFile key={file.filename} file={file} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function DraggableFile({ file }: { file: FileChange }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: `unassigned-file-${file.filename}`,
      data: { type: "file", file, source: "unassigned" },
    });

  const style = transform
    ? {
        transform: `translate(${transform.x}px, ${transform.y}px)`,
      }
    : undefined;

  const statusColor =
    file.status === "added"
      ? "text-green-600"
      : file.status === "removed"
        ? "text-red-600"
        : file.status === "modified"
          ? "text-yellow-600"
          : "text-blue-600";

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-1.5 rounded-md border bg-background px-2 py-1.5 text-xs ${
        isDragging ? "opacity-50" : ""
      }`}
      {...listeners}
      {...attributes}
    >
      <GripVertical className="size-3 shrink-0 text-muted-foreground" />
      <FileIcon className={`size-3 shrink-0 ${statusColor}`} />
      <span className="min-w-0 truncate" title={file.filename}>
        {file.filename.split("/").pop()}
      </span>
    </div>
  );
}
