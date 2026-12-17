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
const ORDER = ['raury', 't3', 't1', 'cottyn', 't4', 't5', 'whyspr', 't6', 't2', 't7'];
const ALL = ORDER.map((id) => [...PLUSH, ...TOKENS].find((d) => d.id === id));

export default function PhysicsHero({ avoidRef, floorRef }) {
  const stage = useRef(null);
  const nodes = useRef({});
  const [talk, setTalk] = useState(null);

  useEffect(() => {
    const st = stage.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, unit = 1, raf = 0, last = performance.now(), visible = true;
    let gx = 0, gy = 1;
    const ALLB = ALL.map((d, i) => ({ d, i, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, r: 40, m: 1, held: null }));
    let B = ALLB;
    let quiet = 0, tidying = false;
    const CUP_PRIORITY = ['t3', 't4', 't1', 't6', 't5', 't2', 't7'];

    const fl = (x) => (floorRef?.current ? floorRef.current(x) : H);
    const SMALL = () => W < 700;
    const factor = (b) => (b.d.kind === 'plush' ? b.d.size * (SMALL() ? 1.25 : 0.9) : SMALL() ? 1.08 : 0.82);
    const rng = document.createRange();
    const rect = (el, sr, pad) => { rng.selectNodeContents(el); const r = rng.getBoundingClientRect(); return { l: r.left - sr.left - pad, rt: r.right - sr.left + pad, top: r.top - sr.top - pad, b: r.bottom - sr.top + pad }; };
    // The copy is two solid blocks: the headline and everything under it. Each is a
    // column from the sky down. If something can't fit under a block, the block
    // reaches all the way to the ribbon so nothing gets wedged beneath it.
    let OB = [], X0 = 0;
    const measureBlocks = () => {
      const a = avoidRef?.current;
      if (!a) return [];
      const sr = st.getBoundingClientRect();
      const h1 = a.querySelector('h1');
      const rest = [...a.children].filter((c) => c !== h1);
      const out = [];
      if (h1) out.push(rect(h1, sr, 10));
      if (rest.length) {
        const rs = rest.map((c) => rect(c, sr, 10));
        out.push({ l: Math.min(...rs.map((r) => r.l)), rt: Math.max(...rs.map((r) => r.rt)), top: Math.min(...rs.map((r) => r.top)), b: Math.max(...rs.map((r) => r.b)) + 8 });
      }
      return out;
    };
    const gapUnder = (o) => { let g = Infinity; for (let x = Math.max(0, o.l); x <= Math.min(W, o.rt); x += 8) g = Math.min(g, fl(x) - o.b); return g; };
    const floorLen = (x0) => { let L = 0, px = x0, py = fl(x0); for (let x = x0 + 8; x <= W; x += 8) { const y = fl(x); L += Math.hypot(x - px, y - py); px = x; py = y; } return L; };
    const layout = () => {
      const rr = st.getBoundingClientRect();
      W = rr.width; H = rr.height;
      const blocks = measureBlocks();
      const minU = SMALL() ? 30 : 44, maxU = 72;
      const plush = ALLB.filter((b) => b.d.kind === 'plush');
      const cups = ALLB.filter((b) => b.d.kind !== 'plush');
      const pS = plush.reduce((t, b) => t + 2 * factor(b), 0), cS = 2 * factor(cups[0]);
      const maxF = Math.max(...plush.map(factor)) * 2 * 1.06;
      const fitAll = (x0) => (0.92 * floorLen(x0)) / (pS + cS * cups.length);
      // 1. everyone, open floor. 2. too big to fit under the copy? shrink to fit under it.
      // 3. still no room: wall the copy off and use the floor beside it.
      let x0 = 0, u = SMALL() ? minU : Math.min(maxU, Math.max(minU, fitAll(0)));
      const gaps = blocks.map(gapUnder), tight = Math.min(...gaps, Infinity);
      blocks.forEach((o) => { o.full = false; });
      if (tight < maxF * u) {
        const uUnder = tight / maxF;
        if (uUnder >= minU || SMALL()) u = Math.max(Math.min(u, uUnder), minU);
        else {
          blocks.forEach((o, k) => { if (gaps[k] < maxF * minU) { o.full = true; x0 = Math.max(x0, o.rt); } });
          u = Math.min(maxU, Math.max(minU, fitAll(x0)));
        }
      }
      // as many cups as sit in one row at this size
      const room = (0.84 * floorLen(x0)) / u - pS;
      const nCups = SMALL() ? cups.length : Math.max(3, Math.min(cups.length, Math.floor(room / cS))); // phones get the full pile
      const keep = new Set(CUP_PRIORITY.slice(0, nCups));
      B = ALLB.filter((b) => b.d.kind === 'plush' || keep.has(b.d.id));
      ALLB.forEach((b) => { nodes.current[b.d.id].style.display = B.includes(b) ? '' : 'none'; });
      unit = u; X0 = x0;
      OB = blocks;
      ALLB.forEach((b) => {
        b.r = unit * factor(b);
        b.m = b.r * b.r;
        nodes.current[b.d.id].style.setProperty('--d', `${b.r * 2}px`);
      });
      if (typeof location !== 'undefined' && location.search.includes('physdebug')) window.__phys = { get B() { return B; }, OB, X0, unit, W, H, gaps, fl };
    };
    // The blocks ride the scroll-out transform, so re-read their edges each frame
    // but keep the full/open decision from layout.
    const refresh = () => {
      const m = measureBlocks();
      m.forEach((o, k) => { if (OB[k]) { OB[k].l = o.l; OB[k].rt = o.rt; OB[k].b = o.b; } });
    };
    const obstacle = () => (OB.length ? OB[0] : null);
    const spawnY = (x, r, k) => {
      let y = -r * 2 - k * unit * 0.7;
      for (const o of OB) if (!o.full && x > o.l - r && x < o.rt + r) y = Math.max(y, o.b + r + 2 + (k % 3) * 4);
      return y;
    };
    const spawn = () => {
      const span = W - X0;
      B.forEach((b, k) => {
        const slot = (k + 0.5) / B.length;
        b.x = Math.max(X0 + b.r, Math.min(W - b.r, X0 + slot * span + (Math.random() - 0.5) * unit * 0.2));
        b.y = spawnY(b.x, b.r, k);
        b.vx = 0; b.vy = 0; b.a = (Math.random() - 0.5) * 20; b.va = 0;
        b.fly = null;
        if (reduced) { b.y = fl(b.x) - b.r; b.a = 0; }
      });
      homes();
      if (reduced) B.forEach((b) => { b.x = b.home; b.y = fl(b.x) - b.r; });
      quiet = 0; tidying = false;
    };
    const spins = {};
    const paint = () => B.forEach((b) => {
      const n = nodes.current[b.d.id];
      const plush = b.d.kind === 'plush';
      const s = spins[b.d.id] || (spins[b.d.id] = n.querySelector(plush ? '.spin' : '.cup'));
      const q = b.sq || 0;
      n.style.transform = `translate3d(${(b.x - b.r).toFixed(1)}px, ${(b.y - b.r).toFixed(1)}px, 0) scale(${(1 + q * 0.8).toFixed(3)}, ${(1 - q).toFixed(3)})`;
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
    requestAnimationFrame(() => { layout(); spawn(); paint(); }); // the ribbon floor is measured by the parent after this mounts
    document.fonts?.ready.then(() => { const n = B.length, u = unit; layout(); if (reduced || n !== B.length || Math.abs(u - unit) > 2) { spawn(); paint(); } });
    if (reduced) { st.classList.add('ready'); return; }
    st.classList.add('ready');

    // Input: grab and throw (mouse/pen), tap to bounce (touch).
    const poke = () => { quiet = 0; if (tidying) { tidying = false; B.forEach((b) => { b.fly = null; }); } };
    const grab = (b) => (e) => {
      poke();
      const n = nodes.current[b.d.id];
      const sr = st.getBoundingClientRect();
      if (e.pointerType === 'touch') {
        n.addEventListener('pointerup', () => { b.vy -= 16; b.vx += (Math.random() - 0.5) * 6; b.va += (Math.random() - 0.5) * 24; b.ground = 3; b.sqv = (b.sqv || 0) - 0.06; setTalk(b.d.id); sound.play('pop'); }, { once: true });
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
        b.held = null; poke();
        if (!moved) { b.vy -= 14; b.va = (Math.random() - 0.5) * 20; b.ground = 3; b.sqv = (b.sqv || 0) - 0.06; setTalk(b.d.id); sound.play('pop'); return; }
        if (hist.length > 1) {
          const [x0, y0, t0] = hist[0], [x1, y1, t1] = hist[hist.length - 1], dt = Math.max(8, t1 - t0);
          b.vx = ((x1 - x0) / dt) * 16; b.vy = ((y1 - y0) / dt) * 16;
          const sp = Math.hypot(b.vx, b.vy); if (sp > 60) { b.vx *= 60 / sp; b.vy *= 60 / sp; }
          b.va = b.vx * (b.d.kind === 'plush' ? 0.9 : 0.6); b.ground = 3;
        }
      };
      n.addEventListener('pointermove', mv); n.addEventListener('pointerup', up); n.addEventListener('pointercancel', up);
    };
    const offs = ALLB.map((b) => { const n = nodes.current[b.d.id], f = grab(b); n.addEventListener('pointerdown', f); return () => n.removeEventListener('pointerdown', f); });

    // a quick mouse pass through the pile nudges whatever it brushes
    let mx = null, my = null;
    const brush = (e) => {
      if (e.pointerType !== 'mouse' || !visible) return;
      const sr = st.getBoundingClientRect(), x = e.clientX - sr.left, y = e.clientY - sr.top;
      if (mx != null) {
        const vx = x - mx, vy = y - my, v = Math.hypot(vx, vy);
        if (v > 6) for (const b of B) {
          if (b.held) continue;
          if (Math.hypot(b.x - x, b.y - y) < b.r * 1.05) { poke(); const k = Math.min(1, 14 / v) * 0.45; b.vx += vx * k; b.vy += Math.min(0, vy * k) - 2.5; b.ground = 3; if (b.d.kind !== 'plush') b.va += vx * 0.5; }
        }
      }
      mx = x; my = y;
    };
    addEventListener('pointermove', brush, { passive: true });
    const reEnter = () => { spawn(); sound.play('pop'); };
    addEventListener('aotp:enter', reEnter);

    // Android tilt (iOS needs a permission prompt, so it keeps plain gravity).
    const tiltOk = typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission !== 'function';
    const onTilt = (e) => { if (e.gamma == null) return; gx = Math.max(-1, Math.min(1, e.gamma / 45)) * 0.8; gy = 1; };
    if (tiltOk) addEventListener('deviceorientation', onTilt);

    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0 });
    io.observe(st);
    const ro = new ResizeObserver(() => { const w = W, h = H, n = B.length; layout(); if (Math.abs(W - w) > 80 || Math.abs(H - h) > 80 || n !== B.length) spawn(); });
    ro.observe(st);

    const G = 0.55, AIR = 0.992;
    const bounce = (b) => (b.d.kind === 'plush' ? 0.18 : 0.3);
    const floorContact = (b, dt) => {
      const fy = fl(b.x), sl = (fl(b.x + 4) - fl(b.x - 4)) / 8, k = Math.sqrt(1 + sl * sl);
      const pen = b.r - (fy - b.y) / k;
      if (pen <= 0) return false;
      const nx = sl / k, ny = -1 / k, tx = -ny, ty = nx;
      b.x += nx * pen; b.y += ny * pen;
      let vn = b.vx * nx + b.vy * ny, vt = b.vx * tx + b.vy * ty;
      b.ground = 0;
      if (vn < 0) {
        if (-vn > 7) sound.play('thud', -vn / 30);
        if (-vn > 3) b.sqv = (b.sqv || 0) + Math.min(0.08, -vn * 0.006); // squash on a hard landing
        vt = Math.sign(vt) * Math.max(0, Math.abs(vt) - 0.45 * -vn); // friction scales with how hard it lands
        vn = -vn * bounce(b); if (vn < 0.8) vn = 0;
      }
      vt *= Math.pow(0.93, dt);
      const gT = G * (gx * tx + gy * ty), gN = Math.abs(G * (gx * nx + gy * ny));
      if (Math.abs(vt) < 0.3 && Math.abs(gT) < 0.36 * gN) vt = 0; // gentle slope: it stays put
      b.vx = nx * vn + tx * vt; b.vy = ny * vn + ty * vt;
      if (b.d.kind !== 'plush') b.va = (vt / b.r) * 57.3;
      b.slope = Math.atan(sl) * 57.3;
      return true;
    };
    const blockContact = (b) => {
      for (const o of OB) {
        const bottom = o.full ? Infinity : o.b;
        const cx = Math.max(o.l, Math.min(b.x, o.rt)), cy = Math.min(b.y, bottom);
        const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
        const inside = b.x > o.l && b.x < o.rt && b.y < bottom;
        if (!inside && d >= b.r) continue;
        let nx, ny, push;
        if (inside) { // came in from the side or the sky: leave by the nearest open edge
          const toL = b.x - o.l, toR = o.rt - b.x, toB = o.full ? Infinity : bottom - b.y;
          if (toR <= toL && toR <= toB) { nx = 1; ny = 0; push = toR + b.r; }
          else if (toL <= toB) { nx = -1; ny = 0; push = toL + b.r; }
          else { nx = 0; ny = 1; push = toB + b.r; }
        } else { nx = dx / d; ny = dy / d; push = b.r - d; }
        b.x += nx * push; b.y += ny * push;
        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) { b.vx -= (1 + bounce(b)) * vn * nx; b.vy -= (1 + bounce(b)) * vn * ny; }
      }
    };
    const step = (dt) => {
      for (const b of B) {
        if (b.fly) continue;
        if (b.held) { b.vx = (b.held.x - b.x) * 0.5; b.vy = (b.held.y - b.y) * 0.5; b.x += b.vx; b.y += b.vy; continue; }
        b.vx += gx * G * dt; b.vy += gy * G * dt;
        b.vx *= Math.pow(AIR, dt); b.vy *= Math.pow(AIR, dt);
        b.x += b.vx * dt; b.y += b.vy * dt;
        b.ground = (b.ground || 0) + dt;
        if (b.d.kind === 'plush' && b.ground < 2) { // on the ribbon: lean with motion, settle upright
          const target = Math.max(-16, Math.min(16, b.vx * 2.2)) + (b.slope || 0) * 0.35;
          b.a += ((((target - b.a) % 360) + 540) % 360 - 180) * Math.min(1, 0.12 * dt); b.va = 0;
        } else { b.a += b.va * dt; b.va *= Math.pow(0.97, dt); }
      }
      for (const b of B) {
        if (b.held || b.fly) continue;
        blockContact(b);
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * bounce(b); }
        if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * bounce(b); }
      }
      // body against body, with a little slop so resting piles don't buzz
      for (let it = 0; it < 2; it++) for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
        const p = B[i], q = B[j];
        if (p.fly || q.fly) continue;
        const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy), min = p.r + q.r;
        if (d >= min || d === 0) continue;
        const nx = dx / d, ny = dy / d, over = Math.max(0, min - d - 0.4) * 0.85;
        const ip = p.held ? 0 : 1 / p.m, iq = q.held ? 0 : 1 / q.m, sum = ip + iq || 1;
        p.x -= nx * over * (ip / sum); p.y -= ny * over * (ip / sum);
        q.x += nx * over * (iq / sum); q.y += ny * over * (iq / sum);
        if (it) continue;
        const rvx = q.vx - p.vx, rvy = q.vy - p.vy, rv = rvx * nx + rvy * ny;
        if (rv < 0) {
          const e = Math.min(bounce(p), bounce(q)), jn = -(1 + e) * rv / sum;
          p.vx -= jn * ip * nx; p.vy -= jn * ip * ny; q.vx += jn * iq * nx; q.vy += jn * iq * ny;
          // friction along the contact, and a spin from it
          const tx = -ny, ty = nx, vt = rvx * tx + rvy * ty, jt = -Math.sign(vt) * Math.min(Math.abs(vt), 0.5 * jn * sum) / sum;
          p.vx -= jt * ip * tx; p.vy -= jt * ip * ty; q.vx += jt * iq * tx; q.vy += jt * iq * ty;
          if (p.d.kind !== 'plush') p.va -= vt * 0.4; if (q.d.kind !== 'plush') q.va += vt * 0.4;
          if (-rv > 8) sound.play('thud', -rv / 30);
        }
      }
      // the ribbon has the last word: nothing ends a step inside it
      for (const b of B) if (!b.held && !b.fly) floorContact(b, dt);
    };
    // Tidy up: once nobody has touched anything for a moment and the pile is
    // still, anyone out of place glides home on a little arc, one after another.
    // Homes are packed along the ribbon so they never overlap. Phones keep a pile.
    function homes() {
      const n = B.length; if (!n) return;
      const pack = (gap) => {
        const xs = []; let x = X0 + B[0].r + 6;
        xs.push(x);
        for (let k = 1; k < n; k++) {
          const need = B[k - 1].r + B[k].r + gap, y0 = fl(x) - B[k - 1].r;
          let nx = x + need * 0.6;
          while (nx < W * 3 && Math.hypot(nx - x, (fl(nx) - B[k].r) - y0) < need) nx += 1;
          xs.push(nx); x = nx;
        }
        return xs;
      };
      let lo = 2, hi = 400, xs = pack(lo);
      for (let it = 0; it < 18; it++) { const mid = (lo + hi) / 2, t = pack(mid); if (t[n - 1] + B[n - 1].r <= W - 6) { lo = mid; xs = t; } else hi = mid; }
      B.forEach((b, k) => { b.home = xs[k]; });
    }
    const tidy = (dt) => {
      if (SMALL() || reduced) return;
      if (tidying) {
        let busy = false;
        for (const b of B) {
          const f = b.fly; if (!f) continue;
          f.t += dt; const u = Math.max(0, Math.min(1, f.t / f.T)), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
          if (f.t < 0) { busy = true; continue; }
          b.x = f.x0 + (f.x1 - f.x0) * e;
          b.y = f.y0 + (f.y1 - f.y0) * e - f.h * 4 * u * (1 - u);
          b.vx = 0; b.vy = 0;
          b.a = b.d.kind === 'plush' ? f.a0 * (1 - e) : f.a0 + ((b.x - f.x0) / b.r) * 57.3;
          if (u >= 1) { b.fly = null; b.sqv = (b.sqv || 0) + 0.05; if (f.h > 20) sound.play('thud', 0.25); } else busy = true;
        }
        if (!busy) tidying = false;
        return;
      }
      quiet += dt;
      if (quiet < 80 || B.some((b) => b.held || Math.hypot(b.vx, b.vy) > 0.6)) return;
      const out = B.filter((b) => b.home != null && (Math.abs(b.x - b.home) > 5 || Math.abs(b.y - (fl(b.home) - b.r)) > 5));
      if (!out.length) return;
      out.sort((p, q) => Math.abs(q.x - q.home) - Math.abs(p.x - p.home));
      out.forEach((b, k) => {
        const x1 = b.home, y1 = fl(x1) - b.r, dx = Math.abs(x1 - b.x);
        b.fly = { x0: b.x, y0: b.y, x1, y1, a0: ((b.a % 360) + 540) % 360 - 180, h: Math.min(90, 18 + dx * 0.22), T: 26 + Math.min(20, dx * 0.05), t: -k * 7 };
      });
      tidying = true; quiet = -9999; // once per quiet spell
    };
    const tick = (t) => {
      const dt = Math.min(2, (t - last) / 16.67); last = t;
      if (visible) {
        refresh(); for (let k = 0; k < 4; k++) step(dt / 4);
        for (const b of B) { b.sqv = ((b.sqv || 0) - (b.sq || 0) * 0.28 * dt) * Math.pow(0.72, dt); b.sq = Math.max(-0.12, Math.min(0.2, (b.sq || 0) + b.sqv * dt)); if (Math.abs(b.sq) < 0.001 && Math.abs(b.sqv) < 0.001) { b.sq = 0; b.sqv = 0; } }
        tidy(dt);
        paint();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf); offs.forEach((f) => f()); io.disconnect(); ro.disconnect();
      removeEventListener('aotp:enter', reEnter); removeEventListener('pointermove', brush); if (tiltOk) removeEventListener('deviceorientation', onTilt);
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
