import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { prefersReducedMotion } from './lib/motion';
import { ArrowLeft, ArrowLeftRight, Headset, X } from 'lucide-react';
import {
  defaultDemoAddresses,
  getCartLines,
  products,
  readStoredCart,
  writeStoredCart,
} from './data/catalog';
import {
  buildDemoInstallmentSchedule,
  calculateCreditPlan,
  formatNumber,
} from './lib/pricing';
import { StoreFooter } from './components/layout/StoreFooter';
import { StoreHeader } from './components/layout/StoreHeader';
import { CatalogView } from './pages/CatalogView';
import { StorefrontHome } from './pages/StorefrontHome';
import { StoreLink } from './components/ui/StoreLink';
import { readRoute, routeHref } from './lib/routes';
import { CreditGuideView, InfoTopicView } from './pages/GuideAndInfoView';
import { ProductDetailView } from './pages/ProductDetailView';
import type {
  AccountTab,
  AddressItem,
  CartMap,
  Order,
  PaymentMethod,
  Product,
  RouteView,
  SellerApplication,
  UserProfile,
} from './types/store';

const AccountView = lazy(() => import('./pages/AccountView').then(m => ({default:m.AccountView})));
const CompareView = lazy(() => import('./pages/CompareView').then(m => ({default:m.CompareView})));
const SellerView = lazy(() => import('./pages/SellerView').then(m => ({default:m.SellerView})));
const checkout = () => import('./pages/CheckoutFlowViews');
const CartView = lazy(() => checkout().then(m => ({default:m.CartView})));
const AuthView = lazy(() => checkout().then(m => ({default:m.AuthView})));
const CheckoutView = lazy(() => checkout().then(m => ({default:m.CheckoutView})));
const OrderSuccessView = lazy(() => checkout().then(m => ({default:m.OrderSuccessView})));

function PageTitle({view}: {view: RouteView}) {
  useEffect(() => {
    const title = document.querySelector<HTMLHeadingElement>('main h1')?.textContent?.trim();
    document.title = view.type === 'home' || !title ? 'عرش تک | فروشگاه و خرید اعتباری' : title + ' | عرش تک';
  }, [view]);
  return null;
}

