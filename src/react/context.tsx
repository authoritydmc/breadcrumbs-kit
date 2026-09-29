import React, { createContext, useContext, useState, useCallback, useMemo, ReactNode } from 'react';
import type { BreadcrumbItem } from '../core/types';

export interface DynamicCrumbConfig extends Partial<BreadcrumbItem> {
  id: string;
  label: ReactNode;
}

interface BreadcrumbsDispatchContextValue {
  registerCrumb: (crumb: DynamicCrumbConfig) => void;
  unregisterCrumb: (id: string) => void;
  updateCrumb: (id: string, updates: Partial<DynamicCrumbConfig>) => void;
}

const BreadcrumbsStateContext = createContext<Record<string, DynamicCrumbConfig>>({});
const BreadcrumbsDispatchContext = createContext<BreadcrumbsDispatchContextValue | null>(null);

export interface BreadcrumbsProviderProps {
  children: ReactNode;
}

export function BreadcrumbsProvider({ children }: BreadcrumbsProviderProps) {
  const [crumbs, setCrumbs] = useState<Record<string, DynamicCrumbConfig>>({});

  const registerCrumb = useCallback((crumb: DynamicCrumbConfig) => {
    setCrumbs((prev) => {
      const existing = prev[crumb.id];
      if (
        existing &&
        existing.label === crumb.label &&
        existing.href === crumb.href &&
        existing.order === crumb.order &&
        existing.disabled === crumb.disabled
      ) {
        return prev;
      }
      return { ...prev, [crumb.id]: crumb };
    });
  }, []);

  const unregisterCrumb = useCallback((id: string) => {
    setCrumbs((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const updateCrumb = useCallback((id: string, updates: Partial<DynamicCrumbConfig>) => {
    setCrumbs((prev) => {
      if (!prev[id]) return prev;
      return {
        ...prev,
        [id]: { ...prev[id], ...updates },
      };
    });
  }, []);

  const dispatchValue = useMemo(
    () => ({
      registerCrumb,
      unregisterCrumb,
      updateCrumb,
    }),
    [registerCrumb, unregisterCrumb, updateCrumb]
  );

  return (
    <BreadcrumbsDispatchContext.Provider value={dispatchValue}>
      <BreadcrumbsStateContext.Provider value={crumbs}>
        {children}
      </BreadcrumbsStateContext.Provider>
    </BreadcrumbsDispatchContext.Provider>
  );
}

export function useBreadcrumbsState() {
  return useContext(BreadcrumbsStateContext);
}

export function useBreadcrumbsDispatch() {
  return useContext(BreadcrumbsDispatchContext);
}

/** Legacy / unified context helper */
export function useBreadcrumbsRegistry() {
  const crumbs = useBreadcrumbsState();
  const dispatch = useBreadcrumbsDispatch();
  return useMemo(() => {
    if (!dispatch) return null;
    return {
      crumbs,
      ...dispatch,
    };
  }, [crumbs, dispatch]);
}
