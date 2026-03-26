"use client";

import type { Commit } from "@/types/github";
import { cn } from "@/lib/utils";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

interface CommitListProps {
  commits: Commit[];
  selectedSha: string | null;
  onSelectCommit: (sha: string) => void;
}

export function CommitList({
  commits,
  selectedSha,
  onSelectCommit,
}: CommitListProps) {
  return (
    <div className="space-y-1">
      {commits.map((commit) => {
        const firstLine = commit.message.split("\n")[0];
        const date = new Date(commit.date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });

        return (
          <button
            type="button"
            key={commit.sha}
            onClick={() => onSelectCommit(commit.sha)}
            className={cn(
              "flex w-full items-start gap-3 rounded-lg border p-3 text-left text-sm transition-colors hover:bg-muted/50",
              selectedSha === commit.sha && "border-primary bg-muted/50",
            )}
          >
            <Avatar size="sm" className="mt-0.5 shrink-0">
              {commit.author.avatarUrl && (
                <AvatarImage
                  src={commit.author.avatarUrl}
                  alt={commit.author.login ?? commit.author.name}
                />
              )}
              <AvatarFallback>
                {(commit.author.login ??
                  commit.author.name)?.[0]?.toUpperCase() ?? "?"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-xs">{firstLine}</p>
              <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                <span>{commit.author.login ?? commit.author.name}</span>
                <span>&middot;</span>
                <span>{date}</span>
                <span>&middot;</span>
                <span className="font-mono">{commit.sha.slice(0, 7)}</span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
