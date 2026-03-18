"use client";

import { useState } from "react";
import Link from "next/link";
import { useRepositories } from "@/hooks/use-github";
import { useDebounce } from "@/hooks/use-debounce";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import type { Repository } from "@/types/github";

function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (isNaN(date.getTime())) return "";
  const diff = Date.now() - date.getTime();
  const days = Math.floor(diff / 86_400_000);
  if (days === 0) return "Updated today";
  if (days === 1) return "Updated yesterday";
  if (days < 30) return `Updated ${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `Updated ${months} month${months > 1 ? "s" : ""} ago`;
  const years = Math.floor(months / 12);
  return `Updated ${years} year${years > 1 ? "s" : ""} ago`;
}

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
  return <span className={`size-2.5 rounded-full ${dot}`} />;
}

function RepositoryCard({ repo }: { repo: Repository }) {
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
                <svg className="size-3.5" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.75.75 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.818 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25z" />
                </svg>
                {repo.stargazersCount.toLocaleString()}
              </span>
            )}
            {repo.forksCount > 0 && (
              <span className="flex items-center gap-1">
                <svg className="size-3.5" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M5 3.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm0 2.122a2.25 2.25 0 10-1.5 0v.878A2.25 2.25 0 005.75 8.5h1.5v2.128a2.251 2.251 0 101.5 0V8.5h1.5a2.25 2.25 0 002.25-2.25v-.878a2.25 2.25 0 10-1.5 0v.878a.75.75 0 01-.75.75h-4.5A.75.75 0 015 6.25v-.878zm3.75 7.378a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm3-8.75a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
                </svg>
                {repo.forksCount.toLocaleString()}
              </span>
            )}
            {repo.openIssuesCount > 0 && (
              <span>{repo.openIssuesCount} issue{repo.openIssuesCount !== 1 ? "s" : ""}</span>
            )}
            <span>{formatRelativeDate(repo.updatedAt)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

function RepositoryListSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-lg border bg-card p-4">
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-52" />
            <Skeleton className="h-4 w-12 rounded-full" />
          </div>
          <Skeleton className="mt-2 h-3.5 w-full max-w-md" />
          <div className="mt-2.5 flex gap-3">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-3 w-10" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function RepositoryList() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 400);

  // Reset to page 1 when search changes
  const effectivePage = debouncedSearch !== searchInput ? 1 : page;

  const { data: repos, isLoading, isError, error, isFetching } = useRepositories(
    effectivePage,
    30,
    debouncedSearch
  );

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    if (page !== 1) setPage(1);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Repositories</h2>
      </div>

      <div className="relative max-w-sm">
        <svg
          className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          viewBox="0 0 16 16"
          fill="currentColor"
        >
          <path d="M10.68 11.74a6 6 0 01-7.922-8.982 6 6 0 018.982 7.922l3.04 3.04a.749.749 0 11-1.06 1.06l-3.04-3.04zm-5.44-9.56a4.5 4.5 0 100 9 4.5 4.5 0 000-9z" />
        </svg>
        <Input
          placeholder="Search repositories..."
          value={searchInput}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="pl-9"
        />
        {isFetching && searchInput && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2">
            <span className="size-3.5 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent inline-block" />
          </span>
        )}
      </div>

      {isLoading && <RepositoryListSkeleton />}

      {isError && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          Failed to load repositories: {(error as Error).message}
        </div>
      )}

      {!isLoading && repos && repos.length === 0 && (
        <div className="rounded-lg border bg-card p-10 text-center">
          <p className="text-sm text-muted-foreground">
            {debouncedSearch
              ? `No repositories found for "${debouncedSearch}".`
              : "No repositories found."}
          </p>
        </div>
      )}

      {repos && repos.length > 0 && (
        <div className="space-y-2">
          {repos.map((repo) => (
            <RepositoryCard key={repo.id} repo={repo} />
          ))}
        </div>
      )}

      {repos && repos.length > 0 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">Page {effectivePage}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => p + 1)}
            disabled={repos.length < 30}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
