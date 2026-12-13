import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CreditCard, Menu, Search, ShoppingBag, UserRound, X, Package, Headset, Store } from 'lucide-react';
import { categories } from '../../data/catalog';
import { formatNumber } from '../../lib/pricing';
import { StoreSearch } from '../ui/StoreSearch';
import { StoreLink } from '../ui/StoreLink';
import type { RouteView, UserProfile } from '../../types/store';


interface StoreHeaderProps {
  cartCount: number;
  query: string;
  currentView: RouteView;
  profile: UserProfile | null;
  onSearch: (value: string) => void;
  onNavigate: (view: RouteView) => void;
}

export function StoreHeader({ cartCount, query, currentView, profile, onSearch, onNavigate }: StoreHeaderProps) {
  const searchButton = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const userButton = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const element = header.current;
    const shell = element?.parentElement;
    if (!element || !shell) return;
    const measure = () => {
      if (!element.hasAttribute('data-compact')) shell.style.setProperty('--header-height', element.offsetHeight + 'px');
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element, { box: 'border-box' });
    return () => {
      observer.disconnect();
      shell.style.removeProperty('--header-height');
    };
  }, []);
  useEffect(() => {
    const element = header.current;
    if (!element) return;
    let anchor = window.scrollY;
    function reveal() {
      anchor = window.scrollY;
      element?.removeAttribute('data-hidden');
    }
    function scroll() {
      if (!element) return;
      const y = Math.max(0, window.scrollY);
      if (y <= 4) element.removeAttribute('data-compact');
      if (y <= 4 || userOpen || menuOpen || searchOpen || element.matches(':has(:focus-visible)')) {
        reveal();
      } else if (element.hasAttribute('data-hidden')) {
        anchor = Math.max(anchor, y);
        if (anchor - y >= 6) reveal();
      } else {
        anchor = Math.min(anchor, y);
        if (y - anchor >= 28 && (element.hasAttribute('data-compact') || y > element.offsetHeight)) {
          element.setAttribute('data-hidden', '');
          anchor = y;
        }
      }
      if (y > 4 && element.hasAttribute('data-hidden')) element.setAttribute('data-compact', '');
    }
    if (window.scrollY <= 4) element.removeAttribute('data-compact');
    else if (window.scrollY > element.offsetHeight) element.setAttribute('data-compact', '');
    if (userOpen || menuOpen || searchOpen || window.scrollY <= 4) reveal();
    element.addEventListener('focusin', reveal);
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      element.removeEventListener('focusin', reveal);
      window.removeEventListener('scroll', scroll);
    };
  }, [menuOpen, searchOpen, userOpen]);
  function closePanels() {
    setUserOpen(false);
    setMenuOpen(false);
    setSearchOpen(false);
  }
  useEffect(closePanels, [currentView]);
  useEffect(() => {
    function outside(event: Event) {
      const target = event.target as Element;
      if (!header.current?.contains(target)) closePanels();
      else {
        if (!target.closest('.header-search, .search-toggle')) setSearchOpen(false);
        if (!target.closest('.market-user')) setUserOpen(false);
        if (!target.closest('.market-nav')) setMenuOpen(false);
      }
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, []);


  return (
    <header ref={header} className="market-header container" onKeyDown={event => {
      if (event.key === 'Escape' && userOpen) {
        setUserOpen(false);
        userButton.current?.focus();
      }
      if (event.key === 'Escape' && searchOpen) {
        searchButton.current?.focus();
        setSearchOpen(false);
      }
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        event.currentTarget.querySelector<HTMLButtonElement>('.market-menu-button')?.focus();
      }
    }}>
      <div className="market-head">
        <StoreLink className="market-wordmark" to={{ type: 'home' }} navigate={onNavigate} aria-label="خانه عرش تک">
          <img src="/arsh-logo.png" width={715} height={182} alt="عرش تک" />
        </StoreLink>
        <div className="market-account">
          {currentView.type !== 'home' && <button ref={searchButton} className="search-toggle" type="button"
            data-hint="جست‌وجو" aria-label="جست‌وجو" aria-expanded={searchOpen}
            onClick={() => setSearchOpen(!searchOpen)}><Search size={20} aria-hidden /></button>}
          <StoreLink className="market-seller" to={{type:'seller'}} navigate={onNavigate} aria-label="فروشنده شوید" data-hint="فروشنده شوید"><Store size={20} aria-hidden /></StoreLink>
          <StoreLink to={{type:'guide'}} navigate={onNavigate} aria-current={currentView.type === 'guide' ? 'page' : undefined}
            aria-label="راهنمای خرید اعتباری" data-hint="راهنمای خرید اعتباری"><CreditCard size={21} aria-hidden /></StoreLink>
          <StoreLink to={{type:'cart'}} navigate={onNavigate} aria-label={'سبد خرید، ' + formatNumber(cartCount) + ' کالا'} data-hint="سبد خرید">
            <ShoppingBag size={20} aria-hidden />{cartCount > 0 && <b key={cartCount}>{formatNumber(cartCount)}</b>}
          </StoreLink>
          <div className="market-user">
            <button ref={userButton} type="button" aria-expanded={userOpen} aria-controls="user-actions"
              aria-label="منوی کاربری" data-hint="منوی کاربری" onClick={() => setUserOpen(!userOpen)}>
              <UserRound size={21} aria-hidden />
            </button>
            <div id="user-actions" hidden={!userOpen}>
              {profile ? <>
                <StoreLink to={{type:'account',tab:'profile'}} navigate={onNavigate}><UserRound size={18} />پروفایل من</StoreLink>
                <StoreLink to={{type:'account',tab:'orders'}} navigate={onNavigate}><Package size={18} />سفارش‌های من</StoreLink>
                <StoreLink to={{type:'account',tab:'credit'}} navigate={onNavigate}><CreditCard size={18} />اعتبار و اقساط</StoreLink>
              </> : <StoreLink to={{type:'login',destination:'account'}} navigate={onNavigate}><UserRound size={18} />ورود یا ثبت‌نام</StoreLink>}
              <StoreLink to={{type:'seller'}} navigate={onNavigate}><Store size={18} />فروشنده شوید</StoreLink>
              <StoreLink to={{type:'info',topic:'support'}} navigate={onNavigate}><Headset size={18} />پشتیبانی</StoreLink>
            </div>
          </div>
        </div>
      </div>
      <div className="market-nav">
        <nav className="market-nav-inner" aria-label="صفحه‌های فروشگاه">
          <button type="button" className="market-menu-button" aria-label="دسته‌بندی‌ها" data-hint="دسته‌بندی‌ها" aria-expanded={menuOpen} aria-controls="market-links" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
          <div id="market-links" className={menuOpen ? 'market-links is-open' : 'market-links'}>
            <StoreLink to={{ type: 'home' }} navigate={onNavigate} aria-current={currentView.type === 'home' ? 'page' : undefined}>خانه</StoreLink>
            <StoreLink to={{ type: 'catalog' }} navigate={onNavigate} aria-current={currentView.type === 'catalog' && !currentView.category ? 'page' : undefined}>همه کالاها</StoreLink>
            {categories.map(category => {
              return <StoreLink key={category.id} to={{ type: 'catalog', category: category.id }} navigate={onNavigate}
                aria-current={currentView.type === 'catalog' && currentView.category === category.id ? 'page' : undefined}>{category.name}</StoreLink>;
            })}
          </div>
        </nav>
      </div>
      {searchOpen && currentView.type !== 'home' && (
        <div className="header-search">
          <StoreSearch autoFocus query={query} onNavigate={onNavigate} onSearch={onSearch} />
        </div>
      )}
    </header>
  );
}
