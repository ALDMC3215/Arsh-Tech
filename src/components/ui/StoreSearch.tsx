import { useId, useRef, useState } from 'react';
import { Search, X, ArrowLeft } from 'lucide-react';
import { filterCatalogProducts } from '../../data/catalog';
import { normalizePersian } from '../../lib/pricing';
import { StoreLink } from './StoreLink';
import GlareHover from '../../vendor/react-bits/GlareHover';
import type { RouteView } from '../../types/store';

interface Props {
  query?: string;
  autoFocus?: boolean;
  hero?: boolean;
  onNavigate: (route: RouteView) => void;
  onSearch: (value: string) => void;
}

export function StoreSearch({query = '', autoFocus = false, hero = false, onSearch, onNavigate}: Props) {
  const [draft, setDraft] = useState(query);
  const [searchOpen, setSearchOpen] = useState(autoFocus);
  const input = useRef<HTMLInputElement>(null);
  const resultsId = useId();
  const term = normalizePersian(draft.trim());
  const showResults = Boolean(searchOpen && term);
  const matches = showResults ? filterCatalogProducts('all', term, false, false, 'featured').slice(0, 4) : [];
  return (
    <form className="market-search" role="search" onSubmit={event => {
        event.preventDefault();
        setSearchOpen(false);
        onSearch(draft.trim());
      }}
      onKeyDown={event => {
        if (!showResults) return;
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          input.current?.focus();
          setSearchOpen(false);
        }
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('.market-matches :is(a,button)'));
          const index = items.indexOf(event.target as HTMLElement);
          if (index < 0 && event.target !== input.current) return;
          event.preventDefault();
          const next = event.key === 'ArrowDown' ? index + 1 : index < 0 ? items.length - 1 : index - 1;
          (items[next] ?? input.current)?.focus();
        }
      }}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false); }}>
      {hero && <Search className="hero-lens" size={23} aria-hidden />}
      <input ref={input} autoFocus={autoFocus} aria-label="جست‌وجوی فروشگاه" type="search" autoComplete="off"
        placeholder={hero ? 'دنبال چه کالایی هستید؟' : 'جست‌وجوی کالا یا برند در عرش تک'}
        enterKeyHint="search" aria-controls={showResults ? resultsId : undefined}
        onFocus={() => setSearchOpen(true)} onClick={() => setSearchOpen(true)}
        value={draft} onChange={event => { setDraft(event.target.value); setSearchOpen(true); }} maxLength={120} />
      {draft && <button type="button" aria-label="پاک کردن جست‌وجو" title="پاک کردن جست‌وجو" onClick={() => { setDraft(''); input.current?.focus(); }}><X size={16} /></button>}
      {hero ? (
        <GlareHover className="hero-search-action" borderRadius="17px" glareOpacity={0.42} rimGlint={false}>
          <button type="submit" className="search-submit">جست‌وجو <ArrowLeft size={18} aria-hidden /></button>
        </GlareHover>
      ) : <button type="submit" aria-label="جست‌وجو"><Search size={20} aria-hidden /></button>}
      {showResults && <div id={resultsId} className="market-matches" role="group" aria-label="نتایج پیشنهادی">
        {!matches.length && <>
          <span role="status">کالایی پیدا نشد. نام یا مدل دیگه‌ای رو امتحان کنید.</span>
          <StoreLink to={{type:'catalog'}} navigate={onNavigate}>مشاهده همه کالاها <ArrowLeft size={16} aria-hidden /></StoreLink>
        </>}
        {matches.map(p => <StoreLink key={p.id} to={{type:'product', productId:p.id}} navigate={onNavigate}>
          <img width="42" height="42" src={p.image} alt="" />{p.name}<ArrowLeft size={16} aria-hidden />
        </StoreLink>)}
        {matches.length > 0 && <button type="submit">نمایش همه نتایج <ArrowLeft size={16} aria-hidden /></button>}
      </div>}
    </form>
  );
}
