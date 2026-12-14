'use client';
import { useEffect, useRef } from 'react';
import Scene from './Scene.jsx';
import { asset } from '../lib/links.js';
import usePrefersReducedMotion from './usePrefersReducedMotion.js';

const LINE = 'Pull up. We pour. ★ Your people. Our cups. ★ Showers, launches, girls’ nights, brand days. ★ ';

export default function Hero({ heroBg }) {
  const hero = useRef(null);
  const path = useRef(null);
  const reduced = usePrefersReducedMotion();

  // Cursor parallax for the plush trio
  useEffect(() => {
    if (reduced) return;
    const el = hero.current;
    let raf = 0;
    const move = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--mx', ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
        el.style.setProperty('--my', ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, [reduced]);

  // Curved marquee that speeds up while the page scrolls
  useEffect(() => {
    if (reduced) return;
    const tp = path.current;
    let unit = 0;
    try { unit = tp.getComputedTextLength() / 4; } catch { return; }
    let off = 0, last = 0, lastY = window.scrollY, boost = 0, raf = 0;
    const tick = (t) => {
      const dt = last ? Math.min(t - last, 50) : 16;
      last = t;
      const y = window.scrollY;
      boost = Math.min(boost * 0.92 + Math.abs(y - lastY) * 0.12, 5);
      lastY = y;
      off = (off + dt * 0.05 * (1 + boost)) % unit;
      tp.setAttribute('startOffset', String(-off));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  return (
    <section className="hero" id="top" ref={hero}>
      {heroBg ? <Scene id="hero-bg" available className="bg" eager /> : null}
      <div className="plush whyspr"><img src={asset('/aotp/whyspr.webp')} alt="" /></div>
      <div className="plush cottyn"><img src={asset('/aotp/cottyn.webp')} alt="" /></div>
      <div className="plush raury"><img src={asset('/aotp/raury.webp')} alt="Raury, Cottyn and Whyspr, the AOTP crew" /></div>
      <div className="wrap copy">
        <span className="sticker">Events + catering</span>
        <h1 style={{ marginTop: 18 }}>
          <span className="ln"><span>Your people.</span></span>
          <span className="ln"><span><em>Our cups.</em></span></span>
        </h1>
        <p className="sub">Showers, launches, girls' nights, brand days. Pick your way in and the crew writes back within two days. No deposit to put it in.</p>
        <div className="row">
          <a className="btn" href="#ways">Book an event <span className="ar" aria-hidden="true">→</span></a>
          <a className="txt" href="tel:+18135863085">In a hurry? (813) 586-3085</a>
        </div>
      </div>
      <svg className="curve" viewBox="0 0 1200 190" preserveAspectRatio="none" aria-hidden="true">
        <path id="wave" d="M-60,150 C180,40 430,30 640,110 S1030,190 1260,80" fill="none" stroke="#1a1114" strokeWidth="64" />
        <text dy="13"><textPath ref={path} href="#wave">{LINE.repeat(4)}</textPath></text>
      </svg>
    </section>
  );
}
