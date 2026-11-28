
"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PencilLine } from "lucide-react";
import type { CollaboratorPresence } from "@/types/presence.type";

interface TypingIndicatorProps {
  users: CollaboratorPresence[];
  currentUserId: string;
}

export function TypingIndicator({
  users,
  currentUserId,
}: TypingIndicatorProps) {
  const shouldReduceMotion = useReducedMotion();

  const typingUsers = users.filter(
    (user) => user.isTyping && user.userId !== currentUserId,
  );

  const count = typingUsers.length;

  const message =
    count === 0
      ? ""
      : count === 1
        ? `${typingUsers[0].name ?? "Someone"} is typing`
        : count === 2
          ? `${typingUsers[0].name ?? "Someone"} and ${
              typingUsers[1].name ?? "someone"
            } are typing`
          : `${typingUsers[0].name ?? "Someone"} and ${
              count - 1
            } others are typing`;

  return (
    <AnimatePresence mode="wait" initial={false}>
      {count > 0 && (
        <motion.div
          key={message}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0, y: -3 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
          className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground"
          role="status"
          aria-live="polite"
        >
          <PencilLine className="size-3.5 shrink-0" />

          <span className="truncate">{message}...</span>

          <span
            className="flex shrink-0 items-center gap-0.5"
            aria-hidden="true"
          >
            {[0, 1, 2].map((dot) => (
              <span
                key={dot}
                className={
                  shouldReduceMotion
                    ? "size-1 rounded-full bg-current"
                    : "size-1 animate-bounce rounded-full bg-current"
                }
                style={
                  shouldReduceMotion
                    ? undefined
                    : { animationDelay: `${dot * 0.12 - 0.24}s` }
                }
              />
            ))}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
