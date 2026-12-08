"use client";

import { useEffect, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import {
  AlertCircle,
  Check,
  Clock,
  CloudOff,
  LoaderCircle,
} from "lucide-react";

import { useAuthStore } from "@/stores/auth-store-ui";
import { useYjsDocument } from "@/hooks/use-yjs-document";
import { useDocumentPresence } from "@/hooks/use-document-presence";
import { useYjsCollaboration } from "@/hooks/use-yjs-collaboration";

import { DocumentEditor } from "@/components/documents/editor/document-editor";
import { DocumentToolbar } from "@/components/documents/editor/editor-toolbar";
import { CollaboratorAvatars } from "@/components/documents/editor/collaborator-avatars";
import { TypingIndicator } from "@/components/documents/editor/typing-indicator";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";

import { ConnectionNotice } from "./connection-notice";
import { cn } from "cn";
import {
  useCreateNoteForDocument,
  useGetNoteContent,
} from "@/hooks/use-document";
import { NoteContent } from "@/types/document.type";
import { CommentsSidebar } from "../comment/comment-sidebar";

interface EditorWorkspaceProps {
  documentId: string;
  title: string;
  content: Record<string, unknown> | null;
}

interface SaveStatusProps {
  status: "saving" | "saved" | "error" | "idle";
  hasUnsavedChanges: boolean;
}

const connectionLabels = {
  connecting: "Connecting",
  connected: "Live",
  reconnecting: "Reconnecting",
  disconnected: "Offline",
};

function SaveStatus({ status, hasUnsavedChanges }: SaveStatusProps) {
  const config = hasUnsavedChanges
    ? {
        label: "Unsaved changes",
        icon: Clock,
        className: "text-amber-600 dark:text-amber-400",
      }
    : {
        saving: {
          label: "Saving changes",
          icon: LoaderCircle,
          className: "text-muted-foreground",
        },
        saved: {
          label: "All changes saved",
          icon: Check,
          className: "text-emerald-600 dark:text-emerald-400",
        },
        error: {
          label: "Save failed",
          icon: CloudOff,
          className: "text-destructive",
        },
        idle: {
          label: "Ready",
          icon: Check,
          className: "text-muted-foreground",
        },
      }[status];

  const Icon = config.icon;

  return (
    <span
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 text-xs font-medium",
        config.className,
      )}
    >
      <Icon
        className={cn(
          "size-3.5 shrink-0",
          status === "saving" && !hasUnsavedChanges && "animate-spin",
        )}
      />
      <span className="whitespace-nowrap">{config.label}</span>
    </span>
  );
}

function ConnectionStatusIndicator({
  status,
}: {
  status: keyof typeof connectionLabels;
}) {
  const isConnected = status === "connected";
  const isConnecting = status === "connecting" || status === "reconnecting";

  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-md border px-2 text-xs font-medium",
        isConnected &&
          "border-emerald-500/20 bg-emerald-500/5 text-emerald-700 dark:text-emerald-400",
        isConnecting &&
          "border-amber-500/20 bg-amber-500/5 text-amber-700 dark:text-amber-400",
        status === "disconnected" &&
          "border-border bg-muted text-muted-foreground",
      )}
    >
      <span
        className={cn(
          "size-1.5 shrink-0 rounded-full",
          isConnected && "bg-emerald-500",
          isConnecting && "animate-pulse bg-amber-500",
          status === "disconnected" && "bg-muted-foreground",
        )}
      />
      {connectionLabels[status]}
    </span>
  );
}

function EditorWorkspaceSkeleton() {
  return (
    <div
      className="flex min-h-0 flex-1 flex-col gap-4 p-4 sm:p-6"
      aria-label="Loading editor"
      aria-busy="true"
    >
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-7 w-24 rounded-md" />
      </div>

      <Skeleton className="h-10 w-full rounded-md" />

      <div className="flex min-h-0 flex-1 flex-col gap-4 rounded-lg border border-border bg-card p-5 sm:p-8">
        <Skeleton className="h-5 w-2/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="mt-4 h-4 w-full" />
        <Skeleton className="h-4 w-10/12" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    </div>
  );
}

