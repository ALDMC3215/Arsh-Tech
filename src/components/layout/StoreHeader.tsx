import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ChevronDown,
  CircleHelp,
  Menu,
  Search,
  ShoppingBag,
  Store,
  UserRound,
  X,
} from 'lucide-react';
import { categories } from '../../data/catalog';
import { pulseElement } from '../../lib/motion';
import { formatNumber } from '../../lib/pricing';
import type { CategoryId, RouteView, UserProfile } from '../../types/store';
import logo from '../../../arsh-logo.svg';

interface StoreHeaderProps {
  cartCount: number;
  query: string;
  activeCategory: CategoryId | 'all';
  profile: UserProfile | null;
  onSearch: (value: string) => void;
  onSelectCategory: (category: CategoryId | 'all') => void;
  onNavigate: (view: RouteView) => void;
}

export function StoreHeader({
  cartCount,
  query,
  activeCategory,
  profile,
  onSearch,
  onSelectCategory,
  onNavigate,
}: StoreHeaderProps) {
  const [draft, setDraft] = useState(query);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const cartBadgeRef = useRef<HTMLSpanElement>(null);
  const prevCountRef = useRef(cartCount);

  useEffect(() => {
    setDraft(query);
  }, [query]);

  useEffect(() => {
    if (cartCount !== prevCountRef.current) {
      pulseElement(cartBadgeRef.current);
      prevCountRef.current = cartCount;
    }
  }, [cartCount]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(draft);
    setMobileMenuOpen(false);
  }

  return (
    <header className="site-header">
      <div className="demo-strip">
        <div className="container demo-strip-row">
          <span>نسخه آزمایشی UI/UX عرش تک · داده‌ها، قیمت‌ها و پرداخت به‌صورت نمونه شبیه‌سازی شده‌اند</span>
          <button type="button" className="demo-strip-link" onClick={() => onNavigate({ type: 'seller' })}>
            <Store size={14} aria-hidden="true" />
            فروشنده شوید
          </button>
        </div>
      </div>

      <div className="container header-main">
        <a
          className="brand-wordmark"
          href="#top"
          aria-label="عرش تک، بازگشت به صفحه اصلی فروشگاه"
          onClick={(e) => {
            e.preventDefault();
            onNavigate({ type: 'home' });
          }}
        >
          <img src={logo} alt="عرش تک" width={132} height={44} />
        </a>

        <form className="header-search" role="search" onSubmit={handleSubmit}>
          <button type="submit" className="search-btn" aria-label="اجرای جست‌وجو">
            <Search size={19} aria-hidden="true" />
          </button>
          <input
            id="header-search-input"
            name="search"
            type="search"
            autoComplete="off"
            aria-label="جست‌وجوی کالا، برند یا دسته‌بندی"
            placeholder="جست‌وجوی گوشی، لپ‌تاپ، طلا، ابزار یا خدمات..."
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              if (e.target.value === '' && query !== '') {
                onSearch('');
              }
            }}
          />
          {draft && (
            <button
              type="button"
              className="search-clear"
              aria-label="پاک کردن متن جست‌وجو"
              onClick={() => {
                setDraft('');
                onSearch('');
              }}
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </form>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-neutral header-account-btn"
            aria-label={profile ? `${profile.name || 'حساب کاربری'}` : 'ورود و حساب کاربری'}
            onClick={() => onNavigate(profile ? { type: 'account', tab: 'orders' } : { type: 'login', destination: 'account' })}
          >
            <UserRound size={18} aria-hidden="true" />
            <span>{profile ? profile.name || 'حساب کاربری' : 'ورود / حساب من'}</span>
          </button>

          <button
            type="button"
            className="btn btn-primary header-cart-btn"
            aria-label={`سبد خرید، ${formatNumber(cartCount)} کالا`}
            onClick={() => onNavigate({ type: 'cart' })}
          >
            <ShoppingBag size={18} aria-hidden="true" />
            <span className="cart-label">سبد خرید</span>
            <span ref={cartBadgeRef} className="cart-badge tabular-nums">{formatNumber(cartCount)}</span>
          </button>
        </div>
      </div>

      <div className="header-nav-bar">
        <nav className="container header-nav-row" aria-label="منوی دسته‌بندی‌های فروشگاه">
          <button
            type="button"
            className="mobile-cat-toggle"
            aria-expanded={mobileMenuOpen}
            aria-controls="header-category-list"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            <Menu size={18} aria-hidden="true" />
            <span>دسته‌بندی محصولات</span>
            <ChevronDown size={16} aria-hidden="true" />
          </button>

          <div id="header-category-list" className={`nav-category-links ${mobileMenuOpen ? 'is-open' : ''}`.trim()}>
            <button
              type="button"
              className={activeCategory === 'all' ? 'is-active' : ''}
              onClick={() => {
                onSelectCategory('all');
                setMobileMenuOpen(false);
              }}
            >
              همه کالاها
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={activeCategory === cat.id ? 'is-active' : ''}
                onClick={() => {
                  onSelectCategory(cat.id);
                  setMobileMenuOpen(false);
                }}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="nav-guide-btn"
            onClick={() => {
              onNavigate({ type: 'guide' });
              setMobileMenuOpen(false);
            }}
          >
            <CircleHelp size={16} aria-hidden="true" />
            <span>راهنمای خرید اعتباری</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
