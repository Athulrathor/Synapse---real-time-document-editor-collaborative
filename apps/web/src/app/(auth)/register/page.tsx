"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LoaderCircle, UserRound } from "lucide-react";

import { authService } from "@/apis/auth-api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const MAX_AVATAR_SIZE = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

type RegistrationState = "idle" | "submitting" | "success";

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  return "We couldn't create your account. Please try again.";
}

export default function RegisterPage() {
  const router = useRouter();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<string | null>(null);
  const submittingRef = useRef(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<RegistrationState>("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (previewRef.current) {
        URL.revokeObjectURL(previewRef.current);
      }
    };
  }, []);

  function clearPreview() {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }

    setPreview(null);
  }

  function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    setError("");
    setAvatar(null);
    clearPreview();

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Choose a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_AVATAR_SIZE) {
      setError("Your avatar must be 2 MB or smaller.");
      event.target.value = "";
      return;
    }

    const objectUrl = URL.createObjectURL(file);

    previewRef.current = objectUrl;
    setPreview(objectUrl);
    setAvatar(file);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submittingRef.current || status === "success") return;

    setError("");

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedName) {
      setError("Please enter your full name.");
      return;
    }

    if (!normalizedEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (password.length > 128) {
      setError("Your password cannot exceed 128 characters.");
      return;
    }

    if (!avatar) {
      setError("Please choose an avatar image.");
      return;
    }

    submittingRef.current = true;
    setStatus("submitting");

    try {
      const formData = new FormData();

      formData.append("name", normalizedName);
      formData.append("email", normalizedEmail);
      formData.append("password", password);
      formData.append("avatar", avatar);

      await authService.register(formData);

      setStatus("success");

      // Verification token is delivered through the email.
      router.replace("/verify/email");
    } catch (err: unknown) {
      setStatus("idle");
      setError(getErrorMessage(err));
      submittingRef.current = false;
    }
  }

  const isSubmitting = status === "submitting";
  const isDisabled = isSubmitting || status === "success";

  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-background text-foreground">
      <section className="flex min-h-svh w-full flex-col justify-center px-5 py-8 sm:min-h-0 sm:max-w-md sm:rounded-xl sm:border sm:bg-card sm:px-8 sm:py-8">
        {/* Header */}
        <header className="mb-7 space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Create your Synapse account
          </h1>

          <p className="text-sm leading-6 text-muted-foreground">
            Create an account to start collaborating.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Avatar */}
          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              disabled={isDisabled}
              onClick={() => fileInputRef.current?.click()}
              className="group relative flex size-24 items-center justify-center overflow-hidden rounded-full border bg-muted text-muted-foreground transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-60"
              aria-label="Choose avatar image"
            >
              {preview ? (
                <Image
                  src={preview}
                  alt="Selected avatar preview"
                  width={96}
                  height={96}
                  unoptimized
                  className="size-full object-cover"
                />
              ) : (
                <UserRound className="size-9" />
              )}
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleAvatarChange}
              className="sr-only"
              aria-label="Avatar image file"
              disabled={isDisabled}
            />

            <div className="text-center">
              <p className="text-sm font-medium">Profile picture</p>
              <p className="mt-1 text-xs text-muted-foreground">
                JPG, PNG, or WebP · Maximum 2 MB
              </p>
            </div>
          </div>

          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              autoComplete="name"
              required
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={isDisabled}
              placeholder="Your full name"
              className="h-11 text-base sm:text-sm"
            />
          </div>

          {/* Email */}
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
              disabled={isDisabled}
              placeholder="you@example.com"
              className="h-11 text-base sm:text-sm"
            />
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>

            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={isDisabled}
                placeholder="Create a password"
                className="h-11 pr-11 text-base sm:text-sm"
              />

              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((current) => !current)}
                disabled={isDisabled}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>

            <p className="text-xs text-muted-foreground">
              Use at least 8 characters.
            </p>
          </div>

          {/* Feedback */}
          {error && (
            <div
              role="alert"
              className="rounded-md border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive"
            >
              {error}
            </div>
          )}

          {/* Submit */}
          <Button type="submit" className="h-11 w-full" disabled={isDisabled}>
            {isSubmitting ? (
              <>
                <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />
                Creating account...
              </>
            ) : status === "success" ? (
              "Account created"
            ) : (
              "Create account"
            )}
          </Button>

          <p className="text-center text-xs leading-5 text-muted-foreground">
            By registering, you agree to use your account responsibly.
          </p>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </section>
    </div>
  );
}
