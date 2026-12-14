'use client';
import { useEffect, useRef } from 'react';

// A follower cursor for fine pointers. Elements opt in with data-cursor="Label";
// data-cursor-kind picks the look (grab, go, pour). Native cursor stays usable.
export default function Cursor() {
  const dot = useRef(null);
  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;
    const el = dot.current;
    document.documentElement.classList.add('has-cursor');
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, raf = 0, shown = false;
    const move = (e) => {
      tx = e.clientX; ty = e.clientY;
      if (!shown) { shown = true; x = tx; y = ty; el.classList.add('on'); }
      const t = e.target.closest?.('[data-cursor]');
      const label = t ? t.getAttribute('data-cursor') : '';
      el.dataset.kind = t ? t.getAttribute('data-cursor-kind') || 'go' : '';
      if (el.firstChild.textContent !== label) el.firstChild.textContent = label;
      el.classList.toggle('big', !!label);
      el.classList.toggle('press', e.buttons === 1 && !!t);
    };
    const leave = () => { el.classList.remove('on'); shown = false; };
    const loop = () => {
      x += (tx - x) * 0.22; y += (ty - y) * 0.22;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', move, { passive: true });
    window.addEventListener('pointerup', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', move);
      window.removeEventListener('pointerup', move);
      document.removeEventListener('pointerleave', leave);
      document.documentElement.classList.remove('has-cursor');
    };
  }, []);
  return <div className="cursor" ref={dot} aria-hidden="true"><span /></div>;
}
