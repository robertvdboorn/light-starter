import React, { useState } from "react";
// Uniform imports for playground functionality
import { UniformPlaygroundDecorator } from "@uniformdev/canvas-react";
import { IS_RENDERED_BY_UNIFORM_ATTRIBUTE } from "@uniformdev/canvas";

/**
 * Component types supported in the playground
 * This list matches the actual components registered in the project
 */
type ComponentType =
  // Layout Components
  | "page"
  | "header"
  | "navigationLink"
  | "footer"
  | "footerNavLink"
  // Content Components
  | "section"
  | "cta"
  | "richText"
  | "text"
  | "faqSection"
  | "faqItem"
  // Card Components
  | "card"
  | "cardGrid"
  | "imageFeature"
  // Media Components
  | "image"
  | "imageHero"
  | "carousel"
  | "carouselSlide"
  | "video";

/**
 * Responsive breakpoint sizes based on Tailwind CSS
 * These match common device widths for accurate responsive testing
 */
const sizes = {
  "Full Width": "100%",    // No width restriction
  "2XL": "1536px",         // Extra large desktop (1536px+)
  XL: "1280px",            // Large desktop (1280px+)
  LG: "1024px",            // Desktop/laptop (1024px+)
  MD: "768px",             // Tablet (768px+)
  SM: "640px",             // Large mobile (640px+)
  XS: "480px",             // Mobile (480px+)
  "2XS": "320px",          // Small mobile (320px+)
};

/**
 * Default preview sizes for different component types
 * Each component type gets a sensible default based on its typical usage and design
 */
const defaultSizes: Record<ComponentType, keyof typeof sizes> = {
  // Layout Components
  page: "Full Width",           // Page layouts are full width
  header: "Full Width",         // Headers span full width
  navigationLink: "SM",         // Navigation links are compact
  footer: "Full Width",         // Footers span full width
  footerNavLink: "SM",          // Footer links are small
  
  // Content Components
  section: "Full Width",        // Sections typically full width (all variants)
  cta: "SM",                    // Call-to-action buttons are compact
  richText: "LG",              // Rich text needs good reading width
  text: "LG",                  // Plain text needs good reading width
  faqSection: "Full Width",    // FAQ section spans full width
  faqItem: "MD",               // Single FAQ row at medium width
  
  // Card Components
  card: "MD",                  // Cards work well at medium size
  cardGrid: "Full Width",      // Card grids need full width for responsive layout
  imageFeature: "MD",          // Feature cards with images at medium size
  
  // Media Components
  image: "LG",                 // Images need good display size
  imageHero: "Full Width",     // Hero images are full width
  carousel: "Full Width",      // Carousels span full width
  carouselSlide: "Full Width", // A single slide, as wide as in a carousel
  video: "LG",                 // Videos need good display size
};

/**
 * ResizablePlaygroundDecorator
 *
 * Uniform playground decorator that constrains the preview to a selectable
 * max-width, simulating Tailwind breakpoints without leaving the editor.
 *
 * Behavior:
 * - Reads `data.type` from the component being previewed and picks a
 *   sensible default width from `defaultSizes` (e.g. `cta` → 640px,
 *   `cardGrid` → full width).
 * - Renders breakpoint buttons (320px–1536px + full width) below the
 *   preview; selected width is applied as `maxWidth` on the container.
 * - Buttons carry `IS_RENDERED_BY_UNIFORM_ATTRIBUTE` so Uniform treats
 *   them as editor chrome, not preview content.
 * - Re-syncs default size when the previewed component type changes.
 */
export const ResizablePlaygroundDecorator: UniformPlaygroundDecorator = ({
  children,        // The component being previewed
  data,           // Component metadata from Uniform
}) => {
  // Determine component type and set appropriate default size
  const componentType = data?.type as ComponentType | undefined;
  const defaultSize = (componentType && defaultSizes[componentType]) || "2XL";

  // The editor's pick applies to the component type it was made for; another
  // type starts at its own default width.
  const [choice, setChoice] = useState<{ type?: string; size: string } | null>(null);
  const selectedSize =
    choice && choice.type === componentType ? choice.size : sizes[defaultSize];
  const setSelectedSize = (size: string) => setChoice({ type: componentType, size });

  return (
    <div className="flex flex-col items-center">
      {/* COMPONENT PREVIEW CONTAINER: Resizable based on selected size */}
      <div className="w-full" style={{ maxWidth: selectedSize }}>
        {children}
      </div>
      
      {/* RESPONSIVE CONTROLS: Apple-style size selector */}
      <div className="mt-8 mb-4 p-1 bg-gray-100 rounded-xl shadow-inner">
        <div className="flex flex-wrap gap-1">
          {Object.entries(sizes).map(([label, size]) => (
            <button
              key={size}
              className={`
                px-3 py-2 text-xs font-medium rounded-lg transition-all duration-200 whitespace-nowrap
                ${selectedSize === size 
                  ? "bg-white text-ui-primary shadow-sm border border-gray-200 scale-[1.02]" 
                  : "text-gray-600 hover:text-ui-primary hover:bg-white/50"
                }
              `}
              onClick={() => setSelectedSize(size)}
              {...{ [IS_RENDERED_BY_UNIFORM_ATTRIBUTE]: true }} // Mark as Uniform UI element
            >
              {label}
            </button>
          ))}
        </div>
        
        {/* SIZE INDICATOR: Shows current selected size with pixel value */}
        <div className="text-center mt-2 text-xs text-gray-500 font-medium">
          {Object.entries(sizes).find(([, size]) => size === selectedSize)?.[0]} 
          <span className="text-gray-400 ml-1">({selectedSize})</span>
        </div>
      </div>
    </div>
  );
};