export function EditorWorkspace({
  documentId,
  title,
  content,
}: EditorWorkspaceProps) {
  const [editor, setEditor] = useState<Editor | null>(null);

  const accessToken = useAuthStore((state) => state.accessToken);
  const authStatus = useAuthStore((state) => state.status);
  const currentUserId = useAuthStore((state) => state.user?.id ?? "");

  const enabled = authStatus === "authenticated" && Boolean(accessToken);

  const {
    ydoc,
    isLoaded: isLocalDocumentLoaded,
    error: localDocumentError,
  } = useYjsDocument({ documentId });

  // fetch document notes
  const getDocumentNote = useGetNoteContent(documentId);

  // create note selection state
  const createNoteMutation = useCreateNoteForDocument(documentId);
  // create note selection state handler
  const handleAddNote = async ({
    from,
    to,
    content,
    commentContent,
  }: {
    from: number;
    to: number;
    content: string;
    commentContent: string;
  }) => {
    if (!editor || editor.isDestroyed) return;

    try {
      const note = (await createNoteMutation.mutateAsync({
        content,
        commentContent,
      })) as NoteContent;

      if (editor.isDestroyed) return;

      editor
        .chain()
        .setTextSelection({ from, to })
        .setNoteHighlight(note.id)
        .run();
    } catch (error) {
      console.error("Failed to create note:", error);
    }
  };

  const {
    presence,
    isConnected,
    error: presenceError,
    setStatus,
    setTyping,
    setCursor,
    cursorUpdates,
    retryJoin,
    isJoining,
    connectionStatus,
  } = useDocumentPresence({
    documentId,
    accessToken: enabled && accessToken ? accessToken : "",
    enabled,
  });

  const setCursorRef = useRef(setCursor);

  useEffect(() => {
    setCursorRef.current = setCursor;
  }, [setCursor]);

  const {
    isSynced,
    error: collaborationError,
    saveStatus,
    hasUnsavedChanges,
  } = useYjsCollaboration({
    documentId,
    accessToken: enabled && accessToken ? accessToken : "",
    ydoc,
    enabled: enabled && isLocalDocumentLoaded,
  });

  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [hasUnsavedChanges]);

  useEffect(() => {
    if (!editor || !isConnected || !isSynced) return;

    const handleSelectionUpdate = () => {
      const { from, to } = editor.state.selection;
      setCursorRef.current(from, to);
    };

    editor.on("selectionUpdate", handleSelectionUpdate);
    handleSelectionUpdate();

    return () => {
      editor.off("selectionUpdate", handleSelectionUpdate);
    };
  }, [editor, isConnected, isSynced]);

  useEffect(() => {
    if (!editor || !isConnected || !isSynced) return;

    let typingTimeout: ReturnType<typeof setTimeout> | undefined;

    const handleUpdate = () => {
      setTyping(true);

      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }

      typingTimeout = setTimeout(() => {
        setTyping(false);
      }, 1500);
    };

    editor.on("update", handleUpdate);

    return () => {
      editor.off("update", handleUpdate);

      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }

      setTyping(false);
    };
  }, [editor, isConnected, isSynced, setTyping]);

  useEffect(() => {
    if (!editor || !isConnected || !isSynced) return;

    const handleFocus = () => {
      setStatus("editing");
    };

    const handleBlur = () => {
      setStatus("viewing");
      setTyping(false);
    };

    editor.on("focus", handleFocus);
    editor.on("blur", handleBlur);

    return () => {
      editor.off("focus", handleFocus);
      editor.off("blur", handleBlur);

      setStatus("viewing");
      setTyping(false);
    };
  }, [editor, isConnected, isSynced, setStatus, setTyping]);

  if (authStatus === "loading") {
    return <EditorWorkspaceSkeleton />;
  }

  if (authStatus !== "authenticated" || !accessToken) {
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center p-6">
        <Alert className="max-w-md rounded-lg">
          <AlertCircle className="size-4" />
          <AlertTitle>Authentication required</AlertTitle>
          <AlertDescription>
            Please sign in again to access this document.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (localDocumentError) {
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center p-6">
        <Alert variant="destructive" className="max-w-lg rounded-lg">
          <AlertCircle className="size-4" />
          <AlertTitle>Unable to initialize document</AlertTitle>
          <AlertDescription className="wrap-break-words">
            {localDocumentError}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!isLocalDocumentLoaded) {
    return <EditorWorkspaceSkeleton />;
  }

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden">
      {/* Editor header */}
      <header className="flex shrink-0 flex-col gap-3 border-b border-border bg-background px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex min-w-0 items-center gap-3">
            <h2 className="min-w-0 truncate text-sm font-semibold text-foreground sm:text-base">
              {title}
            </h2>

            <div className="hidden shrink-0 sm:block">
              <CollaboratorAvatars users={presence?.users ?? []} />
            </div>
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
            <SaveStatus
              status={saveStatus}
              hasUnsavedChanges={hasUnsavedChanges}
            />

            <ConnectionStatusIndicator status={connectionStatus} />

            <div className="sm:hidden">
              <CollaboratorAvatars users={presence?.users ?? []} />
            </div>

            <TypingIndicator
              users={presence?.users ?? []}
              currentUserId={currentUserId}
            />
          </div>
        </div>
      </header>

      {/* Formatting toolbar */}
      <div className="z-10 shrink-0 border-b border-border bg-background">
        <DocumentToolbar editor={editor} />
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden flex-row">
        <aside className="hidden w-80 shrink-0 border-r border-border lg:block">
          <CommentsSidebar notes={getDocumentNote.data ?? []} />
        </aside>

        {/* Document canvas */}
        <main className="min-h-0 flex-1 overflow-y-auto bg-muted/40 p-3 sm:p-5">
          <div className="mx-auto min-h-full w-full max-w-5xl rounded-lg border border-border bg-card shadow-sm">
            <DocumentEditor
              content={content}
              notes={getDocumentNote.data ?? []}
              onChange={() => {
                // Collaborative changes are managed by Yjs.
              }}
              onEditorReady={setEditor}
              onAddNote={handleAddNote}
              ydoc={ydoc}
              collaborative
              remoteCursors={cursorUpdates}
            />
          </div>
        </main>
      </div>

      {/* Connection and collaboration errors */}
      {presenceError && (
        <div className="shrink-0 border-t border-border">
          <ConnectionNotice
            message={presenceError}
            isRetrying={isJoining}
            onRetry={retryJoin}
          />
        </div>
      )}

      {collaborationError && (
        <div className="shrink-0 border-t border-border bg-destructive/5 px-4 py-2">
          <p className="flex items-center gap-2 text-xs text-destructive">
            <AlertCircle className="size-3.5 shrink-0" />
            <span className="wrap-break-words">
              Collaboration: {collaborationError}
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
