import type { PointerEvent, ReactNode } from 'react';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
}

/**
 * React Bits-inspired pointer-tracking spotlight card adapted for Arsh Tech's indigo/gold palette.
 */
export function SpotlightCard({ children, className = '' }: SpotlightCardProps) {
  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  }

  return (
    <article className={`spotlight-card ${className}`.trim()} onPointerMove={handlePointerMove}>
      {children}
    </article>
  );
}
