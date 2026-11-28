
"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  FolderKanban,
  Plus,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export interface DashboardWorkspace {
  id: string;
  name: string;
  description?: string | null;
  role: string;
  memberCount: number;
  updatedAt: string;
}

interface WorkspaceOverviewProps {
  workspaces: DashboardWorkspace[];
  isLoading?: boolean;
  onCreateWorkspace?: () => void;
}

export function WorkspaceOverview({
  workspaces,
  isLoading = false,
  onCreateWorkspace,
}: WorkspaceOverviewProps) {
  return (
    <Card className="min-w-0">
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 px-4 py-4 sm:px-5">
        <div className="min-w-0 space-y-1">
          <CardTitle className="text-base font-semibold">
            Your Workspaces
          </CardTitle>

          <CardDescription className="text-sm">
            Collaborate with your team in shared spaces.
          </CardDescription>
        </div>

        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-9 shrink-0 gap-1.5"
          onClick={onCreateWorkspace}
        >
          <Plus className="size-4" />
          <span className="hidden sm:inline">Create workspace</span>
          <span className="sm:hidden">Create</span>
        </Button>
      </CardHeader>

      <CardContent className="px-4 pb-4 sm:px-5 sm:pb-5">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="rounded-lg border border-border p-4"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="size-10 shrink-0 rounded-lg" />

                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-3/5" />
                </div>

                <div className="mt-4 border-t border-border pt-3">
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : workspaces.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border px-4 py-10 text-center">
            <div className="flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <FolderKanban className="size-5" />
            </div>

            <div className="mt-4 space-y-1">
              <h3 className="text-sm font-semibold text-foreground">
                No workspaces yet
              </h3>

              <p className="max-w-sm text-sm text-muted-foreground">
                Create a workspace to organize documents and start
                collaborating with your team.
              </p>
            </div>

            <Button
              type="button"
              size="sm"
              className="mt-4 h-9 gap-2"
              onClick={onCreateWorkspace}
            >
              <Plus className="size-4" />
              Create workspace
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {workspaces.map((workspace) => (
              <Link
                key={workspace.id}
                href={`/workspaces/${workspace.id}`}
                className="group flex min-w-0 flex-col rounded-lg border border-border bg-card p-4 outline-none transition-colors hover:border-primary/40 hover:bg-muted/20 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:text-primary">
                      <FolderKanban className="size-5" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-foreground">
                        {workspace.name}
                      </h3>

                      <Badge
                        variant="secondary"
                        className="mt-1 h-5 px-2 text-[11px] font-medium capitalize"
                      >
                        {workspace.role.toLowerCase().replace(/_/g, " ")}
                      </Badge>
                    </div>
                  </div>

                  <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                </div>

                <p className="mt-4 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
                  {workspace.description || "No description provided."}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Users className="size-3.5" />
                    {workspace.memberCount}{" "}
                    {workspace.memberCount === 1 ? "member" : "members"}
                  </span>

                  <span className="text-xs text-muted-foreground">
                    {Number.isNaN(new Date(workspace.updatedAt).getTime())
                      ? ""
                      : new Date(workspace.updatedAt).toLocaleDateString(
                          undefined,
                          {
                            day: "numeric",
                            month: "short",
                          },
                        )}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
