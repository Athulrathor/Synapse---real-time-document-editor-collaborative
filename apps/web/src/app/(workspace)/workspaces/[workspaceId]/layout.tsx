
import type { ReactNode } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { WorkspacesSidebar } from "@/components/layout/sidebars/workspaces-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { WorkspaceRouteBreadcrumbs } from "@/components/shared/workspace-route-breadcrumbs";

interface WorkspaceLayoutProps {
  children: ReactNode;
}

export default function WorkspaceLayout({
  children,
}: WorkspaceLayoutProps) {
  return (
    <ProtectedRoute>
      <TooltipProvider>
        <SidebarProvider className="flex h-svh min-h-0 flex-col overflow-hidden bg-background text-foreground">
          <AppHeader />

          <div className="flex min-h-0 flex-1 overflow-hidden">
            <WorkspacesSidebar />

            <SidebarInset className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
              {/* Breadcrumbs */}
              <div className="shrink-0 bg-background px-4 py-3 sm:px-6 lg:px-8">
                <div className="mx-auto w-full max-w-[1600px]">
                  <WorkspaceRouteBreadcrumbs />
                </div>
              </div>

              {/* Page content */}
              <main className="min-h-0 flex-1 overflow-y-auto workspace-scrollbar">
                <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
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
