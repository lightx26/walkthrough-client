"use client";

import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { BuilderChapter } from "@/types/walkthrough";
import { ChapterCard } from "./chapter-card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface ChapterListProps {
  chapters: BuilderChapter[];
  onUpdateChapter: (tempId: string, updates: Partial<BuilderChapter>) => void;
  onDeleteChapter: (tempId: string) => void;
  onAddChapter: () => void;
  onRemoveFile: (chapterTempId: string, fileTempId: string) => void;
  onFileClick: (chapterTempId: string, fileTempId: string) => void;
  expandedFileTempId: string | null;
}

export function ChapterList({
  chapters,
  onUpdateChapter,
  onDeleteChapter,
  onAddChapter,
  onRemoveFile,
  onFileClick,
  expandedFileTempId,
}: ChapterListProps) {
  const sortableIds = chapters.map((c) => `chapter-${c.tempId}`);

  return (
    <div className="min-w-0 flex-1 space-y-3">
      <SortableContext
        items={sortableIds}
        strategy={verticalListSortingStrategy}
      >
        {chapters.map((chapter, index) => (
          <ChapterCard
            key={chapter.tempId}
            chapter={chapter}
            index={index}
            onUpdate={onUpdateChapter}
            onDelete={onDeleteChapter}
            onRemoveFile={onRemoveFile}
            onFileClick={onFileClick}
            expandedFileTempId={expandedFileTempId}
          />
        ))}
      </SortableContext>

      <Button variant="outline" size="sm" onClick={onAddChapter} className="w-full">
        <Plus className="mr-1 size-3.5" /> Add Chapter
      </Button>
    </div>
  );
}
