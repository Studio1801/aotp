'use client';
import { useEffect, useRef, useState } from 'react';
import { asset } from '../lib/links.js';
import { sound } from '../lib/sound.js';
import DrinkCup from './DrinkCup.jsx';

// The hero's playground: the Crew and a handful of drink tokens drop in, pile up,
// collide and roll. Grab and throw with a mouse, tap to bounce on touch, shake
// it by scrolling, and on Android tilt the phone to tip gravity.
const PLUSH = [
  { id: 'raury', kind: 'plush', src: '/aotp/raury.webp', say: 'Loud on purpose.', size: 1.35 },
  { id: 'cottyn', kind: 'plush', src: '/aotp/cottyn.webp', say: 'Soft is not weak.', size: 1.2 },
  { id: 'whyspr', kind: 'plush', src: '/aotp/whyspr.webp', say: 'Small voice. Never wrong.', size: 1.05 },
];
const TOKENS = [
  { id: 't1', label: 'Mynt Condition', say: 'Peppermint latte or matcha.', tone: 'ink' },
  { id: 't2', label: 'Snowball', say: 'Toasted coconut iced latte or matcha.', tone: 'cream' },
  { id: 't3', label: 'Full Gas', say: 'Brigadeiro Latte. Richest drink on the board.', tone: 'orange' },
  { id: 't4', label: 'Let It Go', say: 'Iced berry Red Bull.', tone: 'pink' },
  { id: 't5', label: 'Corn Latte', say: 'Real Korean highway rest stop lore.', tone: 'cream' },
  { id: 't6', label: 'No Speed Limit', say: 'Brazilian Cherry Limeade. Zero brakes.', tone: 'ink' },
  { id: 't7', label: 'Watur is free', say: 'Always.', tone: 'orange' },
];
const ALL = [...PLUSH, ...TOKENS];

