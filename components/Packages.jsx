'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Scene from './Scene.jsx';
import { PACKAGES } from '../lib/data.js';
import usePrefersReducedMotion from './usePrefersReducedMotion.js';
import { asset } from '../lib/links.js';
import Split from './Split.jsx';

// Scenes lean toward the cursor (images get their own tilt, buttons do not).
const tilt = (e) => {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget, r = el.getBoundingClientRect();
  el.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width) - 0.5) * 10}deg`);
  el.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 8}deg`);
  el.style.setProperty('--gx', `${((e.clientX - r.left) / r.width) * 100}%`);
};
const untilt = (e) => { const s = e.currentTarget.style; s.setProperty('--ry', '0deg'); s.setProperty('--rx', '0deg'); };

const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const ICON = { pull: 'px-raury', cart: 'px-cottyn', room: 'px-cottyn', act: 'px-whyspr', drop: 'px-whyspr' };

// Pinned section: vertical scroll drives the package scenes sideways.
export default function Packages({ gen, onPick }) {
  const outer = useRef(null);
  const track = useRef(null);
  const bar = useRef(null);
  const reduced = usePrefersReducedMotion();
  const [h, setH] = useState(null);

  useIso(() => {
    if (reduced) { setH(null); return; }
    const measure = () => {
      const t = track.current;
      setH(t.scrollWidth - window.innerWidth + window.innerHeight);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [reduced]);

  useEffect(() => {
    if (reduced || h == null) { if (track.current) track.current.style.transform = ''; return; }
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const o = outer.current, t = track.current;
        const span = o.offsetHeight - window.innerHeight;
        const p = Math.min(1, Math.max(0, -o.getBoundingClientRect().top / (span || 1)));
        t.style.transform = `translate3d(${(-p * (t.scrollWidth - window.innerWidth)).toFixed(1)}px,0,0)`;
        bar.current.style.setProperty('--p', p.toFixed(3));
      });
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => { window.removeEventListener('scroll', on); cancelAnimationFrame(raf); };
  }, [h, reduced]);

  return (
    <section className={`ways${reduced ? ' static' : ''}`} id="ways" ref={outer} style={h ? { height: h } : undefined} aria-label="Pick your way in">
      <div className="pin">
        <div className="track" ref={track}>
          <div className="intro">
            <span className="sticker" style={{ alignSelf: 'flex-start' }}>Five ways in</span>
            <Split>Pick your <em>way in</em></Split>
            <p>Every way in gets a real reply from the crew. Tap one and the request starts with it picked.</p>
            <span className="hint" aria-hidden="true">Keep scrolling, we're on the Highway <span>→</span></span>
          </div>
          {PACKAGES.map((p) => (
            <button
              key={p.id}
              type="button"
              className="pkg"
              data-cursor="Start here"
              data-cursor-kind="go"
              onClick={() => onPick(p.id)}
              onPointerMove={tilt}
              onPointerLeave={untilt}
              aria-label={`${p.name}, ${p.sub}, ${p.price}. Start a request`}
            >
              <Scene id={p.scene} available={gen[p.scene]} icon={ICON[p.id]} />
              <span className="sticker price">{p.price}</span>
              <span className="pick" aria-hidden="true">Start<br />here</span>
              <span className="cap">
                <span className="nm">{p.name}</span>
                <span className="sub">{p.sub}</span>
                <span className="ds">{p.desc}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="highway" ref={bar} aria-hidden="true">
          <div className="road"><i /></div>
          <div className="riders">
            <span className="px" style={{ '--m': `url(${asset('/aotp/px-raury.png')})` }} />
            <span className="px" style={{ '--m': `url(${asset('/aotp/px-cottyn.png')})` }} />
            <span className="px" style={{ '--m': `url(${asset('/aotp/px-whyspr.png')})` }} />
          </div>
          <span className="exit">Exit: your event</span>
        </div>
      </div>
    </section>
  );
}
