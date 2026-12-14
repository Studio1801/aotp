'use client';
import { useEffect, useRef } from 'react';
import { asset } from '../lib/links.js';

// A small CSS-3D pink room that fills in from the request: guests around a long
// table, lanterns, a star neon, the craft table, and the Crew pick hosting.
// Drag to spin it. Concept layout, not a floor plan.
const ICONS = ['raury', 'cottyn', 'whyspr'];

function seats(n) {
  // Two rows along the table first, then the rest fill the floor in a soft grid.
  const out = [];
  const perSide = Math.min(10, Math.ceil(n / 2));
  for (let i = 0; i < n && out.length < 20; i++) {
    const side = i % 2 ? 1 : -1, k = Math.floor(i / 2);
    if (k >= perSide) break;
    out.push([ -108 + (k + 0.5) * (216 / perSide), side * 42 ]);
  }
  let r = 0;
  while (out.length < n) {
    const row = Math.floor(r / 9), col = r % 9;
    const y = row % 2 ? -1 : 1;
    out.push([-120 + col * 30 + (row % 2) * 12, y * (82 + Math.floor(row / 2) * 22)]);
    r++;
    if (out.length > 60) break;
  }
  return out;
}

export default function Room3D({ guests = 0, craft = false, crew = null, hasPkg = false }) {
  const stage = useRef(null);
  useEffect(() => {
    const el = stage.current;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rz = -34, vz = 0, raf = 0, drag = null, idle = 0;
    const set = () => el.style.setProperty('--rz', `${rz.toFixed(2)}deg`);
    set();
    if (reduced) return;
    const down = (e) => { drag = { x: e.clientX, rz }; el.setPointerCapture(e.pointerId); el.classList.add('spin'); e.stopPropagation(); };
    const move = (e) => { if (!drag) return; const nz = drag.rz + (e.clientX - drag.x) * 0.5; vz = nz - rz; rz = nz; set(); e.stopPropagation(); };
    const up = () => { drag = null; el.classList.remove('spin'); idle = 0; };
    const tick = () => {
      if (!drag) {
        rz += vz; vz *= 0.94; idle++;
        if (idle > 180) rz += Math.sin(idle / 120) * 0.04; // a gentle idle sway
        set();
      }
      raf = requestAnimationFrame(tick);
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
  }, []);

  const n = Math.min(60, guests > 60 ? Math.ceil(guests / Math.ceil(guests / 60)) : guests);
  const spots = hasPkg ? seats(n) : [];
  return (
    <div className="room3d" ref={stage} data-cursor="Spin it" data-cursor-kind="grab" aria-label="3D concept of the pink room set for your event">
      <div className="world">
        <div className="floor" />
        <div className="wall wl"><span className="neon">★</span></div>
        <div className="wall wr" />
        {[-80, -20, 40, 100].map((x, i) => (
          <div key={x} className="lantern" style={{ '--x': `${x}px`, '--d': `${i * 0.4}s` }}><i /></div>
        ))}
        <div className={`table${craft ? ' craft' : ''}`}>
          <div className="top">{craft ? <span>craft table</span> : null}</div>
          <div className="side s1" /><div className="side s2" />
        </div>
        {spots.map(([x, y], i) => (
          <div key={i} className="guest" style={{ '--x': `${x}px`, '--y': `${y}px`, '--m': `url(${asset(`/aotp/px-${ICONS[i % 3]}.png`)})`, animationDelay: `${Math.min(i, 40) * 18}ms` }}><i /></div>
        ))}
        {crew && hasPkg ? (
          <div className="host" key={crew}><img src={asset(`/aotp/${crew}.webp`)} alt="" draggable="false" /></div>
        ) : null}
      </div>
      {!hasPkg ? <p className="room-empty">Pick a way in and the room sets itself</p> : null}
    </div>
  );
}
