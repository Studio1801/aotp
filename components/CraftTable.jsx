'use client';
import { useEffect, useRef, useState } from 'react';
import { asset } from '../lib/links.js';
import { sound } from '../lib/sound.js';
import Split from './Split.jsx';

// "Bead it before you book it": type a name, add Crew charms, and the bracelet
// swings on its string. Tap a bead to pop it off. It rides into the request.
const CHARMS = [
  { c: 'raury', label: 'Raury charm' },
  { c: 'cottyn', label: 'Cottyn charm' },
  { c: 'whyspr', label: 'Whyspr charm' },
  { c: 'star', label: 'Star bead' },
];
const PALETTES = [
  ['#fff7f8', '#ffc7cf', '#1a1114'],
  ['#1a1114', '#ff9fb2', '#fff7f8'],
  ['#f08a2c', '#fff7f8', '#ffc7cf'],
];
const MAX = 16;
let uid = 0;

export function beadsToText(beads) {
  return beads.map((b) => (b.t === 'l' ? b.c : b.c === 'star' ? '★' : `(${b.c})`)).join('');
}

export default function CraftTable({ onSave, saved }) {
  const [name, setName] = useState('');
  const [charms, setCharms] = useState([{ id: ++uid, t: 'c', c: 'star' }]);
  const [pal, setPal] = useState(0);
  const area = useRef(null);
  const beadEls = useRef({});
  const spring = useRef({ x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 });

  // Letters come from the name; charms get appended after them.
  const letters = [...name.toUpperCase().replace(/[^A-Z0-9 ]/g, '')].filter((c) => c !== ' ').slice(0, MAX).map((c, i) => ({ id: `l${i}${c}`, t: 'l', c }));
  const beads = [...letters, ...charms].slice(0, MAX);
  const beadsRef = useRef(beads);
  beadsRef.current = beads;

  const addCharm = (c) => {
    if (beads.length >= MAX) return;
    setCharms((x) => [...x, { id: ++uid, t: 'c', c }]);
    spring.current.vy += 9;
    sound.play('pop');
  };
  const remove = (b) => {
    if (b.t === 'l') {
      const idx = letters.findIndex((l) => l.id === b.id);
      const raw = [...name.toUpperCase().replace(/[^A-Z0-9 ]/g, '')].filter((c) => c !== ' ');
      raw.splice(idx, 1);
      setName(raw.join(''));
    } else setCharms((x) => x.filter((k) => k.id !== b.id));
    spring.current.vy -= 6;
    sound.play('tick');
  };

  // The string is a quadratic curve whose sag point follows a spring
  // (pulled by the pointer). Beads sit along it and lean with its slope.
  useEffect(() => {
    const el = area.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, last = performance.now();
    const S = spring.current;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      S.tx = ((e.clientX - r.left) / r.width - 0.5) * 120;
      S.ty = ((e.clientY - r.top) / r.height - 0.5) * 50;
    };
    const leave = () => { S.tx = 0; S.ty = 0; };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    const path = el.querySelector('path');
    const draw = (t) => {
      const dt = Math.min(2, (t - last) / 16.67); last = t;
      if (!reduced) {
        S.vx += (S.tx - S.x) * 0.06 * dt; S.vy += (S.ty - S.y) * 0.06 * dt;
        S.vx *= Math.pow(0.88, dt); S.vy *= Math.pow(0.88, dt);
        S.x += S.vx * dt; S.y += S.vy * dt;
      }
      const W = el.clientWidth, H = el.clientHeight;
      const x0 = 28, y0 = H * 0.22, x2 = W - 28, y2 = H * 0.22;
      const cx = W / 2 + S.x, cy = H * 0.95 + S.y;
      path.setAttribute('d', `M${x0},${y0} Q${cx},${cy} ${x2},${y2}`);
      const list = beadsRef.current, n = list.length;
      const L = (x2 - x0) * 1.25;
      const size = Math.min(56, Math.max(22, (L * 0.86) / Math.max(n, 6)));
      const stepT = Math.min(0.9 / Math.max(1, n - 1), (size * 1.04) / L);
      list.forEach((b, i) => {
        const node = beadEls.current[b.id];
        if (!node) return;
        const u = n === 1 ? 0.5 : 0.5 + (i - (n - 1) / 2) * stepT;
        const tt = Math.max(0.06, Math.min(0.94, u));
        const px = (1 - tt) ** 2 * x0 + 2 * (1 - tt) * tt * cx + tt * tt * x2;
        const py = (1 - tt) ** 2 * y0 + 2 * (1 - tt) * tt * cy + tt * tt * y2;
        const dx = 2 * (1 - tt) * (cx - x0) + 2 * tt * (x2 - cx), dy = 2 * (1 - tt) * (cy - y0) + 2 * tt * (y2 - cy);
        const ang = Math.atan2(dy, dx) * 57.3;
        node.style.setProperty('--s', `${size}px`);
        node.style.transform = `translate3d(${(px - size / 2).toFixed(1)}px, ${(py - size / 2).toFixed(1)}px, 0) rotate(${(ang * 0.6).toFixed(1)}deg)`;
      });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, []);

  const [a, b2, c3] = PALETTES[pal];
  return (
    <section className="craftsec" id="craft-table" aria-label="Bead it before you book it">
      <div className="wrap cg">
        <div className="ct-copy rise">
          <span className="sticker">The craft table</span>
          <Split>Bead it <em>before you book it.</em></Split>
          <p>Beads, tees, sunglasses, polaroids, the stickers. The table is set before you walk in, and it travels to your party. Try a bracelet for the guest of honor.</p>
          <label className="f" htmlFor="beadname">Her name</label>
          <input id="beadname" className="in" maxLength={MAX} placeholder="Maya" value={name} onChange={(e) => { setName(e.target.value); if (e.target.value.length > name.length) { spring.current.vy += 5; sound.play('tick'); } }} autoComplete="off" />
          <div className="tray" role="group" aria-label="Add a charm">
            {CHARMS.map((k) => (
              <button key={k.c} type="button" onClick={() => addCharm(k.c)} aria-label={`Add ${k.label}`} data-cursor="String it" data-cursor-kind="pour">
                {k.c === 'star' ? <span className="starbead" aria-hidden="true">★</span> : <span className="px" style={{ '--m': `url(${asset(`/aotp/px-${k.c}.png`)})` }} aria-hidden="true" />}
              </button>
            ))}
          </div>
          <div className="ct-actions">
            <button type="button" className="btn" disabled={!beads.length} onClick={() => { onSave(beads); sound.play('chime'); document.getElementById('request')?.scrollIntoView({ behavior: 'smooth' }); }} data-cursor="Add it" data-cursor-kind="go">
              {saved ? 'Update my request' : 'Add it to my request'} <span className="ar" aria-hidden="true">→</span>
            </button>
            <button type="button" className="txt" onClick={() => setPal((p) => (p + 1) % PALETTES.length)}>Switch colors</button>
            <button type="button" className="txt" onClick={() => { setName(''); setCharms([]); }}>Clear</button>
          </div>
          <p className="cap">Concept toy. The crew makes the real pieces at the table.</p>
        </div>
        <div className="ct-string rise" ref={area} data-cursor="Swing it" data-cursor-kind="pour" style={{ '--a': a, '--b': b2, '--c': c3 }}>
          <svg aria-hidden="true"><path d="" fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" /></svg>
          {beads.map((bd, i) => (
            <button
              key={bd.id}
              type="button"
              className={`bead ${bd.t === 'l' ? 'letter' : `charm ${bd.c}`} k${i % 3}`}
              ref={(n) => { if (n) beadEls.current[bd.id] = n; else delete beadEls.current[bd.id]; }}
              onClick={() => remove(bd)}
              aria-label={`Remove ${bd.t === 'l' ? `letter ${bd.c}` : `${bd.c} charm`}`}
              data-cursor="Pop it"
              data-cursor-kind="grab"
            >
              <span className="bd-in">
                {bd.t === 'l' ? bd.c : bd.c === 'star' ? '★' : <span className="px" style={{ '--m': `url(${asset(`/aotp/px-${bd.c}.png`)})` }} />}
              </span>
            </button>
          ))}
          {!beads.length ? <p className="ct-empty">Type a name or tap a charm</p> : null}
          <span className="ct-count">{beads.length}/{MAX} beads</span>
        </div>
      </div>
    </section>
  );
}
