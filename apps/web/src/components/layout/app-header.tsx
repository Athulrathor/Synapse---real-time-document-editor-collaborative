
"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Menu } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

import { ThemeToggle } from "@/components/theme-toggle";
import { NotificationsMenu } from "@/components/layout/notifications-menu";
import { ProfileMenu } from "@/components/layout/profile-menu";

import { Button } from "@/components/ui/button";
import { useSidebarOptional } from "@/components/ui/sidebar";

import logo from "../../../public/synapse.svg";

export function AppHeader() {
  const sidebar = useSidebarOptional();
  const router = useRouter();
  const pathname = usePathname();

  const isEditorPage =
    pathname.includes("/documents/") &&
    pathname.split("/documents/")[1]?.length > 0;

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-background px-4 sm:px-2">
      <div className="flex min-w-0 items-center gap-3">
        {isEditorPage ? (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
            aria-label="Go back"
          >
            <ArrowLeft className="size-4" />
          </Button>
        ) : sidebar ? (
          <Button
            variant="ghost"
            size="icon"
            onClick={sidebar.toggleSidebar}
            aria-label="Toggle sidebar"
          >
            <Menu className="size-4" />
          </Button>
        ) : null}

        <Link
          href="/dashboard"
          className="flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
        >
          <Image
            src={logo}
            alt="Synapse logo"
            width={36}
            height={36}
            priority
            className="size-8 shrink-0 rounded-lg"
          />

          <span className="truncate text-base font-semibold tracking-tight">
            Synapse
            <h1 className="text-sm text-muted">workspaces</h1>
          </span>
        </Link>
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <NotificationsMenu />
        <ThemeToggle />
        <ProfileMenu />
      </div>
    </header>
  );
}
