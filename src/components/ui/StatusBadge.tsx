import { CreditCard, PackageX, Sparkles, Wallet } from 'lucide-react';
import type { Product } from '../../types/store';

interface StatusBadgesProps {
  product: Pick<Product, 'available' | 'credit' | 'offer' | 'offerLabel'>;
  compact?: boolean;
}

/**
 * Restrained, high-clarity status hierarchy:
 * - Compact (cards): single clean inline payment-capability indicator + optional gold offer accent (no 3-pill stack).
 * - Full (detail page): explicit availability + credit eligibility + special offer.
 */
export function StatusBadges({ product, compact = false }: StatusBadgesProps) {
  if (compact) {
    return (
      <div className="status-inline">
        {!product.available ? (
          <span className="status-dot is-unavailable">
            <PackageX size={13} aria-hidden="true" />
            ناموجود
          </span>
        ) : product.credit ? (
          <span className="status-dot is-credit">
            <CreditCard size={13} aria-hidden="true" />
            خرید اعتباری
          </span>
        ) : (
          <span className="status-dot is-cash">
            <Wallet size={13} aria-hidden="true" />
            فقط نقدی
          </span>
        )}

        {product.offer && product.available && (
          <span className="offer-inline-tag">
            <Sparkles size={12} aria-hidden="true" />
            {product.offerLabel ?? 'پیشنهاد ویژه'}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="status-cluster">
      <span className={`badge-stock ${product.available ? 'is-available' : 'is-unavailable'}`}>
        {product.available ? 'موجود در انبار' : 'ناموجود'}
      </span>

      {product.available && (
        <span className={`badge-payment ${product.credit ? 'is-credit' : 'is-cash-only'}`}>
          {product.credit ? (
            <>
              <CreditCard size={13} aria-hidden="true" />
              مشمول خرید اعتباری
            </>
          ) : (
            <>
              <Wallet size={13} aria-hidden="true" />
              فقط خرید نقدی
            </>
          )}
        </span>
      )}

      {product.offer && product.available && (
        <span className="badge-offer">
          <Sparkles size={13} aria-hidden="true" />
          {product.offerLabel ?? 'پیشنهاد ویژه'}
        </span>
      )}
    </div>
  );
}
