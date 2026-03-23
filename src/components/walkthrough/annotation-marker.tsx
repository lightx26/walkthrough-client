"use client";

import type { BuilderAnnotation } from "@/types/walkthrough";
import { Button } from "@/components/ui/button";
import { MessageSquare, Trash2 } from "lucide-react";

interface AnnotationMarkerProps {
  annotation: BuilderAnnotation;
  onDelete: () => void;
}

export function AnnotationMarker({
  annotation,
  onDelete,
}: AnnotationMarkerProps) {
  return (
    <tr>
      <td colSpan={3} className="p-0">
        <div className="border-y border-primary/20 bg-primary/5 px-4 py-2">
          <div className="flex items-start gap-2">
            <MessageSquare className="mt-0.5 size-3.5 shrink-0 text-primary" />
            <div className="min-w-0 flex-1">
              <p className="text-xs whitespace-pre-wrap">{annotation.content}</p>
            </div>
            <Button
              variant="ghost"
              size="icon-xs"
              className="shrink-0"
              onClick={onDelete}
            >
              <Trash2 className="size-3 text-muted-foreground hover:text-destructive" />
            </Button>
          </div>
        </div>
      </td>
    </tr>
  );
}
