
"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Mail, AlertCircle, CheckCircle2 } from "lucide-react";

import { useAuthStore } from "@/stores/auth-store-ui";

import { Button } from "@/components/ui/button";

import {
  useAcceptWorkspaceInvitation,
  useGetWorkspaceInvitationById,
  useRejectWorkspaceInvitation,
} from "@/hooks/use-workspace";

type InvitationAction = "accept" | "reject";

export default function InvitationsPage() {
  const searchParams = useSearchParams();

  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const authStatus = useAuthStore((state) => state.status);

  const [loading, setLoading] = useState<InvitationAction | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = searchParams.get("token");
  const invitationId = searchParams.get("invitationId");

  const acceptMutation = useAcceptWorkspaceInvitation();
  const rejectMutation = useRejectWorkspaceInvitation();
  const invitationQuery = useGetWorkspaceInvitationById(invitationId || "");

  const isSubmitting =
    acceptMutation.isPending || rejectMutation.isPending;

  const handleInvitation = async (action: InvitationAction) => {
    if (!token || isSubmitting || message) return;

    setLoading(action);
    setError("");
    setMessage("");

    try {
      const input = { token };

      if (action === "accept") {
        await acceptMutation.mutateAsync(input);
        setMessage("Invitation accepted successfully.");
      } else {
        await rejectMutation.mutateAsync(input);
        setMessage("Invitation rejected successfully.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Unable to ${action} invitation. Please try again.`,
      );
    } finally {
      setLoading(null);
    }
  };

  if (authStatus === "loading") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="space-y-3 text-center">
          <div className="mx-auto size-10 animate-pulse rounded-full bg-muted" />
          <p className="text-sm text-muted-foreground">
            Checking your session...
          </p>
        </div>
      </div>
    );
  }

  if (!token || !invitationId) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md space-y-3 rounded-lg border bg-card p-6 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted">
            <AlertCircle className="size-6 text-muted-foreground" />
          </div>

          <h1 className="text-lg font-semibold">
            Invalid invitation
          </h1>

          <p className="text-sm leading-6 text-muted-foreground">
            The invitation token is missing or invalid. Please check the
            invitation link and try again.
          </p>
        </div>
      </div>
    );
  }

  if (!user || !accessToken) {
    const returnUrl = `/invitations?token=${encodeURIComponent(token)}`;

    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md space-y-5 rounded-lg border bg-card p-6 text-center sm:p-8">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10">
            <Mail className="size-6 text-primary" />
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-semibold tracking-tight">
              Sign in to continue
            </h1>

            <p className="text-sm leading-6 text-muted-foreground">
              Sign in with the email address that received this invitation
              to continue.
            </p>
          </div>

          <Button asChild className="w-full">
            <Link
              href={`/login?returnUrl=${encodeURIComponent(returnUrl)}`}
            >
              Sign in
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-8">
      <div className="w-full max-w-md space-y-6 rounded-lg border bg-card p-5 sm:p-7">
        {/* Header */}
        <div className="space-y-3 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10">
            <Mail className="size-6 text-primary" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl font-semibold tracking-tight">
              Workspace invitation
            </h1>

            <p className="text-sm leading-6 text-muted-foreground">
              You have been invited to join a workspace. Review your
              invitation before responding.
            </p>
          </div>
        </div>

        {/* Invitation details */}
        <div className="space-y-3 rounded-md border bg-muted/30 p-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">
              Signed in as
            </p>
            <p className="break-all text-sm font-medium text-foreground">
              {user.email}
            </p>
          </div>

          <div className="border-t border-border" />

          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">
              Invitation reference
            </p>
            <p className="break-all font-mono text-xs text-muted-foreground">
              {`${token.slice(0, 8)}••••••••`}
            </p>
          </div>
        </div>

        {/* Feedback */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-destructive/20 bg-destructive/5 p-3"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
            <p className="text-sm leading-5 text-destructive">{error}</p>
          </div>
        )}

        {message && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-md border border-green-600/20 bg-green-600/5 p-3"
          >
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-green-600" />
            <p className="text-sm leading-5 text-green-600">{message}</p>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-3">
          <Button
            type="button"
            className="w-full"
            disabled={isSubmitting || !!message}
            onClick={() => handleInvitation("accept")}
          >
            {loading === "accept" ? "Accepting..." : "Accept invitation"}
          </Button>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={isSubmitting || !!message}
            onClick={() => handleInvitation("reject")}
          >
            {loading === "reject" ? "Rejecting..." : "Reject invitation"}
          </Button>
        </div>

        <p className="text-center text-xs leading-5 text-muted-foreground">
          You can choose whether or not to join this workspace.
        </p>
      </div>
    </div>
  );
}
