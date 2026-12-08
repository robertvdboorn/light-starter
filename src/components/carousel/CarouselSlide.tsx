import React from "react";
import NextImage from "next/image";
import {
  UniformSlot,
  UniformText,
  registerUniformComponent,
} from "@uniformdev/canvas-react";
import { imageFrom, type AssetParamValue } from "@uniformdev/assets";
import { cn } from "@/lib/utils";
import { useCarousel, useSlide } from "./context";

export interface CarouselSlideProps {
  image?: AssetParamValue;
}

const heightClasses = {
  compact: "min-h-[320px] md:min-h-[380px]",
  standard: "min-h-[420px] md:min-h-[520px]",
  tall: "min-h-[520px] md:min-h-[680px]",
} as const;

const overlayClasses = {
  none: "",
  light: "bg-black/20",
  medium: "bg-black/40",
  dark: "bg-black/60",
} as const;

const alignClasses = {
  left: { box: "items-start text-left", cta: "justify-start" },
  center: { box: "items-center text-center mx-auto", cta: "justify-center" },
  right: { box: "items-end text-right ml-auto", cta: "justify-end" },
} as const;

/**
 * One slide of a `carousel`: a full-width image with a title, text and
 * buttons on top. Height, alignment and overlay come from the carousel, so
 * all slides match. The element with `data-slide` is what the carousel
 * scrolls; Canvas adds its own markers around slot children in edit mode.
 */
export const CarouselSlide: React.FC<CarouselSlideProps> = ({ image }) => {
  const carousel = useCarousel();
  const { index, hidden } = useSlide();
  const height = carousel?.height ?? "standard";
  const overlay = carousel?.overlay ?? "medium";
  const align = alignClasses[carousel?.align ?? "left"];

  const [asset] = image ?? [];
  const imageUrl = asset
    ? imageFrom(asset)
        .transform({
          width: 1920,
          height: 1080,
          fit: "cover",
          focal: asset.fields?.focalPoint?.value || "center",
        })
        .url()
    : undefined;
  const alt = asset?.fields?.description?.value || "";

  return (
    <div
      data-slide
      className={cn(
        "relative flex min-w-0 shrink-0 grow-0 basis-full items-center overflow-hidden bg-gradient-to-br from-gray-900 to-gray-700 text-white",
        heightClasses[height] ?? heightClasses.standard,
        hidden && "hidden"
      )}
    >
      {imageUrl && (
        <NextImage
          src={imageUrl}
          alt={alt}
          fill
          sizes="100vw"
          priority={index === 0}
          className="object-cover"
        />
      )}
      <div className={cn("absolute inset-0", overlayClasses[overlay] ?? overlayClasses.medium)} />

      <div className="relative z-10 w-full px-6 py-16 md:px-20">
        <div className={cn("flex max-w-2xl flex-col gap-5", align.box)}>
          <UniformText
            parameterId="title"
            as="h2"
            placeholder="Slide title"
            className="text-3xl font-bold leading-tight md:text-5xl"
          />
          <UniformText
            parameterId="description"
            as="p"
            placeholder="Slide text"
            className="text-lg opacity-90 md:text-xl"
          />
          <div className={cn("flex flex-wrap gap-3 [&:empty]:hidden", align.cta)}>
            <UniformSlot name="cta" />
          </div>
        </div>
      </div>
    </div>
  );
};

registerUniformComponent({
  type: "carouselSlide",
  component: CarouselSlide,
});

export default CarouselSlide;
