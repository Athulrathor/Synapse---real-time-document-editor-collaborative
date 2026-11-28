
"use client";

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  GripVertical,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react";

type ImageAlignment = "left" | "center" | "right";

export function ResizableImageView({
  node,
  updateAttributes,
  selected,
}: NodeViewProps) {
  const imageRef = useRef<HTMLImageElement>(null);
  const resizeCleanupRef = useRef<(() => void) | null>(null);
  const [resizing, setResizing] = useState(false);

  const alignment: ImageAlignment =
    node.attrs.alignment === "left" || node.attrs.alignment === "right"
      ? node.attrs.alignment
      : "center";

  const setAlignment = useCallback(
    (value: ImageAlignment) => {
      updateAttributes({ alignment: value });
    },
    [updateAttributes],
  );

  useEffect(() => {
    return () => {
      resizeCleanupRef.current?.();
    };
  }, []);

  const startResize = (event: React.PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (resizeCleanupRef.current) {
      resizeCleanupRef.current();
    }

    const image = imageRef.current;
    if (!image) return;

    const startX = event.clientX;
    const startWidth = image.getBoundingClientRect().width;
    const editorWidth =
      image.closest(".tiptap")?.getBoundingClientRect().width ?? 1200;

    const maxWidth = Math.max(50, Math.min(1200, editorWidth));
    const minWidth = Math.min(50, maxWidth);

    let currentWidth = startWidth;

    const handleMove = (moveEvent: PointerEvent) => {
      currentWidth = Math.max(
        minWidth,
        Math.min(maxWidth, startWidth + moveEvent.clientX - startX),
      );

      image.style.width = `${currentWidth}px`;
      image.style.height = "auto";
    };

    const cleanup = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleCancel);
      resizeCleanupRef.current = null;
      setResizing(false);
    };

    const handleUp = () => {
      updateAttributes({ width: Math.round(currentWidth) });
      cleanup();
    };

    const handleCancel = () => {
      image.style.width =
        typeof node.attrs.width === "number"
          ? `${node.attrs.width}px`
          : "";
      image.style.height = "auto";
      cleanup();
    };

    resizeCleanupRef.current = cleanup;
    setResizing(true);

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleCancel);
  };

  const alignmentOptions: {
    value: ImageAlignment;
    label: string;
    icon: typeof AlignLeft;
  }[] = [
    { value: "left", label: "Align left", icon: AlignLeft },
    { value: "center", label: "Align center", icon: AlignCenter },
    { value: "right", label: "Align right", icon: AlignRight },
  ];

  return (
    <NodeViewWrapper
      className="my-5 w-full"
      data-alignment={alignment}
      style={{ textAlign: alignment }}
    >
      {selected && (
        <div
          contentEditable={false}
          className="mb-3 inline-flex items-center gap-1 rounded-lg border border-border bg-background p-1 shadow-sm"
          role="toolbar"
          aria-label="Image alignment"
        >
          {alignmentOptions.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              title={label}
              aria-label={label}
              aria-pressed={alignment === value}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setAlignment(value)}
              className={`flex size-8 items-center justify-center rounded-md transition-colors ${
                alignment === value
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon className="size-4" />
            </button>
          ))}
        </div>
      )}

      <div className="relative block w-full">
        <span
          className="relative inline-block max-w-full"
          contentEditable={false}
        >
          {selected && (
            <span
              data-drag-handle
              contentEditable={false}
              title="Drag image to another position"
              className="absolute -left-8 top-1/2 z-10 flex size-7 -translate-y-1/2 cursor-grab items-center justify-center rounded-md border border-border bg-background text-muted-foreground shadow-sm transition-colors hover:bg-muted active:cursor-grabbing"
            >
              <GripVertical className="size-4" />
            </span>
          )}

          <img
            ref={imageRef}
            src={node.attrs.src}
            alt={node.attrs.alt ?? ""}
            draggable={false}
            className={`block h-auto max-w-full rounded-md ${
              selected ? "outline outline-2 outline-primary/50 outline-offset-2" : ""
            }`}
            style={{
              width:
                typeof node.attrs.width === "number"
                  ? `${node.attrs.width}px`
                  : undefined,
            }}
          />

          {selected && (
            <button
              type="button"
              aria-label="Resize image"
              title="Drag to resize"
              onPointerDown={startResize}
              className={`absolute -bottom-2 -right-2 z-10 flex size-4 cursor-nwse-resize items-center justify-center rounded-sm border-2 border-background bg-primary transition-transform ${
                resizing ? "scale-110" : ""
              }`}
            />
          )}
        </span>
      </div>
    </NodeViewWrapper>
  );
}
