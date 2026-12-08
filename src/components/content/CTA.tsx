import React from 'react';
// Uniform imports for creating editable components
import { UniformText, registerUniformComponent } from '@uniformdev/canvas-react';
import { Button } from "../ui/button"; // Reusable UI button component
import Link from "next/link"; // Next.js optimized linking

export interface CTAProps {
  className?: string;
  link?: {
    path?: string; // URL destination for the button
  };
  style?: string; // Visual style variant
  size?: "sm" | "md" | "lg";
}

// Uniform `size` value → shadcn Button size and padding
const sizes = {
  sm: { size: "sm", className: "px-4" },
  md: { size: "default", className: "px-6" },
  lg: { size: "lg", className: "px-8 py-3" },
} as const;

/**
 * CTA (Call-to-Action) Component
 *
 * A linked button intended for `cta` UniformSlots (e.g. inside `Section`,
 * `Card`, `ImageHero`). Authors edit the label inline; the destination
 * comes from the `link` parameter.
 *
 * Composition:
 * - Label: UniformText (`parameterId="text"`), rendered as `<span>`.
 *   The shadcn `Button` renders through `asChild`, so the output is a single
 *   styled `<a>` (no `<button>` nested in a link).
 * - Destination: `link.path` from Uniform. Falls back to `"#"` when unset
 *   so the component still renders in the editor.
 * - Style: the `style` prop maps to shadcn `Button` variants —
 *   `"primary"` (default) → `variant="default"`, `"secondary"` →
 *   `variant="outline"`.
 * - Navigation: wrapped in `next/link` for client-side routing.
 */
export const CTA: React.FC<CTAProps> = ({ 
  className = '',
  link,
  style = 'primary', // Default to primary button styling
  size = 'lg',
}) => {
  const buttonSize = sizes[size] ?? sizes.lg;
  // Use provided link or fallback to placeholder
  const href = link?.path || "#";
  
  return (
    <Button
      asChild
      size={buttonSize.size}
      variant={style === 'secondary' ? 'outline' : 'default'}
      className={`${buttonSize.className} ${className}`}
    >
      <Link href={href}>
        {/* UNIFORM TEXT: Editable button text */}
        <UniformText
          placeholder="Button text goes here"
          parameterId="text"
          as="span"
        />
      </Link>
    </Button>
  );
};

// UNIFORM REGISTRATION
registerUniformComponent({
  type: "cta",
  component: CTA,
});

export default CTA;
