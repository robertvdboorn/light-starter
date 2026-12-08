import React from "react";
// Uniform imports for creating editable content components
import {
  UniformText,
  UniformRichText,
  UniformSlot,
  registerUniformComponent,
} from "@uniformdev/canvas-react";
import { resolveRichTextRenderer } from "../../lib/richTextRenderers";
import { cn } from "@/lib/utils";

export interface SectionProps {
  className?: string;
  variant?: string; // Determines which visual style to use
  align?: "left" | "center" | "right";
  spacing?: "sm" | "md" | "lg";
}

// Vertical padding per `spacing` value. Empty keeps the variant's own padding.
const spacingClasses: Record<string, string> = {
  sm: "py-8",
  md: "py-16",
  lg: "py-24",
};

/**
 * Section Component
 *
 * General-purpose content block with six visual variants controlled by a
 * single `variant` select parameter — one component instead of six.
 *
 * Variants and their semantic role:
 * - `hero`        → `<h1>`, large type, no background (top of page)
 * - `content`     → `<h2>`, standard prose width (default)
 * - `feature`     → `<h2>`, blue tinted card (highlight a capability)
 * - `testimonial` → `<h3>`, green tinted card, italic body (quotes)
 * - `callout`     → `<h3>`, yellow tinted card (warnings / announcements)
 * - `minimal`     → `<h4>`, compact, no background (subtle content)
 *
 * Composition:
 * - Title:       UniformText, tag chosen per variant.
 * - Description: UniformRichText with `resolveRichTextRenderer`.
 * - Appearance:  `align` (left/center/right) and `spacing` (sm/md/lg) override the
 *                variant's centered layout and vertical padding.
 * - CTA:         UniformSlot `cta` — accepts up to 3 `cta` components;
 *                hidden via `[&:empty]:hidden` when nothing is dropped in.
 */
export const Section: React.FC<SectionProps> = ({
  className = "",
  variant = "content", // Default to standard content styling
  align = "center",
  spacing,
}) => {
  // Function that returns styling configuration based on the selected variant
  // This centralizes all variant logic in one place for easy maintenance
  const getVariantStyles = () => {
    switch (variant) {
      case "hero":
        // HERO VARIANT: Large, prominent styling for page headers
        return {
          section: `py-20 px-6 text-center ${className}`, // Extra padding, centered
          container: "max-w-4xl mx-auto", // No background - clean and minimal
          title: "text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-gray-900", // Very large text
          description: "text-lg md:text-xl mb-8 max-w-2xl mx-auto text-gray-600", // Large description
          cta: "flex flex-col sm:flex-row gap-4 justify-center items-center", // Button layout
          titleTag: "h1" as const, // Semantic HTML - this is the main page heading
          titlePlaceholder: "Hero title goes here",
          descriptionPlaceholder: "Hero description goes here"
        };
      
      case "feature":
        return {
          section: `py-16 px-6 text-center ${className}`,
          container: "max-w-5xl mx-auto bg-blue-50 border border-blue-200 rounded-lg p-8",
          title: "text-3xl md:text-4xl font-bold mb-6 text-blue-900",
          description: "text-lg text-blue-700 max-w-3xl mx-auto leading-relaxed mb-8",
          cta: "mt-8 [&:empty]:hidden",
          titleTag: "h2" as const,
          titlePlaceholder: "Feature title goes here",
          descriptionPlaceholder: "Feature description goes here"
        };
      
      case "testimonial":
        return {
          section: `py-16 px-6 text-center ${className}`,
          container: "max-w-3xl mx-auto bg-green-50 border border-green-200 rounded-lg p-8",
          title: "text-2xl md:text-3xl font-semibold mb-6 text-green-900",
          description: "text-lg text-green-700 italic leading-relaxed mb-8",
          cta: "mt-8 [&:empty]:hidden",
          titleTag: "h3" as const,
          titlePlaceholder: "Testimonial or quote title goes here",
          descriptionPlaceholder: "Customer testimonial or quote goes here"
        };
      
      case "callout":
        return {
          section: `py-12 px-6 text-center ${className}`,
          container: "max-w-4xl mx-auto bg-yellow-50 border border-yellow-200 rounded-lg p-8",
          title: "text-2xl md:text-3xl font-bold mb-4 text-yellow-900",
          description: "text-base text-yellow-800 leading-relaxed mb-6",
          cta: "mt-6 [&:empty]:hidden",
          titleTag: "h3" as const,
          titlePlaceholder: "Important callout title goes here",
          descriptionPlaceholder: "Important information or announcement goes here"
        };
      
      case "minimal":
        return {
          section: `py-8 px-6 text-center ${className}`,
          container: "max-w-2xl mx-auto",
          title: "text-xl md:text-2xl font-medium mb-4 text-gray-900",
          description: "text-base text-gray-600 leading-relaxed mb-6",
          cta: "mt-6 [&:empty]:hidden",
          titleTag: "h4" as const,
          titlePlaceholder: "Simple title goes here",
          descriptionPlaceholder: "Brief description goes here"
        };
      
      default: // "content"
        return {
          section: `py-16 px-4 text-center ${className}`,
          container: "max-w-4xl mx-auto",
          title: "text-3xl md:text-4xl font-bold mb-6 text-gray-900",
          description: "text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8",
          cta: "mt-8 [&:empty]:hidden",
          titleTag: "h2" as const,
          titlePlaceholder: "Title goes here",
          descriptionPlaceholder: "Content goes here"
        };
    }
  };

  const styles = getVariantStyles();

  // Alignment and spacing override the variant's centered layout and padding
  const sectionClass = cn(
    styles.section,
    spacing && spacingClasses[spacing],
    align === "left" && "text-left",
    align === "right" && "text-right"
  );
  const descriptionClass = cn(
    styles.description,
    align === "left" && "mx-0",
    align === "right" && "ml-auto mr-0"
  );
  const ctaClass = cn(
    "flex flex-wrap items-center justify-center gap-3", // every variant: buttons in a row
    styles.cta,
    align === "left" && "justify-start items-start",
    align === "right" && "justify-end items-end"
  );

  return (
    <section className={sectionClass}>
      <div className={styles.container}>
        {/* UNIFORM TEXT: Editable text field for the section title */}
        <UniformText
          placeholder={styles.titlePlaceholder} // Shown when empty
          parameterId="title" // ID for this content field
          as={styles.titleTag} // HTML tag (h1, h2, etc.)
          className={styles.title} // Styling classes
        />
        
        {/* UNIFORM RICH TEXT: Full rich text editor with formatting options */}
        <div className={descriptionClass}>
          <UniformRichText
            placeholder={styles.descriptionPlaceholder}
            parameterId="description"
            resolveRichTextRenderer={resolveRichTextRenderer} // Handles rich text rendering
          />
        </div>
        
        {/* CTA SLOT: Area where content authors can add call-to-action buttons */}
        <div className={ctaClass}>
          <UniformSlot name="cta" />
        </div>
      </div>
    </section>
  );
};

// UNIFORM REGISTRATION: Makes this component available in Uniform's visual editor
// Content authors can then choose from all available variants in a dropdown
registerUniformComponent({
  type: "section",
  component: Section,
});

export default Section;
