import { ArrowLeft, ArrowUpLeft, CreditCard, PackageCheck, Scale } from 'lucide-react';
import { categories, products } from '../data/catalog';
import { useStaggerEntrance } from '../lib/motion';
import { MerchandiseGrid } from '../components/ui/MerchandiseGrid';
import { StoreLink } from '../components/ui/StoreLink';
import type { CategoryId, Product, RouteView } from '../types/store';

const categoryImages: Record<CategoryId, string> = { digital: 'headphones', gold: 'coin', building: 'drill', home: 'ava', care: 'laser-care' };
const creditSelection = ['ideapad', 'compact-drill-solo', 'ava-pair', 'laser-care'];

interface Props {
  comparison: Product[];
  onToggleCompare: (product: Product) => void;
  onNavigate: (route: RouteView) => void;
}

export function StorefrontHome({ comparison, onToggleCompare, onNavigate }: Props) {
  const entrance = useStaggerEntrance<HTMLDivElement>('storefront');
  const offers = products.filter(product => product.offer && product.available);
  const creditProducts = products.filter(product => creditSelection.includes(product.id));
  return (
    <div className="market-home" ref={entrance}>
      <div className="market-feature">
        <section className="market-hero" aria-labelledby="market-title">
          <div className="market-hero-copy">
            <h1 id="market-title" data-animate>از دیجیتال تا خانه، <span>به روش خودتان خرید کنید.</span></h1>
            <p data-animate>قیمت نقدی را ببینید و برای کالاهای مشمول، هزینه خرید اعتباری را مقایسه کنید.</p>
            <StoreLink className="market-primary" to={{ type: 'catalog' }} navigate={onNavigate} data-animate>ورود به فروشگاه <ArrowLeft size={18} aria-hidden="true" /></StoreLink>
          </div>
          <div className="market-hero-art" aria-hidden="true">
            <div className="market-art-frame"><img src="/images/products/ideapad.jpg" alt="" width={480} height={420} fetchPriority="high" /></div>
            <div className="market-art-detail"><img src="/images/products/headphones.jpg" alt="" width={135} height={120} /></div>
          </div>
        </section>
        <section className="market-credit-panel" aria-labelledby="feature-credit">
          <CreditCard size={32} strokeWidth={1.5} aria-hidden="true" />
          <h2 id="feature-credit">خرید اعتباری، با هزینه مشخص</h2>
          <p>پیش‌پرداخت، مبلغ هر قسط و جمع کل را قبل از خرید ببینید.</p>
          <StoreLink to={{ type: 'guide' }} navigate={onNavigate}>راهنما و ماشین‌حساب <ArrowLeft size={17} aria-hidden="true" /></StoreLink>
        </section>
      </div>

      <section className="market-section" aria-labelledby="market-departments">
        <div className="market-section-head"><h2 id="market-departments">دسته‌بندی کالا و خدمات</h2></div>
        <div className="market-departments">
          {categories.map(category => (
            <StoreLink className={'market-department tone-' + category.id} key={category.id} to={{ type: 'catalog', category: category.id }} navigate={onNavigate}>
              <div className="market-department-art"><img src={`/images/products/${categoryImages[category.id]}.jpg`} alt="" loading="lazy" width={225} height={160} /></div>
              <span>{category.name}<ArrowUpLeft size={17} aria-hidden="true" /></span>
            </StoreLink>
          ))}
        </div>
      </section>

      <section className="market-section" aria-labelledby="market-offers">
        <div className="market-section-head">
          <h2 id="market-offers">پیشنهادهای ویژه</h2>
          <StoreLink to={{ type: 'catalog', offersOnly: true }} navigate={onNavigate}>همه پیشنهادها <ArrowLeft size={17} aria-hidden="true" /></StoreLink>
        </div>
        <MerchandiseGrid className="market-offer-grid" products={offers} comparison={comparison} onCompare={onToggleCompare} navigate={onNavigate} carouselLabel="پیشنهادهای ویژه" />
      </section>

      <section className="market-section market-credit-selection" aria-labelledby="market-credit-selection">
        <div className="market-section-head">
          <div>
            <h2 id="market-credit-selection">منتخب خرید اعتباری</h2>
            <p>قیمت نقدی و مبلغ هر قسط رو کنار هم ببینید.</p>
          </div>
          <StoreLink to={{ type: 'catalog', creditOnly: true }} navigate={onNavigate}>همه کالاهای اعتباری <ArrowLeft size={17} aria-hidden="true" /></StoreLink>
        </div>
        <MerchandiseGrid className="market-offer-grid" products={creditProducts} comparison={comparison} onCompare={onToggleCompare} navigate={onNavigate} />
      </section>

      <div className="market-services">
        <div><Scale size={23} aria-hidden="true" /><span><strong>مقایسه پیش از خرید</strong><small>قیمت نقدی و جمع هزینه خرید اعتباری</small></span></div>
        <div><CreditCard size={23} aria-hidden="true" /><span><strong>انتخاب روش پرداخت</strong><small>نقدی یا اعتباری برای کالاهای مشمول</small></span></div>
        <div><PackageCheck size={23} aria-hidden="true" /><span><strong>پیگیری از حساب کاربری</strong><small>سفارش، پیش‌فاکتور و سررسید اقساط</small></span></div>
      </div>
    </div>
  );
}
