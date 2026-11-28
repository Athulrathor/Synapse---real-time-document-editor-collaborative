
"use client";

import Link from "next/link";
import {
  ArrowRight,
  FileText,
  MoreHorizontal,
  Plus,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface RecentDocument {
  id: string;
  title: string;
  workspaceName: string;
  updatedAt: string;
}

interface RecentDocumentsProps {
  documents: RecentDocument[];
  isLoading?: boolean;
  onCreateDocument?: () => void;
}

export function RecentDocuments({
  documents,
  isLoading = false,
  onCreateDocument,
}: RecentDocumentsProps) {
  return (
    <Card className="min-w-0 shadow-none">
      <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
        <div className="min-w-0 space-y-1">
          <CardTitle className="text-base font-semibold">
            Recent Documents
          </CardTitle>

          <CardDescription className="text-sm">
            Continue working on your documents.
          </CardDescription>
        </div>

        <Button
          asChild
          variant="ghost"
          size="sm"
          className="h-9 shrink-0 gap-1.5"
        >
          <Link href="/documents">
            View all
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </Button>
      </CardHeader>

      <CardContent className="space-y-1">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="flex min-w-0 items-center gap-3 rounded-md px-3 py-3"
            >
              <Skeleton className="size-10 shrink-0 rounded-md" />

              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-2/3 max-w-full" />
                <Skeleton className="h-3 w-1/2 max-w-full" />
              </div>

              <Skeleton className="size-8 shrink-0 rounded-md" />
            </div>
          ))
        ) : documents.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <div className="flex size-11 items-center justify-center rounded-lg bg-muted">
              <FileText
                aria-hidden="true"
                className="size-5 text-muted-foreground"
              />
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium">
                No documents yet
              </p>

              <p className="text-sm text-muted-foreground">
                Create a document to get started.
              </p>
            </div>

            {onCreateDocument && (
              <Button
                type="button"
                size="sm"
                onClick={onCreateDocument}
                className="mt-1 gap-2"
              >
                <Plus aria-hidden="true" className="size-4" />
                Create document
              </Button>
            )}
          </div>
        ) : (
          documents.map((document) => (
            <div
              key={document.id}
              className="group flex min-w-0 items-center gap-3 rounded-md px-3 py-3 transition-colors hover:bg-muted/60"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-background">
                <FileText
                  aria-hidden="true"
                  className="size-5 text-muted-foreground"
                />
              </div>

              <Link
                href={`/documents/${document.id}`}
                className="min-w-0 flex-1 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <p className="truncate text-sm font-medium">
                  {document.title}
                </p>

                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {document.workspaceName}
                  {" · "}
                  {formatUpdatedAt(document.updatedAt)}
                </p>
              </Link>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-9 shrink-0 text-muted-foreground"
                    aria-label={`Actions for ${document.title}`}
                  >
                    <MoreHorizontal
                      aria-hidden="true"
                      className="size-4"
                    />
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link href={`/documents/${document.id}`}>
                      Open document
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

function formatUpdatedAt(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Recently updated";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
