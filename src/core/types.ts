import type { ReactNode } from 'react';

export interface BreadcrumbItem {
  /** Unique key for React rendering */
  key: string;
  /** Display label (text or React node) */
  label: ReactNode;
  /** Destination URL or path */
  href: string;
  /** True if this is the active/current page item */
  isCurrent: boolean;
  /** Optional icon component or element */
  icon?: ReactNode;
  /** Custom metadata attached to this crumb */
  data?: Record<string, any>;
  /** Explicit order override for portal/dynamic crumbs */
  order?: number;
  /** Whether the breadcrumb should be non-clickable */
  disabled?: boolean;
  /** Custom extra attributes */
  [key: string]: any;
}

export type BreadcrumbLabelResolver =
  | string
  | ReactNode
  | ((
      params: Record<string, string>,
      context?: { pathname: string; segment: string; index: number }
    ) => ReactNode | Promise<ReactNode> | Partial<BreadcrumbItem> | Promise<Partial<BreadcrumbItem>>);

export interface BreadcrumbOptions {
  /** Label for the root/home breadcrumb. Defaults to 'Home'. */
  rootLabel?: ReactNode;
  /** Target link for the root breadcrumb. Defaults to '/'. */
  rootHref?: string;
  /** Whether to include the root breadcrumb. Defaults to true. */
  showRoot?: boolean;
  /**
   * Route pattern resolvers.
   * Example:
   * ```ts
   * resolvers: {
   *   '/projects/:id': async ({ id }) => (await fetchProject(id)).name,
   *   '/settings/billing': 'Payment & Plans'
   * }
   * ```
   */
  resolvers?: Record<string, BreadcrumbLabelResolver>;
  /** Segments or regex patterns to omit entirely from the trail. */
  exclude?: (string | RegExp)[];
  /**
   * Automatically strip Next.js Route Groups like `(auth)` or `(dashboard)` from paths.
   * Defaults to true.
   */
  excludeRouteGroups?: boolean;
  /**
   * Custom function to format unmapped raw URL slug segments.
   * Defaults to converting kebab-case / snake_case into Title Case.
   */
  formatLabel?: (segment: string) => string;
  /** Final hook to sort, filter, or augment generated breadcrumbs */
  transform?: (items: BreadcrumbItem[]) => BreadcrumbItem[];
}

export interface BreadcrumbOverflowOptions {
  /** Maximum number of breadcrumb items before collapsing into an ellipsis/dropdown. */
  maxItems?: number;
  /** Number of items to keep visible at the start. Defaults to 1 (Home). */
  itemsBeforeCollapse?: number;
  /** Number of items to keep visible at the end. Defaults to 1 (Current). */
  itemsAfterCollapse?: number;
  /** Custom label for the collapsed placeholder item. Defaults to '...'. */
  collapseLabel?: ReactNode;
}

export interface BreadcrumbOverflowResult {
  /** List of breadcrumb items with the middle collapsed into a single summary crumb if overflowed */
  items: BreadcrumbItem[];
  /** The slice of breadcrumb items that were collapsed */
  collapsedItems: BreadcrumbItem[];
  /** True if collapsing was applied */
  isCollapsed: boolean;
}

export interface SchemaOrgBreadcrumbList {
  '@context': 'https://schema.org';
  '@type': 'BreadcrumbList';
  itemListElement: Array<{
    '@type': 'ListItem';
    position: number;
    name: string;
    item?: string;
  }>;
}

export interface JsonLdOptions {
  /** Base URL to prefix relative hrefs with (e.g. 'https://example.com') */
  baseUrl?: string;
  /** Custom formatter to convert ReactNode labels to clean plain text */
  extractText?: (label: ReactNode) => string;
}
