import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowLeftRight, X } from 'lucide-react';
import {
  defaultDemoAddresses,
  filterCatalogProducts,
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
import { AccountView } from './pages/AccountView';
import { CatalogView } from './pages/CatalogView';
import {
  AuthView,
  CartView,
  CheckoutView,
  OrderSuccessView,
} from './pages/CheckoutFlowViews';
import { CompareView } from './pages/CompareView';
import { CreditGuideView, InfoTopicView } from './pages/GuideAndInfoView';
import { ProductDetailView } from './pages/ProductDetailView';
import { SellerView } from './pages/SellerView';
import type {
  AccountTab,
  AddressItem,
  CartMap,
  CategoryId,
  Order,
  PaymentMethod,
  Product,
  RouteView,
  SellerApplication,
  SortOrder,
  UserProfile,
} from './types/store';

export function App() {
  const [view, setView] = useState<RouteView>({ type: 'home' });
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [query, setQuery] = useState('');
  const [creditOnly, setCreditOnly] = useState(false);
  const [offersOnly, setOffersOnly] = useState(false);
  const [sort, setSort] = useState<SortOrder>('featured');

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

  const filteredProducts = useMemo(
    () => filterCatalogProducts(selectedCategory, query, creditOnly, offersOnly, sort),
    [selectedCategory, query, creditOnly, offersOnly, sort]
  );

  const cartLines = useMemo(() => getCartLines(cart), [cart]);
  const cartCount = useMemo(
    () => Object.values(cart).reduce((sum, qty) => sum + qty, 0),
    [cart]
  );

  function navigate(nextView: RouteView) {
    if (nextView.type !== 'seller-success') {
      setLastSellerApp(null);
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSelectCategory(cat: CategoryId | 'all') {
    setSelectedCategory(cat);
    setQuery('');
    if (view.type !== 'home') {
      setView({ type: 'home' });
      window.setTimeout(() => {
        document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }

  function handleSearch(value: string) {
    setSelectedCategory('all');
    setQuery(value.trim());
    if (view.type !== 'home') {
      setView({ type: 'home' });
      window.setTimeout(() => {
        document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else if (value.trim()) {
      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleResetFilters() {
    setSelectedCategory('all');
    setQuery('');
    setCreditOnly(false);
    setOffersOnly(false);
    setSort('featured');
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
      if (!product) {
        return (
          <CatalogView
            selectedCategory={selectedCategory}
            query={query}
            creditOnly={creditOnly}
            offersOnly={offersOnly}
            sort={sort}
            filteredProducts={filteredProducts}
            comparison={comparison}
            cart={cart}
            onSelectCategory={handleSelectCategory}
            onToggleCreditOnly={setCreditOnly}
            onToggleOffersOnly={setOffersOnly}
            onChangeSort={setSort}
            onResetFilters={handleResetFilters}
            onToggleCompare={handleToggleCompare}
            onNavigate={navigate}
          />
        );
      }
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
          onChangeTab={(tab: AccountTab) => setView({ type: 'account', tab, orderId: undefined })}
          onSelectOrder={(orderId?: number) =>
            setView({ type: 'account', tab: 'orders', orderId })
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
            setView({ type: 'seller-success', applicationId: app.id });
          }}
          onNavigate={navigate}
        />
      );
    }

    if (view.type === 'guide') {
      return (
        <CreditGuideView
          onNavigate={navigate}
          onExploreCreditProducts={() => {
            setCreditOnly(true);
            setSelectedCategory('all');
            setQuery('');
            navigate({ type: 'home' });
            window.setTimeout(() => {
              document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 80);
          }}
        />
      );
    }

    if (view.type === 'info') {
      return <InfoTopicView topic={view.topic} onNavigate={navigate} />;
    }

    return (
      <CatalogView
        selectedCategory={selectedCategory}
        query={query}
        creditOnly={creditOnly}
        offersOnly={offersOnly}
        sort={sort}
        filteredProducts={filteredProducts}
        comparison={comparison}
        cart={cart}
        onSelectCategory={handleSelectCategory}
        onToggleCreditOnly={setCreditOnly}
        onToggleOffersOnly={setOffersOnly}
        onChangeSort={setSort}
        onResetFilters={handleResetFilters}
        onToggleCompare={handleToggleCompare}
        onNavigate={navigate}
      />
    );
  }

  const showCompareBar =
    comparison.length > 0 && (view.type === 'home' || view.type === 'product');

  return (
    <div id="top" className="app-shell">
      <a className="skip-link" href="#main-content">
        رفتن به محتوای اصلی
      </a>

      <StoreHeader
        cartCount={cartCount}
        query={query}
        activeCategory={selectedCategory}
        profile={profile}
        onSearch={handleSearch}
        onSelectCategory={handleSelectCategory}
        onNavigate={navigate}
      />

      <main id="main-content" className="container main-content">
        {renderMainContent()}
      </main>

      <StoreFooter onNavigate={navigate} />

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
