
"use client";

import Link from "next/link";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export interface BreadcrumbItemData {
  label: string;
  href?: string;
}

interface PageBreadcrumbProps {
  items: BreadcrumbItemData[];
}

export function PageBreadcrumb({ items }: PageBreadcrumbProps) {
  if (items.length === 0) return null;

  return (
    <Breadcrumb>
      <BreadcrumbList className="flex-nowrap gap-2 overflow-hidden text-xs sm:text-sm">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <BreadcrumbItem
              key={`${item.label}-${index}`}
              className="flex min-w-0 shrink items-center gap-2"
            >
              {index > 0 && <BreadcrumbSeparator className="shrink-0" />}

              {isLast || !item.href ? (
                <BreadcrumbPage className="block max-w-[140px] truncate font-medium text-foreground sm:max-w-[220px]">
                  {item.label}
                </BreadcrumbPage>
              ) : (
                <BreadcrumbLink asChild>
                  <Link
                    href={item.href}
                    className="block max-w-[100px] truncate text-muted-foreground transition-colors hover:text-foreground sm:max-w-[180px]"
                  >
                    {item.label}
                  </Link>
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
