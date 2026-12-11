import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  CreditCard,
  Gem,
  Hammer,
  HeartPulse,
  LayoutGrid,
  PackageCheck,
  Search,
  ShieldCheck,
  Smartphone,
  Sofa,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import { categories, products } from '../data/catalog';
import { useScrollReveal, useStaggerEntrance } from '../lib/motion';
import { calculateCreditPlan, formatMoney, formatNumber } from '../lib/pricing';
import { HeroSplitVisualizer } from '../components/hero/HeroSplitVisualizer';
import { ProductMedia } from '../components/ui/ProductMedia';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import { StatusBadges } from '../components/ui/StatusBadge';
import type { CartMap, CategoryId, Product, RouteView, SortOrder } from '../types/store';

const categoryIcons: Record<CategoryId, typeof Smartphone> = {
  digital: Smartphone,
  gold: Gem,
  building: Hammer,
  home: Sofa,
  care: HeartPulse,
};

interface CatalogViewProps {
  selectedCategory: CategoryId | 'all';
  query: string;
  creditOnly: boolean;
  offersOnly: boolean;
  sort: SortOrder;
  filteredProducts: Product[];
  comparison: Product[];
  cart: CartMap;
  onSelectCategory: (cat: CategoryId | 'all') => void;
  onToggleCreditOnly: (checked: boolean) => void;
  onToggleOffersOnly: (checked: boolean) => void;
  onChangeSort: (sort: SortOrder) => void;
  onResetFilters: () => void;
  onToggleCompare: (product: Product) => void;
  onNavigate: (view: RouteView) => void;
}

