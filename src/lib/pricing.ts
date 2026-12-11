import type { CartCreditSummary, CartLine, CreditPlan, InstallmentRow } from '../types/store';

export const DEMO_LENDER_NAME = 'بانک و اعتباردهنده نمونه همکار عرش تک';
export const DEMO_DEPOSIT_RATE = 0.25;
export const DEMO_INSTALLMENT_MONTHS = 4;
export const DEMO_FACILITY_FACTOR = 1.08;

export const numberFormat = new Intl.NumberFormat('fa-IR');

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

export function formatMoney(amount: number): string {
  return `${numberFormat.format(amount)} تومان`;
}

export function toLatinDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (char) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(char)))
    .replace(/[٠-٩]/g, (char) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(char)));
}

export function normalizePersian(input: string): string {
  return toLatinDigits(input)
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\u200c\s]+/g, ' ')
    .trim();
}

/**
 * Single source of truth for Arsh Tech cash-vs-credit breakdown.
 * Every UI surface (hero, product card, product detail, comparison, cart, checkout, and account)
 * reads from this function so displayed amounts never diverge.
 */
export function calculateCreditPlan(cashPrice: number): CreditPlan {
  const safePrice = Math.max(0, Math.round(cashPrice));
  const deposit = Math.round(safePrice * DEMO_DEPOSIT_RATE);
  const financedPrincipal = Math.max(0, safePrice - deposit);
  const installment =
    financedPrincipal > 0
      ? Math.ceil((financedPrincipal * DEMO_FACILITY_FACTOR) / DEMO_INSTALLMENT_MONTHS)
      : 0;
  const total = deposit + installment * DEMO_INSTALLMENT_MONTHS;
  const difference = Math.max(0, total - safePrice);

  return {
    cashPrice: safePrice,
    depositRate: DEMO_DEPOSIT_RATE,
    deposit,
    financedPrincipal,
    installment,
    months: DEMO_INSTALLMENT_MONTHS,
    total,
    difference,
    lenderName: DEMO_LENDER_NAME,
  };
}

export function evaluateCartCredit(lines: readonly CartLine[]): CartCreditSummary {
  const cashTotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const ineligibleProducts = lines
    .filter((line) => !line.product.credit || !line.product.available)
    .map((line) => line.product);
  const eligible = lines.length > 0 && ineligibleProducts.length === 0;

  return {
    eligible,
    cashTotal,
    plan: calculateCreditPlan(cashTotal),
    ineligibleProducts,
  };
}

export function buildDemoInstallmentSchedule(plan: CreditPlan): InstallmentRow[] {
  const monthLabels = ['ماه اول (نمونه)', 'ماه دوم (نمونه)', 'ماه سوم (نمونه)', 'ماه چهارم (نمونه)'];
  return Array.from({ length: plan.months }, (_, index) => ({
    number: index + 1,
    dueLabel: monthLabels[index] ?? `قسط ${formatNumber(index + 1)}`,
    amount: plan.installment,
    status: 'pending-demo',
  }));
}
