import { RefObject, useEffect } from 'react';

/**
 * Lightweight, scroll-hijack-free GPU parallax driver.
 * Updates CSS custom properties (--hero-y, --hero-p) directly on the container
 * inside requestAnimationFrame so scrolling stays native and triggers zero React re-renders.
 */
export function useHeroParallax(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === 'undefined') return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;
    let scheduled = false;

    const resetVars = () => {
      el.style.setProperty('--hero-y', '0px');
      el.style.setProperty('--hero-p', '0');
    };

    const applyParallax = () => {
      scheduled = false;
      if (mq.matches) {
        resetVars();
        return;
      }
      const height = Math.max(el.offsetHeight, 1);
      const scrollY = Math.max(0, Math.min(window.scrollY, height * 1.2));
      const progress = Math.max(0, Math.min(1, scrollY / height));
      el.style.setProperty('--hero-y', `${scrollY.toFixed(2)}px`);
      el.style.setProperty('--hero-p', progress.toFixed(4));
    };

    const onScrollOrResize = () => {
      if (scheduled || mq.matches) return;
      scheduled = true;
      rafId = window.requestAnimationFrame(applyParallax);
    };

    const onMotionChange = () => {
      if (mq.matches) {
        window.cancelAnimationFrame(rafId);
        scheduled = false;
        resetVars();
      } else {
        applyParallax();
      }
    };

    applyParallax();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    mq.addEventListener('change', onMotionChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      mq.removeEventListener('change', onMotionChange);
    };
  }, [containerRef]);
}
