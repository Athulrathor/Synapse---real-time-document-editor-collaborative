
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  ArrowUpDown,
  FileText,
  RotateCcw,
  Trash2,
  Clock3,
  AlertCircle,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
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

import {
  useTrashDocuments,
  useRestoreFromTrash,
  usePermanentlyDeleteDocument,
} from "@/hooks/use-document";

type SortOption = "DELETED_DESC" | "DELETED_ASC" | "TITLE_ASC";

interface PendingDelete {
  id: string;
  title: string;
}

function TrashSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <Card key={index}>
          <CardContent className="space-y-5 p-5">
            <div className="flex items-center justify-between">
              <Skeleton className="size-10 rounded-lg" />
              <Skeleton className="h-4 w-16" />
            </div>

            <div className="space-y-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-2/3" />
            </div>

            <div className="flex gap-2 border-t border-border pt-3">
              <Skeleton className="h-9 flex-1 rounded-md" />
              <Skeleton className="h-9 flex-1 rounded-md" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function TrashPage() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("DELETED_DESC");
  const [pendingDelete, setPendingDelete] =
    useState<PendingDelete | null>(null);

  const {
    data: trashDocuments = [],
    isPending,
    isError,
    refetch,
    isFetching,
  } = useTrashDocuments();

  const restoreMutation = useRestoreFromTrash();
  const permanentlyDeleteMutation = usePermanentlyDeleteDocument();

  const isMutating =
    restoreMutation.isPending || permanentlyDeleteMutation.isPending;

  const filteredDocuments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...trashDocuments]
      .filter((document) => {
        return (
          document.title.toLowerCase().includes(query) ||
          document.workspace.name.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        switch (sort) {
          case "TITLE_ASC":
            return a.title.localeCompare(b.title);

          case "DELETED_ASC":
            return (
              new Date(a.deletedAt ?? 0).getTime() -
              new Date(b.deletedAt ?? 0).getTime()
            );

          case "DELETED_DESC":
          default:
            return (
              new Date(b.deletedAt ?? 0).getTime() -
              new Date(a.deletedAt ?? 0).getTime()
            );
        }
      });
  }, [trashDocuments, search, sort]);

  const handleRestore = (documentId: string) => {
    restoreMutation.mutate(documentId);
  };

  const handlePermanentDelete = () => {
    if (!pendingDelete) return;

    permanentlyDeleteMutation.mutate(pendingDelete.id, {
      onSuccess: () => {
        setPendingDelete(null);
      },
    });
  };

  if (isPending) {
    return (
      <section className="space-y-6" aria-busy="true">
        <div className="space-y-2">
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-4 w-full max-w-lg" />
        </div>

        <TrashSkeleton />
      </section>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardContent className="flex min-h-[280px] flex-col items-center justify-center px-6 py-10 text-center">
          <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-muted">
            <AlertCircle className="size-6 text-muted-foreground" />
          </div>

          <h2 className="text-base font-semibold">
            Unable to load Trash
          </h2>

          <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            Something went wrong while retrieving your deleted documents.
            Please try again.
          </p>

          <Button
            variant="outline"
            size="sm"
            className="mt-5"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            {isFetching ? "Loading..." : "Try again"}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <section className="w-full space-y-6">
      {/* Header */}
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Trash
          </h1>

          <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium tabular-nums text-muted-foreground">
            {trashDocuments.length}
          </span>
        </div>

        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Deleted documents across all your workspaces. Permanently deleted
          documents cannot be recovered.
        </p>
      </header>

      {/* Search and sorting */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />

          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search documents or workspaces..."
            aria-label="Search deleted documents"
            className="pl-9"
          />
        </div>

        <div className="relative sm:w-52">
          <ArrowUpDown
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground"
          />

          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortOption)}
            aria-label="Sort deleted documents"
            className="h-10 w-full appearance-none rounded-md border border-input bg-background pl-9 pr-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
          >
            <option value="DELETED_DESC">Recently deleted</option>
            <option value="DELETED_ASC">Oldest deleted</option>
            <option value="TITLE_ASC">Title (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {filteredDocuments.length}{" "}
          {filteredDocuments.length === 1 ? "document" : "documents"}
          {search.trim() ? " found" : " in Trash"}
        </p>
      </div>

      {/* Empty state */}
      {filteredDocuments.length === 0 ? (
        <Card>
          <CardContent className="flex min-h-[280px] flex-col items-center justify-center px-6 py-12 text-center">
            <div className="mb-4 flex size-14 items-center justify-center rounded-xl bg-muted">
              <Trash2 className="size-7 text-muted-foreground" />
            </div>

            <h2 className="text-base font-semibold">
              {search.trim() ? "No matching documents" : "Trash is empty"}
            </h2>

            <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
              {search.trim()
                ? "Try adjusting your search to find what you're looking for."
                : "Documents you delete from your workspaces will appear here."}
            </p>

            {search.trim() && (
              <Button
                variant="outline"
                size="sm"
                className="mt-5"
                onClick={() => setSearch("")}
              >
                Clear search
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        /* Document cards */
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredDocuments.map((document) => (
            <Card
              key={document.id}
              className="group transition-colors hover:border-foreground/20"
            >
              <CardContent className="flex h-full flex-col gap-5 p-5">
                <div className="flex items-center justify-between">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                    <FileText className="size-5 text-muted-foreground" />
                  </div>

                  <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
                    Deleted
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <h3
                    className="truncate text-sm font-semibold"
                    title={document.title}
                  >
                    {document.title}
                  </h3>

                  <p
                    className="mt-1 truncate text-xs text-muted-foreground"
                    title={document.workspace.name}
                  >
                    {document.workspace.name}
                  </p>

                  <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock3 className="size-3.5 shrink-0" />

                    {document.deletedAt
                      ? `Deleted ${new Date(
                          document.deletedAt,
                        ).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}`
                      : "Deletion date unavailable"}
                  </p>
                </div>

                <div className="flex items-center gap-2 border-t border-border pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="min-w-0 flex-1 gap-1.5"
                    disabled={isMutating}
                    onClick={() => handleRestore(document.id)}
                  >
                    <RotateCcw className="size-3.5 shrink-0" />
                    Restore
                  </Button>

                  <Button
                    variant="destructive"
                    size="sm"
                    className="min-w-0 flex-1 gap-1.5"
                    disabled={isMutating}
                    onClick={() =>
                      setPendingDelete({
                        id: document.id,
                        title: document.title,
                      })
                    }
                  >
                    <Trash2 className="size-3.5 shrink-0" />
                    <span className="truncate">Delete forever</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Permanent delete confirmation */}
      <AlertDialog
        open={!!pendingDelete}
        onOpenChange={(open) => {
          if (!open && !permanentlyDeleteMutation.isPending) {
            setPendingDelete(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Permanently delete this document?
            </AlertDialogTitle>

            <AlertDialogDescription>
              <span className="font-medium text-foreground">
                {pendingDelete?.title}
              </span>{" "}
              will be permanently deleted. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={permanentlyDeleteMutation.isPending}>
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={handlePermanentDelete}
              disabled={permanentlyDeleteMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {permanentlyDeleteMutation.isPending
                ? "Deleting..."
                : "Delete forever"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
