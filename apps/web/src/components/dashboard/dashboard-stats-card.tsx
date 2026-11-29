
import type { LucideIcon } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface DashboardStatCardProps {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  isLoading?: boolean;
}

export function DashboardStatCard({
  title,
  value,
  description,
  icon: Icon,
  isLoading = false,
}: DashboardStatCardProps) {
  return (
    <Card
      aria-busy={isLoading}
      className="min-w-0 shadow-none"
      aria-disabled
    >
      <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0 pb-2">
        <CardTitle className="min-w-0 truncate text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>

        <Icon
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground"
        />
      </CardHeader>

      <CardContent className="space-y-1">
        {isLoading ? (
          <>
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-4 w-32 max-w-full" />
          </>
        ) : (
          <>
            <div className="text-3xl font-semibold tracking-tight tabular-nums">
              {value.toLocaleString()}
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground">
              {description}
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
