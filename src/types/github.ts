export interface Repository {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  isPrivate: boolean;
  htmlUrl: string;
  language: string | null;
  stargazersCount: number;
  forksCount: number;
  openIssuesCount: number;
  updatedAt: string;
  owner: RepositoryOwner;
}

export interface RepositoryOwner {
  id: number;
  login: string;
  avatarUrl: string;
}

export interface PullRequest {
  id: number;
  number: number;
  title: string;
  state: "open" | "closed";
  body: string | null;
  htmlUrl: string;
  createdAt: string;
  updatedAt: string;
  mergedAt: string | null;
  changedFiles: number;
  additions: number;
  deletions: number;
  commits: number;
  user: PullRequestUser;
  head: PullRequestRef;
  base: PullRequestRef;
}

export interface PullRequestUser {
  id: number;
  login: string;
  name: string | null;
  avatarUrl: string;
}

export interface PullRequestRef {
  ref: string;
  sha: string;
  label: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}
