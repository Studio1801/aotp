'use client';
import { useEffect, useState } from 'react';
import { asset, BOARD_HREF, HOME_HREF } from '../lib/links.js';
import SoundToggle from './SoundToggle.jsx';

export default function Header({ solid = false }) {
  const [scrolled, setScrolled] = useState(solid);
  useEffect(() => {
    if (solid) return;
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [solid]);
  return (
    <header className={`hdr${scrolled ? ' solid' : ''}`}>
      <div className="wrap">
        <a href={`${HOME_HREF}#top`} aria-label="AOTP Café home">
          <img className="logo" src={asset('/aotp/logo.png')} alt="AOTP Café" width="88" height="41" />
        </a>
        <nav aria-label="Primary">
          <a href={`${HOME_HREF}#ways`}>Ways in</a>
          <a href={`${HOME_HREF}#request`}>Request</a>
          <a href={BOARD_HREF}>Crew board</a>
        </nav>
        <SoundToggle />
        <a className="btn" href={`${HOME_HREF}#ways`} data-cursor="Let's go" data-cursor-kind="go">Book an event</a>
      </div>
    </header>
  );
}
