import { useEffect, useRef, useState } from 'react';
import anime from '../vendor/anime.es.js';

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Staggered entrance animation for above-the-fold hero elements.
 */
export function useStaggerEntrance<T extends HTMLElement>(triggerKey?: string) {
  const rootRef = useRef<T>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;
    const targets = [...root.querySelectorAll<HTMLElement>('[data-animate]')];
    if (!targets.length) return;

    const anim = anime({
      targets,
      opacity: [0, 1],
      translateY: [16, 0],
      duration: 520,
      delay: anime.stagger(65),
      easing: 'easeOutCubic',
    });

    return () => {
      anim.pause();
      targets.forEach((el) => {
        el.style.opacity = '';
        el.style.transform = '';
      });
    };
  }, [triggerKey]);

  return rootRef;
}

/**
 * Live scroll-triggered reveal for sections & product grids as the user scrolls down.
 */
export function useScrollReveal<T extends HTMLElement>(dependencyKey?: string) {
  const containerRef = useRef<T>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || prefersReducedMotion()) return;

    const elements = [...container.querySelectorAll<HTMLElement>('[data-reveal]')];
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleTargets: HTMLElement[] = [];
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            visibleTargets.push(el);
            observer.unobserve(el);
          }
        });

        if (visibleTargets.length > 0) {
          anime({
            targets: visibleTargets,
            opacity: [0, 1],
            translateY: [20, 0],
            duration: 500,
            delay: anime.stagger(55),
            easing: 'easeOutCubic',
          });
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    elements.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        // Already in initial viewport
        el.style.opacity = '1';
      } else {
        el.style.opacity = '0';
        observer.observe(el);
      }
    });

    return () => {
      observer.disconnect();
      elements.forEach((el) => {
        el.style.opacity = '';
        el.style.transform = '';
      });
    };
  }, [dependencyKey]);

  return containerRef;
}

/**
 * Smooth numeric interpolation for interactive cash/credit counters using Anime.js.
 */
export function useAnimatedNumber(target: number, duration = 420): number {
  const [display, setDisplay] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    if (prefersReducedMotion()) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }

    const proxy = { value: currentRef.current };
    const anim = anime({
      targets: proxy,
      value: target,
      round: 1,
      duration,
      easing: 'easeOutExpo',
      update: () => {
        currentRef.current = proxy.value;
        setDisplay(proxy.value);
      },
    });

    return () => {
      anim.pause();
      currentRef.current = target;
    };
  }, [target, duration]);

  return display;
}

/**
 * Subtle view transition reveal for route switches and multi-step panels.
 */
export function useViewReveal<T extends HTMLElement>(viewKey: string) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const anim = anime({
      targets: el,
      opacity: [0.35, 1],
      translateY: [10, 0],
      duration: 280,
      easing: 'easeOutCubic',
    });
    return () => {
      anim.pause();
      el.style.opacity = '';
      el.style.transform = '';
    };
  }, [viewKey]);

  return ref;
}

/**
 * Brief living pulse animation when a count/badge updates (e.g. cart counter).
 */
export function pulseElement(el: HTMLElement | null) {
  if (!el || prefersReducedMotion()) return;
  anime({
    targets: el,
    translateY: [-3, 0],
    opacity: [0.65, 1],
    duration: 280,
    easing: 'easeOutCubic',
  });
}
