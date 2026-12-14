'use client';
import { useEffect, useState } from 'react';

// When someone starts a request and scrolls away, a pill offers the way back.
export default function ResumePill() {
  const [p, setP] = useState({ reached: 0, step: 0 });
  const [away, setAway] = useState(false);
  useEffect(() => {
    const on = (e) => setP(e.detail);
    addEventListener('aotp:progress', on);
    const el = document.getElementById('request');
    let io;
    if (el) { io = new IntersectionObserver(([en]) => setAway(!en.isIntersecting), { threshold: 0.05 }); io.observe(el); }
    return () => { removeEventListener('aotp:progress', on); io?.disconnect(); };
  }, []);
  const show = away && p.reached > 0 && p.step < 6;
  return (
    <a className={`resume${show ? ' on' : ''}`} href="#request" aria-hidden={!show} tabIndex={show ? 0 : -1} data-cursor="Finish it" data-cursor-kind="go">
      <span className="dots">{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} className={i < p.reached ? 'got' : ''} />)}</span>
      {p.reached}/6 stamps · Finish your request <span aria-hidden="true">→</span>
    </a>
  );
}
