"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import { EditorContent, useEditor } from "@tiptap/react";
import type { Editor, JSONContent } from "@tiptap/react";

import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Color from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import { TextStyle } from "@tiptap/extension-text-style";
import { Extension } from "@tiptap/core";
import TextAlign from "@tiptap/extension-text-align";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import FontFamily from "@tiptap/extension-font-family";
import Link from "@tiptap/extension-link";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import Collaboration from "@tiptap/extension-collaboration";

import type * as Y from "yjs";

import { ResizableImage } from "@/components/documents/editor/extensions/resize-image";
import { RemoteCursor } from "@/components/documents/editor/extensions/remote-cursor";
import type { RemoteCursorUpdate } from "@/hooks/use-document-presence";
import { NoteHighlight } from "./extensions/note-highlighter";
import { NoteContent } from "@/types/document.type";
import { env } from "@/libs/env";

interface DocumentEditorProps {
  content:
    | {
        text: string;
        richText: JSONContent;
      }
    | Record<string, unknown>
    | null;
  notes: NoteContent[];
  onChange: (content: { text: string; richText: JSONContent }) => void;
  onEditorReady?: (editor: Editor | null) => void;
  ydoc: Y.Doc;
  collaborative?: boolean;
  remoteCursors?: RemoteCursorUpdate[];
  onAddNote?: (selection: {
    from: number;
    to: number;
    content: string;
    commentContent: string;
  }) => void;
}

interface NoteSelection {
  from: number;
  to: number;
  text: string;
  top: number;
  left: number;
}

function parseEditorContent(
  content: Record<string, unknown> | null,
): JSONContent {
  if (!content) {
    return {
      type: "doc",
      content: [{ type: "paragraph" }],
    };
  }

  const nestedContent =
    content.text &&
    typeof content.text === "object" &&
    !Array.isArray(content.text)
      ? (content.text as Record<string, unknown>)
      : null;

  const richText = content.richText ?? nestedContent?.richText;

  if (richText && typeof richText === "object") {
    return richText as JSONContent;
  }

  const text =
    typeof content.text === "string"
      ? content.text
      : typeof nestedContent?.text === "string"
        ? nestedContent.text
        : "";

  if (text.length > 0) {
    return {
      type: "doc",
      content: text.split("\n").map((line) => ({
        type: "paragraph",
        ...(line
          ? {
              content: [
                {
                  type: "text",
                  text: line,
                },
              ],
            }
          : {}),
      })),
    };
  }

  return {
    type: "doc",
    content: [{ type: "paragraph" }],
  };
}

