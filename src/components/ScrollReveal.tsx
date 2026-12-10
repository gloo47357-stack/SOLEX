import { ReactNode, useEffect, useRef, useState } from 'react';

export type RevealDirection = 'up' | 'left' | 'right' | 'none';

interface ScrollRevealProps {
  children: ReactNode;
  direction?: RevealDirection;
  delay?: number;
  className?: string;
  threshold?: number;
}

export function ScrollReveal({
  children,
  direction = 'up',
  delay = 0,
  className = '',
  threshold = 0.08,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold,
        rootMargin: '0px 0px -36px 0px',
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, visible]);

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => setSettled(true), 760 + delay);
    return () => window.clearTimeout(timer);
  }, [visible, delay]);

  const hiddenTransform =
    direction === 'up'
      ? 'translate3d(0, 22px, 0)'
      : direction === 'left'
      ? 'translate3d(22px, 0, 0)'
      : direction === 'right'
      ? 'translate3d(-22px, 0, 0)'
      : 'translate3d(0, 0, 0)';

  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0)' : hiddenTransform,
        transitionDelay: visible ? `${delay}ms` : '0ms',
      }}
      className={`solex-reveal ${settled ? 'solex-reveal-settled' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
