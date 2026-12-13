import { StoreSearch } from '../components/ui/StoreSearch';
import { CreditSelection } from '../components/ui/CreditSelection';
import GlareHover from '../vendor/react-bits/GlareHover';
import { ArrowLeft, ArrowUpLeft, CreditCard, PackageCheck, Scale } from 'lucide-react';
import { categories, products } from '../data/catalog';
import { useEffect } from 'react';
import { prefersReducedMotion, useStaggerEntrance } from '../lib/motion';
import { MerchandiseGrid } from '../components/ui/MerchandiseGrid';
import { StoreLink } from '../components/ui/StoreLink';
import type { CategoryId, Product, RouteView } from '../types/store';

const categoryImages: Record<CategoryId, string> = { digital: 'headphones', gold: 'coin', building: 'drill', home: 'ava', care: 'laser-care' };
const shortcuts = ['لپ‌تاپ', 'هدفون', 'طلا و سکه'];

interface Props {
  onSearch: (value: string) => void;
  comparison: Product[];
  onToggleCompare: (product: Product) => void;
  onNavigate: (route: RouteView) => void;
}

export function StorefrontHome({ onSearch, comparison, onToggleCompare, onNavigate }: Props) {
  const entrance = useStaggerEntrance<HTMLDivElement>('storefront');
  useEffect(() => {
    const root = entrance.current;
    if (!root || prefersReducedMotion() || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.08 });
    root.querySelectorAll('.market-section-head, .market-departments, .market-services, .market-credit-panel')
      .forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, [entrance]);
  const offers = products.filter(product => product.offer && product.available);
  return (
    <div className="market-home" ref={entrance}>
      <div className="market-feature">
        <section className="market-hero" aria-labelledby="market-title">
          <div className="hero-sky" aria-hidden="true">
            <svg className="hero-currents" viewBox="0 0 1440 800" preserveAspectRatio="none" fill="none">
              <g stroke="currentColor" strokeWidth="1.2">
                <path d="M-140 470 C240 620 290 30 735 125 S1190 410 1590 80"/>
                <path d="M-140 525 C250 630 310 32 735 145 S1210 450 1590 94"/>
                <path d="M-140 720 C310 355 490 910 901 665 S1330 412 1590 495"/>
                <path d="M-140 755 C310 370 490 935 915 683 S1350 445 1590 510"/>
              </g>
            </svg>
          </div>
          <div className="market-hero-copy">
            <h1 id="market-title" data-animate>از دیجیتال تا خانه، <span>به روش خودتان خرید کنید.</span></h1>
            <p data-animate>کالای دلخواهتون رو پیدا کنید و قیمت نقدی و اقساط رو کنار هم ببینید.</p>
            <StoreSearch hero onSearch={onSearch} onNavigate={onNavigate} />
            <nav className="hero-shortcuts" aria-label="دسترسی سریع به فروشگاه">
              {shortcuts.map(query => <StoreLink key={query} to={{type:'catalog', query}} navigate={onNavigate}>{query}</StoreLink>)}
              <StoreLink to={{type:'catalog'}} navigate={onNavigate}>همه کالاها <ArrowLeft size={16} aria-hidden /></StoreLink>
            </nav>
          </div>
        </section>
        <section className="container market-credit-panel" aria-labelledby="feature-credit">
          <div className="credit-stack" aria-hidden="true">
            <div><CreditCard size={26} strokeWidth={1.6} /><span>عرش تک</span></div>
          </div>
          <div>
            <h2 id="feature-credit">خرید اعتباری، با هزینه مشخص</h2>
            <p>پیش‌پرداخت، مبلغ هر قسط و جمع کل را قبل از خرید ببینید.</p>
          </div>
          <StoreLink to={{ type: 'guide' }} navigate={onNavigate}>راهنما و ماشین‌حساب <ArrowLeft size={17} aria-hidden="true" /></StoreLink>
        </section>
      </div>

      <section className="container market-section" aria-labelledby="market-departments">
        <div className="market-section-head"><h2 id="market-departments">دسته‌بندی کالا و خدمات</h2></div>
        <div className="market-departments">
          {categories.map(category => (
            <StoreLink className={'market-department tone-' + category.id} key={category.id} to={{ type: 'catalog', category: category.id }} navigate={onNavigate}>
              <GlareHover className="market-department-art" width="100%" borderRadius="0" glareOpacity={0.24} rimGlint={false} transitionDuration={780}>
                <img src={`/images/products/${categoryImages[category.id]}.jpg`} alt="" loading="lazy" width={225} height={160} />
              </GlareHover>
              <span>{category.name}<ArrowUpLeft size={17} aria-hidden="true" /></span>
            </StoreLink>
          ))}
        </div>
      </section>

      <section className="container market-section market-specials" aria-labelledby="market-offers">
        <div className="market-section-head">
          <h2 id="market-offers">پیشنهادهای ویژه</h2>
          <StoreLink to={{ type: 'catalog', offersOnly: true }} navigate={onNavigate}>همه پیشنهادها <ArrowLeft size={17} aria-hidden="true" /></StoreLink>
        </div>
        <MerchandiseGrid className="market-offer-grid" products={offers} comparison={comparison} onCompare={onToggleCompare} navigate={onNavigate} carouselLabel="پیشنهادهای ویژه" />
      </section>

      <CreditSelection comparison={comparison} onToggleCompare={onToggleCompare} onNavigate={onNavigate} />

      <div className="container market-services">
        <div><Scale size={23} aria-hidden="true" /><span><strong>مقایسه پیش از خرید</strong><small>قیمت نقدی و جمع هزینه خرید اعتباری</small></span></div>
        <div><CreditCard size={23} aria-hidden="true" /><span><strong>انتخاب روش پرداخت</strong><small>نقدی یا اعتباری برای کالاهای مشمول</small></span></div>
        <div><PackageCheck size={23} aria-hidden="true" /><span><strong>پیگیری از حساب کاربری</strong><small>سفارش، پیش‌فاکتور و سررسید اقساط</small></span></div>
      </div>
    </div>
  );
}
