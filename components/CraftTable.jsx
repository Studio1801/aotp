'use client';
import { useEffect, useRef, useState } from 'react';
import { asset } from '../lib/links.js';
import { sound } from '../lib/sound.js';
import Split from './Split.jsx';
import { Figure } from './RoomScene.jsx';

// "Bead it before you book it": a top-down craft table. Her name goes on as
// letter cubes across the front of a bracelet loop; the tray has stars, hearts,
// pearls and Crew charms. Drag the loop to spin it; it swings back so the name
// faces you. Tap a bead to pop it off. It rides into the request.
const WELLS = [
  { c: 'star', label: 'Star beads' },
  { c: 'heart', label: 'Heart beads' },
  { c: 'pearl', label: 'Pearls' },
  { c: 'raury', label: 'Raury charms' },
  { c: 'cottyn', label: 'Cottyn charms' },
  { c: 'whyspr', label: 'Whyspr charms' },
];
const PALETTES = [
  { name: 'Pink room', a: '#fffaf7', b: '#ff4f86', c: '#1a1114', p: '#fff4f6' },
  { name: 'After dark', a: '#1a1114', b: '#1a1114', c: '#ffc7cf', p: '#3a2a30' },
  { name: 'Orange crush', a: '#fffaf7', b: '#f08a2c', c: '#1a1114', p: '#ffe2c4' },
];
const MAX = 16;
let uid = 0;

export function beadsToText(beads) {
  return beads.map((b) => (b.t === 'l' ? b.c : b.c === 'star' ? '★' : b.c === 'pearl' ? '·' : `(${b.c})`)).join('');
}

const HEART = 'M50,88 C20,66 4,48 8,28 C12,10 34,6 50,24 C66,6 88,10 92,28 C96,48 80,66 50,88 Z';

function BeadFace({ b }) {
  if (b.t === 'l') return <span className="bd-cube"><b>{b.c}</b></span>;
  if (b.c === 'star') return <span className="bd-star" />;
  if (b.c === 'heart') return <svg className="bd-heart" viewBox="0 0 100 100"><path d={HEART} /></svg>;
  if (b.c === 'pearl') return <span className="bd-pearl" />;
  return <svg className="bd-fig" viewBox="-9 -9.5 18 18"><Figure kind={{ raury: 0, cottyn: 1, whyspr: 2 }[b.c]} /></svg>;
}

