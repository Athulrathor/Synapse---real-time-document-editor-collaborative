
import {
  PageBreadcrumb,
  type BreadcrumbItemData,
} from "@/components/layout/page-breadcrumb";

interface PageBreadcrumbBarProps {
  items: BreadcrumbItemData[];
  className?: string;
}

export function PageBreadcrumbBar({
  items,
  className,
}: PageBreadcrumbBarProps) {
  if (!items.length) return null;

  return (
    <div
      className={`flex min-h-10 pl-2 w-full min-w-0 items-center border-b border-border py-2 text-muted-foreground ${
        className ?? ""
      }`}
    >
      <div className="w-full min-w-0">
        <PageBreadcrumb items={items} />
      </div>
    </div>
  );
}
