"use client";

import { useState, useMemo, useCallback, Fragment } from "react";
import type { FileChange } from "@/types/github";
import type { BuilderAnnotation } from "@/types/walkthrough";
import type { ThemedToken } from "shiki";
import type { ParsedLine } from "@/utils/diff-types";
import {
  useSyntaxHighlight,
  getLanguageFromFilename,
} from "@/hooks/use-syntax-highlight";
import { parsePatch } from "@/utils/diff-types";
import { DiffCodeRow } from "@/components/github/diff/diff-code-row";
import { DiffHeaderRow } from "@/components/github/diff/diff-header-row";
import { DiffFileHeader } from "@/components/github/diff/diff-file-header";
import { AnnotationForm } from "./annotation-form";
import { AnnotationMarker } from "./annotation-marker";
import { MessageSquarePlus } from "lucide-react";

interface AnnotatableDiffProps {
  file: FileChange;
  annotations: BuilderAnnotation[];
  onAddAnnotation: (annotation: Omit<BuilderAnnotation, "tempId">) => void;
  onRemoveAnnotation: (annotationTempId: string) => void;
}

function buildHighlightMap(
  lines: ParsedLine[],
  lang: string,
  highlightCode: (
    code: string,
    lang: string,
  ) => { lines: ThemedToken[][] } | null,
): Map<number, ThemedToken[]> | null {
  const newSideLines: { index: number; content: string }[] = [];
  const oldSideLines: { index: number; content: string }[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.type === "context" || line.type === "add") {
      newSideLines.push({ index: i, content: line.content });
    }
    if (line.type === "context" || line.type === "delete") {
      oldSideLines.push({ index: i, content: line.content });
    }
  }

  const newResult = highlightCode(
    newSideLines.map((l) => l.content).join("\n"),
    lang,
  );
  const oldResult = highlightCode(
    oldSideLines.map((l) => l.content).join("\n"),
    lang,
  );

  if (!newResult && !oldResult) return null;

  const tokenMap = new Map<number, ThemedToken[]>();
  if (newResult) {
    newSideLines.forEach((sl, idx) => {
      if (idx < newResult.lines.length) {
        tokenMap.set(sl.index, newResult.lines[idx]);
      }
    });
  }
  if (oldResult) {
    oldSideLines.forEach((sl, idx) => {
      if (idx < oldResult.lines.length && !tokenMap.has(sl.index)) {
        tokenMap.set(sl.index, oldResult.lines[idx]);
      }
    });
  }
  return tokenMap;
}

