
"use client";

import { useState } from "react";

import { Switch } from "@/components/ui/switch";

const notificationOptions = [
  {
    id: "mentions",
    label: "Mentions",
    description: "When someone mentions you.",
  },
  {
    id: "comments",
    label: "Comments",
    description: "When someone comments on your documents.",
  },
  {
    id: "documentUpdates",
    label: "Document updates",
    description: "When shared documents are updated.",
  },
  {
    id: "workspaceInvitations",
    label: "Workspace invitations",
    description: "When someone invites you to a workspace.",
  },
] as const;

const notificationChannels = [
  {
    id: "inApp",
    label: "In-app notifications",
    description: "Receive notifications inside Synapse.",
  },
  {
    id: "email",
    label: "Email notifications",
    description: "Receive activity updates by email.",
  },
] as const;

type NotificationPreference =
  | (typeof notificationOptions)[number]["id"]
  | (typeof notificationChannels)[number]["id"];

type Preferences = Record<NotificationPreference, boolean>;

export default function NotificationsSettingsPage() {
  const [preferences, setPreferences] = useState<Preferences>({
    mentions: true,
    comments: true,
    documentUpdates: true,
    workspaceInvitations: true,
    inApp: true,
    email: true,
  });

  const handleToggle = (
    key: NotificationPreference,
    checked: boolean,
  ) => {
    setPreferences((previous) => ({
      ...previous,
      [key]: checked,
    }));
  };

  return (
    <div className="w-full max-w-4xl space-y-6">
      {/* Page heading */}
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Notifications
        </h1>

        <p className="text-sm leading-6 text-muted-foreground">
          Manage how and when Synapse notifies you.
        </p>
      </header>

      {/* Activity notifications */}
      <section className="overflow-hidden rounded-lg border bg-card">
        <div className="space-y-1 p-4 sm:p-6">
          <h2 className="text-base font-semibold text-foreground">
            Activity notifications
          </h2>

          <p className="text-sm leading-6 text-muted-foreground">
            Choose which activities you want to be notified about.
          </p>
        </div>

        <div className="border-t border-border">
          {notificationOptions.map((option, index) => (
            <div
              key={option.id}
              className={`flex items-center justify-between gap-4 px-4 py-4 sm:px-6 ${
                index !== notificationOptions.length - 1
                  ? "border-b border-border"
                  : ""
              }`}
            >
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-medium text-foreground">
                  {option.label}
                </p>

                <p className="text-sm leading-5 text-muted-foreground">
                  {option.description}
                </p>
              </div>

              <Switch
                checked={preferences[option.id]}
                onCheckedChange={(checked) =>
                  handleToggle(option.id, checked)
                }
                aria-label={option.label}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Notification channels */}
      <section className="overflow-hidden rounded-lg border bg-card">
        <div className="space-y-1 p-4 sm:p-6">
          <h2 className="text-base font-semibold text-foreground">
            Notification channels
          </h2>

          <p className="text-sm leading-6 text-muted-foreground">
            Choose where you want to receive notifications.
          </p>
        </div>

        <div className="border-t border-border">
          {notificationChannels.map((option, index) => (
            <div
              key={option.id}
              className={`flex items-center justify-between gap-4 px-4 py-4 sm:px-6 ${
                index !== notificationChannels.length - 1
                  ? "border-b border-border"
                  : ""
              }`}
            >
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-medium text-foreground">
                  {option.label}
                </p>

                <p className="text-sm leading-5 text-muted-foreground">
                  {option.description}
                </p>
              </div>

              <Switch
                checked={preferences[option.id]}
                onCheckedChange={(checked) =>
                  handleToggle(option.id, checked)
                }
                aria-label={option.label}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
