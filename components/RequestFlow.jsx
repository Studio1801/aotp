'use client';
import { useEffect, useRef, useState } from 'react';
import Scene from './Scene.jsx';
import { PACKAGES, pkgById, MONTHS, MON, DOW, todayLocal, toIso, fmtDate, parseIso, STORE_KEY } from '../lib/data.js';
import { asset, BOARD_HREF } from '../lib/links.js';
import usePrefersReducedMotion from './usePrefersReducedMotion.js';
import { sound } from '../lib/sound.js';
import { beadsToText } from './CraftTable.jsx';
import RoomScene from './RoomScene.jsx';
import Split from './Split.jsx';

const EMPTY = { pkg: null, date: null, city: '', guests: 20, occasion: '', vision: '', craft: false, name: '', phone: '', email: '' };
const PRESETS = [10, 25, 50, 100];
const NEXT_LABEL = ['Next', 'Next', 'Next', 'Next', 'Review it', 'Put your order in'];

function useCountUp(target, reduced) {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (reduced) { setShown(target); from.current = target; return; }
    const start = performance.now(), a = from.current, dur = 520;
    let raf = 0;
    const tick = (t) => {
      const k = Math.min(1, (t - start) / dur), e = 1 - Math.pow(1 - k, 3);
      const v = Math.round(a + (target - a) * e);
      setShown(v);
      from.current = v;
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, reduced]);
  return shown;
}

function Calendar({ value, onPick }) {
  const today = todayLocal();
  const [m, setM] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const first = m.getDay(), days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
  const atStart = m <= new Date(today.getFullYear(), today.getMonth(), 1);
  const cells = [];
  for (let i = 1; i <= days; i++) {
    const d = new Date(m.getFullYear(), m.getMonth(), i), k = toIso(d);
    cells.push(
      <button key={k} type="button" disabled={d <= today} className={+d === +today ? 'today' : ''} aria-pressed={value === k} aria-label={fmtDate(k)} onClick={() => onPick(k)}>{i}</button>
    );
  }
  return (
    <div className="cal">
      <header>
        <button type="button" aria-label="Previous month" disabled={atStart} onClick={() => setM(new Date(m.getFullYear(), m.getMonth() - 1, 1))}>←</button>
        <b>{MONTHS[m.getMonth()]} {m.getFullYear()}</b>
        <button type="button" aria-label="Next month" onClick={() => setM(new Date(m.getFullYear(), m.getMonth() + 1, 1))}>→</button>
      </header>
      <div className="days">
        {DOW.map((d) => <span key={d} className="dw" aria-hidden="true">{d[0]}</span>)}
        {Array.from({ length: first }, (_, i) => <span key={`b${i}`} />)}
        {cells}
      </div>
    </div>
  );
}

const STAMP_LABELS = ['Way in', 'Date', 'Crowd', 'Vision', 'You', 'Sent'];
const ICONS = ['raury', 'cottyn', 'whyspr'];

// A live mini event that builds as you answer: the scene, a date ticket,
// a pixel crowd that grows with the guest count, the craft table, her energy.
function Diorama({ f, crew, beads }) {
  const p = f.pkg && pkgById(f.pkg);
  const per = f.guests > 60 ? Math.ceil(f.guests / 60) : 1;
  const d = f.date ? parseIso(f.date) : null;
  return (
    <div className={`diorama${p ? ' has' : ''}`}>
      <RoomScene pkg={p ? f.pkg : null} guests={f.guests} craft={f.craft} crew={crew} />
      {d ? (
        <div className="ticket" key={f.date}><small>{MON[d.getMonth()]}</small><b>{d.getDate()}</b><small>{DOW[d.getDay()]}</small></div>
      ) : null}
      {f.craft && beads.length ? <div className="dio-beads" aria-hidden="true">{beads.slice(0, 12).map((b, i) => <i key={i} className={b.t === 'l' ? 'l' : 'c'}>{b.t === 'l' ? b.c : b.c === 'star' ? '★' : b.c === 'pearl' ? '•' : '♥'}</i>)}</div> : null}
      {p ? <span className="dio-count">{p.name} · {f.guests} guests{per > 1 ? ` · each is ${per}` : ''}</span> : null}
    </div>
  );
}

