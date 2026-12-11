import { BadgeCheck, Mail, MessageSquare, PhoneCall, Store } from 'lucide-react';
import type { RouteView } from '../../types/store';
import { StoreLink } from '../ui/StoreLink';

interface StoreFooterProps {
  onNavigate: (view: RouteView) => void;
}

export function StoreFooter({ onNavigate }: StoreFooterProps) {
  return (
    <footer className="site-footer">
      <div className="container footer-layout">
        <div className="footer-brand-col">
          <img className="footer-wordmark" src="/arsh-logo.png" alt="عرش تک" width={715} height={182} loading="lazy" />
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
              <StoreLink to={{ type: 'guide' }} navigate={onNavigate}>
                راهنمای دریافت و استفاده از اعتبار
              </StoreLink>
            </li>
            <li>
              <StoreLink to={{ type: 'info', topic: 'shipping' }} navigate={onNavigate}>
                شرایط ارسال، پرداخت و مرجوعی
              </StoreLink>
            </li>
            <li>
              <StoreLink to={{ type: 'info', topic: 'rules' }} navigate={onNavigate}>
                قوانین و مقررات استفاده از اعتبار
              </StoreLink>
            </li>
            <li>
              <StoreLink to={{ type: 'compare' }} navigate={onNavigate}>
                جدول مقایسه کالاها
              </StoreLink>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h2>عرش تک و همکاری</h2>
          <ul>
            <li>
              <StoreLink to={{ type: 'info', topic: 'about' }} navigate={onNavigate}>
                درباره عرش تک
              </StoreLink>
            </li>
            <li>
              <StoreLink to={{ type: 'info', topic: 'support' }} navigate={onNavigate}>
                پشتیبانی و راه‌های ارتباطی
              </StoreLink>
            </li>
            <li>
              <StoreLink className="is-accent" to={{ type: 'seller' }} navigate={onNavigate}>
                <Store size={15} aria-hidden="true" />
                فروشنده شوید (ثبت درخواست همکاری)
              </StoreLink>
            </li>
            <li>
              <StoreLink to={{ type: 'info', topic: 'social' }} navigate={onNavigate}>
                شبکه‌های اجتماعی
              </StoreLink>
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
