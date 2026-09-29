import { useEffect, useId, ReactNode } from 'react';
import { useBreadcrumbsDispatch, DynamicCrumbConfig } from './context';

export interface CrumbProps extends Omit<DynamicCrumbConfig, 'id'> {
  /** Optional unique identifier. If not provided, an automatic React useId is used. */
  id?: string;
  /** Label to display */
  label: ReactNode;
  /** Target href */
  href?: string;
  /** Explicit index/order priority */
  order?: number;
  /** Optional icon element */
  icon?: ReactNode;
  /** Whether the crumb should be marked disabled/unclickable */
  disabled?: boolean;
}

/**
 * Declarative component to inject a breadcrumb item directly from any nested component or page.
 *
 * Example:
 * ```tsx
 * export default function ProjectDetailPage({ project }) {
 *   return (
 *     <div>
 *       <Crumb label={project.name} href={`/projects/${project.id}`} />
 *       <h1>{project.name}</h1>
 *     </div>
 *   );
 * }
 * ```
 */
export function Crumb({
  id: explicitId,
  label,
  href,
  order,
  icon,
  disabled,
  ...rest
}: CrumbProps) {
  const autoId = useId();
  const id = explicitId || autoId;
  const dispatch = useBreadcrumbsDispatch();

  useEffect(() => {
    if (!dispatch) return;

    dispatch.registerCrumb({
      id,
      key: id,
      label,
      href: href || '',
      order,
      icon,
      disabled,
      ...rest,
    });

    return () => {
      dispatch.unregisterCrumb(id);
    };
  }, [dispatch, id, label, href, order, icon, disabled]);

  return null;
}
