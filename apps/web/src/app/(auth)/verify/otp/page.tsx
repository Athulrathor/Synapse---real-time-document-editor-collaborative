
"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, LoaderCircle, ShieldCheck } from "lucide-react";

import { authService } from "@/apis/auth-api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function VerifyOtpPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const submittingRef = useRef(false);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submittingRef.current) return;

    setError("");
    setSuccess("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Enter the email address associated with your account.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Enter the six-digit code from your email.");
      return;
    }

    submittingRef.current = true;
    setLoading(true);

    try {
      const result = (await authService.verifyPasswordResetOtp({
        email: normalizedEmail,
        otp,
      })) as { resetToken: string };

      if (!result?.resetToken) {
        throw new Error(
          "The verification response did not contain a reset token. Please try again.",
        );
      }

      // Keep sensitive reset credentials out of the URL.
      sessionStorage.setItem(
        "synapse-password-reset-token",
        result.resetToken,
      );

      sessionStorage.setItem(
        "synapse-password-reset-email",
        normalizedEmail,
      );

      setSuccess("Code verified. Redirecting you to reset your password...");

      redirectTimerRef.current = setTimeout(() => {
        router.replace("/reset-password");
      }, 900);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "We couldn't verify the code. Please try again.",
      );

      submittingRef.current = false;
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-10 text-foreground">
      <section className="w-full max-w-md rounded-xl border bg-card p-6 sm:p-8">
        {/* Header */}
        <div className="space-y-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10">
            <ShieldCheck className="size-6 text-primary" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight">
              Verify reset code
            </h1>

            <p className="text-sm leading-6 text-muted-foreground">
              Enter the email address and six-digit code you received.
              The code expires after five minutes.
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email">Email address</Label>

            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={loading}
              placeholder="you@example.com"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="otp">Six-digit code</Label>

            <Input
              id="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              maxLength={6}
              pattern="[0-9]{6}"
              value={otp}
              onChange={(event) =>
                setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
              }
              disabled={loading}
              placeholder="000000"
              className="h-12 text-center text-lg tracking-[0.35em]"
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

          {success && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-md border border-emerald-600/20 bg-emerald-600/5 p-3 text-sm text-emerald-600"
            >
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
              <p className="leading-5">{success}</p>
            </div>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={loading || !!success}
          >
            {loading ? (
              <>
                <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />
                Verifying code...
              </>
            ) : (
              "Verify code"
            )}
          </Button>
        </form>

        {/* Links */}
        <div className="mt-6 flex flex-col gap-3 text-center text-sm">
          <Link
            href={`/forgot-password?email=${encodeURIComponent(email.trim())}`}
            className="font-medium text-primary hover:underline"
          >
            Request another reset code
          </Link>

          <Link
            href="/login"
            className="text-muted-foreground hover:text-foreground"
          >
            Return to sign in
          </Link>
        </div>
      </section>
    </div>
  );
}
