
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Settings2,
  UserRound,
  UserCog,
  ShieldCheck,
  Monitor,
  Bell,
  X,
  ArrowLeft,
} from "lucide-react";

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

const settingsMenu = [
  {
    label: "Profile",
    href: "/settings/profile",
    icon: UserRound,
  },
  {
    label: "Account",
    href: "/settings/account",
    icon: UserCog,
  },
  {
    label: "Appearance",
    href: "/settings/appearences",
    icon: Monitor,
  },
  {
    label: "Notifications",
    href: "/settings/notification",
    icon: Bell,
  },
  {
    label: "Security",
    href: "/settings/security",
    icon: ShieldCheck,
  },
];

export function SettingsSidebar() {
  const pathname = usePathname();
  const { state, toggleSidebar, isMobile } = useSidebar();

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
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarHeader className="border-b border-sidebar-border px-3 py-3 sm:hidden">
        <SidebarMenu>
          <SidebarMenuItem className="flex h-10 items-center gap-2">
            <SidebarMenuButton
              asChild
              size="lg"
              tooltip="Settings"
              className="min-w-0 flex-1"
            >
              <Link href="/settings">
                <Settings2 className="size-5 shrink-0" />
                <span className="truncate text-base font-semibold">
                  Settings
                </span>
              </Link>
            </SidebarMenuButton>

            <SidebarMenuButton
              onClick={toggleSidebar}
              aria-label="Close sidebar"
              className="!size-8 !min-h-8 !min-w-8 shrink-0 justify-center p-0"
            >
              <X className="size-4" />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="gap-0 px-3 py-4 sm:pt-20">
        <SidebarMenu className="gap-1.5">
          {settingsMenu.map(({ label, href, icon: Icon }) => {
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
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              tooltip="Back to Dashboard"
              className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <Link href="/dashboard" onClick={handleNavigation}>
                <ArrowLeft className="size-4 shrink-0" />
                <span className={`${state !== "expanded" ? "md:hidden" : ""}`}>Back to Dashboard</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
