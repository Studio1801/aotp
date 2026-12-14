'use client';
import { useEffect, useRef } from 'react';

// Each letter swells in weight and softness as the cursor gets near,
// using Fraunces' variable wght and SOFT axes. Static under reduced motion.
export default function ReactiveHeadline({ lines, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const root = ref.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const letters = [...root.querySelectorAll('.ch')];
    let rects = [], px = -9999, py = -9999, raf = 0, dirty = true;
    const measure = () => { rects = letters.map((l) => { const r = l.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); };
    const paint = () => {
      raf = 0;
      if (dirty) { measure(); dirty = false; }
      const R = Math.max(220, innerWidth * 0.22);
      letters.forEach((l, i) => {
        const [cx, cy] = rects[i];
        const d = Math.hypot(px - cx, py - cy);
        const k = Math.max(0, 1 - d / R);
        const e = k * k * (3 - 2 * k);
        const it = l.dataset.it === '1';
        const w = it ? 300 + e * 500 : 700 + e * 200;
        const s = Math.round(e * 100);
        l.style.fontVariationSettings = `'wght' ${w.toFixed(0)}, 'SOFT' ${s}, 'WONK' ${it ? 1 : 0}, 'opsz' 72`;
        l.style.transform = e > 0.02 ? `translateY(${(-e * 0.06).toFixed(3)}em)` : '';
      });
    };
    const on = (e) => { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(paint); };
    const invalidate = () => { dirty = true; };
    window.addEventListener('pointermove', on, { passive: true });
    window.addEventListener('scroll', invalidate, { passive: true });
    window.addEventListener('resize', invalidate);
    return () => {
      window.removeEventListener('pointermove', on);
      window.removeEventListener('scroll', invalidate);
      window.removeEventListener('resize', invalidate);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <h1 ref={ref} className={`react-h ${className}`} aria-label={lines.map((l) => l.text).join(' ')}>
      {lines.map((ln, li) => (
        <span className="ln" key={li} aria-hidden="true">
          <span style={{ animationDelay: `${li * 0.14}s` }}>
            {ln.text.split(' ').map((word, wi, arr) => (
              <span className="wd" key={wi}>
                {[...word].map((c, ci) => (
                  <span className={`ch${ln.italic ? ' it' : ''}`} data-it={ln.italic ? '1' : '0'} key={ci}>{c}</span>
                ))}
                {wi < arr.length - 1 ? ' ' : null}
              </span>
            ))}
          </span>
        </span>
      ))}
    </h1>
  );
}
