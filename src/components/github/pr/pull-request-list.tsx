"use client";

import { useState } from "react";
import { usePullRequests } from "@/hooks/use-github";
import { getErrorMessage } from "@/lib/error";
import { Button } from "@/components/ui/button";
import { PullRequestListSkeleton } from "./pull-request-list-skeleton";
import { PullRequestCard } from "./pull-request-card";

interface PullRequestListProps {
  owner: string;
  repo: string;
}

export const PullRequestList = ({ owner, repo }: PullRequestListProps) => {
  const [state, setState] = useState<"open" | "closed" | "all">("open");
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error } = usePullRequests(
    owner,
    repo,
    state,
    page,
  );

  const prs = data?.data.items;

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
          Failed to load pull requests: {getErrorMessage(error)}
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
            <PullRequestCard key={pr.id} pr={pr} owner={owner} repo={repo} />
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
};
