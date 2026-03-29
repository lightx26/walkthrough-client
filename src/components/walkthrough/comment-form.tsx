"use client";

import { useState } from "react";
import { useCreateComment } from "@/hooks/use-walkthrough";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/error";

interface CommentFormProps {
  walkthroughId: string;
}

export function CommentForm({ walkthroughId }: CommentFormProps) {
  const [content, setContent] = useState("");
  const createComment = useCreateComment(walkthroughId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    createComment.mutate(
      { content: content.trim() },
      {
        onSuccess: () => {
          setContent("");
          toast.success("Comment posted");
        },
        onError: (error) => {
          toast.error(getErrorMessage(error, "Failed to post comment"));
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Leave a comment on this walkthrough..."
        className="w-full rounded-lg border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
        rows={3}
      />
      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={!content.trim() || createComment.isPending}
        >
          {createComment.isPending ? "Posting..." : "Comment"}
        </Button>
      </div>
    </form>
  );
}
