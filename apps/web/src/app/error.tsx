
"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("Synapse Workspace error:", error);
  }, [error]);

  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="flex w-full max-w-md flex-col items-center text-center">
        {/* Icon */}
        <div className="mb-6 flex size-16 items-center justify-center rounded-xl border border-border bg-muted">
          <AlertTriangle
            aria-hidden="true"
            className="size-8 text-destructive"
          />
        </div>

        {/* Heading */}
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Something went wrong
        </h1>

        {/* Description */}
        <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
          An unexpected error occurred. Please try again. If the problem
          continues, try refreshing the page.
        </p>

        {/* Retry action */}
        <Button
          type="button"
          onClick={reset}
          className="mt-6 h-10 gap-2"
        >
          <RotateCcw aria-hidden="true" className="size-4" />
          Try again
        </Button>
      </div>
    </main>
  );
}