export default function CraftTable({ onSave, saved }) {
  const [name, setName] = useState('');
  const [charms, setCharms] = useState([{ id: ++uid, t: 'c', c: 'star' }, { id: ++uid, t: 'c', c: 'heart' }]);
  const [pal, setPal] = useState(0);
  const mat = useRef(null);
  const loop = useRef(null);
  const beadEls = useRef({});
  const wells = useRef({});
  const spin = useRef({ rot: 0, v: 0, drag: null, idle: 0 });
  const born = useRef({}); // where a new bead flies in from

  const clean = [...name.toUpperCase().replace(/[^A-Z0-9]/g, '')].slice(0, MAX);
  const letters = clean.map((c, i) => ({ id: `l${i}${c}`, t: 'l', c }));
  // charms sit either side of the name: odd ones before, even ones after
  const before = charms.filter((_, i) => i % 2 === 1).reverse(), after = charms.filter((_, i) => i % 2 === 0);
  const beads = [...before, ...letters, ...after].slice(0, MAX);
  const beadsRef = useRef(beads);
  beadsRef.current = beads;

  const addCharm = (c) => {
    if (beads.length >= MAX) return;
    const id = ++uid;
    const w = wells.current[c], m = mat.current;
    if (w && m) { const wr = w.getBoundingClientRect(), mr = m.getBoundingClientRect(); born.current[id] = [wr.left - mr.left + wr.width / 2, wr.top - mr.top + wr.height / 2]; }
    setCharms((x) => [...x, { id, t: 'c', c }]);
    spin.current.idle = 0;
    sound.play('pop');
  };
  const remove = (b) => {
    if (b.t === 'l') {
      const idx = letters.findIndex((l) => l.id === b.id);
      const raw = [...clean]; raw.splice(idx, 1); setName(raw.join(''));
    } else setCharms((x) => x.filter((k) => k.id !== b.id));
    sound.play('tick');
  };

  useEffect(() => {
    const el = mat.current, lp = loop.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const S = spin.current, pos = {};
    let raf = 0, last = performance.now();
    const down = (e) => {
      if (e.target.closest('button, .ct-well')) return;
      S.drag = { x: e.clientX, rot: S.rot, t: performance.now(), lx: e.clientX };
      el.setPointerCapture?.(e.pointerId);
    };
    const move = (e) => {
      if (!S.drag) return;
      const W = el.clientWidth;
      const nr = S.drag.rot + ((e.clientX - S.drag.x) / W) * Math.PI * 1.6;
      S.v = nr - S.rot; S.rot = nr; S.idle = 0;
    };
    const up = () => { S.drag = null; };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);

    const tick = (t) => {
      const dt = Math.min(2, (t - last) / 16.67); last = t;
      const W = lp.clientWidth, H = lp.clientHeight;
      const cx = W / 2, cy = H * 0.54, rx = Math.min(W * (W < 600 ? 0.42 : 0.33), 250), ry = rx * 0.42;
      if (!S.drag) {
        S.rot += S.v * dt; S.v *= Math.pow(0.93, dt); S.idle += dt;
        if (S.idle > 50 || reduced) { // swing home so the name faces front
          const home = Math.round(S.rot / (Math.PI * 2)) * Math.PI * 2;
          S.v += (home - S.rot) * 0.012 * dt; S.v *= Math.pow(0.9, dt);
          if (reduced) S.rot = home;
        }
      }
      const list = beadsRef.current, n = list.length;
      let s = Math.max(24, Math.min(46, rx * 0.17));
      let gap = (s * 1.08) / rx;
      if (n * gap > Math.PI * 1.9) { gap = (Math.PI * 1.9) / n; s = Math.max(20, gap * rx / 1.08); }
      list.forEach((b, i) => {
        const node = beadEls.current[b.id];
        if (!node) return;
        const th = Math.PI / 2 + ((n - 1) / 2 - i) * gap + S.rot;
        const z = Math.sin(th); // 1 at the front, -1 at the back
        const k = 0.74 + 0.26 * (z + 1) / 2;
        const tx = cx + Math.cos(th) * rx, ty = cy + Math.sin(th) * ry;
        let p = pos[b.id];
        if (!p) {
          const from = born.current[b.id];
          const lr = lp.getBoundingClientRect(), mr = el.getBoundingClientRect();
          p = pos[b.id] = from ? { x: from[0] - (lr.left - mr.left), y: from[1] - (lr.top - mr.top), k: 0.6 } : { x: tx, y: ty - 40, k: 0.4 };
          delete born.current[b.id];
        }
        const ease = reduced ? 1 : Math.min(1, 0.2 * dt);
        p.x += (tx - p.x) * ease; p.y += (ty - p.y) * ease; p.k += (k - p.k) * ease;
        const sz = s * p.k;
        node.style.setProperty('--s', `${s.toFixed(1)}px`);
        node.style.transform = `translate3d(${(p.x - s / 2).toFixed(1)}px, ${(p.y - s / 2).toFixed(1)}px, 0) scale(${p.k.toFixed(3)})`;
        node.style.zIndex = String(Math.round((z + 1) * 50));
        node.style.setProperty('--dim', ((1 - z) * 0.05).toFixed(3));
        void sz;
      });
      Object.keys(pos).forEach((id) => { if (!list.find((b) => String(b.id) === id)) delete pos[id]; });
      lp.style.setProperty('--rx', `${rx}px`); lp.style.setProperty('--ry', `${ry}px`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
  }, []);

  const P = PALETTES[pal];
  const tag = clean.length ? clean.join('').charAt(0) + clean.join('').slice(1).toLowerCase() : '';
  return (
    <section className="craftsec" id="craft-table" aria-label="Bead it before you book it">
      <div className="wrap cg">
        <div className="ct-copy rise">
          <Split>Bead it <em>before you book it.</em></Split>
          <p>Beads, tees, sunglasses, polaroids, the stickers. The table is set before you walk in, and it travels to your party. Try a bracelet for the guest of honor.</p>
          <label className="f" htmlFor="beadname">Her name</label>
          <input id="beadname" className="in" maxLength={MAX} placeholder="Maya" value={name} onChange={(e) => { setName(e.target.value); if (e.target.value.length > name.length) sound.play('tick'); spin.current.idle = 0; }} autoComplete="off" />
          <p className="ct-hint">Tap the tray to add beads. Tap a bead to pop it off. Drag the bracelet to spin it.</p>
          <div className="ct-actions">
            <button type="button" className="btn" disabled={!beads.length} onClick={() => { onSave(beads); sound.play('chime'); document.getElementById('request')?.scrollIntoView({ behavior: 'smooth' }); }} data-cursor="Add it" data-cursor-kind="go">
              {saved ? 'Update my request' : 'Add it to my request'} <span className="ar" aria-hidden="true">→</span>
            </button>
            <button type="button" className="txt" onClick={() => setPal((p) => (p + 1) % PALETTES.length)}>Colors: {P.name}</button>
            <button type="button" className="txt" onClick={() => { setName(''); setCharms([]); }}>Clear</button>
          </div>
          <p className="cap">Concept toy. The crew makes the real pieces at the table.</p>
        </div>

        <div className="ct-mat rise" ref={mat} style={{ '--a': P.a, '--b': P.b, '--c': P.c, '--pl': P.p }} data-cursor="Spin it" data-cursor-kind="grab">
          <span className="ct-ruler top" aria-hidden="true" />
          <span className="ct-ruler left" aria-hidden="true" />
          <figure className="ct-polaroid" aria-hidden="true">
            <img src={asset('/aotp/craft-table.jpg')} alt="" />
            <figcaption>the real table</figcaption>
          </figure>
          <div className="ct-tag" aria-live="polite"><span>For</span><b>{tag || 'her'}</b></div>

          <div className="ct-loop" ref={loop}>
            <span className="ct-cord" aria-hidden="true" />
            <span className="ct-knot" aria-hidden="true" />
            {beads.map((bd) => (
              <button
                key={bd.id}
                type="button"
                className={`bead2 ${bd.t === 'l' ? 'letter' : bd.c}`}
                ref={(n) => { if (n) beadEls.current[bd.id] = n; else delete beadEls.current[bd.id]; }}
                onClick={() => remove(bd)}
                aria-label={`Remove ${bd.t === 'l' ? `letter ${bd.c}` : bd.c}`}
                data-cursor="Pop it"
                data-cursor-kind="grab"
              >
                <BeadFace b={bd} />
              </button>
            ))}
            {!beads.length ? <p className="ct-empty">Type her name, or tap the tray</p> : null}
          </div>

          <div className="ct-tray" role="group" aria-label="Bead tray">
            {WELLS.map((w, i) => (
              <button key={w.c} type="button" className="ct-well" ref={(n) => { wells.current[w.c] = n; }} onClick={() => addCharm(w.c)} aria-label={`Add from ${w.label}`} data-cursor="String it" data-cursor-kind="pour" disabled={beads.length >= MAX}>
                <span className="ct-pile" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((k) => <span key={k} className={`mini ${w.c}`} style={{ '--x': `${[18, 52, 34, 66, 44][k]}%`, '--y': `${[58, 52, 30, 30, 72][k]}%`, '--r': `${(k * 47 + i * 23) % 60 - 30}deg` }}><BeadFace b={{ t: 'c', c: w.c }} /></span>)}
                </span>
              </button>
            ))}
          </div>
          <span className="ct-count">{beads.length} of {MAX}</span>
        </div>
      </div>
    </section>
  );
}
