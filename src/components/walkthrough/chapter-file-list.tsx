"use client";

import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import type { BuilderFile } from "@/types/walkthrough";
import { ChapterFileItem } from "./chapter-file-item";

interface ChapterFileListProps {
  chapterTempId: string;
  files: BuilderFile[];
  onRemoveFile: (fileTempId: string) => void;
  onFileClick: (fileTempId: string) => void;
  expandedFileTempId: string | null;
}

export function ChapterFileList({
  chapterTempId,
  files,
  onRemoveFile,
  onFileClick,
  expandedFileTempId,
}: ChapterFileListProps) {
  const { setNodeRef } = useDroppable({
    id: `chapter-drop-${chapterTempId}`,
    data: { type: "chapter-drop-zone", chapterTempId },
  });

  const sortableIds = files.map((f) => `file-${f.tempId}`);

  return (
    <SortableContext items={sortableIds} strategy={verticalListSortingStrategy}>
      <div ref={setNodeRef} className="min-h-[32px] space-y-1">
        {files.length === 0 ? (
          <p className="rounded-md border border-dashed py-3 text-center text-xs text-muted-foreground">
            Drag files here
          </p>
        ) : (
          files.map((file) => (
            <ChapterFileItem
              key={file.tempId}
              file={file}
              onRemove={() => onRemoveFile(file.tempId)}
              onClick={() => onFileClick(file.tempId)}
              isExpanded={expandedFileTempId === file.tempId}
            />
          ))
        )}
      </div>
    </SortableContext>
  );
}
