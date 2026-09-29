import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import {
  BreadcrumbsProvider,
  Crumb,
  useBreadcrumbs,
  useBreadcrumbOverflow,
  BreadcrumbJsonLd,
} from '../src/react';

function BreadcrumbsView({
  pathname,
  resolvers,
  maxItems,
}: {
  pathname: string;
  resolvers?: any;
  maxItems?: number;
}) {
  const { items, isLoading } = useBreadcrumbs({ pathname, resolvers });
  const { items: displayItems, isCollapsed } = useBreadcrumbOverflow({ items, maxItems });

  return (
    <div>
      {isLoading && <span data-testid="loading">Loading...</span>}
      {isCollapsed && <span data-testid="collapsed">Collapsed</span>}
      <nav data-testid="crumbs-nav">
        {displayItems.map((item) => (
          <span key={item.key} data-testid="crumb-item">
            {item.label}
          </span>
        ))}
      </nav>
      <BreadcrumbJsonLd items={items} id="test-jsonld" />
    </div>
  );
}

describe('React Integration Tests', () => {
  it('renders standard route breadcrumbs', () => {
    render(
      <BreadcrumbsProvider>
        <BreadcrumbsView pathname="/analytics/reports/monthly" />
      </BreadcrumbsProvider>
    );

    const crumbs = screen.getAllByTestId('crumb-item');
    expect(crumbs.map((c) => c.textContent)).toEqual(['Home', 'Analytics', 'Reports', 'Monthly']);
  });

  it('renders collapsed breadcrumbs when maxItems is specified', () => {
    render(
      <BreadcrumbsProvider>
        <BreadcrumbsView pathname="/analytics/reports/monthly" maxItems={3} />
      </BreadcrumbsProvider>
    );

    const crumbs = screen.getAllByTestId('crumb-item');
    expect(crumbs.map((c) => c.textContent)).toEqual(['Home', '...', 'Monthly']);
  });

  it('supports declarative <Crumb /> portal injection from child components', () => {
    function NestedPage() {
      return (
        <div>
          <Crumb id="custom-crumb" label="Custom Project Name" href="/analytics/reports/monthly" />
        </div>
      );
    }

    render(
      <BreadcrumbsProvider>
        <BreadcrumbsView pathname="/analytics/reports/monthly" />
        <NestedPage />
      </BreadcrumbsProvider>
    );

    const crumbs = screen.getAllByTestId('crumb-item');
    expect(crumbs[crumbs.length - 1].textContent).toBe('Custom Project Name');
  });

  it('resolves async labels dynamically', async () => {
    const resolvers = {
      '/users/:id': async ({ id }: { id: string }) => {
        return `User ${id} (Resolved)`;
      },
    };

    render(
      <BreadcrumbsProvider>
        <BreadcrumbsView pathname="/users/usr_42" resolvers={resolvers} />
      </BreadcrumbsProvider>
    );

    await waitFor(() => {
      const crumbs = screen.getAllByTestId('crumb-item');
      expect(crumbs[crumbs.length - 1].textContent).toBe('User usr_42 (Resolved)');
    });
  });

  it('renders BreadcrumbJsonLd script tag with valid JSON', () => {
    render(
      <BreadcrumbsProvider>
        <BreadcrumbsView pathname="/store/tech/laptops" />
      </BreadcrumbsProvider>
    );

    const script = document.getElementById('test-jsonld');
    expect(script).toBeTruthy();
    const data = JSON.parse(script!.textContent || '{}');
    expect(data['@type']).toBe('BreadcrumbList');
    expect(data.itemListElement).toHaveLength(4);
  });
});
