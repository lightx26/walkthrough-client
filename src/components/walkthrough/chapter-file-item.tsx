"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { BuilderFile } from "@/types/walkthrough";
import { FileIcon, GripVertical, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChapterFileItemProps {
  file: BuilderFile;
  onRemove: () => void;
  onClick: () => void;
  isExpanded: boolean;
}

export function ChapterFileItem({
  file,
  onRemove,
  onClick,
  isExpanded,
}: ChapterFileItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `file-${file.tempId}`,
    data: { type: "file", file, source: "chapter" },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const statusColor =
    file.fileChange.status === "added"
      ? "text-green-600"
      : file.fileChange.status === "removed"
        ? "text-red-600"
        : file.fileChange.status === "modified"
          ? "text-yellow-600"
          : "text-blue-600";

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-xs ${
        isDragging ? "opacity-50" : ""
      } ${isExpanded ? "border-primary/50 bg-primary/5" : "bg-background"}`}
    >
      <div
        className="cursor-grab active:cursor-grabbing"
        {...listeners}
        {...attributes}
      >
        <GripVertical className="size-3 shrink-0 text-muted-foreground" />
      </div>
      <FileIcon className={`size-3 shrink-0 ${statusColor}`} />
      <button
        className="min-w-0 flex-1 truncate text-left hover:underline"
        title={file.fileChange.filename}
        onClick={onClick}
      >
        {file.fileChange.filename}
      </button>
      {file.annotations.length > 0 && (
        <span className="shrink-0 rounded-full bg-primary/10 px-1.5 text-[10px] font-medium text-primary">
          {file.annotations.length}
        </span>
      )}
      <Button
        variant="ghost"
        size="icon-xs"
        className="shrink-0 opacity-0 group-hover:opacity-100"
        onClick={onRemove}
      >
        <X className="size-3" />
      </Button>
    </div>
  );
}
