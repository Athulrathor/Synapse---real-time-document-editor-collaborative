"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, LoaderCircle, Mail } from "lucide-react";

import { authService } from "@/apis/auth-api";
import { Button } from "@/components/ui/button";

type VerificationStatus = "checking" | "loading" | "success" | "error";

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  return "We couldn't verify your email. Please try again.";
}

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get("token")?.trim() ?? "";

  const [status, setStatus] = useState<VerificationStatus>("checking");
  const [message, setMessage] = useState("Verifying your email address...");
  const [attempt, setAttempt] = useState(0);

  const verificationRequestRef = useRef<{
    key: string;
    promise: ReturnType<typeof authService.verifyEmail>;
  } | null>(null);

  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    const requestKey = `${token}:${attempt}`;

    // Reuse an in-flight request during Strict Mode effect re-runs.
    if (verificationRequestRef.current?.key !== requestKey) {
      verificationRequestRef.current = {
        key: requestKey,
        promise: authService.verifyEmail({ token }),
      };
    }

    async function verifyEmail() {
      try {
        await verificationRequestRef.current!.promise;

        if (cancelled) return;

        setStatus("success");
        setMessage(
          "Your email has been verified successfully. Redirecting you to sign in...",
        );

        redirectTimerRef.current = setTimeout(() => {
          if (!cancelled) {
            router.replace("/login?verified=1");
          }
        }, 1500);
      } catch (error: unknown) {
        if (cancelled) return;

        setStatus("error");
        setMessage(getErrorMessage(error));
      }
    }

    void verifyEmail();

    return () => {
      cancelled = true;

      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
        redirectTimerRef.current = null;
      }
    };
  }, [token, attempt, router]);

  function retryVerification() {
    if (!token || status === "loading" || status === "success") {
      return;
    }

    setStatus("loading");
    setMessage("Verifying your email address...");
    setAttempt((current) => current + 1);
  }

  if (!token) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center bg-background text-foreground">
        <section className="flex min-h-svh w-full flex-col justify-center px-5 py-8 text-center sm:min-h-0 sm:max-w-md sm:rounded-xl sm:border sm:bg-card sm:px-8 sm:py-8">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10">
            <Mail className="size-6 text-primary" />
          </div>

          <h1 className="mt-5 text-2xl font-semibold tracking-tight">
            Check your email
          </h1>

          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            If your registration was successful, we&apos;ve queued a
            verification email for your address. Open that email and follow its
            verification link to activate your account.
          </p>

          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            Check your spam folder if the email doesn&apos;t arrive. The link
            may expire, so use the latest verification email you received.
          </p>

          <div className="mt-7 flex flex-col gap-3">
            <Button asChild className="h-11 w-full">
              <Link href="/login">Go to sign in</Link>
            </Button>

            <Button asChild variant="outline" className="h-11 w-full">
              <Link href="/register">Back to registration</Link>
            </Button>
          </div>
        </section>
      </div>
    );
  }

  const isLoading = status === "loading" || status === "checking";
  const isSuccess = status === "success";
  const isError = status === "error";

  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-background text-foreground">
      <section className="flex min-h-svh w-full flex-col justify-center px-5 py-8 text-center sm:min-h-0 sm:max-w-md sm:rounded-xl sm:border sm:bg-card sm:px-8 sm:py-8">
        <div
          className={`mx-auto flex size-14 items-center justify-center rounded-full ${
            isSuccess
              ? "bg-emerald-500/10 text-emerald-600"
              : isError
                ? "bg-destructive/10 text-destructive"
                : "bg-primary/10 text-primary"
          }`}
          aria-hidden="true"
        >
          {isSuccess ? (
            <CheckCircle2 className="size-6" />
          ) : isError ? (
            <AlertCircle className="size-6" />
          ) : (
            <Mail className="size-6" />
          )}
        </div>

        <h1 className="mt-5 text-2xl font-semibold tracking-tight">
          {isSuccess
            ? "Email verified"
            : isError
              ? "Verification unsuccessful"
              : "Verifying your email"}
        </h1>

        <p
          role={isError ? "alert" : "status"}
          aria-live="polite"
          className="mt-3 text-sm leading-6 text-muted-foreground"
        >
          {message}
        </p>

        {isLoading && (
          <div className="mt-6 flex justify-center" aria-hidden="true">
            <LoaderCircle className="size-6 animate-spin text-primary motion-reduce:animate-none" />
          </div>
        )}

        {isError && (
          <div className="mt-7 flex flex-col gap-3">
            <Button
              type="button"
              className="h-11 w-full"
              onClick={retryVerification}
            >
              Try verification again
            </Button>

            <Button asChild variant="outline" className="h-11 w-full">
              <Link href="/login">Return to sign in</Link>
            </Button>
          </div>
        )}

        {isSuccess && (
          <Button asChild className="mt-7 h-11 w-full">
            <Link href="/login?verified=1">Continue to sign in</Link>
          </Button>
        )}
      </section>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-svh w-full items-center justify-center bg-background px-5">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" />
            Loading email verification...
          </div>
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
