"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
} from "lucide-react";

import { authService } from "@/apis/auth-api";
import type { ResetPasswordInput } from "@/types/auth.type";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const RESET_TOKEN_KEY = "synapse-password-reset-token";

function subscribeToResetToken(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getResetTokenSnapshot() {
  return sessionStorage.getItem(RESET_TOKEN_KEY);
}

function getServerResetTokenSnapshot() {
  return undefined;
}

export default function ResetPasswordPage() {
  const router = useRouter();

  const submittingRef = useRef(false);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetToken = useSyncExternalStore(
    subscribeToResetToken,
    getResetTokenSnapshot,
    getServerResetTokenSnapshot,
  );

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submittingRef.current || !resetToken || success) return;

    setError("");

    if (newPassword.length < 8) {
      setError("Your new password must contain at least 8 characters.");
      return;
    }

    if (newPassword.length > 128) {
      setError("Your password cannot exceed 128 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    submittingRef.current = true;
    setLoading(true);

    try {
      const input: ResetPasswordInput = {
        resetToken,
        newPassword,
        confirmPassword,
      };

      await authService.resetPassword(input);

      // Remove credentials immediately after successful use.
      sessionStorage.removeItem("synapse-password-reset-token");
      sessionStorage.removeItem("synapse-password-reset-email");

      setSuccess(true);

      redirectTimerRef.current = setTimeout(() => {
        router.replace("/login?passwordReset=success");
      }, 1500);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "We couldn't reset your password. Please try again.",
      );
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  }

  if (resetToken === undefined) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center bg-background px-5 text-foreground">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" />
          Checking your reset session...
        </div>
      </div>
    );
  }

  if (!resetToken && !success) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center bg-background text-foreground">
        <section className="flex min-h-svh w-full flex-col items-center justify-center px-5 py-8 text-center sm:min-h-0 sm:max-w-md sm:rounded-xl sm:border sm:bg-card sm:px-8 sm:py-8">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-muted">
            <LockKeyhole className="size-6 text-muted-foreground" />
          </div>

          <h1 className="mt-5 text-2xl font-semibold tracking-tight">
            Reset session expired
          </h1>

          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Your reset token is missing from this browser tab. Verify your code
            again or request a new password-reset code.
          </p>

          <Button asChild className="mt-6 h-11 w-full">
            <Link href="/forgot-password">Request a new code</Link>
          </Button>
        </section>
      </div>
    );
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-background text-foreground">
      <section className="flex min-h-svh w-full flex-col justify-center px-5 py-8 sm:min-h-0 sm:max-w-md sm:rounded-xl sm:border sm:bg-card sm:px-8 sm:py-8">
        {/* Header */}
        <div className="space-y-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10">
            <LockKeyhole className="size-6 text-primary" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight">
              Create a new password
            </h1>

            <p className="text-sm leading-6 text-muted-foreground">
              Choose a strong password you haven&apos;t used for this account
              before.
            </p>
          </div>
        </div>

        {success ? (
          <div
            role="status"
            className="mt-7 flex items-start gap-3 rounded-md border border-emerald-600/20 bg-emerald-600/5 p-4"
          >
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />

            <div className="space-y-1">
              <p className="text-sm font-medium text-emerald-600">
                Password reset successful
              </p>

              <p className="text-sm leading-5 text-muted-foreground">
                Your password has been updated. Redirecting you to sign in...
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="newPassword">New password</Label>

              <div className="relative">
                <Input
                  id="newPassword"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={128}
                  required
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  disabled={loading}
                  placeholder="Enter new password"
                  className="h-11 pr-11 text-base sm:text-sm"
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((current) => !current)}
                  disabled={loading}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm new password</Label>

              <Input
                id="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                disabled={loading}
                placeholder="Confirm new password"
                className="h-11 text-base sm:text-sm"
              />
            </div>

            <p className="text-xs text-muted-foreground">
              Use at least 8 characters and no more than 128 characters.
            </p>

            {error && (
              <div
                role="alert"
                className="rounded-md border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive"
              >
                {error}
              </div>
            )}

            <Button type="submit" className="h-11 w-full" disabled={loading}>
              {loading ? (
                <>
                  <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />
                  Resetting password...
                </>
              ) : (
                "Reset password"
              )}
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Remembered your password?{" "}
          <Link
            href="/login"
            className="font-medium text-primary hover:underline"
          >
            Sign in
          </Link>
        </p>
      </section>
    </div>
  );
}
