import React from "react";
// Uniform imports for image handling
import {
  UniformText,
  registerUniformComponent,
} from "@uniformdev/canvas-react";
import NextImage from "next/image"; // Next.js optimized images
import { imageFrom } from "@uniformdev/assets"; // Uniform asset processing
import type { AssetParamValue } from "@uniformdev/assets";

export interface ImageProps {
  className?: string;
  image?: AssetParamValue; // Uniform asset parameter
  aspectRatio?: "1:1" | "4:3" | "16:9";
}

// Uniform `aspectRatio` value → frame class and transform size
const shapes = {
  "1:1": { frame: "aspect-square", width: 800, height: 800 },
  "4:3": { frame: "aspect-[4/3]", width: 800, height: 600 },
  "16:9": { frame: "aspect-video", width: 1024, height: 576 },
} as const;

/**
 * Image Component - Standalone Image Display
 *
 * Renders a single image from a Uniform asset parameter, with an editable
 * title above and an italic caption below. A good reference for how to
 * pipe a Uniform asset through `imageFrom(...).transform(...)` into
 * `next/image`.
 *
 * What this component does:
 * - Reads the first asset from the `image` parameter (Uniform assets come
 *   as arrays even when only one is selected).
 * - Transforms it to 800×600 with `fit: "cover"`, honoring the asset's
 *   `focalPoint` field so cropping respects the author's intent.
 * - Wraps the result in a 4:3 `aspect-ratio` box with `next/image` `fill`
 *   so it stays responsive without layout shift.
 * - Falls back to a gray 4:3 placeholder with an icon and hint text when
 *   no asset is selected.
 * - Pulls alt text from the asset's `description` field, then `title`,
 *   then a generic fallback — so authors don't need to think about a11y.
 */
export const Image: React.FC<ImageProps> = ({
  className = "",
  image,
  aspectRatio = "4:3",
}) => {
  const shape = shapes[aspectRatio] ?? shapes["4:3"];
  // Process the Uniform asset parameter
  // Assets come as arrays, so we take the first one
  const imageAssets = image ?? [];
  const [firstAsset] = imageAssets;
  
  // Generate optimized image URL with transformations
  const imageUrl = firstAsset
    ? imageFrom(firstAsset)
        .transform({ 
          width: shape.width,
          height: shape.height,
          fit: "cover",   // Smart crop to maintain aspect ratio
          focal: firstAsset.fields?.focalPoint?.value || "center" // Focal point support for precise positioning
        })
        .url()
    : undefined;

  // Extract alt text from asset metadata (important for accessibility)
  const imageAlt = firstAsset?.fields?.description?.value || 
                  firstAsset?.fields?.title?.value || 
                  'Image';

  return (
    <section className={`py-12 px-6 ${className}`}>
      <div className="max-w-4xl mx-auto text-center">
        {/* IMAGE TITLE: Editable heading for the image */}
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
          <UniformText
            placeholder="Image title goes here"
            parameterId="title"
            as="span"
          />
        </h2>
        
        {/* IMAGE CONTAINER: Responsive with proper aspect ratio */}
        <div className="mb-6">
          {imageUrl ? (
            // ACTUAL IMAGE: Optimized and responsive
            <div className={`relative ${shape.frame} overflow-hidden rounded-lg shadow-lg bg-gray-100`}>
              <NextImage
                src={imageUrl}
                alt={imageAlt}
                fill // Fills the container
                className="object-cover" // Maintains aspect ratio
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 800px"
              />
            </div>
          ) : (
            // PLACEHOLDER: Shown when no image is selected
            <div className={`${shape.frame} bg-gray-100 rounded-lg flex items-center justify-center`}>
              <div className="text-center text-gray-500">
                <div className="w-16 h-16 mx-auto mb-4 bg-gray-200 rounded-lg flex items-center justify-center">
                  {/* Image icon SVG */}
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-sm">Select an image in the panel →</p>
              </div>
            </div>
          )}
        </div>

        {/* IMAGE CAPTION: Optional descriptive text */}
        <div className="text-gray-600 max-w-2xl mx-auto">
          <UniformText
            placeholder="Image caption goes here"
            parameterId="caption"
            as="p"
            className="text-sm italic"
          />
        </div>
      </div>
    </section>
  );
};

// UNIFORM REGISTRATION: Makes this component available for image content
registerUniformComponent({
  type: "image",
  component: Image,
});

export default Image;
