
"use client";

import { useState } from "react";
import {
  Building2,
  FileText,
  LayoutGrid,
  List,
  RefreshCw,
  Users,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";

import { useWorkspaces } from "@/hooks/use-workspace";

import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

type ViewMode = "grid" | "list";

function WorkspaceSkeleton({ view }: { view: ViewMode }) {
  return (
    <div
      className={
        view === "grid"
          ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          : "space-y-3"
      }
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className={`rounded-lg border border-border bg-card p-4 sm:p-5 ${
            view === "list" ? "flex items-center gap-4" : "space-y-4"
          }`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <Skeleton className="size-10 shrink-0 rounded-lg" />

            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-full max-w-xs" />
            </div>
          </div>

          {view === "grid" ? (
            <>
              <Skeleton className="h-3 w-1/3" />
              <div className="flex gap-5 border-t border-border pt-4">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-24" />
              </div>
            </>
          ) : (
            <div className="ml-auto hidden gap-5 sm:flex">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-24" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function WorkspaceOverview() {
  const [view, setView] = useState<ViewMode>("grid");

  const router = useRouter();
  const params = useParams<{ activeWorkspaceId?: string }>();
  const activeWorkspaceId = params.activeWorkspaceId;

  const {
    data: workspaces = [],
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useWorkspaces();

  const errorMessage =
    error instanceof Error
      ? error.message
      : "Unable to load workspaces. Please try again.";

  function selectWorkspace(workspaceId: string) {
    router.push(`/workspaces/${workspaceId}/documents`);
  }

  return (
    <section className="w-full min-w-0 space-y-5">
      {/* Toolbar */}
      <div className="flex items-center justify-end gap-2">
        <Button
          variant="outline"
          size="icon"
          onClick={() => void refetch()}
          disabled={isFetching}
          aria-label="Refresh workspaces"
          title="Refresh workspaces"
        >
          <RefreshCw
            className={`size-4 ${isFetching ? "animate-spin" : ""}`}
          />
        </Button>

        <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1">
          <Button
            variant={view === "grid" ? "secondary" : "ghost"}
            size="icon"
            className="size-8"
            onClick={() => setView("grid")}
            aria-label="Grid view"
            aria-pressed={view === "grid"}
          >
            <LayoutGrid className="size-4" />
          </Button>

          <Button
            variant={view === "list" ? "secondary" : "ghost"}
            size="icon"
            className="size-8"
            onClick={() => setView("list")}
            aria-label="List view"
            aria-pressed={view === "list"}
          >
            <List className="size-4" />
          </Button>
        </div>
      </div>

      {/* Error */}
      {isError && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-destructive">{errorMessage}</p>

          <Button
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="shrink-0"
          >
            <RefreshCw
              className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
            Try again
          </Button>
        </div>
      )}

      {/* Loading */}
      {isPending ? (
        <WorkspaceSkeleton view={view} />
      ) : !isError && workspaces.length === 0 ? (
        /* Empty state */
        <div className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card px-5 py-10 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl bg-muted">
            <Building2 className="size-6 text-muted-foreground" />
          </div>

          <h3 className="mt-4 text-base font-semibold text-foreground">
            No workspaces yet
          </h3>

          <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            Create a workspace to organize your documents and collaborate with
            your team.
          </p>
        </div>
      ) : (
        /* Workspace collection */
        <div
          className={
            view === "grid"
              ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
              : "space-y-3"
          }
        >
          {workspaces.map((workspace) => {
            const isActive = activeWorkspaceId === workspace.id;
            const role = workspace.members[0]?.role ?? "MEMBER";

            return (
              <button
                key={workspace.id}
                type="button"
                onClick={() => selectWorkspace(workspace.id)}
                aria-pressed={isActive}
                className={`group w-full min-w-0 rounded-lg border bg-card p-4 text-left transition-colors hover:border-primary/40 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:p-5 ${
                  isActive
                    ? "border-primary/60 bg-primary/[0.03]"
                    : "border-border"
                } ${
                  view === "list"
                    ? "flex flex-col gap-4 sm:flex-row sm:items-center"
                    : "flex flex-col"
                }`}
              >
                {/* Workspace information */}
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:text-foreground">
                    <Building2 className="size-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-semibold text-foreground">
                        {workspace.name}
                      </h3>

                      {isActive && (
                        <span className="shrink-0 rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                          Active
                        </span>
                      )}
                    </div>

                    <p className="mt-1 line-clamp-2 text-sm leading-5 text-muted-foreground">
                      {workspace.description || "No description added."}
                    </p>
                  </div>
                </div>

                {/* Metadata */}
                <div
                  className={`flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground ${
                    view === "grid"
                      ? "mt-4 border-t border-border pt-4"
                      : "sm:ml-auto sm:shrink-0"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="size-3.5" />
                    {workspace._count.members} members
                  </span>

                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="size-3.5" />
                    {workspace._count.documents} documents
                  </span>

                  <span className="rounded-md bg-muted px-2 py-1 font-medium text-muted-foreground">
                    {role}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
