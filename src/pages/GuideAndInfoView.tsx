import { useState } from 'react';
import { ArrowLeft, ArrowRight, Calculator, CreditCard, Info } from 'lucide-react';
import { infoTopics, products } from '../data/catalog';
import { HeroSplitVisualizer } from '../components/hero/HeroSplitVisualizer';
import { useViewReveal } from '../lib/motion';
import { formatMoney, formatNumber } from '../lib/pricing';
import { CreditBreakdownTable } from '../components/ui/CreditBreakdownTable';
import type { InfoTopic, RouteView } from '../types/store';

interface GuideViewProps {
  onNavigate: (view: RouteView) => void;
  onExploreCreditProducts: () => void;
}

export function CreditGuideView({ onNavigate, onExploreCreditProducts }: GuideViewProps) {
  const revealRef = useViewReveal<HTMLDivElement>('guide');
  const [samplePrice, setSamplePrice] = useState(32900000);
  const [showExample, setShowExample] = useState(false);

  return (
    <div ref={revealRef} className="page-section">
      <div className="page-top-bar">
        <button type="button" className="btn btn-quiet" onClick={() => onNavigate({ type: 'catalog' })}>
          <ArrowRight size={16} aria-hidden="true" />
          بازگشت به فروشگاه
        </button>
      </div>

      <section className="guide-hero">
        <span className="flow-badge">راهنمای گام‌به‌گام اعتبار عرش تک</span>
        <h1>دریافت و استفاده از اعتبار خرید، در ۴ گام شفاف</h1>
        <p>
          پیش از آنکه وارد مراحل ثبت سفارش شوید، تمام هزینه‌ها (پیش‌پرداخت، مبلغ هر قسط و اختلاف با قیمت نقدی)
          به‌طور کامل نمایش داده می‌شود.
        </p>
      </section>

      <ol className="guide-steps-grid">
        <li>
          <span>گام ۱</span>
          <h2>انتخاب کالای مشمول اعتبار</h2>
          <p>در فروشگاه با فیلتر «فقط مشمول خرید اعتباری» کالاهایی را ببینید که از طرح اقساطی پشتیبانی می‌کنند.</p>
        </li>
        <li>
          <span>گام ۲</span>
          <h2>بررسی مقایسه نقدی و اقساطی</h2>
          <p>در صفحه جزئیات محصول، قیمت نقدی، پیش‌پرداخت ۲۵٪، مبلغ ۴ قسط و هزینه کل را کنار هم بسنجید.</p>
        </li>
        <li>
          <span>گام ۳</span>
          <h2>بررسی ترکیب سبد و ورود آزمایشی</h2>
          <p>برای پرداخت اعتباری، تمام کالاهای سبد باید مشمول طرح باشند. با شماره 09123456789 و کد ۱۲۳۴ وارد شوید.</p>
        </li>
        <li>
          <span>گام ۴</span>
          <h2>انتخاب روش اعتباری و پیگیری در حساب</h2>
          <p>پس از ثبت سفارش، اطلاعات طرح، نام اعتباردهنده و جدول سررسید اقساط در حساب کاربری قابل مشاهده است.</p>
        </li>
      </ol>

      <section className="guide-calculator" aria-labelledby="calc-heading">
        <div className="calc-controls">
          <div className="calc-head">
            <Calculator size={20} aria-hidden="true" />
            <h2 id="calc-heading">ماشین‌حساب شفافیت اقساط (نمونه)</h2>
          </div>
          <p>مبلغ کالای مورد نظر را تغییر دهید تا رقم دقیق پیش‌پرداخت و ۴ قسط با فرمول واحد عرش تک محاسبه شود:</p>

          <label className="range-field">
            <span>
              قیمت نقدی فرضی: <strong className="tabular-nums">{formatMoney(samplePrice)}</strong>
            </span>
            <input
              type="range"
              min={2000000}
              max={60000000}
              step={500000}
              value={samplePrice}
              onChange={(e) => setSamplePrice(Number(e.target.value))}
            />
            <div className="range-bounds tabular-nums">
              <span>{formatNumber(2000000)} تومان</span>
              <span>{formatNumber(60000000)} تومان</span>
            </div>
          </label>

          <button type="button" className="btn btn-primary btn-lg" onClick={onExploreCreditProducts}>
            <CreditCard size={18} aria-hidden="true" />
            مشاهده کالاهای مشمول خرید اعتباری
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
        </div>

        <CreditBreakdownTable cashPrice={samplePrice} showCashRow title="نتیجه محاسبه با فرمول دمو" />
      </section>
      <details className="market-credit-example" onToggle={event => setShowExample(event.currentTarget.open)}>
        <summary>دیدن نمونه تصویری خرید نقدی و اعتباری</summary>
        {showExample && <HeroSplitVisualizer featuredProduct={products[0]} onInspectFeatured={product => onNavigate({ type: 'product', productId: product.id })} />}
      </details>
    </div>
  );
}

interface InfoViewProps {
  topic: InfoTopic;
  onNavigate: (view: RouteView) => void;
}

export function InfoTopicView({ topic, onNavigate }: InfoViewProps) {
  const revealRef = useViewReveal<HTMLDivElement>(`info-${topic}`);
  const data = infoTopics[topic];

  return (
    <div ref={revealRef} className="page-section">
      <div className="page-top-bar">
        <button type="button" className="btn btn-quiet" onClick={() => onNavigate({ type: 'catalog' })}>
          <ArrowRight size={16} aria-hidden="true" />
          بازگشت به فروشگاه
        </button>
      </div>

      <article className="info-article-card">
        <div className="info-article-head">
          <Info size={24} aria-hidden="true" />
          <div>
            <h1>{data.title}</h1>
            <p>{data.subtitle}</p>
          </div>
        </div>

        <div className="info-article-body">
          {data.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <div className="demo-info-banner">{data.note}</div>

        <div className="info-article-actions">
          <button type="button" className="btn btn-primary" onClick={() => onNavigate({ type: 'catalog' })}>
            مشاهده ویترین محصولات
            <ArrowLeft size={16} aria-hidden="true" />
          </button>
          <button type="button" className="btn btn-neutral" onClick={() => onNavigate({ type: 'seller' })}>
            ثبت درخواست فروشندگی
          </button>
        </div>
      </article>
    </div>
  );
}
