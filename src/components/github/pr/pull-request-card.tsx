import Link from "next/link";
import type { PullRequest } from "@/types/github";
import { Badge } from "@/components/ui/badge";
import { GithubUser } from "@/components/github/github-user";
import { GitBranchBox, MergeBranchesBox } from "@/components/github/git-branch";
import { ArrowBigLeftDash } from "lucide-react";

interface PullRequestCardProps {
  pr: PullRequest;
  owner: string;
  repo: string;
}

export const PullRequestCard = ({ pr, owner, repo }: PullRequestCardProps) => {
  const createdAt = new Date(pr.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const isMerged = !!pr.mergedAt;

  return (
    <Link
      href={`/repos/${owner}/${repo}/pulls/${pr.number}`}
      className="block rounded-lg border p-4 transition-colors hover:bg-muted/50"
    >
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
              <span className="text-sm font-semibold hover:underline">
                {pr.title}
              </span>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                #{pr.number} opened {createdAt} by{" "}
                <GithubUser
                  login={pr.author.login}
                  avatarUrl={pr.author.avatarUrl}
                />
              </p>
            </div>
            <Badge
              variant={
                isMerged
                  ? "default"
                  : pr.state === "open"
                    ? "outline"
                    : "secondary"
              }
              className="shrink-0"
            >
              {isMerged ? "Merged" : pr.state === "open" ? "Open" : "Closed"}
            </Badge>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <MergeBranchesBox
              headBranchName={pr.head.ref}
              baseBranchName={pr.base.ref}
            />
          </div>
        </div>
      </div>
    </Link>
  );
};
