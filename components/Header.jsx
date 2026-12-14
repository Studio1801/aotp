'use client';
import { useEffect, useState } from 'react';
import { asset, BOARD_HREF, HOME_HREF } from '../lib/links.js';
import SoundToggle from './SoundToggle.jsx';
import OpenNow from './OpenNow.jsx';
import NightToggle from './NightToggle.jsx';

export default function Header({ solid = false }) {
  const [scrolled, setScrolled] = useState(solid);
  useEffect(() => {
    if (solid) { setScrolled(true); return; }
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [solid]);
  return (
    <header className={`hdr${scrolled ? ' solid' : ''}`}>
      <div className="wrap">
        <a href={`${HOME_HREF}#top`} aria-label="AOTP Café home" {...(solid ? { 'data-curtain': '' } : {})}>
          <span className="logo hl" role="img" aria-label="AOTP Café"><i /><img src={asset('/aotp/logo-star.png')} alt="" /></span>
        </a>
        <OpenNow />
        <nav aria-label="Primary">
          <a href={`${HOME_HREF}#ways`} {...(solid ? { 'data-curtain': '' } : {})}>Ways in</a>
          <a href={`${HOME_HREF}#request`} {...(solid ? { 'data-curtain': '' } : {})}>Request</a>
          <a href={BOARD_HREF} data-curtain="">Crew board</a>
        </nav>
        <NightToggle />
        <SoundToggle />
        <a className="btn" href={`${HOME_HREF}#ways`} {...(solid ? { 'data-curtain': '' } : {})} data-cursor="Let's go" data-cursor-kind="go">Book an event</a>
      </div>
    </header>
  );
}
