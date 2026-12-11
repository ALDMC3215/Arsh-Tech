import { useState } from 'react';
import { ChevronLeft, SearchX, SlidersHorizontal } from 'lucide-react';
import { categories, filterCatalogProducts } from '../data/catalog';
import { formatNumber } from '../lib/pricing';
import type { CatalogRoute } from '../lib/routes';
import type { Product, RouteView, SortOrder } from '../types/store';
import { MerchandiseGrid } from '../components/ui/MerchandiseGrid';
import { StoreLink } from '../components/ui/StoreLink';

const departmentArt = {
  digital: 'ideapad', gold: 'coin', building: 'drill', home: 'ava', care: 'laser-care',
} as const;

interface Props {
  route: CatalogRoute;
  comparison: Product[];
  onToggleCompare: (product: Product) => void;
  onUpdateFilters: (route: CatalogRoute) => void;
  onNavigate: (route: RouteView) => void;
}

export function CatalogView({ route, comparison, onToggleCompare, onUpdateFilters, onNavigate }: Props) {
  const { category, query = '', sort = 'featured', creditOnly = false, offersOnly = false, availableOnly = false } = route;
  const [filtersOpen, setFiltersOpen] = useState(false);
  const department = categories.find(item => item.id === category);
  const results = filterCatalogProducts(category ?? 'all', query, creditOnly, offersOnly, sort)
    .filter(product => !availableOnly || product.available);
  const title = query ? `نتایج جست‌وجو برای «${query}»`
    : department?.name ?? (offersOnly ? 'پیشنهادهای ویژه' : creditOnly ? 'کالاهای اعتباری' : 'همه کالاها');
  const filterCount = Number(creditOnly) + Number(offersOnly) + Number(availableOnly);
  const update = (change: Partial<CatalogRoute>) => onUpdateFilters({ ...route, ...change });
  const clear = () => onUpdateFilters({ type: 'catalog', category, query });
  const filters = [
    { key: 'availableOnly', checked: availableOnly, label: 'فقط کالاهای موجود' },
    { key: 'creditOnly', checked: creditOnly, label: 'خرید اعتباری' },
    { key: 'offersOnly', checked: offersOnly, label: 'پیشنهاد ویژه' },
  ] as const;

  return (
    <div className="market-catalog">
      <nav className="market-breadcrumb" aria-label="مسیر صفحه">
        <StoreLink to={{ type: 'home' }} navigate={onNavigate}>خانه</StoreLink><ChevronLeft size={15} aria-hidden="true" />
        {department && <><StoreLink to={{ type: 'catalog' }} navigate={onNavigate}>فروشگاه</StoreLink><ChevronLeft size={15} aria-hidden="true" /></>}
        <span aria-current="page">{department?.name ?? (query ? 'جست‌وجو' : 'فروشگاه')}</span>
      </nav>
      <section className={`market-catalog-intro ${category ? 'tone-' + category : ''}`} aria-labelledby="market-catalog-title">
        <div>
          <h1 id="market-catalog-title">{title}</h1>
          {department && <p>{department.note} · {department.sampleRange}</p>}
          <p className="market-result-count" role="status">{formatNumber(results.length)} کالا و خدمت</p>
        </div>
        {category && <img width={240} height={152} src={`/images/products/${departmentArt[category]}.jpg`} alt="" />}
      </section>

      <div className="market-catalog-layout">
        <aside className="market-filter-panel" aria-label="فیلترها و دسته‌بندی">
          <button className="market-filter-toggle" type="button" aria-expanded={filtersOpen} aria-controls="catalog-filter-content" onClick={() => setFiltersOpen(!filtersOpen)}>
            <SlidersHorizontal size={18} aria-hidden="true" /> فیلترها{filterCount > 0 ? ` (${formatNumber(filterCount)})` : ''}
          </button>
          <div id="catalog-filter-content" className={filtersOpen ? 'market-filter-content is-open' : 'market-filter-content'}>
            <div className="market-filter-heading">
              <h2>فیلترها</h2>
              {(filterCount > 0 || sort !== 'featured') && <button type="button" onClick={clear}>پاک کردن</button>}
            </div>
            <fieldset>
              <legend>وضعیت و نوع خرید</legend>
              {filters.map(filter => <label key={filter.key}>
                <input type="checkbox" checked={filter.checked} onChange={event => update({ [filter.key]: event.target.checked })} />
                {filter.label}
              </label>)}
            </fieldset>
            <nav className="market-filter-categories" aria-label="فهرست دسته‌ها">
              <h3>دسته‌بندی</h3>
              <StoreLink to={{ type: 'catalog' }} navigate={onNavigate} aria-current={!category && !query ? 'page' : undefined}>همه کالاها</StoreLink>
              {categories.map(item => <StoreLink key={item.id} to={{ type: 'catalog', category: item.id }} navigate={onNavigate} aria-current={category === item.id ? 'page' : undefined}>{item.name}<ChevronLeft size={14} aria-hidden="true" /></StoreLink>)}
            </nav>
          </div>
        </aside>

        <section className="market-results" aria-label="فهرست محصولات">
          <div className="market-sortbar">
            <label><span>مرتب‌سازی</span><select value={sort} onChange={event => update({ sort: event.target.value as SortOrder })}>
              <option value="featured">پیشنهادی</option><option value="low">ارزان‌ترین</option><option value="high">گران‌ترین</option><option value="credit">اولویت خرید اعتباری</option>
            </select></label>
            {filters.filter(filter=>filter.checked).map(filter => <button key={filter.key} type="button" onClick={() => update({ [filter.key]: false })} aria-label={`حذف فیلتر ${filter.label}`}>{filter.label} <span aria-hidden="true">×</span></button>)}
          </div>
          <MerchandiseGrid key={query} className="market-result-grid" products={results} comparison={comparison} onCompare={onToggleCompare} navigate={onNavigate} />
          {!results.length && <div className="market-empty">
            <SearchX size={31} aria-hidden="true" />
            <h2>کالایی پیدا نشد</h2>
            <p>فیلترها را بردارید یا جست‌وجوی دیگری امتحان کنید.</p>
            {filterCount > 0 && <button type="button" className="btn btn-neutral" onClick={clear}>پاک کردن فیلترها</button>}
            <StoreLink to={{ type: 'catalog' }} navigate={onNavigate}>دیدن همه کالاها</StoreLink>
          </div>}
        </section>
      </div>
    </div>
  );
}
