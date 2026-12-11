import { calculateCreditPlan, formatMoney, formatNumber } from '../../lib/pricing';

interface CreditBreakdownTableProps {
  cashPrice: number;
  title?: string;
  showCashRow?: boolean;
}

/**
 * Shared breakdown component using the canonical calculateCreditPlan() helper.
 */
export function CreditBreakdownTable({
  cashPrice,
  title = 'جزئیات شفاف طرح اعتباری (نمونه)',
  showCashRow = false,
}: CreditBreakdownTableProps) {
  const plan = calculateCreditPlan(cashPrice);

  return (
    <div className="breakdown-card">
      <div className="breakdown-header">
        <strong>{title}</strong>
        <span>{plan.lenderName}</span>
      </div>
      <dl className="breakdown-list">
        {showCashRow && (
          <div>
            <dt>قیمت خرید نقدی</dt>
            <dd className="tabular-nums">{formatMoney(plan.cashPrice)}</dd>
          </div>
        )}
        <div>
          <dt>پیش‌پرداخت ({formatNumber(Math.round(plan.depositRate * 100))}٪)</dt>
          <dd className="tabular-nums">{formatMoney(plan.deposit)}</dd>
        </div>
        <div>
          <dt>مبلغ هر قسط ({formatNumber(plan.months)} قسط ماهانه)</dt>
          <dd className="tabular-nums">{formatMoney(plan.installment)}</dd>
        </div>
        <div className="is-highlight">
          <dt>هزینه کل در خرید اعتباری</dt>
          <dd className="tabular-nums">{formatMoney(plan.total)}</dd>
        </div>
        <div>
          <dt>اختلاف با خرید نقدی (هزینه تسهیلات نمونه)</dt>
          <dd className="tabular-nums is-diff">+{formatMoney(plan.difference)}</dd>
        </div>
      </dl>
    </div>
  );
}
