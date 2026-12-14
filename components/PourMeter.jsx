'use client';
import { useEffect, useRef } from 'react';

// A little cup in the corner that fills as you scroll. Tap it to jump to the request.
export default function PourMeter() {
  const ref = useRef(null);
  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        const p = max > 0 ? Math.min(1, scrollY / max) : 0;
        ref.current?.style.setProperty('--fill', p.toFixed(3));
        ref.current?.classList.toggle('full', p > 0.985);
      });
    };
    on();
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <a className="pourmeter" href="#request" ref={ref} aria-label="Jump to the request" data-cursor="Pour me one" data-cursor-kind="go">
      <svg viewBox="0 0 48 60" aria-hidden="true">
        <defs><clipPath id="cupclip"><path d="M8 14 H40 L36 56 H12 Z" /></clipPath></defs>
        <g clipPath="url(#cupclip)">
          <rect className="liq" x="0" y="0" width="48" height="60" />
          <path className="wave" d="M-48 0 Q-36 -4 -24 0 T0 0 T24 0 T48 0 T72 0 V60 H-48 Z" />
        </g>
        <path d="M8 14 H40 L36 56 H12 Z" fill="none" stroke="#1a1114" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="5" y="9" width="38" height="6" rx="3" fill="#1a1114" />
        <path d="M30 9 L34 1" stroke="#ff9fb2" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </a>
  );
}
