import React from "react";
import { flushSync } from "react-dom";
import { IS_RENDERED_BY_UNIFORM_ATTRIBUTE, type ComponentInstance } from "@uniformdev/canvas";
import { cn } from "@/lib/utils";
import { useIsCanvasEditor, useSelectInCanvas } from "@/utilities/canvas/editorSelection";

const uniformInteractive = { [IS_RENDERED_BY_UNIFORM_ATTRIBUTE]: true };

/**
 * Editor-only slide picker ("SLIDES 1 2 3").
 *
 * Shown in Canvas edit mode only, never in Canvas preview mode or on the site.
 * A click shows that slide and selects it in the component tree, so its fields
 * open in the property panel. `data-is-rendered-by-uniform` keeps Canvas from
 * turning the click into a selection of the carousel itself.
 */
export function CanvasSlideSwitcher({
  slides,
  active,
  onSelect,
  label = "Slides",
}: {
  slides: ComponentInstance[] | undefined;
  active: number;
  onSelect: (index: number) => void;
  label?: string;
}) {
  const isEditing = useIsCanvasEditor();
  const selectInCanvas = useSelectInCanvas();
  const items = slides ?? [];

  if (!isEditing || items.length < 2) return null;

  return (
    <div
      role="toolbar"
      aria-label={label}
      className="pointer-events-auto flex items-center gap-0.5 rounded-full bg-gray-900/90 px-2 py-1 text-white shadow-lg ring-1 ring-white/30 backdrop-blur"
      {...uniformInteractive}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <span className="px-1.5 text-[10px] font-medium tracking-[0.16em] text-white/60">
        {label.toUpperCase()}
      </span>
      {items.map((slide, index) => {
        const title = slideTitle(slide, index);
        const current = index === active;

        return (
          <button
            key={slide._id ?? index}
            type="button"
            title={title}
            aria-label={title}
            aria-current={current ? "true" : undefined}
            {...uniformInteractive}
            onPointerDownCapture={(event) => {
              if (event.button !== 0) return;
              event.preventDefault();
              event.stopPropagation();
              // Paint the slide first so the Canvas highlighter measures the
              // slide that is on screen.
              flushSync(() => onSelect(index));
              selectInCanvas(slide._id);
            }}
            className={cn(
              "min-w-7 rounded-full px-1.5 py-1 text-[11px] tabular-nums transition-colors",
              current ? "bg-white text-gray-900" : "text-white/80 hover:bg-white/15 hover:text-white"
            )}
          >
            {index + 1}
          </button>
        );
      })}
    </div>
  );
}

function slideTitle(slide: ComponentInstance, index: number) {
  const param = slide.parameters?.title;
  const value =
    typeof param?.value === "string"
      ? param.value
      : Object.values((param?.locales as Record<string, unknown> | undefined) ?? {}).find(
          (v): v is string => typeof v === "string" && v.length > 0
        );
  return value || `Slide ${index + 1}`;
}
