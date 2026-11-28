
import Image from "@tiptap/extension-image";
import { ReactNodeViewRenderer } from "@tiptap/react";

import { ResizableImageView } from "./resizable-image-view";

export const ResizableImage = Image.extend({
  name: "image",

  draggable: true,

  addAttributes() {
    return {
      ...this.parent?.(),

      width: {
        default: null,

        parseHTML: (element) => {
          const rawWidth = element.getAttribute("width");

          if (!rawWidth) return null;

          const width = Number(rawWidth);

          return Number.isFinite(width) && width > 0
            ? Math.round(width)
            : null;
        },

        renderHTML: (attributes) => {
          const width = attributes.width;

          if (
            typeof width !== "number" ||
            !Number.isFinite(width) ||
            width <= 0
          ) {
            return {};
          }

          return {
            width: Math.round(width),
          };
        },
      },

      alignment: {
        default: "center",

        parseHTML: (element) => {
          const alignment = element.getAttribute("data-alignment");

          return alignment === "left" ||
            alignment === "right" ||
            alignment === "center"
            ? alignment
            : "center";
        },

        renderHTML: (attributes) => ({
          "data-alignment":
            attributes.alignment === "left" ||
            attributes.alignment === "right"
              ? attributes.alignment
              : "center",
        }),
      },
    };
  },

  addNodeView() {
    return ReactNodeViewRenderer(ResizableImageView);
  },
});
