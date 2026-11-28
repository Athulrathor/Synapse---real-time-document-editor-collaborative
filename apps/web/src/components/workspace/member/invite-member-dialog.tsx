
"use client";

import { useId, useState, type FormEvent } from "react";
import { LoaderCircle, Mail, UserPlus } from "lucide-react";

import { useSendWorkspaceInvitation } from "@/hooks/use-workspace";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type InvitationRole = "ADMIN" | "EDITOR" | "VIEWER";

interface InviteMemberDialogProps {
  workspaceId: string;
}

export function InviteMemberDialog({
  workspaceId,
}: InviteMemberDialogProps) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<InvitationRole>("EDITOR");

  const id = useId();
  const emailId = `${id}-email`;
  const roleId = `${id}-role`;

  const sendInvitation = useSendWorkspaceInvitation(workspaceId);

  const normalizedEmail = email.trim();

  function resetForm() {
    setEmail("");
    setRole("EDITOR");
    sendInvitation.reset();
  }

  function handleOpenChange(nextOpen: boolean) {
    if (sendInvitation.isPending) return;

    setOpen(nextOpen);

    if (!nextOpen) {
      resetForm();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!normalizedEmail || sendInvitation.isPending) return;

    sendInvitation.mutate(
      {
        email: normalizedEmail,
        role,
      },
      {
        onSuccess: () => {
          resetForm();
          setOpen(false);
        },
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <UserPlus className="size-4" />
          Invite member
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mb-1 flex size-10 items-center justify-center rounded-lg bg-primary/10">
            <Mail className="size-5 text-primary" />
          </div>

          <DialogTitle>Invite a member</DialogTitle>

          <DialogDescription>
            Invite someone to collaborate in this workspace. They will receive
            an invitation by email.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor={emailId}>Email address</Label>

            <Input
              id={emailId}
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              maxLength={254}
              disabled={sendInvitation.isPending}
            />

            <p className="text-xs text-muted-foreground">
              Enter the email address of the person you want to invite.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor={roleId}>Workspace role</Label>

            <Select
              value={role}
              onValueChange={(value) => setRole(value as InvitationRole)}
              disabled={sendInvitation.isPending}
            >
              <SelectTrigger id={roleId}>
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="ADMIN">
                  <div className="flex flex-col gap-0.5">
                    <span>Admin</span>
                    <span className="text-xs text-muted-foreground">
                      Manage workspace and members
                    </span>
                  </div>
                </SelectItem>

                <SelectItem value="EDITOR">
                  <div className="flex flex-col gap-0.5">
                    <span>Editor</span>
                    <span className="text-xs text-muted-foreground">
                      Create and edit documents
                    </span>
                  </div>
                </SelectItem>

                <SelectItem value="VIEWER">
                  <div className="flex flex-col gap-0.5">
                    <span>Viewer</span>
                    <span className="text-xs text-muted-foreground">
                      View workspace documents
                    </span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {sendInvitation.isError && (
            <div
              role="alert"
              className="rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-sm text-destructive"
            >
              {sendInvitation.error instanceof Error
                ? sendInvitation.error.message
                : "Unable to send invitation. Please try again."}
            </div>
          )}

          <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={sendInvitation.isPending}
              onClick={() => handleOpenChange(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={sendInvitation.isPending || !normalizedEmail}
              className="w-full sm:w-auto"
            >
              {sendInvitation.isPending ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Mail className="size-4" />
              )}

              {sendInvitation.isPending ? "Sending..." : "Send invitation"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
