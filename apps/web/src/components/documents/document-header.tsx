
"use client";

import Link from "next/link";
import {
  ChevronRight,
  FileText,
  MoreHorizontal,
  Share2,
  Star,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Collaborator {
  id: string;
  name: string;
  avatar?: string | null;
}

interface DocumentHeaderProps {
  workspaceName: string;
  workspaceId: string;
  documentTitle: string;
  isFavorite: boolean;
  collaborators?: Collaborator[];
  onShare?: () => void;
  onToggleFavorite?: () => void;
  onRestore?: () => void;
  onMoveToTrash?: () => void;
}

export function DocumentHeader({
  workspaceName,
  workspaceId,
  documentTitle,
  collaborators = [],
  onShare,
  onRestore,
  isFavorite,
  onToggleFavorite,
  onMoveToTrash,
}: DocumentHeaderProps) {
  const visibleCollaborators = collaborators.slice(0, 3);
  const remainingCount = Math.max(collaborators.length - 3, 0);

  return (
    <header className="sticky top-0 z-30 w-full border-b border-border bg-background">
      <div className="mx-auto flex min-h-14 w-full max-w-[1600px] items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <div className="min-w-0 flex-1 overflow-hidden">
          <Breadcrumb>
            <BreadcrumbList className="flex-nowrap gap-1.5 text-xs sm:text-sm">
              <BreadcrumbItem className="hidden sm:flex">
                <BreadcrumbLink asChild>
                  <Link
                    href="/dashboard"
                    className="whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Dashboard
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>

              <BreadcrumbSeparator className="hidden sm:flex">
                <ChevronRight className="size-3.5" />
              </BreadcrumbSeparator>

              <BreadcrumbItem className="hidden min-w-0 sm:flex">
                <BreadcrumbLink asChild>
                  <Link
                    href={`/workspaces/${workspaceId}`}
                    className="max-w-32 truncate text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {workspaceName}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>

              <BreadcrumbSeparator className="hidden sm:flex">
                <ChevronRight className="size-3.5" />
              </BreadcrumbSeparator>

              <BreadcrumbItem className="min-w-0">
                <BreadcrumbPage className="flex min-w-0 items-center gap-1.5 font-medium text-foreground">
                  <FileText className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate">
                    {documentTitle || "Untitled document"}
                  </span>
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        {/* Collaborators */}
        {collaborators.length > 0 && (
          <div className="hidden shrink-0 items-center sm:flex">
            <div className="flex -space-x-2">
              {visibleCollaborators.map((collaborator) => (
                <Avatar
                  key={collaborator.id}
                  className="size-8 border-2 border-background"
                  title={collaborator.name}
                >
                  <AvatarImage
                    src={collaborator.avatar ?? undefined}
                    alt={collaborator.name}
                  />
                  <AvatarFallback className="text-[10px] font-medium">
                    {collaborator.name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              ))}
            </div>

            {remainingCount > 0 && (
              <span className="ml-2 text-xs font-medium text-muted-foreground">
                +{remainingCount}
              </span>
            )}
          </div>
        )}

        {/* Share */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 shrink-0 gap-2 px-3"
          onClick={onShare}
        >
          <Share2 className="size-3.5" />
          <span className="hidden sm:inline">Share</span>
        </Button>

        {/* Favorite */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-9 shrink-0"
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
          aria-pressed={isFavorite}
          title={isFavorite ? "Remove from favorites" : "Add to favorites"}
          onClick={onToggleFavorite}
        >
          <Star
            className={
              isFavorite
                ? "size-4 fill-amber-400 text-amber-500"
                : "size-4 text-muted-foreground"
            }
          />
        </Button>

        {/* Document actions */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-9 shrink-0"
              aria-label="Document actions"
            >
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onSelect={onRestore}>
              <FileText className="mr-2 size-4" />
              Restore
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onSelect={onMoveToTrash}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 size-4" />
              Move to Trash
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
