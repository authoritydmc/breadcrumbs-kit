/**
 * Capitalizes and formats raw URL slug segments into human-readable Title Case labels.
 * Examples:
 *  - "account-settings" -> "Account Settings"
 *  - "api_keys" -> "Api Keys"
 *  - "teamMembers" -> "Team Members"
 *  - "project%20details" -> "Project Details"
 */
export function formatSlugToTitle(segment: string): string {
  if (!segment) return '';

  try {
    segment = decodeURIComponent(segment);
  } catch {
    // Keep raw string if decoding fails
  }

  // Insert space before camelCase capitals
  let normalized = segment.replace(/([a-z0-9])([A-Z])/g, '$1 $2');

  // Replace dashes, underscores with spaces
  normalized = normalized.replace(/[-_]+/g, ' ');

  // Capitalize each word
  return normalized
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Strips search params, hash fragments, and redundant trailing slashes.
 */
export function cleanPathname(rawPath: string): string {
  if (!rawPath) return '/';
  
  // Remove hash and query
  const clean = rawPath.split(/[?#]/)[0] || '/';
  
  // Normalize consecutive slashes
  const normalized = clean.replace(/\/+/g, '/');
  
  // Remove trailing slash unless it's just root '/'
  if (normalized.length > 1 && normalized.endsWith('/')) {
    return normalized.slice(0, -1);
  }
  
  return normalized.startsWith('/') ? normalized : `/${normalized}`;
}

/**
 * Checks if a route segment represents a Next.js route group (e.g. `(marketing)`, `(auth)`).
 */
export function isRouteGroup(segment: string): boolean {
  return /^\([^)]+\)$/.test(segment);
}

/**
 * Splits a clean pathname into URL segments while honoring exclusion rules.
 */
export function parsePathSegments(
  pathname: string,
  options: {
    excludeRouteGroups?: boolean;
    exclude?: (string | RegExp)[];
  } = {}
): string[] {
  const { excludeRouteGroups = true, exclude = [] } = options;
  const clean = cleanPathname(pathname);

  if (clean === '/' || !clean) {
    return [];
  }

  const rawSegments = clean.split('/').filter(Boolean);

  return rawSegments.filter((segment) => {
    if (excludeRouteGroups && isRouteGroup(segment)) {
      return false;
    }

    const isExcluded = exclude.some((rule) => {
      if (typeof rule === 'string') {
        return rule === segment || rule === `/${segment}`;
      }
      return rule.test(segment);
    });

    return !isExcluded;
  });
}
