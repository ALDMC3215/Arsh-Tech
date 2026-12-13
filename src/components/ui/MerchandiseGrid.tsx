import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { prefersReducedMotion } from '../../lib/motion';
import type { Product, RouteView } from '../../types/store';
import { MerchandiseCard } from './MerchandiseCard';

const DEMO_CATALOG_DELAY_MS = 1500;

export function useCatalogLoading() {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), DEMO_CATALOG_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);
  return loading;
}

interface Props {
  className: string;
  products: Product[];
  comparison: Product[];
  onCompare: (product: Product) => void;
  navigate: (route: RouteView) => void;
  carouselLabel?: string;
}

export function MerchandiseGrid({ className, products, comparison, onCompare, navigate, carouselLabel }: Props) {
  const loading = useCatalogLoading();
  const [edges, setEdges] = useState({ start: true, end: true });
  const gridRef = useRef<HTMLDivElement>(null);
  const gridId = useId();

  useEffect(() => {
    const grid = gridRef.current;
    if (!carouselLabel || !grid) return;
    const measure = () => {
      const position = Math.abs(grid.scrollLeft);
      setEdges({ start: position < 2, end: grid.scrollWidth - grid.clientWidth - position < 2 });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(grid);
    grid.addEventListener('scroll', measure, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      grid.removeEventListener('scroll', measure);
    };
  }, [carouselLabel, products.length]);

  function scrollCards(direction: -1 | 1) {
    const grid = gridRef.current;
    const card = grid?.firstElementChild;
    if (!grid || !card) return;
    const style = getComputedStyle(grid);
    const distance = card.getBoundingClientRect().width + Number.parseFloat(style.columnGap);
    grid.scrollBy({ left: distance * direction * (style.direction === 'rtl' ? -1 : 1), behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }

  if (!products.length) return null;

  return (
    <>
      <span className="market-loading-status" role="status">{loading ? 'در حال بارگذاری محصولات…' : ''}</span>
      <div ref={gridRef} id={gridId} className={`${className} market-merch-grid${carouselLabel ? ' market-merch-carousel' : ''}`} role={carouselLabel ? 'group' : undefined} aria-label={carouselLabel} aria-busy={loading} inert={loading}>
        {products.map((product, index) => (
          <div className="market-merch-item" key={product.id} style={{ '--merch-order': Math.min(index, 5) } as CSSProperties}>
            <MerchandiseCard product={product} compared={comparison.some(item => item.id === product.id)} onCompare={onCompare} navigate={navigate} />
          </div>
        ))}
      </div>
      {carouselLabel && <div className="market-carousel-controls">
        <button type="button" aria-label="کالاهای قبلی" aria-controls={gridId} disabled={loading || edges.start} onClick={() => scrollCards(-1)}><ChevronRight size={20} aria-hidden="true" /></button>
        <button type="button" aria-label="کالاهای بعدی" aria-controls={gridId} disabled={loading || edges.end} onClick={() => scrollCards(1)}><ChevronLeft size={20} aria-hidden="true" /></button>
      </div>}
    </>
  );
}
