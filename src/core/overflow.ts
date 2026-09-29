import type {
  BreadcrumbItem,
  BreadcrumbOverflowOptions,
  BreadcrumbOverflowResult,
} from './types';

/**
 * Intelligently collapses middle breadcrumb items into an ellipsis item when
 * total items exceed `maxItems`.
 *
 * Example:
 * [Home, Projects, WebApp, Settings, Billing, Invoices] with maxItems: 4
 * => [Home, ..., Billing, Invoices]
 * collapsedItems: [Projects, WebApp, Settings]
 */
export function calculateBreadcrumbOverflow(
  items: BreadcrumbItem[],
  options: BreadcrumbOverflowOptions = {}
): BreadcrumbOverflowResult {
  const {
    maxItems,
    itemsBeforeCollapse = 1,
    itemsAfterCollapse = 1,
    collapseLabel = '...',
  } = options;

  if (
    !maxItems ||
    items.length <= maxItems ||
    items.length <= itemsBeforeCollapse + itemsAfterCollapse
  ) {
    return {
      items,
      collapsedItems: [],
      isCollapsed: false,
    };
  }

  const startItems = items.slice(0, itemsBeforeCollapse);
  const endStartIndex = items.length - itemsAfterCollapse;
  const endItems = items.slice(endStartIndex);
  const collapsedItems = items.slice(itemsBeforeCollapse, endStartIndex);

  const ellipsisCrumb: BreadcrumbItem = {
    key: '__breadcrumb_collapsed_ellipsis__',
    label: collapseLabel,
    href: '',
    isCurrent: false,
    disabled: true,
    data: {
      isCollapsedSummary: true,
      collapsedCount: collapsedItems.length,
      collapsedItems,
    },
  };

  return {
    items: [...startItems, ellipsisCrumb, ...endItems],
    collapsedItems,
    isCollapsed: true,
  };
}
