import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Check,
  CreditCard,
  Info,
  ShoppingBag,
  Wallet,
} from 'lucide-react';
import { categories, products } from '../data/catalog';
import { useViewReveal } from '../lib/motion';
import { calculateCreditPlan, formatMoney, formatNumber } from '../lib/pricing';
import { CreditBreakdownTable } from '../components/ui/CreditBreakdownTable';
import { ProductMedia } from '../components/ui/ProductMedia';
import { StatusBadges } from '../components/ui/StatusBadge';
import type { CartMap, Product, RouteView } from '../types/store';

interface ProductDetailViewProps {
  product: Product;
  cart: CartMap;
  comparison: Product[];
  onAddToCart: (productId: string, goToCart: boolean) => void;
  onToggleCompare: (product: Product) => void;
  onNavigate: (view: RouteView) => void;
}

export function ProductDetailView({
  product,
  cart,
  comparison,
  onAddToCart,
  onToggleCompare,
  onNavigate,
}: ProductDetailViewProps) {
  const revealRef = useViewReveal<HTMLDivElement>(`product-${product.id}`);
  const category = categories.find((c) => c.id === product.category);
  const plan = calculateCreditPlan(product.price);
  const inCartQty = cart[product.id] ?? 0;
  const isCompared = comparison.some((item) => item.id === product.id);
  const related = products.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 3);

  return (
    <div ref={revealRef} className="page-section">
      <nav className="breadcrumb" aria-label="مسیر صفحه">
        <button type="button" onClick={() => onNavigate({ type: 'home' })}>
          <ArrowRight size={16} aria-hidden="true" />
          بازگشت به فروشگاه
        </button>
        <span aria-hidden="true">/</span>
        <span>{category?.name}</span>
        <span aria-hidden="true">/</span>
        <strong aria-current="page">{product.name}</strong>
      </nav>

      <div className="detail-grid">
        <div className="detail-media-col">
          <div className="detail-media-frame">
            <ProductMedia product={product} variant="detail" />
          </div>

          <div className="detail-specs-card">
            <h2>ویژگی‌های کلیدی</h2>
            <ul>
              {product.highlights.map((item) => (
                <li key={item}>
                  <Check size={16} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="detail-info-col">
          <StatusBadges product={product} />

          <div className="detail-title-block">
            <span className="detail-brand">
              {product.brand} · {category?.name}
            </span>
            <h1>{product.name}</h1>
            <p className="detail-spec">{product.spec}</p>
            <p className="detail-description">{product.description}</p>
          </div>

          <section className="comparison-panel" aria-label="مقایسه شرایط نقدی و اعتباری پیش از افزودن به سبد">
            <div className="comparison-panel-head">
              <h2>مقایسه شفاف قیمت نقدی و خرید اعتباری</h2>
              <span>تمام رقم‌ها از فرمول واحد عرش تک محاسبه شده‌اند</span>
            </div>

            <div className="side-by-side-cards">
              <div className="option-summary-card is-cash">
                <div className="option-summary-title">
                  <Wallet size={18} aria-hidden="true" />
                  <strong>خرید نقدی</strong>
                </div>
                <div className="option-summary-price tabular-nums">{formatMoney(product.price)}</div>
                <p>پرداخت یکجا بدون کارمزد تسهیلات و بدون محدودیت ترکیب سبد.</p>
              </div>

              {product.credit && product.available ? (
                <div className="option-summary-card is-credit">
                  <div className="option-summary-title">
                    <CreditCard size={18} aria-hidden="true" />
                    <strong>خرید اعتباری ({formatNumber(plan.months)} قسط)</strong>
                  </div>
                  <div className="option-summary-price tabular-nums">{formatMoney(plan.installment)} / ماه</div>
                  <p className="tabular-nums">
                    پیش‌پرداخت {formatMoney(plan.deposit)} · کل {formatMoney(plan.total)}
                  </p>
                </div>
              ) : (
                <div className="option-summary-card is-disabled">
                  <div className="option-summary-title">
                    <Info size={18} aria-hidden="true" />
                    <strong>{product.available ? 'فقط خرید نقدی' : 'موقتاً ناموجود'}</strong>
                  </div>
                  <p>
                    {product.available
                      ? 'این کالا جزو اقلام غیرمشمول طرح اعتباری است و در صورت وجود در سبد، پرداخت اعتباری برای کل سبد غیرفعال می‌شود.'
                      : 'این کالا در حال حاضر موجود نیست و امکان افزودن به سبد ندارد.'}
                  </p>
                </div>
              )}
            </div>

            {product.credit && product.available && (
              <CreditBreakdownTable
                cashPrice={product.price}
                showCashRow
                title="جدول کامل محاسبه هزینه خرید اعتباری (نمونه)"
              />
            )}
          </section>

          <div className="detail-action-bar">
            <button
              type="button"
              className="btn btn-primary btn-lg detail-add-btn"
              disabled={!product.available || inCartQty >= 99}
              onClick={() => onAddToCart(product.id, true)}
            >
              <ShoppingBag size={19} aria-hidden="true" />
              {!product.available
                ? 'فعلاً ناموجود است'
                : inCartQty >= 99
                  ? 'حداکثر تعداد در سبد'
                  : 'افزودن به سبد و ادامه خرید'}
            </button>

            {product.available && inCartQty < 99 && (
              <button
                type="button"
                className="btn btn-neutral btn-lg"
                onClick={() => onAddToCart(product.id, false)}
              >
                افزودن و ماندن در صفحه
              </button>
            )}

            <button
              type="button"
              className={`btn btn-quiet btn-lg ${isCompared ? 'is-selected' : ''}`.trim()}
              aria-pressed={isCompared}
              onClick={() => onToggleCompare(product)}
            >
              {isCompared ? <Check size={17} aria-hidden="true" /> : <ArrowLeftRight size={17} aria-hidden="true" />}
              {isCompared ? 'در لیست مقایسه' : 'افزودن به مقایسه'}
            </button>
          </div>

          {inCartQty > 0 && (
            <div className="inline-notice is-success">
              <span>
                اکنون <strong>{formatNumber(inCartQty)} عدد</strong> از این کالا در سبد خرید شماست.
              </span>
              <button type="button" className="text-link-btn" onClick={() => onNavigate({ type: 'cart' })}>
                مشاهده سبد و ادامه مسیر
                <ArrowLeft size={16} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="related-section" aria-labelledby="related-heading">
          <h2 id="related-heading">دیگر کالاهای {category?.name}</h2>
          <div className="related-grid">
            {related.map((item) => (
              <div key={item.id} className="related-card">
                <ProductMedia product={item} variant="thumb" />
                <div>
                  <StatusBadges product={item} compact />
                  <h3>{item.name}</h3>
                  <strong className="tabular-nums">{formatMoney(item.price)}</strong>
                </div>
                <button
                  type="button"
                  className="btn btn-neutral"
                  onClick={() => onNavigate({ type: 'product', productId: item.id })}
                >
                  مشاهده
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
