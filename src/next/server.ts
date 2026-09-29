import type { BreadcrumbItem, BreadcrumbOptions, JsonLdOptions } from '../core/types';
import { buildBreadcrumbItems } from '../core/matcher';
import { generateBreadcrumbJsonLd } from '../core/schema';

/**
 * Generates breadcrumbs synchronously on the server in Next.js Server Components (RSC)
 * or `generateMetadata()`.
 *
 * Example:
 * ```tsx
 * // app/projects/[id]/page.tsx
 * import { getServerBreadcrumbs } from 'breadcrumbs-kit/next';
 *
 * export default async function ProjectPage({ params }) {
 *   const items = getServerBreadcrumbs(`/projects/${params.id}`, {
 *     resolvers: {
 *       '/projects/:id': async () => (await fetchProject(params.id)).name
 *     }
 *   });
 *   return <MyBreadcrumbsUI items={items} />;
 * }
 * ```
 */
export async function getServerBreadcrumbs(
  pathname: string,
  options: BreadcrumbOptions = {}
): Promise<BreadcrumbItem[]> {
  const { resolvers = {}, ...rest } = options;
  const resolvedMap: Record<string, any> = {};

  // Resolve async resolvers if any
  for (const [pattern, resolver] of Object.entries(resolvers)) {
    if (typeof resolver === 'function') {
      const result = resolver({}, { pathname, segment: '', index: 0 });
      if (result && typeof (result as any).then === 'function') {
        resolvedMap[pattern] = await result;
      } else {
        resolvedMap[pattern] = result;
      }
    } else {
      resolvedMap[pattern] = resolver;
    }
  }

  return buildBreadcrumbItems(pathname, {
    ...rest,
    resolvers: resolvedMap,
  });
}

/**
 * Generates Google Schema.org JSON-LD object for Next.js Server Components or `Metadata`.
 */
export async function generateServerBreadcrumbsJsonLd(
  pathname: string,
  options: BreadcrumbOptions & JsonLdOptions = {}
) {
  const items = await getServerBreadcrumbs(pathname, options);
  return generateBreadcrumbJsonLd(items, options);
}
