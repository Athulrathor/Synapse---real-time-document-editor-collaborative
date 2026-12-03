"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeClosed, LoaderCircle } from "lucide-react";

import Synapse from "../../../../public/logo.svg";

import { refreshAccessToken } from "@/apis/api-client";
import { useAuthStore } from "@/stores/auth-store-ui";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { env } from "@/libs/env";

function getErrorMessage(data: unknown): string {
  if (typeof data === "string") {
    return data;
  }

  if (data && typeof data === "object") {
    const response = data as {
      message?: unknown;
      error?: unknown;
    };

    if (typeof response.message === "string") {
      return response.message;
    }

    if (response.error && typeof response.error === "object") {
      const nested = response.error as { message?: unknown };

      if (typeof nested.message === "string") {
        return nested.message;
      }
    }
  }

  return "Something went wrong. Please try again.";
}

export default function LoginPage() {
  const router = useRouter();

  const login = useAuthStore((state) => state.login);
  const setSession = useAuthStore((state) => state.setSession);

  const popupRef = useRef<Window | null>(null);
  const oauthProcessingRef = useRef(false);
  const submittingRef = useRef(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthProcessing, setOauthProcessing] = useState(false);
  const [error, setError] = useState("");

  // function handleGoogleLogin() {
  //   if (loading || oauthProcessingRef.current) return;

  //   setError("");

  //   const apiUrl = env.urls.apiUrl;

  //   if (!apiUrl) {
  //     setError("Authentication service is not configured.");
  //     return;
  //   }

  //   const popupUrl = `${apiUrl.replace(/\/$/, "")}/auth/google`;

  //   const popup = window.open(
  //     popupUrl,
  //     "synapse-google-login",
  //     "width=500,height=650,popup=yes",
  //   );

  //   if (!popup) {
  //     setError("Please allow popups to sign in with Google.");
  //     return;
  //   }

  //   popupRef.current = popup;
  // }

  function handleGoogleLogin() {
    if (loading || oauthProcessingRef.current) return;

    setError("");

    const apiUrl = env.urls.apiUrl;

    if (!apiUrl) {
      setError("Authentication service is not configured.");
      return;
    }

    window.location.assign(`${apiUrl.replace(/\/$/, "")}/auth/google`);
  }

  useEffect(() => {
    async function handleMessage(event: MessageEvent) {
      // Accept messages only from our frontend origin and expected popup.
      if (event.origin !== window.location.origin) return;
      if (event.source !== popupRef.current) return;

      if (event.data?.type === "GOOGLE_OAUTH_ERROR") {
        popupRef.current = null;
        setError("Google sign-in failed. Please try again.");
        return;
      }

      if (event.data?.type !== "GOOGLE_OAUTH_SUCCESS") return;

      if (oauthProcessingRef.current) return;

      oauthProcessingRef.current = true;
      setOauthProcessing(true);
      popupRef.current = null;

      setLoading(true);
      setError("");

      try {
        // The backend callback has already set the refresh cookie.
        const response = await refreshAccessToken();

        if (!response?.accessToken || !response?.user) {
          throw new Error("The server returned an invalid session.");
        }

        setSession(response.user, response.accessToken);

        router.replace("/");
      } catch {
        setError("Unable to complete Google sign-in. Please try again.");
      } finally {
        oauthProcessingRef.current = false;
        setOauthProcessing(false);
        setLoading(false);
      }
    }

    window.addEventListener("message", handleMessage);

    return () => {
      window.removeEventListener("message", handleMessage);
      popupRef.current = null;
    };
  }, [router, setSession]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submittingRef.current || loading) return;

    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    submittingRef.current = true;
    setLoading(true);

    try {
      await login(normalizedEmail, password);

      router.replace("/");
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  }

  return (
    <div className="flex w-full items-center justify-center bg-background text-foreground">
      <section className="flex w-full flex-col justify-center sm:min-h-0 sm:max-w-md sm:rounded-xl sm:border sm:bg-card sm:px-6 sm:py-6">
        {/* Header */}
        <header className="mb-6 space-y-3 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-xl bg-muted">
            <Image
              src={Synapse}
              alt="Synapse"
              priority
              className="size-10 object-contain"
            />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight">
              Welcome to Synapse
            </h1>

            <p className="text-sm leading-6 text-muted-foreground">
              Sign in to continue to your workspace.
            </p>
          </div>
        </header>

        {/* Login form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-1">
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
              disabled={loading}
              className="h-11 text-base sm:text-sm"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="password">Password</Label>

            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                disabled={loading}
                className="h-11 pr-11 text-base sm:text-sm"
              />

              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                disabled={loading}
              >
                {showPassword ? (
                  <EyeClosed className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>

            <div className="text-right">
              <Link
                href="/forget/password"
                className="text-sm font-medium text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-md border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive"
            >
              {error}
            </div>
          )}

          <Button type="submit" className="h-11 w-full" disabled={loading}>
            {loading && !oauthProcessing ? (
              <>
                <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />
                Signing in...
              </>
            ) : (
              "Sign in"
            )}
          </Button>
        </form>

        {/* Divider */}
        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs font-medium text-muted-foreground">
            OR CONTINUE WITH
          </span>
          <div className="h-px flex-1 bg-border" />
        </div>

        {/* Google login */}
        <Button
          type="button"
          variant="outline"
          className="h-11 w-full"
          onClick={handleGoogleLogin}
          disabled={loading}
        >
          <svg aria-hidden="true" viewBox="0 0 48 48" className="size-5">
            <path
              fill="#EA4335"
              d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.5 5.4 2.5 13.3l7.8 6.1C12.2 13.6 17.6 9.5 24 9.5Z"
            />
            <path
              fill="#4285F4"
              d="M46.1 24.5c0-1.6-.2-3.2-.5-4.7H24v9h12.4c-.6 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-16.9Z"
            />
            <path
              fill="#FBBC05"
              d="M10.3 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.8-6.1C.9 16.8 0 20.3 0 24s.9 7.2 2.5 10.7l7.8-6.1Z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.2 0 11.5-2 15.3-6.6l-7.4-5.7c-2 1.4-4.6 2.3-7.9 2.3-6.4 0-11.8-4.1-13.7-9.9l-7.8 6.1C6.5 42.6 14.6 48 24 48Z"
            />
          </svg>
          Continue with Google
        </Button>

        {/* Register link */}
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Create account
          </Link>
        </p>
      </section>
    </div>
  );
}
