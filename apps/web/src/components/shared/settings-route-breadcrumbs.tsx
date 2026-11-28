
"use client";

import { usePathname } from "next/navigation";

import { PageBreadcrumbBar } from "@/components/shared/page-breadcrumb-bar";
import type { BreadcrumbItemData } from "@/components/layout/page-breadcrumb";

const settingsLabels: Record<string, string> = {
  settings: "Settings",
  account: "Account",
  appearences: "Appearance",
  appearance: "Appearance",
  notification: "Notifications",
  notifications: "Notifications",
  profile: "Profile",
  security: "Security",
  workspaces: "Workspaces",
};

function formatSegment(segment: string): string {
  const normalized = segment.toLowerCase();

  if (settingsLabels[normalized]) {
    return settingsLabels[normalized];
  }

  return segment
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function SettingsRouteBreadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  const items: BreadcrumbItemData[] =
    segments.length === 0
      ? [{ label: "Settings" }]
      : segments.map((segment, index) => ({
          label: formatSegment(segment),
          href:
            index < segments.length - 1
              ? `/${segments.slice(0, index + 1).join("/")}`
              : undefined,
        }));

  return <PageBreadcrumbBar items={items} />;
}
