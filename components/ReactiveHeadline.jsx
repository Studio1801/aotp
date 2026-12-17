'use client';
import { useEffect, useRef } from 'react';

// Blackletter letters lift and lean toward the cursor; the script line moves
// as whole words so its joins stay intact. Static under reduced motion.
export default function ReactiveHeadline({ lines, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const root = ref.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const items = [...root.querySelectorAll('.ch, .scw')];
    let rects = [], px = -9999, py = -9999, raf = 0, dirty = true;
    const measure = () => { rects = items.map((l) => { const r = l.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); };
    const paint = () => {
      raf = 0;
      if (dirty) { measure(); dirty = false; }
      const R = Math.max(200, innerWidth * 0.2);
      items.forEach((l, i) => {
        const [cx, cy] = rects[i];
        const dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy);
        const k = Math.max(0, 1 - d / R), e = k * k * (3 - 2 * k);
        if (e < 0.01) { l.style.transform = ''; l.style.color = ''; return; }
        const word = l.classList.contains('scw');
        l.style.transform = `translate(${(dx / (d || 1)) * e * (word ? 6 : 4)}px, ${-e * (word ? 10 : 16)}px) rotate(${(dx / R) * e * (word ? 4 : 10)}deg) scale(${1 + e * (word ? 0.04 : 0.08)})`;
        l.style.color = e > 0.55 ? 'var(--hot)' : '';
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
        <span className={`ln${ln.italic ? ' scr' : ''}`} key={li} aria-hidden="true">
          <span style={{ animationDelay: `${li * 0.14}s` }}>
            {ln.text.split(' ').map((word, wi, arr) => (
              <span className="wd" key={wi}>
                {ln.italic
                  ? <span className="scw">{word}</span>
                  : [...word].map((c, ci) => <span className="ch" key={ci}>{c}</span>)}
                {wi < arr.length - 1 ? ' ' : null}
              </span>
            ))}
          </span>
        </span>
      ))}
    </h1>
  );
}
