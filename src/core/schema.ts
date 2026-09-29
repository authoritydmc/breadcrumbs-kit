import type { ReactNode } from 'react';
import type { BreadcrumbItem, JsonLdOptions, SchemaOrgBreadcrumbList } from './types';

/**
 * Extracts plain text from a label, safely handling strings, numbers, or simple objects.
 */
export function extractPlainText(label: ReactNode): string {
  if (typeof label === 'string') return label;
  if (typeof label === 'number') return String(label);
  if (!label) return '';

  if (typeof label === 'object') {
    // React element children extraction
    if ('props' in (label as any) && (label as any).props) {
      const children = (label as any).props.children;
      if (typeof children === 'string') return children;
      if (Array.isArray(children)) {
        return children.map(extractPlainText).join(' ');
      }
    }
  }

  return String(label);
}

/**
 * Generates a standard-compliant Schema.org BreadcrumbList object.
 */
export function generateBreadcrumbJsonLd(
  items: BreadcrumbItem[],
  options: JsonLdOptions = {}
): SchemaOrgBreadcrumbList {
  const { baseUrl = '', extractText = extractPlainText } = options;

  const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;

  const itemListElement = items.map((item, index) => {
    const rawHref = item.href || '/';
    const fullUrl = cleanBaseUrl
      ? rawHref.startsWith('http')
        ? rawHref
        : `${cleanBaseUrl}${rawHref.startsWith('/') ? '' : '/'}${rawHref}`
      : rawHref;

    return {
      '@type': 'ListItem' as const,
      position: index + 1,
      name: extractText(item.label) || `Step ${index + 1}`,
      item: fullUrl,
    };
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement,
  };
}

/**
 * Serializes the BreadcrumbList to a JSON string safe for `<script type="application/ld+json">`.
 */
export function serializeBreadcrumbJsonLd(
  items: BreadcrumbItem[],
  options: JsonLdOptions = {}
): string {
  const schema = generateBreadcrumbJsonLd(items, options);
  return JSON.stringify(schema);
}
