'use client';

import { useLayoutEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

// Entrance motion should never play on a cold page load (the content is the point),
// only when the student moves between pages inside the app.
//
// The landing path is captured when this module first evaluates in the browser, which is before
// hydration. That makes the check independent of hydration order (pages that suspend hydrate late).
const landingPath = typeof window !== 'undefined' ? window.location.pathname : null;
let navigated = false;

/** True when the current page was reached by in-app navigation rather than a fresh load. */
export function arrivedByNavigation() {
  return navigated || (landingPath !== null && window.location.pathname !== landingPath);
}

export default function NavMotion() {
  const pathname = usePathname();
  const prevPath = useRef(pathname);

  // Layout effect so the attribute lands before the new page paints (no flash of unanimated content).
  // Compare paths rather than counting runs, so StrictMode's double effects don't count as a navigation.
  useLayoutEffect(() => {
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;
    navigated = true;
    document.documentElement.dataset.nav = '1';
  }, [pathname]);

  return null;
}
