
"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  FileText,
  MoreHorizontal,
  Star,
  Trash2,
  FolderOpen,
  LoaderCircle,
} from "lucide-react";

import {
  useStarredDocuments,
  useStarDocument,
  useUnstarDocument,
  useDeleteDocument,
  useWorkspaceDocuments,
  useSearchDocuments,
} from "@/hooks/use-document";

import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

function DocumentsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <Card key={index} className="rounded-lg">
          <CardContent className="space-y-5 p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <Skeleton className="size-10 rounded-lg" />
              <div className="flex gap-2">
                <Skeleton className="size-8 rounded-md" />
                <Skeleton className="size-8 rounded-md" />
              </div>
            </div>

            <div className="space-y-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-3.5 w-1/2" />
            </div>

            <div className="border-t border-border pt-3">
              <Skeleton className="h-3.5 w-24" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

interface DocumentListingProps {
  workspaceId: string;
  search: string;
  status: string;
  sort: string;
}

function formatUpdatedDate(date: string | Date) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function DocumentListing({
  workspaceId,
  search,
  status,
  sort,
}: DocumentListingProps) {
  const router = useRouter();
  const pathname = usePathname();

  const isSearching = search.trim().length > 0;

  const [pageState, setPageState] = useState({ key: "", page: 1 });
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(
    null,
  );

  const pageKey = JSON.stringify([search, workspaceId]);
  const page = pageState.key === pageKey ? pageState.page : 1;
  const limit = 20;

  const workspaceQuery = useWorkspaceDocuments(workspaceId, page, limit);
  const pagination = workspaceQuery.data?.pagination;

  const searchQuery = useSearchDocuments(search);

  const { data: starredDocuments } = useStarredDocuments();

  const starDocument = useStarDocument();
  const unstarDocument = useUnstarDocument();
  const deleteDocument = useDeleteDocument();

  const isPending = isSearching
    ? searchQuery.isPending
    : workspaceQuery.isPending;

  const isError = isSearching
    ? searchQuery.isError
    : workspaceQuery.isError;

  const sourceDocuments = isSearching
    ? (searchQuery.data ?? []).filter(
        (document) => document.workspaceId === workspaceId,
      )
    : (workspaceQuery.data?.items ?? []);

  const filteredDocuments = sourceDocuments
    .filter((document) =>
      status === "ALL" ? true : document.status === status,
    )
    .sort((a, b) => {
      switch (sort) {
        case "UPDATED_ASC":
          return (
            new Date(a.updatedAt).getTime() -
            new Date(b.updatedAt).getTime()
          );

        case "TITLE_ASC":
          return a.title.localeCompare(b.title);

        case "TITLE_DESC":
          return b.title.localeCompare(a.title);

        case "UPDATED_DESC":
        default:
          return (
            new Date(b.updatedAt).getTime() -
            new Date(a.updatedAt).getTime()
          );
      }
    });

  const selectedDocument = sourceDocuments.find(
    (document) => document.id === selectedDocumentId,
  );

  function handleDeleteOpenChange(open: boolean) {
    if (deleteDocument.isPending) return;

    if (!open) {
      setSelectedDocumentId(null);
      deleteDocument.reset();
    }
  }

  function handleDelete() {
    if (!selectedDocumentId || deleteDocument.isPending) return;

    deleteDocument.mutate(selectedDocumentId, {
      onSuccess: () => {
        setSelectedDocumentId(null);
      },
    });
  }

  if (isPending) {
    return <DocumentsSkeleton />;
  }

  if (isError) {
    return (
      <Card className="rounded-lg">
        <CardContent className="flex flex-col items-center justify-center px-5 py-12 text-center">
          <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-destructive/10">
            <FileText className="size-5 text-destructive" />
          </div>

          <h3 className="text-sm font-semibold text-foreground">
            Unable to load documents
          </h3>

          <p className="mt-1 text-sm text-muted-foreground">
            Something went wrong while loading your documents.
          </p>

          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => {
              if (isSearching) {
                searchQuery.refetch();
              } else {
                workspaceQuery.refetch();
              }
            }}
          >
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (filteredDocuments.length === 0) {
    return (
      <Card className="rounded-lg border-dashed shadow-none">
        <CardContent className="flex flex-col items-center justify-center px-5 py-14 text-center">
          <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-muted">
            {isSearching ? (
              <FolderOpen className="size-6 text-muted-foreground" />
            ) : (
              <FileText className="size-6 text-muted-foreground" />
            )}
          </div>

          <h3 className="text-sm font-semibold text-foreground">
            {isSearching
              ? "No matching documents"
              : status !== "ALL"
                ? "No documents in this status"
                : "No documents yet"}
          </h3>

          <p className="mt-1 max-w-sm text-sm leading-5 text-muted-foreground">
            {isSearching
              ? "Try a different search term to find what you're looking for."
              : status !== "ALL"
                ? "There are currently no documents matching this status."
                : "Create your first document to start organizing your workspace."}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <section className="min-w-0 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {filteredDocuments.length}{" "}
            {filteredDocuments.length === 1 ? "document" : "documents"}
            {isSearching ? " found" : ""}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filteredDocuments.map((document) => {
            const isFavorite =
              starredDocuments?.some(
                (item) => item.document.id === document.id,
              ) ?? false;

            return (
              <Card
                key={document.id}
                className="group min-w-0 rounded-lg border-border bg-card shadow-none transition-colors hover:border-primary/30 hover:bg-muted/20"
              >
                <CardContent className="space-y-4 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-muted/60">
                      <FileText className="size-5 text-muted-foreground" />
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={
                          isFavorite
                            ? "Remove from favorites"
                            : "Add to favorites"
                        }
                        title={
                          isFavorite
                            ? "Remove from favorites"
                            : "Add to favorites"
                        }
                        disabled={
                          starDocument.isPending || unstarDocument.isPending
                        }
                        onClick={() => {
                          if (isFavorite) {
                            unstarDocument.mutate(document.id);
                          } else {
                            starDocument.mutate(document.id);
                          }
                        }}
                        className={
                          isFavorite
                            ? "text-amber-500 hover:text-amber-600"
                            : "text-muted-foreground"
                        }
                      >
                        <Star
                          className={`size-4 ${
                            isFavorite ? "fill-current" : ""
                          }`}
                        />
                      </Button>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`More options for ${document.title}`}
                          >
                            <MoreHorizontal className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                            onSelect={() => {
                              deleteDocument.reset();
                              setSelectedDocumentId(document.id);
                            }}
                          >
                            <Trash2 className="size-4" />
                            Move to Trash
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="block w-full min-w-0 text-left outline-none focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    onClick={() =>
                      router.push(`${pathname}/${document.id}`)
                    }
                  >
                    <h3 className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                      {document.title}
                    </h3>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Updated {formatUpdatedDate(document.updatedAt)}
                    </p>
                  </button>

                  <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                    <Badge
                      variant="secondary"
                      className="max-w-full truncate rounded-md px-2 py-0.5 text-[11px] font-medium"
                    >
                      {document.status}
                    </Badge>

                    <span className="text-xs text-muted-foreground">
                      Open document
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {!isSearching && pagination && pagination.totalPages > 1 && (
          <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Page{" "}
              <span className="font-medium text-foreground">
                {pagination.page}
              </span>{" "}
              of {pagination.totalPages}
              <span className="ml-1">
                ({pagination.total} documents)
              </span>
            </p>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() =>
                  setPageState({ key: pageKey, page: page - 1 })
                }
              >
                Previous
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= pagination.totalPages}
                onClick={() =>
                  setPageState({ key: pageKey, page: page + 1 })
                }
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </section>

      <AlertDialog
        open={!!selectedDocumentId}
        onOpenChange={handleDeleteOpenChange}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Move document to Trash?</AlertDialogTitle>

            <AlertDialogDescription>
              <span className="font-medium text-foreground">
                {selectedDocument?.title ?? "This document"}
              </span>{" "}
              will be moved to Trash. You may be able to restore it later.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {deleteDocument.isError && (
            <div
              role="alert"
              className="rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-sm text-destructive"
            >
              {deleteDocument.error instanceof Error
                ? deleteDocument.error.message
                : "Unable to move this document to Trash. Please try again."}
            </div>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteDocument.isPending}>
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              disabled={deleteDocument.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(event) => {
                event.preventDefault();
                handleDelete();
              }}
            >
              {deleteDocument.isPending && (
                <LoaderCircle className="size-4 animate-spin" />
              )}
              {deleteDocument.isPending ? "Moving..." : "Move to Trash"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
