
"use client";

import Link from "next/link";
import {
  FilePlus2,
  FolderOpen,
  Users,
  Clock3,
  ArrowRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface QuickActionsProps {
  onCreateDocument?: () => void;
}

const actions = [
  {
    title: "My Documents",
    description: "Manage your documents",
    href: "/documents",
    icon: FolderOpen,
  },
  {
    title: "Shared with Me",
    description: "Access shared documents",
    href: "/shared",
    icon: Users,
  },
  {
    title: "Recent Documents",
    description: "Continue your recent work",
    href: "/recent",
    icon: Clock3,
  },
];

export function QuickActions({
  onCreateDocument,
}: QuickActionsProps) {
  return (
    <Card className="min-w-0 shadow-none">
      <CardHeader className="gap-1">
        <CardTitle className="text-base font-semibold">
          Quick Actions
        </CardTitle>

        <CardDescription className="text-sm">
          Jump back into your work.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3">
        <Button
          type="button"
          onClick={onCreateDocument}
          className="h-10 w-full justify-start gap-2"
        >
          <FilePlus2 aria-hidden="true" className="size-4" />
          Create new document
        </Button>

        <div className="space-y-1">
          {actions.map((action) => {
            const Icon = action.icon;

            return (
              <Button
                key={action.href}
                asChild
                variant="ghost"
                className="h-auto min-h-14 w-full justify-between gap-3 px-3 py-2.5 text-left hover:bg-muted"
              >
                <Link href={action.href}>
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted">
                      <Icon
                        aria-hidden="true"
                        className="size-4 text-muted-foreground"
                      />
                    </span>

                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">
                        {action.title}
                      </span>

                      <span className="block truncate text-xs text-muted-foreground">
                        {action.description}
                      </span>
                    </span>
                  </span>

                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground"
                  />
                </Link>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
