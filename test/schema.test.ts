import { describe, it, expect } from 'vitest';
import { generateBreadcrumbJsonLd, serializeBreadcrumbJsonLd } from '../src/core/schema';
import type { BreadcrumbItem } from '../src/core/types';

describe('Schema.org JSON-LD Generator', () => {
  const mockItems: BreadcrumbItem[] = [
    { key: 'root', label: 'Home', href: '/', isCurrent: false },
    { key: '/products', label: 'Products', href: '/products', isCurrent: false },
    { key: '/products/shoes', label: 'Shoes & Footwear', href: '/products/shoes', isCurrent: true },
  ];

  it('generates valid BreadcrumbList schema', () => {
    const schema = generateBreadcrumbJsonLd(mockItems);

    expect(schema['@context']).toBe('https://schema.org');
    expect(schema['@type']).toBe('BreadcrumbList');
    expect(schema.itemListElement).toHaveLength(3);

    expect(schema.itemListElement[0]).toEqual({
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: '/',
    });

    expect(schema.itemListElement[2]).toEqual({
      '@type': 'ListItem',
      position: 3,
      name: 'Shoes & Footwear',
      item: '/products/shoes',
    });
  });

  it('supports baseUrl prepending for full SEO URLs', () => {
    const schema = generateBreadcrumbJsonLd(mockItems, {
      baseUrl: 'https://example.com',
    });

    expect(schema.itemListElement[0].item).toBe('https://example.com/');
    expect(schema.itemListElement[1].item).toBe('https://example.com/products');
    expect(schema.itemListElement[2].item).toBe('https://example.com/products/shoes');
  });

  it('serializes to valid JSON string', () => {
    const str = serializeBreadcrumbJsonLd(mockItems);
    expect(typeof str).toBe('string');
    const parsed = JSON.parse(str);
    expect(parsed['@type']).toBe('BreadcrumbList');
  });
});
