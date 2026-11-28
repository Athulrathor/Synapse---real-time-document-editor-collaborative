
"use client";

import { LoaderCircle, Save, X } from "lucide-react";

import { Button } from "@/components/ui/button";

interface SettingSaveBarProps {
  isDirty: boolean;
  isSaving?: boolean;
  onSave: () => void | Promise<void>;
  onCancel: () => void;
}

export function SettingSaveBar({
  isDirty,
  isSaving = false,
  onSave,
  onCancel,
}: SettingSaveBarProps) {
  if (!isDirty) return null;

  return (
    <div className="sticky bottom-0 z-20 border-t border-border bg-background/95 px-4 py-3 backdrop-blur-sm sm:px-6">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground">
            Unsaved changes
          </p>
          <p className="text-xs text-muted-foreground">
            You have changes that haven&apos;t been saved yet.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCancel}
            disabled={isSaving}
          >
            <X className="size-4" />
            Cancel
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={onSave}
            disabled={isSaving}
          >
            {isSaving ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            {isSaving ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </div>
    </div>
  );
}
