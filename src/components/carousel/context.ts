import { createContext, useContext } from "react";

export type SlideHeight = "compact" | "standard" | "tall";
export type SlideAlign = "left" | "center" | "right";
export type SlideOverlay = "none" | "light" | "medium" | "dark";

/**
 * Set by `Carousel` for the `carouselSlide`s in its slot, so every slide has
 * the same height, alignment and overlay. `null` outside a carousel (for
 * example in the component playground), where a slide uses the defaults.
 */
export type CarouselContextValue = {
  height: SlideHeight;
  align: SlideAlign;
  overlay: SlideOverlay;
};

export const CarouselContext = createContext<CarouselContextValue | null>(null);

export const useCarousel = () => useContext(CarouselContext);

/**
 * Position of a slide in the slot (the first slide loads its image eagerly).
 * `hidden`: in the Canvas editor only the current slide is rendered.
 */
export const SlideContext = createContext<{ index: number; count: number; hidden: boolean }>({
  index: 0,
  count: 1,
  hidden: false,
});

export const useSlide = () => useContext(SlideContext);
