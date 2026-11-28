
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  FileText,
  Search,
  Star,
  ArrowUpDown,
  AlertCircle,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

import {
  useStarredDocuments,
  useUnstarDocument,
} from "@/hooks/use-document";

type SortOption = "STARRED_DESC" | "UPDATED_DESC" | "TITLE_ASC";

function FavouritesSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <Card key={index}>
          <CardContent className="space-y-5 p-5">
            <div className="flex items-center justify-between">
              <Skeleton className="size-10 rounded-lg" />
              <Skeleton className="size-9 rounded-md" />
            </div>

            <div className="space-y-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function FavouritesPage() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("STARRED_DESC");

  const {
    data: favourites = [],
    isPending,
    isError,
    isFetching,
    refetch,
  } = useStarredDocuments();

  const unstarMutation = useUnstarDocument();

  const filteredFavourites = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...favourites]
      .filter(({ document }) => {
        return (
          document.title.toLowerCase().includes(query) ||
          document.workspace.name.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        switch (sort) {
          case "TITLE_ASC":
            return a.document.title.localeCompare(b.document.title);

          case "UPDATED_DESC":
            return (
              new Date(b.document.updatedAt).getTime() -
              new Date(a.document.updatedAt).getTime()
            );

          case "STARRED_DESC":
          default:
            return (
              new Date(b.createdAt).getTime() -
              new Date(a.createdAt).getTime()
            );
        }
      });
  }, [favourites, search, sort]);

  if (isPending) {
    return (
      <section className="space-y-6" aria-busy="true">
        <div className="space-y-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-full max-w-md" />
        </div>

        <FavouritesSkeleton />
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
            Unable to load favourites
          </h2>

          <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            Something went wrong while retrieving your favourite documents.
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
            Favourites
          </h1>

          <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium tabular-nums text-muted-foreground">
            {favourites.length}
          </span>
        </div>

        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Your favourite documents across all workspaces.
        </p>
      </header>

      {/* Search and sort */}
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
            aria-label="Search favourite documents"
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
            aria-label="Sort favourite documents"
            className="h-10 w-full appearance-none rounded-md border border-input bg-background pl-9 pr-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
          >
            <option value="STARRED_DESC">Recently added</option>
            <option value="UPDATED_DESC">Recently updated</option>
            <option value="TITLE_ASC">Title (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {filteredFavourites.length}{" "}
          {filteredFavourites.length === 1 ? "document" : "documents"}
          {search.trim() ? " found" : " in favourites"}
        </p>
      </div>

      {/* Empty state */}
      {filteredFavourites.length === 0 ? (
        <Card>
          <CardContent className="flex min-h-[280px] flex-col items-center justify-center px-6 py-12 text-center">
            <div className="mb-4 flex size-14 items-center justify-center rounded-xl bg-muted">
              <Star className="size-7 text-muted-foreground" />
            </div>

            <h2 className="text-base font-semibold">
              {search.trim()
                ? "No matching favourites"
                : "No favourites yet"}
            </h2>

            <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
              {search.trim()
                ? "Try adjusting your search to find what you're looking for."
                : "Documents you mark as favourites will appear here."}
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
        /* Favourite documents */
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredFavourites.map(({ document }) => (
            <Card
              key={document.id}
              className="group transition-colors hover:border-foreground/20"
            >
              <CardContent className="flex h-full flex-col gap-5 p-5">
                <div className="flex items-center justify-between">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                    <FileText className="size-5 text-muted-foreground" />
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={unstarMutation.isPending}
                    aria-label={`Remove ${document.title} from favourites`}
                    title="Remove from favourites"
                    onClick={() => unstarMutation.mutate(document.id)}
                  >
                    <Star className="size-4 fill-amber-400 text-amber-500" />
                  </Button>
                </div>

                <div className="min-w-0 flex-1">
                  <Link
                    href={`/workspaces/${document.workspaceId}/documents/${document.id}`}
                    className="block rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <h3
                      className="truncate text-sm font-semibold transition-colors group-hover:text-primary"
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
                  </Link>

                  <p className="mt-3 text-xs text-muted-foreground">
                    Updated{" "}
                    {new Date(document.updatedAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
