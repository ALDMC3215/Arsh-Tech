import { useState, type CSSProperties } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, Calculator, ChevronDown, CreditCard, Info, ScanSearch, Scale, ShoppingBag } from 'lucide-react';
import { infoTopics, products } from '../data/catalog';
import { HeroSplitVisualizer } from '../components/hero/HeroSplitVisualizer';
import { useViewReveal } from '../lib/motion';
import { calculateCreditPlan, formatMoney, formatNumber } from '../lib/pricing';
import GlareHover from '../vendor/react-bits/GlareHover';
import type { InfoTopic, RouteView } from '../types/store';

interface GuideViewProps {
  onNavigate: (view: RouteView) => void;
  onExploreCreditProducts: () => void;
}

const guideSteps = [
  { title: 'اول کالای اعتباری رو پیدا کنید', description: 'در فروشگاه، فیلتر «خرید اعتباری» رو فعال کنید تا کالاهای مشمول رو یک‌جا ببینید.', Icon: ScanSearch },
  { title: 'قیمت نقدی و هزینه اقساط رو بسنجید', description: 'صفحه محصول، قیمت نقدی، پیش‌پرداخت ۲۵٪، مبلغ هر یک از چهار قسط و جمع پرداخت رو کنار هم نشون میده.', Icon: Scale },
  { title: 'سبد خرید رو بررسی کنید و وارد بشید', description: 'برای پرداخت اعتباری، همه کالاهای سبد باید مشمول طرح باشن. در این دمو می‌تونید از شماره ۰۹۱۲۳۴۵۶۷۸۹ و کد ۱۲۳۴ استفاده کنید.', Icon: ShoppingBag },
  { title: 'روش پرداخت رو انتخاب کنید و سفارش رو پیگیری کنید', description: 'بعد از ثبت سفارش آزمایشی، نام اعتباردهنده، جزئیات طرح و سررسید اقساط توی حساب کاربری دیده میشه.', Icon: CreditCard },
];

const minimumPrice = 2000000;
const maximumPrice = 60000000;

export function CreditGuideView({ onNavigate, onExploreCreditProducts }: GuideViewProps) {
  const revealRef = useViewReveal<HTMLDivElement>('guide');
  const [samplePrice, setSamplePrice] = useState(32900000);
  const plan = calculateCreditPlan(samplePrice);
  const [showExample, setShowExample] = useState(false);

  return (
    <div ref={revealRef} className="credit-guide">
      <div className="page-top-bar">
        <button type="button" className="btn btn-quiet" onClick={() => onNavigate({ type: 'catalog' })}>
          <ArrowRight size={16} aria-hidden="true" />
          بازگشت به فروشگاه
        </button>
      </div>

      <section className="credit-guide-hero" aria-labelledby="credit-guide-title">
        <div>
          <h1 id="credit-guide-title">راهنمای خرید اعتباری</h1>
          <p>قبل از خرید، پیش‌پرداخت و مبلغ هر قسط رو ببینید. بعد توی چهار گام، از انتخاب کالا به ثبت سفارش برسید.</p>
          <a className="btn btn-primary" href="#guide-steps">مسیر خرید در ۴ گام <ArrowDown size={17} aria-hidden="true" /></a>
        </div>
        <div className="credit-guide-facts" aria-label="شرایط خرید آزمایشی">
          <GlareHover variant="sheen" glareOpacity={0.28} rimGlint={false}><strong>۲۵٪</strong><span>پیش‌پرداخت</span></GlareHover>
          <GlareHover variant="sheen" glareOpacity={0.28} rimGlint={false}><strong>۴ قسط</strong><span>تعداد قسط‌ها</span></GlareHover>
        </div>
      </section>

      <section id="guide-steps" className="credit-guide-section" aria-labelledby="guide-steps-heading">
        <h2 id="guide-steps-heading">مراحل خرید</h2>
        <ol className="credit-guide-timeline">
          {guideSteps.map(({ title, description, Icon }, index) => (
            <li key={title} className="credit-guide-step">
              <span className="credit-guide-step-number" aria-hidden="true">{formatNumber(index + 1)}</span>
              <div><h3>{title}</h3><p>{description}</p></div>
              <Icon size={28} strokeWidth={1.6} aria-hidden="true" />
            </li>
          ))}
        </ol>
      </section>

      <section className="credit-guide-section credit-guide-calculator" aria-labelledby="calc-heading">
        <div className="credit-guide-calculator-layout">
          <div className="calc-controls">
            <div className="calc-head"><Calculator size={25} aria-hidden="true" /><h2 id="calc-heading">ماشین‌حساب اقساط</h2></div>
            <p>قیمت کالا رو انتخاب کنید تا مبلغ هر قسط رو ببینید.</p>
            <div className="range-field" style={{ '--range-fill': `${(samplePrice - minimumPrice) / (maximumPrice - minimumPrice) * 100}%` } as CSSProperties}>
              <label htmlFor="credit-guide-price">قیمت نقدی <strong className="tabular-nums">{formatMoney(samplePrice)}</strong></label>
              <input
                id="credit-guide-price"
                type="range"
                min={minimumPrice}
                max={maximumPrice}
                step={100000}
                value={samplePrice}
                aria-valuetext={formatMoney(samplePrice)}
                onChange={(event) => setSamplePrice(Number(event.target.value))}
              />
              <div className="range-bounds tabular-nums">
                <span>{formatMoney(minimumPrice)}</span>
                <span>{formatMoney(maximumPrice)}</span>
              </div>
            </div>
            <div className="price-presets" role="group" aria-label="قیمت‌های پیشنهادی به تومان">
              {[5, 10, 20, 40].map(millions => (
                <button type="button" key={millions} aria-pressed={samplePrice === millions * 1000000}
                  onClick={() => setSamplePrice(millions * 1000000)}>{formatNumber(millions)} میلیون</button>
              ))}
            </div>
          </div>
          <div className="plan-preview tabular-nums">
            <span>{formatNumber(plan.months)} قسط ماهانه، هر قسط</span>
            <output htmlFor="credit-guide-price" aria-label="مبلغ هر قسط">{formatNumber(plan.installment)} <small>تومان</small></output>
            <dl>
              <div><dt>پیش‌پرداخت ({formatNumber(plan.depositRate * 100)}٪)</dt><dd>{formatMoney(plan.deposit)}</dd></div>
              <div><dt>تفاوت با خرید نقدی</dt><dd>{formatMoney(plan.difference)}</dd></div>
              <div><dt>جمع کل پرداختی</dt><dd>{formatMoney(plan.total)}</dd></div>
            </dl>
            <small>محاسبه آزمایشی با شرایط {plan.lenderName}</small>
          </div>
          <div className="calc-action">
            <button type="button" className="btn btn-primary btn-lg" onClick={onExploreCreditProducts}>
              <CreditCard size={18} aria-hidden="true" />
              مشاهده کالاهای اعتباری
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
      <details className="credit-guide-section market-credit-example" onToggle={event => setShowExample(event.currentTarget.open)}>
        <summary><span>مقایسه تصویری خرید نقدی و اعتباری</span><ChevronDown size={21} aria-hidden="true" /></summary>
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
