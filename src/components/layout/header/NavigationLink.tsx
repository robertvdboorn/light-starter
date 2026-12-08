import React, { useId, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import {
  UniformSlot,
  UniformText,
  registerUniformComponent,
  type ComponentProps,
} from '@uniformdev/canvas-react';
import type { ComponentInstance, LinkParamValue, ProjectMapLinkParamValue } from '@uniformdev/canvas';
import { Button } from '../../ui/button';
import { cn } from '@/lib/utils';
import { useMobileMenu } from '../../../contexts/MobileMenuContext';
import { useSelectionWithin } from '@/utilities/canvas/editorSelection';
import { NavigationPlacementContext, useNavigationPlacement } from './NavigationPlacement';

export type NavigationLinkProps = ComponentProps<{
  linkText?: string;
  linkUrl?: LinkParamValue | ProjectMapLinkParamValue;
}>;

const linkClasses = {
  desktop: 'font-medium px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors text-[#1D1D1F] hover:text-ui-primary',
  mobile: 'w-full justify-start font-medium px-4 py-3 rounded-lg hover:bg-gray-100 transition-colors text-[#1D1D1F] hover:text-ui-primary',
  submenu: 'w-full justify-start font-normal px-3 py-2 rounded-md hover:bg-gray-100 transition-colors text-[#1D1D1F] hover:text-ui-primary',
  mobileSubmenu: 'w-full justify-start font-normal pl-8 pr-4 py-2.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-700 hover:text-ui-primary',
} as const;

/**
 * Navigation Link
 *
 * A link in the header's `navigationLinks` slot. Put other Navigation Links in
 * its `links` slot to turn it into a submenu:
 * - desktop: a dropdown that opens on hover, focus or click;
 * - mobile menu: an expandable list.
 *
 * In the Canvas editor the dropdown stays open while the link or anything in
 * its submenu is selected, so nested links can be edited in place.
 *
 * Link types (`linkUrl`): project map node and URL use `next/link`; email and
 * phone use a plain `<a>`. Without a link it still renders (`href="#"`).
 */
export const NavigationLink: React.FC<NavigationLinkProps> = ({ component, linkUrl }) => {
  const placement = useNavigationPlacement();
  const children = (component?.slots?.links as ComponentInstance[] | undefined) ?? [];
  const nested = placement === 'submenu' || placement === 'mobileSubmenu';

  if (children.length > 0 && !nested) {
    return <SubmenuLink component={component} placement={placement} />;
  }
  return <PlainLink linkUrl={linkUrl} placement={placement} />;
};

function PlainLink({
  linkUrl,
  placement,
}: {
  linkUrl?: LinkParamValue | ProjectMapLinkParamValue;
  placement: keyof typeof linkClasses;
}) {
  const { close } = useMobileMenu();
  const inDrawer = placement === 'mobile' || placement === 'mobileSubmenu';
  const href = linkUrl?.path?.length ? linkUrl.path : '#';
  const isNative = linkUrl?.type === 'email' || linkUrl?.type === 'tel';
  const onClick = inDrawer ? close : undefined;
  const label = <UniformText parameterId="linkText" placeholder="Link text" as="span" />;

  return (
    <Button asChild variant="ghost" size="sm" className={linkClasses[placement]}>
      {isNative ? (
        <a href={href} onClick={onClick}>{label}</a>
      ) : (
        <Link href={href} onClick={onClick}>{label}</Link>
      )}
    </Button>
  );
}

function SubmenuLink({
  component,
  placement,
}: {
  component: NavigationLinkProps['component'];
  placement: 'desktop' | 'mobile';
}) {
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [toggled, setToggled] = useState(false);
  // Canvas: open while this link or anything in its submenu is selected.
  const selectionInside = useSelectionWithin(component);
  const open = Boolean(selectionInside) || toggled || (placement === 'desktop' && hovered);

  const trigger = (
    <Button
      variant="ghost"
      size="sm"
      aria-expanded={open}
      aria-controls={panelId}
      onClick={() => setToggled(!toggled)}
      className={cn(linkClasses[placement], 'gap-1')}
    >
      <UniformText parameterId="linkText" placeholder="Menu text" as="span" />
      <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} aria-hidden />
    </Button>
  );

  if (placement === 'mobile') {
    return (
      <div>
        {trigger}
        <div id={panelId} className={cn('flex flex-col space-y-1 pt-1', !open && 'hidden')}>
          <NavigationPlacementContext.Provider value="mobileSubmenu">
            <UniformSlot name="links" />
          </NavigationPlacementContext.Provider>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node)) setToggled(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setToggled(false);
          setHovered(false);
        }
      }}
    >
      {trigger}
      {/* pt-2 bridges the gap so the pointer can move into the panel */}
      <div id={panelId} className={cn('absolute left-0 top-full z-10 pt-2', !open && 'hidden')}>
        <div className="flex min-w-52 flex-col gap-0.5 rounded-xl border border-gray-200 bg-white p-1.5 shadow-lg">
          <NavigationPlacementContext.Provider value="submenu">
            <UniformSlot name="links" />
          </NavigationPlacementContext.Provider>
        </div>
      </div>
    </div>
  );
}

registerUniformComponent({
  type: 'navigationLink',
  component: NavigationLink,
});

export default NavigationLink;
