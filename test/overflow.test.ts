import { describe, it, expect } from 'vitest';
import { calculateBreadcrumbOverflow } from '../src/core/overflow';
import type { BreadcrumbItem } from '../src/core/types';

describe('Breadcrumb Overflow & Collapsing', () => {
  const sampleItems: BreadcrumbItem[] = [
    { key: '1', label: 'Home', href: '/', isCurrent: false },
    { key: '2', label: 'Org', href: '/org', isCurrent: false },
    { key: '3', label: 'Team', href: '/org/team', isCurrent: false },
    { key: '4', label: 'Projects', href: '/org/team/projects', isCurrent: false },
    { key: '5', label: 'WebApp', href: '/org/team/projects/webapp', isCurrent: false },
    { key: '6', label: 'Settings', href: '/org/team/projects/webapp/settings', isCurrent: true },
  ];

  it('does not collapse if total items <= maxItems', () => {
    const res = calculateBreadcrumbOverflow(sampleItems, { maxItems: 8 });
    expect(res.isCollapsed).toBe(false);
    expect(res.items).toHaveLength(6);
    expect(res.collapsedItems).toHaveLength(0);
  });

  it('collapses middle items when total exceeds maxItems', () => {
    const res = calculateBreadcrumbOverflow(sampleItems, {
      maxItems: 4,
      itemsBeforeCollapse: 1,
      itemsAfterCollapse: 1,
    });

    expect(res.isCollapsed).toBe(true);
    // [Home, ..., Settings]
    expect(res.items).toHaveLength(3);
    expect(res.items[0].label).toBe('Home');
    expect(res.items[1].label).toBe('...');
    expect(res.items[2].label).toBe('Settings');

    // Middle items preserved
    expect(res.collapsedItems.map((i) => i.label)).toEqual(['Org', 'Team', 'Projects', 'WebApp']);
  });

  it('customizes start/end count and label', () => {
    const res = calculateBreadcrumbOverflow(sampleItems, {
      maxItems: 4,
      itemsBeforeCollapse: 2,
      itemsAfterCollapse: 2,
      collapseLabel: 'More',
    });

    expect(res.isCollapsed).toBe(true);
    // [Home, Org, More, WebApp, Settings]
    expect(res.items[0].label).toBe('Home');
    expect(res.items[1].label).toBe('Org');
    expect(res.items[2].label).toBe('More');
    expect(res.items[3].label).toBe('WebApp');
    expect(res.items[4].label).toBe('Settings');
    expect(res.collapsedItems.map((i) => i.label)).toEqual(['Team', 'Projects']);
  });
});
