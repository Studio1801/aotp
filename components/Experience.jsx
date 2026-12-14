'use client';
import { useState } from 'react';
import Packages from './Packages.jsx';
import CrewPicker from './CrewPicker.jsx';
import RequestFlow from './RequestFlow.jsx';
import useReveal from './useReveal.js';
import { BOARD_HREF } from '../lib/links.js';

export default function Experience({ gen }) {
  const [preset, setPreset] = useState(null);
  const [crew, setCrew] = useState(null);
  useReveal();
  const toRequest = () => document.getElementById('request')?.scrollIntoView({ behavior: 'smooth' });
  return (
    <>
      <Packages gen={gen} onPick={(id) => setPreset({ id, n: Date.now() })} />
      <CrewPicker crew={crew} onCrew={setCrew} onGo={toRequest} />
      <RequestFlow gen={gen} preset={preset} crew={crew} />
      <section className="boardcta">
        <div className="wrap rise">
          <p>Run the café? <em>Every request, one board.</em></p>
          <a className="btn" href={BOARD_HREF} data-cursor="Peek" data-cursor-kind="go">Open the Crew board <span className="ar" aria-hidden="true">→</span></a>
        </div>
      </section>
    </>
  );
}
