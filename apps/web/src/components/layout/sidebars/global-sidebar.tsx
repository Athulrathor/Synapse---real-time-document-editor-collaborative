
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  MessagesSquare,
  Mail,
  Settings2,
  Plus,
  X,
} from "lucide-react";

import Synapse from "../../../../public/Synapse.svg";

import { useAuthStore } from "@/stores/auth-store-ui";
import { env } from "@/libs/env";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CreateWorkspaceDialog } from "@/components/workspace/create-workspace-dialog";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";

const menu = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Workspaces",
    href: "/workspace",
    icon: FolderKanban,
  },
  {
    label: "Discussions",
    href: "/discussions",
    icon: MessagesSquare,
  },
  {
    label: "Invitations",
    href: "/invitations",
    icon: Mail,
  },
];

export function GlobalSidebar() {
  const [openWorkspaceDialog, setOpenWorkspaceDialog] = useState(false);

  const pathname = usePathname();
  const { state, toggleSidebar, isMobile } = useSidebar();
  const user = useAuthStore((state) => state.user);

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "U";

  const isActiveRoute = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const handleNavigation = () => {
    if (isMobile) {
      toggleSidebar();
    } else if (state === "expanded") {
      toggleSidebar();
    }
  };

  return (
    <>
      <Sidebar collapsible="icon" variant="sidebar" className="h-svh">
        <SidebarHeader className="border-b border-sidebar-border px-3 py-3 sm:hidden">
          <SidebarMenu>
            <SidebarMenuItem className="flex h-10 items-center gap-2">
              <SidebarMenuButton
                asChild
                size="lg"
                tooltip="Synapse Workspace"
                className="min-w-0 flex-1"
              >
                <Link href="/dashboard">
                  <Image
                    src={Synapse}
                    alt="Synapse"
                    width={36}
                    height={36}
                    priority
                    className="size-8 shrink-0 rounded-lg"
                  />
                  <span className="truncate text-base font-semibold tracking-tight">
                    Synapse
                  </span>
                </Link>
              </SidebarMenuButton>

              <Button
                variant="ghost"
                size="icon-sm"
                onClick={toggleSidebar}
                aria-label="Close sidebar"
                className="shrink-0"
              >
                <X className="size-4" />
              </Button>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent className="gap-0 px-3 py-4 sm:pt-20">
          <SidebarMenu className="gap-1.5">
            {menu.map(({ label, href, icon: Icon }) => {
              const isActive = isActiveRoute(href);

              return (
                <SidebarMenuItem key={href}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive}
                    tooltip={label}
                    className={
                      isActive
                        ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground data-[active=true]:bg-primary data-[active=true]:text-primary-foreground"
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    }
                  >
                    <Link
                      href={href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={handleNavigation}
                    >
                      <Icon className="size-4 shrink-0" />
                      <span className={`${state !== "expanded" ? "md:hidden" : ""}`}>{label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>

          <div className="mt-auto pt-6">
            <Button
              variant="outline"
              className="w-full justify-start gap-2 group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0"
              onClick={() => setOpenWorkspaceDialog(true)}
            >
              <Plus className="size-4 shrink-0" />
              <span className="truncate group-data-[collapsible=icon]:hidden">
                Create workspace
              </span>
            </Button>
          </div>
        </SidebarContent>

        <SidebarFooter className="border-t border-sidebar-border p-2">
          <SidebarMenu className="gap-1">
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Settings">
                <Link href="/settings/profile">
                  <Settings2 className="size-4 shrink-0" />
                  <span className={`${state !== "expanded" ? "md:hidden" : ""}`}>Settings</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                size="lg"
                tooltip={user?.name || "My account"}
                className="rounded-lg"
              >
                <Link href="/settings/profile">
                  <Avatar className="size-8 shrink-0">
                    {user?.avatar?.path && (
                      <AvatarImage
                        src={`${env.urls.ImagekitUrl}/${user.avatar.path}`}
                        alt={user.name || "Profile picture"}
                      />
                    )}

                    <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                      {initials}
                    </AvatarFallback>
                  </Avatar>

                  <span className={`truncate grid min-w-0 text-left leading-tight ${state === "collapsed" && "hidden"}`}>
                    <span className="truncate text-sm font-medium">
                      {user?.name || "My account"}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {user?.email || ""}
                    </span>
                  </span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>

        <SidebarRail />
      </Sidebar>

      {openWorkspaceDialog && (
        <CreateWorkspaceDialog
          close={() => setOpenWorkspaceDialog(false)}
        />
      )}
    </>
  );
}
