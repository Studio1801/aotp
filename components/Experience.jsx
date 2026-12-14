'use client';
import { useState } from 'react';
import Packages from './Packages.jsx';
import RequestFlow from './RequestFlow.jsx';
import useReveal from './useReveal.js';
import { BOARD_HREF } from '../lib/links.js';

export default function Experience({ gen }) {
  const [preset, setPreset] = useState(null);
  useReveal();
  return (
    <>
      <Packages gen={gen} onPick={(id) => setPreset({ id, n: Date.now() })} />
      <RequestFlow gen={gen} preset={preset} />
      <section style={{ background: 'var(--pink)', padding: '56px 0' }}>
        <div className="wrap rise" style={{ display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center', justifyContent: 'space-between' }}>
          <p style={{ margin: 0, fontFamily: 'var(--serif)', fontWeight: 700, fontSize: 'clamp(30px,5vw,56px)', lineHeight: 1 }}>
            Run the café? <em style={{ fontWeight: 500 }}>Every request, one board.</em>
          </p>
          <a className="btn" href={BOARD_HREF}>Open the Crew board <span className="ar" aria-hidden="true">→</span></a>
        </div>
      </section>
    </>
  );
}
