
"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useAuthStore } from "@/stores/auth-store-ui";
import { WorkspaceLoadingScreen } from "../animations/loading-main";

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const router = useRouter();
  const status = useAuthStore((state) => state.status);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return <WorkspaceLoadingScreen />;
  }

  if (status === "unavailable") {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background px-4">
        <div className="max-w-md text-center">
          <h2 className="text-xl font-semibold">
            Unable to connect
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            We couldn&apos;t verify your session. Please check your connection and try again.
          </p>
          <button
            type="button"
            onClick={() => useAuthStore.getState().initializeAuth()}
            className="mt-6 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  return <>{children}</>;
}
