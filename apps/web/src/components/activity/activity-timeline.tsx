"use client";

import { useRouter } from "next/navigation";
import {
  Activity,
  FilePlus2,
  FilePenLine,
  RotateCcw,
  Archive,
  Trash2,
  Share2,
  MessageSquare,
  Pencil,
  Trash,
  Users,
  ArrowUpRight,
} from "lucide-react";

import type { ActivityItem, ActivityType } from "@/types/activity.type";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface ActivityTimelineProps {
  activities: ActivityItem[];
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function formatActivityDate(value: string) {
  const timestamp = new Date(value).getTime();

  if (Number.isNaN(timestamp)) return "Unknown date";

  const seconds = Math.floor((Date.now() - timestamp) / 1000);

  if (seconds < 0) return new Date(value).toLocaleString();
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(timestamp);
}

const activityConfig: Record<
  ActivityType,
  { label: string; isDeleted: boolean; icon: typeof Activity }
> = {
  DOCUMENT_CREATED: {
    label: "created a document",
    isDeleted: false,
    icon: FilePlus2,
  },
  DOCUMENT_UPDATED: {
    label: "updated a document",
    isDeleted: false,
    icon: FilePenLine,
  },
  VERSION_RESTORED: {
    label: "restored a document version",
    isDeleted: false,
    icon: RotateCcw,
  },
  DOCUMENT_ARCHIVED: {
    label: "archived a document",
    isDeleted: false,
    icon: Archive,
  },
  DOCUMENT_RESTORED: {
    label: "restored a document",
    isDeleted: false,
    icon: RotateCcw,
  },
  DOCUMENT_DELETED: {
    label: "moved a document to trash",
    isDeleted: true,
    icon: Trash2,
  },
  DOCUMENT_PERMANENTLY_DELETED: {
    label: "permanently deleted a document",
    isDeleted: true,
    icon: Trash,
  },
  DOCUMENT_SHARED: {
    label: "shared a document",
    isDeleted: false,
    icon: Share2,
  },
  COMMENT_ADDED: {
    label: "added a comment",
    isDeleted: false,
    icon: MessageSquare,
  },
  COMMENT_UPDATED: {
    label: "updated a comment",
    isDeleted: false,
    icon: Pencil,
  },
  COMMENT_DELETED: {
    label: "deleted a comment",
    isDeleted: true,
    icon: Trash2,
  },
};

export function ActivityTimeline({ activities }: ActivityTimelineProps) {
  const router = useRouter();

  if (activities.length === 0) return null;

  return (
    <div className="min-w-0">
      {activities.map((activity, index) => {
        const config = activityConfig[activity.type] ?? {
          label: "performed an action",
          icon: Activity,
        };

        const Icon = config.icon;
        const metadata = activity.metadata;

        const title = metadata?.documentTitle || "Untitled document";

        const contributorIds = Array.isArray(metadata?.contributorIds)
          ? metadata.contributorIds.filter(
              (id): id is string => typeof id === "string",
            )
          : [];

        const contributorCount = new Set(contributorIds).size;
        const isClickable = Boolean(activity.documentId);

        return (
          <div
            key={activity.id}
            className="group relative flex min-w-0 gap-3 sm:gap-4"
          >
            {/* Timeline */}
            <div className="flex w-9 shrink-0 flex-col items-center">
              <Avatar className="relative z-10 size-9 border border-border bg-background">
                <AvatarImage
                  src={activity.actor.avatar?.path || undefined}
                  alt={activity.actor.name}
                />

                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                  {getInitials(activity.actor.name)}
                </AvatarFallback>
              </Avatar>

              {index !== activities.length - 1 && (
                <div className="my-2 w-px flex-1 bg-border" />
              )}
            </div>

            {/* Activity details */}
            <div className="min-w-0 flex-1 pb-7">
              <div className="mb-2 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                <span className="max-w-full truncate text-sm font-semibold">
                  {activity.actor.name}
                </span>

                <span className="text-sm text-muted-foreground">
                  {config.label}
                </span>

                <span className="text-xs text-muted-foreground">
                  · {formatActivityDate(activity.createdAt)}
                </span>
              </div>

              <button
                type="button"
                disabled={config.isDeleted}
                onClick={() => {
                  if (activity.documentId) {
                    router.push(
                      `/workspaces/${activity.workspaceId}/documents/${activity.documentId}`,
                    );
                  }
                }}
                aria-label={
                  isClickable ? `Open document: ${title}` : `${title} activity`
                }
                className={`group/card w-full min-w-0 rounded-lg border border-border bg-card p-3 text-left transition-colors ${
                  config.isDeleted
                    ? "cursor-not-allowed opacity-50"
                    : isClickable
                      ? "cursor-pointer hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      : "cursor-default"
                }`}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted">
                    <Icon
                      aria-hidden="true"
                      className="size-4 text-muted-foreground"
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="break-words text-sm font-medium leading-5">
                      {title}
                    </p>

                    <p className="truncate text-xs text-muted-foreground">
                      In {activity.workspace.name}
                    </p>

                    {(metadata?.versionNumber != null ||
                      metadata?.restoredFromVersion != null ||
                      contributorCount > 1) && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-2">
                        {metadata?.versionNumber != null && (
                          <Badge variant="secondary">
                            Version {metadata.versionNumber}
                          </Badge>
                        )}

                        {metadata?.restoredFromVersion != null && (
                          <Badge variant="outline">
                            Restored from v{metadata.restoredFromVersion}
                          </Badge>
                        )}

                        {contributorCount > 1 && (
                          <Badge variant="outline" className="gap-1">
                            <Users aria-hidden="true" className="size-3" />
                            {contributorCount} contributors
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>

                  {isClickable && (
                    <ArrowUpRight
                      aria-hidden="true"
                      className="mt-1 size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/card:opacity-100 group-focus-visible/card:opacity-100"
                    />
                  )}
                </div>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
