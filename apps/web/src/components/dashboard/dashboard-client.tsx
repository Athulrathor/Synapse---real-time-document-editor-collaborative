
"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowRight,
  Clock3,
  FileText,
  FolderKanban,
  Users,
} from "lucide-react";

import { useWorkspaces } from "@/hooks/use-workspace";
import { useDocumentsAcrossWorkspaces } from "@/hooks/use-document";

export function DashboardClient() {
  const { data: workspaces = [], isPending: workspacesLoading } =
    useWorkspaces();

  const workspaceIds = useMemo(
    () => workspaces.map((workspace) => workspace.id),
    [workspaces],
  );

  const { documents, isLoading: documentsLoading } =
    useDocumentsAcrossWorkspaces(workspaceIds, 1, 5);

  const recentDocuments = useMemo(
    () =>
      [...documents]
        .filter((document) => document.status === "ACTIVE")
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() -
            new Date(a.updatedAt).getTime(),
        )
        .slice(0, 5),
    [documents],
  );

  const dashboardWorkspaces = useMemo(
    () => workspaces.slice(0, 4),
    [workspaces],
  );

  const totalDocuments = workspaces.reduce(
    (total, workspace) => total + workspace._count.documents,
    0,
  );

  const totalMembers = workspaces.reduce(
    (total, workspace) => total + workspace._count.members,
    0,
  );

  const stats = [
    {
      label: "Total Documents",
      value: totalDocuments,
      description: "Across all workspaces",
      icon: FileText,
    },
    {
      label: "Workspaces",
      value: workspaces.length,
      description: "Your accessible workspaces",
      icon: FolderKanban,
    },
    {
      label: "Team Members",
      value: totalMembers,
      description: "Combined workspace memberships",
      icon: Users,
    },
    {
      label: "Recent Documents",
      value: recentDocuments.length,
      description: "Latest active documents",
      icon: Clock3,
    },
  ];

  const isInitialLoading = workspacesLoading;

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-8">
      {/* Page heading */}
      <section className="flex flex-col gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Dashboard
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Manage your documents, organize workspaces, and collaborate with
            your team.
          </p>
        </div>
      </section>

      {/* Statistics */}
      <section
        aria-label="Workspace statistics"
        className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4"
      >
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          const loading =
            index === 3 ? documentsLoading : workspacesLoading;

          return (
            <div
              key={stat.label}
              className="min-w-0 rounded-lg border border-border bg-card p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-xs font-medium text-muted-foreground sm:text-sm">
                  {stat.label}
                </p>

                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <Icon className="size-4" />
                </div>
              </div>

              <div className="mt-4">
                {loading ? (
                  <div className="skeleton h-9 w-16 rounded-md" />
                ) : (
                  <p className="text-2xl font-bold leading-none tracking-tight tabular-nums text-foreground sm:text-3xl">
                    {stat.value.toLocaleString()}
                  </p>
                )}
              </div>

              <p className="mt-2 truncate text-xs text-muted-foreground">
                {stat.description}
              </p>
            </div>
          );
        })}
      </section>

      {/* Recent documents */}
      <section className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-foreground">
              Recent Documents
            </h2>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Continue working on your latest documents.
            </p>
          </div>

          {/* <Link
            href="/workspaces/documents"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md text-sm font-medium text-primary outline-none transition-colors hover:text-primary/80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Find documents
            <ArrowRight className="size-4" />
          </Link> */}
        </div>

        <div className="divide-y divide-border">
          {documentsLoading ? (
            <div className="space-y-4 p-5">
              {[1, 2, 3].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <div className="skeleton size-10 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="skeleton h-4 w-2/5 rounded" />
                    <div className="skeleton h-3 w-1/4 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : recentDocuments.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-12 text-center">
              <div className="flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                <FileText className="size-5" />
              </div>

              <h3 className="mt-4 text-sm font-semibold text-foreground">
                No documents yet
              </h3>

              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Your recently updated active documents will appear here.
              </p>

              <Link
                href="/workspaces"
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-primary/80"
              >
                Explore workspaces
                <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : (
            recentDocuments.map((document) => {
              const workspace = workspaces.find(
                (item) => item.id === document.workspaceId,
              );

              return (
                <Link
                  key={document.id}
                  href={`/workspaces/${document.workspaceId}/documents/${document.id}`}
                  className="group flex min-w-0 items-center gap-3 px-4 py-3.5 outline-none transition-colors hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-5"
                >
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors group-hover:text-primary">
                    <FileText className="size-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {document.title || "Untitled document"}
                    </p>

                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      {workspace?.name ?? "Workspace"}
                    </p>
                  </div>

                  <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">
                    {new Date(document.updatedAt).toLocaleDateString(
                      undefined,
                      {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      },
                    )}
                  </span>

                  <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                </Link>
              );
            })
          )}
        </div>
      </section>

      {/* Workspaces */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Your Workspaces
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Your collaborative spaces.
            </p>
          </div>

          <Link
            href="/workspace"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary/80"
          >
            View all
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {workspacesLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="rounded-lg border border-border bg-card p-5"
              >
                <div className="skeleton size-10 rounded-lg" />
                <div className="mt-5 skeleton h-5 w-2/3 rounded" />
                <div className="mt-3 skeleton h-4 w-full rounded" />
                <div className="mt-2 skeleton h-4 w-1/2 rounded" />
                <div className="mt-5 border-t border-border pt-4">
                  <div className="skeleton h-4 w-3/4 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : dashboardWorkspaces.length === 0 ? (
          <div className="flex flex-col items-center rounded-lg border border-dashed border-border bg-card px-5 py-12 text-center">
            <div className="flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <FolderKanban className="size-5" />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-foreground">
              No workspaces available
            </h3>

            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Create or join a workspace to start organizing documents and
              collaborating with your team.
            </p>

            <Link
              href="/workspaces"
              className="mt-4 inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <FolderKanban className="size-4" />
              Explore workspaces
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {dashboardWorkspaces.map((workspace) => (
              <Link
                key={workspace.id}
                href={`/workspaces/${workspace.id}/documents`}
                className="group min-w-0 rounded-lg border border-border bg-card p-5 outline-none transition-colors hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:text-primary">
                    <FolderKanban className="size-5" />
                  </div>

                  <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                </div>

                <h3 className="mt-4 truncate text-sm font-semibold text-foreground">
                  {workspace.name}
                </h3>

                <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
                  {workspace.description || "No description available"}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="size-3.5" />
                    {workspace._count.documents} documents
                  </span>

                  <span className="inline-flex items-center gap-1.5">
                    <Users className="size-3.5" />
                    {workspace._count.members} members
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
