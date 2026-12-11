import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpLeft, CreditCard, Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { categories } from '../../data/catalog';
import { formatNumber } from '../../lib/pricing';
import { StoreLink } from '../ui/StoreLink';
import type { RouteView, UserProfile } from '../../types/store';
import logo from '../../../arsh-logo.svg';

interface StoreHeaderProps {
  cartCount: number;
  query: string;
  currentView: RouteView;
  profile: UserProfile | null;
  onSearch: (value: string) => void;
  onNavigate: (view: RouteView) => void;
}

export function StoreHeader({ cartCount, query, currentView, profile, onSearch, onNavigate }: StoreHeaderProps) {
  const [draft, setDraft] = useState(query);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => setDraft(query), [query]);
  useEffect(() => setMenuOpen(false), [currentView]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(draft);
  }

  return (
    <header className="market-header" onKeyDown={event => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        event.currentTarget.querySelector<HTMLButtonElement>('.market-menu-button')?.focus();
      }
    }}>
      <div className="market-utility">
        <div className="container market-utility-inner">
          <span>فروشگاه عرش تک · نسخه آزمایشی</span>
          <StoreLink to={{ type: 'seller' }} navigate={onNavigate}>فروشنده شوید <ArrowUpLeft size={13} aria-hidden="true" /></StoreLink>
        </div>
      </div>
      <div className="container market-head">
        <StoreLink className="market-wordmark" to={{ type: 'home' }} navigate={onNavigate} aria-label="خانه عرش تک">
          <img src={logo} width={130} height={40} alt="عرش تک" />
        </StoreLink>
        <form className="market-search" role="search" onSubmit={search}>
          <button type="submit" aria-label="جست‌وجو"><Search size={20} /></button>
          <input aria-label="جست‌وجوی فروشگاه" type="search" placeholder="نام کالا، برند یا دسته‌بندی" value={draft} onChange={event => setDraft(event.target.value)} maxLength={120} />
          {draft && <button type="button" aria-label="پاک کردن جست‌وجو" onClick={() => setDraft('')}><X size={16} /></button>}
        </form>
        <div className="market-account">
          <StoreLink to={profile ? { type: 'account', tab: 'orders' } : { type: 'login', destination: 'account' }} navigate={onNavigate} aria-label={profile ? 'حساب کاربری' : 'ورود به حساب'}>
            <UserRound size={19} aria-hidden="true" /><span>{profile ? 'حساب من' : 'ورود / ثبت‌نام'}</span>
          </StoreLink>
          <StoreLink to={{ type: 'cart' }} navigate={onNavigate} aria-label={`سبد خرید، ${formatNumber(cartCount)} کالا`}>
            <ShoppingBag size={19} aria-hidden="true" /><span>سبد خرید</span>{cartCount > 0 && <b key={cartCount}>{formatNumber(cartCount)}</b>}
          </StoreLink>
        </div>
      </div>
      <div className="market-nav">
        <nav className="container market-nav-inner" aria-label="صفحه‌های فروشگاه">
          <button type="button" className="market-menu-button" aria-expanded={menuOpen} aria-controls="market-links" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={19} /> : <Menu size={19} />} دسته‌بندی‌ها
          </button>
          <div id="market-links" className={menuOpen ? 'market-links is-open' : 'market-links'}>
            <StoreLink to={{ type: 'home' }} navigate={onNavigate} aria-current={currentView.type === 'home' ? 'page' : undefined}>خانه</StoreLink>
            <StoreLink to={{ type: 'catalog' }} navigate={onNavigate} aria-current={currentView.type === 'catalog' && !currentView.category && !currentView.query && !currentView.offersOnly && !currentView.creditOnly ? 'page' : undefined}>همه کالاها</StoreLink>
            {categories.map(category => <StoreLink key={category.id} to={{ type: 'catalog', category: category.id }} navigate={onNavigate}
              aria-current={currentView.type === 'catalog' && currentView.category === category.id ? 'page' : undefined}>{category.name}</StoreLink>)}
          </div>
          <StoreLink className="market-credit" to={{ type: 'guide' }} navigate={onNavigate} aria-current={currentView.type === 'guide' ? 'page' : undefined}>
            <CreditCard size={18} aria-hidden="true" /> راهنمای خرید اعتباری
          </StoreLink>
        </nav>
      </div>
    </header>
  );
}
