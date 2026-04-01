import type { FileChange } from "./github";

// ── Enum ──

export enum WalkthroughStatus {
  DRAFT = "DRAFT",
  PUBLISHED = "PUBLISHED",
}

// ── Request types (sent to backend) ──

export interface CreateWalkthroughRequest {
  owner: string;
  repo: string;
  prNumber: number;
  title: string;
  description?: string;
  status: WalkthroughStatus;
  chapters: ChapterRequest[];
}

export interface UpdateWalkthroughRequest {
  title: string;
  description?: string;
  status: WalkthroughStatus;
  chapters: ChapterRequest[];
}

export interface ChapterRequest {
  title: string;
  description?: string;
  files: WalkthroughFileRequest[];
}

export interface WalkthroughFileRequest {
  filename: string;
  fileSha: string;
  fileStatus: string;
  annotations: AnnotationRequest[];
}

export interface AnnotationRequest {
  startLine: number;
  endLine: number;
  lineSide: "new" | "old";
  content: string;
}

// ── Response types (received from backend) ──

export interface Walkthrough {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  status: WalkthroughStatus;
  owner: string;
  repo: string;
  prNumber: number;
  chapters: Chapter[];
  createdAt: string;
  updatedAt: string;
}

export interface WalkthroughSummary {
  id: string;
  userId: string;
  title: string;
  status: WalkthroughStatus;
  chapterCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Chapter {
  id: string;
  title: string;
  description: string | null;
  sortOrder: number;
  files: WalkthroughFile[];
}

export interface WalkthroughFile {
  id: string;
  filename: string;
  fileSha: string;
  fileStatus: string;
  sortOrder: number;
  annotations: Annotation[];
}

export interface Annotation {
  id: string;
  startLine: number;
  endLine: number;
  lineSide: "new" | "old";
  content: string;
  sortOrder: number;
}

// ── Comment types ──

export interface WalkthroughComment {
  id: string;
  walkthroughId: string;
  userId: string;
  username: string;
  avatarUrl: string | null;
  content: string;
  syncStatus: "pending" | "synced" | "failed";
  createdAt: string;
  updatedAt: string;
}

export interface CreateCommentRequest {
  content: string;
}

// ── Builder-local types (client-side state) ──

export interface BuilderChapter {
  tempId: string;
  title: string;
  description: string;
  files: BuilderFile[];
}

export interface BuilderFile {
  tempId: string;
  fileChange: FileChange;
  annotations: BuilderAnnotation[];
}

export interface BuilderAnnotation {
  tempId: string;
  startLine: number;
  endLine: number;
  lineSide: "new" | "old";
  content: string;
}
