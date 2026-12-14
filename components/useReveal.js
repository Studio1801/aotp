'use client';
import { useEffect } from 'react';

// Adds .on to every .mask / .rise element as it scrolls into view.
export default function useReveal(deps = []) {
  useEffect(() => {
    const els = document.querySelectorAll('.mask:not(.on), .rise:not(.on)');
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('on')); return; }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }),
      { rootMargin: '0px 0px -10% 0px' }
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
