import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CircleHelp, CreditCard, Wallet } from 'lucide-react';
import { prefersReducedMotion } from '../../lib/motion';
import { calculateCreditPlan, formatNumber } from '../../lib/pricing';
import { NumberTicker } from '../ui/NumberTicker';
import type { PaymentMethod, Product } from '../../types/store';

const HeroThreeScene = lazy(() => import('./HeroThreeScene'));

interface HeroSplitVisualizerProps {
  featuredProduct: Product;
  onExploreProducts: () => void;
  onOpenGuide: () => void;
  onInspectFeatured: (product: Product) => void;
}

export function HeroSplitVisualizer({
  featuredProduct,
  onExploreProducts,
  onOpenGuide,
  onInspectFeatured,
}: HeroSplitVisualizerProps) {
  const [mode, setMode] = useState<PaymentMethod>('credit');
  const [threeReady, setThreeReady] = useState(false);
  const [allowWebGL, setAllowWebGL] = useState(false);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    const isNarrowMobile = window.matchMedia('(max-width: 639px)').matches;
    if (!reduced && !isNarrowMobile) {
      setAllowWebGL(true);
    }
  }, []);

  const handleReady = useCallback(() => setThreeReady(true), []);
  const handleUnavailable = useCallback(() => {
    setThreeReady(false);
    setAllowWebGL(false);
  }, []);

  const plan = calculateCreditPlan(featuredProduct.price);

  return (
    <section className="hero-editorial" aria-labelledby="hero-heading">
      <div className="hero-content">
        <h1 id="hero-heading" data-animate>
          از انتخاب کالا تا دانستن{' '}
          <span className="hero-title-accent">هزینه واقعی خرید</span>، بدون ابهام.
        </h1>

        <p className="hero-lead" data-animate>
          در عرش تک پیش از افزودن کالا به سبد، قیمت نقدی را در کنار پیش‌پرداخت و اقساط دقیق ببینید و در ۵ حوزه
          کالای دیجیتال، طلا و سکه، ساختمان، خانه و زیبایی با شفافیت تصمیم بگیرید.
        </p>

        <div className="hero-cta-row" data-animate>
          <button type="button" className="btn btn-primary btn-lg" onClick={onExploreProducts}>
            مشاهده و مقایسه محصولات
            <ArrowLeft size={19} aria-hidden="true" />
          </button>
          <button type="button" className="btn btn-quiet btn-lg" onClick={onOpenGuide}>
            <CircleHelp size={18} aria-hidden="true" />
            راهنمای دریافت اعتبار
          </button>
        </div>
      </div>

      <div className="hero-visualizer" data-animate>
        <div className="visualizer-header">
          <div>
            <span className="visualizer-label">مقایسه زنده روی نمونه شاخص</span>
            <button
              type="button"
              className="visualizer-product-link"
              onClick={() => onInspectFeatured(featuredProduct)}
            >
              {featuredProduct.name}
            </button>
          </div>

          <div className="mode-switch" role="group" aria-label="تغییر حالت نمایش پرداخت">
            <button
              type="button"
              className={mode === 'cash' ? 'is-active' : ''}
              aria-pressed={mode === 'cash'}
              onClick={() => setMode('cash')}
            >
              <Wallet size={15} aria-hidden="true" />
              خرید نقدی
            </button>
            <button
              type="button"
              className={mode === 'credit' ? 'is-active' : ''}
              aria-pressed={mode === 'credit'}
              onClick={() => setMode('credit')}
            >
              <CreditCard size={15} aria-hidden="true" />
              خرید اعتباری
            </button>
          </div>
        </div>

        <div className={`visualizer-stage ${mode === 'credit' ? 'is-credit' : 'is-cash'}`.trim()}>
          {allowWebGL && (
            <Suspense fallback={null}>
              <HeroThreeScene mode={mode} onReady={handleReady} onUnavailable={handleUnavailable} />
            </Suspense>
          )}

          {/* Accessible & Mobile/Reduced-Motion Visual Diagram */}
          <div className={`visualizer-fallback ${threeReady ? 'is-hidden' : ''}`.trim()} aria-hidden="true">
            <div className="split-blocks-diagram">
              <div className="split-block is-deposit">
                <small>{mode === 'credit' ? '۲۵٪ پیش‌پرداخت' : 'پرداخت یکجا'}</small>
                <strong>{mode === 'credit' ? 'گام اول' : '۱۰۰٪'}</strong>
              </div>
              {[1, 2, 3, 4].map((step) => (
                <div key={step} className="split-block is-installment">
                  <small>قسط {formatNumber(step)}</small>
                  <strong>۲۵٪ مانده</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="visualizer-caption">
            {mode === 'cash' ? (
              <span>حالت نقدی: کل مبلغ به‌صورت یکجا بدون کارمزد تسهیلات تسویه می‌شود.</span>
            ) : (
              <span>
                حالت اعتباری: مبلغ کل به <strong>۱ پیش‌پرداخت طلایی</strong> و <strong>۴ قسط ماهانه</strong> تقسیم
                می‌شود.
              </span>
            )}
          </div>
        </div>

        <div className="visualizer-readout" aria-live="polite">
          {mode === 'cash' ? (
            <div className="readout-strip is-cash">
              <div className="readout-metric">
                <span>مبلغ پرداخت یکجا</span>
                <strong>
                  <NumberTicker value={plan.cashPrice} suffix="تومان" />
                </strong>
              </div>
              <div className="readout-metric">
                <span>تعداد اقساط</span>
                <strong>بدون قسط (نقدی)</strong>
              </div>
              <div className="readout-metric">
                <span>هزینه تسهیلات</span>
                <strong>۰ تومان</strong>
              </div>
            </div>
          ) : (
            <div className="readout-strip is-credit">
              <div className="readout-metric is-gold">
                <span>پیش‌پرداخت ({formatNumber(Math.round(plan.depositRate * 100))}٪)</span>
                <strong>
                  <NumberTicker value={plan.deposit} suffix="تومان" />
                </strong>
              </div>
              <div className="readout-metric">
                <span>هر قسط ({formatNumber(plan.months)} ماهه)</span>
                <strong>
                  <NumberTicker value={plan.installment} suffix="تومان" />
                </strong>
              </div>
              <div className="readout-metric is-primary">
                <span>کل (اختلاف +{formatNumber(plan.difference)})</span>
                <strong>
                  <NumberTicker value={plan.total} suffix="تومان" />
                </strong>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
