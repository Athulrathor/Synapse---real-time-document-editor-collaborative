
"use client";

import { useParams, usePathname } from "next/navigation";

import { useWorkspaceDetail } from "@/hooks/use-workspace";
import { PageBreadcrumbBar } from "@/components/shared/page-breadcrumb-bar";
import type { BreadcrumbItemData } from "@/components/layout/page-breadcrumb";

const routeLabels: Record<string, string> = {
  activity: "Activity",
  documents: "Documents",
  favourites: "Favorites",
  members: "Members",
  trash: "Trash",
};

function formatSegment(segment: string): string {
  return segment
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function WorkspaceRouteBreadcrumbs() {
  const pathname = usePathname();
  const params = useParams<{ workspaceId: string }>();

  const workspaceId = params.workspaceId;
  const { data: workspace, isPending } = useWorkspaceDetail(workspaceId);

  const segments = pathname.split("/").filter(Boolean);
  const workspaceName = isPending
    ? "Loading workspace..."
    : workspace?.name || "Workspace";

  const items: BreadcrumbItemData[] = [
    {
      label: "Dashboard",
      href: "/dashboard",
    },
    {
      label: workspaceName,
      href: `/workspaces/${workspaceId}`,
    },
  ];

  const workspaceSection = segments[2];

  if (workspaceSection) {
    items.push({
      label:
        routeLabels[workspaceSection.toLowerCase()] ??
        formatSegment(workspaceSection),
      href:
        segments.length > 3
          ? `/${segments.slice(0, 3).join("/")}`
          : undefined,
    });
  } else {
    items.push({ label: "Overview" });
  }

  if (segments.length > 3) {
    items.push({
      label: formatSegment(segments[segments.length - 1]),
    });
  }

  return <PageBreadcrumbBar items={items} />;
}
