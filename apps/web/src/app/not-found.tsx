
import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="flex w-full max-w-md flex-col items-center text-center">
        {/* Icon */}
        <div className="mb-6 flex size-16 items-center justify-center rounded-xl border border-border bg-muted">
          <FileQuestion
            aria-hidden="true"
            className="size-8 text-muted-foreground"
          />
        </div>

        {/* Error label */}
        <p className="text-sm font-semibold tracking-wide text-primary">
          404 Error
        </p>

        {/* Heading */}
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Page not found
        </h1>

        {/* Description */}
        <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
          Sorry, we couldn&apos;t find the page you&apos;re looking for.
          It may have been moved or no longer exists.
        </p>

        {/* Action */}
        <Button asChild className="mt-6 h-10 gap-2">
          <Link href="/">
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to home
          </Link>
        </Button>
      </div>
    </main>
  );
}
