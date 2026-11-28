
"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, LoaderCircle, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function GoogleCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const status = searchParams.get("status");
  const reason = searchParams.get("reason");

  const handledRef = useRef(false);

  useEffect(() => {
    if (handledRef.current) return;

    if (status !== "success" && status !== "error") return;

    handledRef.current = true;

    // This page is opened inside the Google OAuth popup.
    if (window.opener && !window.opener.closed) {
      window.opener.postMessage(
        {
          type:
            status === "success"
              ? "GOOGLE_OAUTH_SUCCESS"
              : "GOOGLE_OAUTH_ERROR",
          reason,
        },
        window.location.origin,
      );

      window.close();
      return;
    }

    // Fallback when the callback page is opened directly.
    if (status === "success") {
      router.replace("/");
    }
  }, [status, reason, router]);

  const message =
    reason === "google_account_link_required"
      ? "An account with this email already exists. Please sign in using your existing method."
      : "Google sign-in failed. Please try again.";

  if (status === "error") {
    return (
      <main className="flex min-h-svh items-center justify-center bg-background px-4 py-10">
        <section
          role="alert"
          className="w-full max-w-md space-y-5 rounded-xl border bg-card p-6 text-center sm:p-8"
        >
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10">
            <XCircle className="size-6 text-destructive" />
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-semibold tracking-tight">
              Google sign-in failed
            </h1>

            <p className="text-sm leading-6 text-muted-foreground">
              {message}
            </p>
          </div>

          <Button
            type="button"
            className="w-full"
            onClick={() => router.replace("/login")}
          >
            Back to login
          </Button>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-4 py-10">
      <div className="flex flex-col items-center gap-3 text-center">
        {status === "success" ? (
          <CheckCircle2 className="size-8 text-primary" />
        ) : (
          <LoaderCircle className="size-8 animate-spin text-muted-foreground motion-reduce:animate-none" />
        )}

        <p className="text-sm text-muted-foreground">
          {status === "success"
            ? "Sign-in successful. Returning to Synapse..."
            : "Completing Google sign-in..."}
        </p>
      </div>
    </main>
  );
}