export function App() {
  const [view, setView] = useState<RouteView>(() => readRoute(window.location));

  const [cart, setCart] = useState<CartMap>(readStoredCart);
  const [comparison, setComparison] = useState<Product[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [lastSellerApp, setLastSellerApp] = useState<SellerApplication | null>(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    writeStoredCart(cart);
  }, [cart]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(''), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const cartLines = useMemo(() => getCartLines(cart), [cart]);
  const cartCount = useMemo(
    () => Object.values(cart).reduce((sum, qty) => sum + qty, 0),
    [cart]
  );

  useEffect(() => {
    function onBackOrForward() { setView(readRoute(window.location)); }
    window.addEventListener('popstate', onBackOrForward);
    return () => window.removeEventListener('popstate', onBackOrForward);
  }, []);

  function navigate(nextView: RouteView, resetScroll = true) {
    const target = routeHref(nextView);
    if (target !== window.location.pathname + window.location.search) {
      window.history.pushState(null, '', target);
    }
    if (resetScroll && document.startViewTransition && !prefersReducedMotion() &&
        ['home','catalog','product','guide','info','compare','cart'].includes(nextView.type)) {
      document.startViewTransition(() => {
        flushSync(() => setView(nextView));
        window.scrollTo({ top: 0, behavior: 'instant' });
        focusPageTitle();
      });
      return;
    }
    setView(nextView);
    if (resetScroll) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      window.requestAnimationFrame(focusPageTitle);
    }
  }

  function focusPageTitle() {
    const heading = document.querySelector<HTMLHeadingElement>('main h1');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }

  function handleSearch(value: string) {
    navigate({ type: 'catalog', query: value.trim().slice(0, 120) });
  }

  function changeCartQuantity(productId: string, delta: number) {
    setCart((current) => {
      const nextQty = Math.min(99, (current[productId] ?? 0) + delta);
      if (nextQty > 0) {
        return { ...current, [productId]: nextQty };
      }
      const next = { ...current };
      delete next[productId];
      return next;
    });
  }

  function handleAddToCart(productId: string, goToCart: boolean) {
    const product = products.find((p) => p.id === productId);
    if (!product || !product.available) return;
    changeCartQuantity(productId, 1);
    if (goToCart) {
      navigate({ type: 'cart' });
    } else {
      setToast(`«${product.name}» به سبد خرید اضافه شد.`);
    }
  }

  function handleRemoveProducts(productIds: string[]) {
    setCart((current) => {
      const next = { ...current };
      productIds.forEach((id) => {
        delete next[id];
      });
      return next;
    });
    setToast('اقلام غیرمشمول از سبد حذف شدند و پرداخت اعتباری فعال شد.');
  }

  function handleToggleCompare(product: Product) {
    const exists = comparison.some((item) => item.id === product.id);
    if (exists) {
      setComparison(comparison.filter((item) => item.id !== product.id));
      return;
    }
    if (comparison.length >= 3) {
      setToast('حداکثر ۳ کالا را می‌توانید هم‌زمان مقایسه کنید.');
      return;
    }
    setComparison([...comparison, product]);
    setToast(`«${product.name}» به لیست مقایسه اضافه شد.`);
  }

  function handleOtpVerified(phone: string, destination: 'account' | 'checkout') {
    const existing = profile;
    const ensuredProfile: UserProfile = existing
      ? { ...existing, phone }
      : {
          phone,
          name: 'کاربر آزمایشی عرش تک',
          email: '',
          addresses: defaultDemoAddresses,
          selectedAddressId: defaultDemoAddresses[0].id,
        };
    setProfile(ensuredProfile);

    if (destination === 'checkout' && cartLines.length > 0) {
      navigate({ type: 'checkout' });
    } else {
      navigate({ type: 'account', tab: 'orders' });
    }
  }

  function handlePlaceOrder(method: PaymentMethod, address: AddressItem) {
    if (!profile || cartLines.length === 0) return;

    const cashTotal = cartLines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
    const plan = calculateCreditPlan(cashTotal);
    const orderId = 1024 + orders.length;
    const newOrder: Order = {
      id: orderId,
      createdAtLabel: 'هم‌اکنون (نسخه دمو)',
      method,
      products: cartLines.map(({ product, quantity }) => ({
        id: product.id,
        name: product.name,
        quantity,
        unitPrice: product.price,
        creditEligible: product.credit,
      })),
      cashTotal,
      total: method === 'credit' ? plan.total : cashTotal,
      plan,
      address,
      statusLabel: 'ثبت آزمایشی · در حال آماده‌سازی',
      trackingCode: `ARS-${orderId}92`,
      invoiceNumber: `INV-DEMO-${orderId}`,
      schedule: method === 'credit' ? buildDemoInstallmentSchedule(plan) : [],
    };

    const hasAddress = profile.addresses.some((a) => a.id === address.id);
    setProfile({
      ...profile,
      addresses: hasAddress ? profile.addresses : [...profile.addresses, address],
      selectedAddressId: address.id,
    });

    setOrders([newOrder, ...orders]);
    setCart({});
    navigate({ type: 'success', orderId });
  }

  function renderMainContent() {
    if (view.type === 'product') {
      const product = products.find((p) => p.id === view.productId);
      if (!product) return <MissingPage navigate={navigate} />;
      return (
        <ProductDetailView
          product={product}
          cart={cart}
          comparison={comparison}
          onAddToCart={handleAddToCart}
          onToggleCompare={handleToggleCompare}
          onNavigate={navigate}
        />
      );
    }

    if (view.type === 'compare') {
      return (
        <CompareView
          comparison={comparison}
          onRemoveCompare={(id) => setComparison((prev) => prev.filter((p) => p.id !== id))}
          onClearCompare={() => setComparison([])}
          onAddToCart={handleAddToCart}
          onNavigate={navigate}
        />
      );
    }

    if (view.type === 'cart') {
      return (
        <CartView
          lines={cartLines}
          profile={profile}
          onChangeQuantity={changeCartQuantity}
          onRemoveProducts={handleRemoveProducts}
          onNavigate={navigate}
        />
      );
    }

    if (view.type === 'login') {
      return (
        <AuthView
          mode="login"
          destination={view.destination}
          initialPhone={view.phone}
          onPhoneSubmitted={(phone) => navigate({ type: 'otp', destination: view.destination, phone })}
          onOtpVerified={(phone) => handleOtpVerified(phone, view.destination)}
          onBackToPhone={(phone) => navigate({ type: 'login', destination: view.destination, phone })}
          onNavigate={navigate}
        />
      );
    }

    if (view.type === 'otp') {
      return (
        <AuthView
          mode="otp"
          destination={view.destination}
          initialPhone={view.phone}
          onPhoneSubmitted={(phone) => navigate({ type: 'otp', destination: view.destination, phone })}
          onOtpVerified={(phone) => handleOtpVerified(phone, view.destination)}
          onBackToPhone={(phone) => navigate({ type: 'login', destination: view.destination, phone })}
          onNavigate={navigate}
        />
      );
    }

    if (view.type === 'checkout') {
      if (cartLines.length === 0) {
        return (
          <CartView
            lines={cartLines}
            profile={profile}
            onChangeQuantity={changeCartQuantity}
            onRemoveProducts={handleRemoveProducts}
            onNavigate={navigate}
          />
        );
      }
      if (!profile) {
        return (
          <AuthView
            mode="login"
            destination="checkout"
            onPhoneSubmitted={(phone) => navigate({ type: 'otp', destination: 'checkout', phone })}
            onOtpVerified={(phone) => handleOtpVerified(phone, 'checkout')}
            onBackToPhone={(phone) => navigate({ type: 'login', destination: 'checkout', phone })}
            onNavigate={navigate}
          />
        );
      }
      return (
        <CheckoutView
          lines={cartLines}
          profile={profile}
          onRemoveProducts={handleRemoveProducts}
          onPlaceOrder={handlePlaceOrder}
          onNavigate={navigate}
        />
      );
    }

    if (view.type === 'success') {
      const order = orders.find((o) => o.id === view.orderId);
      if (order) {
        return (
          <OrderSuccessView
            order={order}
            onGoToAccountOrder={(orderId) =>
              navigate({ type: 'account', tab: 'orders', orderId })
            }
            onNavigate={navigate}
          />
        );
      }
    }

    if (view.type === 'account') {
      if (!profile) {
        return (
          <AuthView
            mode="login"
            destination="account"
            onPhoneSubmitted={(phone) => navigate({ type: 'otp', destination: 'account', phone })}
            onOtpVerified={(phone) => handleOtpVerified(phone, 'account')}
            onBackToPhone={(phone) => navigate({ type: 'login', destination: 'account', phone })}
            onNavigate={navigate}
          />
        );
      }
      return (
        <AccountView
          profile={profile}
          orders={orders}
          activeTab={view.tab ?? 'orders'}
          selectedOrderId={view.orderId}
          onChangeTab={(tab: AccountTab) => navigate({ type: 'account', tab }, false)}
          onSelectOrder={(orderId?: number) =>
            navigate({ type: 'account', tab: 'orders', orderId }, false)
          }
          onUpdateProfile={setProfile}
          onSignOut={() => {
            setProfile(null);
            setToast('از حساب آزمایشی خارج شدید.');
            navigate({ type: 'home' });
          }}
          onNavigate={navigate}
        />
      );
    }

    if (view.type === 'seller' || view.type === 'seller-success') {
      return (
        <SellerView
          submittedApplication={lastSellerApp}
          onSubmitApplication={(app) => {
            setLastSellerApp(app);
            navigate({ type: 'seller-success', applicationId: app.id });
          }}
          onNavigate={navigate}
        />
      );
    }

    if (view.type === 'guide') {
      return (
        <CreditGuideView
          onNavigate={navigate}
          onExploreCreditProducts={() => navigate({ type: 'catalog', creditOnly: true })}
        />
      );
    }

    if (view.type === 'info') {
      return <InfoTopicView topic={view.topic} onNavigate={navigate} />;
    }

    if (view.type === 'catalog') {
      return (
        <CatalogView key={view.category ?? (view.query ? 'search' : 'shop')} route={view} comparison={comparison}
          onToggleCompare={handleToggleCompare} onUpdateFilters={next => navigate(next, false)} onNavigate={navigate} />
      );
    }
    if (view.type === 'home') {
      return <StorefrontHome onSearch={handleSearch} comparison={comparison} onToggleCompare={handleToggleCompare} onNavigate={navigate} />;
    }
    return <MissingPage navigate={navigate} />;
  }

  const showCompareBar =
    comparison.length > 0 && (view.type === 'home' || view.type === 'product' || view.type === 'catalog');

  return (
    <div id="top" className="app-shell">
      <a className="skip-link" href="#main-content">
        رفتن به محتوای اصلی
      </a>

      <StoreHeader
        cartCount={cartCount}
        query={view.type === 'catalog' ? view.query ?? '' : ''}
        currentView={view}
        profile={profile}
        onSearch={handleSearch}
        onNavigate={navigate}
      />

      <main id="main-content" className={view.type === 'home' ? 'main-content' : 'container main-content'}>
        <Suspense fallback={<div className="market-empty" role="status">در حال بارگذاری…</div>}>
          {renderMainContent()}
          <PageTitle view={view} />
        </Suspense>
      </main>

      <StoreFooter onNavigate={navigate} />
      <button className="support-fab" type="button" aria-label="پشتیبانی و راهنمای خرید" popoverTarget="support-options">
        <Headset size={25} aria-hidden />
      </button>
      <aside id="support-options" popover="auto" aria-label="پشتیبانی عرش تک">
        <div>
          <strong>چطور می‌تونیم کمکت کنیم؟</strong>
          <button type="button" aria-label="بستن پشتیبانی" popoverTarget="support-options" popoverTargetAction="hide">
            <X size={18} aria-hidden />
          </button>
        </div>
        {([
          ['راهنمای خرید اعتباری', { type: 'guide' }],
          ['ارسال و تحویل سفارش', { type: 'info', topic: 'shipping' }],
          ['راه‌های ارتباط با پشتیبانی', { type: 'info', topic: 'support' }],
        ] as const).map(([label, destination]) => (
          <button key={label} type="button" onClick={event => {
            event.currentTarget.closest('aside')?.hidePopover();
            navigate(destination);
          }}>{label}<ArrowLeft size={16} aria-hidden /></button>
        ))}
      </aside>

      {showCompareBar && (
        <aside className="compare-dock" aria-label="نوار مقایسه کالاهای منتخب">
          <div className="compare-dock-info">
            <strong className="tabular-nums">{formatNumber(comparison.length)} کالا برای مقایسه</strong>
            <small>
              {comparison.length < 2
                ? 'حداقل یک کالای دیگر اضافه کنید'
                : comparison.map((p) => p.name).join(' · ')}
            </small>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={comparison.length < 2}
            onClick={() => navigate({ type: 'compare' })}
          >
            مقایسه شرایط
            <ArrowLeftRight size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="پاک کردن فهرست مقایسه"
            onClick={() => setComparison([])}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </aside>
      )}

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          <span>{toast}</span>
          {view.type !== 'cart' && cartCount > 0 && (
            <button type="button" onClick={() => navigate({ type: 'cart' })}>
              سبد خرید
              <ArrowLeft size={14} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function MissingPage({ navigate }: { navigate: (route: RouteView) => void }) {
  return (
    <div className="market-empty market-missing">
      <h1>این صفحه در دسترس نیست</h1>
      <p>می‌توانید از فروشگاه دوباره محصول یا دسته‌بندی را پیدا کنید.</p>
      <StoreLink to={{ type: 'catalog' }} navigate={navigate}>بازگشت به فروشگاه</StoreLink>
    </div>
  );
}
