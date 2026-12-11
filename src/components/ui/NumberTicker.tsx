import { useAnimatedNumber } from '../../lib/motion';
import { formatNumber } from '../../lib/pricing';

interface NumberTickerProps {
  value: number;
  suffix?: string;
  className?: string;
}

/**
 * Magic UI Pro-inspired animated counter using Anime.js with Persian numeral formatting.
 */
export function NumberTicker({ value, suffix = '', className = '' }: NumberTickerProps) {
  const animated = useAnimatedNumber(value);
  return (
    <span className={`tabular-nums ${className}`.trim()}>
      {formatNumber(animated)}
      {suffix ? ` ${suffix}` : ''}
    </span>
  );
}
