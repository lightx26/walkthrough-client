"use client";

import { useState } from "react";
import type { FileChange } from "@/types/github";
import { buildFileTree, type FileTreeNode } from "@/utils/file-tree";
import { statusDotColors } from "@/constants/constants";
import { ChevronRight, ChevronDown, Folder, FolderOpen } from "lucide-react";
import { FileSummary } from "./file-summary";

interface FileExplorerSidebarProps {
  files: FileChange[];
  activeFile: string | null;
  onFileClick: (filename: string) => void;
}

export function FileExplorerSidebar({
  files,
  activeFile,
  onFileClick,
}: FileExplorerSidebarProps) {
  const tree = buildFileTree(files);

  return (
    <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-70 shrink-0 overflow-y-auto border-r bg-card p-3 lg:block">
      {/* Summary bar: total files changed + additions/deletions count */}
      <FileSummary files={files} />

      <div className="mt-3 space-y-0.5">
        {tree.map((node) => (
          <TreeNodeView
            key={node.path}
            node={node}
            depth={0}
            activeFile={activeFile}
            onFileClick={onFileClick}
          />
        ))}
      </div>
    </aside>
  );
}

function TreeNodeView({
  node,
  depth,
  activeFile,
  onFileClick,
}: {
  node: FileTreeNode;
  depth: number;
  activeFile: string | null;
  onFileClick: (filename: string) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const isDirectory = !node.file;

  if (isDirectory) {
    return (
      <div>
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="flex w-full items-center gap-1.5 rounded px-1.5 py-1 text-left text-xs hover:bg-muted/60"
          style={{ paddingLeft: `${depth * 12 + 6}px` }}
        >
          {expanded ? (
            <ChevronDown size={12} className="shrink-0 text-muted-foreground" />
          ) : (
            <ChevronRight
              size={12}
              className="shrink-0 text-muted-foreground"
            />
          )}
          {expanded ? (
            <FolderOpen size={14} className="shrink-0 text-muted-foreground" />
          ) : (
            <Folder size={14} className="shrink-0 text-muted-foreground" />
          )}
          <span className="truncate font-mono">{node.name}</span>
        </button>
        {expanded && (
          <div>
            {node.children.map((child) => (
              <TreeNodeView
                key={child.path}
                node={child}
                depth={depth + 1}
                activeFile={activeFile}
                onFileClick={onFileClick}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  const file = node.file!;
  const isActive = activeFile === file.filename;

  return (
    <button
      type="button"
      onClick={() => onFileClick(file.filename)}
      className={`flex w-full items-center gap-1.5 rounded px-1.5 py-1 text-left text-xs hover:bg-muted/60 ${
        isActive ? "bg-accent text-accent-foreground" : ""
      }`}
      style={{ paddingLeft: `${depth * 12 + 6}px` }}
    >
      <span
        className={`size-2 shrink-0 rounded-full ${statusDotColors[file.status] ?? "bg-muted-foreground"}`}
      />
      <span className="truncate font-mono">{node.name}</span>
      <span className="ml-auto flex shrink-0 gap-1 text-[10px]">
        {file.additions > 0 && (
          <span className="text-green-600">+{file.additions}</span>
        )}
        {file.deletions > 0 && (
          <span className="text-red-600">-{file.deletions}</span>
        )}
      </span>
    </button>
  );
}
