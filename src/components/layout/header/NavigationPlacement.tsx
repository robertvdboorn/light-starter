import { createContext, useContext } from 'react';

/**
 * `desktop` / `mobile`: top-level links in the bar or the drawer.
 * `submenu` / `mobileSubmenu`: links inside another link's dropdown.
 */
export type NavigationPlacement = 'desktop' | 'mobile' | 'submenu' | 'mobileSubmenu';

/**
 * Tells components inside the header's `navigationLinks` slot whether they
 * render in the desktop bar or the mobile drawer.
 */
export const NavigationPlacementContext = createContext<NavigationPlacement>('desktop');

export const useNavigationPlacement = () => useContext(NavigationPlacementContext);
