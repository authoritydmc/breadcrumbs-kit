import { useState, useMemo, useCallback } from 'react';
import type { BreadcrumbItem, BreadcrumbOverflowOptions } from '../core/types';
import { calculateBreadcrumbOverflow } from '../core/overflow';

export interface UseBreadcrumbOverflowOptions extends BreadcrumbOverflowOptions {
  items: BreadcrumbItem[];
}

export function useBreadcrumbOverflow(options: UseBreadcrumbOverflowOptions) {
  const { items, maxItems, itemsBeforeCollapse, itemsAfterCollapse, collapseLabel } = options;
  const [isOpen, setIsOpen] = useState(false);

  const overflowResult = useMemo(() => {
    return calculateBreadcrumbOverflow(items, {
      maxItems,
      itemsBeforeCollapse,
      itemsAfterCollapse,
      collapseLabel,
    });
  }, [items, maxItems, itemsBeforeCollapse, itemsAfterCollapse, collapseLabel]);

  const toggle = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  const open = useCallback(() => {
    setIsOpen(true);
  }, []);

  return {
    ...overflowResult,
    isOpen,
    setIsOpen,
    toggle,
    close,
    open,
  };
}
