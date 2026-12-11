import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Wallet,
} from 'lucide-react';
import { useViewReveal } from '../lib/motion';
import {
  evaluateCartCredit,
  formatMoney,
  formatNumber,
  toLatinDigits,
} from '../lib/pricing';
import { CreditBreakdownTable } from '../components/ui/CreditBreakdownTable';
import { FlowStepper } from '../components/ui/FlowStepper';
import { ProductMedia } from '../components/ui/ProductMedia';
import type {
  AddressItem,
  AuthDestination,
  CartLine,
  Order,
  PaymentMethod,
  RouteView,
  UserProfile,
} from '../types/store';

interface CartViewProps {
  lines: CartLine[];
  profile: UserProfile | null;
  onChangeQuantity: (productId: string, delta: number) => void;
  onRemoveProducts: (productIds: string[]) => void;
  onNavigate: (view: RouteView) => void;
}

export function CartView({
  lines,
  profile,
  onChangeQuantity,
  onRemoveProducts,
  onNavigate,
}: CartViewProps) {
  const revealRef = useViewReveal<HTMLDivElement>('cart');
  const summary = evaluateCartCredit(lines);
  const totalCount = lines.reduce((acc, line) => acc + line.quantity, 0);

  return (
    <div ref={revealRef} className="page-section">
      <div className="page-top-bar">
        <button type="button" className="btn btn-quiet" onClick={() => onNavigate({ type: 'catalog' })}>
          <ArrowRight size={16} aria-hidden="true" />
          بازگشت به فروشگاه (سبد حفظ می‌شود)
        </button>
      </div>

      <FlowStepper
        activeStep="cart"
        title="سبد خرید و بررسی وضعیت اعتبار"
        summary={
          lines.length > 0
            ? `${formatNumber(totalCount)} کالا به ارزش نقدی ${formatMoney(summary.cashTotal)} در سبد شماست.`
            : 'سبد خرید در حال حاضر خالی است؛ می‌توانید با افزودن کالا مسیر را آغاز کنید.'
        }
        nextActionHint={profile ? 'انتخاب روش پرداخت و ثبت سفارش' : 'ورود آزمایشی با شماره موبایل'}
      />

      {lines.length === 0 ? (
        <div className="empty-box">
          <ShoppingBag size={36} aria-hidden="true" />
          <h2>سبد خرید شما خالی است</h2>
          <p>یک کالای مشمول اعتبار (مثل Galaxy A56) یا کالای نقدی (مثل پلاک پارسیان) به سبد اضافه کنید.</p>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate({ type: 'catalog' })}>
            مشاهده محصولات فروشگاه
            <ArrowLeft size={16} aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="flow-grid">
          <div className="flow-main-col">
            {!summary.eligible && (
              <div className="alert-box is-warning" role="alert">
                <AlertTriangle size={20} aria-hidden="true" />
                <div className="alert-body">
                  <strong>سبد شامل کالای غیرمشمول خرید اعتباری است</strong>
                  <p>
                    کالاهای زیر فقط به‌صورت نقدی عرضه می‌شوند و باعث غیرفعال شدن پرداخت اعتباری برای کل سبد
                    می‌شوند:{' '}
                    <strong>{summary.ineligibleProducts.map((p) => p.name).join('، ')}</strong>
                  </p>
                  <button
                    type="button"
                    className="btn btn-neutral"
                    onClick={() => onRemoveProducts(summary.ineligibleProducts.map((p) => p.id))}
                  >
                    حذف اقلام غیرمشمول برای فعال‌سازی خرید اعتباری
                  </button>
                </div>
              </div>
            )}

            <div className="cart-list">
              {lines.map(({ product, quantity }) => (
                <article key={product.id} className="cart-item-card">
                  <ProductMedia product={product} variant="thumb" />

                  <div className="cart-item-info">
                    <div className="cart-item-head">
                      <h3>
                        <button
                          type="button"
                          onClick={() => onNavigate({ type: 'product', productId: product.id })}
                        >
                          {product.name}
                        </button>
                      </h3>
                      <span className={`pill-tag ${product.credit ? 'is-credit' : 'is-cash'}`.trim()}>
                        {product.credit ? 'مشمول خرید اعتباری' : 'غیرمشمول (فقط نقدی)'}
                      </span>
                    </div>
                    <p className="cart-item-spec">{product.spec}</p>
                    <div className="cart-item-bottom">
                      <div className="qty-stepper" aria-label={`تعداد ${product.name}`}>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`کاهش تعداد ${product.name}`}
                          onClick={() => onChangeQuantity(product.id, -1)}
                        >
                          {quantity === 1 ? <Trash2 size={15} aria-hidden="true" /> : <Minus size={15} aria-hidden="true" />}
                        </button>
                        <span className="tabular-nums">{formatNumber(quantity)}</span>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`افزایش تعداد ${product.name}`}
                          disabled={quantity >= 99}
                          onClick={() => onChangeQuantity(product.id, 1)}
                        >
                          <Plus size={15} aria-hidden="true" />
                        </button>
                      </div>

                      <div className="cart-line-price tabular-nums">
                        <span>جمع ردیف</span>
                        <strong>{formatMoney(product.price * quantity)}</strong>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <aside className="flow-side-col">
            <div className="summary-card">
              <h2>خلاصه هزینه سبد</h2>
              <div className="summary-rows">
                <div>
                  <span>جمع قیمت نقدی</span>
                  <strong className="tabular-nums">{formatMoney(summary.cashTotal)}</strong>
                </div>
                <div>
                  <span>وضعیت پرداخت اعتباری</span>
                  <strong className={summary.eligible ? 'is-ok' : 'is-warn'}>
                    {summary.eligible ? 'مجاز برای این سبد' : 'غیرفعال (کالای غیرمشمول)'}
                  </strong>
                </div>
              </div>

              {summary.eligible && (
                <CreditBreakdownTable
                  cashPrice={summary.cashTotal}
                  title="پیش‌نمایش طرح اعتباری سبد"
                />
              )}

              <button
                type="button"
                className="btn btn-primary btn-lg full-width"
                onClick={() =>
                  onNavigate(
                    profile ? { type: 'checkout' } : { type: 'login', destination: 'checkout' }
                  )
                }
              >
                {profile ? 'ادامه به انتخاب روش پرداخت' : 'ادامه و ورود آزمایشی'}
                <ArrowLeft size={18} aria-hidden="true" />
              </button>

              <p className="demo-disclaimer">
                با کلیک بر ادامه، انتخاب‌های سبد شما هنگام ورود و برگشت به فروشگاه حفظ می‌شوند.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

interface AuthViewProps {
  mode: 'login' | 'otp';
  destination: AuthDestination;
  initialPhone?: string;
  onPhoneSubmitted: (phone: string) => void;
  onOtpVerified: (phone: string) => void;
  onBackToPhone: (phone: string) => void;
  onNavigate: (view: RouteView) => void;
}

export function AuthView({
  mode,
  destination,
  initialPhone = '',
  onPhoneSubmitted,
  onOtpVerified,
  onBackToPhone,
  onNavigate,
}: AuthViewProps) {
  const revealRef = useViewReveal<HTMLDivElement>(`auth-${mode}-${initialPhone}`);
  const [phoneInput, setPhoneInput] = useState(initialPhone);
  const [otpInput, setOtpInput] = useState('');
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(25);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    setPhoneInput(initialPhone);
    setOtpInput('');
    setError('');
    setStatusMessage('');
  }, [mode, initialPhone]);

  useEffect(() => {
    if (mode !== 'otp') return;
    setResendSeconds(25);
    const interval = window.setInterval(() => {
      setResendSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [mode, initialPhone]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  function handlePhoneSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = toLatinDigits(phoneInput).replace(/[\s-]/g, '');
    if (!/^09\d{9}$/.test(cleaned)) {
      setError('شماره موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود (نمونه: 09123456789).');
      return;
    }
    setError('');
    setLoading(true);
    timerRef.current = window.setTimeout(() => {
      setLoading(false);
      onPhoneSubmitted(cleaned);
    }, 280);
  }

  function handleOtpSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = toLatinDigits(otpInput).trim();
    if (code !== '1234') {
      setError('کد تایید نادرست است. برای ورود آزمایشی عدد ۱۲۳۴ را وارد کنید.');
      return;
    }
    setError('');
    setLoading(true);
    timerRef.current = window.setTimeout(() => {
      setLoading(false);
      onOtpVerified(initialPhone);
    }, 300);
  }

  function handleResend() {
    setResendSeconds(25);
    setError('');
    setStatusMessage('کد آزمایشی ۱۲۳۴ مجدداً در محیط دمو آماده شد (پیامک واقعی ارسال نمی‌شود).');
  }

  const returnLabel = destination === 'checkout' ? 'تکمیل روش پرداخت و ثبت سفارش' : 'ورود به حساب کاربری';
  const AuthHeading = destination === 'checkout' ? 'h2' : 'h1';

  return (
    <div ref={revealRef} className="page-section">
      <div className="page-top-bar">
        <button
          type="button"
          className="btn btn-quiet"
          onClick={() => onNavigate(destination === 'checkout' ? { type: 'cart' } : { type: 'catalog' })}
        >
          <ArrowRight size={16} aria-hidden="true" />
          {destination === 'checkout' ? 'بازگشت به سبد خرید' : 'بازگشت به فروشگاه'}
        </button>
      </div>

      {destination === 'checkout' && (
        <FlowStepper
          activeStep="auth"
          title={mode === 'login' ? 'ورود آزمایشی با شماره موبایل' : 'تایید کد یک‌بارمصرف (OTP)'}
          summary={
            mode === 'login'
              ? 'برای ادامه ثبت سفارش و اتصال سفارش به حساب کاربری، شماره نمونه خود را وارد کنید.'
              : `کد تایید آزمایشی برای شماره ${initialPhone} آماده شده است.`
          }
          nextActionHint={returnLabel}
        />
      )}

      <div className="auth-card-wrap">
        <section className="auth-card" aria-labelledby="auth-card-title">
          <div className="auth-card-head">
            <ShieldCheck size={24} aria-hidden="true" />
            <div>
              <AuthHeading id="auth-card-title">
                {mode === 'login' ? 'ورود آزمایشی به عرش تک' : 'تایید کد ورود آزمایشی'}
              </AuthHeading>
              <p>
                {destination === 'checkout'
                  ? 'پس از تایید کد، مستقیم به مرحله انتخاب روش پرداخت هدایت می‌شوید.'
                  : 'پس از تایید کد، به داشبورد حساب کاربری و سفارش‌های خود هدایت می‌شوید.'}
              </p>
            </div>
          </div>

          <div className="demo-info-banner">
            <strong>راهنمای تست دمو (بدون پیامک واقعی):</strong>
            <span>
              شماره نمونه: <bdi dir="ltr">09123456789</bdi> · کد تایید ثابت: <strong className="tabular-nums">۱۲۳۴</strong>
            </span>
          </div>

          {mode === 'login' ? (
            <form className="form-stack" onSubmit={handlePhoneSubmit} noValidate>
              <label className="form-field">
                <span>شماره موبایل</span>
                <input
                  id="login-phone-input"
                  type="tel"
                  dir="ltr"
                  name="phone"
                  autoComplete="tel-national"
                  value={phoneInput}
                  placeholder="09123456789"
                  autoFocus
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'login-phone-error' : undefined}
                  onChange={(e) => {
                    setPhoneInput(e.target.value);
                    if (error) setError('');
                  }}
                />
              </label>

              <button
                type="button"
                className="text-link-btn"
                onClick={() => {
                  setPhoneInput('09123456789');
                  setError('');
                }}
              >
                پر کردن خودکار شماره نمونه (09123456789)
              </button>

              {error && (
                <p id="login-phone-error" className="field-error" role="alert">
                  {error}
                </p>
              )}

              <button type="submit" className="btn btn-primary btn-lg full-width" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 size={18} className="spin-icon" aria-hidden="true" />
                    در حال آماده‌سازی کد آزمایشی...
                  </>
                ) : (
                  <>
                    دریافت کد تایید آزمایشی
                    <ArrowLeft size={18} aria-hidden="true" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form className="form-stack" onSubmit={handleOtpSubmit} noValidate>
              <div className="otp-target-row">
                <span>
                  شماره واردشده: <bdi dir="ltr">{initialPhone}</bdi>
                </span>
                <button type="button" className="text-link-btn" onClick={() => onBackToPhone(initialPhone)}>
                  ویرایش شماره
                </button>
              </div>

              <label className="form-field">
                <span>کد تایید ۴ رقمی (کد دمو: ۱۲۳۴)</span>
                <input
                  id="otp-code-input"
                  name="otp"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  autoComplete="one-time-code"
                  maxLength={4}
                  value={otpInput}
                  placeholder="1234"
                  autoFocus
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'otp-code-error' : undefined}
                  onChange={(e) => {
                    setOtpInput(e.target.value);
                    if (error) setError('');
                  }}
                />
              </label>

              {error && (
                <p id="otp-code-error" className="field-error" role="alert">
                  {error}
                </p>
              )}

              <button type="submit" className="btn btn-primary btn-lg full-width" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 size={18} className="spin-icon" aria-hidden="true" />
                    در حال تایید کد...
                  </>
                ) : (
                  <>
                    تایید کد و ادامه مسیر
                    <ArrowLeft size={18} aria-hidden="true" />
                  </>
                )}
              </button>

              <div className="otp-actions-row">
                <button
                  type="button"
                  className="btn btn-quiet"
                  disabled={resendSeconds > 0}
                  onClick={handleResend}
                >
                  <RefreshCw size={15} aria-hidden="true" />
                  {resendSeconds > 0
                    ? `ارسال مجدد تا ${formatNumber(resendSeconds)} ثانیه دیگر`
                    : 'ارسال مجدد کد آزمایشی'}
                </button>
              </div>

              {statusMessage && (
                <p className="inline-notice is-info" role="status">
                  {statusMessage}
                </p>
              )}
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

interface CheckoutViewProps {
  lines: CartLine[];
  profile: UserProfile;
  onRemoveProducts: (productIds: string[]) => void;
  onPlaceOrder: (method: PaymentMethod, address: AddressItem) => void;
  onNavigate: (view: RouteView) => void;
}

export function CheckoutView({
  lines,
  profile,
  onRemoveProducts,
  onPlaceOrder,
  onNavigate,
}: CheckoutViewProps) {
  const revealRef = useViewReveal<HTMLDivElement>('checkout');
  const summary = evaluateCartCredit(lines);
  const [method, setMethod] = useState<PaymentMethod>(summary.eligible ? 'credit' : 'cash');
  const [selectedAddressId, setSelectedAddressId] = useState<string>(profile.selectedAddressId);
  const [customCity, setCustomCity] = useState('تهران');
  const [customLine, setCustomLine] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!summary.eligible && method === 'credit') {
      setMethod('cash');
    }
  }, [summary.eligible, method]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    let chosenAddress = profile.addresses.find((a) => a.id === selectedAddressId);

    if (selectedAddressId === 'new') {
      if (customLine.trim().length < 6) {
        setError('لطفاً نشانی نمونه را با جزئیات کامل‌تر وارد کنید.');
        return;
      }
      chosenAddress = {
        id: `addr-${Date.now()}`,
        label: 'نشانی جدید سفارش',
        city: customCity.trim() || 'تهران',
        line: customLine.trim(),
        postalCode: '1511998765',
      };
    }

    if (!chosenAddress) {
      setError('لطفاً یک نشانی تحویل انتخاب یا ثبت کنید.');
      return;
    }

    setError('');
    setSubmitting(true);
    const finalMethod: PaymentMethod = summary.eligible ? method : 'cash';
    timerRef.current = window.setTimeout(() => {
      setSubmitting(false);
      onPlaceOrder(finalMethod, chosenAddress!);
    }, 450);
  }

  const finalTotal =
    method === 'credit' && summary.eligible ? summary.plan.total : summary.cashTotal;

  return (
    <div ref={revealRef} className="page-section">
      <div className="page-top-bar">
        <button type="button" className="btn btn-quiet" onClick={() => onNavigate({ type: 'cart' })}>
          <ArrowRight size={16} aria-hidden="true" />
          بازگشت به سبد خرید
        </button>
      </div>

      <FlowStepper
        activeStep="checkout"
        title="انتخاب روش پرداخت و ثبت سفارش آزمایشی"
        summary="شرایط نقدی و اعتباری را نهایی کرده و نشانی تحویل را مشخص کنید."
        nextActionHint="دریافت رسید و مشاهده سفارش در حساب کاربری"
      />

      <form className="flow-grid" onSubmit={handleSubmit} noValidate>
        <div className="flow-main-col">
          <section className="checkout-card" aria-labelledby="payment-method-heading">
            <h2 id="payment-method-heading">۱. انتخاب روش پرداخت</h2>

            <div className="payment-methods-grid">
              <label className={`payment-option ${method === 'cash' ? 'is-selected' : ''}`.trim()}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cash"
                  checked={method === 'cash'}
                  onChange={() => setMethod('cash')}
                />
                <div className="payment-option-body">
                  <div className="payment-option-top">
                    <Wallet size={19} aria-hidden="true" />
                    <strong>پرداخت نقدی یکجا</strong>
                  </div>
                  <p>تسویه کامل بدون کارمزد تسهیلات</p>
                  <span className="payment-option-price tabular-nums">{formatMoney(summary.cashTotal)}</span>
                </div>
              </label>

              <label
                className={`payment-option ${method === 'credit' && summary.eligible ? 'is-selected' : ''} ${!summary.eligible ? 'is-locked' : ''}`.trim()}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="credit"
                  disabled={!summary.eligible}
                  checked={method === 'credit' && summary.eligible}
                  onChange={() => summary.eligible && setMethod('credit')}
                />
                <div className="payment-option-body">
                  <div className="payment-option-top">
                    <CreditCard size={19} aria-hidden="true" />
                    <strong>پرداخت اعتباری (۴ قسط نمونه)</strong>
                  </div>
                  {summary.eligible ? (
                    <>
                      <p>پیش‌پرداخت ۲۵٪ + ۴ قسط ماهانه</p>
                      <span className="payment-option-price tabular-nums">
                        هر قسط {formatMoney(summary.plan.installment)}
                      </span>
                    </>
                  ) : (
                    <p className="is-warn-text">
                      به علت وجود کالای غیرمشمول ({summary.ineligibleProducts.map((p) => p.name).join('، ')})
                      غیرفعال است.
                    </p>
                  )}
                </div>
              </label>
            </div>

            {!summary.eligible && (
              <div className="alert-box is-warning">
                <AlertTriangle size={18} aria-hidden="true" />
                <div className="alert-body">
                  <span>برای فعال شدن خرید اعتباری در همین مرحله، اقلام غیرمشمول را از سبد جدا کنید:</span>
                  <button
                    type="button"
                    className="btn btn-neutral"
                    onClick={() => onRemoveProducts(summary.ineligibleProducts.map((p) => p.id))}
                  >
                    حذف کالاهای غیرمشمول و فعال‌سازی پرداخت اعتباری
                  </button>
                </div>
              </div>
            )}

            {method === 'credit' && summary.eligible && (
              <CreditBreakdownTable
                cashPrice={summary.cashTotal}
                showCashRow
                title="تعهد و برنامه اقساط آزمایشی این سفارش"
              />
            )}
          </section>

          <section className="checkout-card" aria-labelledby="address-heading">
            <h2 id="address-heading">۲. انتخاب یا ثبت نشانی تحویل (نمونه)</h2>

            <div className="address-choice-list">
              {profile.addresses.map((addr) => (
                <label
                  key={addr.id}
                  className={`address-choice ${selectedAddressId === addr.id ? 'is-selected' : ''}`.trim()}
                >
                  <input
                    type="radio"
                    name="addressChoice"
                    checked={selectedAddressId === addr.id}
                    onChange={() => {
                      setSelectedAddressId(addr.id);
                      setError('');
                    }}
                  />
                  <div>
                    <strong>
                      <MapPin size={15} aria-hidden="true" />
                      {addr.label} · {addr.city}
                    </strong>
                    <p>{addr.line}</p>
                  </div>
                </label>
              ))}

              <label
                className={`address-choice ${selectedAddressId === 'new' ? 'is-selected' : ''}`.trim()}
              >
                <input
                  type="radio"
                  name="addressChoice"
                  checked={selectedAddressId === 'new'}
                  onChange={() => {
                    setSelectedAddressId('new');
                    setError('');
                  }}
                />
                <div>
                  <strong>ثبت نشانی نمونه جدید برای این سفارش</strong>
                  <p>می‌توانید یک نشانی موقت آزمایشی وارد کنید.</p>
                </div>
              </label>
            </div>

            {selectedAddressId === 'new' && (
              <div className="new-address-fields">
                <label className="form-field">
                  <span>شهر</span>
                  <input
                    type="text"
                    value={customCity}
                    onChange={(e) => setCustomCity(e.target.value)}
                    placeholder="مثلاً تهران یا شیراز"
                  />
                </label>
                <label className="form-field">
                  <span>نشانی کامل (نمونه)</span>
                  <input
                    type="text"
                    value={customLine}
                    onChange={(e) => {
                      setCustomLine(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="خیابان، کوچه، پلاک، واحد"
                  />
                </label>
              </div>
            )}

            {error && (
              <p className="field-error" role="alert">
                {error}
              </p>
            )}
          </section>
        </div>

        <aside className="flow-side-col">
          <div className="summary-card">
            <h2>خلاصه نهایی سفارش</h2>
            <ul className="checkout-items-mini">
              {lines.map(({ product, quantity }) => (
                <li key={product.id}>
                  <span>
                    {product.name} × {formatNumber(quantity)}
                  </span>
                  <strong className="tabular-nums">{formatMoney(product.price * quantity)}</strong>
                </li>
              ))}
            </ul>

            <div className="summary-rows">
              <div>
                <span>روش انتخاب‌شده</span>
                <strong>{method === 'credit' && summary.eligible ? 'خرید اعتباری (۴ قسط)' : 'پرداخت نقدی'}</strong>
              </div>
              <div className="is-total">
                <span>مبلغ کل تعهد سفارش</span>
                <strong className="tabular-nums">{formatMoney(finalTotal)}</strong>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg full-width" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 size={18} className="spin-icon" aria-hidden="true" />
                  در حال ثبت سفارش آزمایشی...
                </>
              ) : (
                <>
                  ثبت سفارش آزمایشی
                  <ArrowLeft size={18} aria-hidden="true" />
                </>
              )}
            </button>

            <p className="demo-disclaimer">
              درگاه پرداخت بانکی به این دمو متصل نیست؛ ثبت سفارش فقط برای بررسی تجربه کاربری انجام می‌شود.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}

interface OrderSuccessViewProps {
  order: Order;
  onGoToAccountOrder: (orderId: number) => void;
  onNavigate: (view: RouteView) => void;
}

export function OrderSuccessView({
  order,
  onGoToAccountOrder,
  onNavigate,
}: OrderSuccessViewProps) {
  const revealRef = useViewReveal<HTMLDivElement>(`success-${order.id}`);

  return (
    <div ref={revealRef} className="page-section">
      <FlowStepper
        activeStep="success"
        title={`سفارش آزمایشی #${formatNumber(order.id)} با موفقیت ثبت شد`}
        summary="سفارش شما در حساب کاربری ذخیره شده و جزئیات ارسال، فاکتور و برنامه اقساط آن در دسترس است."
        nextActionHint="مشاهده سفارش و فاکتور در حساب کاربری"
      />

      <section className="success-card" aria-labelledby="order-success-heading">
        <div className="success-icon-ring">
          <CheckCircle2 size={38} aria-hidden="true" />
        </div>
        <h2 id="order-success-heading">ثبت آزمایشی سفارش انجام شد</h2>
        <p>
          کد پیگیری نمونه: <strong dir="ltr">{order.trackingCode}</strong> · شماره فاکتور آزمایشی:{' '}
          <strong dir="ltr">{order.invoiceNumber}</strong>
        </p>

        <div className="success-summary-grid">
          <div>
            <span>روش پرداخت</span>
            <strong>{order.method === 'credit' ? 'خرید اعتباری (۴ قسط نمونه)' : 'پرداخت نقدی'}</strong>
          </div>
          <div>
            <span>مبلغ کل سفارش</span>
            <strong className="tabular-nums">{formatMoney(order.total)}</strong>
          </div>
          <div>
            <span>نشانی تحویل</span>
            <strong>
              {order.address.city} · {order.address.line}
            </strong>
          </div>
        </div>

        <div className="success-actions">
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={() => onGoToAccountOrder(order.id)}
          >
            مشاهده سفارش و پیش‌فاکتور در حساب کاربری
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
          <button type="button" className="btn btn-neutral btn-lg" onClick={() => onNavigate({ type: 'catalog' })}>
            بازگشت به صفحه اصلی فروشگاه
          </button>
        </div>
      </section>
    </div>
  );
}
