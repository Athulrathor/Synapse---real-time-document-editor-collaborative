
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useAuthStore } from "@/stores/auth-store-ui";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type PasswordFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
  minLength?: number;
};

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  minLength,
}: PasswordFieldProps) {
  return (
    <div className="grid gap-2 md:grid-cols-[200px_minmax(0,1fr)] md:items-center md:gap-6">
      <Label htmlFor={id} className="text-sm font-medium">
        {label}
      </Label>

      <Input
        id={id}
        type="password"
        autoComplete={autoComplete}
        minLength={minLength}
        maxLength={128}
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full text-base sm:max-w-lg sm:text-sm"
      />
    </div>
  );
}

export default function SecuritySettingsPage() {
  const router = useRouter();
  const changePassword = useAuthStore((state) => state.changePassword);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      toast.error("New password must be different.");
      return;
    }

    setIsSubmitting(true);

    try {
      await changePassword(
        currentPassword,
        newPassword,
        confirmPassword,
      );

      toast.success("Password changed successfully. Please log in again.");
      router.replace("/login");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to change password.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Page heading */}
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Security
        </h1>

        <p className="text-sm leading-6 text-muted-foreground">
          Manage your account security and authentication.
        </p>
      </header>

      {/* Change password */}
      <section className="w-full max-w-4xl space-y-6 rounded-lg border bg-card p-4 sm:p-6">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-foreground">
            Change password
          </h2>

          <p className="text-sm leading-6 text-muted-foreground">
            Update your password to keep your account secure.
          </p>
        </div>

        <div className="border-t border-border" />

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-5">
            <PasswordField
              id="currentPassword"
              label="Current password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={setCurrentPassword}
            />

            <PasswordField
              id="newPassword"
              label="New password"
              autoComplete="new-password"
              minLength={6}
              value={newPassword}
              onChange={setNewPassword}
            />

            <PasswordField
              id="confirmPassword"
              label="Confirm new password"
              autoComplete="new-password"
              minLength={6}
              value={confirmPassword}
              onChange={setConfirmPassword}
            />
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
            <Button
              type="submit"
              size="default"
              disabled={isSubmitting}
              className="w-full sm:w-auto"
            >
              {isSubmitting ? "Updating..." : "Update password"}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
