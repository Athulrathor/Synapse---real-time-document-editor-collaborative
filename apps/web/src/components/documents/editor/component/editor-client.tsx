
"use client";

import { AlertCircle, Loader2, RefreshCw } from "lucide-react";

import { EditorWorkspace } from "@/components/documents/editor/component/editor-workspace";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDocument } from "@/hooks/use-document";

interface EditorClientProps {
  workspaceId: string;
  documentId: string;
}

export function EditorClient({ documentId }: EditorClientProps) {
  const {
    data: document,
    isPending,
    isError,
    error,
    refetch,
    isRefetching,
  } = useDocument(documentId);

  if (isPending) {
    return (
      <div
        className="flex min-h-0 flex-1 flex-col gap-4 p-4 sm:p-6"
        aria-label="Loading document"
        aria-busy="true"
      >
        <Skeleton className="h-9 w-2/5 max-w-64" />
        <Skeleton className="h-11 w-full" />
        <div className="flex min-h-0 flex-1 flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:p-6">
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="mt-4 h-4 w-full" />
          <Skeleton className="h-4 w-10/12" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md space-y-4">
          <Alert variant="destructive" className="rounded-lg">
            <AlertCircle className="size-4" />
            <AlertTitle>Unable to load this document</AlertTitle>
            <AlertDescription className="break-words">
              {error instanceof Error
                ? error.message
                : "Something went wrong. Please try again."}
            </AlertDescription>
          </Alert>

          <div className="flex justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isRefetching}
            >
              {isRefetching ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <RefreshCw className="mr-2 size-4" />
              )}
              {isRefetching ? "Retrying..." : "Try again"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!document) {
    return null;
  }

  return (
    <section className="flex min-h-0 w-full flex-1 flex-col">
      <EditorWorkspace
        key={documentId}
        documentId={documentId}
        title={document.title}
        content={document.content}
      />
    </section>
  );
}
