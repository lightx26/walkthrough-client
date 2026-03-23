"use client";

import { useState, useCallback } from "react";
import {
  usePullRequest,
  usePullRequestCommits,
  usePullRequestFiles,
  useCommitFiles,
} from "@/hooks/use-github";
import { getErrorMessage } from "@/lib/error";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { GithubUser } from "@/components/github/github-user";
import { FileDiff } from "../diff/file-diff";
import { CommitList } from "./commit-list";
import { FileExplorerSidebar } from "./file-explorer-sidebar";
import { MergeBranchesBox } from "@/components/github/git-branch";

interface PullRequestDetailProps {
  owner: string;
  repo: string;
  pullNumber: number;
}

type ViewMode = "overall" | "commits";

export function PullRequestDetail({
  owner,
  repo,
  pullNumber,
}: PullRequestDetailProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("overall");
  const [selectedCommitSha, setSelectedCommitSha] = useState<string | null>(
    null,
  );
  const [activeFile, setActiveFile] = useState<string | null>(null);

  const {
    data: prData,
    isLoading: prLoading,
    isError: prError,
    error: prErr,
  } = usePullRequest(owner, repo, pullNumber);
  const { data: commitsData, isLoading: commitsLoading } =
    usePullRequestCommits(owner, repo, pullNumber);
  const { data: filesData, isLoading: filesLoading } = usePullRequestFiles(
    owner,
    repo,
    pullNumber,
  );
  const { data: commitFilesData, isLoading: commitFilesLoading } =
    useCommitFiles(owner, repo, selectedCommitSha ?? "");

  const pr = prData?.data;
  const commits = commitsData?.data.items;
  const overallFiles = filesData?.data.items;
  const commitFiles = commitFilesData?.data.items;

  const handleFileClick = useCallback((filename: string) => {
    setActiveFile(filename);
    const el = document.getElementById(`diff-${encodeURIComponent(filename)}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  if (prLoading) return <PullRequestDetailSkeleton />;

  if (prError) {
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
        Failed to load pull request: {getErrorMessage(prErr)}
      </div>
    );
  }

  if (!pr) return null;

  const isMerged = !!pr.mergedAt;
  const createdAt = new Date(pr.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const activeFiles = viewMode === "overall" ? overallFiles : commitFiles;
  const activeFilesLoading =
    viewMode === "overall" ? filesLoading : commitFilesLoading;

  return (
    <div className="space-y-6">
      {/* PR Header */}
      <div className="mx-auto max-w-5xl space-y-3">
        <div className="flex items-start gap-3">
          <div
            className={`mt-1.5 size-4 shrink-0 rounded-full ${
              isMerged
                ? "bg-purple-500"
                : pr.state === "open"
                  ? "bg-green-500"
                  : "bg-red-500"
            }`}
          />
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold leading-tight">
              {pr.title}{" "}
              <span className="font-normal text-muted-foreground">
                #{pr.number}
              </span>
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <Badge
                variant={
                  isMerged
                    ? "default"
                    : pr.state === "open"
                      ? "outline"
                      : "secondary"
                }
              >
                {isMerged ? "Merged" : pr.state === "open" ? "Open" : "Closed"}
              </Badge>
              <GithubUser
                login={pr.author.login}
                avatarUrl={pr.author.avatarUrl}
              />
              <span>opened {createdAt}</span>
              {/*<span className="font-mono text-xs">*/}
              {/*  {pr.base.ref} &larr; {pr.head.ref}*/}
              {/*</span>*/}
              <MergeBranchesBox
                baseBranchName={pr.base.ref}
                headBranchName={pr.head.ref}
              />
            </div>
          </div>
          <a
            href={pr.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0"
          >
            <Button variant="outline" size="sm">
              View on GitHub
            </Button>
          </a>
        </div>

        {pr.body && (
          <div className="rounded-lg border bg-muted/30 p-4 text-sm whitespace-pre-wrap">
            {pr.body}
          </div>
        )}

        {/* Stats */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span>
            {pr.commits} commit{pr.commits !== 1 ? "s" : ""}
          </span>
          <span>
            {pr.changedFiles} file{pr.changedFiles !== 1 ? "s" : ""} changed
          </span>
          <span className="text-green-600 font-medium">+{pr.additions}</span>
          <span className="text-red-600 font-medium">-{pr.deletions}</span>
        </div>
      </div>

      {/* View Mode Toggle */}
      <div className="mx-auto max-w-5xl flex items-center gap-2 border-b pb-3">
        <Button
          variant={viewMode === "overall" ? "default" : "outline"}
          size="sm"
          onClick={() => {
            setViewMode("overall");
            setSelectedCommitSha(null);
            setActiveFile(null);
          }}
        >
          Overall Changes
        </Button>
        <Button
          variant={viewMode === "commits" ? "default" : "outline"}
          size="sm"
          onClick={() => {
            setViewMode("commits");
            setActiveFile(null);
          }}
        >
          By Commit ({pr.commits})
        </Button>
      </div>

      {/* Commit View: Commit Picker */}
      {viewMode === "commits" && (
        <div className="mx-auto max-w-5xl space-y-3">
          <h3 className="text-sm font-medium">Select a commit</h3>
          {commitsLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full rounded-lg" />
              ))}
            </div>
          ) : commits ? (
            <CommitList
              commits={commits}
              selectedSha={selectedCommitSha}
              onSelectCommit={(sha) => {
                setSelectedCommitSha(sha);
                setActiveFile(null);
              }}
            />
          ) : null}
        </div>
      )}

      {/* File Changes — Sidebar + Diff Layout */}
      {(viewMode === "overall" || selectedCommitSha) && (
        <div>
          {activeFilesLoading ? (
            <div className="mx-auto max-w-5xl space-y-3">
              <Skeleton className="h-24 w-full rounded-lg" />
              <Skeleton className="h-48 w-full rounded-lg" />
              <Skeleton className="h-48 w-full rounded-lg" />
            </div>
          ) : activeFiles && activeFiles.length > 0 ? (
            <div className="flex gap-6">
              <FileExplorerSidebar
                files={activeFiles}
                activeFile={activeFile}
                onFileClick={handleFileClick}
              />
              <div className="min-w-0 flex-1 space-y-4">
                {activeFiles.map((file) => (
                  <FileDiff key={file.filename} file={file} />
                ))}
              </div>
            </div>
          ) : activeFiles && activeFiles.length === 0 ? (
            <div className="mx-auto max-w-5xl rounded-lg border p-8 text-center text-sm text-muted-foreground">
              No file changes found.
            </div>
          ) : null}
        </div>
      )}

      {viewMode === "commits" && !selectedCommitSha && !commitsLoading && (
        <div className="mx-auto max-w-5xl rounded-lg border p-8 text-center text-sm text-muted-foreground">
          Select a commit above to see its changes.
        </div>
      )}
    </div>
  );
}

function PullRequestDetailSkeleton() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-3">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-5 w-1/3" />
      </div>
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-24 w-full rounded-lg" />
      <Skeleton className="h-48 w-full rounded-lg" />
      <Skeleton className="h-48 w-full rounded-lg" />
    </div>
  );
}
