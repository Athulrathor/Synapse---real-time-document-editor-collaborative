
"use client";

import {
  Check,
  CloudOff,
  LoaderCircle,
  Wifi,
  WifiOff,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export type SaveStatus = "SAVED" | "SAVING" | "ERROR";

export type ConnectionStatus =
  | "CONNECTED"
  | "CONNECTING"
  | "DISCONNECTED"
  | "RECONNECTING";

interface Collaborator {
  id: string;
  name: string;
  avatarUrl?: string | null;
}

interface EditorHeaderProps {
  title: string;
  saveStatus: SaveStatus;
  connectionStatus: ConnectionStatus;
  collaborators: Collaborator[];
}

export default function EditorHeader({
  title,
  saveStatus,
  connectionStatus,
  collaborators,
}: EditorHeaderProps) {
  const saveState = {
    SAVED: {
      label: "All changes saved",
      icon: Check,
      className: "text-emerald-600 dark:text-emerald-400",
    },
    SAVING: {
      label: "Saving changes...",
      icon: LoaderCircle,
      className: "text-muted-foreground",
    },
    ERROR: {
      label: "Save failed",
      icon: CloudOff,
      className: "text-destructive",
    },
  }[saveStatus];

  const connectionState = {
    CONNECTED: {
      label: "Connected",
      variant: "secondary" as const,
      icon: Wifi,
    },
    CONNECTING: {
      label: "Connecting",
      variant: "secondary" as const,
      icon: LoaderCircle,
    },
    DISCONNECTED: {
      label: "Disconnected",
      variant: "destructive" as const,
      icon: WifiOff,
    },
    RECONNECTING: {
      label: "Reconnecting",
      variant: "secondary" as const,
      icon: LoaderCircle,
    },
  }[connectionStatus];

  const SaveIcon = saveState.icon;
  const ConnectionIcon = connectionState.icon;

  const isSaving =
    saveStatus === "SAVING";

  const isConnecting =
    connectionStatus === "CONNECTING" ||
    connectionStatus === "RECONNECTING";

  const visibleCollaborators = collaborators.slice(0, 4);
  const remainingCollaborators = collaborators.length - 4;

  return (
    <header className="flex min-w-0 flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="min-w-0 space-y-2">
        <h1 className="truncate text-base font-semibold leading-6 text-foreground sm:text-lg">
          {title}
        </h1>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium ${saveState.className}`}
            role="status"
            aria-live="polite"
          >
            <SaveIcon
              className={`size-3.5 shrink-0 ${isSaving ? "animate-spin" : ""}`}
            />
            {saveState.label}
          </span>

          <Badge
            variant={connectionState.variant}
            className="h-6 gap-1.5 rounded-md px-2 text-xs font-medium"
          >
            <ConnectionIcon
              className={`size-3.5 shrink-0 ${isConnecting ? "animate-spin" : ""}`}
            />
            {connectionState.label}
          </Badge>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span className="text-xs font-medium text-muted-foreground">
          {collaborators.length}{" "}
          {collaborators.length === 1 ? "active" : "active"}
        </span>

        <div
          className="flex items-center -space-x-2"
          aria-label={`${collaborators.length} active collaborators`}
        >
          {visibleCollaborators.map((user) => (
            <Avatar
              key={user.id}
              className="size-8 border-2 border-background ring-0"
            >
              <AvatarImage
                src={user.avatarUrl ?? undefined}
                alt={user.name}
              />
              <AvatarFallback className="bg-muted text-xs font-medium text-muted-foreground">
                {user.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          ))}

          {remainingCollaborators > 0 && (
            <div
              className="flex size-8 items-center justify-center rounded-full border-2 border-background bg-muted text-xs font-semibold text-muted-foreground"
              aria-label={`${remainingCollaborators} more collaborators`}
            >
              +{remainingCollaborators}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
