import React, { useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { ComponentInstance } from "@uniformdev/canvas";
import {
  registerUniformComponent,
  UniformSlot,
  type ComponentProps,
  type UniformSlotWrapperComponentProps,
} from "@uniformdev/canvas-react";
import { cn } from "@/lib/utils";
import {
  canvasControlProps,
  useIsCanvasEditor,
  useSelectedBranch,
  useSelectInCanvas,
} from "@/utilities/canvas/editorSelection";
import { CanvasSlideSwitcher } from "./CanvasSlideSwitcher";
import {
  CarouselContext,
  SlideContext,
  type SlideAlign,
  type SlideHeight,
  type SlideOverlay,
} from "./context";

export type CarouselProps = ComponentProps<{
  label?: string;
  autoplay?: boolean;
  interval?: number | string;
  height?: SlideHeight;
  align?: SlideAlign;
  overlay?: SlideOverlay;
}>;

/**
 * Only elements marked `data-slide` are slides. In Canvas edit mode every slot
 * child is bracketed by `<template>` markers, which Embla would otherwise count
 * as empty slides.
 */
const SLIDE_SELECTOR = ":scope > [data-slide]";

/** The slide shown in the editor; -1 on the site, where Embla shows them all. */
const EditorSlideContext = React.createContext(-1);

/** Gives each slot child its position, and hides all but the editor's slide. */
function SlideItems({ items }: UniformSlotWrapperComponentProps) {
  const current = React.useContext(EditorSlideContext);
  return (
    <>
      {items.map((item, index) => (
        <SlideContext.Provider
          key={index}
          value={{
            index,
            count: items.length,
            hidden: current >= 0 && index !== current,
          }}
        >
          {item}
        </SlideContext.Provider>
      ))}
    </>
  );
}

/** `prefers-reduced-motion: reduce`, read after mount so server and client agree. */
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

/**
 * Carousel of `carouselSlide`s, one per view, with arrows, dots and optional
 * autoplay.
 *
 * In the Canvas editor it hands control to the author:
 * - Embla, autoplay and dragging are off and only the current slide is
 *   rendered, so a click selects a slide instead of moving it, and the Canvas
 *   outline and "Add" placeholders always match the slide on screen;
 * - selecting a slide (or anything in it) in the component tree shows it, and
 *   it stays shown while you edit;
 * - arrows and dots move to a slide and select it;
 * - a SLIDES bar (editor only) jumps straight to any slide.
 */
export const Carousel: React.FC<CarouselProps> = ({
  component,
  label,
  autoplay = false,
  interval,
  height = "standard",
  align = "left",
  overlay = "medium",
}) => {
  const slides = useMemo(
    () => (component?.slots?.slides as ComponentInstance[] | undefined) ?? [],
    [component],
  );
  const isEditing = useIsCanvasEditor();
  const selectInCanvas = useSelectInCanvas();
  const reducedMotion = usePrefersReducedMotion();
  const seconds = Number(interval);
  const delay = (Number.isFinite(seconds) && seconds > 0 ? seconds : 6) * 1000;

  // Autoplay stops for visitors who ask for reduced motion, and in the editor.
  const autoplayOn = autoplay && !isEditing && !reducedMotion;
  const plugins = useMemo(
    () =>
      autoplayOn
        ? [
            Autoplay({
              delay,
              stopOnMouseEnter: true,
              stopOnInteraction: false,
              stopOnFocusIn: true,
            }),
          ]
        : [],
    [autoplayOn, delay],
  );
  // Embla only runs on the site and in Canvas preview mode. In the editor it
  // would apply a jump on the next animation frame, after Canvas has already
  // measured the selected slide, leaving the outline on the old position.
  const [emblaRef, embla] = useEmblaCarousel(
    { loop: true, duration: 20, slides: SLIDE_SELECTOR, active: !isEditing },
    plugins,
  );

  const [selected, setSelected] = useState(0);
  const [snapCount, setSnapCount] = useState(slides.length);
  const [paused, setPaused] = useState(false);
  // The slide shown in the editor.
  const [pinned, setPinned] = useState(0);

  useEffect(() => {
    if (!embla || isEditing) return;
    const sync = () => {
      setSelected(embla.selectedScrollSnap());
      setSnapCount(embla.scrollSnapList().length);
    };
    sync();
    embla.on("select", sync).on("reInit", sync);
    return () => {
      embla.off("select", sync).off("reInit", sync);
    };
  }, [embla, isEditing]);

  const count = isEditing ? slides.length : snapCount;
  const current = isEditing
    ? Math.min(pinned, Math.max(slides.length - 1, 0))
    : selected;

  // Editor: show a slide and select it, so the outline and fields follow.
  // flushSync paints the slide before Canvas measures it.
  const goInEditor = (index: number) => {
    const target = ((index % count) + count) % count;
    flushSync(() => setPinned(target));
    const id = slides[target]?._id;
    if (id && !id.startsWith("$")) selectInCanvas(id);
  };

  // Follow the Canvas selection: a slide picked in the component tree (or
  // anything inside it) becomes the pinned slide.
  const selectedBranch = useSelectedBranch(slides);
  const selectedIndex = selectedBranch
    ? slides.findIndex((s) => s._id === selectedBranch)
    : -1;
  const [followedIndex, setFollowedIndex] = useState(selectedIndex);
  if (selectedIndex !== followedIndex) {
    setFollowedIndex(selectedIndex);
    if (selectedIndex >= 0) setPinned(selectedIndex);
  }

  const togglePause = () => {
    const plugin = embla?.plugins()?.autoplay;
    if (!plugin) return;
    if (paused) plugin.play();
    else plugin.stop();
    setPaused(!paused);
  };

  const context = useMemo(
    () => ({ height, align, overlay }),
    [height, align, overlay],
  );
  const accessibleName = label || "Highlights";

  return (
    <section
      aria-roledescription="carousel"
      aria-label={accessibleName}
      className="group/carousel relative"
    >
      {/* overflow-clip, not overflow-hidden: a hidden box can still be
          scrolled by script (Canvas scrolls selections into view), which
          would shift the track out of line with Embla. */}
      <div ref={emblaRef} className="overflow-clip">
        <div className="flex touch-pan-y">
          <CarouselContext.Provider value={context}>
            <EditorSlideContext.Provider value={isEditing ? current : -1}>
              <UniformSlot
                name="slides"
                wrapperComponent={SlideItems}
                emptyPlaceholder={
                  <div
                    data-slide
                    className="min-h-[320px] basis-full shrink-0 bg-gray-100"
                  />
                }
              />
            </EditorSlideContext.Provider>
          </CarouselContext.Provider>
        </div>
      </div>

      {count > 1 && (
        <>
          {(["previous", "next"] as const).map((direction) => {
            const step = direction === "next" ? 1 : -1;
            return (
              <button
                key={direction}
                type="button"
                aria-label={
                  direction === "next" ? "Next slide" : "Previous slide"
                }
                onClick={
                  isEditing
                    ? undefined
                    : () =>
                        step > 0 ? embla?.scrollNext() : embla?.scrollPrev()
                }
                {...canvasControlProps(isEditing, () =>
                  goInEditor(current + step),
                )}
                className={cn(
                  "absolute top-1/2 z-10 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur transition hover:bg-black/50 md:flex",
                  "opacity-0 focus-visible:opacity-100 group-hover/carousel:opacity-100",
                  direction === "next" ? "right-6" : "left-6",
                )}
              >
                {direction === "next" ? (
                  <ChevronRight className="size-6" />
                ) : (
                  <ChevronLeft className="size-6" />
                )}
              </button>
            );
          })}

          <div className="absolute inset-x-0 bottom-6 z-10 flex items-center justify-center gap-3">
            {autoplayOn && (
              <button
                type="button"
                onClick={togglePause}
                aria-label={paused ? "Play slideshow" : "Pause slideshow"}
                className="flex size-7 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur hover:bg-black/50"
              >
                {paused ? (
                  <Play className="size-3.5" />
                ) : (
                  <Pause className="size-3.5" />
                )}
              </button>
            )}
            {Array.from({ length: count }, (_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === current ? "true" : undefined}
                onClick={isEditing ? undefined : () => embla?.scrollTo(i)}
                {...canvasControlProps(isEditing, () => goInEditor(i))}
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  i === current
                    ? "w-6 bg-white"
                    : "w-2 bg-white/50 hover:bg-white/80",
                )}
              />
            ))}
          </div>

          <div className="pointer-events-none absolute right-4 top-4 z-20">
            <CanvasSlideSwitcher
              slides={slides}
              active={current}
              onSelect={setPinned}
            />
          </div>
        </>
      )}
    </section>
  );
};

registerUniformComponent({
  type: "carousel",
  component: Carousel,
});

export default Carousel;
