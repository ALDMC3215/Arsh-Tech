import { useState } from 'react';
import { Package } from 'lucide-react';
import type { Product } from '../../types/store';

interface ProductMediaProps {
  product: Pick<Product, 'name' | 'image' | 'available'>;
  variant?: 'card' | 'detail' | 'thumb';
}

export function ProductMedia({ product, variant = 'card' }: ProductMediaProps) {
  const [resolved, setResolved] = useState<{ image: string; failed: boolean }>();
  const failed = resolved?.image === product.image && resolved.failed;
  const loading = resolved?.image !== product.image;

  return (
    <div className={`product-media variant-${variant}${!product.available ? ' is-dimmed' : ''}${loading ? ' is-loading' : ''}`}>
      {!failed ? (
        <img
          src={product.image}
          alt={product.name}
          loading={variant === 'detail' ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setResolved({ image: product.image, failed: false })}
          onError={() => setResolved({ image: product.image, failed: true })}
        />
      ) : (
        <div className="media-fallback" aria-hidden="true">
          <Package size={variant === 'thumb' ? 22 : 38} />
        </div>
      )}
    </div>
  );
}
