"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, LoaderCircle, Mail } from "lucide-react";

import { authService } from "@/apis/auth-api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";

export default function ForgotPasswordPage() {
  const submittingRef = useRef(false);

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const router = useRouter();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submittingRef.current) return;

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Please enter your email address.");
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const result = await authService.forgotPassword(normalizedEmail);

      console.log(result);

      setMessage(
        "If an account exists for this email, password-reset instructions will be sent.",
      );

      router.push(
        `/verify/otp?email=${encodeURIComponent(normalizedEmail)}&expireAt=${result ?? null}`,
      );
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to process your request. Please try again.",
      );
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-background text-foreground">
      <section className="flex min-h-svh w-full flex-col justify-center px-5 py-8 sm:min-h-0 sm:max-w-md sm:rounded-xl sm:border sm:bg-card sm:px-8 sm:py-8">
        {/* Header */}
        <header className="mb-8 space-y-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-muted">
            <Mail className="size-6 text-muted-foreground" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight">
              Forgot password?
            </h1>

            <p className="text-sm leading-6 text-muted-foreground">
              Enter your email address and we&apos;ll send you instructions to
              reset your password.
            </p>
          </div>
        </header>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email">Email address</Label>

            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              disabled={loading || Boolean(message)}
              className="h-11 text-base sm:text-sm"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-md border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive"
            >
              {error}
            </div>
          )}

          {message && (
            <div
              role="status"
              className="flex gap-3 rounded-md border border-border bg-muted/50 p-3"
            >
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />

              <p className="text-sm leading-5 text-foreground">{message}</p>
            </div>
          )}

          <Button
            type="submit"
            className="h-11 w-full"
            disabled={loading || Boolean(message)}
          >
            {loading ? (
              <>
                <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />
                Sending...
              </>
            ) : message ? (
              "Reset instructions requested"
            ) : (
              "Send reset instructions"
            )}
          </Button>
        </form>

        {/* Footer */}
        <div className="mt-6 border-t pt-5">
          <Link
            href="/login"
            className="flex items-center justify-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back to sign in
          </Link>
        </div>
      </section>
    </div>
  );
}
