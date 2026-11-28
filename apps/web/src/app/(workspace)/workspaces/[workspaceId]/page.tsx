
"use client";

import { useParams } from "next/navigation";
import { AlertCircle, FolderKanban, RefreshCw } from "lucide-react";

import { useWorkspaceDetail } from "@/hooks/use-workspace";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function WorkspaceOverviewPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();

  const {
    data: workspace,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useWorkspaceDetail(workspaceId);

  if (isLoading) {
    return (
      <section className="space-y-6" aria-busy="true">
        <div className="space-y-3">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-4 w-full max-w-md" />
        </div>

        <Skeleton className="h-32 w-full rounded-lg" />
      </section>
    );
  }

  if (isError || !workspace) {
    return (
      <section className="flex min-h-[280px] flex-col items-center justify-center rounded-lg border border-border bg-card px-6 py-10 text-center">
        <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-muted">
          <AlertCircle className="size-6 text-muted-foreground" />
        </div>

        <h2 className="text-base font-semibold">
          Unable to load workspace
        </h2>

        <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
          We couldn&apos;t retrieve this workspace. Please try again.
        </p>

        <Button
          variant="outline"
          size="sm"
          className="mt-5 gap-2"
          onClick={() => refetch()}
          disabled={isFetching}
        >
          <RefreshCw
            className={`size-4 ${isFetching ? "animate-spin" : ""}`}
          />
          Try again
        </Button>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <div className="flex items-center gap-2 text-muted-foreground">
          <FolderKanban className="size-4" />
          <span className="text-xs font-medium uppercase tracking-wide">
            Workspace
          </span>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {workspace.name}
        </h1>

        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          {workspace.description || "No workspace description has been added."}
        </p>
      </header>

      <div className="rounded-lg border border-border bg-card p-5 sm:p-6">
        <h2 className="text-base font-semibold">Workspace overview</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Workspace details and activity will appear here.
        </p>
      </div>
    </section>
  );
}
