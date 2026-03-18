"use client";

import { useState } from "react";
import { usePullRequests } from "@/hooks/use-github";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { PullRequest } from "@/types/github";

function PullRequestCard({ pr }: { pr: PullRequest }) {
  const createdAt = new Date(pr.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const isMerged = !!pr.mergedAt;

  return (
    <div className="rounded-lg border p-4 transition-colors hover:bg-muted/50">
      <div className="flex items-start gap-3">
        <div
          className={`mt-1 size-4 shrink-0 rounded-full ${
            isMerged
              ? "bg-purple-500"
              : pr.state === "open"
                ? "bg-green-500"
                : "bg-red-500"
          }`}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <a
                href={pr.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold hover:underline"
              >
                {pr.title}
              </a>
              <p className="mt-0.5 text-xs text-muted-foreground">
                #{pr.number} opened {createdAt} by {pr.user.login}
              </p>
            </div>
            <Badge
              variant={isMerged ? "default" : pr.state === "open" ? "outline" : "secondary"}
              className="shrink-0"
            >
              {isMerged ? "Merged" : pr.state === "open" ? "Open" : "Closed"}
            </Badge>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span>{pr.commits} commit{pr.commits !== 1 ? "s" : ""}</span>
            <span>{pr.changedFiles} file{pr.changedFiles !== 1 ? "s" : ""} changed</span>
            <span className="text-green-600">+{pr.additions}</span>
            <span className="text-red-600">-{pr.deletions}</span>
            <span>
              {pr.head.ref} &larr; {pr.base.ref}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function PullRequestListSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="rounded-lg border p-4">
          <div className="flex items-start gap-3">
            <Skeleton className="mt-1 size-4 rounded-full" />
            <div className="flex-1">
              <Skeleton className="h-5 w-72" />
              <Skeleton className="mt-1 h-3 w-48" />
              <div className="mt-2 flex gap-3">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

interface PullRequestListProps {
  owner: string;
  repo: string;
}

export function PullRequestList({ owner, repo }: PullRequestListProps) {
  const [state, setState] = useState<"open" | "closed" | "all">("open");
  const [page, setPage] = useState(1);
  const { data: prs, isLoading, isError, error } = usePullRequests(owner, repo, state, page);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        {(["open", "closed", "all"] as const).map((s) => (
          <Button
            key={s}
            variant={state === s ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setState(s);
              setPage(1);
            }}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </Button>
        ))}
      </div>

      {isLoading && <PullRequestListSkeleton />}

      {isError && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          Failed to load pull requests: {(error as Error).message}
        </div>
      )}

      {prs && prs.length === 0 && (
        <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
          No {state === "all" ? "" : state} pull requests found.
        </div>
      )}

      {prs && prs.length > 0 && (
        <div className="space-y-2">
          {prs.map((pr) => (
            <PullRequestCard key={pr.id} pr={pr} />
          ))}
        </div>
      )}

      {prs && prs.length > 0 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">Page {page}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => p + 1)}
            disabled={prs.length < 30}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
