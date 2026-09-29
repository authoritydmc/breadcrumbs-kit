import type { BreadcrumbItem, BreadcrumbOptions, BreadcrumbLabelResolver } from './types';
import { cleanPathname, formatSlugToTitle, parsePathSegments } from './parser';

/**
 * Matches a parameterized route pattern against an active path.
 * Supports:
 * - Express style: `/projects/:id`
 * - Next.js style: `/projects/[id]` or `/projects/[...slug]`
 * - Wildcards: `/projects/*`
 */
export function matchRoutePattern(
  pattern: string,
  pathname: string
): { matched: boolean; params: Record<string, string> } {
  const normPattern = cleanPathname(pattern);
  const normPath = cleanPathname(pathname);

  if (normPattern === normPath) {
    return { matched: true, params: {} };
  }

  const patternSegments = normPattern.split('/').filter(Boolean);
  const pathSegments = normPath.split('/').filter(Boolean);

  if (patternSegments.length !== pathSegments.length) {
    // Check wildcard catch-all
    if (normPattern.endsWith('/*') || normPattern.includes('[...')) {
      // Continue to segment-by-segment check
    } else {
      return { matched: false, params: {} };
    }
  }

  const params: Record<string, string> = {};

  for (let i = 0; i < patternSegments.length; i++) {
    const pSeg = patternSegments[i];
    const pathSeg = pathSegments[i];

    if (!pathSeg) {
      return { matched: false, params: {} };
    }

    if (pSeg === '*' || pSeg.startsWith('[...')) {
      // Catch-all
      const paramName = pSeg.replace(/[\[\].*]/g, '') || 'wildcard';
      params[paramName] = pathSegments.slice(i).join('/');
      return { matched: true, params };
    }

    if (pSeg.startsWith(':')) {
      const paramName = pSeg.slice(1);
      params[paramName] = pathSeg;
    } else if (pSeg.startsWith('[') && pSeg.endsWith(']')) {
      const paramName = pSeg.slice(1, -1);
      params[paramName] = pathSeg;
    } else if (pSeg !== pathSeg) {
      return { matched: false, params: {} };
    }
  }

  return { matched: true, params };
}

/**
 * Finds the matching resolver for a given cumulative path.
 */
export function findResolver(
  currentPath: string,
  resolvers: Record<string, BreadcrumbLabelResolver> = {}
): { resolver: BreadcrumbLabelResolver; params: Record<string, string> } | null {
  for (const [pattern, resolver] of Object.entries(resolvers)) {
    const { matched, params } = matchRoutePattern(pattern, currentPath);
    if (matched) {
      return { resolver, params };
    }
  }
  return null;
}

/**
 * Generates breadcrumb items statically (synchronous resolution).
 */
export function buildBreadcrumbItems(
  pathname: string,
  options: BreadcrumbOptions = {}
): BreadcrumbItem[] {
  const {
    rootLabel = 'Home',
    rootHref = '/',
    showRoot = true,
    resolvers = {},
    excludeRouteGroups = true,
    exclude = [],
    formatLabel = formatSlugToTitle,
    transform,
  } = options;

  const segments = parsePathSegments(pathname, { excludeRouteGroups, exclude });
  const items: BreadcrumbItem[] = [];

  // Add Root Breadcrumb
  if (showRoot) {
    const isCurrent = segments.length === 0;
    items.push({
      key: 'root',
      label: rootLabel,
      href: rootHref,
      isCurrent,
    });
  }

  let cumulativeHref = '';

  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i];
    cumulativeHref = `${cumulativeHref}/${segment}`;
    const isCurrent = i === segments.length - 1;

    const matched = findResolver(cumulativeHref, resolvers);
    let label: any = formatLabel(segment);
    let extraProps: Partial<BreadcrumbItem> = {};

    if (matched) {
      const { resolver, params } = matched;
      if (typeof resolver === 'function') {
        const resolved = resolver(params, {
          pathname,
          segment,
          index: i,
        });

        // In sync builder, if a Promise is returned, fall back to formatted title
        if (resolved && typeof (resolved as any).then === 'function') {
          label = formatLabel(segment);
        } else if (
          typeof resolved === 'object' &&
          resolved !== null &&
          'label' in (resolved as any)
        ) {
          extraProps = resolved as Partial<BreadcrumbItem>;
          label = (resolved as any).label ?? formatLabel(segment);
        } else {
          label = resolved;
        }
      } else {
        label = resolver;
      }
    }

    items.push({
      key: cumulativeHref,
      label,
      href: cumulativeHref,
      isCurrent,
      ...extraProps,
    });
  }

  if (transform) {
    return transform(items);
  }

  return items;
}
