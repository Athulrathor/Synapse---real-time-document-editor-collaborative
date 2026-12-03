
"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Mail,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Clock,
} from "lucide-react";

import { useAuthStore } from "@/stores/auth-store-ui";
import { Button } from "@/components/ui/button";

import {
  useAcceptWorkspaceInvitation,
  useGetWorkspaceInvitationById,
  useRejectWorkspaceInvitation,
} from "@/hooks/use-workspace";

type InvitationAction = "accept" | "reject";

function getInvitationToken(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;

  const record = value as Record<string, unknown>;

  // Supports common API response wrappers.
  const directToken = record.token;

  if (typeof directToken === "string" && directToken.trim()) {
    return directToken;
  }

  const nestedCandidates = [
    record.data,
    record.invitation,
    record.result,
  ];

  for (const candidate of nestedCandidates) {
    const found = getInvitationToken(candidate);
    if (found) return found;
  }

  return null;
}

function getErrorStatus(error: unknown): number | undefined {
  if (!error || typeof error !== "object") return undefined;

  const record = error as Record<string, unknown>;
  const response = record.response as
    | Record<string, unknown>
    | undefined;

  return (
    (response?.status as number | undefined) ??
    (record.status as number | undefined)
  );
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}

export default function InvitationsPage() {
  const searchParams = useSearchParams();

  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const authStatus = useAuthStore((state) => state.status);

  const [loading, setLoading] = useState<InvitationAction | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const tokenFromUrl = searchParams.get("token")?.trim() || "";
  const invitationId =
    searchParams.get("invitationId")?.trim() || "";

  // Email token takes priority. Fetch by ID only when token is absent.
  const shouldFetchById = !tokenFromUrl && !!invitationId;

  const invitationQuery = useGetWorkspaceInvitationById(
    shouldFetchById ? invitationId : "",
  );

  const acceptMutation = useAcceptWorkspaceInvitation();
  const rejectMutation = useRejectWorkspaceInvitation();

  const invitationToken = useMemo(() => {
    if (tokenFromUrl) return tokenFromUrl;

    if (!shouldFetchById) return "";

    return getInvitationToken(invitationQuery.data) ?? "";
  }, [tokenFromUrl, shouldFetchById, invitationQuery.data]);

  const isSubmitting =
    acceptMutation.isPending || rejectMutation.isPending;

  const isInvitationLoading =
    shouldFetchById && invitationQuery.isLoading;

  const invitationFetchError = invitationQuery.isError
    ? invitationQuery.error
    : null;

  const fetchErrorStatus = getErrorStatus(invitationFetchError);

  const fetchErrorMessage = invitationFetchError
    ? getErrorMessage(invitationFetchError).toLowerCase()
    : "";

  const isUnavailable =
    fetchErrorMessage.includes("expired") ||
    fetchErrorMessage.includes("revoked") ||
    fetchErrorMessage.includes("unavailable");

  const isNotFound =
    fetchErrorStatus === 404 ||
    fetchErrorMessage.includes("not found");

  const isFetchFailure =
    !!invitationFetchError && !isNotFound && !isUnavailable;

  const isNoInvitation =
    !tokenFromUrl && !invitationId;

  const handleInvitation = async (action: InvitationAction) => {
    if (!invitationToken || isSubmitting || message) return;

    setLoading(action);
    setError("");
    setMessage("");

    try {
      const input = { token: invitationToken };

      if (action === "accept") {
        await acceptMutation.mutateAsync(input);
        setMessage("Invitation accepted successfully.");
      } else {
        await rejectMutation.mutateAsync(input);
        setMessage("Invitation rejected successfully.");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(null);
    }
  };

  // Session loading
  if (authStatus === "loading") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="space-y-3 text-center">
          <LoaderCircle className="mx-auto size-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">
            Checking your session...
          </p>
        </div>
      </div>
    );
  }

  // No token and no invitation ID
  if (isNoInvitation) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md space-y-4 rounded-lg border bg-card p-6 text-center sm:p-8">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-muted">
            <Mail className="size-6 text-muted-foreground" />
          </div>

          <h1 className="text-xl font-semibold tracking-tight">
            No invitation found
          </h1>

          <p className="text-sm leading-6 text-muted-foreground">
            There is no workspace invitation to display. Open the
            invitation link you received to continue.
          </p>

          <Button asChild variant="outline" className="w-full">
            <Link href="/">Go to workspace</Link>
          </Button>
        </div>
      </div>
    );
  }

  // Fetching invitation by ID
  if (isInvitationLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="space-y-3 text-center">
          <LoaderCircle className="mx-auto size-8 animate-spin text-primary" />
          <p className="text-sm font-medium">
            Loading invitation...
          </p>
          <p className="text-sm text-muted-foreground">
            Please wait while we retrieve your workspace invitation.
          </p>
        </div>
      </div>
    );
  }

  // Expired or revoked invitation
  if (isUnavailable) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md space-y-4 rounded-lg border bg-card p-6 text-center sm:p-8">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-muted">
            <Clock className="size-6 text-muted-foreground" />
          </div>

          <h1 className="text-xl font-semibold tracking-tight">
            Invitation unavailable
          </h1>

          <p className="text-sm leading-6 text-muted-foreground">
            This invitation has expired or has been revoked.
            Please contact the workspace administrator for a new invitation.
          </p>

          <Button asChild variant="outline" className="w-full">
            <Link href="/">Go to workspace</Link>
          </Button>
        </div>
      </div>
    );
  }

  // Missing or invalid invitation
  if (isNotFound || (!invitationToken && !isFetchFailure && shouldFetchById && !invitationQuery.isPending)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md space-y-4 rounded-lg border bg-card p-6 text-center sm:p-8">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-muted">
            <Mail className="size-6 text-muted-foreground" />
          </div>

          <h1 className="text-xl font-semibold tracking-tight">
            No invitation found
          </h1>

          <p className="text-sm leading-6 text-muted-foreground">
            We couldn&apos;t find a valid invitation for this link.
            Please check the invitation link or contact the workspace administrator.
          </p>

          <Button asChild variant="outline" className="w-full">
            <Link href="/">Go to workspace</Link>
          </Button>
        </div>
      </div>
    );
  }

  // Retryable API/network error
  if (isFetchFailure) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md space-y-4 rounded-lg border bg-card p-6 text-center sm:p-8">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-destructive/10">
            <AlertCircle className="size-6 text-destructive" />
          </div>

          <h1 className="text-xl font-semibold tracking-tight">
            Unable to load invitation
          </h1>

          <p className="text-sm leading-6 text-muted-foreground">
            Something went wrong while retrieving your invitation.
            Please try again.
          </p>

          <Button
            className="w-full"
            onClick={() => invitationQuery.refetch()}
          >
            Try again
          </Button>
        </div>
      </div>
    );
  }

  // ID lookup succeeded but the API did not return a usable token.
  if (!invitationToken) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md space-y-4 rounded-lg border bg-card p-6 text-center">
          <AlertCircle className="mx-auto size-8 text-destructive" />
          <h1 className="text-lg font-semibold">
            Unable to process invitation
          </h1>
          <p className="text-sm text-muted-foreground">
            The invitation response did not contain a valid action token.
            Please contact the workspace administrator.
          </p>
        </div>
      </div>
    );
  }

  // Sign in required
  if (!user || !accessToken) {
    const returnUrl = tokenFromUrl
      ? `/invitations?token=${encodeURIComponent(tokenFromUrl)}`
      : `/invitations?invitationId=${encodeURIComponent(invitationId)}`;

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
              {tokenFromUrl
                ? `${tokenFromUrl.slice(0, 8)}••••••••`
                : invitationId}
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
            <p className="text-sm leading-5 text-destructive">
              {error}
            </p>
          </div>
        )}

        {message && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-md border border-green-600/20 bg-green-600/5 p-3"
          >
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-green-600" />
            <p className="text-sm leading-5 text-green-600">
              {message}
            </p>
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
            {loading === "accept" ? (
              <>
                <LoaderCircle className="mr-2 size-4 animate-spin" />
                Accepting...
              </>
            ) : (
              "Accept invitation"
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={isSubmitting || !!message}
            onClick={() => handleInvitation("reject")}
          >
            {loading === "reject" ? (
              <>
                <LoaderCircle className="mr-2 size-4 animate-spin" />
                Rejecting...
              </>
            ) : (
              "Reject invitation"
            )}
          </Button>
        </div>

        <p className="text-center text-xs leading-5 text-muted-foreground">
          You can choose whether or not to join this workspace.
        </p>
      </div>
    </div>
  );
}
