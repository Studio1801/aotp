'use client';
import { useEffect, useRef } from 'react';
import { HOURS } from '../lib/data.js';

// "Watur is always free." fills with liquid as the footer scrolls in.
// Hovering pours faster.
export default function Footer() {
  const svg = useRef(null);
  useEffect(() => {
    const el = svg.current;
    const wave = el.querySelector('.fwave');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, x = 0, level = reduced ? 1 : 0, target = 0, hover = false, last = performance.now();
    const read = () => {
      const r = el.getBoundingClientRect();
      target = Math.max(0, Math.min(1, (innerHeight - r.top) / (r.height + innerHeight * 0.45)));
    };
    const enter = () => { hover = true; };
    const leave = () => { hover = false; };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    addEventListener('scroll', read, { passive: true });
    read();
    const tick = (t) => {
      const dt = Math.min(2, (t - last) / 16.67); last = t;
      const goal = hover ? Math.min(1, target + 0.35) : target;
      if (!reduced) level += (goal - level) * 0.04 * dt;
      x = (x + (hover ? 3 : 1.2) * dt) % 400;
      const y = 300 - level * 330;
      wave.setAttribute('transform', `translate(${-x} ${y.toFixed(1)})`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', read); el.removeEventListener('pointerenter', enter); el.removeEventListener('pointerleave', leave); };
  }, []);

  const words = (
    <>
      <text x="0" y="118">Watur is</text>
      <text x="0" y="262" className="it">always free.</text>
    </>
  );
  return (
    <footer className="ft">
      <div className="wrap">
        <div className="logo" role="img" aria-label="AOTP Café" />
        <svg ref={svg} className="pourtext" viewBox="0 0 1000 300" role="img" aria-label="Watur is always free." data-cursor="Pour it" data-cursor-kind="pour">
          <defs>
            <clipPath id="fwords">{words}</clipPath>
          </defs>
          <g className="outline" aria-hidden="true">{words}</g>
          <g clipPath="url(#fwords)" aria-hidden="true">
            <path className="fwave" d="M0 0 Q50 -16 100 0 T200 0 T300 0 T400 0 T500 0 T600 0 T700 0 T800 0 T900 0 T1000 0 T1100 0 T1200 0 T1300 0 T1400 0 V400 H0 Z" />
          </g>
        </svg>
        <div className="cols">
          <div><b>Visit</b><p>4725 N Nebraska Ave<br />Tampa, FL</p></div>
          <div><b>Hours</b><p>{HOURS.map((h) => <span key={h}>{h}<br /></span>)}</p></div>
          <div><b>Call or text</b><p>(813) 586-3085<br />jas@b-aotp.com<br />Instagram @b.aotp</p></div>
        </div>
        <div className="fine">
          <span>Scene images are concept visuals.</span>
          <span>Concept mockup by Studio 1801 for AOTP Café. Requests here don&apos;t send anywhere yet. © AOTP LLC</span>
        </div>
      </div>
    </footer>
  );
}
