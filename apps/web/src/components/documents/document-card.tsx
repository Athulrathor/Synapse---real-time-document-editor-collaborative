
"use client";

import Link from "next/link";
import { FileText, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import type { DocumentItem } from "@/types/document.type";

function formatDistanceToNow(date: Date) {
  const seconds = (date.getTime() - Date.now()) / 1000;
  const absoluteSeconds = Math.abs(seconds);

  const units: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, "second"],
    [60, "minute"],
    [24, "hour"],
    [30, "day"],
    [12, "month"],
    [Number.POSITIVE_INFINITY, "year"],
  ];

  let divisor = 1;

  for (const [limit, unit] of units) {
    const value = Math.round(seconds / divisor);

    if (absoluteSeconds / divisor < limit || unit === "year") {
      return new Intl.RelativeTimeFormat(undefined, {
        numeric: "always",
      }).format(value, unit);
    }

    divisor *= limit;
  }

  return "";
}

interface DocumentCardProps {
  document: DocumentItem;
  isStarred?: boolean;
}

export function DocumentCard({
  document,
  isStarred = false,
}: DocumentCardProps) {
  function handleToggleStar(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();

    // Connect the star/unstar mutation here.
  }

  return (
    <Card className="group min-w-0 transition-colors duration-150 hover:border-primary/40 hover:bg-muted/20">
      <CardContent className="flex min-w-0 items-center gap-3 p-4">
        <Link
          href={`document/${document.id}`}
          aria-label={`Open ${document.title || "Untitled document"}`}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground transition-colors group-hover:border-primary/20 group-hover:bg-primary/5 group-hover:text-primary">
            <FileText className="size-5" />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-semibold leading-5 text-foreground">
              {document.title || "Untitled document"}
            </h3>

            <p className="mt-1 text-xs leading-4 text-muted-foreground">
              Updated {formatDistanceToNow(new Date(document.updatedAt))}
            </p>
          </div>
        </Link>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={isStarred ? "Unstar document" : "Star document"}
          aria-pressed={isStarred}
          onClick={handleToggleStar}
          className="size-9 shrink-0 text-muted-foreground hover:text-foreground"
        >
          <Star
            className={
              isStarred
                ? "size-4 fill-amber-400 text-amber-500"
                : "size-4"
            }
          />
        </Button>
      </CardContent>
    </Card>
  );
}
