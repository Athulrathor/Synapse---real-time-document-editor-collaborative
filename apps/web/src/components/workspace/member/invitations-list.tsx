
"use client";

import { useState } from "react";
import { CalendarDays, Mail, Shield, Trash2 } from "lucide-react";

import type { WorkspaceInvitation } from "@/types/workspace.type";
import {
  useRevokeWorkspaceInvitation,
  useWorkspaceInvitations,
} from "@/hooks/use-workspace";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";

interface InvitationListProps {
  workspaceId: string;
}

function InvitationListSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-3 rounded-lg border border-border bg-card p-4"
        >
          <Skeleton className="size-10 shrink-0 rounded-lg" />

          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3 max-w-48" />
            <Skeleton className="h-3 w-1/2 max-w-32" />
          </div>

          <Skeleton className="h-8 w-20 shrink-0 rounded-md" />
        </div>
      ))}
    </div>
  );
}

function formatExpiration(date: string | Date) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function InvitationList({ workspaceId }: InvitationListProps) {
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useWorkspaceInvitations(workspaceId);

  const revokeInvitation = useRevokeWorkspaceInvitation(workspaceId);

  const [selectedInvitation, setSelectedInvitation] =
    useState<WorkspaceInvitation | null>(null);

  if (isLoading) {
    return <InvitationListSkeleton />;
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center gap-3 rounded-lg border border-destructive/20 bg-destructive/5 px-5 py-8 text-center"
      >
        <p className="text-sm text-destructive">
          {error instanceof Error
            ? error.message
            : "Unable to load invitations. Please try again."}
        </p>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void refetch()}
          disabled={isFetching}
        >
          Try again
        </Button>
      </div>
    );
  }

  const pendingInvitations = (data ?? []).filter(
    (invitation) => invitation.status === "PENDING",
  );

  if (pendingInvitations.length === 0) {
    return (
      <div className="flex min-h-48 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card px-5 py-8 text-center">
        <div className="flex size-11 items-center justify-center rounded-lg bg-muted">
          <Mail className="size-5 text-muted-foreground" />
        </div>

        <h3 className="mt-3 text-sm font-semibold text-foreground">
          No pending invitations
        </h3>

        <p className="mt-1 max-w-sm text-sm leading-5 text-muted-foreground">
          Invitations you send to teammates will appear here.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {pendingInvitations.map((invitation) => (
          <div
            key={invitation.id}
            className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-muted/20 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <Mail className="size-4 text-muted-foreground" />
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="truncate text-sm font-medium text-foreground">
                  {invitation.email}
                </p>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Shield className="size-3.5" />
                    {invitation.role}
                  </span>

                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="size-3.5" />
                    Expires {formatExpiration(invitation.expiresAt)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <Badge variant="outline">Pending</Badge>

              <Button
                variant="outline"
                size="sm"
                disabled={revokeInvitation.isPending}
                onClick={() => setSelectedInvitation(invitation)}
                className="shrink-0 text-destructive hover:border-destructive/30 hover:bg-destructive/5 hover:text-destructive"
              >
                <Trash2 className="size-3.5" />
                Revoke
              </Button>
            </div>
          </div>
        ))}
      </div>

      <AlertDialog
        open={Boolean(selectedInvitation)}
        onOpenChange={(open) => {
          if (!open && !revokeInvitation.isPending) {
            setSelectedInvitation(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revoke invitation?</AlertDialogTitle>

            <AlertDialogDescription>
              The invitation sent to{" "}
              <span className="font-medium text-foreground">
                {selectedInvitation?.email}
              </span>{" "}
              will no longer be usable. The recipient will need a new
              invitation to join this workspace.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={revokeInvitation.isPending}>
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              disabled={revokeInvitation.isPending}
              onClick={(event) => {
                event.preventDefault();

                if (!selectedInvitation || revokeInvitation.isPending) {
                  return;
                }

                revokeInvitation.mutate(selectedInvitation.id, {
                  onSuccess: () => setSelectedInvitation(null),
                });
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {revokeInvitation.isPending ? "Revoking..." : "Revoke invitation"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
