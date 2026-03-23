"use client";

import { useState, useCallback, useMemo } from "react";
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { usePullRequestFiles } from "@/hooks/use-github";
import { useCreateWalkthrough } from "@/hooks/use-walkthrough";
import type {
  BuilderChapter,
  BuilderFile,
  BuilderAnnotation,
  CreateWalkthroughRequest,
} from "@/types/walkthrough";
import type { FileChange } from "@/types/github";
import { WalkthroughToolbar } from "./walkthrough-toolbar";
import { UnassignedFilesPanel } from "./unassigned-files-panel";
import { ChapterList } from "./chapter-list";
import { AnnotatableDiff } from "./annotatable-diff";
import { WalkthroughPreview } from "./walkthrough-preview";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface WalkthroughBuilderProps {
  owner: string;
  repo: string;
  pullNumber: number;
}

export function WalkthroughBuilder({
  owner,
  repo,
  pullNumber,
}: WalkthroughBuilderProps) {
  const router = useRouter();
  const { data: filesData, isLoading: filesLoading } = usePullRequestFiles(
    owner,
    repo,
    pullNumber,
  );
  const createMutation = useCreateWalkthrough(owner, repo, pullNumber);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [chapters, setChapters] = useState<BuilderChapter[]>([]);
  const [isPreview, setIsPreview] = useState(false);
  const [expandedFileTempId, setExpandedFileTempId] = useState<string | null>(
    null,
  );
  const [activeDragId, setActiveDragId] = useState<string | null>(null);

  const allFiles = useMemo(
    () => filesData?.data.items ?? [],
    [filesData],
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  // ── Chapter CRUD ──

  const addChapter = useCallback(() => {
    setChapters((prev) => [
      ...prev,
      {
        tempId: crypto.randomUUID(),
        title: "",
        description: "",
        files: [],
      },
    ]);
  }, []);

  const updateChapter = useCallback(
    (tempId: string, updates: Partial<BuilderChapter>) => {
      setChapters((prev) =>
        prev.map((c) => (c.tempId === tempId ? { ...c, ...updates } : c)),
      );
    },
    [],
  );

  const deleteChapter = useCallback((tempId: string) => {
    setChapters((prev) => prev.filter((c) => c.tempId !== tempId));
  }, []);

  // ── File operations ──

  const removeFileFromChapter = useCallback(
    (chapterTempId: string, fileTempId: string) => {
      setChapters((prev) =>
        prev.map((c) =>
          c.tempId === chapterTempId
            ? { ...c, files: c.files.filter((f) => f.tempId !== fileTempId) }
            : c,
        ),
      );
    },
    [],
  );

  const handleFileClick = useCallback(
    (_chapterTempId: string, fileTempId: string) => {
      setExpandedFileTempId((prev) =>
        prev === fileTempId ? null : fileTempId,
      );
    },
    [],
  );

  // ── Annotation operations ──

  const addAnnotation = useCallback(
    (fileTempId: string, annotation: Omit<BuilderAnnotation, "tempId">) => {
      setChapters((prev) =>
        prev.map((c) => ({
          ...c,
          files: c.files.map((f) =>
            f.tempId === fileTempId
              ? {
                  ...f,
                  annotations: [
                    ...f.annotations,
                    { ...annotation, tempId: crypto.randomUUID() },
                  ],
                }
              : f,
          ),
        })),
      );
    },
    [],
  );

  const removeAnnotation = useCallback(
    (fileTempId: string, annotationTempId: string) => {
      setChapters((prev) =>
        prev.map((c) => ({
          ...c,
          files: c.files.map((f) =>
            f.tempId === fileTempId
              ? {
                  ...f,
                  annotations: f.annotations.filter(
                    (a) => a.tempId !== annotationTempId,
                  ),
                }
              : f,
          ),
        })),
      );
    },
    [],
  );

  // ── Drag-and-drop handlers ──

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveDragId(event.active.id as string);
  }, []);

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const { active, over } = event;
      if (!over) return;

      const activeData = active.data.current;
      const overData = over.data.current;

      // Only handle file drags from unassigned panel to a chapter drop zone
      if (
        activeData?.type === "file" &&
        activeData?.source === "unassigned" &&
        overData?.type === "chapter-drop-zone"
      ) {
        // File will be added on dragEnd
      }
    },
    [],
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveDragId(null);
      const { active, over } = event;
      if (!over) return;

      const activeData = active.data.current;
      const overData = over.data.current;
      const activeId = active.id as string;
      const overId = over.id as string;

      // Case 1: Reorder chapters
      if (activeData?.type === "chapter" && overData?.type === "chapter") {
        setChapters((prev) => {
          const oldIndex = prev.findIndex(
            (c) => `chapter-${c.tempId}` === activeId,
          );
          const newIndex = prev.findIndex(
            (c) => `chapter-${c.tempId}` === overId,
          );
          if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex)
            return prev;
          return arrayMove(prev, oldIndex, newIndex);
        });
        return;
      }

      // Case 2: Drag file from unassigned panel into a chapter
      if (activeData?.type === "file" && activeData?.source === "unassigned") {
        const fileChange = activeData.file as FileChange;
        let targetChapterTempId: string | null = null;

        // Dropped on a chapter drop zone
        if (overData?.type === "chapter-drop-zone") {
          targetChapterTempId = overData.chapterTempId as string;
        }
        // Dropped on a file within a chapter
        else if (overData?.type === "file" && overData?.source === "chapter") {
          const overFile = overData.file as BuilderFile;
          for (const ch of chapters) {
            if (ch.files.some((f) => f.tempId === overFile.tempId)) {
              targetChapterTempId = ch.tempId;
              break;
            }
          }
        }

        if (targetChapterTempId) {
          const newFile: BuilderFile = {
            tempId: crypto.randomUUID(),
            fileChange,
            annotations: [],
          };
          setChapters((prev) =>
            prev.map((c) =>
              c.tempId === targetChapterTempId
                ? { ...c, files: [...c.files, newFile] }
                : c,
            ),
          );
        }
        return;
      }

      // Case 3: Reorder files within or between chapters
      if (activeData?.type === "file" && activeData?.source === "chapter") {
        const activeFile = activeData.file as BuilderFile;

        // Find source chapter
        let sourceChapter: BuilderChapter | null = null;
        for (const ch of chapters) {
          if (ch.files.some((f) => f.tempId === activeFile.tempId)) {
            sourceChapter = ch;
            break;
          }
        }
        if (!sourceChapter) return;

        // Find target chapter
        let targetChapterTempId: string | null = null;
        let targetFileIndex = -1;

        if (overData?.type === "chapter-drop-zone") {
          targetChapterTempId = overData.chapterTempId as string;
        } else if (overData?.type === "file" && overData?.source === "chapter") {
          const overFile = overData.file as BuilderFile;
          for (const ch of chapters) {
            const idx = ch.files.findIndex((f) => f.tempId === overFile.tempId);
            if (idx !== -1) {
              targetChapterTempId = ch.tempId;
              targetFileIndex = idx;
              break;
            }
          }
        }

        if (!targetChapterTempId) return;

        // Same chapter reorder
        if (sourceChapter.tempId === targetChapterTempId) {
          setChapters((prev) =>
            prev.map((c) => {
              if (c.tempId !== sourceChapter!.tempId) return c;
              const oldIndex = c.files.findIndex(
                (f) => f.tempId === activeFile.tempId,
              );
              const newIndex =
                targetFileIndex !== -1 ? targetFileIndex : c.files.length - 1;
              if (oldIndex === newIndex) return c;
              return { ...c, files: arrayMove(c.files, oldIndex, newIndex) };
            }),
          );
        } else {
          // Move between chapters
          setChapters((prev) => {
            const updated = prev.map((c) => {
              if (c.tempId === sourceChapter!.tempId) {
                return {
                  ...c,
                  files: c.files.filter(
                    (f) => f.tempId !== activeFile.tempId,
                  ),
                };
              }
              if (c.tempId === targetChapterTempId) {
                const insertAt =
                  targetFileIndex !== -1 ? targetFileIndex : c.files.length;
                const newFiles = [...c.files];
                newFiles.splice(insertAt, 0, activeFile);
                return { ...c, files: newFiles };
              }
              return c;
            });
            return updated;
          });
        }
      }
    },
    [chapters],
  );

  // ── Save / Publish ──

  const buildRequest = useCallback(
    (status: "draft" | "published"): CreateWalkthroughRequest => ({
      owner,
      repo,
      prNumber: pullNumber,
      title: title.trim(),
      description: description.trim() || undefined,
      chapters: chapters.map((ch) => ({
        title: ch.title.trim() || "Untitled Chapter",
        description: ch.description.trim() || undefined,
        files: ch.files.map((f) => ({
          filename: f.fileChange.filename,
          fileSha: f.fileChange.sha,
          fileStatus: f.fileChange.status,
          annotations: f.annotations.map((a) => ({
            startLine: a.startLine,
            endLine: a.endLine,
            lineSide: a.lineSide,
            content: a.content,
          })),
        })),
      })),
    }),
    [owner, repo, pullNumber, title, description, chapters],
  );

  const handleSave = useCallback(
    (status: "draft" | "published") => {
      const request = buildRequest(status);
      createMutation.mutate(request, {
        onSuccess: (data) => {
          toast.success(
            status === "published"
              ? "Walkthrough published!"
              : "Draft saved!",
          );
          router.push(
            `/repos/${owner}/${repo}/pulls/${pullNumber}/walkthrough/${data.data.id}`,
          );
        },
        onError: () => {
          toast.error("Failed to save walkthrough");
        },
      });
    },
    [buildRequest, createMutation, router, owner, repo, pullNumber],
  );

  if (filesLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full rounded-lg" />
        <Skeleton className="h-48 w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <WalkthroughToolbar
        title={title}
        description={description}
        onTitleChange={setTitle}
        onDescriptionChange={setDescription}
        onSaveDraft={() => handleSave("draft")}
        onPublish={() => handleSave("published")}
        isSaving={createMutation.isPending}
        isPreview={isPreview}
        onTogglePreview={() => setIsPreview(!isPreview)}
      />

      {isPreview ? (
        <WalkthroughPreview
          title={title}
          description={description}
          chapters={chapters}
        />
      ) : (
        <>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <div className="flex gap-4">
              <UnassignedFilesPanel allFiles={allFiles} chapters={chapters} />
              <ChapterList
                chapters={chapters}
                onUpdateChapter={updateChapter}
                onDeleteChapter={deleteChapter}
                onAddChapter={addChapter}
                onRemoveFile={removeFileFromChapter}
                onFileClick={handleFileClick}
                expandedFileTempId={expandedFileTempId}
              />
            </div>
            <DragOverlay>
              {activeDragId ? (
                <div className="rounded-md border bg-card px-3 py-2 text-xs shadow-lg">
                  Dragging...
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>

          {/* Expanded file diff with annotations */}
          {expandedFileTempId && (() => {
            let expandedFile: BuilderFile | null = null;
            for (const ch of chapters) {
              const f = ch.files.find((f) => f.tempId === expandedFileTempId);
              if (f) { expandedFile = f; break; }
            }
            if (!expandedFile) return null;
            return (
              <AnnotatableDiff
                file={expandedFile.fileChange}
                annotations={expandedFile.annotations}
                onAddAnnotation={(annotation) =>
                  addAnnotation(expandedFileTempId, annotation)
                }
                onRemoveAnnotation={(annotationTempId) =>
                  removeAnnotation(expandedFileTempId, annotationTempId)
                }
              />
            );
          })()}
        </>
      )}
    </div>
  );
}
