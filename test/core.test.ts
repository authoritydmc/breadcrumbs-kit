import { describe, it, expect } from 'vitest';
import {
  formatSlugToTitle,
  cleanPathname,
  parsePathSegments,
  matchRoutePattern,
  buildBreadcrumbItems,
} from '../src/core';

describe('Core Breadcrumb Utilities', () => {
  describe('formatSlugToTitle', () => {
    it('converts kebab-case to Title Case', () => {
      expect(formatSlugToTitle('account-settings')).toBe('Account Settings');
    });

    it('converts snake_case to Title Case', () => {
      expect(formatSlugToTitle('api_v2_keys')).toBe('Api V2 Keys');
    });

    it('converts camelCase to Title Case', () => {
      expect(formatSlugToTitle('teamMembers')).toBe('Team Members');
    });

    it('decodes URI encoded characters', () => {
      expect(formatSlugToTitle('hello%20world')).toBe('Hello World');
    });
  });

  describe('cleanPathname & parsePathSegments', () => {
    it('removes query and hash strings', () => {
      expect(cleanPathname('/dashboard/projects?tab=active#section')).toBe('/dashboard/projects');
    });

    it('strips Next.js route groups by default', () => {
      const segments = parsePathSegments('/(marketing)/(auth)/login/verify');
      expect(segments).toEqual(['login', 'verify']);
    });

    it('respects exclude rules', () => {
      const segments = parsePathSegments('/admin/users/123/edit', {
        exclude: ['admin', /^\d+$/],
      });
      expect(segments).toEqual(['users', 'edit']);
    });
  });

  describe('matchRoutePattern', () => {
    it('matches parameterized routes', () => {
      const res = matchRoutePattern('/projects/:id/tasks/:taskId', '/projects/proj-99/tasks/task-1');
      expect(res.matched).toBe(true);
      expect(res.params).toEqual({ id: 'proj-99', taskId: 'task-1' });
    });

    it('matches Next.js bracket style params', () => {
      const res = matchRoutePattern('/teams/[teamId]', '/teams/alpha');
      expect(res.matched).toBe(true);
      expect(res.params).toEqual({ teamId: 'alpha' });
    });

    it('matches catch-all routes', () => {
      const res = matchRoutePattern('/docs/[...slug]', '/docs/getting-started/installation');
      expect(res.matched).toBe(true);
      expect(res.params).toEqual({ slug: 'getting-started/installation' });
    });
  });

  describe('buildBreadcrumbItems', () => {
    it('builds standard trail with root', () => {
      const items = buildBreadcrumbItems('/projects/my-first-app/settings');
      expect(items).toHaveLength(4);
      expect(items[0]).toEqual({
        key: 'root',
        label: 'Home',
        href: '/',
        isCurrent: false,
      });
      expect(items[1].label).toBe('Projects');
      expect(items[1].href).toBe('/projects');
      expect(items[2].label).toBe('My First App');
      expect(items[3].label).toBe('Settings');
      expect(items[3].isCurrent).toBe(true);
    });

    it('applies custom route resolvers', () => {
      const items = buildBreadcrumbItems('/projects/123', {
        resolvers: {
          '/projects/:id': ({ id }) => `Project #${id} (VIP)`,
        },
      });

      expect(items[2].label).toBe('Project #123 (VIP)');
    });
  });
});