export function CatalogView({
  selectedCategory,
  query,
  creditOnly,
  offersOnly,
  sort,
  filteredProducts,
  comparison,
  cart,
  onSelectCategory,
  onToggleCreditOnly,
  onToggleOffersOnly,
  onChangeSort,
  onResetFilters,
  onToggleCompare,
  onNavigate,
}: CatalogViewProps) {
  const entranceRef = useStaggerEntrance<HTMLDivElement>('home');
  const scrollRevealRef = useScrollReveal<HTMLDivElement>(
    `${selectedCategory}-${query}-${creditOnly}-${offersOnly}-${sort}`
  );
  const featuredProduct = products[0];
  const isFiltering = Boolean(query || creditOnly || offersOnly || selectedCategory !== 'all' || sort !== 'featured');

  const activeHeading = query
    ? `نتایج جست‌وجو برای «${query}»`
    : selectedCategory !== 'all'
      ? categories.find((c) => c.id === selectedCategory)?.name ?? 'محصولات فروشگاه'
      : 'محصولات و مقایسه شرایط خرید';

  function scrollToCatalog() {
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div ref={entranceRef}>
      <div ref={scrollRevealRef}>
        <HeroSplitVisualizer
          featuredProduct={featuredProduct}
          onExploreProducts={scrollToCatalog}
          onOpenGuide={() => onNavigate({ type: 'guide' })}
          onInspectFeatured={(product) => onNavigate({ type: 'product', productId: product.id })}
        />

        <section className="trust-rail" aria-label="اصول خرید در عرش تک" data-reveal>
          <div className="trust-pillar">
            <ShieldCheck size={20} aria-hidden="true" />
            <div>
              <strong>شفافیت پیش از افزودن به سبد</strong>
              <small>قیمت نقدی، پیش‌پرداخت و تفاوت کل خرید اعتباری در یک نگاه</small>
            </div>
          </div>
          <div className="trust-pillar">
            <CreditCard size={20} aria-hidden="true" />
            <div>
              <strong>تفکیک روشن کالاهای اعتباری</strong>
              <small>کالاهای مشمول اقساط با برچسب مجزا از اقلام نقدی مشخص شده‌اند</small>
            </div>
          </div>
          <div className="trust-pillar">
            <PackageCheck size={20} aria-hidden="true" />
            <div>
              <strong>پیگیری سفارش و اقساط</strong>
              <small>مشاهده وضعیت سفارش، پیش‌فاکتور و جدول سررسید در حساب کاربری</small>
            </div>
          </div>
        </section>

        <section className="domain-section" aria-labelledby="domains-heading" data-reveal>
          <div className="section-head">
            <div>
              <h2 id="domains-heading">۵ حوزه کالا و خدمات عرش تک</h2>
              <p className="section-sub">دسته مورد نظر را انتخاب کنید یا مستقیم سراغ پیشنهادهای ویژه بروید.</p>
            </div>
            <div className="section-head-actions">
              <button
                type="button"
                className={`chip-filter ${offersOnly ? 'is-active' : ''}`.trim()}
                aria-pressed={offersOnly}
                onClick={() => {
                  onToggleOffersOnly(!offersOnly);
                  scrollToCatalog();
                }}
              >
                <Sparkles size={15} aria-hidden="true" />
                پیشنهادهای ویژه
              </button>
              <button
                type="button"
                className="text-link-btn"
                onClick={() => {
                  onSelectCategory('all');
                  scrollToCatalog();
                }}
              >
                نمایش همه ({formatNumber(products.length)})
                <ArrowLeft size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="domain-rail">
            {categories.map((cat) => {
              const Icon = categoryIcons[cat.id];
              const itemCount = products.filter((p) => p.category === cat.id).length;
              const isSelected = selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`domain-tab ${isSelected ? 'is-selected' : ''}`.trim()}
                  aria-pressed={isSelected}
                  onClick={() => {
                    onSelectCategory(isSelected ? 'all' : cat.id);
                    scrollToCatalog();
                  }}
                >
                  <span className="domain-tab-icon">
                    <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="domain-tab-text">
                    <strong>{cat.name}</strong>
                    <small>{cat.note}</small>
                  </span>
                  <span className="domain-tab-count tabular-nums">{formatNumber(itemCount)}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section id="products" className="catalog-section" aria-labelledby="catalog-heading">
          <div className="section-head" data-reveal>
            <div>
              <h2 id="catalog-heading">{activeHeading}</h2>
              <p className="section-sub">
                {selectedCategory !== 'all'
                  ? categories.find((c) => c.id === selectedCategory)?.sampleRange
                  : 'روی هر کالا بزنید تا مقایسه کامل قیمت نقدی و شرایط اعتباری را ببینید.'}
              </p>
            </div>

            {isFiltering && (
              <button type="button" className="btn btn-quiet" onClick={onResetFilters}>
                <X size={15} aria-hidden="true" />
                پاک کردن فیلترها
              </button>
            )}
          </div>

          <div className="catalog-toolbar" data-reveal>
            <div className="toolbar-meta" role="status" aria-live="polite">
              <LayoutGrid size={17} aria-hidden="true" />
              <span>
                <strong className="tabular-nums">{formatNumber(filteredProducts.length)}</strong> کالا
              </span>
            </div>

            <div className="toolbar-controls">
              <label className="switch-control">
                <input
                  id="filter-credit-only"
                  name="creditOnly"
                  type="checkbox"
                  checked={creditOnly}
                  onChange={(e) => onToggleCreditOnly(e.target.checked)}
                />
                <span className="switch-track" aria-hidden="true" />
                <span>فقط مشمول خرید اعتباری</span>
              </label>

              <label className="switch-control">
                <input
                  id="filter-offers-only"
                  name="offersOnly"
                  type="checkbox"
                  checked={offersOnly}
                  onChange={(e) => onToggleOffersOnly(e.target.checked)}
                />
                <span className="switch-track is-gold" aria-hidden="true" />
                <span>فقط پیشنهاد ویژه</span>
              </label>

              <label className="sort-control" htmlFor="catalog-sort-select">
                <span>ترتیب:</span>
                <select
                  id="catalog-sort-select"
                  name="sort"
                  value={sort}
                  onChange={(e) => onChangeSort(e.target.value as SortOrder)}
                >
                  <option value="featured">پیشنهادی عرش تک</option>
                  <option value="credit">اولویت امکان خرید اعتباری</option>
                  <option value="low">ارزان‌ترین</option>
                  <option value="high">گران‌ترین</option>
                </select>
              </label>
            </div>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="products-grid">
              {filteredProducts.map((product) => {
                const plan = calculateCreditPlan(product.price);
                const isCompared = comparison.some((item) => item.id === product.id);
                const inCartQty = cart[product.id] ?? 0;

                return (
                  <SpotlightCard
                    key={product.id}
                    className={`product-card ${!product.available ? 'is-unavailable' : ''} ${product.offer ? 'is-featured-offer' : ''}`.trim()}
                  >
                    <div data-reveal className="product-card-inner">
                      <button
                        type="button"
                        className="product-media-btn"
                        aria-label={`بررسی ${product.name}`}
                        onClick={() => onNavigate({ type: 'product', productId: product.id })}
                      >
                        <ProductMedia product={product} variant="card" />
                      </button>

                      <div className="product-body">
                        <StatusBadges product={product} compact />

                        <h3 className="product-title">
                          <button type="button" onClick={() => onNavigate({ type: 'product', productId: product.id })}>
                            {product.name}
                          </button>
                        </h3>
                        <p className="product-spec">{product.spec}</p>

                        <div className="product-pricing-clean">
                          <div className="cash-line">
                            <span>قیمت نقدی</span>
                            <strong className="tabular-nums">{formatMoney(product.price)}</strong>
                          </div>

                          {product.available && product.credit ? (
                            <p className="credit-preview tabular-nums">
                              یا پیش‌پرداخت {formatMoney(plan.deposit)} + {formatNumber(plan.months)} قسط{' '}
                              {formatMoney(plan.installment)}
                            </p>
                          ) : product.available ? (
                            <p className="credit-preview is-muted">عرضه صرفاً با تسویه نقدی</p>
                          ) : (
                            <p className="credit-preview is-muted">موجودی موقتاً به اتمام رسیده</p>
                          )}
                        </div>

                        <div className="product-card-actions">
                          <button
                            type="button"
                            className={`btn ${product.available ? 'btn-neutral' : 'btn-quiet'} detail-cta`}
                            onClick={() => onNavigate({ type: 'product', productId: product.id })}
                          >
                            {inCartQty > 0
                              ? `در سبد (${formatNumber(inCartQty)})`
                              : product.available
                                ? 'جزئیات و اقساط'
                                : 'مشاهده جزئیات'}
                            <ArrowLeft size={15} aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            className={`icon-btn compare-toggle ${isCompared ? 'is-selected' : ''}`.trim()}
                            aria-label={isCompared ? `حذف ${product.name} از مقایسه` : `افزودن ${product.name} به مقایسه`}
                            aria-pressed={isCompared}
                            title="افزودن به جدول مقایسه"
                            onClick={() => onToggleCompare(product)}
                          >
                            {isCompared ? <Check size={18} aria-hidden="true" /> : <ArrowLeftRight size={18} aria-hidden="true" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </SpotlightCard>
                );
              })}
            </div>
          ) : (
            <div className="empty-box" role="status">
              <Search size={34} aria-hidden="true" />
              <h3>کالایی با این فیلترها پیدا نشد</h3>
              <p>عبارت جست‌وجو را کوتاه‌تر کنید یا فیلتر خرید اعتباری و پیشنهاد ویژه را بردارید.</p>
              <button type="button" className="btn btn-primary" onClick={onResetFilters}>
                بازگردانی همه کالاها
              </button>
            </div>
          )}
        </section>

        <section className="editorial-closing-band" aria-label="راهنمای اعتبار و همکاری فروشندگان" data-reveal>
          <div className="closing-col">
            <span className="closing-icon is-indigo">
              <CreditCard size={22} aria-hidden="true" />
            </span>
            <div className="closing-copy">
              <h2>خرید اعتباری در عرش تک چطور محاسبه می‌شود؟</h2>
              <p>مراحل انتخاب کالای مشمول، مقایسه تفاوت نقدی و اقساطی و ماشین‌حساب نمونه را ببینید.</p>
            </div>
            <button type="button" className="btn btn-neutral" onClick={() => onNavigate({ type: 'guide' })}>
              راهنمای اعتبار
              <ArrowLeft size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="closing-col">
            <span className="closing-icon is-gold">
              <Store size={22} aria-hidden="true" />
            </span>
            <div className="closing-copy">
              <h2>فروشنده یا کلینیک همکار هستید؟</h2>
              <p>کالاها و خدمات خود را با زیرساخت فروش نقدی و اعتباردهی عرش تک عرضه کنید.</p>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => onNavigate({ type: 'seller' })}>
              فروشنده شوید
              <ArrowLeft size={16} aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
