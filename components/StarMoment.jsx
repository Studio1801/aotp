'use client';
import { useEffect, useRef } from 'react';
import { asset } from '../lib/links.js';

// A full-bleed photo beat between the drinks strip and the event path.
// The photo drifts a little slower than the page.
export default function StarMoment() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        el.style.setProperty('--py', (p * -14).toFixed(2));
      });
    };
    on();
    addEventListener('scroll', on, { passive: true });
    return () => { removeEventListener('scroll', on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <section className="starmoment" ref={ref} aria-label="North Star szn">
      <img src={asset('/aotp/north-star.jpg')} alt="Raury, Cottyn and Whyspr in pink hats in the snow under the North Star, cups in hand" />
      <div className="sm-label rise">
        <p className="sm-big">Here while the star <em>is up.</em></p>
        <p className="sm-small">North Star szn: Mynt Condition, Snowball, Baby It&apos;s Cold Outside, Let It Go. On the cart too.</p>
      </div>
    </section>
  );
}
