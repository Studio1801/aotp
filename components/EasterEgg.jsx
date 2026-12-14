'use client';
import { useEffect } from 'react';
import { asset } from '../lib/links.js';
import { sound } from '../lib/sound.js';

// Type "aotp" anywhere (outside a field) and the crew rains down.
export default function EasterEgg() {
  useEffect(() => {
    let buf = '';
    const key = (e) => {
      if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
      buf = (buf + e.key.toLowerCase()).slice(-4);
      if (buf !== 'aotp') return;
      buf = '';
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      sound.play('chime');
      const icons = ['raury', 'cottyn', 'whyspr'];
      for (let i = 0; i < 70; i++) {
        const s = document.createElement('span');
        s.className = 'rain';
        s.style.left = `${Math.random() * 100}vw`;
        s.style.setProperty('--m', `url(${asset(`/aotp/px-${icons[i % 3]}.png`)})`);
        s.style.background = ['#1a1114', '#f08a2c', '#ff9fb2'][i % 3];
        document.body.appendChild(s);
        s.animate([
          { transform: `translateY(-10vh) rotate(0deg)` },
          { transform: `translateY(110vh) rotate(${(Math.random() - 0.5) * 720}deg)` },
        ], { duration: 1600 + Math.random() * 1600, delay: Math.random() * 900, easing: 'cubic-bezier(.4,0,.7,1)', fill: 'both' }).onfinish = () => s.remove();
      }
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, []);
  return null;
}