// Each way in is an admission ticket: the setup drawn on the main part,
// the price on a perforated stub, and a star punched through it when picked.
function splitPrice(p) {
  const m = p.match(/^(from(?: a flat)?) (.*)$/);
  return m ? [m[1], m[2]] : ['', p.replace(' to the vision', ''), 'to the vision'];
}
function Ticket({ o, i, on, dim, pick }) {
  const [small, big, after] = splitPrice(o.price);
  const ref = useRef(null);
  const move = (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--mx', `${((e.clientX - r.left) / r.width).toFixed(3)}`);
    ref.current.style.setProperty('--my', `${((e.clientY - r.top) / r.height).toFixed(3)}`);
  };
  return (
    <li className={`tk-li${on ? ' on' : ''}${dim ? ' dim' : ''}`} style={{ '--i': i }}>
      <button type="button" ref={ref} className="tk" aria-pressed={on} onClick={pick} onPointerMove={move} data-cursor={on ? 'Picked' : 'Pick it'} data-cursor-kind="go">
        <span className="tk-main">
          <span className="tk-no">No. 0{i + 1} <span>·</span> {o.sub}</span>
          <b className="tk-name">{o.name}</b>
          <span className="tk-desc">{o.desc}</span>
          <span className="tk-art" aria-hidden="true"><RoomScene pkg={o.id} guests={o.id === 'room' ? 4 : o.id === 'drop' ? 6 : 10} bare /></span>
        </span>
        <span className="tk-stub">
          <span className="tk-admit">Admit your people</span>
          <span className="tk-price">{small ? <small>{small}</small> : null}<b>{big}</b>{after ? <small>{after}</small> : null}</span>
          <span className="tk-bars" aria-hidden="true" />
          <span className="tk-serial">AOTP-0{i + 1}</span>
          <span className="tk-punch" aria-hidden="true" />
        </span>
        <span className="tk-stamp" aria-hidden="true">Picked<i>★</i></span>
      </button>
    </li>
  );
}

// The live summary is their real Crew Card: a stamp per step, tilts with the
// cursor, and flips over when the request goes in.
function CrewCard({ f, gen, reached, done, refId, crew, beads }) {
  const p = f.pkg && pkgById(f.pkg);
  const card = useRef(null);
  const row = (label, v) => <><dt>{label}</dt><dd className={v ? '' : 'empty'}>{v || 'Not yet'}</dd></>;
  const move = (e) => {
    if (e.pointerType !== 'mouse' || e.target.closest('.room3d')) return;
    const r = card.current.getBoundingClientRect();
    card.current.style.setProperty('--ty', `${(((e.clientX - r.left) / r.width) - 0.5) * 14}deg`);
    card.current.style.setProperty('--tx', `${(0.5 - (e.clientY - r.top) / r.height) * 10}deg`);
  };
  const leave = () => { card.current.style.setProperty('--ty', '0deg'); card.current.style.setProperty('--tx', '0deg'); };
  return (
    <aside className="cardwrap" aria-label="Your request so far">
      <div className={`crewcard${done ? ' flipped' : ''}`} ref={card} onPointerMove={move} onPointerLeave={leave}>
        <div className="face front">
          <div className="cc-top">
            <span>Crew member</span>
            <span className="cc-logo" role="img" aria-label="AOTP Café" />
          </div>
          <div className="cc-id"><span className="bars" aria-hidden="true">||| || |||| | ||| || ||||</span><span>Crew since Era 1</span></div>
          <Diorama f={f} crew={crew} beads={beads} />
          <h4>{f.name.trim() || 'Your name here'}</h4>
          <p className="cc-status">Status <b>{done ? 'Sent to the crew' : reached ? 'Planning' : 'New'}</b></p>
          <dl>
            {row('Way in', p ? `${p.name} · ${p.price}` : '')}
            {row('Date', f.date ? fmtDate(f.date) + (f.city ? ` · ${f.city}` : '') : '')}
            {row('Guests', `${f.guests}${f.occasion ? ` · ${f.occasion}` : ''}`)}
            {row('Energy', crew ? crew[0].toUpperCase() + crew.slice(1) : '')}
            {row('Extras', f.craft ? (beads.length ? `Craft table · bracelet ${beadsToText(beads).replace(/\(\w+\)/g, '♥')}` : 'Craft table') : '')}
          </dl>
          <ol className="stamps" aria-label={`${Math.min(reached, 6)} of 6 steps stamped`}>
            {STAMP_LABELS.map((l, i) => (
              <li key={l} className={i < reached ? 'got' : ''} title={l}><span className="px" style={{ '--m': `url(${asset(`/aotp/px-${['raury', 'cottyn', 'whyspr'][i % 3]}.png`)})` }} /></li>
            ))}
          </ol>
          <p className="note">{reached >= 6 ? 'All six stamps. It\u2019s in.' : `${6 - Math.min(reached, 6)} stamps to send it. No deposit here.`}</p>
        </div>
        <div className="face back">
          <span className="cc-top"><span>Request</span><b>{refId}</b></span>
          <p className="big">It&apos;s <em>in.</em></p>
          <p className="note">The crew writes back within two days. Need it sooner? (813) 586-3085.</p>
        </div>
      </div>
    </aside>
  );
}

