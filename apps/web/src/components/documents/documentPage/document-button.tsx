
"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FileText, LoaderCircle, Plus } from "lucide-react";

import { useCreateDocument } from "@/hooks/use-document";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface NewDocumentButtonProps {
  workspaceId: string;
}

export function NewDocumentButton({
  workspaceId,
}: NewDocumentButtonProps) {
  const router = useRouter();
  const inputId = useId();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");

  const createDocument = useCreateDocument(workspaceId);

  const normalizedTitle = title.trim();

  function handleOpenChange(nextOpen: boolean) {
    if (createDocument.isPending) return;

    setOpen(nextOpen);

    if (!nextOpen) {
      setTitle("");
      createDocument.reset();
    }
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!normalizedTitle || createDocument.isPending) return;

    try {
      const document = await createDocument.mutateAsync({
        title: normalizedTitle,
        content: undefined,
      });

      setTitle("");
      setOpen(false);

      router.push(
        `/workspaces/${workspaceId}/documents/${document.id}`,
      );
    } catch {
      // Keep the dialog open and display the mutation error.
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="w-full sm:w-auto">
          <Plus className="size-4" />
          New document
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleCreate} className="space-y-5">
          <DialogHeader>
            <div className="mb-1 flex size-10 items-center justify-center rounded-lg bg-primary/10">
              <FileText className="size-5 text-primary" />
            </div>

            <DialogTitle>Create a document</DialogTitle>

            <DialogDescription>
              Give your document a name. You can change it later.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor={inputId}>Document title</Label>

            <Input
              id={inputId}
              autoFocus
              autoComplete="off"
              placeholder="Untitled document"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={200}
              disabled={createDocument.isPending}
              required
            />

            <div className="flex justify-between gap-2">
              <p className="text-xs text-muted-foreground">
                Choose a clear, descriptive title.
              </p>

              <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                {title.length}/200
              </span>
            </div>
          </div>

          {createDocument.isError && (
            <div
              role="alert"
              className="rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-sm text-destructive"
            >
              {createDocument.error instanceof Error
                ? createDocument.error.message
                : "Unable to create document. Please try again."}
            </div>
          )}

          <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:gap-2">
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto"
              disabled={createDocument.isPending}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              className="w-full sm:w-auto"
              disabled={!normalizedTitle || createDocument.isPending}
            >
              {createDocument.isPending ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Plus className="size-4" />
              )}

              {createDocument.isPending ? "Creating..." : "Create document"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
