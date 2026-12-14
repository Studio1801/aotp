'use client';
import { useEffect, useRef, useState } from 'react';
import { asset } from '../lib/links.js';

// Raury, Cottyn and Whyspr float with cursor parallax. With a mouse you can grab,
// throw and bounce them; they spring home. A tap makes one say her line.
const CREW = [
  { id: 'whyspr', src: '/aotp/whyspr.webp', line: 'Small voice. Never wrong.', depth: 30 },
  { id: 'cottyn', src: '/aotp/cottyn.webp', line: 'Soft is not weak.', depth: 14 },
  { id: 'raury', src: '/aotp/raury.webp', line: 'Loud on purpose.', depth: 22 },
];

export default function PlushStage() {
  const stage = useRef(null);
  const els = useRef({});
  const [talk, setTalk] = useState(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const S = {};
    CREW.forEach((c) => { S[c.id] = { x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0, drag: null, depth: c.depth }; });
    let mx = 0, my = 0, raf = 0, last = performance.now();

    const pm = (e) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; };
    window.addEventListener('pointermove', pm, { passive: true });

    const downs = CREW.map((c) => {
      const el = els.current[c.id];
      const down = (e) => {
        const b = S[c.id];
        const start = { x: e.clientX, y: e.clientY, bx: b.x, by: b.y, t: performance.now(), moved: false };
        const hist = [];
        if (e.pointerType === 'touch') {
          // Touch: taps only, so the page still scrolls.
          const up = () => { el.removeEventListener('pointerup', up); setTalk(c.id); poke(c.id); };
          el.addEventListener('pointerup', up, { once: true });
          return;
        }
        el.setPointerCapture(e.pointerId);
        b.drag = start;
        el.classList.add('held');
        const move = (ev) => {
          const dx = ev.clientX - start.x, dy = ev.clientY - start.y;
          if (Math.hypot(dx, dy) > 6) start.moved = true;
          b.x = start.bx + dx; b.y = start.by + dy;
          b.r = Math.max(-25, Math.min(25, dx * 0.05));
          hist.push([ev.clientX, ev.clientY, performance.now()]);
          if (hist.length > 5) hist.shift();
        };
        const up = () => {
          el.removeEventListener('pointermove', move);
          el.removeEventListener('pointerup', up);
          el.removeEventListener('pointercancel', up);
          el.classList.remove('held');
          b.drag = null;
          if (!start.moved) { setTalk(c.id); poke(c.id); return; }
          if (hist.length > 1) {
            const [x0, y0, t0] = hist[0], [x1, y1, t1] = hist[hist.length - 1];
            const dt = Math.max(16, t1 - t0);
            b.vx = ((x1 - x0) / dt) * 16; b.vy = ((y1 - y0) / dt) * 16; b.vr = b.vx * 0.6;
          }
        };
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerup', up);
        el.addEventListener('pointercancel', up);
      };
      el.addEventListener('pointerdown', down);
      return () => el.removeEventListener('pointerdown', down);
    });

    const poke = (id) => { const b = S[id]; b.vy -= 14; b.vr += (Math.random() - 0.5) * 30; };

    const tick = (t) => {
      const dt = Math.min(2, (t - last) / 16.67); last = t;
      const st = stage.current.getBoundingClientRect();
      CREW.forEach((c) => {
        const b = S[c.id], el = els.current[c.id];
        if (!b.drag) {
          // Spring toward home (with parallax), then damp. Bounce inside the hero.
          const hx = mx * b.depth, hy = my * b.depth;
          b.vx += (hx - b.x) * 0.045 * dt; b.vy += (hy - b.y) * 0.045 * dt;
          b.vr += (-b.r) * 0.06 * dt;
          b.vx *= Math.pow(0.86, dt); b.vy *= Math.pow(0.86, dt); b.vr *= Math.pow(0.84, dt);
          b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
          const r = el.getBoundingClientRect();
          if (r.left < st.left && b.vx < 0) b.vx *= -0.7;
          if (r.right > st.right && b.vx > 0) b.vx *= -0.7;
          if (r.top < st.top + 60 && b.vy < 0) b.vy *= -0.7;
        }
        el.style.translate = `${b.x.toFixed(1)}px ${b.y.toFixed(1)}px`;
        el.style.rotate = `${b.r.toFixed(2)}deg`;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', pm); downs.forEach((d) => d && d()); };
  }, []);

  useEffect(() => {
    if (!talk) return;
    const t = setTimeout(() => setTalk(null), 2200);
    return () => clearTimeout(t);
  }, [talk]);

  return (
    <div className="stage" ref={stage}>
      {CREW.map((c) => (
        <button
          key={c.id}
          type="button"
          className={`plush ${c.id}`}
          ref={(n) => { els.current[c.id] = n; }}
          data-cursor="Grab her"
          data-cursor-kind="grab"
          aria-label={`${c.id[0].toUpperCase() + c.id.slice(1)}: ${c.line}`}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setTalk(c.id); }}
        >
          <img src={asset(c.src)} alt="" draggable="false" />
          {talk === c.id ? <span className="bubble" role="status">{c.line}</span> : null}
        </button>
      ))}
    </div>
  );
}
