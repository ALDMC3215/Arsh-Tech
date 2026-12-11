import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { ArrowUpLeft, CreditCard, Wallet } from 'lucide-react';
import { prefersReducedMotion } from '../../lib/motion';
import { calculateCreditPlan, formatMoney, formatNumber } from '../../lib/pricing';
import { NumberTicker } from '../ui/NumberTicker';
import type { PaymentMethod, Product } from '../../types/store';

const HeroThreeScene = lazy(() => import('./HeroThreeScene'));

interface HeroSplitVisualizerProps {
  featuredProduct: Product;
  onInspectFeatured: (product: Product) => void;
}

function Readout({ label, value, highlighted = false }: { label: string; value: number; highlighted?: boolean }) {
  return (
    <div className={highlighted ? 'readout-metric is-primary' : 'readout-metric'}>
      <dt>{label}</dt>
      <dd>
        <span aria-hidden="true"><NumberTicker value={value} /> <small>تومان</small></span>
        <span className="visually-hidden">{formatMoney(value)}</span>
      </dd>
    </div>
  );
}

export function HeroSplitVisualizer({
  featuredProduct,
  onInspectFeatured,
}: HeroSplitVisualizerProps) {
  const [mode, setMode] = useState<PaymentMethod>('credit');
  const [threeReady, setThreeReady] = useState(false);
  const [allowWebGL, setAllowWebGL] = useState(false);
  const plan = calculateCreditPlan(featuredProduct.price);
  const isCredit = mode === 'credit';

  useEffect(() => {
    if (!prefersReducedMotion() && window.matchMedia('(min-width: 640px)').matches) {
      setAllowWebGL(true);
    }
  }, []);

  const handleReady = useCallback(() => setThreeReady(true), []);
  const handleUnavailable = useCallback(() => {
    setThreeReady(false);
    setAllowWebGL(false);
  }, []);

  return (
    <div className="hero-visualizer">
      <div className="visualizer-header">
        <div>
          <span className="visualizer-label">مقایسه روی یک کالای نمونه</span>
          <button type="button" className="visualizer-product-link" onClick={() => onInspectFeatured(featuredProduct)}>
            {featuredProduct.name} <ArrowUpLeft size={14} aria-hidden="true" />
          </button>
        </div>
        <div className="mode-switch" role="group" aria-label="روش پرداخت برای مقایسه">
          <button type="button" className={!isCredit ? 'is-active' : ''} aria-pressed={!isCredit} onClick={() => setMode('cash')}>
            <Wallet size={15} aria-hidden="true" /> نقدی
          </button>
          <button type="button" className={isCredit ? 'is-active' : ''} aria-pressed={isCredit} onClick={() => setMode('credit')}>
            <CreditCard size={15} aria-hidden="true" /> اعتباری
          </button>
        </div>
      </div>

      <div className="visualizer-display">
        <img className="visualizer-product-image" src={featuredProduct.image} alt="" width={156} height={156} decoding="async" />
        <div className={`visualizer-stage ${isCredit ? 'is-credit' : 'is-cash'}`}>
          {allowWebGL && (
            <Suspense fallback={null}>
              <HeroThreeScene mode={mode} onReady={handleReady} onUnavailable={handleUnavailable} />
            </Suspense>
          )}
          <div className={`visualizer-fallback ${threeReady ? 'is-hidden' : ''}`} aria-hidden="true">
            {isCredit ? (
              <div className="split-blocks-diagram">
                <div className="split-block is-deposit">پیش</div>
                {[1, 2, 3, 4].map((step) => <div key={step} className="split-block is-installment">{formatNumber(step)}</div>)}
              </div>
            ) : <div className="single-payment-block" />}
          </div>
          <p className="visualizer-caption">{isCredit ? 'پیش‌پرداخت + اقساط ماهانه' : 'پرداخت یک‌جا'}</p>
        </div>
      </div>

      <div className="visualizer-readout" aria-live="polite" aria-atomic="true">
        {isCredit ? (
          <>
            <dl className="readout-strip is-credit">
              <Readout label="پیش‌پرداخت" value={plan.deposit} />
              <Readout label={`هر قسط · ${formatNumber(plan.months)} ماه`} value={plan.installment} />
              <Readout label="کل خرید اعتباری" value={plan.total} highlighted />
            </dl>
            <p className="visualizer-difference">{formatMoney(plan.difference)} بیشتر از خرید نقدی</p>
          </>
        ) : (
          <dl className="readout-strip is-cash">
            <Readout label="کل خرید نقدی" value={plan.cashPrice} highlighted />
            <div className="readout-metric"><dt>روش پرداخت</dt><dd>یک‌جا</dd></div>
          </dl>
        )}
      </div>
    </div>
  );
}
