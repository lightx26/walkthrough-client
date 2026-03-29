"use client";

import {
  useWalkthroughComments,
  useDeleteComment,
} from "@/hooks/use-walkthrough";
import { useCurrentUser } from "@/hooks/use-auth";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Trash2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/error";

interface CommentListProps {
  walkthroughId: string;
}

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const seconds = Math.floor((now - then) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function CommentList({ walkthroughId }: CommentListProps) {
  const { data, isLoading } = useWalkthroughComments(walkthroughId);
  const deleteComment = useDeleteComment(walkthroughId);
  const currentUser = useCurrentUser();

  const comments = data?.data?.items ?? [];

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-16 w-full rounded-lg" />
      </div>
    );
  }

  if (comments.length === 0) {
    return (
      <p className="text-center text-sm text-muted-foreground">
        No comments yet. Be the first to comment!
      </p>
    );
  }

  const handleDelete = (commentId: string) => {
    deleteComment.mutate(commentId, {
      onSuccess: () => toast.success("Comment deleted"),
      onError: (error) =>
        toast.error(getErrorMessage(error, "Failed to delete comment")),
    });
  };

  return (
    <div className="space-y-3">
      {comments.map((comment) => (
        <div
          key={comment.id}
          className="flex gap-3 rounded-lg border px-4 py-3"
        >
          <Avatar size="sm">
            {comment.avatarUrl && <AvatarImage src={comment.avatarUrl} />}
            <AvatarFallback>
              {comment.username?.charAt(0).toUpperCase() ?? "?"}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">{comment.username}</span>
              <span className="text-xs text-muted-foreground">
                {timeAgo(comment.createdAt)}
              </span>
              {comment.syncStatus === "synced" && (
                <span className="text-xs text-green-600" title="Synced to GitHub">
                  synced
                </span>
              )}
              {comment.syncStatus === "failed" && (
                <span className="text-xs text-red-500" title="GitHub sync failed">
                  sync failed
                </span>
              )}
            </div>
            <p className="mt-1 whitespace-pre-wrap text-sm">
              {comment.content}
            </p>
          </div>

          {currentUser?.id === comment.userId && (
            <button
              onClick={() => handleDelete(comment.id)}
              disabled={deleteComment.isPending}
              className="shrink-0 self-start rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              title="Delete comment"
            >
              <Trash2 className="size-3.5" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
