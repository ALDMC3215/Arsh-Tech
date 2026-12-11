import { useState } from 'react';
import { Package } from 'lucide-react';
import type { Product } from '../../types/store';

interface ProductMediaProps {
  product: Pick<Product, 'name' | 'image' | 'available'>;
  variant?: 'card' | 'detail' | 'thumb';
}

export function ProductMedia({ product, variant = 'card' }: ProductMediaProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`product-media variant-${variant} ${!product.available ? 'is-dimmed' : ''}`.trim()}>
      {!failed ? (
        <img
          src={product.image}
          alt={product.name}
          loading={variant === 'detail' ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="media-fallback" aria-hidden="true">
          <Package size={variant === 'thumb' ? 22 : 38} />
        </div>
      )}
    </div>
  );
}
