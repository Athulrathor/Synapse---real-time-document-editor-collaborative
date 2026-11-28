
"use client";

import { useState } from "react";
import {
  CalendarDays,
  MoreHorizontal,
  Shield,
  ShieldCheck,
  UserRound,
  UserX,
} from "lucide-react";

import type { WorkspaceMember } from "@/types/workspace.type";
import { env } from "@/libs/env";

import {
  useRemoveWorkspaceMember,
  useUpdateWorkspaceMemberRole,
} from "@/hooks/use-workspace";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

interface MemberListProps {
  members: WorkspaceMember[];
  currentUserId: string;
  currentUserRole: WorkspaceMember["role"];
  workspaceId: string;
}

function canManageMember(
  currentUserRole: WorkspaceMember["role"],
  memberRole: WorkspaceMember["role"],
  currentUserId: string,
  memberUserId: string,
) {
  if (currentUserId === memberUserId) return false;

  if (currentUserRole === "OWNER") {
    return memberRole !== "OWNER";
  }

  if (currentUserRole === "ADMIN") {
    return memberRole === "EDITOR" || memberRole === "VIEWER";
  }

  return false;
}

const roleConfig = {
  OWNER: {
    label: "Owner",
    icon: ShieldCheck,
    className: "border-primary/20 bg-primary/10 text-primary",
  },
  ADMIN: {
    label: "Admin",
    icon: Shield,
    className: "border-violet-500/20 bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
  EDITOR: {
    label: "Editor",
    icon: UserRound,
    className: "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  VIEWER: {
    label: "Viewer",
    icon: UserRound,
    className: "border-border bg-muted text-muted-foreground",
  },
} satisfies Record<
  WorkspaceMember["role"],
  {
    label: string;
    icon: typeof Shield;
    className: string;
  }
>;

function MemberRoleBadge({ role }: { role: WorkspaceMember["role"] }) {
  const config = roleConfig[role];
  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ${config.className}`}
    >
      <Icon className="size-3" />
      {config.label}
    </Badge>
  );
}

function getInitials(name?: string | null) {
  return (
    name
      ?.trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U"
  );
}

function formatJoinedDate(date: string | Date) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function MemberList({
  workspaceId,
  members,
  currentUserId,
  currentUserRole,
}: MemberListProps) {
  const updateRole = useUpdateWorkspaceMemberRole(workspaceId);
  const removeMember = useRemoveWorkspaceMember(workspaceId);

  const [selectedMember, setSelectedMember] =
    useState<WorkspaceMember | null>(null);

  const avatarBaseUrl = env.urls?.ImagekitUrl?.replace(/\/$/, "");

  const roleOptions: WorkspaceMember["role"][] =
    currentUserRole === "OWNER"
      ? ["ADMIN", "EDITOR", "VIEWER"]
      : ["EDITOR", "VIEWER"];

  function handleRoleChange(
    member: WorkspaceMember,
    role: WorkspaceMember["role"],
  ) {
    updateRole.mutate({
      userId: member.userId,
      role,
    });
  }

  function handleRemove() {
    if (!selectedMember || removeMember.isPending) return;

    removeMember.mutate(selectedMember.userId, {
      onSuccess: () => setSelectedMember(null),
    });
  }

  return (
    <>
      <div className="space-y-3">
        {members.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-12 text-center">
            <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-muted">
              <UserRound className="size-5 text-muted-foreground" />
            </div>

            <h3 className="text-sm font-semibold text-foreground">
              No members yet
            </h3>

            <p className="mt-1 max-w-xs text-sm text-muted-foreground">
              Workspace members will appear here when they join.
            </p>
          </div>
        ) : (
          members.map((member) => {
            const canManage = canManageMember(
              currentUserRole,
              member.role,
              currentUserId,
              member.userId,
            );

            const avatarPath = member.user.avatar?.path;
            const avatarUrl =
              avatarBaseUrl && avatarPath
                ? `${avatarBaseUrl}/${avatarPath.replace(/^\/+/, "")}`
                : undefined;

            return (
              <div
                key={member.userId}
                className="flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-card p-3 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between sm:p-4"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <Avatar className="size-10 shrink-0">
                    {avatarUrl && (
                      <AvatarImage
                        src={avatarUrl}
                        alt={member.user.name ?? "Member"}
                      />
                    )}

                    <AvatarFallback className="bg-muted text-sm font-medium text-muted-foreground">
                      {getInitials(member.user.name)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {member.user.name || "Unnamed member"}
                      </p>

                      {member.userId === currentUserId && (
                        <Badge
                          variant="secondary"
                          className="h-5 rounded px-1.5 text-[10px] font-medium"
                        >
                          You
                        </Badge>
                      )}
                    </div>

                    <p className="mt-0.5 truncate text-sm text-muted-foreground">
                      {member.user.email}
                    </p>

                    <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CalendarDays className="size-3.5 shrink-0" />
                      <span>Joined {formatJoinedDate(member.joinedAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                  <MemberRoleBadge role={member.role} />

                  {canManage && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-sm"
                          aria-label={`Manage ${member.user.name ?? "member"}`}
                          disabled={updateRole.isPending}
                        >
                          <MoreHorizontal className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>

                      <DropdownMenuContent align="end" className="w-48">
                        <div className="px-2 py-1.5">
                          <p className="text-xs font-medium text-muted-foreground">
                            Change role
                          </p>
                        </div>

                        {roleOptions
                          .filter((role) => role !== member.role)
                          .map((role) => (
                            <DropdownMenuItem
                              key={role}
                              disabled={updateRole.isPending}
                              onSelect={() => handleRoleChange(member, role)}
                            >
                              Set as {roleConfig[role].label}
                            </DropdownMenuItem>
                          ))}

                        <DropdownMenuSeparator />

                        <DropdownMenuItem
                          className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                          disabled={removeMember.isPending}
                          onSelect={() => setSelectedMember(member)}
                        >
                          <UserX className="size-4" />
                          Remove member
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <AlertDialog
        open={!!selectedMember}
        onOpenChange={(open) => {
          if (!open && !removeMember.isPending) {
            setSelectedMember(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove workspace member?</AlertDialogTitle>

            <AlertDialogDescription>
              <span className="font-medium text-foreground">
                {selectedMember?.user.name}
              </span>{" "}
              will lose access to this workspace and its resources. This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {removeMember.isError && (
            <p className="rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              {removeMember.error instanceof Error
                ? removeMember.error.message
                : "Unable to remove this member. Please try again."}
            </p>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={removeMember.isPending}>
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              disabled={removeMember.isPending}
              onClick={(event) => {
                event.preventDefault();
                handleRemove();
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {removeMember.isPending ? "Removing..." : "Remove member"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
