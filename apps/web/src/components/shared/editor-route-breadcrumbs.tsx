
"use client";

import { useParams } from "next/navigation";

import { useDocument } from "@/hooks/use-document";
import { PageBreadcrumbBar } from "@/components/shared/page-breadcrumb-bar";
import type { BreadcrumbItemData } from "@/components/layout/page-breadcrumb";

export function EditorRouteBreadcrumbs() {
  const params = useParams<{
    workspaceId: string;
    documentId: string;
  }>();

  const workspaceId = params.workspaceId;
  const documentId = params.documentId;

  const { data: document, isPending } = useDocument(documentId);

  const items: BreadcrumbItemData[] = [
    {
      label: "Dashboard",
      href: "/dashboard",
    },
    {
      label: document?.workspace?.name || "Workspace",
      href: `/workspaces/${workspaceId}`,
    },
    {
      label: "Documents",
      href: `/workspaces/${workspaceId}/documents`,
    },
    {
      label: isPending
        ? "Loading document..."
        : document?.title || "Untitled document",
    },
  ];

  return <PageBreadcrumbBar items={items} />;
}
