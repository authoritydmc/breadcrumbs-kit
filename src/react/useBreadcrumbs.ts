import { useState, useEffect, useMemo, useRef } from 'react';
import type { BreadcrumbItem, BreadcrumbOptions } from '../core/types';
import { buildBreadcrumbItems, findResolver } from '../core/matcher';
import { parsePathSegments, formatSlugToTitle } from '../core/parser';
import { useBreadcrumbsState } from './context';

export interface UseBreadcrumbsOptions extends BreadcrumbOptions {
  /** Explicit pathname. If not provided in a browser environment, uses window.location.pathname */
  pathname?: string;
}

export interface UseBreadcrumbsResult {
  /** The final processed list of breadcrumb items ready to render */
  items: BreadcrumbItem[];
  /** True while async label resolvers are executing */
  isLoading: boolean;
}

export function useBreadcrumbs(options: UseBreadcrumbsOptions = {}): UseBreadcrumbsResult {
  const {
    pathname: explicitPathname,
    rootLabel = 'Home',
    rootHref = '/',
    showRoot = true,
    resolvers = {},
    excludeRouteGroups = true,
    exclude = [],
    formatLabel = formatSlugToTitle,
    transform,
  } = options;

  const dynamicCrumbs = useBreadcrumbsState();

  const currentPath = useMemo(() => {
    if (explicitPathname !== undefined) return explicitPathname;
    if (typeof window !== 'undefined') return window.location.pathname;
    return '/';
  }, [explicitPathname]);

  const [asyncResolvedLabels, setAsyncResolvedLabels] = useState<Record<string, React.ReactNode | Partial<BreadcrumbItem>>>({});
  const [isLoading, setIsLoading] = useState(false);

  // Parse segments
  const segments = useMemo(
    () => parsePathSegments(currentPath, { excludeRouteGroups, exclude }),
    [currentPath, excludeRouteGroups, exclude]
  );

  const resolversRef = useRef(resolvers);
  resolversRef.current = resolvers;

  const formatLabelRef = useRef(formatLabel);
  formatLabelRef.current = formatLabel;

  const transformRef = useRef(transform);
  transformRef.current = transform;

  // Execute async resolvers when currentPath or segments change
  useEffect(() => {
    let isCancelled = false;
    const asyncTasks: Promise<void>[] = [];
    const newResolvedMap: Record<string, React.ReactNode | Partial<BreadcrumbItem>> = {};

    let cumulativeHref = '';
    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];
      cumulativeHref = `${cumulativeHref}/${segment}`;
      const pathForClosure = cumulativeHref;

      const matched = findResolver(cumulativeHref, resolversRef.current);
      if (matched && typeof matched.resolver === 'function') {
        const result = matched.resolver(matched.params, {
          pathname: currentPath,
          segment,
          index: i,
        });

        if (result && typeof (result as any).then === 'function') {
          const task = (result as Promise<any>)
            .then((val) => {
              if (!isCancelled) {
                newResolvedMap[pathForClosure] = val;
              }
            })
            .catch((err) => {
              console.error(`[breadcrumbs-kit] Error resolving breadcrumb for "${pathForClosure}":`, err);
            });
          asyncTasks.push(task);
        }
      }
    }

    if (asyncTasks.length > 0) {
      setIsLoading(true);
      Promise.all(asyncTasks).then(() => {
        if (!isCancelled) {
          setAsyncResolvedLabels((prev) => {
            let changed = false;
            for (const k of Object.keys(newResolvedMap)) {
              if (prev[k] !== newResolvedMap[k]) {
                changed = true;
                break;
              }
            }
            return changed ? { ...prev, ...newResolvedMap } : prev;
          });
          setIsLoading(false);
        }
      });
    }

    return () => {
      isCancelled = true;
    };
  }, [currentPath, segments]);

  // Build breadcrumb items
  const items = useMemo(() => {
    const currentResolvers = resolversRef.current;
    const currentFormat = formatLabelRef.current;
    const currentTransform = transformRef.current;

    // 1. Build route-based items
    const baseItems: BreadcrumbItem[] = [];

    if (showRoot) {
      baseItems.push({
        key: 'root',
        label: rootLabel,
        href: rootHref,
        isCurrent: segments.length === 0,
      });
    }

    let cumulativeHref = '';
    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];
      cumulativeHref = `${cumulativeHref}/${segment}`;
      const isCurrent = i === segments.length - 1;

      let label: React.ReactNode = currentFormat(segment);
      let extraProps: Partial<BreadcrumbItem> = {};

      const asyncValue = asyncResolvedLabels[cumulativeHref];
      if (asyncValue !== undefined) {
        if (
          typeof asyncValue === 'object' &&
          asyncValue !== null &&
          'label' in (asyncValue as any)
        ) {
          extraProps = asyncValue as Partial<BreadcrumbItem>;
          label = (asyncValue as any).label ?? currentFormat(segment);
        } else {
          label = asyncValue as React.ReactNode;
        }
      } else {
        const matched = findResolver(cumulativeHref, currentResolvers);
        if (matched) {
          const { resolver, params } = matched;
          if (typeof resolver === 'function') {
            const syncResult = resolver(params, {
              pathname: currentPath,
              segment,
              index: i,
            });
            if (syncResult && typeof (syncResult as any).then !== 'function') {
              if (
                typeof syncResult === 'object' &&
                syncResult !== null &&
                'label' in (syncResult as any)
              ) {
                extraProps = syncResult as Partial<BreadcrumbItem>;
                label = (syncResult as any).label ?? currentFormat(segment);
              } else {
                label = syncResult as React.ReactNode;
              }
            }
          } else {
            label = resolver;
          }
        }
      }

      baseItems.push({
        key: cumulativeHref,
        label,
        href: cumulativeHref,
        isCurrent,
        ...extraProps,
      });
    }

    // 2. Merge dynamic portal crumbs if available
    let merged = [...baseItems];
    if (dynamicCrumbs) {
      const dynamicList = Object.values(dynamicCrumbs);
      for (const dyn of dynamicList) {
        const existingIdx = merged.findIndex((it) => it.href === dyn.href || it.key === dyn.id);
        const dynamicItem: BreadcrumbItem = {
          key: dyn.id,
          href: '',
          isCurrent: false,
          ...dyn,
        };

        if (existingIdx !== -1) {
          merged[existingIdx] = {
            ...merged[existingIdx],
            ...dynamicItem,
          };
        } else {
          merged.push(dynamicItem);
        }
      }

      // Sort by order if provided
      merged.sort((a, b) => {
        if (a.order !== undefined && b.order !== undefined) {
          return a.order - b.order;
        }
        if (a.order !== undefined) return -1;
        if (b.order !== undefined) return 1;
        return 0;
      });
    }

    // Update isCurrent flags
    const finalItems = merged.map((item, idx) => ({
      ...item,
      isCurrent: idx === merged.length - 1,
    }));

    if (currentTransform) {
      return currentTransform(finalItems);
    }

    return finalItems;
  }, [
    currentPath,
    segments,
    showRoot,
    rootLabel,
    rootHref,
    asyncResolvedLabels,
    dynamicCrumbs,
  ]);

  return { items, isLoading };
}
