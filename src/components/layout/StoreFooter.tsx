import { BadgeCheck, Mail, MessageSquare, PhoneCall, Store } from 'lucide-react';
import type { RouteView } from '../../types/store';
import logo from '../../../arsh-logo.svg';

interface StoreFooterProps {
  onNavigate: (view: RouteView) => void;
}

export function StoreFooter({ onNavigate }: StoreFooterProps) {
  return (
    <footer className="site-footer">
      <div className="container footer-layout">
        <div className="footer-brand-col">
          <img src={logo} alt="عرش تک" width={132} height={44} />
          <p>
            پلتفرم هوشمند فروشگاه و اعتباردهی عرش تک؛ مقایسه شفاف خرید نقدی و اقساطی در ۵ حوزه کالا و خدمات.
          </p>
          <span className="demo-seal">
            <BadgeCheck size={16} aria-hidden="true" />
            نمونه تعاملی UI/UX · پرداخت و پیامک آزمایشی است
          </span>
        </div>

        <div className="footer-col">
          <h2>خرید و راهنما</h2>
          <ul>
            <li>
              <button type="button" onClick={() => onNavigate({ type: 'guide' })}>
                راهنمای دریافت و استفاده از اعتبار
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ type: 'info', topic: 'shipping' })}>
                شرایط ارسال، پرداخت و مرجوعی
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ type: 'info', topic: 'rules' })}>
                قوانین و مقررات استفاده از اعتبار
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ type: 'compare' })}>
                جدول مقایسه کالاها
              </button>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h2>عرش تک و همکاری</h2>
          <ul>
            <li>
              <button type="button" onClick={() => onNavigate({ type: 'info', topic: 'about' })}>
                درباره عرش تک
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ type: 'info', topic: 'support' })}>
                پشتیبانی و راه‌های ارتباطی
              </button>
            </li>
            <li>
              <button type="button" className="is-accent" onClick={() => onNavigate({ type: 'seller' })}>
                <Store size={15} aria-hidden="true" />
                فروشنده شوید (ثبت درخواست همکاری)
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ type: 'info', topic: 'social' })}>
                شبکه‌های اجتماعی
              </button>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h2>پشتیبانی دمو</h2>
          <div className="footer-contact-list">
            <span>
              <PhoneCall size={15} aria-hidden="true" />
              شماره ورود آزمایشی: <bdi dir="ltr">09123456789</bdi>
            </span>
            <span>
              <MessageSquare size={15} aria-hidden="true" />
              کد تایید دمو: <strong className="tabular-nums">۱۲۳۴</strong>
            </span>
            <span>
              <Mail size={15} aria-hidden="true" />
              دامنه مرجع: <bdi dir="ltr">www.arshtech.org</bdi>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
