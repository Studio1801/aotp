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
  const wave = useRef(null);
  const svgRef = useRef(null);
  const floorRef = useRef(null);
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

  // The ribbon is the floor: sample its top edge so the plush and coins roll along the curve.
  useEffect(() => {
    const w = wave.current, svg = svgRef.current, hero = heroRef.current;
    if (!w || !svg || !hero) return;
    const L = w.getTotalLength(), N = 320, tab = [];
    // the floor is the ribbon's real top edge: the centre line pushed out along its normal by half the stroke
    const pts = []; for (let i = 0; i <= N; i++) { const pt = w.getPointAtLength((L * i) / N); pts.push([pt.x, pt.y]); }
    for (let i = 0; i <= N; i++) {
      const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(N, i + 1)], tx = bx - ax, ty = by - ay, l = Math.hypot(tx, ty) || 1;
      let nx = ty / l, ny = -tx / l; if (ny > 0) { nx = -nx; ny = -ny; }
      tab.push([pts[i][0] + nx * 32, pts[i][1] + ny * 32]);
    }
    tab.sort((p, q) => p[0] - q[0]);
    floorRef.current = (px) => {
      const k = svg.clientWidth / 1200;
      const x = Math.max(0, Math.min(1200, px / k));
      let lo = 0, hi = tab.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tab[m][0] < x) lo = m; else hi = m; }
      const [x0, y0] = tab[lo], [x1, y1] = tab[hi], t = x1 === x0 ? 0 : (x - x0) / (x1 - x0);
      return (hero.offsetHeight - svg.clientHeight + 2) + (y0 + (y1 - y0) * t) * k;
    };
    return () => { floorRef.current = null; };
  }, []);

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
      <PhysicsHero avoidRef={copyRef} floorRef={floorRef} />
      <div className="wrap copy"><div className="copyin" ref={copyRef}>
        <ReactiveHeadline lines={[{ text: 'Your people.' }, { text: 'Our cups.', italic: true }]} />
        <p className="sub">Showers, launches, girls' nights, brand days. Pick your way in and the crew writes back within two days. No deposit to put it in.</p>
        <div className="row">
          <a className="btn" href="#ways" data-cursor="Let's go" data-cursor-kind="go">Book an event <span className="ar" aria-hidden="true">→</span></a>
          <a className="txt" href="tel:+18135863085">In a hurry? (813) 586-3085</a>
        </div>
        <p className="hint-grab" aria-hidden="true">Psst. Grab the crew. Throw the drinks.</p>
      </div></div>
      <svg className="curve" ref={svgRef} viewBox="0 0 1200 225" aria-hidden="true">
        <path id="wave" ref={wave} d="M-60,120 C90,150 240,176 470,172 S900,110 1260,34" fill="none" style={{ stroke: 'var(--ink)' }} strokeWidth="64" />
        <text dy="13"><textPath ref={path} href="#wave">{LINE.repeat(4)}</textPath></text>
      </svg>
    </section>
  );
}
