import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Store } from 'lucide-react';
import { categories } from '../data/catalog';
import { useViewReveal } from '../lib/motion';
import { toLatinDigits } from '../lib/pricing';
import type { CategoryId, RouteView, SellerApplication } from '../types/store';

interface SellerViewProps {
  submittedApplication: SellerApplication | null;
  onSubmitApplication: (app: SellerApplication) => void;
  onNavigate: (view: RouteView) => void;
}

export function SellerView({
  submittedApplication,
  onSubmitApplication,
  onNavigate,
}: SellerViewProps) {
  const revealRef = useViewReveal<HTMLDivElement>(
    submittedApplication ? `seller-done-${submittedApplication.id}` : 'seller-form'
  );
  const [storeName, setStoreName] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState<CategoryId>('digital');
  const [city, setCity] = useState('');
  const [monthlyVolume, setMonthlyVolume] = useState('۱۰۰ تا ۵۰۰ میلیون تومان');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanedPhone = toLatinDigits(phone).replace(/[\s-]/g, '');

    if (storeName.trim().length < 2) {
      setError('نام فروشگاه یا مجموعه را وارد کنید.');
      return;
    }
    if (!/^09\d{9}$/.test(cleanedPhone)) {
      setError('شماره تماس باید ۱۱ رقمی و با ۰۹ شروع شود.');
      return;
    }
    if (city.trim().length < 2) {
      setError('نام شهر محل فعالیت را وارد کنید.');
      return;
    }

    setError('');
    setSubmitting(true);
    timerRef.current = window.setTimeout(() => {
      setSubmitting(false);
      onSubmitApplication({
        id: `SEL-${Math.floor(1000 + Math.random() * 9000)}`,
        storeName: storeName.trim(),
        phone: cleanedPhone,
        category,
        city: city.trim(),
        monthlyVolume,
        createdAtLabel: 'هم‌اکنون (ثبت آزمایشی)',
      });
    }, 380);
  }

  return (
    <div ref={revealRef} className="page-section">
      <div className="page-top-bar">
        <button type="button" className="btn btn-quiet" onClick={() => onNavigate({ type: 'catalog' })}>
          <ArrowRight size={16} aria-hidden="true" />
          بازگشت به فروشگاه
        </button>
      </div>

      {submittedApplication ? (
        <section className="success-card" aria-labelledby="seller-success-heading">
          <div className="success-icon-ring">
            <CheckCircle2 size={38} aria-hidden="true" />
          </div>
          <span className="flow-badge">کد پیگیری درخواست: {submittedApplication.id}</span>
          <h1 id="seller-success-heading">درخواست همکاری فروشندگی ثبت شد</h1>
          <p>
            درخواست فروشگاه <strong>{submittedApplication.storeName}</strong> در حوزه{' '}
            <strong>{categories.find((c) => c.id === submittedApplication.category)?.name}</strong> ({submittedApplication.city})
            به‌صورت آزمایشی ثبت شد.
          </p>
          <div className="success-actions">
            <button type="button" className="btn btn-primary" onClick={() => onNavigate({ type: 'catalog' })}>
              بازگشت به فروشگاه
            </button>
          </div>
        </section>
      ) : (
        <div className="seller-layout">
          <div className="seller-intro">
            <span className="flow-badge">همکاری با پذیرندگان عرش تک</span>
            <h1>فروشنده شوید و با پشتوانه اعتبار بفروشید</h1>
            <p>
              فروشگاه‌ها، تامین‌کنندگان تجهیزات ساختمانی، گالری‌های مبلمان و کلینیک‌های زیبایی و درمانی می‌توانند از
              بستر فروش نقدی و اعتباری عرش تک استفاده کنند.
            </p>
            <ul className="seller-benefits">
              <li>نمایش شفاف شرایط نقدی و اقساطی روی کالاهای فروشگاه شما</li>
              <li>تسویه ساختاریافته از طریق بانک‌ها و اعتباردهندگان همکار</li>
              <li>مدیریت سفارش‌ها و پیگیری یکپارچه در پنل پذیرنده (در نسخه نهایی)</li>
            </ul>
          </div>

          <section className="auth-card" aria-labelledby="seller-form-heading">
            <div className="auth-card-head">
              <Store size={24} aria-hidden="true" />
              <div>
                <h2 id="seller-form-heading">فرم درخواست آزمایشی فروشندگی</h2>
                <p>اطلاعات زیر صرفاً برای تست رابط کاربری ثبت می‌شود.</p>
              </div>
            </div>

            <form className="form-stack" onSubmit={handleSubmit} noValidate>
              <label className="form-field">
                <span>نام فروشگاه یا کلینیک</span>
                <input
                  id="seller-store-name"
                  name="storeName"
                  type="text"
                  autoComplete="organization"
                  value={storeName}
                  placeholder="مثلاً گالری دیجیتال پارس"
                  onChange={(e) => {
                    setStoreName(e.target.value);
                    if (error) setError('');
                  }}
                />
              </label>

              <div className="two-col-fields">
                <label className="form-field">
                  <span>شماره موبایل تماس</span>
                  <input
                    id="seller-phone"
                    name="phone"
                    type="tel"
                    dir="ltr"
                    autoComplete="tel-national"
                    value={phone}
                    placeholder="09123456789"
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (error) setError('');
                    }}
                  />
                </label>

                <label className="form-field">
                  <span>شهر فعالیت</span>
                  <input
                    id="seller-city"
                    name="city"
                    type="text"
                    autoComplete="address-level2"
                    value={city}
                    placeholder="تهران"
                    onChange={(e) => {
                      setCity(e.target.value);
                      if (error) setError('');
                    }}
                  />
                </label>
              </div>

              <label className="form-field">
                <span>حوزه فعالیت</span>
                <select value={category} onChange={(e) => setCategory(e.target.value as CategoryId)}>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-field">
                <span>برآورد فروش ماهانه (نمونه)</span>
                <select value={monthlyVolume} onChange={(e) => setMonthlyVolume(e.target.value)}>
                  <option>زیر ۱۰۰ میلیون تومان</option>
                  <option>۱۰۰ تا ۵۰۰ میلیون تومان</option>
                  <option>۵۰۰ میلیون تا ۲ میلیارد تومان</option>
                  <option>بیش از ۲ میلیارد تومان</option>
                </select>
              </label>

              {error && (
                <p className="field-error" role="alert">
                  {error}
                </p>
              )}

              <button type="submit" className="btn btn-primary btn-lg full-width" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 size={18} className="spin-icon" aria-hidden="true" />
                    در حال ثبت درخواست...
                  </>
                ) : (
                  <>
                    ثبت درخواست آزمایشی همکاری
                    <ArrowLeft size={18} aria-hidden="true" />
                  </>
                )}
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
