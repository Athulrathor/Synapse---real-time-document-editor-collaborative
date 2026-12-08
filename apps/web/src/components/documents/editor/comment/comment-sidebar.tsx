
"use client";

import { MessageSquare, MoreHorizontal, Reply } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { env } from "../../../../libs/env";

import type { NoteContent } from "@/types/document.type";

interface CommentsSidebarProps {
  notes: NoteContent[];
}

export function CommentsSidebar({ notes }: CommentsSidebarProps) {
  return (
    <aside className="flex h-full min-h-0 w-full flex-col border-r border-border bg-background">
      <div className="flex shrink-0 items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="size-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold text-foreground">
            Comments
          </h3>
          <Badge variant="secondary">{notes.length}</Badge>
        </div>

        <Button variant="ghost" size="icon" className="size-8">
          <MoreHorizontal className="size-4" />
          <span className="sr-only">Comment options</span>
        </Button>
      </div>

      <Separator />

      <ScrollArea className="min-h-0 flex-1">
        <div className="space-y-3 p-3">
          {notes.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
              <MessageSquare className="mb-3 size-8 text-muted-foreground/50" />
              <p className="text-sm font-medium text-foreground">
                No comments yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Select text in the document to start a conversation.
              </p>
            </div>
          ) : (
            notes.map((note) => (
              <article
                key={note.id}
                className="rounded-lg border border-border bg-card p-3 shadow-sm transition-colors hover:border-primary/30"
              >
                <div className="flex items-start gap-2.5">
                  <Avatar className="size-8 shrink-0">
                    <AvatarImage
                      src={`${env.urls.ImagekitUrl}${note.user.avatar?.path}`}
                      alt={note.user.name}
                    />
                    <AvatarFallback className="text-xs">
                      {note.user.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {note.user.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(note.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7 shrink-0"
                    disabled
                  >
                    <MoreHorizontal className="size-4" />
                    <span className="sr-only">More actions</span>
                  </Button>
                </div>

                <div className="mt-3 rounded-md bg-accent/60 px-3 py-2">
                  <p className="line-clamp-3 text-xs leading-relaxed text-accent-foreground">
                    {note.content}
                  </p>
                </div>

                {note.commentContent && (
                  <p className="mt-3 whitespace-pre-wrap wrap-break-words text-sm leading-relaxed text-card-foreground">
                    {note.commentContent}
                  </p>
                )}

                <Separator className="my-3" />

                <div className="flex items-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled
                    className="h-8 gap-1.5 px-2 text-xs text-muted-foreground"
                  >
                    <Reply className="size-3.5" />
                    Reply
                  </Button>
                </div>
              </article>
            ))
          )}
        </div>
      </ScrollArea>
    </aside>
  );
}