export default function PhysicsHero({ avoidRef, floorRef }) {
  const stage = useRef(null);
  const nodes = useRef({});
  const [talk, setTalk] = useState(null);

  useEffect(() => {
    const st = stage.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, unit = 1, raf = 0, last = performance.now(), visible = true;
    let gx = 0, gy = 1;
    const B = ALL.map((d, i) => ({ d, i, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, r: 40, m: 1, held: null }));

    const layout = () => {
      const rr = st.getBoundingClientRect();
      W = rr.width; H = rr.height;
      unit = Math.max(30, Math.min(W, 1400) / 20);
      B.forEach((b) => {
        b.r = b.d.kind === 'plush' ? unit * b.d.size * (W < 700 ? 1.25 : 1) : unit * (W < 700 ? 1.08 : 0.82);
        b.m = b.r * b.r;
        nodes.current[b.d.id].style.setProperty('--d', `${b.r * 2}px`);
      });
    };
    const obstacle = () => {
      const a = avoidRef?.current;
      if (!a) return null;
      const sr = st.getBoundingClientRect(), r = a.getBoundingClientRect();
      return { l: r.left - sr.left - 8, t: -9999, rt: r.right - sr.left + 8, b: r.bottom - sr.top + 8 };
    };
    const spawn = () => {
      const ob = obstacle();
      B.forEach((b, k) => {
        const rightRoom = ob ? W - ob.rt : W;
        if (ob && rightRoom > b.r * 2.2) { b.x = ob.rt + b.r + Math.random() * (rightRoom - b.r * 2); b.y = -b.r * 2 - k * unit * 1.6; }
        else { b.x = b.r + Math.random() * (W - b.r * 2); b.y = (ob ? ob.b : 0) + b.r - k * unit * 0.4; }
        b.vx = (Math.random() - 0.5) * 4; b.vy = 0; b.a = (Math.random() - 0.5) * 60; b.va = 0;
        if (reduced) { // static, tidy pile along the floor
          const per = Math.max(1, Math.floor(W / (unit * 1.9)));
          b.x = Math.min(W - b.r, unit + (k % per) * unit * 1.9 + b.r * 0.2);
          b.y = (floorRef?.current ? floorRef.current(b.x) : H) - b.r - Math.floor(k / per) * unit * 1.6;
          b.a = 0;
        }
      });
    };
    const spins = {};
    const paint = () => B.forEach((b) => {
      const n = nodes.current[b.d.id];
      const plush = b.d.kind === 'plush';
      const s = spins[b.d.id] || (spins[b.d.id] = n.querySelector(plush ? '.spin' : '.cup'));
      n.style.transform = `translate3d(${(b.x - b.r).toFixed(1)}px, ${(b.y - b.r).toFixed(1)}px, 0)`;
      s.style.transform = `rotate(${b.a.toFixed(1)}deg)`;
      if (plush) return;
      // Liquid lags behind the cup: a damped spring toward the opposite of velocity.
      const tx = Math.max(-6, Math.min(6, -b.vx * 0.45)), ty = Math.max(-6, Math.min(6, -b.vy * 0.45));
      b.svx = (b.svx || 0) * 0.8 + (tx - (b.sx || 0)) * 0.16; b.sx = (b.sx || 0) + b.svx;
      b.svy = (b.svy || 0) * 0.8 + (ty - (b.sy || 0)) * 0.16; b.sy = (b.sy || 0) + b.svy;
      const t = (b.a * Math.PI) / 180, c = Math.cos(t), si = Math.sin(t);
      n.style.setProperty('--sx', (c * b.sx + si * b.sy).toFixed(2));
      n.style.setProperty('--sy', (-si * b.sx + c * b.sy).toFixed(2));
    });

    layout(); spawn(); paint();
    if (reduced) { st.classList.add('ready'); return; }
    st.classList.add('ready');

    // Input: grab and throw (mouse/pen), tap to bounce (touch).
    const grab = (b) => (e) => {
      const n = nodes.current[b.d.id];
      const sr = st.getBoundingClientRect();
      if (e.pointerType === 'touch') {
        n.addEventListener('pointerup', () => { b.vy -= 22; b.va += (Math.random() - 0.5) * 30; setTalk(b.d.id); sound.play('pop'); }, { once: true });
        return;
      }
      e.preventDefault();
      n.setPointerCapture(e.pointerId);
      n.classList.add('held');
      const ox = e.clientX - sr.left - b.x, oy = e.clientY - sr.top - b.y;
      const hist = [];
      let moved = false;
      b.held = { x: b.x, y: b.y };
      const mv = (ev) => {
        const nx = ev.clientX - sr.left - ox, ny = ev.clientY - sr.top - oy;
        if (Math.hypot(nx - b.x, ny - b.y) > 2) moved = true;
        b.held = { x: nx, y: ny };
        hist.push([nx, ny, performance.now()]); if (hist.length > 6) hist.shift();
      };
      const up = () => {
        n.removeEventListener('pointermove', mv); n.removeEventListener('pointerup', up); n.removeEventListener('pointercancel', up);
        n.classList.remove('held');
        b.held = null;
        if (!moved) { b.vy -= 18; setTalk(b.d.id); sound.play('pop'); return; }
        if (hist.length > 1) {
          const [x0, y0, t0] = hist[0], [x1, y1, t1] = hist[hist.length - 1], dt = Math.max(8, t1 - t0);
          b.vx = ((x1 - x0) / dt) * 16; b.vy = ((y1 - y0) / dt) * 16;
          const sp = Math.hypot(b.vx, b.vy); if (sp > 60) { b.vx *= 60 / sp; b.vy *= 60 / sp; }
        }
      };
      n.addEventListener('pointermove', mv); n.addEventListener('pointerup', up); n.addEventListener('pointercancel', up);
    };
    const offs = B.map((b) => { const n = nodes.current[b.d.id], f = grab(b); n.addEventListener('pointerdown', f); return () => n.removeEventListener('pointerdown', f); });

    // Scroll shakes the pile.
    let lastY = scrollY;
    const onScroll = () => {
      const dy = scrollY - lastY; lastY = scrollY;
      if (!visible) return;
      const k = Math.max(-30, Math.min(30, dy)) * 0.35;
      B.forEach((b) => { if (!b.held) { b.vy -= Math.abs(k) * (0.6 + Math.random() * 0.5); b.vx += (Math.random() - 0.5) * Math.abs(k); } });
    };
    addEventListener('scroll', onScroll, { passive: true });
    const reEnter = () => { spawn(); sound.play('pop'); };
    addEventListener('aotp:enter', reEnter);

    // Android tilt (iOS needs a permission prompt, so it keeps plain gravity).
    const tiltOk = typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission !== 'function';
    const onTilt = (e) => { if (e.gamma == null) return; gx = Math.max(-1, Math.min(1, e.gamma / 45)) * 0.8; gy = 1; };
    if (tiltOk) addEventListener('deviceorientation', onTilt);

    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0 });
    io.observe(st);
    const ro = new ResizeObserver(() => { const w = W; layout(); if (Math.abs(W - w) > 80) spawn(); });
    ro.observe(st);

    const G = 0.55, REST = 0.42, FR = 0.985;
    const step = (dt) => {
      const ob = obstacle();
      for (const b of B) {
        if (b.held) { b.vx = (b.held.x - b.x) * 0.5; b.vy = (b.held.y - b.y) * 0.5; b.x += b.vx; b.y += b.vy; continue; }
        b.vx += gx * G * dt; b.vy += gy * G * dt;
        b.vx *= Math.pow(FR, dt); b.vy *= Math.pow(FR, dt);
        b.x += b.vx * dt; b.y += b.vy * dt;
        // walls and floor
        const fl = floorRef?.current;
        if (fl) {
          const fy = fl(b.x), sl = (fl(b.x + 5) - fl(b.x - 5)) / 10, k = Math.sqrt(1 + sl * sl);
          const pen = b.r - (fy - b.y) / k;
          if (pen > 0) {
            const nx = sl / k, ny = -1 / k;
            b.x += nx * pen; b.y += ny * pen;
            const vn = b.vx * nx + b.vy * ny;
            if (vn < 0) { if (-vn > 6) sound.play('thud', -vn / 30); b.vx -= (1 + REST) * vn * nx; b.vy -= (1 + REST) * vn * ny; }
            b.vx *= 0.995; b.va = ((b.vx + b.vy * sl) / k) / b.r * 57.3;
          }
        } else if (b.y > H - b.r) { if (b.vy > 6) sound.play('thud', b.vy / 30); b.y = H - b.r; b.vy *= -REST; b.vx *= 0.92; b.va = b.vx / b.r * 57.3; }
        if (b.x < b.r) { b.x = b.r; b.vx *= -REST; }
        if (b.x > W - b.r) { b.x = W - b.r; b.vx *= -REST; }
        // the headline block is solid
        if (ob && b.y > -b.r) {
          const cx = Math.max(ob.l, Math.min(b.x, ob.rt)), cy = Math.max(ob.t, Math.min(b.y, ob.b));
          const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
          if (d < b.r) {
            const nx = d ? dx / d : 0, ny = d ? dy / d : 1, push = b.r - d;
            b.x += nx * push; b.y += ny * push;
            const vn = b.vx * nx + b.vy * ny;
            if (vn < 0) { b.vx -= (1 + REST) * vn * nx; b.vy -= (1 + REST) * vn * ny; }
          }
        }
        b.a += b.va * dt; b.va *= Math.pow(0.97, dt);
      }
      // circle collisions
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
        const p = B[i], q = B[j];
        const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy), min = p.r + q.r;
        if (d >= min || d === 0) continue;
        const nx = dx / d, ny = dy / d, over = min - d;
        const ip = p.held ? 0 : 1 / p.m, iq = q.held ? 0 : 1 / q.m, sum = ip + iq || 1;
        p.x -= nx * over * (ip / sum); p.y -= ny * over * (ip / sum);
        q.x += nx * over * (iq / sum); q.y += ny * over * (iq / sum);
        const rv = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
        if (rv < 0) {
          const jn = -(1 + REST) * rv / sum;
          p.vx -= jn * ip * nx; p.vy -= jn * ip * ny; q.vx += jn * iq * nx; q.vy += jn * iq * ny;
          const tv = (q.vx - p.vx) * -ny + (q.vy - p.vy) * nx;
          p.va -= tv * 0.6; q.va += tv * 0.6;
          if (-rv > 7) sound.play('thud', -rv / 30);
        }
      }
    };
    const tick = (t) => {
      const dt = Math.min(2, (t - last) / 16.67); last = t;
      if (visible) { step(dt / 2); step(dt / 2); paint(); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf); offs.forEach((f) => f()); io.disconnect(); ro.disconnect();
      removeEventListener('scroll', onScroll); removeEventListener('aotp:enter', reEnter); if (tiltOk) removeEventListener('deviceorientation', onTilt);
    };
  }, [avoidRef]);

  useEffect(() => {
    if (!talk) return;
    const t = setTimeout(() => setTalk(null), 2200);
    return () => clearTimeout(t);
  }, [talk]);

  return (
    <div className="phys" ref={stage}>
      {ALL.map((d) => (
        <button
          key={d.id}
          type="button"
          className={`body ${d.id} ${d.kind || 'token'} ${d.tone || ''}`}
          ref={(n) => { nodes.current[d.id] = n; }}
          data-cursor={d.kind === 'plush' ? 'Throw her' : 'Toss it'}
          data-cursor-kind="grab"
          aria-label={d.kind === 'plush' ? `${d.id[0].toUpperCase() + d.id.slice(1)}: ${d.say}` : `${d.label}: ${d.say}`}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setTalk(d.id); } }}
        >
          <span className="spin">{d.kind === 'plush' ? <img src={asset(d.src)} alt="" draggable="false" /> : <span className="tok"><DrinkCup id={d.id} /><span className="tag">{d.label}</span></span>}</span>
          {talk === d.id ? <span className="bubble" role="status">{d.say}</span> : null}
        </button>
      ))}
    </div>
  );
}
