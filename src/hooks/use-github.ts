"use client";

import { useQuery } from "@tanstack/react-query";
import { githubService } from "@/services/github.service";

export function useRepositories(page = 1, perPage = 30, q = "") {
  return useQuery({
    queryKey: ["repositories", page, perPage, q],
    queryFn: () =>
      githubService.getRepositories(page, perPage, "updated", q || undefined),
  });
}

export function usePullRequests(
  owner: string,
  repo: string,
  state = "open",
  page = 1,
  perPage = 30,
) {
  return useQuery({
    queryKey: ["pullRequests", owner, repo, state, page, perPage],
    queryFn: () =>
      githubService.getPullRequests(owner, repo, state, page, perPage),
    enabled: !!owner && !!repo,
  });
}

export function usePullRequest(
  owner: string,
  repo: string,
  pullNumber: number,
) {
  return useQuery({
    queryKey: ["pullRequest", owner, repo, pullNumber],
    queryFn: () => githubService.getPullRequest(owner, repo, pullNumber),
    enabled: !!owner && !!repo && !!pullNumber,
  });
}

export function usePullRequestCommits(
  owner: string,
  repo: string,
  pullNumber: number,
) {
  return useQuery({
    queryKey: ["pullRequestCommits", owner, repo, pullNumber],
    queryFn: () => githubService.getPullRequestCommits(owner, repo, pullNumber),
    enabled: !!owner && !!repo && !!pullNumber,
  });
}

export function usePullRequestFiles(
  owner: string,
  repo: string,
  pullNumber: number,
) {
  return useQuery({
    queryKey: ["pullRequestFiles", owner, repo, pullNumber],
    queryFn: () => githubService.getPullRequestFiles(owner, repo, pullNumber),
    enabled: !!owner && !!repo && !!pullNumber,
  });
}

export function useCommitFiles(owner: string, repo: string, commitSha: string) {
  return useQuery({
    queryKey: ["commitFiles", owner, repo, commitSha],
    queryFn: () => githubService.getCommitFiles(owner, repo, commitSha),
    enabled: !!owner && !!repo && !!commitSha,
  });
}
