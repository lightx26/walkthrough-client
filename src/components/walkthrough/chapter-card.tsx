"use client";

import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { BuilderChapter } from "@/types/walkthrough";
import { ChapterFileList } from "./chapter-file-list";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  GripVertical,
  ChevronDown,
  ChevronRight,
  Trash2,
} from "lucide-react";

interface ChapterCardProps {
  chapter: BuilderChapter;
  index: number;
  onUpdate: (tempId: string, updates: Partial<BuilderChapter>) => void;
  onDelete: (tempId: string) => void;
  onRemoveFile: (chapterTempId: string, fileTempId: string) => void;
  onFileClick: (chapterTempId: string, fileTempId: string) => void;
  expandedFileTempId: string | null;
}

export function ChapterCard({
  chapter,
  index,
  onUpdate,
  onDelete,
  onRemoveFile,
  onFileClick,
  expandedFileTempId,
}: ChapterCardProps) {
  const [collapsed, setCollapsed] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `chapter-${chapter.tempId}`,
    data: { type: "chapter", chapter },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-lg border bg-card ${isDragging ? "opacity-50" : ""}`}
    >
      {/* Chapter Header */}
      <div className="flex items-center gap-2 border-b px-3 py-2">
        <div
          className="cursor-grab active:cursor-grabbing"
          {...listeners}
          {...attributes}
        >
          <GripVertical className="size-4 text-muted-foreground" />
        </div>
        <span className="shrink-0 text-xs font-medium text-muted-foreground">
          {index + 1}.
        </span>
        <Input
          placeholder="Chapter title"
          value={chapter.title}
          onChange={(e) =>
            onUpdate(chapter.tempId, { title: e.target.value })
          }
          className="h-7 flex-1 border-none bg-transparent px-1 text-sm font-medium shadow-none focus-visible:ring-0"
        />
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="rounded p-0.5 hover:bg-muted"
        >
          {collapsed ? (
            <ChevronRight className="size-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="size-4 text-muted-foreground" />
          )}
        </button>
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={() => onDelete(chapter.tempId)}
        >
          <Trash2 className="size-3.5 text-muted-foreground hover:text-destructive" />
        </Button>
      </div>

      {/* Chapter Body */}
      {!collapsed && (
        <div className="space-y-2 p-3">
          <Input
            placeholder="Chapter description (optional)"
            value={chapter.description}
            onChange={(e) =>
              onUpdate(chapter.tempId, { description: e.target.value })
            }
            className="h-7 text-xs"
          />
          <ChapterFileList
            chapterTempId={chapter.tempId}
            files={chapter.files}
            onRemoveFile={(fileTempId) =>
              onRemoveFile(chapter.tempId, fileTempId)
            }
            onFileClick={(fileTempId) =>
              onFileClick(chapter.tempId, fileTempId)
            }
            expandedFileTempId={expandedFileTempId}
          />
        </div>
      )}
    </div>
  );
}
