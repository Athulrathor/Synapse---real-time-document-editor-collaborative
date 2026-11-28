
"use client";

import { useState } from "react";
import type { Editor } from "@tiptap/react";
import { useEditorState } from "@tiptap/react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  Heading1,
  Heading2,
  Highlighter,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  ListTodo,
  Minus,
  MoreHorizontal,
  Plus,
  Redo2,
  Strikethrough,
  Table as TableIcon,
  Underline as UnderlineIcon,
  Undo2,
  Unlink,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";

interface DocumentToolbarProps {
  editor: Editor | null;
}

function ToolbarButton({
  label,
  active = false,
  disabled = false,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button
      type="button"
      variant={active ? "secondary" : "ghost"}
      size="icon-sm"
      className="size-8 shrink-0 rounded-md"
      aria-label={label}
      title={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

function isSafeUrl(value: string): string | null {
  try {
    const url = new URL(
      /^https?:\/\//i.test(value) ? value : `https://${value}`,
    );

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

export function DocumentToolbar({ editor }: DocumentToolbarProps) {
  const [fontSize, setFontSize] = useState("12");
  const [fontFamily, setFontFamily] = useState("Arial");

  const [linkUrl, setLinkUrl] = useState("");
  const [linkOpen, setLinkOpen] = useState(false);

  const [imageUrl, setImageUrl] = useState("");
  const [imageOpen, setImageOpen] = useState(false);

  const editorState = useEditorState({
    editor,
    selector: ({ editor }) => ({
      canUndo: editor?.can().undo() ?? false,
      canRedo: editor?.can().redo() ?? false,
      bold: editor?.isActive("bold") ?? false,
      italic: editor?.isActive("italic") ?? false,
      underline: editor?.isActive("underline") ?? false,
      strike: editor?.isActive("strike") ?? false,
      bulletList: editor?.isActive("bulletList") ?? false,
      orderedList: editor?.isActive("orderedList") ?? false,
      taskList: editor?.isActive("taskList") ?? false,
      heading1: editor?.isActive("heading", { level: 1 }) ?? false,
      heading2: editor?.isActive("heading", { level: 2 }) ?? false,
      link: editor?.isActive("link") ?? false,
      highlight: editor?.isActive("highlight") ?? false,
      blockquote: editor?.isActive("blockquote") ?? false,
    }),
  });

  if (!editor) return null;

  const applyFontSize = (value: string) => {
    const size = Number(value);

    if (!Number.isFinite(size) || size < 8 || size > 96) {
      return;
    }

    editor.chain().focus().setFontSize(`${size}pt`).run();
    setFontSize(String(size));
  };

  const changeFontSize = (amount: number) => {
    const currentSize = Number(fontSize) || 12;
    const nextSize = Math.min(96, Math.max(8, currentSize + amount));

    applyFontSize(String(nextSize));
  };

  const insertImage = () => {
    const safeUrl = isSafeUrl(imageUrl.trim());

    if (!safeUrl) return;

    editor
      .chain()
      .focus()
      .setImage({
        src: safeUrl,
        alt: "Document image",
      })
      .run();

    setImageUrl("");
    setImageOpen(false);
  };

  const applyLink = () => {
    const safeUrl = isSafeUrl(linkUrl.trim());

    if (!safeUrl) return;

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: safeUrl })
      .run();

    setLinkOpen(false);
  };

  const isEditable = editor.isEditable;

  return (
    <div className="flex w-full min-w-0 items-center gap-1 overflow-x-auto border-b border-border bg-background px-3 py-2 [scrollbar-width:thin]">
      <div className="flex shrink-0 items-center gap-1">
        <ToolbarButton
          label="Undo"
          disabled={!editorState?.canUndo || !isEditable}
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo2 className="size-4" />
        </ToolbarButton>

        <ToolbarButton
          label="Redo"
          disabled={!editorState?.canRedo || !isEditable}
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo2 className="size-4" />
        </ToolbarButton>
      </div>

      <Separator orientation="vertical" className="mx-1 h-6 shrink-0" />

      <div className="flex h-8 shrink-0 items-center gap-1 rounded-md border border-border px-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="size-6"
          aria-label="Decrease font size"
          disabled={!isEditable}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => changeFontSize(-1)}
        >
          <Minus className="size-3.5" />
        </Button>

        <Input
          aria-label="Font size in points"
          type="number"
          min={8}
          max={96}
          value={fontSize}
          disabled={!isEditable}
          className="h-7 w-10 border-0 bg-transparent px-0 text-center text-xs shadow-none focus-visible:ring-1"
          onChange={(event) => setFontSize(event.target.value)}
          onBlur={() => applyFontSize(fontSize)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              applyFontSize(fontSize);
              event.currentTarget.blur();
            }
          }}
        />

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="size-6"
          aria-label="Increase font size"
          disabled={!isEditable}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => changeFontSize(1)}
        >
          <Plus className="size-3.5" />
        </Button>
      </div>

      <Separator orientation="vertical" className="mx-1 h-6 shrink-0" />

      <Select
        value={fontFamily}
        disabled={!isEditable}
        onValueChange={(value) => {
          setFontFamily(value);
          editor.chain().focus().setFontFamily(value).run();
        }}
      >
        <SelectTrigger
          className="h-8 w-[116px] shrink-0 border-border bg-background text-xs"
          aria-label="Font family"
        >
          <SelectValue placeholder="Font" />
        </SelectTrigger>

        <SelectContent>
          <SelectItem value="Arial">Arial</SelectItem>
          <SelectItem value="Georgia">Georgia</SelectItem>
          <SelectItem value="Verdana">Verdana</SelectItem>
          <SelectItem value="Tahoma">Tahoma</SelectItem>
          <SelectItem value="Times New Roman">Times New Roman</SelectItem>
          <SelectItem value="Courier New">Courier New</SelectItem>
        </SelectContent>
      </Select>

      <Separator orientation="vertical" className="mx-1 h-6 shrink-0" />

      <div className="flex shrink-0 items-center gap-0.5">
        <ToolbarButton
          label="Bold"
          active={!!editorState?.bold}
          disabled={!isEditable}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="size-4" />
        </ToolbarButton>

        <ToolbarButton
          label="Italic"
          active={!!editorState?.italic}
          disabled={!isEditable}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="size-4" />
        </ToolbarButton>

        <ToolbarButton
          label="Underline"
          active={!!editorState?.underline}
          disabled={!isEditable}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <UnderlineIcon className="size-4" />
        </ToolbarButton>
      </div>

      <Separator orientation="vertical" className="mx-1 h-6 shrink-0" />

      <div className="flex shrink-0 items-center gap-0.5">
        <ToolbarButton
          label="Bulleted list"
          active={!!editorState?.bulletList}
          disabled={!isEditable}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List className="size-4" />
        </ToolbarButton>

        <ToolbarButton
          label="Numbered list"
          active={!!editorState?.orderedList}
          disabled={!isEditable}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="size-4" />
        </ToolbarButton>
      </div>

      <Separator orientation="vertical" className="mx-1 h-6 shrink-0" />

      <Popover open={imageOpen} onOpenChange={setImageOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="size-8 shrink-0"
            aria-label="Insert image"
            title="Insert image"
            disabled={!isEditable}
          >
            <ImagePlus className="size-4" />
          </Button>
        </PopoverTrigger>

        <PopoverContent align="start" className="w-[min(18rem,calc(100vw-2rem))]">
          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              insertImage();
            }}
          >
            <div className="space-y-1.5">
              <label
                htmlFor="document-image-url"
                className="text-sm font-medium"
              >
                Image URL
              </label>

              <Input
                id="document-image-url"
                type="url"
                placeholder="https://example.com/image.png"
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
                required
              />
            </div>

            <Button type="submit" size="sm" className="w-full">
              Insert image
            </Button>
          </form>
        </PopoverContent>
      </Popover>

      <Popover
        open={linkOpen}
        onOpenChange={(open) => {
          setLinkOpen(open);

          if (open) {
            setLinkUrl(editor.getAttributes("link").href ?? "");
          }
        }}
      >
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant={editorState?.link ? "secondary" : "ghost"}
            size="icon-sm"
            className="size-8 shrink-0"
            aria-label="Insert or edit link"
            title="Insert or edit link"
            disabled={!isEditable}
          >
            <Link2 className="size-4" />
          </Button>
        </PopoverTrigger>

        <PopoverContent align="start" className="w-[min(18rem,calc(100vw-2rem))]">
          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              applyLink();
            }}
          >
            <div className="space-y-1.5">
              <label
                htmlFor="document-link-url"
                className="text-sm font-medium"
              >
                Link URL
              </label>

              <Input
                id="document-link-url"
                type="url"
                placeholder="https://example.com"
                value={linkUrl}
                onChange={(event) => setLinkUrl(event.target.value)}
                required
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              {editorState?.link && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    editor.chain().focus().unsetLink().run();
                    setLinkOpen(false);
                  }}
                >
                  <Unlink className="mr-2 size-4" />
                  Remove
                </Button>
              )}

              <Button type="submit" size="sm" className="ml-auto">
                Apply link
              </Button>
            </div>
          </form>
        </PopoverContent>
      </Popover>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="size-8 shrink-0"
            aria-label="Insert table"
            title="Insert table"
            disabled={!isEditable}
          >
            <TableIcon className="size-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="start">
          <DropdownMenuLabel>Insert table</DropdownMenuLabel>

          {[3, 4, 5].map((size) => (
            <DropdownMenuItem
              key={size}
              onSelect={() => {
                editor
                  .chain()
                  .focus()
                  .insertTable({
                    rows: size,
                    cols: size,
                    withHeaderRow: true,
                  })
                  .run();
              }}
            >
              {size} × {size} table
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <div className="ml-auto flex shrink-0 items-center">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="size-8"
              aria-label="More formatting options"
              title="More formatting options"
            >
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            className="max-h-[min(70vh,400px)] w-56 overflow-y-auto"
          >
            <DropdownMenuLabel>Text styles</DropdownMenuLabel>

            <DropdownMenuItem
              disabled={!isEditable}
              onSelect={() => editor.chain().focus().setParagraph().run()}
            >
              Paragraph
            </DropdownMenuItem>

            <DropdownMenuItem
              disabled={!isEditable}
              onSelect={() =>
                editor.chain().focus().toggleHeading({ level: 1 }).run()
              }
            >
              <Heading1 className="mr-2 size-4" />
              Heading 1
            </DropdownMenuItem>

            <DropdownMenuItem
              disabled={!isEditable}
              onSelect={() =>
                editor.chain().focus().toggleHeading({ level: 2 }).run()
              }
            >
              <Heading2 className="mr-2 size-4" />
              Heading 2
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuLabel>Formatting</DropdownMenuLabel>

            <DropdownMenuItem
              disabled={!isEditable}
              onSelect={() => editor.chain().focus().toggleStrike().run()}
            >
              <Strikethrough className="mr-2 size-4" />
              Strikethrough
            </DropdownMenuItem>

            <DropdownMenuItem
              disabled={!isEditable}
              onSelect={() => editor.chain().focus().toggleHighlight().run()}
            >
              <Highlighter className="mr-2 size-4" />
              Highlight
            </DropdownMenuItem>

            <DropdownMenuItem
              disabled={!isEditable}
              onSelect={() => editor.chain().focus().toggleBlockquote().run()}
            >
              Blockquote
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuLabel>Lists and alignment</DropdownMenuLabel>

            <DropdownMenuItem
              disabled={!isEditable}
              onSelect={() => editor.chain().focus().toggleTaskList().run()}
            >
              <ListTodo className="mr-2 size-4" />
              Checklist
            </DropdownMenuItem>

            <DropdownMenuItem
              disabled={!isEditable}
              onSelect={() => editor.chain().focus().setTextAlign("left").run()}
            >
              <AlignLeft className="mr-2 size-4" />
              Align left
            </DropdownMenuItem>

            <DropdownMenuItem
              disabled={!isEditable}
              onSelect={() =>
                editor.chain().focus().setTextAlign("center").run()
              }
            >
              <AlignCenter className="mr-2 size-4" />
              Align center
            </DropdownMenuItem>

            <DropdownMenuItem
              disabled={!isEditable}
              onSelect={() =>
                editor.chain().focus().setTextAlign("right").run()
              }
            >
              <AlignRight className="mr-2 size-4" />
              Align right
            </DropdownMenuItem>

            <DropdownMenuItem
              disabled={!isEditable}
              onSelect={() =>
                editor.chain().focus().setTextAlign("justify").run()
              }
            >
              <AlignJustify className="mr-2 size-4" />
              Justify
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              disabled={!isEditable}
              onSelect={() => editor.chain().focus().setHorizontalRule().run()}
            >
              <Minus className="mr-2 size-4" />
              Horizontal divider
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