export function AnnotatableDiff({
  file,
  annotations,
  onAddAnnotation,
  onRemoveAnnotation,
}: AnnotatableDiffProps) {
  const [expanded, setExpanded] = useState(true);
  const [annotatingLine, setAnnotatingLine] = useState<{
    startLine: number;
    endLine: number;
    lineSide: "new" | "old";
    afterIndex: number;
  } | null>(null);

  const lines = useMemo(
    () => (file.patch ? parsePatch(file.patch) : null),
    [file.patch],
  );

  const { highlightCode } = useSyntaxHighlight();
  const lang = getLanguageFromFilename(file.filename);

  const highlighted = useMemo(() => {
    if (!lines || !lang) return null;
    return buildHighlightMap(lines, lang, highlightCode);
  }, [lines, lang, highlightCode]);

  // Build a map: "lineNumber:side" -> annotations on that line+side
  const annotationsByLine = useMemo(() => {
    const map = new Map<string, BuilderAnnotation[]>();
    for (const a of annotations) {
      const key = `${a.startLine}:${a.lineSide}`;
      const existing = map.get(key) ?? [];
      existing.push(a);
      map.set(key, existing);
    }
    return map;
  }, [annotations]);

  const handleLineClick = useCallback(
    (line: ParsedLine, lineIndex: number) => {
      if (line.type === "header") return;

      const lineNum =
        line.type === "delete" ? line.oldLine : line.newLine;
      const side: "new" | "old" =
        line.type === "delete" ? "old" : "new";

      if (lineNum == null) return;

      setAnnotatingLine({
        startLine: lineNum,
        endLine: lineNum,
        lineSide: side,
        afterIndex: lineIndex,
      });
    },
    [],
  );

  const handleLineNumberClick = useCallback(
    (line: ParsedLine, lineIndex: number, side: "old" | "new") => {
      if (line.type === "header") return;

      const lineNum = side === "old" ? line.oldLine : line.newLine;
      if (lineNum == null) return;

      setAnnotatingLine({
        startLine: lineNum,
        endLine: lineNum,
        lineSide: side,
        afterIndex: lineIndex,
      });
    },
    [],
  );

  const handleSaveAnnotation = useCallback(
    (content: string) => {
      if (!annotatingLine) return;
      onAddAnnotation({
        startLine: annotatingLine.startLine,
        endLine: annotatingLine.endLine,
        lineSide: annotatingLine.lineSide,
        content,
      });
      setAnnotatingLine(null);
    },
    [annotatingLine, onAddAnnotation],
  );

  return (
    <div className="rounded-lg border overflow-hidden">
      <DiffFileHeader
        file={file}
        expanded={expanded}
        onToggle={() => setExpanded((prev) => !prev)}
      />

      {expanded && (
        <>
          {lines ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono border-collapse">
                <tbody>
                  {lines.map((line, i) => {
                    if (line.type === "header") {
                      return <DiffHeaderRow key={i} content={line.content} />;
                    }

                    const tokens = highlighted?.get(i) ?? null;

                    // Collect annotations from both sides
                    const oldAnnotations = line.oldLine
                      ? (annotationsByLine.get(`${line.oldLine}:old`) ?? [])
                      : [];
                    const newAnnotations = line.newLine
                      ? (annotationsByLine.get(`${line.newLine}:new`) ?? [])
                      : [];
                    const lineAnnotations = [
                      ...oldAnnotations,
                      ...newAnnotations,
                    ];

                    return (
                      <Fragment key={i}>
                        {/* Existing annotations for this line — rendered above the code row */}
                        {lineAnnotations.length > 0 && lineAnnotations.map((annotation) => (
                          <AnnotationMarker
                            key={annotation.tempId}
                            annotation={annotation}
                            onDelete={() =>
                              onRemoveAnnotation(annotation.tempId)
                            }
                          />
                        ))}

                        {/* Inline annotation form — rendered above the code row */}
                        {annotatingLine?.afterIndex === i && (
                          <AnnotationForm
                            startLine={annotatingLine.startLine}
                            endLine={annotatingLine.endLine}
                            lineSide={annotatingLine.lineSide}
                            onSave={handleSaveAnnotation}
                            onCancel={() => setAnnotatingLine(null)}
                          />
                        )}

                        {/* Annotatable code row with gutter button */}
                        <tr
                          className={`group relative ${
                            line.type === "add"
                              ? "bg-green-50 dark:bg-green-950/20"
                              : line.type === "delete"
                                ? "bg-red-50 dark:bg-red-950/20"
                                : ""
                          }`}
                        >
                          {/* Annotation gutter button */}
                          <td className="w-8 px-1 py-0.5 text-center select-none border-r border-border/50">
                            <button
                              className="invisible size-4 rounded hover:bg-primary/20 group-hover:visible"
                              onClick={() => handleLineClick(line, i)}
                              title="Add annotation"
                            >
                              <MessageSquarePlus className="size-3 text-primary mx-auto" />
                            </button>
                          </td>

                          {/* Old-side line number */}
                          <td
                            className={`w-12 px-2 py-0.5 text-right text-muted-foreground/60 select-none border-r border-border/50 ${
                              line.oldLine != null
                                ? "cursor-pointer hover:text-primary hover:bg-primary/10"
                                : ""
                            }`}
                            onClick={
                              line.oldLine != null
                                ? (e) => {
                                    e.stopPropagation();
                                    handleLineNumberClick(line, i, "old");
                                  }
                                : undefined
                            }
                          >
                            {line.oldLine ?? ""}
                          </td>

                          {/* New-side line number */}
                          <td
                            className={`w-12 px-2 py-0.5 text-right text-muted-foreground/60 select-none border-r border-border/50 ${
                              line.newLine != null
                                ? "cursor-pointer hover:text-primary hover:bg-primary/10"
                                : ""
                            }`}
                            onClick={
                              line.newLine != null
                                ? (e) => {
                                    e.stopPropagation();
                                    handleLineNumberClick(line, i, "new");
                                  }
                                : undefined
                            }
                          >
                            {line.newLine ?? ""}
                          </td>

                          {/* Code content — reuse HighlightedLine logic */}
                          <td className="px-3 py-0.5 whitespace-pre">
                            {tokens ? (
                              <span>
                                <span className="opacity-50">
                                  {line.type === "add"
                                    ? "+ "
                                    : line.type === "delete"
                                      ? "- "
                                      : "  "}
                                </span>
                                {tokens.map((token, ti) => (
                                  <span
                                    key={ti}
                                    style={{ color: token.color }}
                                  >
                                    {token.content}
                                  </span>
                                ))}
                              </span>
                            ) : (
                              <span
                                className={
                                  line.type === "add"
                                    ? "text-green-700 dark:text-green-400"
                                    : line.type === "delete"
                                      ? "text-red-700 dark:text-red-400"
                                      : ""
                                }
                              >
                                {line.type === "add"
                                  ? "+ "
                                  : line.type === "delete"
                                    ? "- "
                                    : "  "}
                                {line.content}
                              </span>
                            )}
                          </td>
                        </tr>

                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-4 py-6 text-center text-xs text-muted-foreground">
              Binary file or no diff available
            </div>
          )}
        </>
      )}
    </div>
  );
}
