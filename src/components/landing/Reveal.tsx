/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ReactNode, useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: ReactNode;
  /** Stagger offset in seconds. */
  delay?: number;
  className?: string;
  /**
   * Never read — React strips `key` from props before a component sees them.
   * Declared only because this project has no @types/react installed, so the
   * usual `JSX.LibraryManagedAttributes` machinery that normally exempts
   * `key` from a component's prop-type check isn't available here.
   */
  key?: string | number;
}

/**
 * Reveals its children once, the first time they scroll into view.
 *
 * A plain IntersectionObserver + CSS transition rather than Motion: the
 * landing page is the app's eager, unsplit bundle (README's whole pitch is
 * that a first visit pays for it and nothing else), and Motion otherwise
 * lives entirely inside the lazy-loaded arena chunk. Pulling it in here for
 * two scroll reveals cost ~40kb gzip off the critical path for no reason —
 * `index.css`'s existing `prefers-reduced-motion` block already neutralizes
 * this transition globally, so there is nothing extra to wire up either.
 */
export function Reveal({ children, delay = 0, className = '' }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-[opacity,transform] duration-500 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      } ${className}`}
      style={{ transitionDelay: `${delay}s` }}
    >
      {children}
    </div>
  );
}

/** Same as {@link Reveal}, as a `<tr>` for the algorithm roster table. */
export function RevealRow({ children, delay = 0, className = '' }: RevealProps) {
  const ref = useRef<HTMLTableRowElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <tr
      ref={ref}
      className={`transition-[opacity,transform] duration-300 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2.5'
      } ${className}`}
      style={{ transitionDelay: `${delay}s` }}
    >
      {children}
    </tr>
  );
}
