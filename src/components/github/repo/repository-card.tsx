import type { Repository } from "@/types/github";
import { formatRelativeDate } from "@/utils/date-diff";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import Link from "next/link";

function LanguageDot({ language }: { language: string }) {
  // A small set of common language colors
  const colors: Record<string, string> = {
    TypeScript: "bg-blue-500",
    JavaScript: "bg-yellow-400",
    Python: "bg-blue-400",
    Java: "bg-orange-500",
    Go: "bg-cyan-500",
    Rust: "bg-orange-700",
    "C++": "bg-pink-600",
    C: "bg-gray-600",
    Ruby: "bg-red-600",
    PHP: "bg-indigo-400",
    Swift: "bg-orange-400",
    Kotlin: "bg-purple-500",
  };
  const dot = colors[language] ?? "bg-primary";
  return <span className={cn("size-2.5 rounded-full", dot)} />;
}

interface RepositoryCardProps {
  repo: Repository;
}

export function RepositoryCard({ repo }: RepositoryCardProps) {
  return (
    <Link
      href={`/repos/${repo.owner.login}/${repo.name}/pulls`}
      className="group block rounded-lg border bg-card p-4 transition-all hover:border-primary/40 hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-semibold group-hover:text-primary">
              {repo.fullName ?? `${repo.owner?.login}/${repo.name}`}
            </h3>
            <Badge
              variant={repo.isPrivate ? "secondary" : "outline"}
              className="shrink-0 text-[10px]"
            >
              {repo.isPrivate ? "Private" : "Public"}
            </Badge>
          </div>

          {repo.description && (
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
              {repo.description}
            </p>
          )}

          <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            {repo.language && (
              <span className="flex items-center gap-1.5">
                <LanguageDot language={repo.language} />
                {repo.language}
              </span>
            )}
            {repo.stargazersCount > 0 && (
              <span className="flex items-center gap-1">
                <svg
                  className="size-3.5"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                >
                  <path d="M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.75.75 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.818 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25z" />
                </svg>
                {repo.stargazersCount.toLocaleString()}
              </span>
            )}
            {repo.forksCount > 0 && (
              <span className="flex items-center gap-1">
                <svg
                  className="size-3.5"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                >
                  <path d="M5 3.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm0 2.122a2.25 2.25 0 10-1.5 0v.878A2.25 2.25 0 005.75 8.5h1.5v2.128a2.251 2.251 0 101.5 0V8.5h1.5a2.25 2.25 0 002.25-2.25v-.878a2.25 2.25 0 10-1.5 0v.878a.75.75 0 01-.75.75h-4.5A.75.75 0 015 6.25v-.878zm3.75 7.378a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm3-8.75a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
                </svg>
                {repo.forksCount.toLocaleString()}
              </span>
            )}
            {repo.openIssuesCount > 0 && (
              <span>
                {repo.openIssuesCount} issue
                {repo.openIssuesCount !== 1 ? "s" : ""}
              </span>
            )}
            <span>{formatRelativeDate(repo.updatedAt)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
