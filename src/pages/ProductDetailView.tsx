import { ArrowLeftRight, Check, ChevronLeft, ShoppingBag } from 'lucide-react';
import { categories, products } from '../data/catalog';
import { formatMoney, formatNumber } from '../lib/pricing';
import { CreditBreakdownTable } from '../components/ui/CreditBreakdownTable';
import { MerchandiseCard } from '../components/ui/MerchandiseCard';
import { ProductMedia } from '../components/ui/ProductMedia';
import { StatusBadges } from '../components/ui/StatusBadge';
import { StoreLink } from '../components/ui/StoreLink';
import type { CartMap, Product, RouteView } from '../types/store';

interface ProductDetailViewProps {
  product: Product;
  cart: CartMap;
  comparison: Product[];
  onAddToCart: (productId: string, goToCart: boolean) => void;
  onToggleCompare: (product: Product) => void;
  onNavigate: (view: RouteView) => void;
}

export function ProductDetailView({ product, cart, comparison, onAddToCart, onToggleCompare, onNavigate }: ProductDetailViewProps) {
  const category = categories.find(item => item.id === product.category);
  const quantity = cart[product.id] ?? 0;
  const isCompared = comparison.some(item => item.id === product.id);
  const related = products.filter(item => item.category === product.category && item.id !== product.id).slice(0, 3);

  return (
    <div className="market-product">
      <nav className="market-breadcrumb" aria-label="مسیر صفحه">
        <StoreLink to={{ type: 'home' }} navigate={onNavigate}>خانه</StoreLink><ChevronLeft size={15} aria-hidden="true" />
        <StoreLink to={{ type: 'catalog', category: product.category }} navigate={onNavigate}>{category?.name}</StoreLink><ChevronLeft size={15} aria-hidden="true" />
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="market-product-layout">
        <div className="market-product-photo"><ProductMedia product={product} variant="detail" /></div>
        <div className="market-product-summary">
          <header>
            <span className="market-product-brand">{product.brand}</span>
            <h1>{product.name}</h1>
            <p>{product.spec}</p>
            <StatusBadges product={product} />
          </header>
          <section className="market-purchase" aria-labelledby="market-purchase-title">
            <h2 id="market-purchase-title">شرایط خرید</h2>
            {product.credit && product.available ? (
              <CreditBreakdownTable cashPrice={product.price} showCashRow title="خرید اعتباری آزمایشی" />
            ) : (
              <div className="detail-cash-price">
                <span>قیمت نقدی</span>
                <strong className="tabular-nums">{formatMoney(product.price)}</strong>
                <p>{product.available ? 'با افزودن این کالا، پرداخت اعتباری برای سبد در دسترس نیست.' : 'این کالا فعلاً قابل سفارش نیست.'}</p>
              </div>
            )}

            <div className="market-purchase-actions">
              <button className="btn btn-primary" type="button" disabled={!product.available || quantity >= 99} onClick={() => onAddToCart(product.id, true)}>
                <ShoppingBag size={18} aria-hidden="true" />
                {!product.available ? 'فعلاً ناموجود است' : quantity >= 99 ? 'حداکثر تعداد در سبد' : 'افزودن و مشاهده سبد'}
              </button>
              <button className="btn btn-neutral" type="button" aria-pressed={isCompared} onClick={() => onToggleCompare(product)}>
                {isCompared ? <Check size={17} aria-hidden="true" /> : <ArrowLeftRight size={17} aria-hidden="true" />}
                {isCompared ? 'در لیست مقایسه' : 'مقایسه کالا'}
              </button>
            </div>
            {quantity > 0 && <StoreLink className="market-existing-cart" to={{ type: 'cart' }} navigate={onNavigate}>مشاهده سبد · {formatNumber(quantity)} عدد از این کالا</StoreLink>}
          </section>
        </div>
      </div>

      <section className="market-product-description" aria-labelledby="product-about">
        <div><h2 id="product-about">معرفی محصول</h2><p>{product.description}</p></div>
        <div><h2>ویژگی‌های کلیدی</h2><ul>{product.highlights.map(item => <li key={item}><Check size={16} aria-hidden="true" />{item}</li>)}</ul></div>
      </section>

      {related.length > 0 && <section className="market-section" aria-labelledby="related-heading">
        <div className="market-section-head"><h2 id="related-heading">کالاهای مرتبط</h2></div>
        <div className="market-offer-grid">{related.map(item => <MerchandiseCard key={item.id} product={item}
          compared={comparison.some(selected => selected.id === item.id)} onCompare={onToggleCompare} navigate={onNavigate} />)}</div>
      </section>}
    </div>
  );
}
