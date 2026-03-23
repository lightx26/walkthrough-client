"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Save, Eye, Pencil, Send } from "lucide-react";

interface WalkthroughToolbarProps {
  title: string;
  description: string;
  onTitleChange: (title: string) => void;
  onDescriptionChange: (description: string) => void;
  onSaveDraft: () => void;
  onPublish: () => void;
  isSaving: boolean;
  isPreview: boolean;
  onTogglePreview: () => void;
}

export function WalkthroughToolbar({
  title,
  description,
  onTitleChange,
  onDescriptionChange,
  onSaveDraft,
  onPublish,
  isSaving,
  isPreview,
  onTogglePreview,
}: WalkthroughToolbarProps) {
  return (
    <div className="space-y-3 rounded-lg border bg-card p-4">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <Input
            placeholder="Walkthrough title"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            className="text-lg font-semibold"
          />
          <Input
            placeholder="Brief description (optional)"
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
          />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button variant="outline" size="sm" onClick={onTogglePreview}>
            {isPreview ? (
              <>
                <Pencil className="mr-1 size-3.5" /> Edit
              </>
            ) : (
              <>
                <Eye className="mr-1 size-3.5" /> Preview
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onSaveDraft}
            disabled={isSaving || !title.trim()}
          >
            <Save className="mr-1 size-3.5" /> Save Draft
          </Button>
          <Button
            size="sm"
            onClick={onPublish}
            disabled={isSaving || !title.trim()}
          >
            <Send className="mr-1 size-3.5" /> Publish
          </Button>
        </div>
      </div>
    </div>
  );
}
