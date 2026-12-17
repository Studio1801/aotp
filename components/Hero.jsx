'use client';
import { useEffect, useRef } from 'react';
import Scene from './Scene.jsx';
import PhysicsHero from './PhysicsHero.jsx';
import ReactiveHeadline from './ReactiveHeadline.jsx';
import usePrefersReducedMotion from './usePrefersReducedMotion.js';
import { asset } from '../lib/links.js';

const LINE = 'Pull up. We pour. ★ Your people. Our cups. ★ Showers, launches, girls’ nights, brand days. ★ ';

export default function Hero({ heroBg }) {
  const path = useRef(null);
  const copyRef = useRef(null);
  const reduced = usePrefersReducedMotion();
  const heroRef = useRef(null);

  // Scroll-out choreography: the copy lifts, shrinks and fades as the hero leaves.
  useEffect(() => {
    if (reduced) return;
    const el = heroRef.current;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const p = Math.min(1, Math.max(0, scrollY / (el.offsetHeight * 0.85)));
        el.style.setProperty('--out', p.toFixed(3));
      });
    };
    on();
    addEventListener('scroll', on, { passive: true });
    return () => { removeEventListener('scroll', on); cancelAnimationFrame(raf); };
  }, [reduced]);

  // Curved marquee: speeds up with scroll velocity and follows scroll direction.
  useEffect(() => {
    if (reduced) return;
    const tp = path.current;
    let unit = 0;
    try { unit = tp.getComputedTextLength() / 4; } catch { return; }
    if (!unit) return;
    let off = 0, last = 0, lastY = window.scrollY, boost = 0, dir = 1, raf = 0;
    const tick = (t) => {
      const dt = last ? Math.min(t - last, 50) : 16;
      last = t;
      const y = window.scrollY, dy = y - lastY;
      if (Math.abs(dy) > 0.5) dir = dy > 0 ? 1 : -1;
      boost = Math.min(boost * 0.9 + Math.abs(dy) * 0.14, 7);
      lastY = y;
      off = (((off + dt * 0.05 * (1 + boost) * dir) % unit) + unit) % unit;
      tp.setAttribute('startOffset', String(-off));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  return (
    <section className="hero" id="top" ref={heroRef}>
      {heroBg ? <Scene id="hero-bg" available className="bg" eager /> : null}
      <figure className="hero-photo">
        <img src={asset('/aotp/catering-bar.jpg')} alt="The AOTP catering bar: coupe glasses with pink star drinks under the neon logo" />
        <figcaption>The bar, set for a takeover</figcaption>
      </figure>
      <PhysicsHero avoidRef={copyRef} />
      <div className="wrap copy"><div className="copyin" ref={copyRef}>
        <ReactiveHeadline lines={[{ text: 'Your people.' }, { text: 'Our cups.', italic: true }]} />
        <p className="sub">Showers, launches, girls' nights, brand days. Pick your way in and the crew writes back within two days. No deposit to put it in.</p>
        <div className="row">
          <a className="btn" href="#ways" data-cursor="Let's go" data-cursor-kind="go">Book an event <span className="ar" aria-hidden="true">→</span></a>
          <a className="txt" href="tel:+18135863085">In a hurry? (813) 586-3085</a>
        </div>
        <p className="hint-grab" aria-hidden="true">Psst. Grab the crew. Throw the drinks. Scroll to shake.</p>
      </div></div>
      <svg className="curve" viewBox="0 0 1200 190" preserveAspectRatio="none" aria-hidden="true">
        <path id="wave" d="M-60,150 C180,40 430,30 640,110 S1030,190 1260,80" fill="none" style={{ stroke: 'var(--ink)' }} strokeWidth="64" />
        <text dy="13"><textPath ref={path} href="#wave">{LINE.repeat(4)}</textPath></text>
      </svg>
    </section>
  );
}
