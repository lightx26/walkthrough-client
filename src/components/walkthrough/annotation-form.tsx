"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MessageSquarePlus, X } from "lucide-react";

interface AnnotationFormProps {
  startLine: number;
  endLine: number;
  lineSide: "new" | "old";
  onSave: (content: string) => void;
  onCancel: () => void;
  initialContent?: string;
}

export function AnnotationForm({
  startLine,
  endLine,
  lineSide,
  onSave,
  onCancel,
  initialContent = "",
}: AnnotationFormProps) {
  const [content, setContent] = useState(initialContent);

  const lineLabel =
    startLine === endLine
      ? `Line ${startLine}`
      : `Lines ${startLine}–${endLine}`;

  return (
    <tr>
      <td colSpan={3} className="p-0">
        <div className="border-y border-primary/30 bg-primary/5 px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
            <MessageSquarePlus className="size-3.5" />
            <span>
              Annotation on {lineLabel} ({lineSide} side)
            </span>
          </div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your annotation..."
            className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/50"
            rows={3}
            autoFocus
          />
          <div className="mt-2 flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => {
                if (content.trim()) onSave(content.trim());
              }}
              disabled={!content.trim()}
            >
              Save Annotation
            </Button>
            <Button variant="ghost" size="sm" onClick={onCancel}>
              <X className="mr-1 size-3" /> Cancel
            </Button>
          </div>
        </div>
      </td>
    </tr>
  );
}