function burst(from) {
  if (!from || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = from.getBoundingClientRect();
  const icons = ['px-raury', 'px-cottyn', 'px-whyspr'];
  const colors = ['#1a1114', '#f08a2c', '#ff8fa3', '#fff7f8'];
  for (let i = 0; i < 42; i++) {
    const s = document.createElement('span');
    s.className = 'confetti';
    s.style.left = `${r.left + r.width / 2}px`;
    s.style.top = `${r.top + r.height / 3}px`;
    s.style.background = colors[i % colors.length];
    s.style.setProperty('--m', `url(${asset(`/aotp/${icons[i % 3]}.png`)})`);
    document.body.appendChild(s);
    const a = Math.random() * Math.PI * 2, v = 160 + Math.random() * 320;
    const dx = Math.cos(a) * v, dy = Math.sin(a) * v - 180;
    s.animate(
      [
        { transform: 'translate(-50%,-50%) scale(.4) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${(Math.random() - 0.5) * 540}deg)`, opacity: 1, offset: 0.6 },
        { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy + 340}px)) scale(.9) rotate(${(Math.random() - 0.5) * 720}deg)`, opacity: 0 },
      ],
      { duration: 1500 + Math.random() * 700, easing: 'cubic-bezier(.2,.7,.3,1)' }
    ).onfinish = () => s.remove();
  }
}

export default function RequestFlow({ gen, preset, crew, bracelet }) {
  const reduced = usePrefersReducedMotion();
  const [f, setF] = useState(EMPTY);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [ref, setRef] = useState('');
  const [reached, setReached] = useState(0);
  const cardRef = useRef(null);
  const top = useRef(null);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const guestsShown = useCountUp(f.guests, reduced);
  const beads = bracelet?.beads || [];
  useEffect(() => { window.dispatchEvent(new CustomEvent('aotp:progress', { detail: { reached: step === 6 ? 6 : reached, step } })); }, [reached, step]);
  // Drag the big number up or down to scrub the guest count.
  const scrub = (e) => {
    const el = e.currentTarget, y0 = e.clientY, g0 = f.guests;
    el.setPointerCapture(e.pointerId); el.classList.add('scrubbing');
    let lastTick = g0;
    const mv = (ev) => { const g = Math.max(1, Math.min(300, Math.round(g0 + (y0 - ev.clientY) / 4))); if (g !== lastTick) { lastTick = g; sound.play('tick'); } setF((s) => ({ ...s, guests: g })); };
    const up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.classList.remove('scrubbing'); };
    el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up);
  };
  useEffect(() => { if (bracelet) setF((s) => ({ ...s, craft: true })); }, [bracelet]);

  const go = (i, d = 1) => {
    setDir(d);
    setStep(i);
    setReached((r) => { if (i > r && i < 6) sound.play('stamp'); return Math.max(r, i); });
    const el = top.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };

  // A package scene was tapped: preselect it and move on to the date.
  useEffect(() => {
    if (!preset) return;
    setF((s) => ({ ...s, pkg: preset.id }));
    setDir(1);
    setStep(1);
    setReached((r) => Math.max(r, 1));
    document.getElementById('request')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset]);

  const valid = [
    !!f.pkg,
    !!f.date,
    f.guests > 0,
    true,
    !!(f.name.trim() && (f.phone.trim() || /\S+@\S+\.\S+/.test(f.email))),
    true,
  ][step] ?? true;

  const submit = () => {
    const t = todayLocal();
    const id = `AOTP-${String(t.getMonth() + 1).padStart(2, '0')}${String(t.getDate()).padStart(2, '0')}-${Math.floor(Math.random() * 90 + 10)}`;
    const rec = { id, name: f.name.trim(), occasion: f.occasion || 'Event request', pkg: f.pkg, date: f.date, guests: f.guests, city: f.city || 'Tampa', phone: f.phone, email: f.email, vision: (f.vision || 'No notes yet.') + (f.craft ? ' Wants the craft table.' : '') + (beads.length ? ` Bracelet: ${beadsToText(beads)}.` : '') + (crew ? ` ${crew[0].toUpperCase() + crew.slice(1)} energy.` : ''), status: 'New', fresh: true, crew: crew || null };
    try {
      const list = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
      localStorage.setItem(STORE_KEY, JSON.stringify([rec, ...list].slice(0, 20)));
    } catch { /* storage can be off; the confirmation still shows */ }
    setRef(id);
    go(6, 1);
    sound.play('flip');
    setTimeout(() => { burst(cardRef.current); sound.play('chime'); }, 380);
  };

  const p = f.pkg && pkgById(f.pkg);
  const cls = `step${dir < 0 ? ' back' : ''}`;

  return (
    <section className="req" id="request" aria-label="Event request">
      <div className="wrap">
        <div className="head rise">
          <Split>Put your <em>order in</em></Split>
          <p>Six quick steps. No payment, no deposit. The crew writes back within two days.</p>
        </div>
        <div className="grid">
          <div ref={top}>
            <div className="stepbars" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= Math.min(step, 5) ? 'on' : ''} />)}</div>

            {step === 0 && (
              <div className={cls} key="s0">
                <p className="stepno">Step 1 of 6</p>
                <h3>Pick your <em>way in</em></h3>
                <p className="lede">Quoted ones get priced to the vision.</p>
                <ul className="tickets">
                  {PACKAGES.map((o, i) => <Ticket key={o.id} o={o} i={i} on={f.pkg === o.id} dim={!!f.pkg && f.pkg !== o.id} pick={() => { if (f.pkg !== o.id) sound.play('stamp'); setF((s) => ({ ...s, pkg: o.id })); }} />)}
                </ul>
              </div>
            )}

            {step === 1 && (
              <div className={cls} key="s1">
                <p className="stepno">Step 2 of 6</p>
                <h3>Lock a <em>date</em></h3>
                <p className="lede">{p ? `${p.name} it is. ` : ''}Pick the day. The crew confirms it's open when they write back.</p>
                <Calendar value={f.date} onPick={(k) => setF((s) => ({ ...s, date: k }))} />
                <label className="f" htmlFor="city">City</label>
                <input className="in" id="city" placeholder="Tampa" autoComplete="address-level2" value={f.city} onChange={set('city')} />
              </div>
            )}

            {step === 2 && (
              <div className={cls} key="s2">
                <p className="stepno">Step 3 of 6</p>
                <h3>Who's <em>pulling up</em></h3>
                <p className="lede">A rough head count is fine. Your crew, your call.</p>
                <div className="counter">
                  <button type="button" aria-label="Fewer guests" onClick={() => setF((s) => ({ ...s, guests: Math.max(1, s.guests - (s.guests > 20 ? 5 : 1)) }))}>−</button>
                  <output aria-live="polite" aria-label={`${f.guests} guests`} onPointerDown={scrub} data-cursor="Drag up or down" data-cursor-kind="grab">{guestsShown}</output>
                  <button type="button" aria-label="More guests" onClick={() => setF((s) => ({ ...s, guests: s.guests + (s.guests >= 20 ? 5 : 1) }))}>+</button>
                </div>
                <input
                  className="range"
                  type="range"
                  min="1"
                  max="150"
                  value={f.guests}
                  aria-label="Guest count"
                  style={{ '--fill': `${(f.guests / 150) * 100}%` }}
                  onChange={(e) => setF((s) => ({ ...s, guests: Number(e.target.value) }))}
                />
                <div className="chips">
                  {PRESETS.map((g) => <button key={g} type="button" aria-pressed={f.guests === g} onClick={() => setF((s) => ({ ...s, guests: g }))}>{g}{g === 100 ? '+' : ''}</button>)}
                </div>
                <label className="f" htmlFor="occ">Brand or occasion</label>
                <input className="in" id="occ" placeholder="Her 30th. A launch. A shower." value={f.occasion} onChange={set('occasion')} />
              </div>
            )}

            {step === 3 && (
              <div className={cls} key="s3">
                <p className="stepno">Step 4 of 6</p>
                <h3>Tell us <em>the vision</em></h3>
                <p className="lede">Colors, the vibe, the drinks you're dreaming of. The more you say, the faster we quote.</p>
                <label className="f" htmlFor="vision">The vision</label>
                <textarea className="in" id="vision" placeholder="Pink everything, Cottyn's Leite Ninho Matcha for the whole table, photos at 4." value={f.vision} onChange={set('vision')} />
                <label className="craft" htmlFor="craft">
                  <img src={asset('/aotp/craft-table.jpg')} alt="" />
                  <span><b>Add the craft table</b><small>Your guests customize the pieces right there. It goes on your quote.</small></span>
                  <input type="checkbox" className="sw" id="craft" checked={f.craft} onChange={set('craft')} />
                </label>
              </div>
            )}

            {step === 4 && (
              <div className={cls} key="s4">
                <p className="stepno">Step 5 of 6</p>
                <h3>Where do we <em>write back</em></h3>
                <p className="lede">Text is fastest. Phone or email, one is enough.</p>
                <label className="f" htmlFor="nm">Name</label>
                <input className="in" id="nm" autoComplete="name" value={f.name} onChange={set('name')} />
                <label className="f" htmlFor="ph">Phone</label>
                <input className="in" id="ph" type="tel" placeholder="So we can text you back" autoComplete="tel" value={f.phone} onChange={set('phone')} />
                <label className="f" htmlFor="em">Email</label>
                <input className="in" id="em" type="email" autoComplete="email" value={f.email} onChange={set('email')} />
              </div>
            )}

            {step === 5 && (
              <div className={cls} key="s5">
                <p className="stepno">Step 6 of 6</p>
                <h3>Look it <em>over</em></h3>
                <p className="lede">Tap change on anything that's off.</p>
                <ul className="review">
                  {[
                    ['Way in', p ? p.name : '', 0],
                    ['Date', f.date ? fmtDate(f.date) + (f.city ? ` · ${f.city}` : '') : '', 1],
                    ['Guests', `${f.guests}${f.occasion ? ` · ${f.occasion}` : ''}`, 2],
                    ['Vision', (f.vision || "Nothing yet. We'll ask.") + (f.craft ? ' · Craft table added' : ''), 3],
                    ['You', [f.name, f.phone, f.email].filter(Boolean).join(' · '), 4],
                  ].map(([l, v, to]) => (
                    <li key={l}><span>{l}</span><b>{v}</b><button type="button" onClick={() => go(to, -1)}>Change</button></li>
                  ))}
                </ul>
              </div>
            )}

            {step === 6 && (
              <div className={`${cls} done`} key="s6">
                <span className="px" style={{ '--m': `url(${asset('/aotp/px-whyspr.png')})` }} aria-hidden="true" />
                <h3>It's <em>in.</em></h3>
                <span className="sticker">Request {ref}</span>
                <p className="lede" style={{ marginTop: 18 }}>{p?.name} on {f.date && fmtDate(f.date)} for {f.guests}. Thanks, {f.name.trim().split(' ')[0]}. Welcome to the crew.</p>
                <div className="next">
                  <div><b>Within two days</b>The crew texts or emails you back with availability and your quote.</div>
                  <div><b>Need it sooner?</b>Call or text (813) 586-3085.</div>
                </div>
                <div className="row" style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'center' }}>
                  <a className="btn" href={BOARD_HREF} data-curtain="">See what Jas sees <span className="ar" aria-hidden="true">→</span></a>
                  <button type="button" className="txt" onClick={() => { setF(EMPTY); setReached(0); go(0, -1); }}>Start another</button>
                </div>
              </div>
            )}

            {step < 6 && (
              <div className="nav">
                {step > 0 ? <button type="button" className="back" onClick={() => go(step - 1, -1)}>Back</button> : null}
                <button type="button" className="btn" disabled={!valid} onClick={() => (step === 5 ? submit() : go(step + 1, 1))}>
                  {NEXT_LABEL[step]} <span className="ar" aria-hidden="true">→</span>
                </button>
              </div>
            )}
          </div>
          <div ref={cardRef}><CrewCard f={f} gen={gen} reached={step === 6 ? 6 : reached} done={step === 6} refId={ref} crew={crew} beads={beads} /></div>
        </div>
      </div>
    </section>
  );
}
