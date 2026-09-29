import { useBreadcrumbs, UseBreadcrumbsOptions, UseBreadcrumbsResult } from '../react/useBreadcrumbs';

let nextNavigation: any = null;
try {
  // Dynamically require or import if available
  nextNavigation = require('next/navigation');
} catch {
  // Graceful fallback if not running inside Next.js
}

export interface UseNextBreadcrumbsOptions extends Omit<UseBreadcrumbsOptions, 'pathname'> {
  /** Override pathname if desired */
  pathname?: string;
}

/**
 * Specialized hook for Next.js App Router applications.
 * Automatically hooks into Next.js `usePathname()`, strips route groups like `(dashboard)`,
 * and supports custom dynamic route resolvers.
 */
export function useNextBreadcrumbs(
  options: UseNextBreadcrumbsOptions = {}
): UseBreadcrumbsResult {
  let detectedPath = options.pathname;

  if (!detectedPath && nextNavigation && typeof nextNavigation.usePathname === 'function') {
    try {
      detectedPath = nextNavigation.usePathname();
    } catch {
      // Fallback
    }
  }

  return useBreadcrumbs({
    excludeRouteGroups: true,
    ...options,
    pathname: detectedPath,
  });
}
