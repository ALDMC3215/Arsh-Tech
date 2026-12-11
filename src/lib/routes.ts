import type { MouseEvent } from 'react';
import { categories, products } from '../data/catalog';
import type { AccountTab, AuthDestination, CategoryId, InfoTopic, RouteView, SortOrder } from '../types/store';

export type CatalogRoute = Extract<RouteView, { type: 'catalog' }>;
const topics: readonly InfoTopic[] = ['about', 'support', 'shipping', 'rules', 'social'];
const tabs: readonly AccountTab[] = ['orders', 'credit', 'profile'];
const sorts: readonly SortOrder[] = ['featured', 'low', 'high', 'credit'];
const isCategory = (value: string): value is CategoryId => categories.some(category => category.id === value);

export function routeHref(view: RouteView): string {
  switch (view.type) {
    case 'home': return '/';
    case 'catalog': {
      const params = new URLSearchParams();
      if (view.query) params.set('q', view.query);
      if (view.creditOnly) params.set('credit', '1');
      if (view.offersOnly) params.set('offers', '1');
      if (view.availableOnly) params.set('available', '1');
      if (view.sort && view.sort !== 'featured') params.set('sort', view.sort);
      const path = view.category ? '/category/' + view.category : view.query ? '/search' : '/shop';
      const search = params.toString();
      return search ? path + '?' + search : path;
    }
    case 'product': return '/product/' + encodeURIComponent(view.productId);
    case 'guide': return '/credit-guide';
    case 'seller': return '/sell';
    case 'seller-success': return '/sell/confirmation';
    case 'login':
    case 'otp': return view.destination === 'checkout' ? '/login?next=checkout' : '/login';
    case 'compare': return '/compare';
    case 'cart': return '/cart';
    case 'checkout': return '/checkout';
    case 'success': return '/order/' + view.orderId;
    case 'account': return '/account/' + (view.tab ?? 'orders') + (view.orderId === undefined ? '' : '/' + view.orderId);
    case 'info': return '/info/' + view.topic;
    case 'not-found': return '/404';
  }
}

export function readRoute(location: Pick<Location, 'pathname' | 'search'>): RouteView {
  const parts = location.pathname.replace(/\/$/, '').split('/').slice(1);
  const [page, slug, detail] = parts;
  const params = new URLSearchParams(location.search);
  if (!page) return { type: 'home' };
  if ((parts.length === 1 && (page === 'shop' || page === 'search')) ||
      (parts.length === 2 && page === 'category' && isCategory(slug))) {
    const sort = params.get('sort') as SortOrder;
    return {
      type: 'catalog',
      ...(page === 'category' && isCategory(slug) ? { category: slug } : {}),
      query: (params.get('q') ?? '').trim().slice(0, 120),
      creditOnly: params.get('credit') === '1',
      offersOnly: params.get('offers') === '1',
      availableOnly: params.get('available') === '1',
      sort: sorts.includes(sort) ? sort : 'featured',
    };
  }
  if (page === 'product' && parts.length === 2 && products.some(product => encodeURIComponent(product.id) === slug)) {
    return { type: 'product', productId: decodeURIComponent(slug) };
  }
  if (page === 'account' && parts.length <= 3 && (!slug || tabs.includes(slug as AccountTab))) {
    return { type: 'account', tab: (slug || 'orders') as AccountTab, ...(detail && /^\d+$/.test(detail) ? { orderId: Number(detail) } : {}) };
  }
  if (page === 'info' && parts.length === 2 && topics.includes(slug as InfoTopic)) return { type: 'info', topic: slug as InfoTopic };
  if (page === 'order' && parts.length === 2 && /^\d+$/.test(slug)) return { type: 'success', orderId: Number(slug) };
  if (page === 'sell' && slug === 'confirmation' && parts.length === 2) return { type: 'seller-success', applicationId: '' };
  if (parts.length === 1) {
    const simple = { compare: 'compare', cart: 'cart', checkout: 'checkout', 'credit-guide': 'guide', sell: 'seller' } as const;
    if (Object.hasOwn(simple, page)) return { type: simple[page as keyof typeof simple] };
    if (page === 'login') {
      const destination: AuthDestination = params.get('next') === 'checkout' ? 'checkout' : 'account';
      return { type: 'login', destination };
    }
  }
  return { type: 'not-found' };
}

export function followRoute(event: MouseEvent<HTMLAnchorElement>, view: RouteView, navigate: (view: RouteView) => void) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigate(view);
}
