'use client';
import { useState } from 'react';
import { asset } from '../lib/links.js';
import { sound } from '../lib/sound.js';
import Split from './Split.jsx';

export const CREW = [
  { id: 'raury', name: 'Raury', kind: 'the lion', line: 'Loud on purpose.', more: 'Walks in like the room was waiting on her.', drink: 'Injeolmi Latte', img: '/aotp/raury.webp' },
  { id: 'cottyn', name: 'Cottyn', kind: 'the lamb', line: 'Soft is not weak.', more: 'Holds the door for the girl who is scared to walk in.', drink: 'Leite Ninho Matcha', img: '/aotp/cottyn.webp' },
  { id: 'whyspr', name: 'Whyspr', kind: 'the dove', line: 'Small voice. Never wrong.', more: 'The nudge you keep hearing.', drink: 'Black Sesame Coconut Matcha', img: '/aotp/whyspr.webp' },
];

// Their own question, as a 3-tap quiz. Answers map to Raury, Cottyn, Whyspr.
const QUIZ = [
  { q: 'You walk into the party. You…', a: ['Announce yourself.', 'Find the girl standing alone.', 'Clock the vibe from the corner.'] },
  { q: 'Your order?', a: ['The richest thing on the board.', 'Something milky and sweet.', 'Whatever the barista whispers.'] },
  { q: 'Your friends call you…', a: ['Too much. (Compliment.)', 'The soft one.', 'Always right, eventually.'] },
];

export default function CrewPicker({ crew, onCrew, onGo }) {
  const [mode, setMode] = useState('pick'); // pick | quiz
  const [qi, setQi] = useState(0);
  const [score, setScore] = useState([0, 0, 0]);
  const sel = CREW.find((c) => c.id === crew);

  const answer = (k) => {
    const s = score.map((v, i) => v + (i === k ? 1 : 0));
    sound.play('tick');
    if (qi < QUIZ.length - 1) { setScore(s); setQi(qi + 1); return; }
    const best = s.indexOf(Math.max(...s));
    onCrew(CREW[best].id);
    sound.play('chime');
    setMode('pick'); setQi(0); setScore([0, 0, 0]);
  };

  return (
    <section className={`crewpick ${crew || 'none'}`} id="crew" aria-label="Whose energy is it">
      <div className="wrap">
        <div className="cp-head rise">
          <span className="sticker">Three at the table</span>
          <Split>Are you a Raury, a Cottyn <em>or a Whyspr?</em></Split>
          <div className="cp-modes" role="group" aria-label="How to pick">
            <button type="button" aria-pressed={mode === 'pick'} onClick={() => setMode('pick')}>Just pick</button>
            <button type="button" aria-pressed={mode === 'quiz'} onClick={() => { setMode('quiz'); setQi(0); setScore([0, 0, 0]); }}>Take the 3-tap quiz</button>
          </div>
        </div>

        {mode === 'quiz' ? (
          <div className="quiz" key={qi}>
            <div className="qbar" aria-hidden="true">{QUIZ.map((_, i) => <span key={i} className={i <= qi ? 'on' : ''} />)}</div>
            <p className="qq">{QUIZ[qi].q}</p>
            <div className="qa">
              {QUIZ[qi].a.map((a, k) => (
                <button key={a} type="button" onClick={() => answer(k)} data-cursor="That one" data-cursor-kind="pour">
                  <span className="px" style={{ '--m': `url(${asset(`/aotp/px-${CREW[k].id}.png`)})` }} aria-hidden="true" />
                  {a}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="cp-row" role="radiogroup" aria-label="Pick a crew member">
            {CREW.map((c) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={crew === c.id}
                className={`cp-opt ${c.id}${crew === c.id ? ' on' : ''}${crew && crew !== c.id ? ' dim' : ''}`}
                onClick={() => { sound.play('pop'); onCrew(crew === c.id ? null : c.id); }}
                data-cursor={crew === c.id ? 'That’s her' : `${c.name}?`}
                data-cursor-kind="pour"
              >
                <span className="blob" aria-hidden="true" />
                <img src={asset(c.img)} alt="" draggable="false" />
                <span className="cp-name">{c.name}</span>
                <span className="cp-kind">{c.kind}</span>
              </button>
            ))}
          </div>
        )}

        <div className="cp-out" aria-live="polite">
          {sel && mode === 'pick' ? (
            <div className="cp-say" key={sel.id}>
              <p className="cp-line"><b>{sel.line}</b> <em>{sel.more}</em></p>
              <p className="cp-drink">Her drink on the cart: <b>{sel.drink}</b></p>
              <button type="button" className="btn" onClick={onGo} data-cursor="Bring it" data-cursor-kind="go">Bring {sel.name} energy <span className="ar" aria-hidden="true">→</span></button>
            </div>
          ) : mode === 'pick' ? (
            <p className="cp-hint">Tap one, or take the quiz. Her vibe rides along on your request.</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
