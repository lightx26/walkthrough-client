"use client";

import { useState } from "react";
import { useRepositories } from "@/hooks/use-github";
import { useDebounce } from "@/hooks/use-debounce";
import { getErrorMessage } from "@/lib/error";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RepositoryCard } from "./repository-card";
import { RepositoryListSkeleton } from "./repository-list-skeleton";

export const RepositoryList = () => {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 400);

  // Reset to page 1 when search changes
  const effectivePage = debouncedSearch !== searchInput ? 1 : page;

  const perPage = 20; // Number of repositories to fetch per page

  const { data, isLoading, isError, error, isFetching } = useRepositories(
    effectivePage,
    perPage,
    debouncedSearch,
  );

  const repos = data?.data.items;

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
          Failed to load repositories: {getErrorMessage(error)}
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
          <span className="text-sm text-muted-foreground">
            Page {effectivePage}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => p + 1)}
            disabled={repos.length < perPage}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};
