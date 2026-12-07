import { Mark, mergeAttributes } from "@tiptap/core";

export interface NoteHighlightOptions {
  HTMLAttributes: Record<string, unknown>;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    noteHighlight: {
      setNoteHighlight: (noteId: string) => ReturnType;
      unsetNoteHighlight: (noteId: string) => ReturnType;
    };
  }
}

export const NoteHighlight = Mark.create<NoteHighlightOptions>({
  name: "noteHighlight",

  inclusive: false,

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  addAttributes() {
    return {
      noteId: {
        default: null,

        parseHTML: (element) => element.getAttribute("data-note-id"),

        renderHTML: (attributes) => ({
          "data-note-id": attributes.noteId,
        }),
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: "span[data-note-id]",
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        class: "document-note-highlight",
      }),
      0,
    ];
  },

  addCommands() {
    return {
      setNoteHighlight:
        (noteId) =>
        ({ commands }) =>
          commands.setMark(this.name, { noteId }),

      unsetNoteHighlight:
        (noteId) =>
        ({ tr, dispatch }) => {
          const markType = this.type;
          const ranges: { from: number; to: number }[] = [];

          tr.doc.descendants((node, pos) => {
            if (!node.isText) return;

            const mark = markType.isInSet(node.marks);

            if (mark?.attrs.noteId === noteId) {
              ranges.push({
                from: pos,
                to: pos + node.nodeSize,
              });
            }
          });

          if (ranges.length === 0) return false;

          ranges.forEach(({ from, to }) => {
            tr.removeMark(from, to, markType);
          });

          if (dispatch) dispatch(tr);

          return true;
        },
    };
  },
});
