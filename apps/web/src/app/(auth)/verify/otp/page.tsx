"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  LoaderCircle,
  RefreshCcw,
  ShieldCheck,
} from "lucide-react";

import { authService } from "@/apis/auth-api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function VerifyOtpPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const submittingRef = useRef(false);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [coolTimer, setCoolTimer] = useState(() => {
    const urlExpiry = searchParams.get("expireAt") ?? "";
    const storedExpiry =
      typeof window === "undefined"
        ? ""
        : (window.sessionStorage.getItem("synapse-otp-expires-at") ?? "");
    const expiry = storedExpiry || urlExpiry;

    return expiry && Number.isFinite(new Date(expiry).getTime()) ? expiry : "";
  });
  const [timerNow, setTimerNow] = useState(0);
  const timerReady = timerNow > 0;

  useEffect(() => {
    const interval = setInterval(() => setTimerNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (coolTimer && Number.isFinite(new Date(coolTimer).getTime())) {
      sessionStorage.setItem("synapse-otp-expires-at", coolTimer);
    }
  }, [coolTimer]);

  const reSendIconRotater = useRef<SVGSVGElement | null>(null);

  function formatCountdown(expiresAt: string, now = timerNow): string {
    const remainingMs = Math.max(0, new Date(expiresAt).getTime() - now);

    const totalSeconds = Math.ceil(remainingMs / 1000);

    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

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
      sessionStorage.setItem("synapse-password-reset-token", result.resetToken);

      sessionStorage.setItem("synapse-password-reset-email", normalizedEmail);

      setSuccess("Code verified. Redirecting you to reset your password...");

      router.replace("/reset/password");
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

  const handleReturnToSignIn = () => {
    setEmail("");
    setCoolTimer("");

    router.push("/login");
  };

  async function onResend() {
    if (loading || timeLeft !== "00:00") return;

    const normalizedEmail = email.trim().toLowerCase();

    setLoading(true);
    setError("");

    try {
      const result = await authService.forgotPassword(normalizedEmail);

      const expiry = result as string;

      setCoolTimer(expiry);

      sessionStorage.setItem("synapse-otp-expires-at", expiry);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to process your request. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  const handleResend = async () => {
    if (reSendIconRotater.current) {
      reSendIconRotater.current.style.transform = "rotate(180deg)";
      reSendIconRotater.current.style.transition = "transform 0.3s ease";
    }

    await onResend();
  };

  const timeLeft = coolTimer ? formatCountdown(coolTimer, timerNow) : "00:00";

  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-background text-foreground">
      <section className="flex min-h-svh w-full flex-col justify-center px-5 py-8 sm:min-h-0 sm:max-w-md sm:rounded-xl sm:border sm:bg-card sm:px-8 sm:py-8">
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
              Enter the email address and six-digit code you received. The code
              expires after five minutes.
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
              className="h-11 text-base sm:text-sm"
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

          <div className="flex w-full justify-end items-center">
            <Button
              type="button"
              variant="secondary"
              disabled={!timerReady || loading || timeLeft !== "00:00"}
              onClick={handleResend}
              className="h-9 flex items-center justify-center gap-2 px-4"
            >
              {!timerReady ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <>
                  <RefreshCcw ref={reSendIconRotater} size={14} />
                  {timeLeft !== "00:00" ? timeLeft : "Resend OTP"}
                </>
              )}
            </Button>
          </div>

          <Button
            type="submit"
            className="h-11 w-full"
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
            onClick={handleReturnToSignIn}
            href={"/login"}
            className="text-muted-foreground hover:text-foreground"
          >
            Return to sign in
          </Link>
        </div>
      </section>
    </div>
  );
}
