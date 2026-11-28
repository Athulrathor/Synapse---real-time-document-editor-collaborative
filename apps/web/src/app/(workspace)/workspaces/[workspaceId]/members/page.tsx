
"use client";

import type { ComponentProps } from "react";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  Users,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";

import { MemberList } from "@/components/workspace/member/member-list";
import { InviteMemberDialog } from "@/components/workspace/member/invite-member-dialog";
import { InvitationList } from "@/components/workspace/member/invitations-list";

import { useWorkspaceDetail } from "@/hooks/use-workspace";
import { useAuthStore } from "@/stores/auth-store-ui";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

export default function WorkspaceMembersPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();

  const userId = useAuthStore((state) => state.user?.id);

  const {
    data: workspace,
    isLoading,
    isError,
    isFetching,
    error,
    refetch,
  } = useWorkspaceDetail(workspaceId);

  if (isLoading) {
    return (
      <section className="w-full space-y-6" aria-busy="true">
        <div className="space-y-2">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-full max-w-md" />
        </div>

        <Skeleton className="h-10 w-48" />

        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index}>
              <CardContent className="flex items-center gap-3 p-4">
                <Skeleton className="size-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-8 w-20 rounded-md" />
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardContent className="flex min-h-[280px] flex-col items-center justify-center px-6 py-10 text-center">
          <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-muted">
            <AlertCircle className="size-6 text-muted-foreground" />
          </div>

          <h2 className="text-base font-semibold">
            Unable to load workspace
          </h2>

          <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            {error instanceof Error
              ? error.message
              : "Something went wrong while loading workspace members."}
          </p>

          <Button
            variant="outline"
            size="sm"
            className="mt-5 gap-2"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw
              className={`size-4 ${isFetching ? "animate-spin" : ""}`}
            />
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!workspace) {
    return (
      <Card>
        <CardContent className="flex min-h-[240px] flex-col items-center justify-center px-6 py-10 text-center">
          <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-muted">
            <Users className="size-6 text-muted-foreground" />
          </div>

          <h2 className="text-base font-semibold">
            Workspace not found
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            This workspace may have been deleted or is no longer available.
          </p>
        </CardContent>
      </Card>
    );
  }

  const currentMember = workspace.members.find(
    (member) => member.userId === userId,
  );

  if (!currentMember) {
    return (
      <Card>
        <CardContent className="flex min-h-[240px] flex-col items-center justify-center px-6 py-10 text-center">
          <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-muted">
            <ShieldAlert className="size-6 text-muted-foreground" />
          </div>

          <h2 className="text-base font-semibold">
            Access unavailable
          </h2>

          <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            You are not a member of this workspace and cannot view its members.
          </p>
        </CardContent>
      </Card>
    );
  }

  const canManageInvitations =
    currentMember.role === "OWNER" || currentMember.role === "ADMIN";

  return (
    <section className="w-full space-y-6">
      {/* Page header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Members
            </h1>

            <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium tabular-nums text-muted-foreground">
              {workspace._count.members}
            </span>
          </div>

          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Manage the people who have access to{" "}
            <span className="font-medium text-foreground">
              {workspace.name}
            </span>
            .
          </p>
        </div>

        {canManageInvitations && (
          <div className="shrink-0">
            <InviteMemberDialog workspaceId={workspaceId} />
          </div>
        )}
      </header>

      {/* Members and invitations */}
      <Tabs defaultValue="members" className="w-full">
        <TabsList className="h-12 w-full md:justify-start sm:w-auto max-w-60">
          <TabsTrigger value="members" className="w-full">
            <Users className="size-4" />
            Members
          </TabsTrigger>

          {canManageInvitations && (
            <TabsTrigger value="invitations">
              Invitations
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="members" className="mt-5">
          <MemberList
            workspaceId={workspaceId}
            members={
              workspace.members as ComponentProps<typeof MemberList>["members"]
            }
            currentUserId={userId!}
            currentUserRole={currentMember.role}
          />
        </TabsContent>

        {canManageInvitations && (
          <TabsContent value="invitations" className="mt-5">
            <InvitationList workspaceId={workspaceId} />
          </TabsContent>
        )}
      </Tabs>
    </section>
  );
}
