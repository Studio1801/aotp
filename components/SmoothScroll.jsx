'use client';
import { useEffect } from 'react';

// Weighted, inertial wheel scrolling (Lenis-style) on desktop. Native scroll
// positions stay real, so sticky and pinned sections keep working. Also
// publishes scroll velocity as --vel for subtle skew on a few blocks.
export default function SmoothScroll() {
  useEffect(() => {
    const fine = matchMedia('(pointer: fine)').matches;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;
    let target = scrollY, cur = scrollY, raf = 0, ours = false, lastY = scrollY, vel = 0;
    const max = () => root.scrollHeight - innerHeight;
    const scrollable = (el) => {
      for (let n = el; n && n !== document.body; n = n.parentElement) {
        if (n.matches?.('textarea, select, .kanban, .daystrip, .drawer, .filters, [data-native-scroll]')) return true;
        const s = getComputedStyle(n);
        if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 2) return true;
      }
      return false;
    };
    const wheel = (e) => {
      if (e.ctrlKey || e.defaultPrevented || document.documentElement.classList.contains('intro-open') || scrollable(e.target)) return;
      e.preventDefault();
      const d = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
      target = Math.max(0, Math.min(max(), target + d));
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const loop = () => {
      cur += (target - cur) * 0.11;
      if (Math.abs(target - cur) < 0.4) cur = target;
      ours = true;
      window.scrollTo({ top: cur, behavior: 'instant' });
      raf = cur === target ? 0 : requestAnimationFrame(loop);
    };
    const sync = () => {
      if (!ours) { target = cur = scrollY; }
      ours = false;
    };
    // velocity for skew
    let vraf = 0;
    const vtick = () => {
      const y = scrollY;
      vel += ((y - lastY) - vel) * 0.2;
      lastY = y;
      root.style.setProperty('--vel', Math.max(-60, Math.min(60, vel)).toFixed(2));
      vraf = requestAnimationFrame(vtick);
    };
    if (!reduced) vraf = requestAnimationFrame(vtick);
    if (fine && !reduced) {
      addEventListener('wheel', wheel, { passive: false });
      addEventListener('scroll', sync, { passive: true });
      root.classList.add('smooth');
    }
    // anchor links glide too
    const click = (e) => {
      const a = e.target.closest?.('a[href*="#"]');
      if (!a || a.target || e.metaKey || e.ctrlKey) return;
      const url = new URL(a.href, location.href);
      if (url.pathname !== location.pathname || !url.hash || url.hash === '#board') return;
      const el = document.getElementById(url.hash.slice(1));
      if (!el || !fine || reduced) return;
      e.preventDefault();
      target = Math.max(0, Math.min(max(), el.getBoundingClientRect().top + scrollY - 70));
      if (!raf) raf = requestAnimationFrame(loop);
      history.replaceState(null, '', url.hash);
    };
    addEventListener('click', click);
    return () => {
      removeEventListener('wheel', wheel); removeEventListener('scroll', sync); removeEventListener('click', click);
      cancelAnimationFrame(raf); cancelAnimationFrame(vraf); root.classList.remove('smooth');
    };
  }, []);
  return null;
}
