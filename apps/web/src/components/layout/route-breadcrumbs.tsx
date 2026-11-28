
"use client";

import { usePathname } from "next/navigation";

import { PageBreadcrumbBar } from "@/components/shared/page-breadcrumb-bar";
import type { BreadcrumbItemData } from "@/components/layout/page-breadcrumb";

const routeLabels: Record<string, string> = {
  dashboard: "Dashboard",
  discussions: "Discussions",
  documents: "Documents",
  invitations: "Invitations",
  notifications: "Notifications",
  recent: "Recent",
  search: "Search",
  starred: "Starred",
  trash: "Trash",
  workspace: "Workspaces",
  workspaces: "Workspaces",
  settings: "Settings",
  profile: "Profile",
  account: "Account",
  appearance: "Appearance",
  appearences: "Appearance",
  security: "Security",
};

function formatSegment(segment: string): string {
  const knownLabel = routeLabels[segment.toLowerCase()];

  if (knownLabel) return knownLabel;

  return segment
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function RouteBreadcrumbs() {
  const pathname = usePathname();

  const segments = pathname.split("/").filter(Boolean);

  const items: BreadcrumbItemData[] =
    segments.length === 0
      ? [{ label: "Dashboard" }]
      : segments.map((segment, index) => ({
          label: formatSegment(segment),
          href:
            index < segments.length - 1
              ? `/${segments.slice(0, index + 1).join("/")}`
              : undefined,
        }));

  return <PageBreadcrumbBar items={items} />;
}
