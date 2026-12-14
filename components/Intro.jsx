'use client';
import { useEffect, useRef, useState } from 'react';
import { asset } from '../lib/links.js';
import { sound } from '../lib/sound.js';

// "Tap to enter", like aotpcafe.com. Opens as a circle from where you tapped,
// then drops the Crew into the hero. Shown once per browser session.
export default function Intro() {
  const [state, setState] = useState('hidden'); // hidden | shown | leaving
  const btn = useRef(null);
  const veil = useRef(null);

  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem('aotp-entered') === '1'; } catch {}
    if (!seen) { setState('shown'); document.documentElement.classList.add('intro-open'); }
  }, []);
  useEffect(() => { if (state === 'shown') btn.current?.focus(); }, [state]);

  const enter = (withSound, e) => {
    if (withSound && !sound.on) sound.toggle();
    try { sessionStorage.setItem('aotp-entered', '1'); } catch {}
    const x = e?.clientX ?? innerWidth / 2, y = e?.clientY ?? innerHeight / 2;
    veil.current?.style.setProperty('--cx', `${x}px`);
    veil.current?.style.setProperty('--cy', `${y}px`);
    setState('leaving');
    document.documentElement.classList.remove('intro-open');
    window.dispatchEvent(new Event('aotp:enter'));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => setState('hidden'), reduced ? 0 : 900);
  };

  useEffect(() => {
    if (state !== 'shown') return;
    const key = (e) => { if (e.key === 'Escape') enter(false); };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  if (state === 'hidden') return null;
  return (
    <div className={`gate ${state}`} ref={veil} role="dialog" aria-modal="true" aria-label="Enter AOTP Café">
      <div className="intro-in">
        <div className="intro-logo" role="img" aria-label="AOTP Café" />
        <p className="intro-line">Events + catering. Your people, our cups.</p>
        <div className="intro-crew" aria-hidden="true">
          {['raury', 'cottyn', 'whyspr'].map((c, i) => (
            <span key={c} className="px" style={{ '--m': `url(${asset(`/aotp/px-${c}.png`)})`, animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
        <button ref={btn} type="button" className="intro-go" onClick={(e) => enter(true, e)} data-cursor="Pull up" data-cursor-kind="go">
          <span className="star" aria-hidden="true">★</span> Tap to enter <small>sound on</small>
        </button>
        <button type="button" className="intro-quiet" onClick={(e) => enter(false, e)}>Enter quietly</button>
      </div>
    </div>
  );
}
