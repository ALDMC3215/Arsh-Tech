import type { ComponentPropsWithoutRef } from 'react';
import { followRoute, routeHref } from '../../lib/routes';
import type { RouteView } from '../../types/store';

type Props = Omit<ComponentPropsWithoutRef<'a'>, 'href' | 'onClick'> & {
  to: RouteView;
  navigate: (view: RouteView) => void;
};

export function StoreLink({ to, navigate, ...props }: Props) {
  return <a {...props} href={routeHref(to)} onClick={event => followRoute(event, to, navigate)} />;
}
