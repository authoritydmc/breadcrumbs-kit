import type { BreadcrumbItem, JsonLdOptions } from '../core/types';
import { generateBreadcrumbJsonLd } from '../core/schema';

export interface BreadcrumbJsonLdProps extends JsonLdOptions {
  items: BreadcrumbItem[];
  id?: string;
}

/**
 * Headless component that injects Google-compliant Schema.org BreadcrumbList JSON-LD into the DOM.
 */
export function BreadcrumbJsonLd({
  items,
  baseUrl,
  extractText,
  id = 'breadcrumbs-kit-jsonld',
}: BreadcrumbJsonLdProps) {
  if (!items || items.length === 0) return null;

  const jsonLd = generateBreadcrumbJsonLd(items, { baseUrl, extractText });

  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
