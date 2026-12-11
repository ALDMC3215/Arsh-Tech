import { useEffect, useRef, useState, type FormEvent } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  FileText,
  LogOut,
  MapPin,
  Package,
  Plus,
  Settings,
  Store,
  Trash2,
  Truck,
} from 'lucide-react';
import anime from '../vendor/anime.es.js';
import { prefersReducedMotion, useViewReveal } from '../lib/motion';
import { formatMoney, formatNumber } from '../lib/pricing';
import { CreditBreakdownTable } from '../components/ui/CreditBreakdownTable';
import type { AccountTab, AddressItem, Order, RouteView, UserProfile } from '../types/store';

interface AccountViewProps {
  profile: UserProfile;
  orders: Order[];
  activeTab: AccountTab;
  selectedOrderId?: number;
  onChangeTab: (tab: AccountTab) => void;
  onSelectOrder: (orderId?: number) => void;
  onUpdateProfile: (next: UserProfile) => void;
  onSignOut: () => void;
  onNavigate: (view: RouteView) => void;
}

export function AccountView({
  profile,
  orders,
  activeTab,
  selectedOrderId,
  onChangeTab,
  onSelectOrder,
  onUpdateProfile,
  onSignOut,
  onNavigate,
}: AccountViewProps) {
  const revealRef = useViewReveal<HTMLDivElement>('account');
  const tabListRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);

  const [nameDraft, setNameDraft] = useState(profile.name);
  const [emailDraft, setEmailDraft] = useState(profile.email);
  const [profileSaved, setProfileSaved] = useState(false);

  const [newAddrLabel, setNewAddrLabel] = useState('');
  const [newAddrCity, setNewAddrCity] = useState('');
  const [newAddrLine, setNewAddrLine] = useState('');
  const [addrError, setAddrError] = useState('');
  const [showInvoiceFor, setShowInvoiceFor] = useState<number | null>(null);

  useEffect(() => {
    setNameDraft(profile.name);
    setEmailDraft(profile.email);
  }, [profile]);

  // Animate UI-inspired sliding indicator pill across RTL Radix tabs
  useEffect(() => {
    const listEl = tabListRef.current;
    const indicatorEl = indicatorRef.current;
    if (!listEl || !indicatorEl) return;

    const activeTrigger = listEl.querySelector<HTMLElement>(`[data-state="active"]`);
    if (!activeTrigger) return;

    const listRect = listEl.getBoundingClientRect();
    const triggerRect = activeTrigger.getBoundingClientRect();
    const leftOffset = triggerRect.left - listRect.left;

    if (prefersReducedMotion()) {
      indicatorEl.style.width = `${triggerRect.width}px`;
      indicatorEl.style.transform = `translateX(${leftOffset}px)`;
      return;
    }

    anime({
      targets: indicatorEl,
      width: triggerRect.width,
      translateX: leftOffset,
      duration: 240,
      easing: 'easeOutCubic',
    });
  }, [activeTab]);

  const activeOrder = orders.find((o) => o.id === selectedOrderId) ?? null;
  const creditOrders = orders.filter((o) => o.method === 'credit');

  function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onUpdateProfile({
      ...profile,
      name: nameDraft.trim(),
      email: emailDraft.trim(),
    });
    setProfileSaved(true);
  }

  function handleAddAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newAddrLabel.trim() || !newAddrCity.trim() || newAddrLine.trim().length < 6) {
      setAddrError('عنوان نشانی، شهر و نشانی کامل را وارد کنید.');
      return;
    }
    const created: AddressItem = {
      id: `addr-${Date.now()}`,
      label: newAddrLabel.trim(),
      city: newAddrCity.trim(),
      line: newAddrLine.trim(),
      postalCode: '1511900000',
    };
    onUpdateProfile({
      ...profile,
      addresses: [...profile.addresses, created],
      selectedAddressId: created.id,
    });
    setNewAddrLabel('');
    setNewAddrCity('');
    setNewAddrLine('');
    setAddrError('');
  }

  function handleDeleteAddress(id: string) {
    if (profile.addresses.length <= 1) return;
    const remaining = profile.addresses.filter((a) => a.id !== id);
    onUpdateProfile({
      ...profile,
      addresses: remaining,
      selectedAddressId:
        profile.selectedAddressId === id ? remaining[0].id : profile.selectedAddressId,
    });
  }

  return (
    <div ref={revealRef} className="page-section">
      <div className="page-top-bar">
        <button type="button" className="btn btn-quiet" onClick={() => onNavigate({ type: 'home' })}>
          <ArrowRight size={16} aria-hidden="true" />
          بازگشت به فروشگاه
        </button>

        <button type="button" className="btn btn-quiet" onClick={onSignOut}>
          <LogOut size={16} aria-hidden="true" />
          خروج از حساب آزمایشی
        </button>
      </div>

      <section className="account-hero-card">
        <div>
          <span className="flow-badge">حساب کاربری آزمایشی عرش تک</span>
          <h1>{profile.name ? `سلام، ${profile.name}` : 'حساب کاربری مشتری'}</h1>
          <p>
            شماره موبایل تاییدشده: <bdi dir="ltr">{profile.phone}</bdi> · تعداد سفارش‌های آزمایشی:{' '}
            <strong className="tabular-nums">{formatNumber(orders.length)}</strong>
          </p>
        </div>
        <div className="account-hero-actions">
          <button type="button" className="btn btn-neutral" onClick={() => onNavigate({ type: 'seller' })}>
            <Store size={17} aria-hidden="true" />
            درخواست همکاری فروشنده
          </button>
        </div>
      </section>

      <Tabs.Root
        dir="rtl"
        value={activeTab}
        onValueChange={(val) => {
          onChangeTab(val as AccountTab);
          setProfileSaved(false);
        }}
      >
        <Tabs.List ref={tabListRef} className="account-tab-list" aria-label="بخش‌های حساب کاربری">
          <span ref={indicatorRef} className="tab-sliding-pill" aria-hidden="true" />
          <Tabs.Trigger value="orders" className="account-tab-trigger">
            <Package size={17} aria-hidden="true" />
            <span>سفارش‌های من ({formatNumber(orders.length)})</span>
          </Tabs.Trigger>
          <Tabs.Trigger value="credit" className="account-tab-trigger">
            <CreditCard size={17} aria-hidden="true" />
            <span>خرید اعتباری و اقساط ({formatNumber(creditOrders.length)})</span>
          </Tabs.Trigger>
          <Tabs.Trigger value="profile" className="account-tab-trigger">
            <Settings size={17} aria-hidden="true" />
            <span>تنظیمات و نشانی‌ها</span>
          </Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="orders" className="account-tab-panel">
          {activeOrder ? (
            <div className="order-detail-card">
              <div className="order-detail-head">
                <div>
                  <button
                    type="button"
                    className="text-link-btn"
                    onClick={() => onSelectOrder(undefined)}
                  >
                    <ArrowRight size={15} aria-hidden="true" />
                    بازگشت به فهرست سفارش‌ها
                  </button>
                  <h2>جزئیات سفارش #{formatNumber(activeOrder.id)}</h2>
                  <p>
                    ثبت‌شده در {activeOrder.createdAtLabel} · کد رهگیری ارسال:{' '}
                    <strong dir="ltr">{activeOrder.trackingCode}</strong>
                  </p>
                </div>

                <div className="order-head-actions">
                  <span className="pill-tag is-credit">{activeOrder.statusLabel}</span>
                  <button
                    type="button"
                    className="btn btn-neutral"
                    onClick={() =>
                      setShowInvoiceFor(showInvoiceFor === activeOrder.id ? null : activeOrder.id)
                    }
                  >
                    <FileText size={16} aria-hidden="true" />
                    {showInvoiceFor === activeOrder.id ? 'بستن فاکتور' : 'مشاهده فاکتور آزمایشی'}
                  </button>
                </div>
              </div>

              <div className="tracking-timeline" aria-label="وضعیت رهگیری ارسال">
                <div className="track-step is-done">
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <div>
                    <strong>ثبت سفارش آزمایشی</strong>
                    <small>سفارش در سامانه ثبت شد</small>
                  </div>
                </div>
                <div className="track-step is-current">
                  <Truck size={18} aria-hidden="true" />
                  <div>
                    <strong>آماده‌سازی مرسوله (نمونه)</strong>
                    <small>کد رهگیری {activeOrder.trackingCode}</small>
                  </div>
                </div>
                <div className="track-step">
                  <Package size={18} aria-hidden="true" />
                  <div>
                    <strong>تحویل به مشتری</strong>
                    <small>
                      {activeOrder.address.city} · {activeOrder.address.line}
                    </small>
                  </div>
                </div>
              </div>

              <div className="order-items-box">
                <h3>اقلام سفارش</h3>
                <ul>
                  {activeOrder.products.map((item) => (
                    <li key={item.id}>
                      <span>
                        {item.name} × {formatNumber(item.quantity)}
                      </span>
                      <strong className="tabular-nums">
                        {formatMoney(item.unitPrice * item.quantity)}
                      </strong>
                    </li>
                  ))}
                </ul>
                <div className="order-total-row">
                  <span>
                    روش تسویه: {activeOrder.method === 'credit' ? 'اعتباری (۴ قسط نمونه)' : 'نقدی یکجا'}
                  </span>
                  <strong className="tabular-nums">{formatMoney(activeOrder.total)}</strong>
                </div>
              </div>

              {activeOrder.method === 'credit' && (
                <CreditBreakdownTable
                  cashPrice={activeOrder.cashTotal}
                  showCashRow
                  title="اطلاعات طرح اعتباری استفاده‌شده در این سفارش"
                />
              )}

              {showInvoiceFor === activeOrder.id && (
                <section className="demo-invoice-box" aria-label="پیش‌نمایش فاکتور آزمایشی">
                  <div className="invoice-header">
                    <div>
                      <strong>پیش‌فاکتور آزمایشی عرش تک</strong>
                      <small>شماره فاکتور: {activeOrder.invoiceNumber}</small>
                    </div>
                    <span className="pill-tag">نسخه نمایشی بدون ارزش مالیاتی</span>
                  </div>
                  <p>
                    خریدار: {profile.name || 'مشتری آزمایشی'} (<bdi dir="ltr">{profile.phone}</bdi>) · نشانی:{' '}
                    {activeOrder.address.city}، {activeOrder.address.line}
                  </p>
                  <table className="invoice-table">
                    <thead>
                      <tr>
                        <th>شرح کالا</th>
                        <th>تعداد</th>
                        <th>مبلغ واحد نقدی</th>
                        <th>جمع</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeOrder.products.map((item) => (
                        <tr key={item.id}>
                          <td>{item.name}</td>
                          <td className="tabular-nums">{formatNumber(item.quantity)}</td>
                          <td className="tabular-nums">{formatMoney(item.unitPrice)}</td>
                          <td className="tabular-nums">{formatMoney(item.unitPrice * item.quantity)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="invoice-footer">
                    <span>جمع قابل تعهد ({activeOrder.method === 'credit' ? 'طرح اعتباری' : 'نقدی'}):</span>
                    <strong className="tabular-nums">{formatMoney(activeOrder.total)}</strong>
                  </div>
                </section>
              )}
            </div>
          ) : orders.length === 0 ? (
            <div className="empty-box">
              <Package size={36} aria-hidden="true" />
              <h2>هنوز سفارشی ثبت نکرده‌اید</h2>
              <p>یک کالا به سبد اضافه کنید و سفارش نقدی یا اعتباری آزمایشی ثبت کنید تا اینجا نمایش داده شود.</p>
              <button type="button" className="btn btn-primary" onClick={() => onNavigate({ type: 'home' })}>
                رفتن به فروشگاه
                <ArrowLeft size={16} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map((order) => (
                <article key={order.id} className="order-row-card">
                  <div className="order-row-info">
                    <div className="order-row-top">
                      <strong>سفارش #{formatNumber(order.id)}</strong>
                      <span className="pill-tag is-credit">{order.statusLabel}</span>
                      <span className={`pill-tag ${order.method === 'credit' ? 'is-credit' : 'is-cash'}`.trim()}>
                        {order.method === 'credit' ? 'خرید اعتباری' : 'خرید نقدی'}
                      </span>
                    </div>
                    <p>
                      {order.products.map((p) => `${p.name} (${formatNumber(p.quantity)})`).join(' · ')}
                    </p>
                    <small>
                      کد رهگیری: <bdi dir="ltr">{order.trackingCode}</bdi> · مبلغ کل:{' '}
                      <strong className="tabular-nums">{formatMoney(order.total)}</strong>
                    </small>
                  </div>
                  <button
                    type="button"
                    className="btn btn-neutral"
                    onClick={() => onSelectOrder(order.id)}
                  >
                    جزئیات، رهگیری و فاکتور
                    <ArrowLeft size={16} aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          )}
        </Tabs.Content>

        <Tabs.Content value="credit" className="account-tab-panel">
          {creditOrders.length === 0 ? (
            <div className="empty-box">
              <CreditCard size={36} aria-hidden="true" />
              <h2>پرونده خرید اعتباری فعالی ندارید</h2>
              <p>برای مشاهده برنامه اقساط و نام اعتباردهنده، یک سفارش با روش «پرداخت اعتباری» ثبت کنید.</p>
              <button type="button" className="btn btn-primary" onClick={() => onNavigate({ type: 'home' })}>
                مشاهده کالاهای مشمول اعتبار
                <ArrowLeft size={16} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="credit-contracts-list">
              {creditOrders.map((order) => (
                <article key={order.id} className="credit-contract-card">
                  <div className="contract-head">
                    <div>
                      <span className="flow-badge">سفارش اعتباری #{formatNumber(order.id)}</span>
                      <h2>{order.plan.lenderName}</h2>
                      <p>
                        پیش‌پرداخت نمونه: <strong className="tabular-nums">{formatMoney(order.plan.deposit)}</strong> ·
                        هزینه کل: <strong className="tabular-nums">{formatMoney(order.plan.total)}</strong>
                      </p>
                    </div>
                    <span className="pill-tag is-credit">اتصال آزمایشی به سامانه اعتباردهنده</span>
                  </div>

                  <div className="schedule-table-wrap">
                    <table className="schedule-table">
                      <thead>
                        <tr>
                          <th>شماره قسط</th>
                          <th>زمان سررسید (نمونه)</th>
                          <th>مبلغ قسط</th>
                          <th>وضعیت</th>
                        </tr>
                      </thead>
                      <tbody>
                        {order.schedule.map((row) => (
                          <tr key={row.number}>
                            <td className="tabular-nums">قسط {formatNumber(row.number)}</td>
                            <td>{row.dueLabel}</td>
                            <td className="tabular-nums">{formatMoney(row.amount)}</td>
                            <td>
                              <span className="pill-tag">در انتظار سررسید آزمایشی</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <p className="demo-disclaimer">
                    پیگیری و پرداخت آنلاین اقساط پس از اتصال به وب‌سرویس رسمی اعتباردهنده فعال می‌شود.
                  </p>
                </article>
              ))}
            </div>
          )}
        </Tabs.Content>

        <Tabs.Content value="profile" className="account-tab-panel">
          <div className="profile-settings-grid">
            <section className="settings-card" aria-labelledby="profile-info-heading">
              <h2 id="profile-info-heading">اطلاعات پروفایل مشتری</h2>
              <form className="form-stack" onSubmit={handleSaveProfile}>
                <label className="form-field">
                  <span>شماره موبایل تاییدشده</span>
                  <input type="tel" dir="ltr" value={profile.phone} disabled />
                </label>

                <label className="form-field">
                  <span>نام و نام خانوادگی (نمایشی)</span>
                  <input
                    type="text"
                    value={nameDraft}
                    placeholder="مثلاً سارا محمدی"
                    onChange={(e) => {
                      setNameDraft(e.target.value);
                      setProfileSaved(false);
                    }}
                  />
                </label>

                <label className="form-field">
                  <span>ایمیل (اختیاری)</span>
                  <input
                    type="email"
                    dir="ltr"
                    value={emailDraft}
                    placeholder="name@example.com"
                    onChange={(e) => {
                      setEmailDraft(e.target.value);
                      setProfileSaved(false);
                    }}
                  />
                </label>

                <button type="submit" className="btn btn-primary">
                  ذخیره اطلاعات پروفایل
                </button>

                {profileSaved && (
                  <p className="inline-notice is-success" role="status">
                    تغییرات پروفایل آزمایشی ذخیره شد.
                  </p>
                )}
              </form>
            </section>

            <section className="settings-card" aria-labelledby="addresses-heading">
              <h2 id="addresses-heading">مدیریت نشانی‌ها</h2>

              <div className="saved-addresses-list">
                {profile.addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`saved-addr-item ${profile.selectedAddressId === addr.id ? 'is-default' : ''}`.trim()}
                  >
                    <div>
                      <strong>
                        <MapPin size={15} aria-hidden="true" />
                        {addr.label} ({addr.city})
                      </strong>
                      <p>{addr.line}</p>
                    </div>
                    <div className="saved-addr-actions">
                      {profile.selectedAddressId === addr.id ? (
                        <span className="pill-tag is-credit">پیش‌فرض</span>
                      ) : (
                        <button
                          type="button"
                          className="text-link-btn"
                          onClick={() => onUpdateProfile({ ...profile, selectedAddressId: addr.id })}
                        >
                          انتخاب به‌عنوان پیش‌فرض
                        </button>
                      )}
                      {profile.addresses.length > 1 && (
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`حذف ${addr.label}`}
                          onClick={() => handleDeleteAddress(addr.id)}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <form className="form-stack add-address-form" onSubmit={handleAddAddress} noValidate>
                <h3>افزودن نشانی جدید (نمونه)</h3>
                <div className="two-col-fields">
                  <label className="form-field">
                    <span>عنوان نشانی</span>
                    <input
                      type="text"
                      value={newAddrLabel}
                      placeholder="مثلاً محل کار"
                      onChange={(e) => setNewAddrLabel(e.target.value)}
                    />
                  </label>
                  <label className="form-field">
                    <span>شهر</span>
                    <input
                      type="text"
                      value={newAddrCity}
                      placeholder="تهران"
                      onChange={(e) => setNewAddrCity(e.target.value)}
                    />
                  </label>
                </div>
                <label className="form-field">
                  <span>نشانی دقیق</span>
                  <input
                    type="text"
                    value={newAddrLine}
                    placeholder="خیابان، پلاک، طبقه"
                    onChange={(e) => setNewAddrLine(e.target.value)}
                  />
                </label>

                {addrError && (
                  <p className="field-error" role="alert">
                    {addrError}
                  </p>
                )}

                <button type="submit" className="btn btn-neutral">
                  <Plus size={16} aria-hidden="true" />
                  افزودن نشانی به فهرست
                </button>
              </form>
            </section>
          </div>

          <div className="account-quick-links">
            <button type="button" className="btn btn-neutral" onClick={() => onNavigate({ type: 'info', topic: 'support' })}>
              دسترسی به پشتیبانی عرش تک
            </button>
            <button type="button" className="btn btn-neutral" onClick={() => onNavigate({ type: 'seller' })}>
              <Store size={16} aria-hidden="true" />
              درخواست همکاری به‌عنوان فروشنده
            </button>
          </div>
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
