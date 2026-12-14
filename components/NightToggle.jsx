'use client';
import { useEffect, useState } from 'react';
import { sound } from '../lib/sound.js';

// North Star szn after dark: flips the palette, lights a star field, and leaves
// a trail of little stars behind the cursor.
export default function NightToggle() {
  const [night, setNight] = useState(false);
  useEffect(() => {
    let on = false;
    try { on = localStorage.getItem('aotp-night') === '1'; } catch {}
    if (on) { setNight(true); document.documentElement.classList.add('night'); }
  }, []);
  useEffect(() => {
    if (!night) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !matchMedia('(pointer: fine)').matches) return;
    let last = 0;
    const trail = (e) => {
      const t = performance.now();
      if (t - last < 45) return;
      last = t;
      const s = document.createElement('span');
      s.className = 'startrail';
      s.textContent = '★';
      s.style.left = `${e.clientX}px`; s.style.top = `${e.clientY}px`;
      s.style.fontSize = `${8 + Math.random() * 10}px`;
      document.body.appendChild(s);
      s.animate([{ opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }, { opacity: 0, transform: `translate(calc(-50% + ${(Math.random() - 0.5) * 30}px), calc(-50% + ${10 + Math.random() * 30}px)) scale(.3) rotate(90deg)` }], { duration: 900, easing: 'ease-out' }).onfinish = () => s.remove();
    };
    addEventListener('pointermove', trail, { passive: true });
    return () => removeEventListener('pointermove', trail);
  }, [night]);
  const toggle = () => {
    const v = !night;
    setNight(v);
    const root = document.documentElement;
    root.classList.add('theme-fade');
    root.classList.toggle('night', v);
    setTimeout(() => root.classList.remove('theme-fade'), 700);
    try { localStorage.setItem('aotp-night', v ? '1' : '0'); } catch {}
    sound.play(v ? 'chime' : 'pop');
  };
  return (
    <button type="button" className="nightbtn" aria-pressed={night} onClick={toggle} aria-label={night ? 'Switch to day' : 'Switch to North Star night mode'} data-cursor={night ? 'Lights up' : 'After dark'} data-cursor-kind="pour">
      <span aria-hidden="true">★</span>
    </button>
  );
}
