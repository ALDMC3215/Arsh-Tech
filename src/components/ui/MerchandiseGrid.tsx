import { useEffect, useState, type CSSProperties } from 'react';
import type { Product, RouteView } from '../../types/store';
import { MerchandiseCard } from './MerchandiseCard';

const DEMO_CATALOG_DELAY_MS = 2400;

interface Props {
  className: string;
  products: Product[];
  comparison: Product[];
  onCompare: (product: Product) => void;
  navigate: (route: RouteView) => void;
}

export function MerchandiseGrid({ className, products, comparison, onCompare, navigate }: Props) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), DEMO_CATALOG_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  if (!products.length) return null;

  return (
    <>
      <span className="market-loading-status" role="status">{loading ? 'در حال بارگذاری محصولات…' : ''}</span>
      <div className={`${className} market-merch-grid`} aria-busy={loading} inert={loading}>
        {products.map((product, index) => (
          <div className="market-merch-item" key={product.id} style={{ '--merch-order': Math.min(index, 5) } as CSSProperties}>
            <MerchandiseCard product={product} compared={comparison.some(item => item.id === product.id)} onCompare={onCompare} navigate={navigate} />
          </div>
        ))}
      </div>
    </>
  );
}
