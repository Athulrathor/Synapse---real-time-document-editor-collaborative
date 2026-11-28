
import type { ReactNode } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { SettingsSidebar } from "@/components/layout/sidebars/settings-sidebar";
import { SettingsRouteBreadcrumbs } from "@/components/shared/settings-route-breadcrumbs";

import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

interface SettingsLayoutProps {
  children: ReactNode;
}

export default function SettingsLayout({
  children,
}: SettingsLayoutProps) {
  return (
    <ProtectedRoute>
      <TooltipProvider>
        <SidebarProvider className="flex h-svh min-h-0 flex-col overflow-hidden bg-background text-foreground">
          <AppHeader />

          <div className="flex min-h-0 flex-1 overflow-hidden">
            <SettingsSidebar />

            <SidebarInset className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
              <SettingsRouteBreadcrumbs />

              <main className="workspace-scrollbar min-h-0 flex-1 overflow-y-auto">
                <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                  {children}
                </div>
              </main>
            </SidebarInset>
          </div>
        </SidebarProvider>
      </TooltipProvider>
    </ProtectedRoute>
  );
}
