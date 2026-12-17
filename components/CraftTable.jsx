'use client';
import { useState } from 'react';
import { asset } from '../lib/links.js';
import { sound } from '../lib/sound.js';
import Split from './Split.jsx';
import { Figure } from './RoomScene.jsx';

// "Bead it before you book it", built like the real AOTP table: pink painted
// wood, a clear organizer of pearls, rhinestones and crystals, and a strand in
// progress held by a binder clip. Beads slide on from the open end and sit a
// little crooked, the way they do. Tap a bead to slide it off.
const BINS = [
  { c: 'pearl', label: 'Pink pearls' },
  { c: 'pearlw', label: 'White pearls' },
  { c: 'rhine', label: 'Rhinestones' },
  { c: 'jet', label: 'Black crystals' },
  { c: 'heart', label: 'Hearts' },
  { c: 'star', label: 'Silver stars' },
  { c: 'raury', label: 'Raury' },
  { c: 'cottyn', label: 'Cottyn' },
  { c: 'whyspr', label: 'Whyspr' },
];
const CHARM = { raury: 0, cottyn: 1, whyspr: 2 };
const WIDTH = { pearl: 24, pearlw: 24, rhine: 12, jet: 21, heart: 26, star: 25, l: 27, raury: 13, cottyn: 13, whyspr: 13 };
const STYLES = [
  { name: 'White cubes', cube: 'w' },
  { name: 'Black cubes', cube: 'b' },
];
const MAX = 16;
let uid = 0;

export function beadsToText(beads) {
  return beads.map((b) => (b.t === 'l' ? b.c : b.c === 'star' ? '★' : ['pearl', 'pearlw', 'rhine', 'jet'].includes(b.c) ? '·' : `(${b.c})`)).join('');
}

