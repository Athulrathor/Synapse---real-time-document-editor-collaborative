
"use client";

import { useGlobalActivity } from "@/hooks/use-activity";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ActivityTimeline } from "@/components/activity/activity-timeline";

import {
  Activity as ActivityIcon,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

export function ActivitySkeleton() {
  return (
    <div
      className="space-y-6"
      aria-label="Loading activity"
      aria-busy="true"
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="flex gap-4">
          <div className="flex shrink-0 flex-col items-center">
            <Skeleton className="h-10 w-10 rounded-full" />

            {index !== 4 && (
              <Skeleton className="mt-2 h-14 w-px" />
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-3 pb-6">
            <Skeleton className="h-4 w-2/3 max-w-72" />
            <Skeleton className="h-3 w-1/3 max-w-36" />
            <Skeleton className="h-3 w-1/2 max-w-52" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ActivityPage() {
  const { data, isPending, isError, refetch, isFetching } =
    useGlobalActivity(20);

  const activities = data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <section className="w-full space-y-6">
      {/* Page header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Activity
          </h1>

          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Track document changes, version history, and collaboration across
            your workspaces.
          </p>
        </div>

        {!isPending && !isError && activities.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="w-full shrink-0 sm:w-auto"
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${
                isFetching ? "animate-spin" : ""
              }`}
            />
            Refresh
          </Button>
        )}
      </header>

      {/* Loading state */}
      {isPending && <ActivitySkeleton />}

      {/* Error state */}
      {!isPending && isError && (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-4 rounded-lg border border-dashed bg-card px-6 py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
            <AlertCircle className="h-6 w-6 text-destructive" />
          </div>

          <div className="max-w-sm space-y-1.5">
            <h2 className="text-base font-semibold text-foreground">
              Unable to load activity
            </h2>

            <p className="text-sm leading-6 text-muted-foreground">
              Something went wrong while fetching your activity. Please try
              again.
            </p>
          </div>

          <Button
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${
                isFetching ? "animate-spin" : ""
              }`}
            />
            Try again
          </Button>
        </div>
      )}

      {/* Empty state */}
      {!isPending && !isError && activities.length === 0 && (
        <div className="flex min-h-[320px] flex-col items-center justify-center gap-4 rounded-lg border border-dashed bg-card px-6 py-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
            <ActivityIcon className="h-7 w-7 text-muted-foreground" />
          </div>

          <div className="max-w-sm space-y-1.5">
            <h2 className="text-base font-semibold text-foreground">
              No activity yet
            </h2>

            <p className="text-sm leading-6 text-muted-foreground">
              Your workspace activity will appear here as you create documents,
              make changes, and collaborate with others.
            </p>
          </div>
        </div>
      )}

      {/* Activity timeline */}
      {!isPending && !isError && activities.length > 0 && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">
              Recent activity
            </p>

            <span className="text-xs tabular-nums text-muted-foreground">
              {activities.length}{" "}
              {activities.length === 1 ? "activity" : "activities"}
            </span>
          </div>

          <ActivityTimeline activities={activities} />
        </div>
      )}
    </section>
  );
}
