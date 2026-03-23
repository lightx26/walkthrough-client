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
  author: PullRequestAuthor;
  head: PullRequestRef;
  base: PullRequestRef;
}

export interface PullRequestAuthor {
  id: number;
  login: string;
  avatarUrl: string;
}

export interface PullRequestRef {
  ref: string;
  sha: string;
  label: string;
}

export interface Commit {
  sha: string;
  message: string;
  date: string;
  htmlUrl: string;
  author: CommitAuthor;
}

export interface CommitAuthor {
  name: string;
  email: string;
  login: string | null;
  avatarUrl: string | null;
}

export interface FileChange {
  sha: string;
  filename: string;
  status:
    | "added"
    | "removed"
    | "modified"
    | "renamed"
    | "copied"
    | "changed"
    | "unchanged";
  additions: number;
  deletions: number;
  changes: number;
  patch: string | null;
  previousFilename: string | null;
}
