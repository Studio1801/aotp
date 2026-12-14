'use client';
import { asset } from '../lib/links.js';
import { sound } from '../lib/sound.js';

export const CREW = [
  { id: 'raury', name: 'Raury', kind: 'the lion', line: 'Loud on purpose.', more: 'Walks in like the room was waiting on her.', drink: 'Injeolmi Latte', img: '/aotp/raury.webp' },
  { id: 'cottyn', name: 'Cottyn', kind: 'the lamb', line: 'Soft is not weak.', more: 'Holds the door for the girl who is scared to walk in.', drink: 'Leite Ninho Matcha', img: '/aotp/cottyn.webp' },
  { id: 'whyspr', name: 'Whyspr', kind: 'the dove', line: 'Small voice. Never wrong.', more: 'The nudge you keep hearing.', drink: 'Black Sesame Coconut Matcha', img: '/aotp/whyspr.webp' },
];

// The short Crew moment: pick whose energy the event has. It re-colors the section
// and rides along on the Crew Card in the request.
export default function CrewPicker({ crew, onCrew, onGo }) {
  const sel = CREW.find((c) => c.id === crew);
  return (
    <section className={`crewpick ${crew || 'none'}`} id="crew" aria-label="Whose energy is it">
      <div className="wrap">
        <div className="cp-head rise">
          <span className="sticker">Three at the table</span>
          <h2>Whose energy <em>is it?</em></h2>
        </div>
        <div className="cp-row" role="radiogroup" aria-label="Pick a crew member">
          {CREW.map((c) => (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={crew === c.id}
              className={`cp-opt${crew === c.id ? ' on' : ''}${crew && crew !== c.id ? ' dim' : ''}`}
              onClick={() => { sound.play('pop'); onCrew(crew === c.id ? null : c.id); }}
              data-cursor={crew === c.id ? 'That’s her' : `${c.name}?`}
              data-cursor-kind="pour"
            >
              <img src={asset(c.img)} alt="" draggable="false" />
              <span className="cp-name">{c.name}</span>
              <span className="cp-kind">{c.kind}</span>
            </button>
          ))}
        </div>
        <div className="cp-out" aria-live="polite">
          {sel ? (
            <div className="cp-say" key={sel.id}>
              <p className="cp-line"><b>{sel.line}</b> <em>{sel.more}</em></p>
              <p className="cp-drink">Her drink on the cart: <b>{sel.drink}</b></p>
              <button type="button" className="btn" onClick={onGo} data-cursor="Bring it" data-cursor-kind="go">Bring {sel.name} energy <span className="ar" aria-hidden="true">→</span></button>
            </div>
          ) : (
            <p className="cp-hint">Tap one. Her vibe rides along on your request.</p>
          )}
        </div>
      </div>
    </section>
  );
}
