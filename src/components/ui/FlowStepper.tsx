import { Check } from 'lucide-react';
import { formatNumber } from '../../lib/pricing';

export type PurchaseStepId = 'cart' | 'auth' | 'checkout' | 'success';

interface FlowStepperProps {
  activeStep: PurchaseStepId;
  title: string;
  summary: string;
  nextActionHint: string;
}

const STEPS: readonly { id: PurchaseStepId; label: string }[] = [
  { id: 'cart', label: 'سبد خرید' },
  { id: 'auth', label: 'ورود آزمایشی' },
  { id: 'checkout', label: 'روش پرداخت و نشانی' },
  { id: 'success', label: 'ثبت و پیگیری' },
];

/**
 * Picofy-inspired persistent multi-step journey header:
 * Always keeps the user oriented on where they are, what this step summarizes, and what comes next.
 */
export function FlowStepper({ activeStep, title, summary, nextActionHint }: FlowStepperProps) {
  const activeIndex = STEPS.findIndex((step) => step.id === activeStep);

  return (
    <section className="flow-banner" aria-label="مسیر خرید آزمایشی">
      <div className="flow-banner-top">
        <div>
          <span className="flow-badge">
            گام {formatNumber(activeIndex + 1)} از {formatNumber(STEPS.length)}
          </span>
          <h1>{title}</h1>
          <p className="flow-summary">{summary}</p>
        </div>
        <div className="flow-next-hint" aria-label="قدم بعدی">
          <span>قدم بعدی:</span>
          <strong>{nextActionHint}</strong>
        </div>
      </div>

      <ol className="stepper-track">
        {STEPS.map((step, index) => {
          const isDone = index < activeIndex || activeStep === 'success';
          const isCurrent = index === activeIndex && activeStep !== 'success';
          return (
            <li
              key={step.id}
              className={`stepper-item ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}`.trim()}
              aria-current={isCurrent ? 'step' : undefined}
            >
              <span className="stepper-node" aria-hidden="true">
                {isDone ? <Check size={14} strokeWidth={2.6} /> : formatNumber(index + 1)}
              </span>
              <span className="stepper-label">{step.label}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
