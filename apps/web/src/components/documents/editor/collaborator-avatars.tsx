
"use client";

import { Users } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import { env } from "@/libs/env";
import type { CollaboratorPresence } from "@/types/presence.type";

interface CollaboratorAvatarsProps {
  users: CollaboratorPresence[];
  maxVisible?: number;
}

function getInitials(name?: string, userId?: string): string {
  if (name?.trim()) {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  }

  return userId?.slice(0, 2).toUpperCase() ?? "?";
}

function getUserStatus(user: CollaboratorPresence) {
  if (user.isOnline === false) {
    return {
      label: "Offline",
      indicator: "bg-muted-foreground/60",
      text: "text-muted-foreground",
    };
  }

  if (user.isTyping) {
    return {
      label: "Typing",
      indicator: "bg-indigo-500",
      text: "text-indigo-600 dark:text-indigo-400",
    };
  }

  if (user.status === "EDITING") {
    return {
      label: "Editing",
      indicator: "bg-emerald-500",
      text: "text-emerald-700 dark:text-emerald-400",
    };
  }

  return {
    label: "Viewing",
    indicator: "bg-emerald-500",
    text: "text-muted-foreground",
  };
}

export function CollaboratorAvatars({
  users,
  maxVisible = 4,
}: CollaboratorAvatarsProps) {
  const shouldReduceMotion = useReducedMotion();

  if (users.length === 0) return null;

  const visibleUsers = users.slice(0, Math.max(0, maxVisible));
  const remainingCount = Math.max(0, users.length - visibleUsers.length);

  return (
    <TooltipProvider>
      <div className="flex min-w-0 items-center">
        <div className="flex items-center -space-x-2">
          <AnimatePresence initial={false}>
            {visibleUsers.map((user) => {
              const status = getUserStatus(user);

              return (
                <Tooltip key={user.userId}>
                  <TooltipTrigger asChild>
                    <motion.div
                      layout={!shouldReduceMotion}
                      initial={
                        shouldReduceMotion
                          ? false
                          : { opacity: 0, scale: 0.9 }
                      }
                      animate={{ opacity: 1, scale: 1 }}
                      exit={
                        shouldReduceMotion
                          ? undefined
                          : { opacity: 0, scale: 0.9 }
                      }
                      transition={{ duration: 0.15 }}
                      className="relative shrink-0"
                    >
                      <Avatar
                        className="size-8 cursor-default border-2 border-background"
                      >
                        {user.avatarPath && (
                          <AvatarImage
                            src={`${env.urls.ImagekitUrl}/${user.avatarPath}`}
                            alt={user.name ?? "Collaborator"}
                          />
                        )}

                        <AvatarFallback className="bg-muted text-[10px] font-semibold text-muted-foreground">
                          {getInitials(user.name, user.userId)}
                        </AvatarFallback>
                      </Avatar>

                      <span
                        className={`absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-background ${status.indicator}`}
                        aria-label={status.label}
                      />
                    </motion.div>
                  </TooltipTrigger>

                  <TooltipContent side="bottom" className="space-y-1">
                    <p className="text-sm font-medium">
                      {user.name ?? `User ${user.userId.slice(0, 8)}`}
                    </p>
                    <p className={`text-xs ${status.text}`}>
                      {status.label}
                    </p>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </AnimatePresence>
        </div>

        {remainingCount > 0 && (
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="ml-2 flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                aria-label={`View ${remainingCount} additional collaborators`}
              >
                +{remainingCount}
              </button>
            </PopoverTrigger>

            <PopoverContent
              align="end"
              side="bottom"
              className="w-[min(18rem,calc(100vw-2rem))] p-0"
            >
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <div className="flex items-center gap-2">
                  <Users className="size-4 text-muted-foreground" />
                  <h3 className="text-sm font-semibold text-foreground">
                    Collaborators
                  </h3>
                </div>

                <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {users.length}
                </span>
              </div>

              <div className="max-h-64 space-y-1 overflow-y-auto p-2">
                {users.map((user) => {
                  const status = getUserStatus(user);

                  return (
                    <div
                      key={user.userId}
                      className="flex items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-muted/70"
                    >
                      <Avatar className="size-9 shrink-0">
                        {user.avatarPath && (
                          <AvatarImage
                            src={`${env.urls.ImagekitUrl}/${user.avatarPath}`}
                            alt={user.name ?? "Collaborator"}
                          />
                        )}

                        <AvatarFallback className="bg-muted text-xs font-semibold text-muted-foreground">
                          {getInitials(user.name, user.userId)}
                        </AvatarFallback>
                      </Avatar>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-foreground">
                          {user.name ?? `User ${user.userId.slice(0, 8)}`}
                        </p>

                        <p className={`text-xs ${status.text}`}>
                          {status.label}
                        </p>
                      </div>

                      <span
                        className={`size-2 shrink-0 rounded-full ${status.indicator}`}
                        aria-label={status.label}
                      />
                    </div>
                  );
                })}
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>
    </TooltipProvider>
  );
}
