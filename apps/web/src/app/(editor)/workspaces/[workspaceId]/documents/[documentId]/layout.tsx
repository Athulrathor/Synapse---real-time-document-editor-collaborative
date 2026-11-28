
import type { ReactNode } from "react";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { AppHeader } from "@/components/layout/app-header";
import { EditorRouteBreadcrumbs } from "@/components/shared/editor-route-breadcrumbs";

interface EditorLayoutProps {
  children: ReactNode;
}

export default function EditorLayout({ children }: EditorLayoutProps) {
  return (
    <ProtectedRoute>
      <div className="flex h-svh min-h-0 flex-col overflow-hidden bg-background text-foreground">
        <AppHeader />

        <EditorRouteBreadcrumbs />

        <main className="workspace-scrollbar min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
