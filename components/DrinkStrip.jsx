'use client';
import { useEffect, useRef } from 'react';
import { DRINKS } from '../lib/data.js';

// Drinks strip you can grab and fling. It coasts, then settles back to its cruise.
export default function DrinkStrip() {
  const track = useRef(null);
  useEffect(() => {
    const el = track.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let x = 0, v = -1.1, half = el.scrollWidth / 2, raf = 0, drag = null, last = performance.now();
    const cruise = -1.1;
    const down = (e) => {
      drag = { sx: e.clientX, x0: x, hist: [[e.clientX, performance.now()]] };
      el.setPointerCapture(e.pointerId); el.classList.add('held');
    };
    const move = (e) => {
      if (!drag) return;
      x = drag.x0 + (e.clientX - drag.sx);
      drag.hist.push([e.clientX, performance.now()]); if (drag.hist.length > 6) drag.hist.shift();
    };
    const up = () => {
      if (!drag) return;
      const h = drag.hist, [a, ta] = h[0], [b, tb] = h[h.length - 1];
      v = ((b - a) / Math.max(8, tb - ta)) * 16;
      drag = null; el.classList.remove('held');
    };
    const tick = (t) => {
      const dt = Math.min(2, (t - last) / 16.67); last = t;
      if (!drag) { v += (cruise - v) * 0.02 * dt; x += v * dt; }
      if (x <= -half) x += half; if (x > 0) x -= half;
      el.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      raf = requestAnimationFrame(tick);
    };
    const ro = new ResizeObserver(() => { half = el.scrollWidth / 2; });
    ro.observe(el);
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
  }, []);
  const row = DRINKS.map((d) => <span className="d" key={d.name}><b>{d.name}</b><i>{d.note}</i></span>);
  return (
    <section className="drinks" aria-label="Now pouring">
      <div className="lbl"><span>Now pouring at the café and on the cart. Grab the strip and fling it.</span><span>Any drink, 12 oz $7.10 or 16 oz $8.90</span></div>
      <div className="track js" ref={track} aria-hidden="true" data-cursor="Fling it" data-cursor-kind="grab">{row}{row}</div>
      <ul className="sr">{DRINKS.map((d) => <li key={d.name}>{d.name}: {d.note}</li>)}</ul>
    </section>
  );
}
