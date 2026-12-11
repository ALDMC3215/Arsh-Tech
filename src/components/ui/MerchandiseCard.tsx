import { ArrowLeftRight, Check } from 'lucide-react';
import { calculateCreditPlan, formatMoney } from '../../lib/pricing';
import type { Product, RouteView } from '../../types/store';
import { ProductMedia } from './ProductMedia';
import { StoreLink } from './StoreLink';

export function MerchandiseCard({ product, compared, onCompare, navigate }: {
  product: Product; compared: boolean; onCompare: (product: Product) => void; navigate: (route: RouteView) => void;
}) {
  const plan = product.credit && product.available ? calculateCreditPlan(product.price) : null;
  return (
    <article className="merch-card">
      <StoreLink className="merch-link" to={{ type: 'product', productId: product.id }} navigate={navigate}>
        <ProductMedia product={product} />
        <div className="merch-copy">
          <div className="merch-status">
            {product.available ? (product.credit ? 'خرید اعتباری' : 'فقط نقدی') : 'ناموجود'}
            {product.available && product.offer && <span>پیشنهاد ویژه</span>}
          </div>
          <h3>{product.name}</h3>
          <p>{product.spec}</p>
          {product.available && <span className="merch-stock">موجود</span>}
        </div>
        <div className="merch-prices">
          <div><span>قیمت نقدی</span><strong className="tabular-nums">{formatMoney(product.price)}</strong></div>
          {plan && <div className="merch-installment"><span>مبلغ هر قسط</span><span className="tabular-nums">{formatMoney(plan.installment)}</span></div>}
        </div>
      </StoreLink>
      <button type="button" className="merch-compare" aria-pressed={compared} onClick={() => onCompare(product)}
        aria-label={`مقایسه ${product.name}`}>
        {compared ? <Check size={16} aria-hidden="true" /> : <ArrowLeftRight size={16} aria-hidden="true" />}
        {compared ? 'در مقایسه' : 'مقایسه'}
      </button>
    </article>
  );
}
