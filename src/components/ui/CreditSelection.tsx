import { useState } from 'react';
import { ArrowLeft, ArrowLeftRight, Check, CalendarDays } from 'lucide-react';
import { products } from '../../data/catalog';
import { calculateCreditPlan, formatMoney, formatNumber } from '../../lib/pricing';
import type { Product, RouteView } from '../../types/store';
import SpotlightCard from '../../vendor/react-bits/SpotlightCard';
import { useCatalogLoading } from './MerchandiseGrid';
import { StoreLink } from './StoreLink';
import { ProductMedia } from './ProductMedia';

const picks = [
  ['ideapad', 'لپ‌تاپ لنوو'],
  ['compact-drill-solo', 'دریل شارژی'],
  ['ava-pair', 'صندلی آوا'],
  ['laser-care', 'مراقبت پوست'],
].flatMap(([id, title]) => {
  const product = products.find(p => p.id === id && p.credit && p.available);
  return product ? [{ product, title, plan: calculateCreditPlan(product.price) }] : [];
});

interface Props {
  comparison: Product[];
  onToggleCompare: (product: Product) => void;
  onNavigate: (route: RouteView) => void;
}

export function CreditSelection({comparison, onToggleCompare, onNavigate}: Props) {
  const [selected, setSelected] = useState(0);
  const loading = useCatalogLoading();
  if (!picks.length) return null;
  const { product, plan } = picks[selected];
  const compared = comparison.some(item => item.id === product.id);
  const destination = {type: 'product', productId: product.id} as const;
  return (
    <section className="container market-section market-credit-selection" aria-labelledby="market-credit-selection">
      <div className="market-section-head">
        <h2 id="market-credit-selection">منتخب خرید اعتباری</h2>
        <p>یک کالا رو انتخاب کنید تا مبلغ هر قسط و جمع پرداخت رو ببینید.</p>
      </div>
      <div className="credit-showcase" aria-busy={loading} inert={loading}>
        <div className="credit-choices" role="radiogroup" aria-label="کالاهای منتخب">
          {picks.map((pick, index) => (
            <label className="credit-choice" key={pick.product.id}>
              <input type="radio" name="credit-pick" className="visually-hidden"
                checked={index === selected} onChange={() => setSelected(index)} />
              <img src={pick.product.image} width={60} height={60} loading="lazy" decoding="async" alt="" />
              <span>
                <strong>{pick.title}</strong>
                <small>هر قسط {formatMoney(pick.plan.installment)}</small>
              </span>
              {selected === index && <Check size={16} strokeWidth={3} aria-hidden />}
            </label>
          ))}
        </div>
        <div className="credit-viewer">
          <StoreLink className="credit-photo" to={destination} navigate={onNavigate} aria-label={product.name}>
            <ProductMedia key={product.id} product={product} />
          </StoreLink>
          <SpotlightCard className="credit-terms" spotlightColor="#74eaff" intensity={0.13}
            spotlightSize={330} proximity={0} flare={false} borderGlow={0.45}>
            <div aria-live="polite" aria-atomic="true">
              <div className="credit-values" key={product.id}>
                <h3>{product.name}</h3>
                <p>{product.spec}</p>
                <div className="credit-month">
                  <span><CalendarDays size={18} aria-hidden />{formatNumber(plan.months)} قسط ماهانه، هر قسط</span>
                  <strong>{formatNumber(plan.installment)} <small>تومان</small></strong>
                </div>
                <dl>
                  <div><dt>قیمت نقدی</dt><dd>{formatMoney(plan.cashPrice)}</dd></div>
                  <div><dt>پیش‌پرداخت ({formatNumber(plan.depositRate * 100)}٪)</dt><dd>{formatMoney(plan.deposit)}</dd></div>
                  <div><dt>جمع خرید اعتباری</dt><dd>{formatMoney(plan.total)}</dd></div>
                </dl>
              </div>
            </div>
            <div className="credit-actions">
              <StoreLink className="market-primary" to={destination} navigate={onNavigate}>مشاهده کالا <ArrowLeft size={17} aria-hidden /></StoreLink>
              <button type="button" aria-pressed={compared} aria-label={'مقایسه ' + product.name} onClick={() => onToggleCompare(product)}>
                {compared ? <Check size={17} aria-hidden /> : <ArrowLeftRight size={17} aria-hidden />}
                {compared ? 'در مقایسه' : 'مقایسه'}
              </button>
            </div>
          </SpotlightCard>
        </div>
      </div>
      <StoreLink className="credit-all" to={{ type: 'catalog', creditOnly: true }} navigate={onNavigate}>
        همه کالاهای اعتباری <ArrowLeft size={17} aria-hidden />
      </StoreLink>
    </section>
  );
}