const FontSize = Extension.create({
  name: "fontSize",

  addGlobalAttributes() {
    return [
      {
        types: ["textStyle"],
        attributes: {
          fontSize: {
            default: null,

            parseHTML: (element) => {
              return element.style.fontSize || null;
            },

            renderHTML: (attributes) => {
              if (!attributes.fontSize) return {};

              return {
                style: `font-size: ${attributes.fontSize}`,
              };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      setFontSize:
        (fontSize: string) =>
        ({ chain }) =>
          chain().setMark("textStyle", { fontSize }).run(),

      unsetFontSize:
        () =>
        ({ chain }) =>
          chain()
            .setMark("textStyle", { fontSize: null })
            .removeEmptyTextStyle()
            .run(),
    };
  },
});

export function DocumentEditor({
  content,
  onChange,
  onEditorReady,
  onAddNote,
  ydoc,
  collaborative = false,
  remoteCursors = [],
  notes = [],
}: DocumentEditorProps) {
  const [noteSelection, setNoteSelection] = useState<NoteSelection | null>(
    null,
  );
  const [activeNote, setActiveNote] = useState<{
    note: NoteContent;
    top: number;
    left: number;
  } | null>(null);
  const [isCommentFormOpen, setIsCommentFormOpen] = useState(false);
  const [commentText, setCommentText] = useState("");

  const handleNoteClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const highlight = target.closest("[data-note-id]");

    if (!highlight) return;

    const noteId = highlight.getAttribute("data-note-id");
    const note = notes.find((item) => item.id === noteId);

    if (!note) return;

    const rect = highlight.getBoundingClientRect();

    setActiveNote({
      note,
      top: rect.top - 8,
      left: rect.left + rect.width / 2,
    });
  };

  const updateNoteSelection = (editor: Editor) => {
    const { from, to, empty } = editor.state.selection;

    if (empty || from === to) {
      setNoteSelection(null);
      return;
    }

    const text = editor.state.doc.textBetween(from, to, " ");

    if (!text.trim()) {
      setNoteSelection(null);
      return;
    }

    const start = editor.view.coordsAtPos(from);
    const end = editor.view.coordsAtPos(to);

    setNoteSelection({
      from,
      to,
      text,
      top: Math.max(start.top, end.top) - 8,
      left: (start.left + end.left) / 2,
    });
  };

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        undoRedo: collaborative ? false : undefined,
        blockquote: {
          HTMLAttributes: {
            class: "document-blockquote",
          },
        },
        link: false,
        underline: false,
      }),

      ...(collaborative
        ? [
            Collaboration.configure({
              document: ydoc,
              field: "default",
            }),
          ]
        : []),

      RemoteCursor,

      Link.configure({
        openOnClick: false,
        autolink: true,
      }),

      ResizableImage.configure({
        inline: false,
        allowBase64: false,
      }),

      Underline,
      TextStyle,
      FontFamily,
      Color,

      Highlight.configure({
        multicolor: true,
        HTMLAttributes: {
          class: "document-highlight",
        },
      }),

      NoteHighlight,

      FontSize,

      TextAlign.configure({
        types: ["heading", "paragraph"],
        alignments: ["left", "center", "right", "justify"],
        defaultAlignment: "left",
      }),

      TaskList,

      TaskItem.configure({
        nested: true,
      }),

      Table.configure({
        resizable: true,
        HTMLAttributes: {
          class: "document-table",
        },
      }),

      TableRow,
      TableHeader,
      TableCell,
    ],

    content: collaborative ? undefined : parseEditorContent(content),

    immediatelyRender: false,

    onUpdate: ({ editor }) => {
      if (collaborative) return;

      onChange({
        text: editor.getText(),
        richText: editor.getJSON(),
      });
    },

    editorProps: {
      attributes: {
        class: [
          "document-editor-content",
          "min-h-[245mm]",
          "w-full",
          "px-6 py-8 sm:px-10 sm:py-10",
          "outline-none",
          "text-[12pt] leading-7 text-foreground",
          "selection:bg-primary/15",
        ].join(" "),
        "aria-label": "Document editor",
      },
    },

    onSelectionUpdate: ({ editor }) => {
      updateNoteSelection(editor);
    },
  });

  // Expose the editor instance to the parent.
  useEffect(() => {
    onEditorReady?.(editor);

    return () => {
      onEditorReady?.(null);
    };
  }, [editor, onEditorReady]);

  // Sync content loaded asynchronously from the API.
  useEffect(() => {
    if (collaborative || !editor || editor.isDestroyed) {
      return;
    }

    const incomingContent = parseEditorContent(content);
    const currentContent = editor.getJSON();

    if (JSON.stringify(currentContent) !== JSON.stringify(incomingContent)) {
      editor.commands.setContent(incomingContent, {
        emitUpdate: false,
      });
    }
  }, [editor, content, collaborative]);

  // Update remote cursor decorations when presence changes.
  useEffect(() => {
    if (!editor || editor.isDestroyed || !collaborative) {
      return;
    }

    editor.commands.setRemoteCursors(remoteCursors);
  }, [editor, collaborative, remoteCursors]);

  return (
    <>
      <div
        className="relative"
        onMouseOver={handleNoteClick}
        onMouseLeave={() => setActiveNote(null)}
      >
        <EditorContent
          editor={editor}
          className="document-editor min-w-0 w-full"
        />

        {activeNote && (
          <div
            className="fixed z-50 -translate-x-1/2 -translate-y-full"
            style={{
              top: activeNote.top,
              left: activeNote.left,
            }}
          >
            <div className="w-72 rounded-lg border bg-background p-3 shadow-lg">
              {/* User information */}
              <div className="mb-3 flex items-center gap-2">
                {activeNote.note.user.avatar?.path ? (
                  <Image
                    src={`${env.urls.ImagekitUrl}${activeNote.note.user.avatar.path}`}
                    alt=""
                    width={28}
                    height={28}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-xs">
                    {activeNote.note.user.name.charAt(0).toUpperCase()}
                  </div>
                )}

                <span className="text-sm font-medium">
                  {activeNote.note.user.name}
                </span>
              </div>

              {/* Selected document text */}
              <div className="mb-3 rounded-md bg-muted p-2">
                <p className="mb-1 text-xs font-medium text-muted-foreground">
                  Selected text
                </p>

                <p className="text-sm">{activeNote.note.content}</p>
              </div>

              {/* User comment */}
              <div>
                <p className="mb-1 text-xs font-medium text-muted-foreground">
                  Comment
                </p>

                <p className="text-sm">{activeNote.note.commentContent}</p>
              </div>

              {/* Actions */}
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  className="rounded-md border px-3 py-1.5 text-xs hover:bg-muted"
                  onClick={() => setActiveNote(null)}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="rounded-md bg-destructive px-3 py-1.5 text-xs text-destructive-foreground hover:opacity-90"
                  onClick={() => {
                    if (!editor || editor.isDestroyed) return;

                    editor.chain().unsetNoteHighlight(activeNote.note.id).run();

                    setActiveNote(null);
                  }}
                >
                  Remove Highlight
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      {noteSelection && (
        <div
          className="fixed z-50 -translate-x-1/2 -translate-y-full"
          style={{
            top: noteSelection.top,
            left: noteSelection.left,
          }}
        >
          {!isCommentFormOpen ? (
            <button
              type="button"
              className="rounded-md border bg-background px-3 py-2 text-sm font-medium shadow-md hover:bg-muted"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setIsCommentFormOpen(true)}
            >
              + Add Comment
            </button>
          ) : (
            <div className="w-72 rounded-lg border bg-background p-3 shadow-lg">
              <p className="mb-2 text-sm font-medium">Add a comment</p>

              <textarea
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                placeholder="Write your comment..."
                maxLength={1000}
                rows={3}
                className="w-full resize-none rounded-md border bg-background p-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                autoFocus
              />

              <div className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  className="rounded-md px-3 py-1.5 text-sm hover:bg-muted"
                  onClick={() => {
                    setIsCommentFormOpen(false);
                    setCommentText("");
                  }}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={!commentText.trim()}
                  className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground disabled:opacity-50"
                  onClick={() => {
                    onAddNote?.({
                      from: noteSelection.from,
                      to: noteSelection.to,
                      content: noteSelection.text,
                      commentContent: commentText.trim(),
                    });

                    setCommentText("");
                    setIsCommentFormOpen(false);
                    setNoteSelection(null);
                  }}
                >
                  Comment
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