// a stable little wobble per bead, so the strand looks hand-strung
const wob = (id, k) => {
  let h = 2166136261; for (const ch of `${id}|${k}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  return ((h >>> 0) / 4294967296) - 0.5;
};
const SPILL = [['rhine', 70, 74], ['pearl', 62, 82], ['jet', 74, 86], ['rhine', 66, 90], ['pearlw', 82, 79]];

function Bead({ b }) {
  if (b.t === 'l') return <span className="b-cube"><b>{b.c}</b></span>;
  if (b.c in CHARM) return (
    <span className="b-charm">
      <i className="b-ring" />
      <svg viewBox="-9 -9.5 18 18"><Figure kind={CHARM[b.c]} /></svg>
    </span>
  );
  if (b.c === 'heart') return <svg className="b-heart" viewBox="0 0 100 100"><path d="M50,90 C20,68 3,50 7,28 C11,9 34,5 50,24 C66,5 89,9 93,28 C97,50 80,68 50,90 Z" /><path className="hl" d="M24,30 C27,20 35,18 41,23" /></svg>;
  if (b.c === 'star') return <svg className="b-star" viewBox="0 0 100 100"><path d="M50,4 L62,37 L97,38 L69,59 L79,93 L50,73 L21,93 L31,59 L3,38 L38,37 Z" /><path className="hl" d="M50,14 L57,36" /></svg>;
  return <span className={`b-${b.c}`} />;
}

export default function CraftTable({ onSave, saved }) {
  const [name, setName] = useState('');
  const [pre, setPre] = useState(() => [{ id: ++uid, t: 'c', c: 'pearl' }, { id: ++uid, t: 'c', c: 'rhine' }, { id: ++uid, t: 'c', c: 'pearl' }]);
  const [post, setPost] = useState(() => [{ id: ++uid, t: 'c', c: 'pearl' }, { id: ++uid, t: 'c', c: 'rhine' }, { id: ++uid, t: 'c', c: 'pearl' }]);
  const [fresh, setFresh] = useState(null);
  const [sty, setSty] = useState(0);

  const clean = [...name.toUpperCase().replace(/[^A-Z0-9]/g, '')].slice(0, MAX);
  const letters = clean.map((c, i) => ({ id: `l${i}${c}`, t: 'l', c }));
  const beads = [...pre, ...letters, ...post].slice(0, MAX);

  const add = (c) => {
    if (beads.length >= MAX) return;
    const id = ++uid;
    setPost((x) => [...x, { id, t: 'c', c }]);
    setFresh(id);
    sound.play(c in CHARM ? 'pop' : 'tick');
  };
  const remove = (b) => {
    if (b.t === 'l') { const i = letters.findIndex((l) => l.id === b.id), raw = [...clean]; raw.splice(i, 1); setName(raw.join('')); }
    else { setPre((x) => x.filter((k) => k.id !== b.id)); setPost((x) => x.filter((k) => k.id !== b.id)); }
    sound.play('tick');
  };

  // Beads pack along the strand from the clip, each touching the last. The
  // strand drapes unevenly; beads follow its slope plus their own wobble.
  const strandY = (x) => 5 * Math.sin(x / 95 + 0.6) + 2.5 * Math.sin(x / 41 + 2.1);
  let x = 0;
  const placed = beads.map((b) => {
    const w = WIDTH[b.t === 'l' ? 'l' : b.c];
    const cx = x + w / 2; x += w + 1;
    const slope = (strandY(cx + 2) - strandY(cx - 2)) / 4;
    return { b, cx, cy: strandY(cx), rot: Math.atan(slope) * 57.3 + wob(b.id, 'r') * (b.t === 'l' ? 10 : 18), dy: wob(b.id, 'y') * 2.6 };
  });
  const thread = [...Array(46)].map((_, i) => { const px = -20 + i * 15; return `${i ? 'L' : 'M'}${px},${strandY(px).toFixed(1)}`; }).join(' ');

  return (
    <section className="craftsec" id="craft-table" aria-label="Bead it before you book it">
      <div className="wrap cg">
        <div className="ct-copy rise">
          <Split>Bead it <em>before you book it.</em></Split>
          <p>Beads, tees, sunglasses, polaroids, the stickers. The table is set before you walk in, and it travels to your party. Try a bracelet for the guest of honor.</p>
          <label className="f" htmlFor="beadname">Her name</label>
          <input id="beadname" className="in" maxLength={MAX} placeholder="Maya" value={name} onChange={(e) => { setName(e.target.value); if (e.target.value.length > name.length) sound.play('tick'); }} autoComplete="off" />
          <p className="ct-hint">{beads.length} of {MAX} on the strand. Pick from the organizer, tap a bead to slide it off.</p>
          <div className="ct-actions">
            <button type="button" className="btn" disabled={!beads.length} onClick={() => { onSave(beads); sound.play('chime'); document.getElementById('request')?.scrollIntoView({ behavior: 'smooth' }); }} data-cursor="Add it" data-cursor-kind="go">
              {saved ? 'Update my request' : 'Add it to my request'} <span className="ar" aria-hidden="true">→</span>
            </button>
            <button type="button" className="txt" onClick={() => setSty((s) => (s + 1) % STYLES.length)}>{STYLES[(sty + 1) % STYLES.length].name}</button>
            <button type="button" className="txt" onClick={() => { setName(''); setPre([]); setPost([]); }}>Clear</button>
          </div>
          <p className="cap">Concept toy. The crew makes the real pieces at the table.</p>
        </div>

        <div className={`ct-wood rise cube-${STYLES[sty].cube}`}>
          <figure className="ct-snap" aria-hidden="true">
            <span className="ct-snap-img" style={{ backgroundImage: `url(${asset('/aotp/craft-table.jpg')})` }} />
            <figcaption>made at the table</figcaption>
          </figure>
          <svg className="ct-scissors" viewBox="0 0 150 70" aria-hidden="true">
            <defs><linearGradient id="blade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f6f8" /><stop offset="1" stopColor="#9ba3ad" /></linearGradient></defs>
            <path d="M64,33 L146,22 L146,25 L66,39 Z" fill="url(#blade)" stroke="#7d858f" strokeWidth=".8" />
            <path d="M64,37 L146,48 L146,45 L66,31 Z" fill="url(#blade)" stroke="#7d858f" strokeWidth=".8" />
            <path d="M48,22 L66,34 M48,48 L66,36" stroke="#ff5c93" strokeWidth="8" strokeLinecap="round" />
            <ellipse cx="30" cy="19" rx="21" ry="12" transform="rotate(-14 30 19)" fill="none" stroke="#ff5c93" strokeWidth="8" />
            <ellipse cx="30" cy="51" rx="21" ry="12" transform="rotate(14 30 51)" fill="none" stroke="#ff5c93" strokeWidth="8" />
            <circle cx="65" cy="35" r="3.6" fill="#8d949e" stroke="#5d646d" strokeWidth=".8" />
          </svg>
          <span className="ct-spool" aria-hidden="true" />
          {SPILL.map(([c, l, t], k) => <span key={k} className={`mini2 spill ${c}`} aria-hidden="true" style={{ '--x': `${l}%`, '--y': `${t}%`, '--r': `${k * 67}deg` }}><Bead b={{ t: 'c', c }} /></span>)}
          <div className="ct-strand">
            <svg className="ct-thread" viewBox="-20 -16 680 32" preserveAspectRatio="none" aria-hidden="true"><path d={thread} /></svg>
            <span className="ct-clip" aria-hidden="true"><i /><b /></span>
            {placed.map(({ b, cx, cy, rot, dy }) => (
              <button
                key={b.id}
                type="button"
                className={`b2 ${b.t === 'l' ? 'l' : b.c}${fresh === b.id ? ' fresh' : ''}`}
                style={{ '--x': `${cx}px`, '--y': `${(cy + dy).toFixed(1)}px`, '--r': `${rot.toFixed(1)}deg`, '--w': `${WIDTH[b.t === 'l' ? 'l' : b.c]}px`, '--from': `${Math.max(120, 600 - cx)}px` }}
                onClick={() => remove(b)}
                aria-label={`Slide off ${b.t === 'l' ? `letter ${b.c}` : b.c}`}
                data-cursor="Slide off"
                data-cursor-kind="grab"
              >
                <Bead b={b} />
              </button>
            ))}
          </div>

          <div className="ct-org" role="group" aria-label="Bead organizer">
            {BINS.map((bin) => (
              <button key={bin.c} type="button" className={`ct-bin ${bin.c}`} onClick={() => add(bin.c)} aria-label={`Add from ${bin.label}`} disabled={beads.length >= MAX} data-cursor="String it" data-cursor-kind="pour">
                {bin.c in CHARM
                  ? <span className="ct-heap one">{[0, 1].map((k) => <svg key={k} viewBox="-9 -9.5 18 18" style={{ '--r': `${k ? 18 : -12}deg`, '--x': `${k ? 62 : 38}%`, '--y': `${k ? 58 : 44}%` }}><Figure kind={CHARM[bin.c]} /></svg>)}</span>
                  : <span className="ct-heap">{[...Array(bin.c === 'rhine' ? 26 : 15)].map((_, k) => (
                      <span key={k} className={`mini2 ${bin.c}`} style={{ '--x': `${50 + wob(`${bin.c}${k}`, 'x') * 78}%`, '--y': `${50 + wob(`${bin.c}${k}`, 'y') * 74}%`, '--r': `${wob(`${bin.c}${k}`, 'r') * 160}deg` }}><Bead b={{ t: 'c', c: bin.c }} /></span>
                    ))}</span>}
                <small>{bin.label}</small>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
