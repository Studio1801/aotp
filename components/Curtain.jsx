'use client';
import { useEffect, useRef } from 'react';
import { asset } from '../lib/links.js';

// Page-to-page curtain: a pink panel sweeps up with the pixel crew running
// across, then lifts on the other side. Any link with data-curtain uses it.
export default function Curtain() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const reveal = () => { el.classList.remove('cover'); el.classList.add('lift'); setTimeout(() => el.classList.remove('lift'), 900); };
    let flag = false;
    try { flag = sessionStorage.getItem('aotp-curtain') === '1'; sessionStorage.removeItem('aotp-curtain'); } catch {}
    if (flag && !reduced) { el.classList.add('cover', 'instant'); requestAnimationFrame(() => { el.classList.remove('instant'); setTimeout(reveal, 120); }); }
    const click = (e) => {
      const a = e.target.closest?.('a[data-curtain]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || reduced) return;
      e.preventDefault();
      const href = a.getAttribute('href');
      el.classList.add('cover');
      setTimeout(() => {
        if (href.startsWith('#')) { location.hash = href; scrollTo(0, 0); setTimeout(reveal, 80); }
        else { try { sessionStorage.setItem('aotp-curtain', '1'); } catch {} location.href = href; }
      }, 620);
    };
    addEventListener('click', click);
    return () => removeEventListener('click', click);
  }, []);
  return (
    <div className="curtain" ref={ref} aria-hidden="true">
      <div className="run">
        {['raury', 'cottyn', 'whyspr'].map((c) => <span key={c} className="px" style={{ '--m': `url(${asset(`/aotp/px-${c}.png`)})` }} />)}
      </div>
      <b>Pull up.</b>
    </div>
  );
}
