
import type { ReactNode } from "react";

import {
  PageBreadcrumb,
  type BreadcrumbItemData,
} from "@/components/layout/page-breadcrumb";

interface PageHeaderProps {
  breadcrumbs: BreadcrumbItemData[];
  actions?: ReactNode;
}

export function PageHeader({
  breadcrumbs,
  actions,
}: PageHeaderProps) {
  return (
    <header className="flex w-full min-w-0 items-center justify-between border-b gap-3 py-3 sm:py-4">
      <div className="min-w-0 flex-1">
        <PageBreadcrumb items={breadcrumbs} />
      </div>

      {actions && (
        <div className="flex shrink-0 items-center justify-end gap-2">
          {actions}
        </div>
      )}
    </header>
  );
}
