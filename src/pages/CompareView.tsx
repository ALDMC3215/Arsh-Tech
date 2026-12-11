import { ArrowLeft, ArrowLeftRight, ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { categories } from '../data/catalog';
import { useViewReveal } from '../lib/motion';
import { calculateCreditPlan, formatMoney, formatNumber } from '../lib/pricing';
import { ProductMedia } from '../components/ui/ProductMedia';
import { StatusBadges } from '../components/ui/StatusBadge';
import type { Product, RouteView } from '../types/store';

interface CompareViewProps {
  comparison: Product[];
  onRemoveCompare: (productId: string) => void;
  onClearCompare: () => void;
  onAddToCart: (productId: string, goToCart: boolean) => void;
  onNavigate: (view: RouteView) => void;
}

export function CompareView({
  comparison,
  onRemoveCompare,
  onClearCompare,
  onAddToCart,
  onNavigate,
}: CompareViewProps) {
  const revealRef = useViewReveal<HTMLDivElement>('compare');

  return (
    <div ref={revealRef} className="page-section">
      <div className="page-top-bar">
        <button type="button" className="btn btn-quiet" onClick={() => onNavigate({ type: 'catalog' })}>
          <ArrowRight size={16} aria-hidden="true" />
          بازگشت به فروشگاه
        </button>

        {comparison.length > 0 && (
          <button type="button" className="btn btn-quiet" onClick={onClearCompare}>
            <Trash2 size={16} aria-hidden="true" />
            پاک کردن لیست مقایسه
          </button>
        )}
      </div>

      <div className="section-head">
        <div>
          <h1>مقایسه هم‌زمان کالاها و شرایط اعتباری</h1>
          <p className="section-sub">
            تا ۳ کالا را در کنار هم از نظر مشخصات، قیمت نقدی، پیش‌پرداخت و هزینه کل اعتباری مقایسه کنید.
          </p>
        </div>
      </div>

      {comparison.length < 2 ? (
        <div className="empty-box">
          <ArrowLeftRight size={34} aria-hidden="true" />
          <h3>
            {comparison.length === 0
              ? 'هنوز کالایی برای مقایسه انتخاب نشده'
              : `فقط «${comparison[0].name}» انتخاب شده است`}
          </h3>
          <p>برای مقایسه کنار هم، حداقل ۲ کالا را از ویترین فروشگاه با دکمه مقایسه انتخاب کنید.</p>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate({ type: 'catalog' })}>
            انتخاب کالا از فروشگاه
            <ArrowLeft size={16} aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="compare-table-wrap">
          <table className="compare-matrix">
            <thead>
              <tr>
                <th scope="col">شاخص مقایسه</th>
                {comparison.map((product) => (
                  <th key={product.id} scope="col">
                    <div className="compare-col-head">
                      <ProductMedia product={product} variant="thumb" />
                      <strong>{product.name}</strong>
                      <button
                        type="button"
                        className="text-link-btn is-danger"
                        onClick={() => onRemoveCompare(product.id)}
                      >
                        حذف از جدول
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">دسته‌بندی</th>
                {comparison.map((product) => (
                  <td key={product.id}>{categories.find((c) => c.id === product.category)?.name}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">وضعیت و شمول اعتبار</th>
                {comparison.map((product) => (
                  <td key={product.id}>
                    <StatusBadges product={product} compact />
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">مشخصات کوتاه</th>
                {comparison.map((product) => (
                  <td key={product.id}>{product.spec}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">قیمت نقدی</th>
                {comparison.map((product) => (
                  <td key={product.id} className="tabular-nums is-strong">
                    {formatMoney(product.price)}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">پیش‌پرداخت نمونه (۲۵٪)</th>
                {comparison.map((product) => (
                  <td key={product.id} className="tabular-nums">
                    {product.credit && product.available ? formatMoney(calculateCreditPlan(product.price).deposit) : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">هر قسط ({formatNumber(4)} ماهه)</th>
                {comparison.map((product) => (
                  <td key={product.id} className="tabular-nums">
                    {product.credit && product.available
                      ? formatMoney(calculateCreditPlan(product.price).installment)
                      : '—'}
                  </td>
                ))}
              </tr>
              <tr className="is-highlight-row">
                <th scope="row">هزینه کل خرید اعتباری</th>
                {comparison.map((product) => (
                  <td key={product.id} className="tabular-nums is-strong">
                    {product.credit && product.available
                      ? formatMoney(calculateCreditPlan(product.price).total)
                      : 'فقط نقدی / ناموجود'}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">اختلاف با خرید نقدی</th>
                {comparison.map((product) => (
                  <td key={product.id} className="tabular-nums">
                    {product.credit && product.available
                      ? `+${formatMoney(calculateCreditPlan(product.price).difference)}`
                      : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">اقدام</th>
                {comparison.map((product) => (
                  <td key={product.id}>
                    <div className="compare-cell-actions">
                      <button
                        type="button"
                        className="btn btn-primary"
                        disabled={!product.available}
                        onClick={() => onAddToCart(product.id, true)}
                      >
                        <ShoppingBag size={15} aria-hidden="true" />
                        افزودن به سبد
                      </button>
                      <button
                        type="button"
                        className="btn btn-neutral"
                        onClick={() => onNavigate({ type: 'product', productId: product.id })}
                      >
                        جزئیات
                      </button>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
