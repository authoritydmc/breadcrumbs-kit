import { describe, it, expect } from 'vitest';
import { getServerBreadcrumbs, generateServerBreadcrumbsJsonLd } from '../src/next/server';

describe('Next.js Server Component (RSC) Utilities', () => {
  it('generates server-side breadcrumbs with async resolvers', async () => {
    const items = await getServerBreadcrumbs('/(dashboard)/projects/proj-101/tasks', {
      resolvers: {
        '/projects/:id': async () => 'Alpha Mobile App',
      },
    });

    expect(items).toHaveLength(4);
    expect(items[0].label).toBe('Home');
    expect(items[1].label).toBe('Projects');
    expect(items[2].label).toBe('Alpha Mobile App');
    expect(items[3].label).toBe('Tasks');
  });

  it('generates server-side JSON-LD directly for metadata', async () => {
    const jsonLd = await generateServerBreadcrumbsJsonLd('/blog/release-notes', {
      baseUrl: 'https://mysite.com',
    });

    expect(jsonLd['@type']).toBe('BreadcrumbList');
    expect(jsonLd.itemListElement).toHaveLength(3);
    expect(jsonLd.itemListElement[2].item).toBe('https://mysite.com/blog/release-notes');
    expect(jsonLd.itemListElement[2].name).toBe('Release Notes');
  });
});
